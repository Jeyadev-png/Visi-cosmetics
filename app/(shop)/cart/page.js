import CartView from "@/components/CartView";
import { codEnabled } from "@/lib/settings";

export const metadata = { title: "Shopping Bag" };

export default function Cart() {
  const note = codEnabled() ? "Pay online via Razorpay or choose cash on delivery" : "Prepaid online payments only via Razorpay";
  return <CartView payNote={note} />;
}
