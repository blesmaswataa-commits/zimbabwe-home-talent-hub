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



export function SeasonalCelebration() {
  const celebration = useMemo(() => {
    const zimbabweNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Harare" }));
    return getCelebration(zimbabweNow);
  }, []);

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 px-3 sm:px-6" aria-hidden="true">
        <div className="homestaff-live-lights relative mx-auto flex h-9 w-full max-w-5xl items-start justify-around">
          <span className="absolute left-0 right-0 top-[11px] h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#f4dfaa]/65 to-transparent shadow-[0_1px_5px_rgba(255,221,150,.35)]" />
          {["#ffd36b", "#a5f3d0", "#9bd4ff", "#ffc0cf", "#ffe19a", "#9df0d7", "#a9d9ff", "#ffc0cf", "#ffd36b", "#a5f3d0", "#9bd4ff"].map((color, i) => (
            <span key={i} className="relative z-10 mt-[5px] flex size-[15px] items-center justify-center rounded-full border border-white/65 bg-white/15 shadow-[0_0_5px_rgba(255,255,255,.35)]">
              <span className="size-[9px] rounded-full motion-safe:animate-[homestaff-bulb-glow_3.2s_ease-in-out_infinite] shadow-[0_0_10px_2px_currentColor,0_0_20px_currentColor]" style={{ backgroundColor: color, color, animationDelay: `${i * 190}ms` }} />
            </span>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute right-4 top-[10rem] z-20 size-[21vw] max-h-36 max-w-36 sm:right-10 sm:top-[10rem] sm:size-44 lg:right-[8%] lg:top-[10.5rem] lg:size-52" aria-hidden="true">
        <div className="absolute -inset-5 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="homestaff-earth-globe absolute inset-0 overflow-hidden rounded-full border border-[#d8e2d8]/45 shadow-[inset_-28px_-16px_38px_rgba(0,0,0,.72),inset_10px_7px_22px_rgba(255,255,255,.34),0_22px_48px_rgba(0,0,0,.52)]">
          <div className="homestaff-earth-map absolute inset-0" />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_30%_25%,rgba(255,255,255,.38),transparent_38%),linear-gradient(90deg,rgba(0,0,0,.12),transparent_38%,rgba(0,0,0,.58))]" />
          <div className="absolute inset-y-0 left-0 w-[18%] rounded-l-full bg-gradient-to-r from-slate-950/45 to-transparent" />
        </div>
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
        .homestaff-earth-globe { isolation: isolate; background: radial-gradient(circle at 30% 24%, #c9e7df 0%, #4d9b94 38%, #153f49 72%, #061b26 100%); }
        .homestaff-earth-map { background-image: url("https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x5400x2700.jpg"); background-repeat: repeat-x; background-size: 200% 100%; background-position: 0% 50%; filter: saturate(1.12) contrast(1.08) brightness(.94); animation: homestaff-earth-turn 36s linear infinite; will-change: background-position; }
        @keyframes homestaff-earth-turn { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
        @keyframes homestaff-bulb-glow { 0%,100% { opacity:.72; transform:scale(.88); filter:brightness(.92); } 50% { opacity:1; transform:scale(1.08); filter:brightness(1.28); } }
        @keyframes seasonal-fall { 0% { transform: translate3d(0,-1rem,0) rotate(0deg); opacity: 0; } 12% { opacity: .8; } 88% { opacity: .8; } 100% { transform: translate3d(2rem,42rem,0) rotate(220deg); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .homestaff-earth-map, .homestaff-live-lights span span { animation: none; } }
      `}</style>
    </>
  );
}
