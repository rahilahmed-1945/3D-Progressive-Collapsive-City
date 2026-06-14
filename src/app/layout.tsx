import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

import Web3Provider from "@/components/web3/Web3Provider";

export const metadata: Metadata = {
  title: "Parallel Earth DAO",
  description: "AI-Powered Governance Digital Twin",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased bg-black text-white overflow-hidden`}>
        <Web3Provider>
          {children}
        </Web3Provider>
      </body>
    </html>
  );
}
