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
    return { key: "christmas", title: "Merry Christmas!", particles: [] };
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
    <svg viewBox="0 0 220 170" className="absolute -right-[5%] -top-[19%] z-20 w-[82%] -rotate-[12deg] drop-shadow-[0_10px_9px_rgba(0,0,0,.48)]" aria-hidden="true">
      <defs>
        <linearGradient id="hs-hat-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff3544"/><stop offset=".38" stopColor="#d20d24"/><stop offset=".76" stopColor="#a8061b"/><stop offset="1" stopColor="#720817"/></linearGradient>
        <linearGradient id="hs-fur" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff"/><stop offset=".52" stopColor="#f2eee8"/><stop offset="1" stopColor="#c9c2b9"/></linearGradient>
        <filter id="hs-fur-grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="8"/><feColorMatrix values="1 0 0 0 .8  0 1 0 0 .8  0 0 1 0 .8  0 0 0 .18 0"/><feBlend in="SourceGraphic" mode="soft-light"/></filter>
      </defs>
      <path d="M24 113 C39 53 95 8 174 15 C150 43 153 80 190 115 C136 98 80 99 24 113Z" fill="url(#hs-hat-red)"/>
      <path d="M45 91 C77 49 119 26 166 20" fill="none" stroke="#ff777c" strokeWidth="5" strokeLinecap="round" opacity=".35"/>
      <path d="M24 111 C66 91 132 94 190 115 C202 120 202 139 188 145 C135 125 75 127 22 139 C7 136 9 117 24 111Z" fill="url(#hs-fur)" stroke="#d7d0c8" strokeWidth="2" filter="url(#hs-fur-grain)"/>
      <path d="M25 116 C65 101 128 104 185 122" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".72"/>
      <path d="M180 112 C201 104 218 119 214 139 C211 159 190 169 174 156 C159 144 163 120 180 112Z" fill="url(#hs-fur)" stroke="#d4cdc4" strokeWidth="2" filter="url(#hs-fur-grain)"/>
      <path d="M178 120 C190 114 203 119 207 130" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8"/>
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

      <div className="pointer-events-none absolute right-3 top-[12.25rem] z-20 size-[30vw] max-h-56 max-w-56 sm:right-10 sm:top-[13rem] sm:size-48 lg:right-[8%] lg:top-[13rem] lg:size-56" aria-hidden="true">
        <div className="absolute -inset-5 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="homestaff-earth-globe absolute inset-0 overflow-hidden rounded-full border border-[#d8e2d8]/45 shadow-[inset_-28px_-16px_38px_rgba(0,0,0,.72),inset_10px_7px_22px_rgba(255,255,255,.34),0_22px_48px_rgba(0,0,0,.52)]">
          <div className="homestaff-earth-map absolute inset-0" />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_30%_25%,rgba(255,255,255,.38),transparent_38%),linear-gradient(90deg,rgba(0,0,0,.12),transparent_38%,rgba(0,0,0,.58))]" />
          <div className="absolute inset-y-0 left-0 w-[18%] rounded-l-full bg-gradient-to-r from-slate-950/45 to-transparent" />
        </div>
        {celebration?.key === "christmas" && <SantaHat />}
        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-bold tracking-[.22em] text-white/70 drop-shadow sm:text-[10px]">ONE WORLD. MANY POSSIBILITIES.</span>
      </div>

      {celebration && (
        <>
          {celebration.particles.length > 0 && <div className="pointer-events-none absolute inset-x-0 top-8 z-10 h-[42%] overflow-hidden" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="absolute top-[-1rem] text-sm opacity-80 motion-safe:animate-[seasonal-fall_8s_linear_infinite]" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * -1.1}s`, animationDuration: `${6 + (i % 5)}s` }}>{celebration.particles[i % celebration.particles.length]}</span>
            ))}
          </div>}
          <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-sm sm:bottom-6 sm:text-xs" aria-hidden="true">{celebration.title}</div>
        </>
      )}

      <style>{`
        .homestaff-earth-map { background-image: url("https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x5400x2700.jpg"); background-size: 200% 100%; background-position: 0% 50%; filter: sepia(.28) saturate(.86) hue-rotate(126deg) contrast(1.12); animation: homestaff-earth-turn 24s linear infinite; }
        @keyframes homestaff-earth-turn { from { background-position: 0% 50%; } to { background-position: 100% 50%; } }
        @keyframes seasonal-fall { 0% { transform: translate3d(0,-1rem,0) rotate(0deg); opacity: 0; } 12% { opacity: .8; } 88% { opacity: .8; } 100% { transform: translate3d(2rem,42rem,0) rotate(220deg); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .homestaff-earth-map { animation: none; } }
      `}</style>
    </>
  );
}
