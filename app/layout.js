import "@fontsource/dancing-script/700.css";
import "@fontsource/instrument-serif/400-italic.css";

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  openGraph: { siteName: "Visi Cosmetics", type: "website", images: ["/images/logo-big.png"] },
  title: { default: "Visi Cosmetics | Lip Gloss", template: "%s | Visi" },
  description: "Hydrating, non-sticky lip gloss in five shades.",
};

export default function Root({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen flex flex-col selection:bg-[#D7FB5D] selection:text-[#0A0A0A]">{children}</body>
    </html>
  );
}
