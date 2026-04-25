import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Offer Doctor",
  description: "Offer stack diagnosis for Indian dropshipping products.",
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
