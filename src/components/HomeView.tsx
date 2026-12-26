"use client";

import Link from "next/link";
import Image from "next/image";
import CountdownTimer from "@/components/CountdownTimer";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/components/LanguageContext";
import { Calendar, MapPin, Clock, ArrowRight, Phone, Award } from "lucide-react";

interface EventRow {
  event_name: string;
  tagline: string;
  event_date: string;
  event_time: string;
  venue: string;
  starting_point: string;
  finishing_point: string;
  expected_participants: number;
  registration_deadline: string;
}

interface CategoryRow {
  id: number;
  slug: string;
  name: string;
  distance_km: number;
  fee_inr: number;
  start_time: string;
  description: string;
  prizes: string;
}

interface AnnouncementRow {
  id: number;
  title: string;
  body: string;
  priority: string;
}

export default function HomeView({
  event,
  categories,
  announcements,
}: {
  event: EventRow;
  categories: CategoryRow[];
  announcements: AnnouncementRow[];
}) {
  const { lang } = useLanguage();
  const hi = lang === "hi";
  const deadlineFormatted = new Date(event.registration_deadline).toLocaleDateString(
    hi ? "hi-IN" : "en-IN",
    { day: "numeric", month: "short", year: "numeric" }
  );

  return (
    <div className="bg-white text-[#0A0A0B]">
      {/* MINIMAL EDITORIAL HERO */}
      <section className="relative min-h-[76vh] sm:min-h-[82vh] flex items-center bg-[#0A0A0B] text-white overflow-hidden">
        <Image
          src="/images/route-city.jpg"
          alt="Sohagpur Marathon route"
          fill
          priority
          className="object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/75 to-[#0A0A0B]/50" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 w-full">
          <div className="max-w-2xl space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
              {hi
                ? "सनफ्लावर स्कूल ऑफ एक्सीलेंस प्रस्तुत"
                : "Sunflower School of Excellence Presents"}
            </p>

            <h1 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.94]">
              {hi ? "सोहागपुर मैराथन 2027" : event.event_name}
            </h1>

            <p className="text-base sm:text-xl text-zinc-300 font-normal">
              {hi
                ? "तत्वम् — धरती को बचाने की दौड़ • सोहागपुर, नर्मदापुरम"
                : `${event.tagline} • Sohagpur, Narmadapuram`}
            </p>

            <div className="space-y-2 text-sm text-zinc-200 pt-1">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#FF4D00] shrink-0" />
                <span>
                  {hi
                    ? "रविवार, 17 जनवरी 2027 • सुबह 6:00 बजे"
                    : "Sunday, 17 Jan 2027 • Reporting 6:00 AM"}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF4D00] shrink-0 mt-0.5" />
                <span>
                  {hi
                    ? "शंकर मंदिर के पास, रामगंज वार्ड, सोहागपुर, नर्मदापुरम - 461771"
                    : event.venue}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-amber-300 font-medium">
                <Clock className="w-4 h-4 text-[#FF4D00] shrink-0" />
                <span>
                  {hi
                    ? `पंजीकरण अंतिम तिथि: ${deadlineFormatted}`
                    : `Registration Closes: ${deadlineFormatted}`}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <CountdownTimer eventDate={event.event_date} />
            </div>

            <div className="hidden sm:flex items-center gap-4 pt-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold text-lg uppercase tracking-wider shadow-lg shadow-[#FF4D00]/25 hover:brightness-110 transition"
              >
                {hi ? "अभी पंजीकरण करें" : "Register Now"}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#categories"
                className="px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition"
              >
                {hi ? "श्रेणियाँ देखें" : "View Categories"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SIMPLE KEY FACTS */}
      <section className="border-b border-zinc-200 bg-[#F6F6F4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center sm:text-left">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              {hi ? "दिनांक" : "Race Date"}
            </div>
            <div className="font-display text-xl sm:text-2xl font-extrabold mt-0.5">
              {hi ? "17 जन 2027" : "17 Jan 2027"}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              {hi ? "रिपोर्टिंग" : "Reporting"}
            </div>
            <div className="font-display text-xl sm:text-2xl font-extrabold mt-0.5">
              {hi ? "सुबह 6:00" : "6:00 AM"}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              {hi ? "प्रवेश शुल्क" : "Entry Fee"}
            </div>
            <div className="font-display text-xl sm:text-2xl font-extrabold text-[#FF4D00] mt-0.5">
              ₹150 – ₹250
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              {hi ? "अंतिम तिथि" : "Closes On"}
            </div>
            <div className="font-display text-xl sm:text-2xl font-extrabold mt-0.5">
              {deadlineFormatted}
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN RACE CATEGORIES */}
      <section id="categories" className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="mb-8 sm:mb-12">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
                {hi ? "3 आसान श्रेणियाँ" : "3 Simple Categories"}
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mt-1">
                {hi ? "अपनी दौड़ चुनें" : "Choose Your Race"}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {categories.map((cat, idx) => (
              <Reveal key={cat.id} delayMs={idx * 70}>
                <div className="h-full flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-sm hover:border-[#FF4D00]/60 transition-colors">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-3 py-1 rounded-full bg-[#0A0A0B] text-white font-mono text-xs font-bold">
                        {cat.distance_km} KM
                      </span>
                      <span className="font-display text-2xl font-extrabold text-[#FF4D00]">
                        ₹{cat.fee_inr}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-extrabold uppercase leading-tight">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1">
                      {hi ? "प्रारंभ:" : "Start:"} {cat.start_time}
                    </p>

                    {cat.prizes && (
                      <div className="mt-4 pt-3 border-t border-zinc-100 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                          <Award className="w-3.5 h-3.5 text-[#FF4D00]" />
                          {hi ? "पुरस्कार" : "Prizes"}
                        </div>
                        {cat.prizes.split("|").map((p) => (
                          <div key={p} className="text-xs text-zinc-700 font-medium">
                            {p.trim()}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/register?category=${cat.id}`}
                    className="mt-6 w-full h-12 rounded-xl bg-[#0A0A0B] hover:bg-[#FF4D00] text-white font-display font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    {hi ? "पंजीकरण करें" : `Register • ₹${cat.fee_inr}`}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SIMPLE HELP & ANNOUNCEMENTS */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#F6F6F4]">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <Reveal>
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-3 h-full">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF4D00]">
                {hi ? "सहायता एवं संपर्क" : "Need Help?"}
              </span>
              <h3 className="font-display text-2xl font-extrabold uppercase">
                {hi ? "पंजीकरण संपर्क" : "Registration Desk"}
              </h3>
              <div className="space-y-2 text-sm text-zinc-700 pt-1">
                <a href="tel:9302085044" className="flex items-center gap-2.5 hover:text-[#FF4D00]">
                  <Phone className="w-4 h-4 text-[#FF4D00]" />
                  <span><strong>9302085044</strong> — Anshu Chhabariya</span>
                </a>
                <a href="tel:7509374841" className="flex items-center gap-2.5 hover:text-[#FF4D00]">
                  <Phone className="w-4 h-4 text-[#FF4D00]" />
                  <span><strong>7509374841</strong> — Shivam Dubey</span>
                </a>
                <a href="tel:9754860006" className="flex items-center gap-2.5 hover:text-[#FF4D00]">
                  <Phone className="w-4 h-4 text-[#FF4D00]" />
                  <span><strong>9754860006</strong> — Neelam Patel</span>
                </a>
              </div>
            </div>
          </Reveal>

          {announcements.length > 0 && (
            <Reveal delayMs={80}>
              <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-3 h-full">
                <span className="text-xs font-bold uppercase tracking-widest text-[#FF4D00]">
                  {hi ? "सूचनाएँ" : "Updates"}
                </span>
                <h3 className="font-display text-2xl font-extrabold uppercase">
                  {announcements[0].title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{announcements[0].body}</p>
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF4D00] hover:underline pt-1"
                >
                  {hi ? "पूरा कार्यक्रम देखें" : "View Full Schedule"} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
