import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SyncProvider from "./providers/SyncProvider";
import Navbar from "./components/Navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Halcyon Capital Partners — SENTINEL Onboarding",
  description:
    "Client onboarding risk assessment system for Halcyon Capital Partners. KYC, AML screening, and regulatory compliance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable}`}>
        <SyncProvider>
          <Navbar />
          {children}
        </SyncProvider>
      </body>
    </html>
  );
}
