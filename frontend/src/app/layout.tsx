import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { site } from "@/lib/data/site";
import "./globals.css";
import { asset } from "@/lib/asset";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Built around life`,
    template: `%s · ${site.name}`,
  },
  description: "Thoughtfully planned homes and neighborhoods in Baku, Azerbaijan.",
  openGraph: { siteName: site.name, type: "website", images: [asset("/images/central.jpg")] },
};

export const viewport: Viewport = {
  themeColor: "#10201C",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
