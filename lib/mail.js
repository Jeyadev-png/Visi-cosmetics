import nodemailer from "nodemailer";
import { q } from "./db";
import { rupees, orderNo } from "./money";
import { SITE } from "./content";

let transport;
const user = () => process.env.SMTP_USER || "";
export const mailEnabled = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);

function tx() {
  if (!transport) {
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transport;
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const base = (b) => (process.env.SITE_URL || b || "http://localhost:3000").replace(/\/+$/, "");

async function send(to, subject, html, bcc) {
  if (!mailEnabled()) {
    console.warn("Mail not configured, skipped:", subject);
    return false;
  }
  try {
    await tx().sendMail({ from: `"Visi Cosmetics" <${user()}>`, replyTo: user(), to, bcc, subject, html });
    return true;
  } catch (e) {
    console.error("Mail failed:", e.message);
    return false;
  }
}

function shell(title, body) {
  return `<div style="background:#f6f6f6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0a0a0a">
<div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e5e5e5">
<div style="background:#0a0a0a;color:#d7fb5d;padding:20px 28px;font-size:22px;font-weight:bold;letter-spacing:1px">VISI COSMETICS</div>
<div style="padding:28px"><h1 style="font-size:22px;margin:0 0 16px">${esc(title)}</h1>${body}</div>
<div style="background:#f4fdd2;padding:16px 28px;font-size:12px;color:#444">Questions? Reply to this email or write to ${esc(user() || SITE.email)}.</div>
</div></div>`;
}

async function load(id) {
  const [o] = await q("select * from orders where id=$1", [id]);
  if (!o) return null;
  o.items = await q("select * from order_items where order_id=$1 order by id", [id]);
  return o;
}

const addr = (o) => `${esc(o.address)}, ${esc(o.area)}${o.landmark ? ", Near " + esc(o.landmark) : ""}<br>${esc(o.city)}, ${esc(o.state)} - ${esc(o.pincode)}<br>Mobile: ${esc(o.phone)}`;
const link = (o, b) => `${base(b)}/order/${o.token}`;
const btn = (href, label) => `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#0a0a0a;color:#fff;text-decoration:none;padding:13px 26px;border-radius:999px;font-size:14px;font-weight:bold">${esc(label)}</a></p>`;

export async function sendInvoice(id, b, force = false) {
  if (force) await q("update orders set invoice_sent=false where id=$1", [id]);
  const [claim] = await q("update orders set invoice_sent=true where id=$1 and not invoice_sent returning id", [id]);
  if (!claim) return;
  const o = await load(id);
  if (!o) return;
  const rows = o.items.map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.label.replace(/ - (.*)$/, " ($1)"))} x ${i.qty}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${rupees(i.price * i.qty)}</td></tr>`).join("");
  const pay = o.method === "cod" ? "Cash on Delivery. Please keep " + rupees(o.total) + " ready." : "Paid online via Razorpay";
  const html = shell(`Thank you, ${o.name}. Order ${orderNo(o.id)} is confirmed`, `
<p style="font-size:14px;line-height:1.6">This is your invoice. Date: ${esc(o.created_at.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" }))}</p>
<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
<tr><td style="padding:8px 0">Subtotal</td><td style="text-align:right">${rupees(o.subtotal)}</td></tr>
<tr><td style="padding:8px 0">Delivery</td><td style="text-align:right">${o.shipping ? rupees(o.shipping) : "Free"}</td></tr>
<tr><td style="padding:10px 0;font-weight:bold;font-size:16px;border-top:2px solid #0a0a0a">${o.paid ? "Total paid" : "Total payable"}</td><td style="text-align:right;font-weight:bold;font-size:16px;border-top:2px solid #0a0a0a">${rupees(o.total)}</td></tr></table>
<p style="font-size:14px;line-height:1.6"><strong>Payment:</strong> ${esc(pay)}<br><strong>Invoice number:</strong> INV-${o.id + 1000}</p>
<p style="font-size:14px;line-height:1.6"><strong>Delivering to</strong><br>${esc(o.name)}<br>${addr(o)}</p>
${btn(link(o, b), "Track your order")}
<p style="font-size:12px;color:#666">You can also track from the Track Order page with your order number ${esc(orderNo(o.id))} and mobile number.</p>`);
  await send(o.email, `Your Visi Cosmetics invoice ${orderNo(o.id)}`, html, user() || undefined);
}

export async function sendAlert(subject, text) {
  if (!user()) return;
  await send(user(), subject, `<pre style="font-family:Arial;white-space:pre-wrap">${esc(text)}</pre>`);
}

export async function sendStatus(id, status, b, update = false) {
  if (!["shipped", "delivered", "cancelled"].includes(status)) return;
  const o = await load(id);
  if (!o) return;
  let title, text;
  if (status === "shipped") {
    title = update ? `Tracking update for order ${orderNo(o.id)}` : `Your order ${orderNo(o.id)} has shipped`;
    text = `<p style="font-size:14px;line-height:1.6">It is on the way to:<br>${addr(o)}</p>` +
      (o.courier || o.tracking_no ? `<p style="font-size:14px;line-height:1.6"><strong>Courier:</strong> ${esc(o.courier || "-")}<br><strong>Tracking number:</strong> ${esc(o.tracking_no || "-")}</p>` : "") +
      (o.tracking_url ? btn(o.tracking_url, "Track with courier") : "");
  } else if (status === "delivered") {
    title = `Your order ${orderNo(o.id)} was delivered`;
    text = `<p style="font-size:14px;line-height:1.6">Hope you love the shine. Tag us @${esc(SITE.instagram)} on Instagram.</p>`;
  } else {
    title = `Your order ${orderNo(o.id)} was cancelled`;
    const done = o.note.startsWith("Refunded");
    text = `<p style="font-size:14px;line-height:1.6">${o.paid ? (done ? `Your refund of ${rupees(o.total)} has been started to your original payment method. It usually reaches you in 5 to 7 working days.` : "We have received your cancellation. Your payment will be refunded to the original method within 5 to 7 working days. If you do not see it, reply to this email.") : "No payment was taken, so there is nothing to refund."}</p><p style="font-size:14px">Changed your mind? You can order again any time.</p>`;
  }
  await send(o.email, title, shell(title, text + btn(link(o, b), "View your order")));
}

export async function sendReset(to, name, url) {
  const html = shell("Reset your password", `
<p style="font-size:14px;line-height:1.6">Hi ${esc(name || "there")}, use the button below to choose a new password. The link works for 1 hour and only once.</p>
${btn(url, "Choose a new password")}
<p style="font-size:12px;color:#666">If you did not ask for this, ignore this email. Your password stays the same.</p>`);
  return send(to, "Reset your Visi Cosmetics password", html);
}
