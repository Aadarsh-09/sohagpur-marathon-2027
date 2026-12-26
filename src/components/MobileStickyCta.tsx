"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "./LanguageContext";

export default function MobileStickyCta() {
  const pathname = usePathname();
  const { lang } = useLanguage();

  if (
    pathname.startsWith("/register") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/confirmation") ||
    pathname.startsWith("/dashboard")
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#0A0A0B]/95 backdrop-blur-md border-t border-white/10 px-4 py-3 safe-area-pb">
      <Link
        href="/register"
        className="w-full h-12 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold uppercase tracking-wider text-base flex items-center justify-center gap-2 shadow-lg shadow-[#FF4D00]/25 active:scale-[0.99] transition-transform"
      >
        {lang === "hi" ? "अभी पंजीकरण करें • ₹150 से शुरू" : "Register Now • From ₹150"}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
