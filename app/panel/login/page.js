import { redirect } from "next/navigation";
import { admin } from "@/lib/auth";
import { Login } from "@/components/Admin";

export const dynamic = "force-dynamic";

export default async function Page() {
  if (await admin()) redirect("/");
  return <main className="wrap narrow"><Login /></main>;
}
