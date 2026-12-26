import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyCta from "@/components/MobileStickyCta";
import { LanguageProvider } from "@/components/LanguageContext";

export const metadata: Metadata = {
  title: "Sohagpur Marathon - 2027 | Sunflower School of Excellence",
  description:
    "Sunflower School of Excellence presents Sohagpur, Narmadapuram's First Ever District Level Marathon — Tatvam: Run For Dying Earth. Sunday, 17 Jan 2027.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#0A0A0B] font-sans pb-16 lg:pb-0">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileStickyCta />
        </LanguageProvider>
      </body>
    </html>
  );
}
