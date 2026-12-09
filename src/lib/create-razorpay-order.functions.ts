import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase-auth.server";

const InputSchema = z.object({ plan: z.enum(["monthly", "annual"]) });

/** Amounts in paise (INR smallest unit): ₹99 monthly, ₹999 annual. */
export function planAmountPaise(plan: "monthly" | "annual"): number {
  return plan === "monthly" ? 9900 : 99900;
}

export const createRazorpayOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const { user } = await requireUser(getRequestHeader("Authorization"));
    const { plan } = data;

    const RAZORPAY_KEY_ID = process.env["RAZORPAY_KEY_ID"];
    const RAZORPAY_KEY_SECRET = process.env["RAZORPAY_KEY_SECRET"];
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      console.error("Razorpay keys are not configured");
      throw new Error("An error occurred. Please try again.");
    }

    let orderRes: Response;
    let orderData: { id: string; amount: number; currency: string };
    try {
      orderRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Basic " + btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`),
        },
        body: JSON.stringify({
          amount: planAmountPaise(plan),
          currency: "INR",
          receipt: `dream_${plan}_${user.id.slice(0, 8)}`,
          notes: {
            user_id: user.id,
            plan,
            email: user.email,
          },
        }),
      });
      orderData = await orderRes.json();
    } catch (error) {
      console.error("Error creating Razorpay order:", error);
      throw new Error("An error occurred. Please try again.");
    }

    if (!orderRes.ok) {
      console.error("Razorpay order creation failed:", orderData);
      throw new Error("Unable to create order. Please try again.");
    }

    return {
      order_id: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      key_id: RAZORPAY_KEY_ID,
    };
  });
