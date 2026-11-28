export const CATEGORIES = [
  { id: "maid", label: "Maids & Housekeepers", short: "Maid" },
  { id: "nanny", label: "Nannies & Babysitters", short: "Nanny" },
  { id: "cook", label: "Cooks", short: "Cook" },
  { id: "gardener", label: "Gardeners", short: "Gardener" },
  { id: "caregiver", label: "Caregivers", short: "Caregiver" },
  { id: "assistant", label: "House Assistants", short: "House Assistant" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const LOCATIONS = [
  "Harare", "Bulawayo", "Chitungwiza", "Mutare", "Gweru", "Kwekwe",
  "Kadoma", "Masvingo", "Chinhoyi", "Marondera", "Victoria Falls", "Bindura",
] as const;

export type Availability = "immediate" | "two_weeks" | "one_month";
export const AVAILABILITY_LABEL: Record<Availability, string> = {
  immediate: "Available now",
  two_weeks: "Within 2 weeks",
  one_month: "Within a month",
};

export type Listing = "free" | "featured" | "premium";

export interface Worker {
  id: string;
  name: string;
  category: CategoryId;
  city: string;
  suburb: string;
  experience: number;
  salary: number; // USD per month
  arrangement: "live_in" | "live_out" | "either";
  availability: Availability;
  intro: string;
  listing: Listing;
  registeredDaysAgo: number;
  verified: boolean;
}

export const categoryLabel = (id: string) =>
  CATEGORIES.find((c) => c.id === id)?.short ?? "Worker";

export const ARRANGEMENT_LABEL = { live_in: "Live-in", live_out: "Live-out", either: "Live-in or out" } as const;

// SAMPLE profiles used until worker registration is connected to the database.
export const SAMPLE_WORKERS: Worker[] = [
  { id: "s1", name: "Tendai M.", category: "maid", city: "Harare", suburb: "Borrowdale", experience: 8, salary: 220, arrangement: "live_in", availability: "immediate", intro: "Experienced housekeeper, careful with laundry, ironing and deep cleaning. Good with pets.", listing: "premium", registeredDaysAgo: 12, verified: true },
  { id: "s2", name: "Rudo C.", category: "nanny", city: "Harare", suburb: "Avondale", experience: 6, salary: 250, arrangement: "live_out", availability: "two_weeks", intro: "Loving nanny with first-aid training. Helps with homework and school runs.", listing: "featured", registeredDaysAgo: 20, verified: true },
  { id: "s3", name: "Blessing N.", category: "gardener", city: "Bulawayo", suburb: "Suburbs", experience: 10, salary: 180, arrangement: "live_out", availability: "immediate", intro: "Lawn care, vegetable gardens, pool cleaning and general maintenance.", listing: "premium", registeredDaysAgo: 30, verified: true },
  { id: "s4", name: "Chipo K.", category: "cook", city: "Harare", suburb: "Mount Pleasant", experience: 5, salary: 280, arrangement: "either", availability: "one_month", intro: "Cooks local and continental meals, baking, and meal prep for busy families.", listing: "featured", registeredDaysAgo: 9, verified: true },
  { id: "s5", name: "Nyasha T.", category: "caregiver", city: "Mutare", suburb: "Murambi", experience: 7, salary: 300, arrangement: "live_in", availability: "immediate", intro: "Caregiver for the elderly, medication reminders, mobility support and companionship.", listing: "featured", registeredDaysAgo: 15, verified: true },
  { id: "s6", name: "Farai D.", category: "assistant", city: "Gweru", suburb: "Mkoba", experience: 3, salary: 160, arrangement: "live_out", availability: "immediate", intro: "Reliable house assistant for errands, cleaning and light repairs.", listing: "free", registeredDaysAgo: 1, verified: false },
  { id: "s7", name: "Memory S.", category: "nanny", city: "Bulawayo", suburb: "Hillside", experience: 4, salary: 200, arrangement: "live_in", availability: "two_weeks", intro: "Patient and caring with toddlers. Creates routines and healthy meals.", listing: "free", registeredDaysAgo: 2, verified: true },
  { id: "s8", name: "Precious G.", category: "maid", city: "Chitungwiza", suburb: "Zengeza", experience: 2, salary: 150, arrangement: "live_out", availability: "immediate", intro: "Hardworking and honest. Cleaning, laundry and kitchen help.", listing: "free", registeredDaysAgo: 3, verified: false },
  { id: "s9", name: "Tatenda R.", category: "cook", city: "Victoria Falls", suburb: "Chinotimba", experience: 9, salary: 320, arrangement: "either", availability: "one_month", intro: "Former lodge chef. Healthy family cooking and catering for guests.", listing: "free", registeredDaysAgo: 4, verified: true },
  { id: "s10", name: "Sekai B.", category: "caregiver", city: "Harare", suburb: "Greendale", experience: 12, salary: 350, arrangement: "live_in", availability: "immediate", intro: "Nurse aide background. Post-surgery and dementia care experience.", listing: "free", registeredDaysAgo: 5, verified: true },
];

export interface WorkerFilters {
  category?: string;
  location?: string;
  maxSalary?: number;
  minExperience?: number;
  availability?: string;
}

const listingRank: Record<Listing, number> = { premium: 0, featured: 1, free: 2 };

export function searchWorkers(list: Worker[], f: WorkerFilters): Worker[] {
  return list
    .filter((w) => !f.category || w.category === f.category)
    .filter((w) => !f.location || w.city === f.location)
    .filter((w) => f.maxSalary === undefined || w.salary <= f.maxSalary)
    .filter((w) => f.minExperience === undefined || w.experience >= f.minExperience)
    .filter((w) => !f.availability || w.availability === f.availability)
    .sort((a, b) => listingRank[a.listing] - listingRank[b.listing] || a.registeredDaysAgo - b.registeredDaysAgo);
}
