"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "What are the race categories and entry fees?",
    a: "Under 16 (Boys & Girls) – 3 KM is ₹150, Women's Open – 5 KM is ₹200, and Men's Open – 7 KM is ₹250.",
  },
  {
    q: "How do I pay the registration fee?",
    a: "Simply scan the UPI QR code shown at checkout using PhonePe, GPay, Paytm, or BHIM (or tap Open UPI App on mobile), then click 'I Have Completed Payment'.",
  },
  {
    q: "Why is Aadhaar Card number required?",
    a: "Your 12-digit Aadhaar number is used for age verification (especially for the Under-16 category) and race-day identity check.",
  },
  {
    q: "What should I bring on race day?",
    a: "Download your Confirmation PDF after registration and bring a copy along with your Aadhaar Card to Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771 at 6:00 AM on Sunday, 17 Jan 2027.",
  },
  {
    q: "Can I update my address or emergency contact after registering?",
    a: "Yes. Log in to the Runner Portal (/dashboard) using your registered email or mobile number OTP to update your address or emergency contact.",
  },
];

export default function FaqsPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="bg-[#F6F6F4] min-h-screen py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
            Got Questions?
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase mt-1">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, i) => {
            const open = openIdx === i;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-zinc-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : i)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#FF4D00] shrink-0 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-5 pb-5 text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
