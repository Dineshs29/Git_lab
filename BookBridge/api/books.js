import { db, auth } from 'hatchable';

export const access = 'public';
export const methods = ['GET','POST'];

export default async function(req,res){
  if(req.method==='GET'){
    const q=(req.query?.q||'').trim();
    const category=(req.query?.category||'').trim();
    const mine=req.query?.mine==='1';
    const user=await auth.getUser(req);
    const params=[]; const where=[];
    if(q){params.push('%'+q+'%'); where.push(`(lower(b.title) like lower($${params.length}) or lower(b.author) like lower($${params.length}) or lower(b.category) like lower($${params.length}))`)}
    if(category){params.push(category); where.push(`b.category=$${params.length}`)}
    if(mine){if(!user)return res.status(401).json({error:'Sign in required'});params.push(user.id);where.push(`b.owner_id=$${params.length}`)}
    const sql=`SELECT b.id,b.title,b.author,b.category,b.condition,b.description,b.available,b.created_at,b.owner_id,u.email AS owner_email FROM books b LEFT JOIN users u ON u.id=b.owner_id ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY b.created_at DESC`;
    const {rows}=await db.query(sql,params); return res.json({books:rows});
  }
  const user=await auth.requireUser(req,res); if(!user)return;
  const {title,author,category,condition,description}=req.body||{};
  if(!title||!author||!category||!condition)return res.status(400).json({error:'Title, author, category and condition are required'});
  const {rows}=await db.query('INSERT INTO books (owner_id,title,author,category,condition,description) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',[user.id,title.trim(),author.trim(),category.trim(),condition,description||'']);
  res.status(201).json({book:rows[0]});
}