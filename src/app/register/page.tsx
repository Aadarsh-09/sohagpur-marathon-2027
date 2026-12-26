"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ShieldAlert,
  Loader2,
  AlertTriangle,
  Globe,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { isValidAadhaar, isValidIndianMobile } from "@/lib/validators";

interface Category {
  id: number;
  name: string;
  distance_km: number;
  fee_inr: number;
  start_time: string;
  description: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const TEXT = {
  en: {
    subtitle: "Sohagpur, Narmadapuram • 17 Jan 2027",
    title: "Quick 2-Step Registration",
    step1: "Runner & Race Details",
    step2: "Medical, Terms & Pay",
    selectCat: "1. Select Race Category",
    runnerDetails: "2. Runner, Aadhaar & Emergency Details",
    fullName: "Full Name *",
    dob: "Date of Birth *",
    gender: "Gender *",
    aadhaar: "Aadhaar Card Number (12-digit, for age verification) *",
    bloodGroup: "Blood Group *",
    mobile: "Mobile Number (10-digit) *",
    email: "Email Address *",
    address: "Address *",
    city: "City / District *",
    state: "State *",
    pin: "PIN Code *",
    emName: "Emergency Contact Name *",
    emRel: "Relation *",
    emPhone: "Emergency Phone *",
    continuePay: "Continue to Payment",
    editDetails: "Edit Details",
    step2Title: "Step 2: Medical Info, Terms & Payment",
    medNote: "Optional health info is restricted strictly to authorized race medical officers.",
    medCond: "Existing Medical Conditions (Optional)",
    allergies: "Allergies (Optional)",
    singleTerms:
      "I confirm that all information provided (including Aadhaar for age verification) is accurate, declare that I am physically fit to participate, consent to emergency medical assistance if necessary, and agree to the event's Rules and Terms & Conditions.",
    proceedPay: "Proceed to Pay",
    processing: "Processing...",
    flagOff: "Flag-off",
  },
  hi: {
    subtitle: "सोहागपुर, नर्मदापुरम • 17 जनवरी 2027",
    title: "2-चरण त्वरित पंजीकरण",
    step1: "धावक एवं दौड़ विवरण",
    step2: "स्वास्थ्य, शर्तें एवं भुगतान",
    selectCat: "1. दौड़ श्रेणी चुनें",
    runnerDetails: "2. धावक, आधार और आपातकालीन विवरण",
    fullName: "पूरा नाम *",
    dob: "जन्म तिथि *",
    gender: "लिंग *",
    aadhaar: "आधार कार्ड नंबर (12 अंक, आयु सत्यापन हेतु) *",
    bloodGroup: "रक्त समूह (Blood Group) *",
    mobile: "मोबाइल नंबर (10 अंक) *",
    email: "ईमेल पता *",
    address: "पूरा पता *",
    city: "शहर / जिला *",
    state: "राज्य *",
    pin: "पिन कोड *",
    emName: "आपातकालीन संपर्क व्यक्ति का नाम *",
    emRel: "संबंध *",
    emPhone: "आपातकालीन मोबाइल नंबर *",
    continuePay: "भुगतान के लिए आगे बढ़ें",
    editDetails: "विवरण बदलें",
    step2Title: "चरण 2: स्वास्थ्य जानकारी, नियम एवं भुगतान",
    medNote: "वैकल्पिक स्वास्थ्य जानकारी केवल अधिकृत रेस मेडिकल अधिकारियों तक सीमित रहती है।",
    medCond: "कोई मौजूदा स्वास्थ्य समस्या (वैकल्पिक)",
    allergies: "एलर्जी (वैकल्पिक)",
    singleTerms:
      "मैं पुष्टि करता/करती हूँ कि दी गई सभी जानकारी (आयु सत्यापन हेतु आधार सहित) सही है, मैं दौड़ के लिए शारीरिक रूप से स्वस्थ हूँ, आवश्यकता पड़ने पर आपातकालीन चिकित्सा सहायता की सहमति देता/देती हूँ, और कार्यक्रम के नियमों एवं शर्तों से सहमत हूँ।",
    proceedPay: "भुगतान करें",
    processing: "प्रक्रिया जारी है...",
    flagOff: "प्रारंभ समय",
  },
};

function RegisterWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCat = Number(searchParams.get("category") || "0");
  const { lang, toggleLang } = useLanguage();
  const t = TEXT[lang];

  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [deadline, setDeadline] = useState<string>("2027-01-14");
  const [qrConfig, setQrConfig] = useState<{
    qrUrl: string;
    upiId: string;
    payeeName: string;
  }>({ qrUrl: "", upiId: "", payeeName: "Sunflower School of Excellence" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [qrOrder, setQrOrder] = useState<{
    registrationCode: string;
    amountInr: number;
  } | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    dob: "",
    gender: "Male",
    aadhaarNumber: "",
    bloodGroup: "O+",
    mobile: "",
    email: "",
    address: "",
    city: "Sohagpur, Narmadapuram",
    state: "Madhya Pradesh",
    pinCode: "461771",
    emergencyContactName: "",
    emergencyContactRelation: "Parent",
    emergencyContactPhone: "",
    categoryId: preselectedCat || 0,
    medicalConditions: "",
    allergies: "",
    termsAccepted: false,
  });

