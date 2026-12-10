import { CATEGORIES, type Worker } from "@/lib/workers";

export const SHOWCASE_STARTS_AT = "2026-12-10T04:40:00.000Z";
export const SHOWCASE_EXPIRES_AT = new Date(Date.parse(SHOWCASE_STARTS_AT) + 7 * 24 * 60 * 60 * 1000).toISOString();
export const SHOWCASE_GENUINE_LISTING_LIMIT = 5;

export function shouldShowLaunchShowcase(nowMs: number, genuineApprovedCount: number): boolean {
  return nowMs >= Date.parse(SHOWCASE_STARTS_AT)
    && nowMs < Date.parse(SHOWCASE_EXPIRES_AT)
    && genuineApprovedCount < SHOWCASE_GENUINE_LISTING_LIMIT;
}

export function buildShowcaseWorkers(): Array<Worker & { isShowcase: true }> {
  const locations = [
    ["Harare", "Avondale"], ["Harare", "Borrowdale"], ["Chitungwiza", "St Marys"],
    ["Bulawayo", "Hillside"], ["Mutare", "Fairbridge"], ["Gweru", "Mkoba"],
  ];
  return CATEGORIES.map((category, index) => {
    const [city, suburb] = locations[index % locations.length];
    return {
      id: `showcase-worker-${category.id}`,
      name: `Launch example — ${category.label}`,
      age: null,
      category: category.id,
      city,
      suburb,
      experience: 2 + (index % 6),
      salary: 180 + (index % 7) * 35,
      arrangement: index % 3 === 0 ? "live_in" : index % 3 === 1 ? "live_out" : "either",
      availability: index % 3 === 0 ? "immediate" : index % 3 === 1 ? "two_weeks" : "one_month",
      intro: `Illustrative ${category.label.toLowerCase()} profile created for the HomeStaff launch preview. This example demonstrates the profile layout, search filters and category browsing. It is not a real applicant.`,
      listing: "free",
      registeredDaysAgo: index % 5,
      verified: false,
      photoUrl: null,
      isShowcase: true,
    };
  });
}

export const SHOWCASE_JOBS = [
  {
    id: "showcase-job-housekeeper",
    title: "Launch example — Live-out Housekeeper",
    category: "maid",
    city: "Harare",
    suburb: "Mount Pleasant",
    salary_min: 250,
    salary_max: 350,
    salary_currency: "USD",
    arrangement: "live_out",
    employment_type: "full_time",
    description: "Illustrative household vacancy showing the job-card layout, salary range, location and role description. This is a sample advert, not a real vacancy.",
    requirements: "Example requirements only. No applications are accepted.",
    application_deadline: null,
    created_at: SHOWCASE_STARTS_AT,
    views: 0,
    likes: 0,
    applications: 0,
    isPromoted: false,
    isShowcase: true,
  },
  {
    id: "showcase-job-nanny",
    title: "Launch example — Nanny / Childcare Support",
    category: "nanny",
    city: "Bulawayo",
    suburb: "Hillside",
    salary_min: 280,
    salary_max: 400,
    salary_currency: "USD",
    arrangement: "live_in",
    employment_type: "full_time",
    description: "Illustrative childcare vacancy for previewing HomeStaff search, vacancy cards and filters. This is not an active employer vacancy.",
    requirements: "Example requirements only. No applications are accepted.",
    application_deadline: null,
    created_at: SHOWCASE_STARTS_AT,
    views: 0,
    likes: 0,
    applications: 0,
    isPromoted: false,
    isShowcase: true,
  },
  {
    id: "showcase-job-gardener",
    title: "Launch example — Residential Gardener",
    category: "gardener",
    city: "Chitungwiza",
    suburb: "Zengeza",
    salary_min: 180,
    salary_max: 260,
    salary_currency: "USD",
    arrangement: "live_out",
    employment_type: "part_time",
    description: "Illustrative gardening vacancy demonstrating a part-time role card and location filters. This is a sample only and is not accepting applications.",
    requirements: "Example requirements only. No applications are accepted.",
    application_deadline: null,
    created_at: SHOWCASE_STARTS_AT,
    views: 0,
    likes: 0,
    applications: 0,
    isPromoted: false,
    isShowcase: true,
  },
] as const;

