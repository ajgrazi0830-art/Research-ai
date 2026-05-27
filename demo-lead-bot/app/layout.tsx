import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Summit Peak Roofing — Live Chat Demo",
  description: "AI-powered lead response demo for roofing contractors",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
