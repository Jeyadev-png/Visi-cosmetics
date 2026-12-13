import { requirePage } from "@/lib/auth";
import { q } from "@/lib/db";
import AdminNav from "@/components/AdminNav";

export const dynamic = "force-dynamic";
const fmt = (d) => d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

export default async function People() {
  await requirePage();
  const customers = await q("select c.id, c.name, c.email, c.google_sub is not null as google, c.created_at, (select count(*)::int from orders o where o.customer_id=c.id) as orders from customers c order by c.id desc limit 200");
  const subs = await q("select email, created_at from subscribers order by id desc limit 500");
  return (
    <>
      <AdminNav />
      <main className="wrap">
        <h1>Customers ({customers.length})</h1>
        <div className="scroll">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Login</th><th>Orders</th><th>Joined</th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}><td>{c.name}</td><td>{c.email}</td><td>{c.google ? "Google" : "Email"}</td><td>{c.orders}</td><td>{fmt(c.created_at)}</td></tr>
              ))}
              {!customers.length && <tr><td colSpan={5}>No customers yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <h1 style={{ marginTop: 32 }}>Subscribers ({subs.length})</h1>
        <div className="scroll">
          <table>
            <thead><tr><th>Email</th><th>Date</th></tr></thead>
            <tbody>
              {subs.map((s) => <tr key={s.email}><td>{s.email}</td><td>{fmt(s.created_at)}</td></tr>)}
              {!subs.length && <tr><td colSpan={2}>No subscribers yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
