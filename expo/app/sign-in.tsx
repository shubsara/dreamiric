import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoogleButton } from "@/components/auth/GoogleButton";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { readable } from "@/lib/layout";
import { signIn, signUp, useSession } from "@/lib/supabase-auth";

type Mode = "signIn" | "signUp";

/** Sign in with the same Dreamiric account as on the website, by email and password or with Google. */
export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [session]);

  const ready = email.trim().length > 3 && password.length >= 6;

  async function submit() {
    if (!ready || busy) return;
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      if (mode === "signIn") {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
        setNotice("Check your email and confirm your address. Then sign in here.");
        setMode("signIn");
        setPassword("");
      }
    } catch {
      setProblem(
        mode === "signIn"
          ? "That email and password don't match a Dreamiric account. If you joined with Google, use Continue with Google."
          : "The account couldn't be created. Check the email address and use a password of at least 6 characters.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      const result = await lovable.auth.signInWithOAuth("google");
      // Closing the browser is a choice, not a failure.
      if (result.error && !(result.error instanceof NativeSignInError && result.error.code === "cancelled")) {
        setProblem("Google sign-in didn't finish. Try again.");
      }
    } catch {
      setProblem("Google sign-in didn't finish. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <ScreenHeader close />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[readable, { paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 24 }]}
        >
          <Text
            accessibilityRole="header"
            className="text-[34px] leading-[42px] text-foreground"
            style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
          >
            {mode === "signIn" ? "Welcome back" : "Create your account"}
          </Text>
          <Text className="pt-stack text-[17px] leading-[24px] text-muted-foreground">
            {mode === "signIn"
              ? "Sign in with your Dreamiric account. Your dreams and your plan are the same here and on the website."
              : "One account keeps your dreams on this phone and on the website."}
          </Text>

          <View className="gap-item pt-group">
            <GoogleButton onPress={() => void google()} disabled={busy} />
            <View className="flex-row items-center gap-item py-stack">
              <View className="h-hairline flex-1 bg-border" />
              <Text className="text-[13px] leading-[18px] text-muted-foreground">or with email</Text>
              <View className="h-hairline flex-1 bg-border" />
            </View>
            <Input
              accessibilityLabel="Email"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              className="min-h-[52px] text-[17px]"
            />
            <Input
              accessibilityLabel="Password"
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={mode === "signIn" ? "current-password" : "new-password"}
              textContentType={mode === "signIn" ? "password" : "newPassword"}
              returnKeyType="go"
              onSubmitEditing={() => void submit()}
              className="min-h-[52px] text-[17px]"
            />
            {problem ? (
              <Text accessibilityRole="alert" className="text-[15px] leading-[21px] text-destructive">
                {problem}
              </Text>
            ) : null}
            {notice ? (
              <Text accessibilityLiveRegion="polite" className="text-[15px] leading-[21px] text-foreground">
                {notice}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !ready || busy, busy }}
              disabled={!ready || busy}
              onPress={() => void submit()}
              className={`min-h-[52px] items-center justify-center rounded-control active:opacity-80 ${ready ? "bg-primary" : "bg-secondary"}`}
            >
              <Text className={`text-[17px] font-semibold ${ready ? "text-primary-foreground" : "text-muted-foreground"}`}>
                {busy ? "One moment…" : mode === "signIn" ? "Sign in" : "Create account"}
              </Text>
            </Pressable>
          </View>

          <View className="pt-inset">
            <TextLink
              label={mode === "signIn" ? "New to Dreamiric? Create an account" : "Already have an account? Sign in"}
              onPress={() => {
                setMode(mode === "signIn" ? "signUp" : "signIn");
                setProblem(null);
              }}
            />
            {mode === "signIn" ? (
              <TextLink label="Forgot your password?" onPress={() => void Linking.openURL("https://dreamiric.com/auth")} />
            ) : null}
            <TextLink label="Privacy policy" onPress={() => router.push("/privacy")} />
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} className="min-h-[44px] justify-center active:opacity-60">
      <Text className="text-center text-[15px] leading-[21px] text-primary">{label}</Text>
    </Pressable>
  );
}
