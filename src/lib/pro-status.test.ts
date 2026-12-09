import { describe, expect, it } from "vitest";

import { FREE_DREAM_LIMIT, isProSubscription } from "./pro-status";

const now = new Date("2026-12-09T00:00:00Z");

describe("Pro status shared by the website and the phone app", () => {
  it("keeps 10 dreams free", () => {
    expect(FREE_DREAM_LIMIT).toBe(10);
  });
  it("is Pro while an active subscription has not ended", () => {
    expect(isProSubscription({ plan: "monthly", status: "active", expires_at: "2027-01-09T00:00:00Z" }, now)).toBe(true);
  });
  it("is Pro for an active subscription with no end date", () => {
    expect(isProSubscription({ plan: "annual", status: "active", expires_at: null }, now)).toBe(true);
  });
  it("is not Pro once the subscription has ended", () => {
    expect(isProSubscription({ plan: "monthly", status: "active", expires_at: "2026-12-08T23:59:59Z" }, now)).toBe(false);
  });
  it("is not Pro without an active subscription", () => {
    expect(isProSubscription(null, now)).toBe(false);
    expect(isProSubscription({ plan: "monthly", status: "cancelled", expires_at: null }, now)).toBe(false);
  });
});
