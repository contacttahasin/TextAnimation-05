import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlurText — Animated Text Component",
  description:
    "A reusable blur-reveal text animation component for Next.js and Tailwind CSS, powered by Motion."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
