import { describe, expect, it } from "vitest";
import {
  SHOWCASE_EXPIRES_AT,
  SHOWCASE_STARTS_AT,
  SHOWCASE_JOBS,
  buildShowcaseServiceListings,
  buildShowcaseWorkers,
  shouldShowLaunchShowcase,
} from "@/lib/launch-showcase";
import { CATEGORIES } from "@/lib/workers";

describe("HomeStaff launch showcase campaign", () => {
  const activeTime = Date.parse(SHOWCASE_STARTS_AT) + 60_000;

  it("remains visible while fewer than five genuine listings are approved", () => {
    expect(shouldShowLaunchShowcase(activeTime, 0)).toBe(true);
    expect(shouldShowLaunchShowcase(activeTime, 4)).toBe(true);
  });

  it("hides immediately when the fifth genuine listing is approved", () => {
    expect(shouldShowLaunchShowcase(activeTime, 5)).toBe(false);
    expect(shouldShowLaunchShowcase(activeTime, 6)).toBe(false);
  });

  it("does not appear before its activation time", () => {
    expect(shouldShowLaunchShowcase(Date.parse(SHOWCASE_STARTS_AT) - 1, 0)).toBe(false);
  });

  it("expires at the end of the seven-day campaign", () => {
    expect(Date.parse(SHOWCASE_EXPIRES_AT) - Date.parse(SHOWCASE_STARTS_AT)).toBe(7 * 24 * 60 * 60 * 1000);
    expect(shouldShowLaunchShowcase(Date.parse(SHOWCASE_EXPIRES_AT), 0)).toBe(false);
  });
});

describe("HomeStaff showcase category coverage", () => {
  it("provides a worker preview and a vacancy preview for every worker category", () => {
    const categoryIds = CATEGORIES.map((category) => category.id).sort();
    expect(buildShowcaseWorkers().map((worker) => worker.category).sort()).toEqual(categoryIds);
    expect(SHOWCASE_JOBS.map((job) => job.category).sort()).toEqual(categoryIds);
  });

  it("provides sample adverts for every property, accommodation, marketplace and home-service filter", () => {
    const listings = buildShowcaseServiceListings();
    expect(listings.filter((listing) => listing.listing_type === "property")).toHaveLength(12);
    expect(listings.filter((listing) => listing.listing_type === "accommodation")).toHaveLength(8);
    expect(listings.filter((listing) => listing.listing_type === "marketplace")).toHaveLength(10);
    expect(listings.filter((listing) => listing.listing_type === "home_service")).toHaveLength(29);
  });
});
