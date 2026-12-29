import type { Metadata, Viewport } from "next";
import { shop } from "@/lib/shop";
import "./globals.css";

export const metadata: Metadata = {
  title: `${shop.name}: book your time`,
  description: `Book your next visit to ${shop.name}.`,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#13294b" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <div className="pole" aria-hidden="true" />
          <div className="wrap">
            <a href="/" className="shop-name">{shop.name}</a>
            <p>{shop.tagline}</p>
          </div>
        </header>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
