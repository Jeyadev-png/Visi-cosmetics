"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MAX_QTY, shippingFor } from "@/lib/money";
import CartDrawer from "./CartDrawer";

const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);
const KEY = "visi_bag_v3";

export default function ShopProvider({ products, children }) {
  const variants = useMemo(() => products.flatMap((p) => p.variants.map((v) => ({ ...v, product: p.name }))), [products]);
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [drawer, setDrawer] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    const read = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
        if (Array.isArray(saved)) setItems(saved.filter((i) => Number.isInteger(i?.id) && Number.isInteger(i?.qty) && i.qty > 0));
      } catch {}
    };
    read();
    setReady(true);
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  const persist = (next) => {
    setItems(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  const toast = useCallback((title, subtitle = "") => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, title, subtitle }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const lines = items.flatMap((i) => {
    const v = variants.find((x) => x.id === i.id);
    if (!v) return [];
    const qty = Math.min(i.qty, Math.min(MAX_QTY, v.stock));
    return [{ v, want: i.qty, qty, soldOut: v.stock < 1, lineTotal: v.price * qty }];
  });
  const live = lines.filter((l) => !l.soldOut);
  const subtotal = live.reduce((s, l) => s + l.lineTotal, 0);
  const shipping = live.length ? shippingFor(subtotal) : 0;
  const count = live.reduce((s, l) => s + l.qty, 0);

  const add = (id, qty = 1, quiet = false) => {
    const v = variants.find((x) => x.id === id);
    if (!v || v.stock < 1) {
      toast("Sold out", v ? `${v.name} is currently unavailable.` : "");
      return false;
    }
    const have = items.find((i) => i.id === id)?.qty || 0;
    const cap = Math.min(MAX_QTY, v.stock);
    if (have >= cap) {
      toast("Limit reached", `You can add up to ${cap} of ${v.name}.`);
      return false;
    }
    const next = Math.min(have + qty, cap);
    persist(have ? items.map((i) => (i.id === id ? { ...i, qty: next } : i)) : [...items, { id, qty: next }]);
    if (!quiet) setDrawer(true);
    return true;
  };

  const setQty = (id, qty) => {
    const v = variants.find((x) => x.id === id);
    if (qty < 1) return persist(items.filter((i) => i.id !== id));
    persist(items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, MAX_QTY, v ? Math.max(1, v.stock) : MAX_QTY) } : i)));
  };

  const remove = (id) => {
    persist(items.filter((i) => i.id !== id));
    toast("Item Removed", "Updated your shopping bag.");
  };

  const clear = () => persist([]);

  return (
    <Ctx.Provider value={{ variants, lines, live, subtotal, shipping, total: subtotal + shipping, count, ready, drawer, setDrawer, add, setQty, remove, clear, toast }}>
      {children}
      <CartDrawer />
      <div className="fixed bottom-5 right-5 z-50 pointer-events-none flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto bg-[#0A0A0A] text-white border border-[#FF84C3] rounded-2xl p-4 shadow-lg flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold tracking-wide text-[#D7FB5D]">{t.title}</div>
              {t.subtitle && <div className="text-xs text-neutral-200 mt-1">{t.subtitle}</div>}
            </div>
            <button aria-label="Dismiss" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))} className="text-xs text-neutral-400 hover:text-white px-1">✕</button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
