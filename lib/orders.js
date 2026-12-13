import { z } from "zod";
import { q, tx } from "./db";
import { Fail } from "./http";
import { sendInvoice, sendStatus } from "./mail";
import { refundPayment } from "./razorpay";
import { rupees } from "./money";
import { shippingFor, MAX_QTY } from "./money";

const text = (label, min, max) => z.string().trim().min(min, `Please enter a valid ${label}`).max(max, `${label} is too long`);

export const orderSchema = z.object({
  idem: z.uuid(),
  name: text("name", 2, 80),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10 digit mobile number"),
  email: z.email("Enter a valid email").max(120),
  address: text("address", 3, 300),
  area: text("area", 2, 80),
  landmark: z.string().trim().max(80).default(""),
  city: text("city", 2, 60),
  state: text("state", 2, 60),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6 digit pincode"),
  method: z.enum(["cod", "online"]),
  expected: z.number().int(),
  items: z.array(z.object({ id: z.number().int().positive(), qty: z.number().int().min(1).max(MAX_QTY) })).min(1, "Your bag is empty").max(30),
});

export async function restock(run, orderId) {
  await run(
    `update variants v set stock = v.stock + i.qty
     from (select variant_id, sum(qty)::int qty from order_items where order_id=$1 group by variant_id) i
     where v.id = i.variant_id`,
    [orderId]
  );
}

export async function expireStale() {
  await tx(async (run) => {
    const stale = await run(
      `update orders set status='cancelled', note='Payment not completed'
       where id in (select id from orders where status='pending' and created_at < now() - interval '30 minutes' for update skip locked limit 50)
       returning id`
    );
    for (const o of stale) await restock(run, o.id);
  });
}

export async function createOrder(data) {
  const existing = async () => (await q("select * from orders where idem=$1 and customer_id=$2", [data.idem, data.customerId]))[0];
  const prior = await existing();
  if (prior) return prior;
  const wanted = new Map();
  for (const i of data.items) wanted.set(i.id, (wanted.get(i.id) || 0) + i.qty);
  try {
    return await tx(async (run) => {
      const lines = [];
      for (const [id, qty] of [...wanted].sort((a, b) => a[0] - b[0])) {
        if (qty > MAX_QTY) throw new Fail(`You can buy up to ${MAX_QTY} of each flavour`);
        const [v] = await run(
          `update variants v set stock = v.stock - $2 from products p
           where v.id=$1 and p.id=v.product_id and v.active and p.active and v.stock >= $2
           returning v.id, v.price, p.name || ' - ' || v.name as label`,
          [id, qty]
        );
        if (!v) throw new Fail("Something in your bag just sold out or is unavailable. Please review your bag.", 409);
        lines.push({ ...v, qty });
      }
      const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
      const shipping = shippingFor(subtotal);
      if (subtotal + shipping !== data.expected) throw new Fail("Prices changed. Please review your bag.", 409);
      const [order] = await run(
        `insert into orders (customer_id,idem,name,phone,email,address,area,landmark,city,state,pincode,method,status,subtotal,shipping,total)
         values ($16,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) returning *`,
        [data.idem, data.name, data.phone, data.email, data.address, data.area, data.landmark, data.city, data.state, data.pincode, data.method,
          data.method === "cod" ? "placed" : "pending", subtotal, shipping, subtotal + shipping, data.customerId]
      );
      for (const l of lines)
        await run("insert into order_items (order_id,variant_id,label,price,qty) values ($1,$2,$3,$4,$5)", [order.id, l.id, l.label, l.price, l.qty]);
      return order;
    });
  } catch (e) {
    if (e.code === "23505") return existing();
    throw e;
  }
}

export async function markPaid(rzpOrderId, paymentId, base) {
  let notify = null;
  let late = null;
  await tx(async (run) => {
    const [o] = await run("select * from orders where rzp_order_id=$1 for update", [rzpOrderId]);
    if (!o || o.paid) return;
    if (o.status !== "cancelled") notify = o.id;
    if (o.status === "cancelled") {
      await run("update orders set paid=true, rzp_payment_id=$2, note='Paid after cancellation: REFUND REQUIRED' where id=$1", [o.id, paymentId]);
      late = { id: o.id, total: o.total };
    } else {
      await run("update orders set paid=true, rzp_payment_id=$2, status=case when status='pending' then 'placed' else status end where id=$1", [o.id, paymentId]);
    }
  });
  if (notify) await sendInvoice(notify, base).catch(() => {});
  if (late) {
    await settleRefund(late.id).catch(() => {});
    await sendStatus(late.id, "cancelled", base).catch(() => {});
  }
}

export async function settleRefund(id) {
  const [o] = await q("select * from orders where id=$1", [id]);
  if (!o || !o.paid || o.method !== "online" || !o.rzp_payment_id || o.status !== "cancelled" || o.note.startsWith("Refunded")) return;
  const r = await refundPayment(o.rzp_payment_id, o.total);
  if (r) await q("update orders set note=$2 where id=$1", [id, `Refunded ${rupees(o.total)} via Razorpay (${r})`]);
  else await q("update orders set note='Cancelled after payment: REFUND REQUIRED' where id=$1", [id]);
}

export async function cancelOrder(id, { byAdmin = false, base } = {}) {
  await tx(async (run) => {
    const [o] = await run("select * from orders where id=$1 for update", [id]);
    if (!o) throw new Fail("Order not found", 404);
    if (o.status === "cancelled") throw new Fail("This order is already cancelled", 409);
    const allowed = byAdmin ? ["pending", "placed", "shipped"] : ["pending", "placed"];
    if (!allowed.includes(o.status)) throw new Fail(o.status === "shipped" ? "This order has already shipped. Please contact us." : "This order can no longer be cancelled", 409);
    await run("update orders set status='cancelled', note=case when paid then 'Cancelled after payment: REFUND REQUIRED' else note end where id=$1", [id]);
    await restock(run, id);
  });
  await settleRefund(id).catch(() => {});
  await sendStatus(id, "cancelled", base).catch(() => {});
}
