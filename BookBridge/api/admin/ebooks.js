import { admin, db, storage } from 'hatchable';
import crypto from 'node:crypto';

export const access='admin';
export const methods=['GET','POST','DELETE'];

const MAX_BYTES=25*1024*1024;
const ALLOWED=new Set(['application/pdf','application/epub+zip']);

export default async function(req,res){
  if(req.method==='GET'){
    const {rows}=await db.query('SELECT id,title,author,category,description,pages,original_filename,content_type,uploaded_at FROM ebooks ORDER BY uploaded_at DESC');
    const items=await Promise.all(rows.map(async e=>({...e,url:await storage.url((await db.query('SELECT storage_key FROM ebooks WHERE id=$1',[e.id])).rows[0].storage_key)})));
    return res.json({ebooks:items});
  }
  if(req.method==='DELETE'){
    const {id}=req.body||{};
    const row=(await db.query('SELECT storage_key FROM ebooks WHERE id=$1',[id])).rows[0];
    if(!row)return res.status(404).json({error:'eBook not found'});
    await storage.del(row.storage_key);
    await db.query('DELETE FROM ebooks WHERE id=$1',[id]);
    return res.json({ok:true});
  }
  const file=(req.files||[]).find(f=>f.field==='file');
  if(!file)return res.status(400).json({error:'Please choose a PDF or EPUB file.'});
  if(file.buffer.length>MAX_BYTES)return res.status(413).json({error:'eBook is too large. Maximum size is 25 MB.'});
  if(!ALLOWED.has(file.contentType))return res.status(415).json({error:'Only PDF and EPUB eBooks are supported.'});
  const {title,author,category,description,pages}=req.body||{};
  if(!title||!author||!category)return res.status(400).json({error:'Title, author and category are required.'});
  const ext=file.filename.toLowerCase().endsWith('.epub')?'epub':'pdf';
  const key='ebooks/'+crypto.randomUUID()+'.'+ext;
  await storage.put(key,file.buffer,file.contentType);
  const {rows}=await db.query('INSERT INTO ebooks (title,author,category,description,pages,storage_key,content_type,original_filename) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id',[title.trim(),author.trim(),category.trim(),description||'',Number(pages)||0,key,file.contentType,file.filename]);
  res.status(201).json({id:rows[0].id});
}