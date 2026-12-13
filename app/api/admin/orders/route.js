import { q, tx } from "@/lib/db";
import { handle, sameOrigin, Fail } from "@/lib/http";
import { requireApi } from "@/lib/auth";
import { cancelOrder } from "@/lib/orders";
import { siteUrl } from "@/lib/site";
import { sendStatus, sendInvoice } from "@/lib/mail";

const moves = { pending: ["cancelled"], placed: ["shipped", "cancelled"], shipped: ["delivered", "cancelled", "placed"], delivered: [], cancelled: [] };

const clean = (b) => {
  const trackingUrl = String(b.trackingUrl || "").trim().slice(0, 300);
  if (trackingUrl && !/^https?:\/\//i.test(trackingUrl)) throw new Fail("Tracking link must start with http:// or https://");
  return [String(b.courier || "").trim().slice(0, 60), String(b.trackingNo || "").trim().slice(0, 80), trackingUrl];
};

export const POST = handle(async (req) => {
  sameOrigin(req);
  await requireApi();
  const b = await req.json();
  const id = Number(b.id);
  const base = siteUrl(req);
  const [o0] = Number.isInteger(id) && id > 0 ? await q("select status, method from orders where id=$1", [id]) : [];
  if (!o0) throw new Fail("Order not found", 404);

  if (b.action === "resend") {
    if (o0.status === "pending") throw new Fail("Invoice is sent after payment is confirmed");
    await sendInvoice(id, base, true);
    return;
  }
  if (b.action === "tracking") {
    if (!["shipped", "delivered"].includes(o0.status)) throw new Fail("Only shipped orders have tracking");
    await q("update orders set courier=$2, tracking_no=$3, tracking_url=$4 where id=$1", [id, ...clean(b)]);
    if (b.notify) await sendStatus(id, "shipped", base, true);
    return;
  }

  const status = b.status;
  if (status === "cancelled") {
    if (!moves[o0.status].includes("cancelled")) throw new Fail("That change is not allowed. Refresh the page.", 409);
    await cancelOrder(id, { byAdmin: true, base });
    return;
  }
  await tx(async (run) => {
    const [o] = await run("select * from orders where id=$1 for update", [id]);
    if (!moves[o.status].includes(status)) throw new Fail("That change is not allowed. Refresh the page.", 409);
    await run(
      `update orders set status=$2::text, paid = paid or ($2::text='delivered' and method='cod') where id=$1`,
      [o.id, status]
    );
    if (status === "shipped") await run("update orders set courier=$2, tracking_no=$3, tracking_url=$4 where id=$1", [o.id, ...clean(b)]);
    if (status === "placed") await run("update orders set courier='', tracking_no='', tracking_url='' where id=$1", [o.id]);
  });
  await sendStatus(id, status, base).catch(() => {});
});
