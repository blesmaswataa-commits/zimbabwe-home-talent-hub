/**
 * Licensed homepage photos. Leave a slot as null to show the green gradient.
 * Put WebP files in /public/images and set the paths here. Set `stock: true`
 * for stock photos so the "Illustrative photo" caption is shown.
 */
export type SitePhoto = {
  desktop: string; // ~1600x900 WebP, aim for <= 200 KB
  mobile?: string; // ~780x1000 WebP for phones
  alt: string;
  stock: boolean;
};

export const HERO_PHOTO: SitePhoto | null = null;

export const CATEGORY_PHOTOS: Record<string, SitePhoto | null> = {
  maid: null,
  nanny: null,
  cook: null,
  gardener: null,
  caregiver: null,
  housekeeper: null,
};
