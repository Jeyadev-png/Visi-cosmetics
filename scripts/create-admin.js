import pg from "pg";
import bcrypt from "bcryptjs";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 10) {
  console.error("Usage: npm run admin:create -- email password(10+ chars)");
  process.exit(1);
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const r = await db.query(
  "insert into admins (email,hash) values ($1,$2) on conflict (email) do update set hash=excluded.hash returning id",
  [email.toLowerCase(), await bcrypt.hash(password, 12)]
);
await db.query("delete from sessions where admin_id=$1", [r.rows[0].id]);
await db.end();
console.log("Admin saved");
