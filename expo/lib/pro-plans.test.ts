import { describe, expect, it } from "bun:test";

import { billingPeriod, isCancelled, orderPlans, planName, priceLine, type StorePlan } from "./pro-plans";

const plan = (changes: Partial<StorePlan>): StorePlan => ({
  plan: "monthly",
  productId: "dreamiric_pro_monthly",
  price: "₹99.00",
  periodUnit: "month",
  periodCount: 1,
  ...changes,
});

describe("Pro plans on the purchase screen", () => {
  it("shows the store's price with how often it is charged", () => {
    expect(priceLine(plan({}))).toBe("₹99.00 per month");
    expect(priceLine(plan({ plan: "annual", price: "₹999.00", periodUnit: "year" }))).toBe("₹999.00 per year");
    expect(priceLine(plan({ periodCount: 3 }))).toBe("₹99.00 per 3 months");
  });
  it("shows the price alone when the store gives no period", () => {
    expect(priceLine(plan({ periodUnit: "empty" }))).toBe("₹99.00");
    expect(billingPeriod(null, 1)).toBe("");
  });
  it("offers monthly before annual", () => {
    const ordered = orderPlans([plan({ plan: "annual" }), plan({ plan: "lifetime" }), plan({ plan: "monthly" })]);
    expect(ordered.map((item) => item.plan)).toEqual(["monthly", "annual", "lifetime"]);
  });
  it("names the plans, and calls an unknown one Pro", () => {
    expect([planName("monthly"), planName("annual"), planName("other")]).toEqual(["Monthly", "Annual", "Pro"]);
  });
  it("treats closing the App Store sheet as a cancellation, not an error", () => {
    expect(isCancelled("user-cancelled")).toBe(true);
    expect(isCancelled("network-error")).toBe(false);
  });
});
