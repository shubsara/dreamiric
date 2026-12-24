import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";

import { EmptyState } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { type GetAccountOutput, getAccount } from "@/lib/api.gen";
import { apiMessage } from "@/lib/api-message";
import { replayIntro } from "@/lib/intro";
import { readable } from "@/lib/layout";
import { sampleAccount, sampleUser, useSampleData } from "@/lib/sample-data";
import { signOut, useSession } from "@/lib/supabase-auth";
import { useTabScreenInsets } from "@/lib/tab-insets";

type State = { status: "loading" } | { status: "ready"; account: GetAccountOutput } | { status: "failed"; message: string };

const planNames: Record<string, string> = { monthly: "Monthly", annual: "Annual", yearly: "Annual" };

/** Who is signed in, and the plan they hold: the same Pro status as on the website. */
export default function AccountScreen() {
  const insets = useTabScreenInsets();
  const sample = useSampleData();
  const latestLoad = useRef(0);
  const { session, loading: realSessionLoading } = useSession();
  const sessionLoading = realSessionLoading && !sample;
  const [state, setState] = useState<State>({ status: "loading" });
  const userId = sample ? sampleUser.id : session?.user.id;
  const email = sample ? sampleUser.email : session?.user.email;

  const load = useCallback(async () => {
    // A newer load (such as sample data turning on) wins over an older request still in flight.
    const run = ++latestLoad.current;
    try {
      const account = sample ? sampleAccount : await getAccount();
      if (run !== latestLoad.current) return;
      setState({ status: "ready", account });
    } catch (error) {
      if (run !== latestLoad.current) return;
      setState((current) =>
        current.status === "ready" ? current : { status: "failed", message: apiMessage(error, "Your plan couldn't be loaded.") },
      );
    }
  }, [sample]);

  useFocusEffect(
    useCallback(() => {
      if (!userId) {
        setState({ status: "loading" });
        return;
      }
      void load();
    }, [userId, load]),
  );

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        readable,
        { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24, paddingHorizontal: 20, flexGrow: 1 },
      ]}
    >
      <Text
        accessibilityRole="header"
        className="pb-inset text-[34px] leading-[42px] text-foreground"
        style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
      >
        You
      </Text>

      {sessionLoading ? (
        <View accessibilityLabel="Loading your account" className="h-[132px] rounded-card bg-muted" />
      ) : !userId ? (
        <>
          <EmptyState
            title="Sign in to Dreamiric"
            description="Use the account you have on the website. Your dreams and your plan come with you."
            action={{ label: "Sign in", onPress: () => router.push("/sign-in") }}
          />
          <Row label="Watch the intro" onPress={replayIntro} />
          <Row label="Privacy policy" onPress={() => router.push("/privacy")} />
        </>
      ) : (
        <View className="gap-group">
          <View className="gap-inline">
            <Text className="text-[13px] leading-[18px] text-muted-foreground">Signed in as</Text>
            <Text selectable className="text-[17px] leading-[22px] text-foreground">
              {email ?? "your Dreamiric account"}
            </Text>
          </View>

          {state.status === "loading" ? (
            <View accessibilityLabel="Loading your plan" className="h-[132px] rounded-card bg-muted" />
          ) : state.status === "failed" ? (
            <View className="gap-item rounded-card bg-card p-inset">
              <Text className="text-[17px] leading-[24px] text-muted-foreground">{state.message}</Text>
              <Button
                onPress={() => {
                  setState({ status: "loading" });
                  void load();
                }}
              >
                Try again
              </Button>
            </View>
          ) : (
            <PlanCard account={state.account} />
          )}

          <View>
            <Row label="Watch the intro" onPress={replayIntro} />
            <Row label="Privacy policy" onPress={() => router.push("/privacy")} />
            <Row label="Sign out" onPress={() => void signOut()} />
            <Row label="Delete account" destructive onPress={() => router.push("/delete-account")} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function PlanCard({ account }: { account: GetAccountOutput }) {
  if (account.isPro) {
    const plan = account.plan ? (planNames[account.plan] ?? "Pro") : "Pro";
    const until = account.proUntil
      ? new Date(account.proUntil).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
      : null;
    return (
      <View className="gap-stack rounded-card bg-card p-inset">
        <Text className="text-[13px] font-semibold uppercase leading-[18px] tracking-widest text-primary">Dreamiric Pro</Text>
        <Text className="text-[22px] font-semibold leading-[28px] text-foreground">{plan} plan</Text>
        <Text className="text-[15px] leading-[21px] text-muted-foreground">
          {until ? `Active until ${until}. ` : ""}
          Every dream is kept, on this phone and on the website. {account.dreamCount}{" "}
          {account.dreamCount === 1 ? "dream" : "dreams"} so far.
        </Text>
        {account.managedByApple ? (
          <Button variant="tinted" onPress={() => void Linking.openURL("https://apps.apple.com/account/subscriptions")}>
            Manage subscription
          </Button>
        ) : null}
      </View>
    );
  }
  const used = Math.min(account.dreamCount, account.freeLimit);
  const share = account.freeLimit > 0 ? used / account.freeLimit : 1;
  return (
    <View className="gap-stack rounded-card bg-card p-inset">
      <Text className="text-[13px] font-semibold uppercase leading-[18px] tracking-widest text-muted-foreground">Free plan</Text>
      <Text className="text-[22px] font-semibold leading-[28px] text-foreground">
        {used} of {account.freeLimit} dreams kept
      </Text>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: account.freeLimit, now: used }}
        className="h-[6px] overflow-hidden rounded-full bg-muted"
      >
        <View className="h-[6px] rounded-full bg-primary" style={{ width: `${share * 100}%` }} />
      </View>
      <Text className="text-[15px] leading-[21px] text-muted-foreground">
        {used >= account.freeLimit
          ? "Your free dreams are used. Dreamiric Pro keeps every dream from here on."
          : "Dreamiric Pro keeps every dream, with no limit."}
      </Text>
      <Button onPress={() => router.push("/pro")}>See Dreamiric Pro</Button>
    </View>
  );
}

function Row({ label, onPress, destructive }: { label: string; onPress: () => void; destructive?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] justify-center border-b border-border active:opacity-70"
    >
      <Text className={`text-[17px] leading-[22px] ${destructive ? "text-destructive" : "text-foreground"}`}>{label}</Text>
    </Pressable>
  );
}
