import { requirePage } from "@/lib/auth";
import { q } from "@/lib/db";
import AdminNav from "@/components/AdminNav";
import { HandledButton } from "@/components/Admin";

export const dynamic = "force-dynamic";

export default async function Messages() {
  await requirePage();
  const rows = await q("select * from messages order by handled, id desc limit 100");
  return (
    <>
      <AdminNav />
      <main className="wrap">
        <h1>Messages</h1>
        {rows.map((m) => (
          <div className="msg" key={m.id}>
            <div className="row between">
              <strong>{m.name} <span className="small">{m.email}</span></strong>
              <span className="small">{m.created_at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
            </div>
            <p className="small">{m.topic}{m.handled ? " · done" : ""}</p>
            <p style={{ whiteSpace: "pre-wrap" }}>{m.message}</p>
            <HandledButton id={m.id} handled={m.handled} />
          </div>
        ))}
        {!rows.length && <p>No messages yet.</p>}
      </main>
    </>
  );
}
