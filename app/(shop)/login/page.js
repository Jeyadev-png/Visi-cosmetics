import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import Floaty from "@/components/Floaty";
import { customer, safeNext } from "@/lib/customer";
import { googleEnabled } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Log in", robots: { index: false } };

export default async function Login({ searchParams }) {
  const sp = await searchParams;
  const next = safeNext(sp.next, "/account");
  if (await customer()) redirect(next);
  return (
    <section className="relative overflow-hidden"><Floaty name="rabbit" w={52} pos="left-[18%] top-24" r={-8} d={6} /><Floaty name="plant" w={46} pos="right-[18%] bottom-24" r={8} d={7} delay={1} /><div className="max-w-md mx-auto px-4 py-14 sm:py-20 relative">
      <div className="rounded-3xl bg-[#0A0A0A] p-7 sm:p-10 space-y-7 shadow-xl">
        <div className="flex justify-center">
          <img src="/images/logo-foot.png" alt="Visi" width="210" height="134" className="w-28 h-auto" />
        </div>
        <LoginForm next={next} google={googleEnabled()} failed={sp.error === "google"} />
      </div>
    </div></section>
  );
}
