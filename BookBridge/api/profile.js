import { db, auth } from 'hatchable';
export const access='user';
export const methods=['GET','POST'];
export default async function(req,res){
  const user=req.user;
  if(req.method==='GET'){
    const {rows}=await db.query('SELECT * FROM profiles WHERE user_id=$1',[user.id]);
    return res.json({profile:rows[0]||null});
  }
  const {name}=req.body||{};
  if(!name||name.trim().length<2)return res.status(400).json({error:'Please enter your name'});
  const {rows}=await db.query(`INSERT INTO profiles (user_id,name,email) VALUES ($1,$2,$3) ON CONFLICT (user_id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email RETURNING *`,[user.id,name.trim(),user.email||'']);
  res.json({profile:rows[0]});
}