  useEffect(() => {
    fetch("/api/event")
      .then((r) => r.json())
      .then((data) => {
        const cats: Category[] = data.categories || [];
        setCategories(cats);
        if (data.event?.registration_deadline) {
          setDeadline(data.event.registration_deadline);
        }
        setQrConfig({
          qrUrl: data.event?.payment_qr_url || "",
          upiId: data.event?.upi_id || "",
          payeeName: data.event?.upi_payee_name || "Sunflower School of Excellence",
        });
        setForm((prev) => ({
          ...prev,
          categoryId:
            prev.categoryId && cats.some((c) => c.id === prev.categoryId)
              ? prev.categoryId
              : cats[0]?.id || 0,
        }));
      })
      .catch(() => setError("Failed to load race categories."))
      .finally(() => setLoading(false));
  }, []);

  const selectedCategory = categories.find((c) => c.id === form.categoryId);

  const update = (field: string, value: unknown) => {
    setError(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep1 = (): string | null => {
    if (form.fullName.trim().length < 2) return "Please enter your full name.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.dob)) return "Please enter your date of birth.";
    if (!isValidAadhaar(form.aadhaarNumber))
      return lang === "hi"
        ? "कृपया सही 12-अंकीय आधार कार्ड नंबर दर्ज करें (गलत या नकली नंबर मान्य नहीं है)।"
        : "Enter a valid 12-digit Aadhaar Card number (invalid checksum or random number).";
    if (!isValidIndianMobile(form.mobile))
      return lang === "hi"
        ? "कृपया सही 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।"
        : "Enter a valid 10-digit Indian mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return "Enter a valid email address.";
    if (form.address.trim().length < 5) return "Please enter your complete address.";
    if (form.city.trim().length < 2 || form.state.trim().length < 2)
      return "City and State are required.";
    if (!/^\d{6}$/.test(form.pinCode.trim())) return "Enter a valid 6-digit PIN code.";
    if (form.emergencyContactName.trim().length < 2)
      return "Emergency contact person is required.";
    if (!isValidIndianMobile(form.emergencyContactPhone))
      return lang === "hi"
        ? "कृपया सही 10-अंकीय आपातकालीन मोबाइल नंबर दर्ज करें।"
        : "Enter a valid 10-digit emergency contact number.";
    if (!form.categoryId) return "Please select a race category.";
    return null;
  };

  const nextStep = () => {
    const err = validateStep1();
    if (err) {
      setError(err);
      return;
    }
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePayNow = async () => {
    if (!form.termsAccepted) {
      setError(
        lang === "hi"
          ? "आगे बढ़ने के लिए कृपया नियम एवं शर्तें स्वीकार करें।"
          : "Please tick the Terms & Conditions checkbox to proceed."
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const regRes = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const regData = await regRes.json();
      if (!regRes.ok) {
        setError(regData.error || "Registration validation failed.");
        setSubmitting(false);
        return;
      }

      setQrOrder({
        registrationCode: regData.registrationCode,
        amountInr: regData.amountInr,
      });
      setSubmitting(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected error.");
      setSubmitting(false);
    }
  };

  const submitUtrPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrOrder) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/upi-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationCode: qrOrder.registrationCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit UTR reference.");
        setSubmitting(false);
        return;
      }
      router.push(`/confirmation/${qrOrder.registrationCode}`);
    } catch {
      setError("Network error while submitting UTR.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF4D00]" />
      </div>
    );
  }

  return (
    <div className="bg-[#F6F6F4] min-h-screen py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-2 mb-6">
          <div>
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#FF4D00]">
              {t.subtitle} •{" "}
              {lang === "hi"
                ? `पंजीकरण अंतिम तिथि: ${new Date(deadline).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" })}`
                : `Registration Closes: ${new Date(deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mt-0.5">
              {t.title}
            </h1>
          </div>
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] text-white text-xs font-bold shrink-0"
          >
            <Globe className="w-4 h-4 text-[#FF4D00]" />
            {lang === "en" ? "हिंदी में भरें" : "Switch to English"}
          </button>
        </div>

        {/* 2-Step Progress Indicator */}
        <div className="mb-6 bg-white rounded-2xl p-3 sm:p-5 border border-zinc-200 shadow-sm">
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {[t.step1, t.step2].map((label, idx) => {
              const active = idx === step;
              const done = idx < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => idx < step && setStep(idx)}
                  disabled={idx > step}
                  className={`flex items-center justify-center gap-2 p-2.5 sm:p-3 rounded-xl transition ${
                    active
                      ? "bg-[#FF4D00]/10 text-[#FF4D00]"
                      : done
                      ? "text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      : "text-zinc-400 cursor-not-allowed"
                  }`}
                >
                  <span
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      active
                        ? "bg-[#FF4D00] text-white"
                        : done
                        ? "bg-emerald-600 text-white"
                        : "bg-zinc-200 text-zinc-600"
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </span>
                  <span className="text-[11px] sm:text-sm font-bold uppercase tracking-wide text-left">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm p-4 sm:p-10">
          {step === 0 && (
            <div className="space-y-7">
              {/* Race Category Selection */}
              <div className="space-y-3">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase">
                  {t.selectCat}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {categories.map((cat) => {
                    const selected = form.categoryId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => update("categoryId", cat.id)}
                        className={`text-left p-4 rounded-2xl border-2 transition ${
                          selected
                            ? "border-[#FF4D00] bg-[#FF4D00]/5"
                            : "border-zinc-200 hover:border-zinc-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0A0A0B] text-white">
                            {cat.distance_km} KM
                          </span>
                          <span className="font-mono font-extrabold text-lg text-[#FF4D00]">
                            ₹{cat.fee_inr}
                          </span>
                        </div>
                        <div className="font-display text-base font-extrabold uppercase mt-2">
                          {cat.name}
                        </div>
                        <div className="text-xs text-zinc-500 mt-1">
                          {t.flagOff}: {cat.start_time}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personal, Aadhaar, Blood Group & Emergency Details */}
              <div className="space-y-4">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase">
                  {t.runnerDetails}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.fullName}
                    </label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => update("fullName", e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.dob}
                    </label>
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) => update("dob", e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.gender}
                    </label>
                    <select
                      value={form.gender}
                      onChange={(e) => update("gender", e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-Binary">Non-Binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.aadhaar}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      value={form.aadhaarNumber}
                      onChange={(e) => update("aadhaarNumber", e.target.value.replace(/\D/g, ""))}
                      placeholder="12-digit Aadhaar Number"
                      className="w-full min-h-[48px] text-base font-mono px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.bloodGroup}
                    </label>
                    <select
                      value={form.bloodGroup}
                      onChange={(e) => update("bloodGroup", e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    >
                      {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.mobile}
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.mobile}
                      onChange={(e) => update("mobile", e.target.value.replace(/\D/g, ""))}
                      placeholder="9876543210"
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.email}
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      placeholder="runner@example.com"
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.address}
                    </label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => update("address", e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.city}
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => update("city", e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                        {t.state}
                      </label>
                      <input
                        type="text"
                        value={form.state}
                        onChange={(e) => update("state", e.target.value)}
                        className="w-full min-h-[48px] text-base px-3 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                        {t.pin}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={form.pinCode}
                        onChange={(e) => update("pinCode", e.target.value.replace(/\D/g, ""))}
                        className="w-full min-h-[48px] text-base px-3 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                      {t.emName}
                    </label>
                    <input
                      type="text"
                      value={form.emergencyContactName}
                      onChange={(e) => update("emergencyContactName", e.target.value)}
                      className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                        {t.emRel}
                      </label>
                      <select
                        value={form.emergencyContactRelation}
                        onChange={(e) => update("emergencyContactRelation", e.target.value)}
                        className="w-full min-h-[48px] text-base px-3 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      >
                        <option value="Parent">Parent</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Friend">Friend</option>
                        <option value="Coach">Coach</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-zinc-600 mb-1.5">
                        {t.emPhone}
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={form.emergencyContactPhone}
                        onChange={(e) =>
                          update("emergencyContactPhone", e.target.value.replace(/\D/g, ""))
                        }
                        className="w-full min-h-[48px] text-base px-3 py-3 rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase">
                {t.step2Title}
              </h2>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{t.medNote}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={form.medicalConditions}
                  onChange={(e) => update("medicalConditions", e.target.value)}
                  placeholder={t.medCond}
                  className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300"
                />
                <input
                  type="text"
                  value={form.allergies}
                  onChange={(e) => update("allergies", e.target.value)}
                  placeholder={t.allergies}
                  className="w-full min-h-[48px] text-base px-4 py-3 rounded-xl border border-zinc-300"
                />
              </div>

              {/* Single Terms & Conditions Checkbox */}
              <label className="flex items-start gap-3 p-4 rounded-2xl border-2 border-zinc-200 cursor-pointer hover:bg-zinc-50 text-sm">
                <input
                  type="checkbox"
                  checked={form.termsAccepted}
                  onChange={(e) => update("termsAccepted", e.target.checked)}
                  className="mt-1 w-5 h-5 accent-[#FF4D00] shrink-0"
                />
                <span className="leading-relaxed">
                  {t.singleTerms} <span className="text-red-600 font-bold">*</span>
                </span>
              </label>

              {/* Review & Total */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#0A0A0B] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-zinc-400 block">
                    {form.fullName} • {selectedCategory?.name} • Blood: {form.bloodGroup}
                  </span>
                  <div className="font-display text-4xl font-extrabold text-[#FF4D00] mt-1">
                    ₹{selectedCategory?.fee_inr.toLocaleString("en-IN")}
                  </div>
                  <span className="text-xs text-zinc-400">
                    {lang === "hi"
                      ? "UPI QR कोड (PhonePe / GPay / Paytm / BHIM)"
                      : "Scan & Pay via UPI QR (PhonePe / GPay / Paytm / BHIM)"}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePayNow}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold uppercase tracking-wider text-lg shadow-lg hover:brightness-110 disabled:opacity-60 transition"
                >
                  {submitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <CreditCard className="w-5 h-5" />
                  )}
                  {submitting ? t.processing : t.proceedPay}
                </button>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between gap-3 pt-8 mt-8 border-t border-zinc-200">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep(0)}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-3 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" /> {t.editDetails}
            </button>

            {step === 0 && (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-1.5 px-6 sm:px-7 py-3 rounded-xl bg-[#0A0A0B] hover:bg-[#FF4D00] text-white text-sm font-bold uppercase tracking-wider transition"
              >
                {t.continuePay} <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* UPI QR Code Payment Modal */}
      {qrOrder && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={submitUtrPayment}
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-7 shadow-2xl space-y-4 my-auto"
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#FF4D00]/10 text-[#FF4D00] text-xs font-extrabold uppercase tracking-wider">
                {lang === "hi" ? "UPI QR भुगतान" : "Scan & Pay via UPI QR"}
              </span>
              <span className="font-mono text-xs text-zinc-500">{qrOrder.registrationCode}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F6F6F4] flex justify-between items-center">
              <span className="text-sm font-medium text-zinc-700">
                {lang === "hi" ? "देय राशि" : "Payable Amount"}
              </span>
              <span className="font-display text-2xl font-extrabold text-[#0A0A0B]">
                ₹{qrOrder.amountInr.toLocaleString("en-IN")}
              </span>
            </div>

            {qrConfig.qrUrl ? (
              <div className="flex flex-col items-center p-4 rounded-2xl border border-zinc-200 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrConfig.qrUrl}
                  alt="Marathon Payment UPI QR Code"
                  className="w-56 h-56 object-contain rounded-xl"
                />
                {qrConfig.upiId && (
                  <p className="mt-2 font-mono text-xs text-zinc-600">
                    UPI ID: <strong>{qrConfig.upiId}</strong>
                  </p>
                )}
                {qrConfig.upiId && (
                  <a
                    href={`upi://pay?pa=${encodeURIComponent(qrConfig.upiId)}&pn=${encodeURIComponent(qrConfig.payeeName)}&am=${qrOrder.amountInr}&cu=INR&tn=${encodeURIComponent(qrOrder.registrationCode)}`}
                    className="mt-3 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#0A0A0B] text-white text-xs font-bold uppercase tracking-wider"
                  >
                    {lang === "hi" ? "UPI ऐप में खोलें" : "Open UPI App"}
                  </a>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                {lang === "hi"
                  ? "आयोजक द्वारा अभी तक एडमिन पैनल में QR कोड अपलोड नहीं किया गया है।"
                  : "Organizer has not uploaded the Payment QR Code in /admin yet. Please upload it in Admin → Event & Categories."}
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E11D48] text-white font-display font-bold uppercase tracking-wider text-sm"
              >
                {submitting
                  ? t.processing
                  : lang === "hi"
                  ? "मैंने भुगतान कर दिया है (Done)"
                  : "I Have Completed Payment"}
              </button>
              <button
                type="button"
                onClick={() => setQrOrder(null)}
                className="w-full py-2 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100"
              >
                {lang === "hi" ? "रद्द करें" : "Cancel"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#FF4D00]" />
        </div>
      }
    >
      <RegisterWizard />
    </Suspense>
  );
}
