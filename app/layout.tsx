import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vasant Bandenwar — Photographer",
  description:
    "Vasant Bandenwar is a portrait and wedding photographer working across portraits, weddings, fashion, editorial, street, travel and landscapes. Book a shoot.",
  openGraph: {
    title: "Vasant Bandenwar — Photographer",
    description: "Portrait & wedding photography by Vasant Bandenwar.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1efea" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0b0c" },
  ],
  width: "device-width",
  initialScale: 1,
};

/** Sets the theme before first paint: saved choice, else the system preference. */
const themeScript = `(function(){var t;try{t=localStorage.getItem('vb-theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
