/**
 * Licensed Pexels photos for the public marketplace.
 * Pexels images are served from their image CDN and remain labelled as illustrative.
 */
export type SitePhoto = {
  desktop: string;
  mobile?: string;
  alt: string;
  stock: boolean;
};

const pexels = (id: number, width = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

// Wide Pexels photo for the homepage hero; the forest-green overlay preserves contrast.
export const HERO_PHOTO: SitePhoto | null = {
  desktop: pexels(6197116, 1800),
  mobile: pexels(6197116, 900),
  alt: "Woman working in a clean and welcoming home",
  stock: true,
};

const photo = (id: number, alt: string): SitePhoto => ({
  desktop: pexels(id),
  alt,
  stock: true,
});

export const CATEGORY_PHOTOS: Record<string, SitePhoto | null> = {
  // Selected domestic-cleaning image discussed for this section (not the hero).
  maid: photo(6195125, "Domestic cleaner working in a home kitchen"),
  nanny: photo(7414391, "Babysitter providing attentive care to a young child"),
  cook: photo(12911581, "Home cook preparing breakfast in a modern kitchen"),
  gardener: photo(7156426, "Gardener tending plants in a greenhouse"),
  caregiver: photo(29372727, "Caregiver supporting an older woman at home"),
  housekeeper: photo(9462621, "Housekeeper making a bed in a bright bedroom"),
};
/**
 * Editorial photography for the six main marketplace destinations.
 * Photos are illustrative; listing photos are shown on individual listings.
 */
export const MARKETPLACE_PHOTOS: Record<string, SitePhoto> = {
  workers: photo(6195125, "Household professional working in a bright home"),
  jobs: photo(3184465, "Professional working at a laptop"),
  property: photo(106399, "Modern residential property exterior"),
  accommodation: photo(271624, "Comfortable hotel bedroom"),
  trade: photo(5632402, "Products arranged for online shopping"),
  services: photo(4483610, "Home maintenance professional at work"),
};
