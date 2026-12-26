import { Calendar, Clock, MapPin } from "lucide-react";

const SCHEDULE = [
  {
    day: "Race Day — Sunday, 17 Jan 2027",
    items: [
      { time: "06:00 AM", title: "Reporting & Document Check", desc: "Report at Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771 with your PDF & Aadhaar Card." },
      { time: "06:15 AM", title: "Warm-Up & Briefing", desc: "Group warm-up and Tatvam environmental pledge." },
      { time: "06:30 AM", title: "Men's Open (7 KM) Flag-Off", desc: "District Level 7 KM Men's Open start." },
      { time: "06:45 AM", title: "Women's Open (5 KM) Flag-Off", desc: "District Level 5 KM Women's Open start." },
      { time: "07:00 AM", title: "Under 16 (3 KM) Flag-Off", desc: "3 KM Youth Marathon start for Boys & Girls." },
      { time: "08:30 AM", title: "Prize & Medal Ceremony", desc: "1st, 2nd, and 3rd Cash Prize + Gold/Silver/Bronze Medal distribution." },
    ],
  },
];

export default function SchedulePage() {
  return (
    <div className="bg-[#F6F6F4] min-h-screen py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF4D00]">
            Sohagpur Marathon - 2027
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight mt-1">
            Event Schedule
          </h1>
        </div>

        {SCHEDULE.map((block) => (
          <div key={block.day} className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-8 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#FF4D00]" />
              {block.day}
            </h2>
            <div className="divide-y divide-zinc-100">
              {block.items.map((item) => (
                <div key={item.title} className="py-3.5 flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-6">
                  <div className="font-mono text-xs font-bold text-[#FF4D00] sm:w-28 shrink-0 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {item.time}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-zinc-600 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="p-5 rounded-2xl bg-[#0A0A0B] text-white flex items-start gap-3 text-xs sm:text-sm">
          <MapPin className="w-5 h-5 text-[#FF4D00] shrink-0" />
          <span>Venue: Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771 • Reporting Time: 6:00 AM.</span>
        </div>
      </div>
    </div>
  );
}
