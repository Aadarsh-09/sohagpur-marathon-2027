import Image from "next/image";
import Link from "next/link";
import { Award, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-white text-[#0A0A0B]">
      <section className="bg-[#0A0A0B] text-white py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
            Sunflower School of Excellence Presents
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight mt-2">
            Tatvam — Run For Dying Earth
          </h1>
          <p className="text-zinc-300 text-base sm:text-lg mt-4 max-w-2xl leading-relaxed">
            Sohagpur, Narmadapuram&apos;s First Ever District Level Marathon — Open For All. Uniting
            students, athletes, and families for environmental awareness and community fitness.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden shadow-lg">
          <Image
            src="/images/about-runners.jpg"
            alt="Marathon finishers celebrating"
            fill
            className="object-cover"
          />
        </div>
        <div className="space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase">
            Sohagpur Marathon - 2027
          </h2>
          <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
            Organized by Sunflower School of Excellence, this district-level marathon features three
            categories: Under 16 Boys &amp; Girls (3 KM), Women&apos;s Open (5 KM), and Men&apos;s
            Open (7 KM) at Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              { icon: Leaf, title: "Run For Dying Earth", desc: "Dedicated to green awareness and conservation." },
              { icon: HeartHandshake, title: "Open For All", desc: "Categories for youth under 16, women, and men." },
              { icon: ShieldCheck, title: "Medical Support", desc: "Drinking water and first-aid volunteers on site." },
              { icon: Award, title: "Cash Prizes & Medals", desc: "Top 3 winners win cash prizes + Gold, Silver & Bronze medals." },
            ].map((item) => (
              <div key={item.title} className="p-4 rounded-xl bg-[#F6F6F4]">
                <item.icon className="w-5 h-5 text-[#FF4D00] mb-1.5" />
                <h3 className="font-bold text-sm">{item.title}</h3>
                <p className="text-xs text-zinc-600 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
          <Link
            href="/register"
            className="inline-flex items-center justify-center px-6 h-12 rounded-xl bg-[#0A0A0B] hover:bg-[#FF4D00] text-white font-display font-bold uppercase tracking-wider text-sm transition"
          >
            Register Now
          </Link>
        </div>
      </section>
    </div>
  );
}
