/**
 * Licensed Pexels photos for the public marketplace.
 * Keep the selected domestic-cleaning photo in a category card, not the hero.
 * Pexels images are served from their image CDN and remain labelled as illustrative.
 */
export type SitePhoto = {
  desktop: string;
  mobile?: string;
  alt: string;
  stock: boolean;
};

// Wide Pexels photo for the homepage hero; the forest-green overlay preserves contrast.
export const HERO_PHOTO: SitePhoto | null = {
  desktop: pexels(6195198, 1800),
  mobile: pexels(6195198, 900),
  alt: "Domestic worker caring for a clean and welcoming family living space",
  stock: true,
};

const pexels = (id: number, width = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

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
