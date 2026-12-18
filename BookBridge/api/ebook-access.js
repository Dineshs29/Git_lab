import { auth, db, storage } from 'hatchable';
export const access='user';
export const methods=['GET'];
export default async function(req,res){
 const user=await auth.requireUser(req,res); if(!user)return;
 const id=req.query?.id;
 const e=(await db.query('SELECT * FROM ebooks WHERE id=$1',[id])).rows[0];
 if(!e)return res.status(404).json({error:'eBook not found'});
 const allowed=e.owner_id===user.id || (await db.query("SELECT id FROM ebook_requests WHERE ebook_id=$1 AND requester_id=$2 AND status='accepted'",[id,user.id])).rows[0];
 if(!allowed)return res.status(403).json({error:'Access is available after the owner accepts your request.'});
 const url=await storage.url(e.storage_key);
 res.json({id:e.id,title:e.title,author:e.author,url,sharingMode:e.sharing_mode});
}