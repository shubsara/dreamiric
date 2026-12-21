import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { type GetDreamOutput, getDream, interpretDream } from "@/lib/api.gen";
import { apiMessage, formatDreamDate } from "@/lib/api-message";
import { readable } from "@/lib/layout";
import { sampleDream, useSampleData } from "@/lib/sample-data";
import { useThemeColors } from "@/lib/theme";

type State = { status: "loading" } | { status: "ready"; dream: GetDreamOutput } | { status: "failed"; message: string };
type Reading = "idle" | "working" | "failed";

/** One dream: what was dreamt, its image, and what it may mean. A dream just saved is interpreted on arrival. */
export default function DreamScreen() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const sample = useSampleData();
  const latestLoad = useRef(0);
  const [state, setState] = useState<State>({ status: "loading" });
  const [reading, setReading] = useState<Reading>("idle");
  const started = useRef(false);

  const interpret = useCallback(async () => {
    setReading("working");
    try {
      setState({ status: "ready", dream: await interpretDream({ id }) });
      setReading("idle");
    } catch {
      setReading("failed");
    }
  }, [id]);

  const load = useCallback(async () => {
    // A newer load (such as sample data turning on) wins over an older request still in flight.
    const run = ++latestLoad.current;
    setState({ status: "loading" });
    try {
      const dream = sample ? sampleDream(id) : await getDream({ id });
      if (run !== latestLoad.current) return;
      setState({ status: "ready", dream });
      if (fresh === "1" && dream.interpretation === null && !started.current) {
        started.current = true;
        void interpret();
      }
    } catch (error) {
      if (run !== latestLoad.current) return;
      setState({ status: "failed", message: apiMessage(error, "This dream couldn't be loaded.") });
    }
  }, [id, fresh, interpret, sample]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader />
      <ScrollView contentContainerStyle={[readable, { paddingHorizontal: 20, paddingTop: 8, paddingBottom: state.status === "ready" && state.dream.interpretation ? 24 : insets.bottom + 32 }]}>
        {state.status === "loading" ? (
          <View accessibilityLabel="Loading this dream" className="gap-item">
            <View className="h-[40px] w-3/4 rounded-control bg-muted" />
            <View className="h-[220px] rounded-card bg-muted" />
            <View className="h-[120px] rounded-card bg-muted" />
          </View>
        ) : state.status === "failed" ? (
          <View className="items-center gap-item pt-pause">
            <Text className="text-center text-[17px] leading-[24px] text-muted-foreground">{state.message}</Text>
            <Button onPress={() => void load()}>Try again</Button>
          </View>
        ) : (
          <View className="gap-group">
            <View className="gap-stack">
              <Text className="text-[13px] leading-[18px] text-muted-foreground">
                {formatDreamDate(state.dream.createdAt)}
                {state.dream.emotionalTheme ? ` · ${state.dream.emotionalTheme}` : ""}
              </Text>
              <Text
                accessibilityRole="header"
                className="text-[30px] leading-[38px] text-foreground"
                style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
              >
                {state.dream.title}
              </Text>
            </View>

            {state.dream.imageUrl ? (
              <Image
                source={{ uri: state.dream.imageUrl }}
                contentFit="cover"
                transition={200}
                accessibilityLabel={`Painting of the dream ${state.dream.title}`}
                style={{ width: "100%", aspectRatio: 1, borderRadius: 20, backgroundColor: colors.muted }}
              />
            ) : null}

            <Text selectable className="text-[17px] leading-[27px] text-foreground">
              {state.dream.dreamText}
            </Text>

            {state.dream.interpretation ? (
              <View className="gap-item">
                <SectionTitle>What it may mean</SectionTitle>
                <Text selectable className="text-[17px] leading-[27px] text-foreground">
                  {state.dream.interpretation}
                </Text>
              </View>
            ) : reading === "working" ? (
              <View accessibilityLiveRegion="polite" className="gap-item">
                <SectionTitle>Reading your dream…</SectionTitle>
                <Text className="text-[15px] leading-[21px] text-muted-foreground">
                  The interpretation and its painting take about a minute. Your dream is already safe in your journal.
                </Text>
                <View className="h-[20px] rounded-control bg-muted" />
                <View className="h-[20px] w-5/6 rounded-control bg-muted" />
                <View className="h-[20px] w-2/3 rounded-control bg-muted" />
              </View>
            ) : (
              <View className="gap-item rounded-card bg-card p-inset">
                <Text className="text-[17px] leading-[24px] text-muted-foreground">
                  {reading === "failed"
                    ? "The interpretation couldn't be finished. Your dream is safe in your journal."
                    : "This dream hasn't been interpreted yet."}
                </Text>
                <Button onPress={() => void interpret()}>{reading === "failed" ? "Try again" : "Interpret this dream"}</Button>
              </View>
            )}

            {state.dream.symbols.length > 0 ? (
              <View className="gap-item">
                <SectionTitle>Symbols</SectionTitle>
                {state.dream.symbols.map((symbol, index) => (
                  <View key={`${symbol.name}-${index}`} className="gap-inline rounded-card bg-card p-inset">
                    <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{symbol.name}</Text>
                    {symbol.meaning ? (
                      <Text className="text-[15px] leading-[21px] text-muted-foreground">{symbol.meaning}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
      {state.status === "ready" && state.dream.interpretation ? (
        <View className="px-margin pt-stack" style={[readable, { paddingBottom: insets.bottom + 12 }]}>
          <Button onPress={() => router.push({ pathname: "/dream-chat/[id]", params: { id } })}>Explore symbols</Button>
        </View>
      ) : null}
    </View>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="text-[22px] leading-[28px] text-foreground"
      style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
    >
      {children}
    </Text>
  );
}
