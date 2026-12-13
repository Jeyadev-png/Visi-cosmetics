import { notFound } from "next/navigation";
import { requirePage } from "@/lib/auth";
import { q } from "@/lib/db";
import { rupees, orderNo } from "@/lib/money";
import AdminNav from "@/components/AdminNav";
import { StatusButtons, ShipEdit, ResendInvoice } from "@/components/Admin";

export const dynamic = "force-dynamic";

export default async function Order({ params }) {
  await requirePage();
  const id = Number((await params).id);
  const [o] = Number.isInteger(id) && id > 0 && id < 2e9 ? await q("select * from orders where id=$1", [id]) : [];
  if (!o) notFound();
  const items = await q("select * from order_items where order_id=$1 order by id", [id]);
  return (
    <>
      <AdminNav />
      <main className="wrap narrow">
        <h1>{orderNo(o.id)}</h1>
        <p>{o.status}, {o.method}, {o.paid ? "paid" : "not paid"}</p>
        {o.note && <p className="alert">{o.note}</p>}
        <div className="panel">
          <p><strong>{o.name}</strong><br />{o.phone}, {o.email}<br />{o.address}, {o.area}{o.landmark ? ` (near ${o.landmark})` : ""}<br />{o.city}, {o.state} {o.pincode}</p>
          {items.map((i) => <p className="row between" key={i.id}><span>{i.qty} x {i.label}</span><span>{rupees(i.price * i.qty)}</span></p>)}
          <p className="row between"><strong>Total</strong><strong>{rupees(o.total)}</strong></p>
          {o.courier || o.tracking_no ? <p className="small">Shipped with {o.courier} {o.tracking_no} {o.tracking_url}</p> : null}
          {o.rzp_payment_id && <p className="small">Razorpay payment: {o.rzp_payment_id}</p>}
        </div>
        <StatusButtons id={o.id} status={o.status} />
        {["shipped", "delivered"].includes(o.status) && <ShipEdit key={o.courier + o.tracking_no + o.tracking_url} id={o.id} courier={o.courier} trackingNo={o.tracking_no} trackingUrl={o.tracking_url} />}
        {o.status !== "pending" && <ResendInvoice id={o.id} />}
      </main>
    </>
  );
}
