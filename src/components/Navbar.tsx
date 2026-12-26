"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Flame, User, Globe } from "lucide-react";
import { useLanguage } from "./LanguageContext";

const NAV_LINKS = [
  { href: "/", en: "Home", hi: "होम" },
  { href: "/categories", en: "Categories", hi: "श्रेणियाँ" },
  { href: "/schedule", en: "Schedule", hi: "कार्यक्रम" },
  { href: "/about", en: "About", hi: "परिचय" },
  { href: "/faqs", en: "FAQs", hi: "सवाल-जवाब" },
  { href: "/contact", en: "Contact", hi: "संपर्क" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { lang, toggleLang } = useLanguage();

  return (
    <header className="sticky top-0 z-50 bg-[#0A0A0B]/95 backdrop-blur-md border-b border-white/10 text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-[#FF4D00] to-[#E11D48] flex items-center justify-center shadow-lg shadow-[#FF4D00]/25">
            <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </span>
          <div className="leading-none">
            <span className="font-display text-base sm:text-xl font-extrabold tracking-wide uppercase block">
              {lang === "hi" ? "सोहागपुर मैराथन" : "SOHAGPUR MARATHON"}
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.12em] text-[#FF4D00] font-semibold uppercase">
              {lang === "hi" ? "सनफ्लावर स्कूल • 2027" : "SUNFLOWER SCHOOL • 2027"}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "text-[#FF4D00] bg-white/5"
                    : "text-zinc-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {lang === "hi" ? item.hi : item.en}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch Language"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold uppercase tracking-wider text-white transition"
          >
            <Globe className="w-3.5 h-3.5 text-[#FF4D00]" />
            {lang === "en" ? "हिंदी" : "English"}
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-zinc-200 hover:text-white hover:bg-white/10 transition"
          >
            <User className="w-4 h-4 text-[#FF4D00]" />
            {lang === "hi" ? "धावक पोर्टल" : "Runner Portal"}
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold tracking-wider uppercase text-sm shadow-lg shadow-[#FF4D00]/30 hover:brightness-110 transition"
          >
            {lang === "hi" ? "पंजीकरण करें" : "Register Now"}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch Language"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white/10 text-xs font-bold text-white"
          >
            <Globe className="w-3.5 h-3.5 text-[#FF4D00]" />
            {lang === "en" ? "हिं" : "EN"}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="p-2 rounded-lg text-zinc-200 hover:bg-white/10"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden bg-[#0A0A0B] border-t border-white/10 px-4 py-4 space-y-1">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block px-3 py-3 rounded-lg text-base font-medium ${
                  active ? "bg-[#FF4D00]/15 text-[#FF4D00]" : "text-zinc-200 hover:bg-white/5"
                }`}
              >
                {lang === "hi" ? item.hi : item.en}
              </Link>
            );
          })}
          <div className="pt-3 mt-3 border-t border-white/10">
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1.5 py-3 rounded-lg bg-white/10 text-sm font-medium text-white"
            >
              <User className="w-4 h-4 text-[#FF4D00]" />
              {lang === "hi" ? "धावक पोर्टल" : "Runner Portal"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
