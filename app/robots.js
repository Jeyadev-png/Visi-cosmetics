const base = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/account", "/checkout", "/order/", "/login", "/reset", "/cart"] }],
    sitemap: `${base()}/sitemap.xml`,
  };
}
