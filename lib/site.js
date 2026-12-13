export const siteUrl = (req) => {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  const host = req.headers.get("host");
  return `${process.env.INSECURE_COOKIES === "1" ? "http" : "https"}://${host}`;
};
