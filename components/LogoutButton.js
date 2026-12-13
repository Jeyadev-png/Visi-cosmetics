"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  async function out() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/");
    router.refresh();
  }
  return <button onClick={out} className="btn-outline px-6 py-2.5 text-xs font-medium">Log out</button>;
}
