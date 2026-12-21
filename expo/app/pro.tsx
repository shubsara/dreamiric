import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { type GetAccountOutput, getAccount } from "@/lib/api.gen";
import { apiMessage } from "@/lib/api-message";
import { readable } from "@/lib/layout";
import { planName, priceLine, type StorePlan } from "@/lib/pro-plans";
import { buyPlan, loadPlans, onProEvent, restorePlans, storeAvailable } from "@/lib/pro-store";
import { useSession } from "@/lib/supabase-auth";

const TERMS_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";
const MANAGE_URL = "https://apps.apple.com/account/subscriptions";

type Offer =
  | { status: "loading" }
  | { status: "ready"; plans: StorePlan[]; account: GetAccountOutput }
  | { status: "failed"; message: string };

const benefits = [
  "Unlimited dreams, instead of 10",
  "Every dream interpreted and painted",
  "Dream Patterns on dreamiric.com, with the same account",
];

/** Dreamiric Pro, bought through the App Store and recognised on the website too. */
export default function ProScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;
  const [offer, setOffer] = useState<Offer>({ status: "loading" });
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const load = useCallback(async () => {
    setOffer({ status: "loading" });
    try {
      const account = await getAccount();
      // Someone who already has Pro, or a phone that cannot buy, needs no prices.
      const plans = account.isPro || !storeAvailable ? [] : await loadPlans();
      setOffer({ status: "ready", plans, account });
    } catch (error) {
      setOffer({ status: "failed", message: apiMessage(error, "The Pro plans couldn't be loaded. Check your connection and try again.") });
    }
  }, []);

  useEffect(() => {
    if (userId) void load();
  }, [userId, load]);

  useEffect(
    () =>
      onProEvent((event) => {
        setBusy(null);
        if (event.type === "active") {
          toast.show({ message: "Dreamiric Pro is active. Every dream is kept from now on." });
          if (router.canGoBack()) router.back();
          else router.replace("/");
        } else if (event.type === "failed") {
          setProblem(event.message);
        }
      }),
    [toast],
  );

  async function buy(plan: StorePlan) {
    if (busy || !userId) return;
    setProblem(null);
    setBusy(plan.productId);
    await buyPlan(plan.productId, userId);
  }

  async function restore() {
    if (busy) return;
    setProblem(null);
    setBusy("restore");
    try {
      const outcome = await restorePlans();
      if (outcome === "restored") {
        toast.show({ message: "Dreamiric Pro is restored on this account." });
        if (router.canGoBack()) router.back();
        else router.replace("/");
      } else {
        setProblem("No Dreamiric Pro subscription was found for this Apple Account.");
      }
    } catch (error) {
      setProblem(apiMessage(error, "Your purchases couldn't be checked just now. Try again."));
    } finally {
      setBusy(null);
    }
  }

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader close />
      <ScrollView
        contentContainerStyle={[readable, { paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 32 }]}
      >
        <View className="gap-group">
          <View className="gap-item">
            <Text className="text-[13px] font-semibold uppercase leading-[18px] tracking-widest text-primary">Dreamiric Pro</Text>
            <Text
              accessibilityRole="header"
              className="text-[34px] leading-[42px] text-foreground"
              style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
            >
              Keep every dream
            </Text>
            <View className="gap-stack pt-inline">
              {benefits.map((benefit) => (
                <Text key={benefit} className="text-[17px] leading-[24px] text-muted-foreground">
                  {benefit}
                </Text>
              ))}
            </View>
          </View>

          {sessionLoading ? (
            <Skeleton />
          ) : !session ? (
            <Notice
              text="Sign in first, so Pro is added to your Dreamiric account and works on the website too."
              action={{ label: "Sign in", onPress: () => router.push("/sign-in") }}
            />
          ) : offer.status === "loading" ? (
            <Skeleton />
          ) : offer.status === "failed" ? (
            <Notice text={offer.message} action={{ label: "Try again", onPress: () => void load() }} />
          ) : offer.account.isPro ? (
            <Notice
              text={
                offer.account.managedByApple
                  ? "You have Dreamiric Pro. Change or cancel it in your App Store subscriptions."
                  : Platform.OS === "ios"
                    ? "You have Dreamiric Pro on this account. It was bought outside the App Store, so there is nothing to buy here."
                    : "You have Dreamiric Pro on this account, so every dream is kept."
              }
              action={
                offer.account.managedByApple
                  ? { label: "Manage subscription", onPress: () => void Linking.openURL(MANAGE_URL) }
                  : undefined
              }
            />
          ) : !storeAvailable ? (
            <Notice
              text={
                Platform.OS === "android"
                  ? "Dreamiric Pro isn't sold in the Android app yet. If your account already has Pro, it works here too."
                  : "Dreamiric Pro is bought in the iPhone app, through the App Store. It isn't available on this device yet."
              }
            />
          ) : offer.plans.length === 0 ? (
            <Notice
              text="The App Store has no Dreamiric Pro plans to offer right now."
              action={{ label: "Try again", onPress: () => void load() }}
            />
          ) : (
            <View className="gap-item">
              {offer.plans.map((plan) => (
                <Pressable
                  key={plan.productId}
                  accessibilityRole="button"
                  accessibilityLabel={`${planName(plan.plan)} plan, ${priceLine(plan)}`}
                  accessibilityState={{ disabled: busy !== null, busy: busy === plan.productId }}
                  disabled={busy !== null}
                  onPress={() => void buy(plan)}
                  className={`min-h-[72px] flex-row items-center justify-between gap-item rounded-card bg-card px-inset py-item active:opacity-80 ${
                    busy !== null && busy !== plan.productId ? "opacity-50" : ""
                  }`}
                >
                  <View className="flex-1 gap-inline">
                    <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{planName(plan.plan)}</Text>
                    <Text className="text-[15px] leading-[21px] text-muted-foreground">{priceLine(plan)}</Text>
                  </View>
                  <Text className="text-[17px] font-semibold leading-[22px] text-primary">
                    {busy === plan.productId ? "Opening…" : "Subscribe"}
                  </Text>
                </Pressable>
              ))}
              {problem ? (
                <Text accessibilityRole="alert" className="text-[15px] leading-[21px] text-destructive">
                  {problem}
                </Text>
              ) : null}
              <Button variant="ghost" disabled={busy !== null} onPress={() => void restore()}>
                {busy === "restore" ? "Checking…" : "Restore purchases"}
              </Button>
            </View>
          )}

          <View className="gap-stack">
            {storeAvailable ? (
              <Text className="text-[13px] leading-[18px] text-muted-foreground">
                Payment is charged to your Apple Account. The subscription renews automatically at the price shown unless
              you cancel at least 24 hours before the end of the current period. Manage or cancel it in your App Store
              account settings.
              </Text>
            ) : null}
            <View className="flex-row gap-inset">
              {storeAvailable ? <LegalLink label="Terms of use" onPress={() => void Linking.openURL(TERMS_URL)} /> : null}
              <LegalLink label="Privacy policy" onPress={() => router.push("/privacy")} />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Skeleton() {
  return (
    <View accessibilityLabel="Loading the Pro plans" className="gap-item">
      <View className="h-[72px] rounded-card bg-muted" />
      <View className="h-[72px] rounded-card bg-muted" />
    </View>
  );
}

function Notice({ text, action }: { text: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="gap-item rounded-card bg-card p-inset">
      <Text className="text-[17px] leading-[24px] text-muted-foreground">{text}</Text>
      {action ? <Button onPress={action.onPress}>{action.label}</Button> : null}
    </View>
  );
}

function LegalLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} className="min-h-[44px] justify-center active:opacity-70">
      <Text className="text-[15px] leading-[21px] text-primary">{label}</Text>
    </Pressable>
  );
}
