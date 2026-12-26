"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Download, Loader2, AlertCircle, Info } from "lucide-react";
import { downloadConfirmationPdf } from "@/lib/pdf";

interface ConfirmationData {
  registration: {
    registration_code: string;
    full_name: string;
    email: string;
    mobile: string;
    category_name: string;
    blood_group?: string | null;
    status: string;
    bib_number: string | null;
    amount_inr: number;
    email_status: string;
    transaction_id: string | null;
    payment_status: string | null;
    gateway: string | null;
  };
  event: {
    event_name: string;
    tagline: string;
    event_date: string;
    event_time: string;
    venue: string;
  };
}

export default function ConfirmationPage() {
  const params = useParams<{ code: string }>();
  const [data, setData] = useState<ConfirmationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/registrations/${params.code}`)
      .then((r) => {
        if (!r.ok) throw new Error("Registration not found");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [params.code]);

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-600 mb-3" />
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Registration Not Found
        </h1>
        <Link href="/register" className="mt-4 text-[#FF4D00] font-bold hover:underline">
          Go to Registration
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF4D00]" />
      </div>
    );
  }

  const { registration: r, event } = data;
  const isPaid = r.payment_status === "paid" || r.status === "confirmed" || r.status === "verified";
  const isPendingVerification =
    r.payment_status === "pending_verification" || r.status === "pending_verification";

  return (
    <div className="bg-[#F6F6F4] min-h-screen py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-zinc-200 shadow-lg overflow-hidden">
        <div className="bg-[#0A0A0B] text-white p-8 border-b-4 border-[#FF4D00]">
          <div className="flex items-center gap-3">
            <CheckCircle2
              className={`w-10 h-10 ${isPaid ? "text-emerald-400" : "text-amber-400"}`}
            />
            <div>
              <span className="text-xs uppercase tracking-widest text-[#FF4D00] font-bold">
                {event.event_name}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase">
                {isPaid
                  ? "Registration Confirmed"
                  : isPendingVerification
                  ? "Submitted — Pending Payment Verification"
                  : "Registration Pending Payment"}
              </h1>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {isPendingVerification && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Your registration is saved. Our organizing team will verify your UPI payment
                against our bank statement and confirm your entry.
              </span>
            </div>
          )}

          {/* Honest Email Delivery Status Banner */}
          {r.email_status === "not_configured" && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                SMTP email delivery is not configured on this server, so no confirmation email was
                sent. Please download your PDF confirmation below or access it anytime from the{" "}
                <Link href="/dashboard" className="font-bold underline">
                  Runner Portal
                </Link>
                .
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#F6F6F4]">
              <span className="text-xs uppercase text-zinc-500 font-bold">Registration ID</span>
              <div className="font-mono text-xl font-bold mt-1">{r.registration_code}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F6F6F4]">
              <span className="text-xs uppercase text-zinc-500 font-bold">BIB Number</span>
              <div className="font-mono text-xl font-bold mt-1">
                {r.bib_number || "TBA (Pre-Expo)"}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F6F6F4]">
              <span className="text-xs uppercase text-zinc-500 font-bold">Payment Status</span>
              <div
                className={`font-display text-xl font-extrabold uppercase mt-1 ${
                  isPaid ? "text-emerald-700" : "text-amber-600"
                }`}
              >
                {(r.payment_status || r.status).replaceAll("_", " ")}
              </div>
            </div>
          </div>

          <div className="divide-y divide-zinc-100 text-sm">
            {[
              ["Participant Name", r.full_name],
              ["Race Category", r.category_name],
              ["Blood Group", r.blood_group || "N/A"],
              ["Event Date & Time", `${event.event_date} • ${event.event_time}`],
              ["Venue", event.venue],
              ["Amount Paid", `₹${r.amount_inr.toLocaleString("en-IN")}`],
              ["Transaction ID", r.transaction_id || "Pending"],
            ].map(([label, val]) => (
              <div key={label} className="py-3 flex justify-between gap-4">
                <span className="text-zinc-500">{label}</span>
                <span className="font-semibold text-right">{val}</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
            Please download this PDF and bring a copy along with your Aadhaar Card on race day
            (Sunday, 17 Jan 2027 • 6:00 AM).
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                downloadConfirmationPdf({
                  eventName: event.event_name,
                  tagline: event.tagline,
                  eventDate: event.event_date,
                  eventTime: event.event_time,
                  venue: event.venue,
                  registrationCode: r.registration_code,
                  fullName: r.full_name,
                  email: r.email,
                  mobile: r.mobile,
                  categoryName: r.category_name,
                  bloodGroup: r.blood_group,
                  status: r.status,
                  bibNumber: r.bib_number,
                  amountInr: r.amount_inr,
                  transactionId: r.transaction_id,
                  paymentStatus: r.payment_status,
                  gateway: r.gateway,
                })
              }
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold uppercase tracking-wider text-sm shadow-lg hover:brightness-110 transition"
            >
              <Download className="w-4 h-4" />
              Download Confirmation PDF
            </button>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0A0A0B] text-white font-semibold text-sm hover:bg-zinc-800 transition"
            >
              Go to Runner Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
