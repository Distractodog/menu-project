import type { Metadata } from "next";
import { Hanken_Grotesk, Rokkitt } from "next/font/google";
import "./globals.css";

const slab = Rokkitt({ subsets: ["latin", "latin-ext"], variable: "--slab" });
const sans = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--sans" });

export const metadata: Metadata = {
  title: "What are you hungry for?",
  description: "Find a place that serves what you want, within your time and budget.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${slab.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
