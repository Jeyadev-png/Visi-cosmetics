"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

async function send(url, body) {
  const form = body instanceof FormData;
  const res = await fetch(url, { method: "POST", headers: form ? undefined : { "content-type": "application/json" }, body: form ? body : JSON.stringify(body) }).catch(() => null);
  if (!res) throw new Error("Network problem");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
}

function useSave() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const run = async (fn, after) => {
    setBusy(true);
    setMsg("");
    try {
      await fn();
      setMsg("Saved");
      after?.();
      router.refresh();
    } catch (e) {
      setMsg(e.message);
    }
    setBusy(false);
  };
  return { msg, busy, run };
}

export function Login() {
  const [msg, setMsg] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    try {
      await send("/api/admin/login", Object.fromEntries(new FormData(e.target)));
      window.location.href = "/";
    } catch (err) {
      setMsg(err.message);
    }
  };
  return (
    <form className="form panel" onSubmit={submit}>
      <h1>Visi admin</h1>
      <label>Email<input name="email" type="email" required autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      {msg && <p className="alert" role="alert">{msg}</p>}
      <button className="btn">Sign in</button>
    </form>
  );
}

export function Logout() {
  return <button className="link" onClick={async () => { await send("/api/admin/logout", {}).catch(() => {}); window.location.href = "/login"; }}>Sign out</button>;
}

export function ProductForm({ product }) {
  const { msg, busy, run } = useSave();
  const submit = (e) => {
    e.preventDefault();
    const el = e.target;
    const f = new FormData(el);
    run(() => send("/api/admin/products", { id: product?.id, name: f.get("name"), tagline: f.get("tagline"), description: f.get("description"), active: f.has("active") }), () => !product && el.reset());
  };
  return (
    <form className="form" onSubmit={submit}>
      <label>Product name<input name="name" defaultValue={product?.name} required /></label>
      <label>Tagline<input name="tagline" defaultValue={product?.tagline} /></label>
      <label>Description<textarea name="description" rows={3} defaultValue={product?.description} /></label>
      <label className="choice"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Visible in shop</label>
      <div className="row"><button className="btn small-btn" disabled={busy}>{product ? "Save product" : "Add product"}</button><span>{msg}</span></div>
    </form>
  );
}

export function VariantForm({ productId, variant }) {
  const { msg, busy, run } = useSave();
  const submit = (e) => {
    e.preventDefault();
    const el = e.target;
    const f = new FormData(el);
    const body = new FormData();
    body.set("data", JSON.stringify({
      id: variant?.id, productId, name: f.get("name"), code: f.get("code"), sku: f.get("sku"), finish: f.get("finish"), blurb: f.get("blurb"),
      color: f.get("color"), price: f.get("price"), stock: f.get("stock"), oldStock: variant?.stock, active: f.has("active"),
    }));
    if (f.get("image")?.size) body.set("image", f.get("image"));
    run(() => send("/api/admin/variants", body), () => !variant && el.reset());
  };
  return (
    <form className="variant" onSubmit={submit} key={variant ? `${variant.stock}-${variant.price}` : "new"}>
      <label>Shade name<input name="name" defaultValue={variant?.name} required /></label>
      <label>Code<input name="code" maxLength={6} defaultValue={variant?.code} placeholder="01" /></label>
      <label>Finish<input name="finish" defaultValue={variant?.finish} placeholder="Rose-Gold Gloss" /></label>
      <label>Label name (SKU)<input name="sku" defaultValue={variant?.sku} /></label>
      <label>Colour<input name="color" type="color" defaultValue={variant?.color || "#9e1b24"} /></label>
      <label>Price (₹)<input name="price" type="number" min="1" step="0.01" defaultValue={variant ? variant.price / 100 : ""} required /></label>
      <label>Stock<input name="stock" type="number" min="0" defaultValue={variant?.stock ?? 0} required /></label>
      <label>Photo<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <label className="wide">Description<textarea name="blurb" rows={2} maxLength={400} defaultValue={variant?.blurb} /></label>
      <label className="choice"><input type="checkbox" name="active" defaultChecked={variant?.active ?? true} /> Visible</label>
      <button className="btn small-btn" disabled={busy}>{variant ? "Save" : "Add shade"}</button>
      <span className="small">{msg}</span>
    </form>
  );
}

export function StatusButtons({ id, status }) {
  const { msg, busy, run } = useSave();
  const [ship, setShip] = useState({ courier: "", trackingNo: "", trackingUrl: "" });
  const next = { pending: ["cancelled"], placed: ["shipped", "cancelled"], shipped: ["delivered", "cancelled", "placed"] }[status] || [];
  const set = (k) => (e) => setShip({ ...ship, [k]: e.target.value });
  return (
    <div>
      {status === "placed" && (
        <div className="form" style={{ marginBottom: 12 }}>
          <label>Courier<input value={ship.courier} onChange={set("courier")} placeholder="Delhivery, India Post, DTDC" /></label>
          <label>Tracking number<input value={ship.trackingNo} onChange={set("trackingNo")} /></label>
          <label>Tracking link (optional)<input value={ship.trackingUrl} onChange={set("trackingUrl")} placeholder="https://" /></label>
        </div>
      )}
      <div className="row">
        {next.map((s) => (
          <button key={s} className={"btn small-btn" + (s === "cancelled" ? " ghost" : "")} disabled={busy}
            onClick={() => (s !== "cancelled" || confirm("Cancel this order, return stock and email the customer?")) && (s !== "placed" || confirm("Move back to Placed and clear tracking?")) && run(() => send("/api/admin/orders", { id, status: s, ...(s === "shipped" ? ship : {}) }))}>
            {s === "placed" ? "Undo shipped" : `Mark ${s}`}
          </button>
        ))}
        <span>{msg}</span>
      </div>
    </div>
  );
}

export function ShipEdit({ id, courier, trackingNo, trackingUrl }) {
  const { msg, busy, run } = useSave();
  const [v, setV] = useState({ courier, trackingNo, trackingUrl });
  const [notify, setNotify] = useState(true);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  return (
    <div className="form" style={{ marginTop: 12 }}>
      <h3>Shipment details</h3>
      <label>Courier<input value={v.courier} onChange={set("courier")} /></label>
      <label>Tracking number<input value={v.trackingNo} onChange={set("trackingNo")} /></label>
      <label>Tracking link<input value={v.trackingUrl} onChange={set("trackingUrl")} placeholder="https://" /></label>
      <label className="choice"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Email the customer this update</label>
      <div className="row"><button className="btn small-btn" disabled={busy} onClick={() => run(() => send("/api/admin/orders", { id, action: "tracking", ...v, notify }))}>Save tracking</button><span>{msg}</span></div>
    </div>
  );
}

export function ResendInvoice({ id }) {
  const { msg, busy, run } = useSave();
  return (
    <div className="row" style={{ marginTop: 12 }}>
      <button className="btn small-btn ghost" disabled={busy} onClick={() => confirm("Email the invoice to the customer again?") && run(() => send("/api/admin/orders", { id, action: "resend" }))}>Resend invoice email</button>
      <span>{msg}</span>
    </div>
  );
}

export function HandledButton({ id, handled }) {
  const { busy, run } = useSave();
  return <button className="btn small-btn ghost" disabled={busy} onClick={() => run(() => send("/api/admin/messages", { id, handled: !handled }))}>{handled ? "Reopen" : "Mark done"}</button>;
}
