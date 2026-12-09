import { describe, expect, it } from "vitest";
import { planAmountPaise } from "./create-razorpay-order.functions";

describe("Pro plan pricing", () => {
  it("charges ₹99 for the monthly plan", () => {
    expect(planAmountPaise("monthly")).toBe(99 * 100);
  });

  it("charges ₹999 for the annual plan", () => {
    expect(planAmountPaise("annual")).toBe(999 * 100);
  });
});
