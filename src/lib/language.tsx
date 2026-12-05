import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Language = "en" | "sn" | "nd";

const messages: Record<Language, Record<string, string>> = {
  en: {
    "nav.workers": "Find a Worker", "nav.jobs": "Find a Job", "nav.how": "How it works", "nav.forWorkers": "For Workers", "nav.shortlist": "Shortlist", "nav.interviews": "Interviews", "nav.login": "Log in", "nav.register": "Register free", "nav.menu": "Open menu",
    "hero.eyebrow": "Every profile is reviewed before publication", "hero.title1": "Real Workers.", "hero.title2": "Reviewed Profiles.", "hero.title3": "Trusted Connections.", "hero.description": "Find reliable household workers or your next job opportunity anywhere in Zimbabwe.", "hero.findWorkers": "FIND WORKERS", "hero.findJobs": "FIND A JOB",
    "trust.reviewed": "Reviewed profiles", "trust.approved": "Approved listings", "trust.whatsapp": "WhatsApp support",
    "search.title": "Start with what your household needs", "search.description": "Search reviewed worker profiles. No account required.",
    "categories.eyebrow": "Find the right person", "categories.title": "Browse by role", "categories.description": "Start with the skills your household needs.", "categories.all": "View all categories", "categories.maid": "Domestic worker", "categories.nanny": "Nanny", "categories.cook": "Cook", "categories.gardener": "Gardener", "categories.caregiver": "Caregiver", "categories.housekeeper": "Housekeeper",
    "featured.eyebrow": "More visibility", "featured.title": "Featured workers", "featured.description": "Profiles are promoted only after the team confirms payment.", "featured.viewAll": "View all",
    "jobs.eyebrow": "New opportunities", "jobs.title": "Recent jobs", "jobs.description": "A place for reviewed domestic job listings.",
    "recent.eyebrow": "New to HomeStaff", "recent.title": "Recently reviewed workers", "recent.description": "Explore newly approved profiles.", "recent.viewAll": "View all",
    "cta.eyebrow": "For workers", "cta.title": "Ready for your next opportunity?", "cta.description": "Create a free profile so families across Zimbabwe can find you.", "cta.button": "Register as a worker",
    "footer.explore": "Explore", "footer.homeStaff": "HomeStaff", "footer.support": "Talk to our team", "footer.supportText": "Need help hiring or creating your profile? We are here to help.", "footer.built": "Built for Zimbabwean homes"
  },
  sn: {
    "nav.workers": "Tsvaga Mushandi", "nav.jobs": "Tsvaga Basa", "nav.how": "Mashandiro azvo", "nav.forWorkers": "Kune Vashandi", "nav.shortlist": "Vandasarudza", "nav.interviews": "Hurukuro", "nav.login": "Pinda", "nav.register": "Nyoresa mahara", "nav.menu": "Vhura menyu",
    "hero.eyebrow": "Maprofile ese anoongororwa asati aburitswa", "hero.title1": "Vashandi Chaivo.", "hero.title2": "Maprofile Akaongororwa.", "hero.title3": "Kubatana Kwakavimbika.", "hero.description": "Tsvaga vashandi vemumba vakavimbika kana mikana yebasa muZimbabwe yose.", "hero.findWorkers": "TSVAGA VASHANDI", "hero.findJobs": "TSVAGA BASA",
    "trust.reviewed": "Maprofile Akaongororwa", "trust.approved": "Zviziviso zvakatenderwa", "trust.whatsapp": "Rubatsiro paWhatsApp",
    "search.title": "Tanga nezvinodiwa nemusha wako", "search.description": "Tsvaga maprofile evashandi akaongororwa. Hapana account inodiwa.",
    "categories.eyebrow": "Tsvaga munhu akakukodzera", "categories.title": "Tsvaga nebasa", "categories.description": "Tanga nehunyanzvi hunodiwa nemusha wako.", "categories.all": "Ona mapoka ese", "categories.maid": "Mushandi wepamba", "categories.nanny": "Muchengeti wevana", "categories.cook": "Mubiki", "categories.gardener": "Murimi webindu", "categories.caregiver": "Muchengeti", "categories.housekeeper": "Mutariri wemba",
    "featured.eyebrow": "Kuwedzera kuonekwa", "featured.title": "Vashandi vakasarudzwa", "featured.description": "Maprofile anowedzerwa kuonekwa chete kana timu yasimbisa muripo.", "featured.viewAll": "Ona vese",
    "jobs.eyebrow": "Mikana mitsva", "jobs.title": "Mabasa achangoburwa", "jobs.description": "Nzvimbo yezviziviso zvemabasa epamba zvakaongororwa.",
    "recent.eyebrow": "Vatsva paHomeStaff", "recent.title": "Vashandi vachangobva kuongororwa", "recent.description": "Ona maprofile matsva akatenderwa.", "recent.viewAll": "Ona vese",
    "cta.eyebrow": "Kune vashandi", "cta.title": "Wagadzirira mukana mutsva here?", "cta.description": "Gadzira profile yemahara kuti mhuri dzemuZimbabwe dzikuwane.", "cta.button": "Nyoresa semushandi",
    "footer.explore": "Ongorora", "footer.homeStaff": "HomeStaff", "footer.support": "Taura nechikwata chedu", "footer.supportText": "Unoda rubatsiro pakutsvaga mushandi kana kugadzira profile? Tiripo kuti tikubatsire.", "footer.built": "Yakagadzirirwa dzimba dzeZimbabwe"
  },
  nd: {
    "nav.workers": "Dinga Isisebenzi", "nav.jobs": "Dinga Umsebenzi", "nav.how": "Indlela Esebenza Ngayo", "nav.forWorkers": "Eyabasebenzi", "nav.shortlist": "Engikukhethileyo", "nav.interviews": "Izingxoxo", "nav.login": "Ngena", "nav.register": "Bhalisa Mahala", "nav.menu": "Vula imenyu",
    "hero.eyebrow": "Wonke amaphrofayili ayahlolwa engakafakwa", "hero.title1": "Abasebenzi Bangempela.", "hero.title2": "Amaphrofayili Ahloliwe.", "hero.title3": "Ukuxhumana Okwethembekileyo.", "hero.description": "Thola abasebenzi basekhaya abathembekileyo kumbe amathuba omsebenzi eZimbabwe yonke.", "hero.findWorkers": "DINGA ABASEBENZI", "hero.findJobs": "DINGA UMSEBENZI",
    "trust.reviewed": "Amaphrofayili Ahloliwe", "trust.approved": "Izikhangiso Ezivunyiweyo", "trust.whatsapp": "Usizo kuWhatsApp",
    "search.title": "Qala ngezidingo zekhaya lakho", "search.description": "Dinga amaphrofayili abasebenzi ahloliweyo. Akudingeki i-akhawunti.",
    "categories.eyebrow": "Thola okufaneleyo", "categories.title": "Khangela ngohlobo lomsebenzi", "categories.description": "Qala ngamakhono adingwa likhaya lakho.", "categories.all": "Bona zonke izigaba", "categories.maid": "Isisebenzi sasekhaya", "categories.nanny": "Umgcinikazi wabantwana", "categories.cook": "Umpheki", "categories.gardener": "Umlimi wensimu", "categories.caregiver": "Umgcinikazi", "categories.housekeeper": "Umgcinikazi wendlu",
    "featured.eyebrow": "Ukuvezwa okwengezelelweyo", "featured.title": "Abasebenzi abakhethiweyo", "featured.description": "Amaphrofayili akhushulelwa phezulu kuphela ngemva kokuqinisekiswa kwemali.", "featured.viewAll": "Bona bonke",
    "jobs.eyebrow": "Amathuba amatsha", "jobs.title": "Imisebenzi emitsha", "jobs.description": "Indawo yezaziso zemisebenzi yasekhaya ehloliweyo.",
    "recent.eyebrow": "Abasanda kufika kuHomeStaff", "recent.title": "Abasebenzi abasanda kuhlolwa", "recent.description": "Bona amaphrofayili amatsha avunyiweyo.", "recent.viewAll": "Bona bonke",
    "cta.eyebrow": "Eyabasebenzi", "cta.title": "Usukulungele yini ithuba elitsha?", "cta.description": "Vula iphrofayili yamahhala ukuze imindeni yeZimbabwe ikuthole.", "cta.button": "Bhalisa njengesisebenzi",
    "footer.explore": "Hlola", "footer.homeStaff": "HomeStaff", "footer.support": "Khuluma leqembu lethu", "footer.supportText": "Udinga usizo lokudinga isisebenzi kumbe ukuvula iphrofayili? Silapha ukukusiza.", "footer.built": "Yakhelwe amakhaya eZimbabwe"
  }
};

const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: (key: string) => string } | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  useEffect(() => {
    const saved = window.localStorage.getItem("homestaff-language");
    const initial: Language = saved === "sn" || saved === "nd" ? saved : "en";
    setLanguageState(initial);
    document.documentElement.lang = initial;
  }, []);
  const setLanguage = (next: Language) => {
    setLanguageState(next);
    window.localStorage.setItem("homestaff-language", next);
    document.documentElement.lang = next === "sn" ? "sn" : next === "nd" ? "nd" : "en";
  };
  const value = useMemo(() => ({ language, setLanguage, t: (key: string) => messages[language][key] || messages.en[key] || key }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
