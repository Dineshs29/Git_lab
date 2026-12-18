import { auth, db } from 'hatchable';
export const access='user';
export const methods=['GET','POST','PATCH'];
export default async function(req,res){
 const user=await auth.requireUser(req,res); if(!user)return;
 if(req.method==='GET'){
  const {rows}=await db.query('SELECT r.id,r.ebook_id,r.requester_id,r.owner_id,r.message,r.status,r.created_at,r.updated_at,e.title,e.author,e.sharing_mode,e.original_filename FROM ebook_requests r JOIN ebooks e ON e.id=r.ebook_id WHERE r.requester_id=$1 OR r.owner_id=$1 ORDER BY r.created_at DESC',[user.id]);
  return res.json({requests:rows});
 }
 if(req.method==='POST'){
  const {ebookId,message=''}=req.body||{};
  const e=(await db.query('SELECT * FROM ebooks WHERE id=$1',[ebookId])).rows[0];
  if(!e)return res.status(404).json({error:'eBook not found'});
  if(!e.owner_id)return res.status(400).json({error:'This eBook is part of the public collection and does not need an exchange request.'});
  if(e.owner_id===user.id)return res.status(400).json({error:'You cannot request your own eBook'});
  if(!e.available)return res.status(400).json({error:'This eBook is currently unavailable'});
  const dup=(await db.query("SELECT id FROM ebook_requests WHERE ebook_id=$1 AND requester_id=$2 AND status='pending'",[ebookId,user.id])).rows[0];
  if(dup)return res.status(409).json({error:'You already have a pending request for this eBook'});
  const {rows}=await db.query('INSERT INTO ebook_requests (ebook_id,requester_id,owner_id,message) VALUES ($1,$2,$3,$4) RETURNING *',[ebookId,user.id,e.owner_id,message]);
  return res.status(201).json({request:rows[0]});
 }
 const {id,status}=req.body||{};
 if(!['accepted','rejected'].includes(status))return res.status(400).json({error:'Status must be accepted or rejected'});
 const r=(await db.query('SELECT * FROM ebook_requests WHERE id=$1',[id])).rows[0];
 if(!r)return res.status(404).json({error:'Request not found'});
 if(r.owner_id!==user.id)return res.status(403).json({error:'Only the eBook owner can update this request'});
 await db.query('UPDATE ebook_requests SET status=$1,updated_at=now() WHERE id=$2',[status,id]);
 if(status==='accepted')await db.query('UPDATE ebooks SET available=false WHERE id=$1',[r.ebook_id]);
 res.json({ok:true,status});
}