import { useMemo } from "react";

type Celebration = {
  key: string;
  title: string;
  message: string;
  icon: string;
  decoration: string;
  particles: string[];
};

function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function dateKey(date: Date) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function getCelebration(now: Date): Celebration | null {
  const year = now.getFullYear();
  const today = dateKey(now);
  const easter = easterSunday(year);
  const easterKey = dateKey(easter);
  const goodFriday = new Date(easter);
  goodFriday.setDate(easter.getDate() - 2);
  const easterMonday = new Date(easter);
  easterMonday.setDate(easter.getDate() + 1);
  const goodFridayKey = dateKey(goodFriday);
  const easterMondayKey = dateKey(easterMonday);

  if ((now.getMonth() === 11 && now.getDate() >= 30) || (now.getMonth() === 0 && now.getDate() <= 2)) {
    return { key: "new-year", title: "Happy New Year!", message: "Wishing you a bright year filled with new opportunities.", icon: "🎆", decoration: "new-year", particles: ["✨", "🎊", "⭐", "🎉"] };
  }
  if (now.getMonth() === 11 && now.getDate() >= 1 && now.getDate() <= 26) {
    return { key: "christmas", title: "Merry Christmas!", message: "Warm wishes for a joyful festive season from HomeStaff Zimbabwe.", icon: "🎄", decoration: "christmas", particles: ["❄️", "✨", "⭐", "❄️"] };
  }
  const easterSaturday = new Date(easter);\n  easterSaturday.setDate(easter.getDate() - 1);\n  const easterSaturdayKey = dateKey(easterSaturday);\n  if (today === goodFridayKey || today === easterSaturdayKey || today === easterKey || today === easterMondayKey) {
    return { key: "easter", title: "Happy Easter", message: "Wishing you peace, hope and a joyful Easter.", icon: "🐣", decoration: "easter", particles: ["🌸", "🌼", "🦋", "✨"] };
  }
  if (now.getMonth() === 1 && now.getDate() === 14) {
    return { key: "valentines", title: "Happy Valentine's Day", message: "Celebrating kindness, care and connection.", icon: "❤️", decoration: "valentines", particles: ["❤️", "💕", "✨", "💗"] };
  }
  if (now.getMonth() === 3 && now.getDate() === 18) {
    return { key: "independence", title: "Happy Independence Day, Zimbabwe!", message: "Celebrating Zimbabwe, its people and its possibilities.", icon: "🇿🇼", decoration: "national", particles: ["🇿🇼", "✨", "⭐", "🇿🇼"] };
  }
  if (now.getMonth() === 4 && now.getDate() === 1) {
    return { key: "workers-day", title: "Happy Workers' Day", message: "Honouring the people whose hard work keeps our homes and communities moving.", icon: "🌟", decoration: "national", particles: ["🌟", "👏", "✨", "🌟"] };
  }
  if (now.getMonth() === 4 && now.getDate() === 25) {
    return { key: "africa-day", title: "Happy Africa Day", message: "Celebrating Africa's people, cultures and shared future.", icon: "🌍", decoration: "africa", particles: ["🌍", "✨", "🌱", "⭐"] };
  }
  if (now.getMonth() === 7 && now.getDate() >= 8 && now.getDate() <= 14 && now.getDay() === 1) {
    return { key: "heroes-day", title: "Zimbabwe Heroes Day", message: "Remembering the courage and sacrifice that shaped our nation.", icon: "🇿🇼", decoration: "national", particles: ["🇿🇼", "⭐", "✨", "🇿🇼"] };
  }
  if (now.getMonth() === 7 && now.getDate() >= 9 && now.getDate() <= 15 && now.getDay() === 2) {
    return { key: "defence-forces", title: "Zimbabwe Defence Forces Day", message: "Recognising service and dedication to the nation.", icon: "🇿🇼", decoration: "national", particles: ["🇿🇼", "⭐", "✨", "🇿🇼"] };
  }
  if (now.getMonth() === 11 && now.getDate() === 22) {
    return { key: "unity-day", title: "Zimbabwe Unity Day", message: "Celebrating unity, peace and togetherness.", icon: "🇿🇼", decoration: "national", particles: ["🇿🇼", "🤝", "✨", "⭐"] };
  }
  return null;
}

export function SeasonalCelebration() {
  const celebration = useMemo(() => getCelebration(new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Harare" }))), []);
  if (!celebration) return null;

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-2 z-30 flex justify-center px-4" aria-hidden="true">
        <div className="relative flex w-full max-w-3xl items-center justify-around before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-white/45">
          {["bg-red-400", "bg-amber-300", "bg-emerald-300", "bg-sky-300", "bg-red-400", "bg-amber-300", "bg-emerald-300", "bg-sky-300", "bg-red-400"].map((light, index) => (
            <span key={index} className={`relative z-10 size-2.5 rounded-full border border-white/60 shadow-[0_0_10px_currentColor] motion-safe:animate-pulse ${light} ${index % 2 === 0 ? "[animation-delay:180ms]" : "[animation-delay:650ms]"}`} />
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <span key={index} className="absolute top-[-1rem] motion-safe:animate-[seasonal-fall_8s_linear_infinite] text-sm opacity-80" style={{ left: `${(index * 37) % 100}%`, animationDelay: `${(index % 8) * -1.1}s`, animationDuration: `${6 + (index % 5)}s` }}>{celebration.particles[index % celebration.particles.length]}</span>
        ))}
      </div>
      <div className="pointer-events-none absolute right-4 top-12 z-20 flex flex-col items-center drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)] sm:right-8" aria-hidden="true">
        <span className="text-4xl leading-none sm:text-5xl">{celebration.icon}</span>
        <span className="mt-1 rounded-full border border-white/25 bg-white/15 px-2 py-1 text-[9px] font-bold tracking-wide text-white backdrop-blur-sm">{celebration.title}</span>
      </div>
      <style>{`@keyframes seasonal-fall { 0% { transform: translate3d(0,-1rem,0) rotate(0deg); opacity: 0; } 12% { opacity: .8; } 88% { opacity: .8; } 100% { transform: translate3d(2rem,42rem,0) rotate(220deg); opacity: 0; } }`}</style>
    </>
  );
}
