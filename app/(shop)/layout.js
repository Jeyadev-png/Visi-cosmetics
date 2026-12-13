import "./shop.css";
import { catalog } from "@/lib/catalog";
import { codEnabled } from "@/lib/settings";
import { customer } from "@/lib/customer";
import ShopProvider from "@/components/ShopProvider";
import Marquee from "@/components/Marquee";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieNotice from "@/components/CookieNotice";
import SmoothScroll from "@/components/SmoothScroll";

export const dynamic = "force-dynamic";

export default async function Shop({ children }) {
  const [products, me] = await Promise.all([catalog(), customer()]);
  const user = me ? { name: me.name, phone: me.phone } : null;
  return (
    <ShopProvider products={products}>
      <SmoothScroll />
      <Marquee cod={codEnabled()} />
      <Header user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieNotice />
    </ShopProvider>
  );
}
