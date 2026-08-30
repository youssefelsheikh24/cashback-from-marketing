import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const heading = Syne({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CashBack — Start a Project | Creative & Advertising Agency",
  description:
    "CashBack is a premium marketing and advertising agency crafting iconic brands, high-converting campaigns, and cinematic content. Let's make it happen.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${heading.variable} dark`}>
      <body className="min-h-screen bg-dark-bg text-white antialiased font-sans flex flex-col">
        {children}
      </body>
    </html>
  );
}
