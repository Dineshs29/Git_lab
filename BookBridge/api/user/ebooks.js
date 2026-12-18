import { auth, db, storage } from 'hatchable';
import crypto from 'node:crypto';
export const access='user';
export const methods=['GET','POST','DELETE'];

const MAX_BYTES=25*1024*1024;
const ALLOWED=new Set(['application/pdf','application/epub+zip']);

export default async function(req,res){
  const user=await auth.requireUser(req,res); if(!user)return;
  if(req.method==='GET'){
    const {rows}=await db.query('SELECT id,title,author,category,description,pages,original_filename,content_type,sharing_mode,available,uploaded_at FROM ebooks WHERE owner_id=$1 ORDER BY uploaded_at DESC',[user.id]);
    const items=await Promise.all(rows.map(async e=>({...e,url:await storage.url((await db.query('SELECT storage_key FROM ebooks WHERE id=$1',[e.id])).rows[0].storage_key)})));
    return res.json({ebooks:items});
  }
  if(req.method==='DELETE'){
    const {id}=req.body||{}; const row=(await db.query('SELECT storage_key FROM ebooks WHERE id=$1 AND owner_id=$2',[id,user.id])).rows[0];
    if(!row)return res.status(404).json({error:'eBook not found'});
    await storage.del(row.storage_key); await db.query('DELETE FROM ebooks WHERE id=$1',[id]); return res.json({ok:true});
  }
  const file=(req.files||[]).find(f=>f.field==='file');
  if(!file)return res.status(400).json({error:'Please choose a PDF or EPUB file.'});
  if(file.buffer.length>MAX_BYTES)return res.status(413).json({error:'eBook is too large. Maximum size is 25 MB.'});
  if(!ALLOWED.has(file.contentType))return res.status(415).json({error:'Only PDF and EPUB eBooks are supported.'});
  const {title,author,category,description,pages,sharingMode='read_online'}=req.body||{};
  if(!title||!author||!category)return res.status(400).json({error:'Title, author and category are required.'});
  if(!['read_online','download','both'].includes(sharingMode))return res.status(400).json({error:'Invalid sharing mode.'});
  const ext=file.filename.toLowerCase().endsWith('.epub')?'epub':'pdf';
  const key='ebooks/'+crypto.randomUUID()+'.'+ext;
  await storage.put(key,file.buffer,file.contentType);
  const {rows}=await db.query('INSERT INTO ebooks (owner_id,title,author,category,description,pages,storage_key,content_type,original_filename,sharing_mode) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id',[user.id,title.trim(),author.trim(),category.trim(),description||'',Number(pages)||0,key,file.contentType,file.filename,sharingMode]);
  res.status(201).json({id:rows[0].id});
}