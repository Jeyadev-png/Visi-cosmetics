import { q } from "@/lib/db";
import { Logout } from "./Admin";

export default async function AdminNav() {
  const [{ open }] = await q("select count(*)::int as open from messages where not handled");
  return (
    <nav className="top">
      <div className="wrap row between">
        <span className="logo">visi<span>admin</span></span>
        <div className="row">
          <a href="/">Orders</a>
          <a href="/products">Products</a>
          <a href="/people">People</a>
          <a href="/messages">Messages{open ? ` (${open})` : ""}</a>
          <Logout />
        </div>
      </div>
    </nav>
  );
}
