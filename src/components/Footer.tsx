import Link from "next/link";
import { Flame } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0A0A0B] text-zinc-400 border-t border-white/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 sm:gap-10">
          <div className="max-w-xs">
            <div className="flex items-center gap-2 text-white mb-2">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF4D00] to-[#E11D48] flex items-center justify-center">
                <Flame className="w-3.5 h-3.5 text-white" />
              </span>
              <span className="font-display text-lg font-extrabold uppercase tracking-wide">
                SOHAGPUR MARATHON 2027
              </span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              Sunflower School of Excellence • Tatvam — Run For Dying Earth • Sohagpur, Narmadapuram.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs sm:text-sm">
            <ul className="space-y-1.5 sm:space-y-2">
              <li className="text-white font-display font-bold uppercase tracking-wider text-xs mb-1">
                Event
              </li>
              <li><Link href="/about" className="hover:text-[#FF4D00] transition">About</Link></li>
              <li><Link href="/categories" className="hover:text-[#FF4D00] transition">Categories</Link></li>
              <li><Link href="/schedule" className="hover:text-[#FF4D00] transition">Schedule</Link></li>
            </ul>

            <ul className="space-y-1.5 sm:space-y-2">
              <li className="text-white font-display font-bold uppercase tracking-wider text-xs mb-1">
                Runners
              </li>
              <li><Link href="/register" className="hover:text-[#FF4D00] transition">Register</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#FF4D00] transition">Runner Portal</Link></li>
              <li><Link href="/rules" className="hover:text-[#FF4D00] transition">Rules</Link></li>
              <li><Link href="/faqs" className="hover:text-[#FF4D00] transition">FAQs</Link></li>
            </ul>

            <ul className="col-span-2 sm:col-span-1 flex sm:block gap-4 sm:gap-0 sm:space-y-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
              <li className="hidden sm:block text-white font-display font-bold uppercase tracking-wider text-xs mb-1">
                Support
              </li>
              <li><Link href="/contact" className="hover:text-[#FF4D00] transition">Contact</Link></li>
              <li><Link href="/privacy" className="hover:text-[#FF4D00] transition">Privacy</Link></li>
              <li><Link href="/terms" className="hover:text-[#FF4D00] transition">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-6 pt-4 text-center text-[11px] text-zinc-500">
          © {new Date().getFullYear()} Sunflower School of Excellence — Sohagpur Marathon 2027.
        </div>
      </div>
    </footer>
  );
}
