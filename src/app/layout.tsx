import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import StoreProvider from "@/store/StoreProvider";
import AuthInitializer from "@/components/auth/AuthInitializer";

const inter = localFont({
  src: "./fonts/InterVariable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "400 700",
});

export const metadata: Metadata = {
  title: "Mini Project Manager | Modern Project & Task Management",
  description:
    "A fast, production-quality project management SaaS dashboard built with Next.js 16, TypeScript, Tailwind CSS, and MongoDB.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full dark`}>
      <body
        className={`${inter.className} font-sans min-h-full bg-[#111111] text-[#F5F5F5] antialiased`}
      >
        <StoreProvider>
          <AuthInitializer>{children}</AuthInitializer>
        </StoreProvider>
      </body>
    </html>
  );
}
