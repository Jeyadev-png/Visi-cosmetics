import Link from "next/link";
import { redirect } from "next/navigation";
import { q } from "@/lib/db";
import { customer } from "@/lib/customer";
import { rupees, orderNo } from "@/lib/money";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account", robots: { index: false } };

const label = { pending: "Awaiting payment", placed: "Placed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

export default async function Account() {
  const me = await customer();
  if (!me) redirect("/login?next=/account");
  const orders = await q("select id, token, status, total, method, created_at from orders where customer_id=$1 order by id desc limit 50", [me.id]);
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-8">
      <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">{me.name ? `Hi, ${me.name.split(" ")[0]}` : "Your account"}</h1>
          <p className="text-sm text-neutral-600 mt-1">{me.email}</p>
        </div>
        <LogoutButton />
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold">Orders</h2>
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-8 text-center space-y-4">
            <p className="text-sm text-neutral-600">No orders yet.</p>
            <Link href="/shop" className="btn-primary px-7 py-3 text-xs font-semibold">Shop</Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-neutral-200 divide-y divide-neutral-200 bg-white overflow-hidden">
            {orders.map((o) => (
              <Link key={o.id} href={`/order/${o.token}`} className="p-5 flex items-center justify-between gap-4 hover:bg-[#F4FDD2]/40">
                <div>
                  <div className="font-semibold text-sm">{orderNo(o.id)}</div>
                  <div className="text-xs text-neutral-500">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {o.method === "cod" ? "Cash on delivery" : "Online"}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm">{rupees(o.total)}</div>
                  <div className="text-xs text-[#D6408F] font-medium">{label[o.status]}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
