import { db, storage } from 'hatchable';
export const access='public';
export const methods=['GET'];
export default async function(req,res){
  const q=(req.query?.q||'').trim();
  const category=(req.query?.category||'').trim();
  const params=[];const where=[];
  if(q){params.push('%'+q+'%');where.push('(lower(title) like lower($1) or lower(author) like lower($1) or lower(category) like lower($1))')}
  if(category){params.push(category);where.push('category=$'+params.length)}
  const {rows}=await db.query('SELECT id,title,author,category,description,pages,original_filename,content_type,owner_id,sharing_mode,available FROM ebooks '+(where.length?'WHERE '+where.join(' AND '):'')+' ORDER BY uploaded_at DESC');
  const ebooks=await Promise.all(rows.map(async e=>({...e,url:await storage.url((await db.query('SELECT storage_key FROM ebooks WHERE id=$1',[e.id])).rows[0].storage_key)})));
  res.json({ebooks});
}