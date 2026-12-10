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

const showcaseLocations = [
  ["Harare", "Avondale"], ["Bulawayo", "Hillside"], ["Chitungwiza", "St Marys"],
  ["Mutare", "Vumba"], ["Gweru", "Mkoba"], ["Victoria Falls", "Town Centre"],
  ["Masvingo", "Rhodesville"], ["Kwekwe", "Newtown"], ["Kadoma", "Rimuka"],
  ["Marondera", "Northridge"],
] as const;

const propertyExamples = [
  { type: "House", title: "Family home", price: "Illustrative: $450 / month", details: { transaction_type: "rent", bedrooms: 3, bathrooms: 2 } },
  { type: "Flat / apartment", title: "Modern apartment", price: "Illustrative: $380 / month", details: { transaction_type: "rent", bedrooms: 2, bathrooms: 1 } },
  { type: "Cottage", title: "Garden cottage", price: "Illustrative: $260 / month", details: { transaction_type: "rent", bedrooms: 1, bathrooms: 1 } },
  { type: "Room", title: "Single room", price: "Illustrative: $90 / month", details: { transaction_type: "rent", bedrooms: 1 } },
  { type: "Residential stand / land", title: "Residential stand", price: "Illustrative: $18,000", details: { transaction_type: "sale" } },
  { type: "Commercial building", title: "Commercial premises", price: "Illustrative: $1,200 / month", details: { transaction_type: "rent" } },
  { type: "Office", title: "Office suite", price: "Illustrative: $500 / month", details: { transaction_type: "rent" } },
  { type: "Shop", title: "Retail shop", price: "Illustrative: $650 / month", details: { transaction_type: "rent" } },
  { type: "Warehouse", title: "Storage warehouse", price: "Illustrative: $900 / month", details: { transaction_type: "rent" } },
  { type: "Farm / agricultural land", title: "Agricultural property", price: "Illustrative: $35,000", details: { transaction_type: "sale" } },
  { type: "Lodge / guest house", title: "Guest lodge property", price: "Illustrative: $1,500 / month", details: { transaction_type: "rent" } },
  { type: "Industrial property", title: "Industrial unit", price: "Illustrative: $1,100 / month", details: { transaction_type: "rent" } },
] as const;

const accommodationExamples = [
  { type: "Hotel", title: "City hotel room", price: "Illustrative: $75 / night", guests: 2 },
  { type: "Lodge", title: "Nature lodge stay", price: "Illustrative: $95 / night", guests: 4 },
  { type: "Guesthouse", title: "Guesthouse stay", price: "Illustrative: $55 / night", guests: 2 },
  { type: "Bed and breakfast", title: "Bed and breakfast room", price: "Illustrative: $48 / night", guests: 2 },
  { type: "Self-catering", title: "Self-catering cottage", price: "Illustrative: $80 / night", guests: 4 },
  { type: "Holiday home", title: "Family holiday home", price: "Illustrative: $120 / night", guests: 6 },
  { type: "Camping / caravan site", title: "Camping pitch", price: "Illustrative: $20 / night", guests: 4 },
  { type: "Backpacker / hostel", title: "Backpacker dorm bed", price: "Illustrative: $18 / night", guests: 1 },
] as const;

const marketplaceExamples = [
  { type: "Furniture", title: "Lounge suite", price: "Illustrative: $280" },
  { type: "Appliances", title: "Refrigerator", price: "Illustrative: $220" },
  { type: "Electronics", title: "Television", price: "Illustrative: $160" },
  { type: "Kitchen equipment", title: "Kitchen appliance set", price: "Illustrative: $95" },
  { type: "Home décor", title: "Home décor bundle", price: "Illustrative: $45" },
  { type: "Bedding and linen", title: "Bedding set", price: "Illustrative: $35" },
  { type: "Tools and hardware", title: "Household tool kit", price: "Illustrative: $60" },
  { type: "Garden equipment", title: "Garden equipment set", price: "Illustrative: $75" },
  { type: "Baby and children", title: "Children's furniture set", price: "Illustrative: $85" },
  { type: "Other household goods", title: "Household essentials bundle", price: "Illustrative: $30" },
] as const;

const homeServiceExamples = [
  "Builders and building contractors", "Bricklayers", "Architects", "Quantity surveyors",
  "Civil and structural engineers", "Carpenters", "Roofers", "Cleaning", "Laundry",
  "Gardening", "Plumbing", "Electrical", "Painting", "Tilers",
  "Plasterers and ceiling installers", "Welders and metal fabricators",
  "Hardware stores and building suppliers", "Cement, bricks and roofing suppliers",
  "Paint and tile shops", "Solar installers", "Borehole drilling", "Fencing and gates",
  "Security systems", "Handyman / repairs", "Pest control", "Moving / removals",
  "Pool maintenance", "Appliance repair", "Other",
] as const;

const serviceExamples = [
  ...propertyExamples.map((item, index) => {
    const [city, suburb] = showcaseLocations[index % showcaseLocations.length];
    return {
      id: `showcase-property-${index + 1}`, listing_type: "property" as const,
      title: `Launch example — ${item.title}`, city, suburb, price_label: item.price,
      description: `Illustrative ${item.type.toLowerCase()} advert for previewing HomeStaff property search, filters and listing cards. This is not an available property.`,
      details: { property_type: item.type, ...item.details },
    };
  }),
  ...accommodationExamples.map((item, index) => {
    const [city, suburb] = showcaseLocations[(index + 4) % showcaseLocations.length];
    return {
      id: `showcase-accommodation-${index + 1}`, listing_type: "accommodation" as const,
      title: `Launch example — ${item.title}`, city, suburb, price_label: item.price,
      description: `Illustrative ${item.type.toLowerCase()} advert for previewing accommodation search and guest filters. This is not a real booking offer.`,
      details: { accommodation_type: item.type, max_guests: item.guests, amenities: ["Wi-Fi", "Parking"] },
    };
  }),
  ...marketplaceExamples.map((item, index) => {
    const [city, suburb] = showcaseLocations[(index + 2) % showcaseLocations.length];
    return {
      id: `showcase-marketplace-${index + 1}`, listing_type: "marketplace" as const,
      title: `Launch example — ${item.title}`, city, suburb, price_label: item.price,
      description: `Illustrative ${item.type.toLowerCase()} advert for previewing the Buy & Sell category and product filters. This item is not for sale.`,
      details: { marketplace_category: item.type, condition: index % 2 === 0 ? "Used" : "New" },
    };
  }),
  ...homeServiceExamples.map((type, index) => {
    const [city, suburb] = showcaseLocations[(index + 1) % showcaseLocations.length];
    return {
      id: `showcase-home-service-${index + 1}`, listing_type: "home_service" as const,
      title: `Launch example — ${type}`, city, suburb, price_label: "Illustrative: Price on enquiry",
      description: `Illustrative ${type.toLowerCase()} advert for previewing provider cards and service filters. No service is being offered through this example.`,
      details: { service_type: type, areas_served: city },
    };
  }),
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
