import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";
import { q } from "@/lib/db";
import { customer } from "@/lib/customer";
import { onlineEnabled } from "@/lib/razorpay";
import { codEnabled } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout", robots: { index: false } };

export default async function Checkout() {
  const me = await customer();
  if (!me) redirect("/login?next=/checkout");
  const [last] = await q("select name, phone, email, address, area, landmark, city, state, pincode from orders where customer_id=$1 order by id desc limit 1", [me.id]);
  const defaults = { name: me.name, phone: me.phone || "", email: me.email || "", address: "", area: "", landmark: "", city: "", state: "", pincode: "", ...(last || {}) };
  return <CheckoutForm online={onlineEnabled()} cod={codEnabled()} defaults={defaults} />;
}
