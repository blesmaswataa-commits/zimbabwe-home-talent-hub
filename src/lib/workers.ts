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
  photoUrl?: string | null;
  phone?: string;
}

export const categoryLabel = (id: string) =>
  CATEGORIES.find((c) => c.id === id)?.short ?? "Worker";

export const ARRANGEMENT_LABEL = { live_in: "Live-in", live_out: "Live-out", either: "Live-in or out" } as const;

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
