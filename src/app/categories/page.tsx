import Link from "next/link";
import { queryAll, queryOne } from "@/lib/db";
import { Clock, ArrowRight, Award } from "lucide-react";

export const dynamic = "force-dynamic";

interface CategoryRow {
  id: number;
  name: string;
  distance_km: number;
  fee_inr: number;
  start_time: string;
  description: string;
  prizes: string;
}

export default async function CategoriesPage() {
  const event = await queryOne<{ registration_deadline: string }>(
    "SELECT registration_deadline FROM event_settings WHERE id = 1"
  );
  const categories = await queryAll<CategoryRow>(
    "SELECT * FROM race_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
  );

  return (
    <div className="bg-[#F6F6F4] min-h-screen py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
            Sohagpur Marathon 2027
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight mt-1">
            Race Categories
          </h1>
          {event?.registration_deadline && (
            <p className="mt-2 inline-block px-3.5 py-1 rounded-full bg-[#FF4D00]/10 text-[#FF4D00] text-xs font-bold uppercase tracking-wider">
              Registration Closes:{" "}
              {new Date(event.registration_deadline).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          )}
        </div>

        <div className="space-y-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-sm"
            >
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-[#0A0A0B] text-white font-mono text-xs font-bold">
                    {cat.distance_km} KM
                  </span>
                  <span className="text-xs font-semibold text-zinc-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FF4D00]" /> {cat.start_time}
                  </span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">
                  {cat.name}
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">{cat.description}</p>
                {cat.prizes && (
                  <div className="pt-2 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                      <Award className="w-3.5 h-3.5 text-[#FF4D00]" /> Prizes
                    </div>
                    {cat.prizes.split("|").map((p) => (
                      <div key={p} className="text-xs font-semibold text-zinc-800">
                        • {p.trim()}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center sm:flex-col sm:items-end justify-between gap-3 border-t sm:border-t-0 pt-4 sm:pt-0 border-zinc-100 shrink-0">
                <div className="sm:text-right">
                  <span className="text-[11px] text-zinc-500 block uppercase font-bold">
                    Entry Fee
                  </span>
                  <span className="font-display text-3xl sm:text-4xl font-extrabold">
                    ₹{cat.fee_inr}
                  </span>
                </div>
                <Link
                  href={`/register?category=${cat.id}`}
                  className="inline-flex items-center justify-center gap-2 px-6 h-12 rounded-xl bg-[#0A0A0B] hover:bg-[#FF4D00] text-white font-display font-bold uppercase tracking-wider text-sm transition"
                >
                  Register <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
