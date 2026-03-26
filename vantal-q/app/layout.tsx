import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vantal Q",
  description: "EdTech Market Intelligence Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}