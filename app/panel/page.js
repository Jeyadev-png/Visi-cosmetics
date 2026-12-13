import { requirePage } from "@/lib/auth";
import { q } from "@/lib/db";
import { expireStale } from "@/lib/orders";
import { rupees, orderNo } from "@/lib/money";
import AdminNav from "@/components/AdminNav";

export const dynamic = "force-dynamic";
const statuses = ["all", "placed", "shipped", "delivered", "pending", "cancelled"];

export default async function Dashboard({ searchParams }) {
  await requirePage();
  await expireStale();
  const sp = await searchParams;
  const status = statuses.includes(sp.status) ? sp.status : "all";
  const page = Math.max(1, Math.min(100000, parseInt(sp.page) || 1));
  const [stats] = await q(
    `select count(*) filter (where status='placed')::int as todo,
     count(*) filter (where created_at > now() - interval '24 hours' and status not in ('cancelled','pending'))::int as today,
     coalesce(sum(total) filter (where paid and status<>'cancelled'),0)::float as revenue,
     count(*) filter (where note like '%REFUND%')::int as refunds from orders`
  );
  const low = await q("select p.name || ' - ' || v.name as label, v.stock from variants v join products p on p.id=v.product_id where v.active and p.active and v.stock <= 10 order by v.stock");
  const term = String(sp.s || "").trim().slice(0, 80);
  const digits = term.replace(/\D/g, "");
  const num = /^#?\d{4,7}$/.test(term) && Number(digits) > 1000 ? Number(digits) - 1000 : -1;
  const like = "%" + term.toLowerCase().replace(/[%_\\]/g, "\\$&") + "%";
  const rows = await q(
    `select * from orders where ($1='all' or status=$1)
     and ($3='' or id=$4 or phone=$5 or lower(email) like $6 or lower(name) like $6)
     order by id desc limit 25 offset $2`,
    [status, (page - 1) * 25, term, num, digits, like]
  );
  const qs = (extra) => new URLSearchParams({ status, ...(term ? { s: term } : {}), ...extra }).toString();
  return (
    <>
      <AdminNav />
      <main className="wrap">
        <div className="notes">
          <div><h3>{stats.todo}</h3><p>Waiting to ship</p></div>
          <div><h3>{stats.today}</h3><p>Orders in 24 hours</p></div>
          <div><h3>{rupees(stats.revenue)}</h3><p>Money received</p></div>
          <div><h3>{stats.refunds}</h3><p>Flagged for refund</p></div>
        </div>
        {low.length > 0 && <p className="alert">Low stock: {low.map((l) => `${l.label} (${l.stock})`).join(", ")}</p>}
        <form className="row" action="/" method="get" style={{ marginBottom: 12 }}>
          <input name="s" defaultValue={term} placeholder="Search order number, phone, name or email" style={{ flex: 1, minWidth: 220, padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 10, font: "inherit" }} />
          <input type="hidden" name="status" value={status} />
          <button className="btn small-btn">Search</button>
          {term && <a href={`/?status=${status}`}>Clear</a>}
        </form>
        <div className="row tabs">{statuses.map((s) => <a key={s} className={s === status ? "on" : ""} href={`/?${new URLSearchParams({ status: s, ...(term ? { s: term } : {}) })}`}>{s}</a>)}</div>
        <div className="scroll">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td><a href={`/orders/${o.id}`}>{orderNo(o.id)}</a></td>
                  <td>{o.name}<div className="small">{o.phone}</div></td>
                  <td>{rupees(o.total)}</td>
                  <td>{o.method} {o.paid ? "(paid)" : ""}</td>
                  <td>{o.status}</td>
                  <td>{o.created_at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={6}>No orders here yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="row">
          {page > 1 && <a href={`/?${qs({ page: page - 1 })}`}>Newer</a>}
          {rows.length === 25 && <a href={`/?${qs({ page: page + 1 })}`}>Older</a>}
        </div>
      </main>
    </>
  );
}