const serviceExamples = [
  { id: "showcase-property-1", listing_type: "property", title: "Launch example — Family home for rent", city: "Harare", suburb: "Waterfalls", price_label: "Illustrative: $450 / month", description: "Sample property advert for previewing location, pricing and property-card layouts. Not an available property.", details: { property_type: "House", transaction_type: "rent", bedrooms: 3, bathrooms: 2 }, },
  { id: "showcase-property-2", listing_type: "property", title: "Launch example — Residential stand", city: "Gweru", suburb: "Southview", price_label: "Illustrative: $18,000", description: "Sample property advert demonstrating a land listing. Not an available property.", details: { property_type: "Stand", transaction_type: "sale" }, },
  { id: "showcase-accommodation-1", listing_type: "accommodation", title: "Launch example — Guesthouse stay", city: "Victoria Falls", suburb: "Town Centre", price_label: "Illustrative: $55 / night", description: "Sample accommodation advert for previewing stay cards and guest filters. Not a real booking offer.", details: { accommodation_type: "Guesthouse", max_guests: 2, room_type: "double", amenities: ["Wi-Fi", "Parking"] }, },
  { id: "showcase-accommodation-2", listing_type: "accommodation", title: "Launch example — Self-catering cottage", city: "Mutare", suburb: "Vumba", price_label: "Illustrative: $80 / night", description: "Sample accommodation advert demonstrating a family stay layout. Not a real booking offer.", details: { accommodation_type: "Self-catering", max_guests: 4, room_type: "cottage", amenities: ["Kitchen", "Garden"] }, },
  { id: "showcase-marketplace-1", listing_type: "marketplace", title: "Launch example — Lounge suite", city: "Harare", suburb: "Mbare", price_label: "Illustrative: $280", description: "Sample household item advert for previewing product cards and filters. This item is not for sale.", details: { marketplace_category: "Furniture", condition: "Used" }, },
  { id: "showcase-marketplace-2", listing_type: "marketplace", title: "Launch example — Refrigerator", city: "Bulawayo", suburb: "Suburbs", price_label: "Illustrative: $220", description: "Sample appliance advert demonstrating the Buy & Sell layout. This item is not for sale.", details: { marketplace_category: "Appliances", condition: "Used" }, },
  { id: "showcase-home-service-1", listing_type: "home_service", title: "Launch example — Plumbing service", city: "Harare", suburb: "Greendale", price_label: "Illustrative: From $25", description: "Sample plumbing service advert for previewing provider cards and service filters. No service is being offered through this example.", details: { service_type: "Plumbing", areas_served: "Harare" }, },
  { id: "showcase-home-service-2", listing_type: "home_service", title: "Launch example — Home cleaning", city: "Chitungwiza", suburb: "St Marys", price_label: "Illustrative: From $15", description: "Sample cleaning service advert demonstrating the home-services page. No service is being offered through this example.", details: { service_type: "Cleaning", areas_served: "Chitungwiza" }, },
] as const;

export function buildShowcaseServiceListings() {
  return serviceExamples.map((listing) => ({
    ...listing,
    owner_id: "launch-showcase",
    photo_paths: [] as string[],
    photoUrls: [] as string[],
    created_at: SHOWCASE_STARTS_AT,
    updated_at: SHOWCASE_STARTS_AT,
    isPromoted: false,
    isShowcase: true as const,
    promotionEndsAt: null,
    advertiser: { name: "HomeStaff launch preview", imageUrl: null, description: "Illustrative advert" },
  }));
}
