import { admin, db } from 'hatchable';

export const access = 'admin';
export const methods = ['GET'];

export default async function(req,res){
  const [books, available, users, requests, pending, accepted, recentBooks] = await Promise.all([
    db.query('SELECT COUNT(*)::int AS n FROM books'),
    db.query('SELECT COUNT(*)::int AS n FROM books WHERE available=true'),
    db.query('SELECT COUNT(*)::int AS n FROM users'),
    db.query('SELECT COUNT(*)::int AS n FROM book_requests'),
    db.query("SELECT COUNT(*)::int AS n FROM book_requests WHERE status='pending'"),
    db.query("SELECT COUNT(*)::int AS n FROM book_requests WHERE status='accepted'"),
    db.query('SELECT b.id,b.title,b.author,b.category,b.condition,b.available,b.created_at,u.email AS owner_email FROM books b LEFT JOIN users u ON u.id=b.owner_id ORDER BY b.created_at DESC LIMIT 12')
  ]);
  const me=await admin.profile(req);
  return res.json({
    admin:me,
    stats:{
      books:books.rows[0].n,
      available:available.rows[0].n,
      users:users.rows[0].n,
      requests:requests.rows[0].n,
      pending:pending.rows[0].n,
      accepted:accepted.rows[0].n
    },
    recentBooks:recentBooks.rows
  });
}