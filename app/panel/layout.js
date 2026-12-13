import "@fontsource-variable/plus-jakarta-sans";
import "./admin.css";

export const metadata = { title: "Visi admin", robots: { index: false, follow: false } };

export default function Layout({ children }) {
  return <div className="admin">{children}</div>;
}
