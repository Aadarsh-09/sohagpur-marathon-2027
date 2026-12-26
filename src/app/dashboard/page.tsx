"use client";

import { useEffect, useState } from "react";
import {
  User,
  LogOut,
  Download,
  Megaphone,
  Save,
  Loader2,
  CheckCircle2,
  KeyRound,
  AlertTriangle,
} from "lucide-react";
import { downloadConfirmationPdf } from "@/lib/pdf";

interface RegistrationItem {
  id: number;
  registration_code: string;
  tshirt_size: string;
  registration_type: string;
  group_name: string | null;
  status: string;
  bib_number: string | null;
  amount_inr: number;
  full_name: string;
  dob: string;
  gender: string;
  mobile: string;
  email: string;
  aadhaar_number?: string;
  blood_group?: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  emergency_contact_name: string;
  emergency_contact_relation: string;
  emergency_contact_phone: string;
  category_name: string;
  start_time: string;
  transaction_id: string | null;
  payment_status: string | null;
  gateway: string | null;
}

interface EventInfo {
  event_name: string;
  tagline: string;
  event_date: string;
  event_time: string;
  venue: string;
}

interface Announcement {
  id: number;
  title: string;
  body: string;
  priority: string;
  created_at: string;
}

export default function ParticipantDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [event, setEvent] = useState<EventInfo | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  // Login state
  const [identifier, setIdentifier] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authErr, setAuthErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Edit state
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    address: "",
    city: "",
    state: "",
    pinCode: "",
    emergencyContactName: "",
    emergencyContactRelation: "",
    emergencyContactPhone: "",
  });
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/participant/me");
      if (res.status === 401) {
        setAuthenticated(false);
      } else if (res.ok) {
        const data = await res.json();
        setRegistrations(data.registrations || []);
        setEvent(data.event || null);
        setAnnouncements(data.announcements || []);
        setAuthenticated(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr(null);
    setAuthMsg(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthErr(data.error || "Could not send OTP");
      } else {
        setOtpSent(true);
        setAuthMsg(data.message);
        setDemoOtp(data.demoOtp || null);
      }
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthErr(data.error || "Invalid OTP");
      } else {
        await loadProfile();
      }
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setOtpSent(false);
    setOtp("");
    setDemoOtp(null);
  };

  const startEdit = (r: RegistrationItem) => {
    setEditingCode(r.registration_code);
    setSaveNotice(null);
    setEditForm({
      address: r.address,
      city: r.city,
      state: r.state,
      pinCode: r.pin_code,
      emergencyContactName: r.emergency_contact_name,
      emergencyContactRelation: r.emergency_contact_relation,
      emergencyContactPhone: r.emergency_contact_phone,
    });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCode) return;
    setBusy(true);
    setSaveNotice(null);
    try {
      const res = await fetch("/api/participant/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationCode: editingCode, ...editForm }),
      });
      const data = await res.json();
      if (res.ok) {
        setEditingCode(null);
        setSaveNotice("Your personal details were updated successfully.");
        await loadProfile();
      } else {
        setSaveNotice(data.error || "Update failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF4D00]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="bg-[#F6F6F4] min-h-[80vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl border border-zinc-200 shadow-lg p-8 space-y-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#FF4D00]/10 text-[#FF4D00] flex items-center justify-center mx-auto mb-3">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="font-display text-3xl font-extrabold uppercase">Runner Portal</h1>
            <p className="text-sm text-zinc-600 mt-1">
              Log in with your registered Email or 10-digit Mobile Number via OTP.
            </p>
          </div>

          {authErr && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {authErr}
            </div>
          )}

          {authMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              {authMsg}
              {demoOtp && (
                <div className="mt-2 font-mono font-bold text-sm text-[#0A0A0B]">
                  Local Test OTP: {demoOtp}
                </div>
              )}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={requestOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                  Registered Email or Mobile
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="runner@example.com or 9876543210"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold uppercase tracking-wider text-sm"
              >
                {busy ? "Generating OTP..." : "Send Login OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 font-mono text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 rounded-xl bg-[#0A0A0B] hover:bg-[#FF4D00] text-white font-display font-bold uppercase tracking-wider text-sm transition"
              >
                {busy ? "Verifying..." : "Verify & Sign In"}
              </button>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="w-full text-xs text-zinc-500 hover:underline"
              >
                Use a different email/mobile
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F6F4] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A0A0B] text-white p-6 sm:p-8 rounded-3xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FF4D00] flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-widest text-[#FF4D00] font-bold">
                Participant Dashboard
              </span>
              <h1 className="font-display text-3xl font-extrabold uppercase">
                Welcome, {registrations[0]?.full_name || "Runner"}
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        {saveNotice && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {saveNotice}
          </div>
        )}

        {/* Registrations List */}
        <div className="space-y-6">
          <h2 className="font-display text-2xl font-extrabold uppercase">Your Registrations</h2>
          {registrations.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                <div>
                  <span className="font-mono text-xs text-zinc-500 block">
                    ID: {r.registration_code}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold uppercase">
                    {r.category_name}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-zinc-100 font-mono text-xs font-bold">
                    BIB: {r.bib_number || "TBA"}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      r.payment_status === "paid" || r.status === "confirmed" || r.status === "verified"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {r.payment_status || r.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-zinc-500 block">Participant</span>
                  <span className="font-semibold">{r.full_name}</span>
                  <span className="block text-zinc-600 text-xs">{r.email} • {r.mobile}</span>
                </div>
                <div>
                  <span className="text-xs text-zinc-500 block">Address &amp; Blood Group</span>
                  <span className="font-semibold">
                    {r.city}, {r.state} - {r.pin_code}
                  </span>
                  <span className="block text-zinc-600 text-xs">
                    Blood Group: {r.blood_group || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-zinc-500 block">Emergency Contact</span>
                  <span className="font-semibold">
                    {r.emergency_contact_name} ({r.emergency_contact_relation})
                  </span>
                  <span className="block text-zinc-600 text-xs">{r.emergency_contact_phone}</span>
                </div>
              </div>

              {editingCode === r.registration_code ? (
                <form
                  onSubmit={saveEdit}
                  className="p-5 rounded-2xl bg-[#F6F6F4] border border-zinc-200 space-y-4"
                >
                  <h4 className="font-bold text-sm uppercase">Update Permitted Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <input
                      type="text"
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      placeholder="Address"
                      className="sm:col-span-2 px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                    <input
                      type="text"
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      placeholder="City"
                      className="px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                    <input
                      type="text"
                      value={editForm.state}
                      onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                      placeholder="State"
                      className="px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                    <input
                      type="text"
                      maxLength={6}
                      value={editForm.pinCode}
                      onChange={(e) => setEditForm({ ...editForm, pinCode: e.target.value })}
                      placeholder="PIN Code"
                      className="px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                    <input
                      type="text"
                      value={editForm.emergencyContactName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, emergencyContactName: e.target.value })
                      }
                      placeholder="Emergency Contact Name"
                      className="px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      value={editForm.emergencyContactPhone}
                      onChange={(e) =>
                        setEditForm({ ...editForm, emergencyContactPhone: e.target.value })
                      }
                      placeholder="Emergency Phone"
                      className="px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF4D00] text-white text-xs font-bold uppercase"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCode(null)}
                      className="px-4 py-2 rounded-lg border border-zinc-300 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {event && (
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
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A0A0B] hover:bg-[#FF4D00] text-white text-xs font-bold uppercase tracking-wider transition"
                    >
                      <Download className="w-4 h-4" /> Download Confirmation PDF
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startEdit(r)}
                    className="px-4 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-bold uppercase tracking-wider"
                  >
                    Update Personal Details
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Announcements */}
        {announcements.length > 0 && (
          <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#FF4D00]" />
              <h2 className="font-display text-2xl font-extrabold uppercase">
                Event Announcements
              </h2>
            </div>
            <div className="space-y-3">
              {announcements.map((a) => (
                <div key={a.id} className="p-4 rounded-2xl bg-[#F6F6F4]">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm">{a.title}</h3>
                    {a.priority === "important" && (
                      <span className="px-2 py-0.5 rounded bg-[#E11D48] text-white text-[10px] font-bold uppercase">
                        Important
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-600 mt-1">{a.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
