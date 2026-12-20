import type { Purchase } from "expo-iap";

import { ApiError, getProOffer, syncApplePurchases } from "./api.gen";
import { apiMessage } from "./api-message";
import { isCancelled, orderPlans, type StorePlan } from "./pro-plans";
import { Store } from "./store";

// Buying Dreamiric Pro through the App Store. A purchase counts only once the server has confirmed Apple's signature
// and recorded it; until then it stays unfinished, and the App Store hands it back on the next launch.

export type ProEvent = { type: "active" } | { type: "cancelled" } | { type: "failed"; message: string };

const listeners = new Set<(event: ProEvent) => void>();
let connected = false;

/** Hear about the outcome of a purchase, wherever it finishes. Returns the way to stop listening. */
export function onProEvent(listener: (event: ProEvent) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit(event: ProEvent) {
  for (const listener of listeners) listener(event);
}

export const storeAvailable = Store !== null;

async function connect(): Promise<typeof import("expo-iap")> {
  if (!Store) throw new Error("The App Store is not available here");
  if (!connected) {
    await Store.initConnection();
    connected = true;
  }
  return Store;
}

/** The plans on sale, with the prices the App Store shows this person. Empty when the store has none of them yet. */
export async function loadPlans(): Promise<StorePlan[]> {
  const store = await connect();
  const { plans } = await getProOffer();
  if (plans.length === 0) return [];
  const products = (await store.fetchProducts({ skus: plans.map((item) => item.appleProductId), type: "subs" })) ?? [];
  const found: StorePlan[] = [];
  for (const product of products) {
    if (product.platform !== "ios" || product.type !== "subs") continue;
    const offer = plans.find((item) => item.appleProductId === product.id);
    if (!offer) continue;
    found.push({
      plan: offer.plan,
      productId: product.id,
      price: product.displayPrice,
      periodUnit: product.subscriptionPeriodUnitIOS ?? null,
      periodCount: Number(product.subscriptionPeriodNumberIOS ?? 1) || 1,
    });
  }
  return orderPlans(found);
}

/**
 * Opens the App Store's purchase sheet. The purchase is tied to this Dreamiric account, so it cannot be claimed by
 * another one. The outcome arrives through onProEvent.
 */
export async function buyPlan(productId: string, userId: string): Promise<void> {
  const store = await connect();
  try {
    await store.requestPurchase({ request: { apple: { sku: productId, appAccountToken: userId } }, type: "subs" });
  } catch (error) {
    reportFailure(error);
  }
}

function reportFailure(error: unknown) {
  const code = (error as { code?: unknown } | null)?.code;
  if (isCancelled(code)) emit({ type: "cancelled" });
  else emit({ type: "failed", message: "The App Store couldn't complete the purchase. You have not been charged." });
}

/** Sends signed purchases to the server and, once recorded, tells the App Store they are delivered. */
async function deliver(purchases: Purchase[]): Promise<number> {
  const store = await connect();
  const signed = purchases.filter(
    (purchase) => purchase.purchaseState === "purchased" && typeof purchase.purchaseToken === "string",
  );
  if (signed.length === 0) return 0;
  const { accepted } = await syncApplePurchases({
    transactions: signed.slice(0, 20).map((purchase) => purchase.purchaseToken as string),
  });
  for (const purchase of signed) {
    await store.finishTransaction({ purchase, isConsumable: false }).catch(() => undefined);
  }
  return accepted;
}

/** Looks up what this Apple account already owns and links it to the signed-in Dreamiric account. */
export async function restorePlans(): Promise<"restored" | "nothing"> {
  const store = await connect();
  await store.restorePurchases();
  const owned = (await store.getAvailablePurchases({ onlyIncludeActiveItemsIOS: true })) ?? [];
  if (owned.length === 0) return "nothing";
  return (await deliver(owned)) > 0 ? "restored" : "nothing";
}

/**
 * Keeps Pro in step while someone is signed in: finishes purchases as they complete, and on launch passes on renewals
 * the App Store made while the app was closed. Returns the way to stop.
 */
export function watchPurchases(): () => void {
  if (!Store) return () => undefined;
  const store = Store;
  let stopped = false;
  const updated = store.purchaseUpdatedListener((purchase) => {
    void deliver([purchase]).then(
      (accepted) => {
        if (accepted > 0) emit({ type: "active" });
      },
      (error: unknown) => {
        // A purchase the server refused for good (another account's) is closed; anything else is retried on next launch.
        if (error instanceof ApiError && (error.status === 400 || error.status === 409)) {
          void store.finishTransaction({ purchase, isConsumable: false }).catch(() => undefined);
        }
        emit({
          type: "failed",
          message: apiMessage(
            error,
            "Your purchase went through, but Dreamiric couldn't confirm it yet. It will be picked up the next time you open the app.",
          ),
        });
      },
    );
  });
  const failed = store.purchaseErrorListener(reportFailure);

  void (async () => {
    try {
      const active = await connect();
      const owned = (await active.getAvailablePurchases({ onlyIncludeActiveItemsIOS: true })) ?? [];
      if (!stopped && owned.length > 0 && (await deliver(owned)) > 0) emit({ type: "active" });
    } catch {
      // Quietly: nothing was bought in this moment, and the next launch tries again.
    }
  })();

  return () => {
    stopped = true;
    updated.remove();
    failed.remove();
  };
}
