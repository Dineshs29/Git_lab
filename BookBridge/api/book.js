import { db, auth } from 'hatchable';
export const access='public';
export const methods=['GET','DELETE'];
export default async function(req,res){
  const id=req.params?.id || new URL(req.url,'http://local').searchParams.get('id');
  if(!id)return res.status(400).json({error:'Book id required'});
  if(req.method==='GET'){
    const {rows}=await db.query('SELECT b.*,u.email AS owner_email FROM books b LEFT JOIN users u ON u.id=b.owner_id WHERE b.id=$1',[id]);
    if(!rows[0])return res.status(404).json({error:'Book not found'}); return res.json({book:rows[0]});
  }
  const user=await auth.requireUser(req,res); if(!user)return;
  const {rows}=await db.query('SELECT id FROM books WHERE id=$1 AND owner_id=$2',[id,user.id]);
  if(!rows[0])return res.status(403).json({error:'You can only remove your own book'});
  const active=(await db.query("SELECT id,status FROM book_requests WHERE book_id=$1 AND status IN ('pending','accepted') LIMIT 1",[id])).rows[0];
  if(active)return res.status(409).json({error:'This book has an active exchange request. Complete or reject the request before deleting the book.'});
  await db.query('DELETE FROM books WHERE id=$1',[id]); res.json({ok:true});
}