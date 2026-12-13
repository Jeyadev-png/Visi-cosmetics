"use client";
import "./(shop)/shop.css";

export default function Error({ reset }) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-5 px-4 py-24 text-center">
      <img src="/images/logo-big.png" alt="Visi" width="154" height="88" className="w-32 h-auto" />
      <h1 className="font-display text-3xl font-semibold">Something went wrong</h1>
      <button onClick={reset} className="btn-primary px-8 py-3.5 text-sm font-medium">Try again</button>
    </main>
  );
}
