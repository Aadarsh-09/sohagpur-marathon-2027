"use client";

import { useEffect, useState } from "react";

function computeRemaining(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export default function CountdownTimer({ eventDate }: { eventDate: string }) {
  const target = `${eventDate}T06:00:00+05:30`;
  const [time, setTime] = useState(() => computeRemaining(target));

  useEffect(() => {
    const id = setInterval(() => {
      setTime(computeRemaining(target));
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  const blocks = [
    { label: "Days", value: time.days },
    { label: "Hours", value: time.hours },
    { label: "Minutes", value: time.minutes },
    { label: "Seconds", value: time.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md">
      {blocks.map((b) => (
        <div
          key={b.label}
          className="bg-black/65 backdrop-blur-md border border-white/15 rounded-xl px-3 py-3 sm:py-4 text-center"
        >
          <div className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {String(b.value).padStart(2, "0")}
          </div>
          <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#FF4D00] font-semibold mt-1">
            {b.label}
          </div>
        </div>
      ))}
    </div>
  );
}
