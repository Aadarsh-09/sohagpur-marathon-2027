import { ShieldAlert } from "lucide-react";

const RULES = [
  "Carry your printed Confirmation PDF and original Aadhaar Card on race day (Sunday, 17 Jan 2027 at 6:00 AM).",
  "BIBs are strictly non-transferable and must be worn visibly on the front during the race.",
  "Participants for the Under-16 (3 KM) category must be under 16 years of age as verified by Aadhaar.",
  "Report at Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771 by 6:00 AM sharp.",
  "No bicycles, motorized vehicles, or pets are permitted on the course.",
  "Medical volunteers reserve the right to stop any participant who appears medically unfit to continue.",
];

export default function RulesPage() {
  return (
    <div className="bg-[#F6F6F4] min-h-screen py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-zinc-200 p-6 sm:p-10 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
            Sohagpur Marathon 2027
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase mt-1">
            Rules &amp; Guidelines
          </h1>
        </div>

        <ul className="space-y-4">
          {RULES.map((rule, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-zinc-700 leading-relaxed">
              <span className="w-6 h-6 rounded-full bg-[#0A0A0B] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            Ensure your emergency contact and blood group details are accurate before race day.
          </span>
        </div>
      </div>
    </div>
  );
}
