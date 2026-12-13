import Link from "next/link";
import "./(shop)/shop.css";

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-5 px-4 py-24 text-center">
      <img src="/images/logo-big.png" alt="Visi" width="154" height="88" className="w-32 h-auto" />
      <h1 className="font-display text-3xl font-semibold">Page not found</h1>
      <Link href="/" className="btn-primary px-8 py-3.5 text-sm font-medium">Home</Link>
    </main>
  );
}
