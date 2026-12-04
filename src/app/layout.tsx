import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudioSite — Websites for growing businesses",
  description: "Create, manage and publish your company's website with StudioSite."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}