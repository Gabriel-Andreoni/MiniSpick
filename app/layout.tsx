import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Oswald } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { FichaProvider } from "./context/FichaContext";
import { ClerkProvider } from "@clerk/nextjs";

const oswald = Oswald({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MiniSpick",
  description: "Auditoria da colheita de cana-de-açúcar: mapa de talhões, fichas de perdas e chat da equipe.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="pt-BR">
        <body
          className={`${geistSans.variable} ${geistMono.variable} ${oswald.className} antialiased`}
        >
          <FichaProvider>{children}</FichaProvider>
        </body>
      </html>
    </ClerkProvider>

  );
}
