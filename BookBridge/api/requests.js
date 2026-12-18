import { db } from 'hatchable';
export const access='user';
export const methods=['GET','POST','PATCH'];
function generateExchangeOtp(){return String(Math.floor(100000+Math.random()*900000));}

export default async function(req,res){
  const user=req.user;

  if(req.method==='GET'){
    const {rows}=await db.query(`SELECT r.id,r.type,r.message,r.status,r.created_at,r.updated_at,r.handover_location,r.handover_at,r.exchange_otp,
      r.return_status,r.return_initiator_id,r.return_otp,r.return_requested_at,r.return_accepted_at,r.returned_at,
      b.id AS book_id,b.title,b.author,b.owner_id,r.requester_id,ru.email AS requester_email,ou.email AS owner_email
      FROM book_requests r JOIN books b ON b.id=r.book_id
      LEFT JOIN users ru ON ru.id=r.requester_id LEFT JOIN users ou ON ou.id=r.owner_id
      WHERE r.requester_id=$1 OR r.owner_id=$1 ORDER BY r.created_at DESC`,[user.id]);
    for(const row of rows){
      if(row.status==='accepted'&&!row.exchange_otp){
        const otp=generateExchangeOtp();
        await db.query('UPDATE book_requests SET exchange_otp=$1,updated_at=now() WHERE id=$2',[otp,row.id]);
        row.exchange_otp=otp;
      }
      if(row.return_status==='accepted'&&!row.return_otp){
        const otp=generateExchangeOtp();
        await db.query('UPDATE book_requests SET return_otp=$1,updated_at=now() WHERE id=$2',[otp,row.id]);
        row.return_otp=otp;
      }
    }
    return res.json({requests:rows});
  }

  if(req.method==='POST'){
    const {bookId,type='exchange',message=''}=req.body||{};
    const {rows:books}=await db.query('SELECT * FROM books WHERE id=$1',[bookId]);
    const book=books[0];
    if(!book)return res.status(404).json({error:'Book not found'});
    if(book.owner_id===user.id)return res.status(400).json({error:'You cannot request your own book'});
    if(!book.available)return res.status(400).json({error:'This book is not available'});
    const {rows:dupes}=await db.query(`SELECT id FROM book_requests WHERE book_id=$1 AND requester_id=$2 AND status='pending'`,[bookId,user.id]);
    if(dupes[0])return res.status(409).json({error:'You already have a pending request for this book'});
    const {rows}=await db.query('INSERT INTO book_requests (book_id,requester_id,owner_id,type,message) VALUES ($1,$2,$3,$4,$5) RETURNING *',[bookId,user.id,book.owner_id,type,message]);
    return res.status(201).json({request:rows[0]});
  }

  const {id,status,action,location,scheduledAt,otp:providedOtp}=req.body||{};

  if(action==='withdraw'){
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.requester_id!==user.id)return res.status(403).json({error:'Only the requester can withdraw this request'});
    if(q.status!=='pending')return res.status(400).json({error:'Only a pending request can be withdrawn'});
    await db.query("UPDATE book_requests SET status='withdrawn',updated_at=now() WHERE id=$1",[id]);
    await db.query("UPDATE books SET available=true WHERE id=$1 AND NOT EXISTS (SELECT 1 FROM book_requests WHERE book_id=$1 AND status='accepted')",[q.book_id]);
    return res.json({ok:true,status:'withdrawn',availability:true});
  }

  if(action==='regenerate_otp'){
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.owner_id!==user.id)return res.status(403).json({error:'Only the book owner can generate the exchange OTP'});
    if(q.status!=='accepted')return res.status(400).json({error:'Accept the request before generating an exchange OTP'});
    const otp=generateExchangeOtp();
    await db.query('UPDATE book_requests SET exchange_otp=$1,updated_at=now() WHERE id=$2',[otp,id]);
    return res.json({ok:true,exchangeOtp:otp});
  }

  if(action==='schedule'){
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.requester_id!==user.id)return res.status(403).json({error:'Only the requester can schedule the handover'});
    if(q.status!=='accepted')return res.status(400).json({error:'The owner must accept the request first'});
    if(!location||!scheduledAt)return res.status(400).json({error:'Location and date/time are required'});
    await db.query('UPDATE book_requests SET handover_location=$1,handover_at=$2,updated_at=now() WHERE id=$3',[location,scheduledAt,id]);
    return res.json({ok:true,status:'accepted'});
  }

  if(action==='complete' || action==='complete_qr'){
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.requester_id!==user.id)return res.status(403).json({error:'Only the requester can confirm receipt'});
    if(q.status!=='accepted')return res.status(400).json({error:'Request is not ready for handover'});
    if(!q.handover_location||!q.handover_at)return res.status(400).json({error:'Schedule the handover before completing it'});
    let otpToCheck=providedOtp;
    if(action==='complete_qr'){
      const raw=String(req.body?.qrData||''); const parts=raw.split('|');
      if(parts.length!==3||parts[0]!=='BOOKBRIDGE'||parts[1]!==String(id))return res.status(400).json({error:'Invalid BookBridge QR code'});
      otpToCheck=parts[2];
    }
    if(!/^\d{6}$/.test(String(otpToCheck||''))||String(otpToCheck)!==String(q.exchange_otp||''))return res.status(400).json({error:'Invalid or incorrect exchange verification'});
    await db.query("UPDATE book_requests SET status='completed',updated_at=now() WHERE id=$1",[id]);
    return res.json({ok:true,status:'completed'});
  }

  if(action==='return_request'){
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.status!=='completed')return res.status(400).json({error:'A return can be requested only after the book has been received'});
    if(q.requester_id!==user.id&&q.owner_id!==user.id)return res.status(403).json({error:'You are not part of this exchange'});
    if(q.return_status!=='none'&&q.return_status!=='rejected')return res.status(400).json({error:'A return request is already active'});
    await db.query("UPDATE book_requests SET return_status='pending',return_initiator_id=$1,return_otp='',return_requested_at=now(),return_accepted_at=NULL,returned_at=NULL,updated_at=now() WHERE id=$2",[user.id,id]);
    return res.json({ok:true,status:'pending'});
  }

  if(action==='return_decision'){
    if(!['accepted','rejected'].includes(status))return res.status(400).json({error:'Return decision must be accepted or rejected'});
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.status!=='completed'||q.return_status!=='pending')return res.status(400).json({error:'No pending return request'});
    if(q.requester_id!==user.id&&q.owner_id!==user.id)return res.status(403).json({error:'You are not part of this exchange'});
    if(q.return_initiator_id===user.id)return res.status(403).json({error:'Only the other person can accept or reject the return'});
    if(status==='accepted'){
      const otp=generateExchangeOtp();
      await db.query("UPDATE book_requests SET return_status='accepted',return_otp=$1,return_accepted_at=now(),updated_at=now() WHERE id=$2",[otp,id]);
      return res.json({ok:true,status:'accepted',returnOtp:otp});
    }
    await db.query("UPDATE book_requests SET return_status='rejected',return_otp='',updated_at=now() WHERE id=$1",[id]);
    return res.json({ok:true,status:'rejected'});
  }

  if(action==='return_regenerate_otp'){
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.owner_id!==user.id)return res.status(403).json({error:'Only the book owner can regenerate the return OTP'});
    if(q.return_status!=='accepted')return res.status(400).json({error:'Accept the return request first'});
    const otp=generateExchangeOtp();
    await db.query('UPDATE book_requests SET return_otp=$1,updated_at=now() WHERE id=$2',[otp,id]);
    return res.json({ok:true,returnOtp:otp});
  }

  if(action==='return_complete'||action==='return_complete_qr'){
    const q=(await db.query('SELECT * FROM book_requests WHERE id=$1',[id])).rows[0];
    if(!q)return res.status(404).json({error:'Request not found'});
    if(q.return_status!=='accepted')return res.status(400).json({error:'Return has not been accepted'});
    if(q.requester_id!==user.id)return res.status(403).json({error:'Only the current book holder can confirm the return'});
    let otpToCheck=providedOtp;
    if(action==='return_complete_qr'){
      const raw=String(req.body?.qrData||''); const parts=raw.split('|');
      if(parts.length!==3||parts[0]!=='BOOKBRIDGE-RETURN'||parts[1]!==String(id))return res.status(400).json({error:'Invalid BookBridge return QR code'});
      otpToCheck=parts[2];
    }
    if(!/^\d{6}$/.test(String(otpToCheck||''))||String(otpToCheck)!==String(q.return_otp||''))return res.status(400).json({error:'Invalid or incorrect return verification'});
    await db.query("UPDATE book_requests SET return_status='completed',returned_at=now(),updated_at=now() WHERE id=$1",[id]);
    await db.query('UPDATE books SET available=true WHERE id=$1',[q.book_id]);
    return res.json({ok:true,status:'completed'});
  }

  if(action==='regenerate_otp'){}
  if(!['accepted','rejected'].includes(status))return res.status(400).json({error:'Status must be accepted or rejected'});
  const {rows}=await db.query('SELECT r.*,u.email AS owner_email FROM book_requests r JOIN users u ON u.id=r.owner_id WHERE r.id=$1',[id]);
  const request=rows[0];
  if(!request)return res.status(404).json({error:'Request not found'});
  if(request.owner_id!==user.id&&request.owner_email!==user.email)return res.status(403).json({error:'Only the book owner can accept or reject this request'});
  if(request.status!=='pending')return res.status(400).json({error:'This request has already been processed'});
  const exchangeOtp=status==='accepted'?generateExchangeOtp():'';
  await db.query('UPDATE book_requests SET status=$1,exchange_otp=$2,updated_at=now() WHERE id=$3',[status,exchangeOtp,id]);
  if(status==='accepted')await db.query('UPDATE books SET available=false WHERE id=$1',[request.book_id]);
  if(status==='rejected')await db.query("UPDATE books SET available=true WHERE id=$1 AND NOT EXISTS (SELECT 1 FROM book_requests WHERE book_id=$1 AND status='accepted')",[request.book_id]);
  return res.json({ok:true,status,exchangeOtp});
}