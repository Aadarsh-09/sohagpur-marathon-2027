"use client";

import { useState } from "react";
import { MapPin, Phone, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Failed to send message");
    } else {
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    }
  };

  return (
    <div className="bg-[#F6F6F4] min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
            Sunflower School of Excellence
          </span>
          <h1 className="font-display text-5xl font-extrabold uppercase">
            Registration Contact
          </h1>
          <p className="text-zinc-600">
            For registration help, Under-16 entries, or race-day reporting details for Sohagpur
            Marathon - 2027, reach out to our coordinators directly:
          </p>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-[#FF4D00]" />
              <span><strong>9302085044</strong> — Anshu Chhabariya</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-[#FF4D00]" />
              <span><strong>7509374841</strong> — Shivam Dubey</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-[#FF4D00]" />
              <span><strong>9754860006</strong> — Neelam Patel</span>
            </div>
            <div className="flex items-start gap-3 pt-2">
              <MapPin className="w-5 h-5 text-[#FF4D00] shrink-0 mt-0.5" />
              <span>Venue: Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 space-y-4 shadow-sm"
        >
          {sent && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Your inquiry has been saved for our team.
            </div>
          )}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your Full Name"
            className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address"
            className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm"
          />
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Subject"
            className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm"
          />
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help?"
            className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold uppercase tracking-wider text-sm"
          >
            {busy ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
