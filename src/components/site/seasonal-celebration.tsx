import { useMemo } from "react";

type Celebration = { key: string; title: string; particles: string[] };

function easterSunday(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  return new Date(year, month - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
const key = (d: Date) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

function getCelebration(now: Date): Celebration | null {
  const year = now.getFullYear(), today = key(now), easter = easterSunday(year);
  const goodFriday = new Date(easter), saturday = new Date(easter), monday = new Date(easter);
  goodFriday.setDate(easter.getDate() - 2); saturday.setDate(easter.getDate() - 1); monday.setDate(easter.getDate() + 1);
  if ((now.getMonth() === 11 && now.getDate() >= 30) || (now.getMonth() === 0 && now.getDate() <= 2))
    return { key: "new-year", title: "Happy New Year!", particles: ["✨", "🎊", "⭐", "🎉"] };
  if (now.getMonth() === 11 && now.getDate() >= 1 && now.getDate() <= 26)
    return { key: "christmas", title: "Merry Christmas!", particles: ["❄️", "✨", "⭐", "❄️"] };
  if ([key(goodFriday), key(saturday), key(easter), key(monday)].includes(today))
    return { key: "easter", title: "Happy Easter", particles: ["🌸", "🌼", "🦋", "✨"] };
  if (now.getMonth() === 1 && now.getDate() === 14)
    return { key: "valentines", title: "Happy Valentine's Day", particles: ["❤️", "💕", "✨", "💗"] };
  if (now.getMonth() === 3 && now.getDate() === 18)
    return { key: "independence", title: "Happy Independence Day, Zimbabwe!", particles: ["🇿🇼", "✨", "⭐"] };
  if (now.getMonth() === 4 && now.getDate() === 1)
    return { key: "workers-day", title: "Happy Workers' Day", particles: ["🌟", "👏", "✨"] };
  if (now.getMonth() === 4 && now.getDate() === 25)
    return { key: "africa-day", title: "Happy Africa Day", particles: ["🌍", "✨", "🌱"] };
  if (now.getMonth() === 7 && now.getDate() >= 8 && now.getDate() <= 14 && now.getDay() === 1)
    return { key: "heroes-day", title: "Zimbabwe Heroes Day", particles: ["🇿🇼", "⭐", "✨"] };
  if (now.getMonth() === 7 && now.getDate() >= 9 && now.getDate() <= 15 && now.getDay() === 2)
    return { key: "defence-forces", title: "Zimbabwe Defence Forces Day", particles: ["🇿🇼", "⭐", "✨"] };
  if (now.getMonth() === 11 && now.getDate() === 22)
    return { key: "unity-day", title: "Zimbabwe Unity Day", particles: ["🇿🇼", "🤝", "✨"] };
  return null;
}

function SantaHat() {
  return (
    <svg viewBox="0 0 150 112" className="absolute -right-1 -top-8 z-20 w-[76%] -rotate-[13deg] drop-shadow-[0_7px_7px_rgba(0,0,0,.38)] sm:-top-10" aria-hidden="true">
      <path d="M18 77 C31 28 77 4 126 12 C106 31 111 62 134 83 C99 78 61 74 18 77Z" fill="#c91f32" />
      <path d="M18 77 C47 67 94 70 134 83 C141 88 140 100 130 103 C91 91 49 91 13 94 C3 92 5 81 18 77Z" fill="#fff" />
      <path d="M124 77 C137 75 147 86 143 98 C139 111 123 114 114 105 C105 96 112 81 124 77Z" fill="#fff" />
      <path d="M31 72 C55 43 84 26 116 17" fill="none" stroke="#ef6870" strokeWidth="3" strokeLinecap="round" opacity=".45" />
    </svg>
  );
}

export function SeasonalCelebration() {
  const celebration = useMemo(() => {
    const zimbabweNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Harare" }));
    return getCelebration(zimbabweNow);
  }, []);

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 px-3 sm:px-6" aria-hidden="true">
        <div className="homestaff-live-lights relative mx-auto flex h-7 w-full max-w-5xl items-start justify-around">
          <span className="absolute left-0 right-0 top-2 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
          {["#f5c451", "#8ce5c1", "#8fc9ff", "#f5a5b5", "#f5c451", "#8ce5c1", "#8fc9ff", "#f5a5b5", "#f5c451", "#8ce5c1", "#8fc9ff"].map((color, i) => (
            <span key={i} className="relative z-10 mt-1.5 size-2.5 rounded-full border border-white/70 shadow-[0_0_12px_currentColor] motion-safe:animate-pulse" style={{ backgroundColor: color, color, animationDelay: `${i * 170}ms` }} />
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute right-3 top-[4.8rem] z-20 size-32 sm:right-10 sm:top-20 sm:size-52 lg:right-[8%] lg:top-24 lg:size-60" aria-hidden="true">
        <div className="absolute -inset-5 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="homestaff-earth-globe absolute inset-0 overflow-hidden rounded-full border border-sky-100/30 shadow-[inset_-22px_-12px_32px_rgba(0,0,0,.65),inset_8px_6px_18px_rgba(255,255,255,.28),0_18px_45px_rgba(0,0,0,.4)]">
          <div className="homestaff-earth-map absolute inset-0" />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_30%_25%,rgba(255,255,255,.38),transparent_38%),linear-gradient(90deg,rgba(0,0,0,.12),transparent_38%,rgba(0,0,0,.58))]" />
          <div className="absolute inset-y-0 left-0 w-[18%] rounded-l-full bg-gradient-to-r from-slate-950/45 to-transparent" />
        </div>
        {celebration?.key === "christmas" && <SantaHat />}
        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-bold tracking-[.22em] text-white/70 drop-shadow sm:text-[10px]">ONE WORLD. MANY POSSIBILITIES.</span>
      </div>

      {celebration && (
        <>
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} className="absolute top-[-1rem] text-sm opacity-80 motion-safe:animate-[seasonal-fall_8s_linear_infinite]" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * -1.1}s`, animationDuration: `${6 + (i % 5)}s` }}>{celebration.particles[i % celebration.particles.length]}</span>
            ))}
          </div>
          <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-sm sm:bottom-6 sm:text-xs" aria-hidden="true">{celebration.title}</div>
        </>
      )}

      <style>{`
        .homestaff-earth-map { background-image: url("https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x5400x2700.jpg"); background-size: 200% 100%; background-position: 0% 50%; animation: homestaff-earth-turn 24s linear infinite; }
        @keyframes homestaff-earth-turn { from { background-position: 0% 50%; } to { background-position: 100% 50%; } }
        @keyframes seasonal-fall { 0% { transform: translate3d(0,-1rem,0) rotate(0deg); opacity: 0; } 12% { opacity: .8; } 88% { opacity: .8; } 100% { transform: translate3d(2rem,42rem,0) rotate(220deg); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .homestaff-earth-map { animation: none; } }
      `}</style>
    </>
  );
}
