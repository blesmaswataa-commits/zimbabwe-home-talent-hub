import { describe, expect, it } from "vitest";
import {
  SHOWCASE_EXPIRES_AT,
  SHOWCASE_STARTS_AT,
  shouldShowLaunchShowcase,
} from "@/lib/launch-showcase";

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
