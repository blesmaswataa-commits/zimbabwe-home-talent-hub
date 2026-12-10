export const CATEGORIES = [
  { id: "maid", label: "Maid / Housekeeper", short: "Maid / Housekeeper", group: "Household care" },
  { id: "nanny", label: "Nanny", short: "Nanny", group: "Household care" },
  { id: "babysitter", label: "Babysitter", short: "Babysitter", group: "Household care" },
  { id: "cook", label: "Cook", short: "Cook", group: "Household care" },
  { id: "caregiver", label: "Caregiver", short: "Caregiver", group: "Household care" },
  { id: "house_manager", label: "House Manager", short: "House Manager", group: "Household care" },
  { id: "assistant", label: "House Assistant", short: "House Assistant", group: "Household care" },
  { id: "laundry_assistant", label: "Laundry Assistant", short: "Laundry Assistant", group: "Household care" },
  { id: "cleaner", label: "Cleaner", short: "Cleaner", group: "Household care" },
  { id: "driver", label: "Private / Family Driver", short: "Driver", group: "Household operations" },
  { id: "security_guard", label: "Residential Security Guard", short: "Security Guard", group: "Household operations" },
  { id: "gardener", label: "Gardener", short: "Gardener", group: "Household operations" },
  { id: "pool_attendant", label: "Pool Attendant", short: "Pool Attendant", group: "Household operations" },
  { id: "farm_worker", label: "Farm Worker", short: "Farm Worker", group: "Household operations" },
  { id: "pet_care", label: "Pet Care Assistant", short: "Pet Care", group: "Household operations" },
  { id: "handyman", label: "Handyman / Maintenance", short: "Handyman", group: "Property & skilled trades" },
  { id: "electrician", label: "Electrician", short: "Electrician", group: "Property & skilled trades" },
  { id: "plumber", label: "Plumber", short: "Plumber", group: "Property & skilled trades" },
  { id: "personal_assistant", label: "Personal Assistant", short: "Personal Assistant", group: "Property & skilled trades" },
  { id: "other", label: "Other domestic / home services", short: "Other services", group: "Property & skilled trades" },
  { id: "estate_agent", label: "Estate / Real Estate Agent", short: "Estate Agent", group: "Real estate professionals" },
  { id: "letting_agent", label: "Letting Agent", short: "Letting Agent", group: "Real estate professionals" },
  { id: "property_manager", label: "Property Manager", short: "Property Manager", group: "Real estate professionals" },
  { id: "property_surveyor", label: "Land / Property Surveyor", short: "Property Surveyor", group: "Real estate professionals" },
  { id: "property_developer", label: "Property Developer", short: "Property Developer", group: "Real estate professionals" },
  { id: "property_valuer", label: "Property Valuer", short: "Property Valuer", group: "Real estate professionals" },
] as const;

export const CATEGORY_GROUPS = ["Household care", "Household operations", "Property & skilled trades", "Real estate professionals"] as const;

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
  age: number | null;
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
  isShowcase?: boolean;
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
