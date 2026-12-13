import ResetForm from "@/components/ResetForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reset password", robots: { index: false }, referrer: "no-referrer" };

export default async function Reset({ searchParams }) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  return (
    <section className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="rounded-3xl bg-[#0A0A0A] p-7 sm:p-10 space-y-6 shadow-xl">
        <div className="flex justify-center"><img src="/images/logo-foot.png" alt="Visi" width="210" height="134" className="w-28 h-auto" /></div>
        <h1 className="text-center font-display text-xl text-white">Choose a new password</h1>
        {/^[0-9a-f]{64}$/.test(token) ? <ResetForm token={token} /> : <p className="text-sm text-center text-neutral-300">This link is not valid. Go back to Sign In and press Forgot Password for a new one.</p>}
      </div>
    </section>
  );
}
