// How a Pro plan from the App Store is worded on the purchase screen. No react-native here, so it can be tested.

export type StorePlan = {
  plan: string;
  productId: string;
  /** The price as the App Store formats it for this person's country, e.g. "₹99.00". */
  price: string;
  periodUnit: string | null;
  periodCount: number;
};

const planNames: Record<string, string> = { monthly: "Monthly", annual: "Annual", yearly: "Annual" };

export function planName(plan: string): string {
  return planNames[plan] ?? "Pro";
}

/** "month", "year", "3 months": how long one payment lasts. Empty when the store did not say. */
export function billingPeriod(unit: string | null, count: number): string {
  if (unit !== "day" && unit !== "week" && unit !== "month" && unit !== "year") return "";
  return count > 1 ? `${count} ${unit}s` : unit;
}

/** "₹99.00 per month": always the store's own price, never one written into the app. */
export function priceLine(plan: StorePlan): string {
  const period = billingPeriod(plan.periodUnit, plan.periodCount);
  return period ? `${plan.price} per ${period}` : plan.price;
}

/** Plans in the order they are offered: monthly first, then annual, then anything newer. */
export function orderPlans(plans: StorePlan[]): StorePlan[] {
  const rank = (plan: string) => (plan === "monthly" ? 0 : plan === "annual" ? 1 : 2);
  return [...plans].sort((a, b) => rank(a.plan) - rank(b.plan));
}

/** Closing the App Store sheet is a choice, not a failure: it gets no error message. */
export function isCancelled(code: unknown): boolean {
  return code === "user-cancelled";
}
