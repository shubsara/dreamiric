import { router } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { deleteAccount } from "@/lib/api.gen";
import { emptyDraft, saveDraft } from "@/lib/draft";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/supabase-auth";

/** Deleting the account cannot be undone, so it gets a screen of its own and a way to back out. */
export default function DeleteAccountScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function remove() {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      await deleteAccount();
      await saveDraft(emptyDraft);
      await signOut();
      toast.show({ message: "Your account and dreams are deleted." });
      router.dismissTo("/");
    } catch {
      setProblem("Your account couldn't be deleted just now. Nothing was removed. Try again.");
      setBusy(false);
    }
  }

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader />
      <ScrollView contentContainerStyle={[readable, { paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 32 }]}>
        <View className="gap-inset">
          <Text
            accessibilityRole="header"
            className="text-[30px] leading-[38px] text-foreground"
            style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
          >
            Delete your account?
          </Text>
          <Text className="text-[17px] leading-[26px] text-muted-foreground">
            This removes your sign-in and every dream, recording, painting, interpretation and conversation, here and on the
            website. It cannot be undone.
          </Text>
          <Text className="text-[17px] leading-[26px] text-muted-foreground">
            Records of past payments are kept where the law requires them.
          </Text>
          <Text className="text-[17px] leading-[26px] text-muted-foreground">
            {Platform.OS === "ios"
              ? "Deleting your account does not cancel a Dreamiric Pro subscription bought through the App Store. Cancel it first in your App Store subscriptions, or it keeps renewing."
              : "Deleting your account does not cancel a Dreamiric Pro subscription. Cancel it first where you bought it, or it keeps renewing."}
          </Text>
          {problem ? (
            <Text accessibilityRole="alert" className="text-[15px] leading-[21px] text-destructive">
              {problem}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: busy, busy }}
            disabled={busy}
            onPress={() => void remove()}
            className="min-h-[52px] items-center justify-center rounded-control bg-destructive active:opacity-80"
          >
            <Text className="text-[17px] font-semibold text-destructive-foreground">
              {busy ? "Deleting…" : "Delete my account and dreams"}
            </Text>
          </Pressable>
          <Button variant="ghost" disabled={busy} onPress={() => router.back()}>
            Keep my account
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
