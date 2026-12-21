import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";

import { EmptyState } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { type ListDreamsOutput, listDreams } from "@/lib/api.gen";
import { apiMessage, formatDreamDate } from "@/lib/api-message";
import { readable } from "@/lib/layout";
import { sampleDreams, sampleUser, useSampleData } from "@/lib/sample-data";
import { useSession } from "@/lib/supabase-auth";
import { useTabScreenInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

type DreamSummary = ListDreamsOutput["dreams"][number];
type State = { status: "loading" } | { status: "ready"; dreams: DreamSummary[] } | { status: "failed"; message: string };

/** The journal: every dream kept on this account, from the phone or the website, newest first. */
export default function JournalScreen() {
  const insets = useTabScreenInsets();
  const colors = useThemeColors();
  const sample = useSampleData();
  const latestLoad = useRef(0);
  const { session, loading: realSessionLoading } = useSession();
  const sessionLoading = realSessionLoading && !sample;
  const [state, setState] = useState<State>({ status: "loading" });
  const [refreshing, setRefreshing] = useState(false);
  const userId = sample ? sampleUser.id : session?.user.id;

  const load = useCallback(async () => {
    // A newer load (such as sample data turning on) wins over an older request still in flight.
    const run = ++latestLoad.current;
    try {
      const dreams = sample ? sampleDreams() : (await listDreams()).dreams;
      if (run !== latestLoad.current) return;
      setState({ status: "ready", dreams });
    } catch (error) {
      if (run !== latestLoad.current) return;
      // A list already on screen stays; only an empty screen turns into the failure state.
      setState((current) =>
        current.status === "ready" ? current : { status: "failed", message: apiMessage(error, "Your journal couldn't be loaded.") },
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

  const header = (
    <Text
      accessibilityRole="header"
      className="pb-inset text-[34px] leading-[42px] text-foreground"
      style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
    >
      Journal
    </Text>
  );
  const contentStyle = [
    readable,
    { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24, paddingHorizontal: 20, flexGrow: 1 },
  ];

  let empty = undefined;
  if (sessionLoading || (userId && state.status === "loading")) {
    empty = (
      <View accessibilityLabel="Loading your journal" className="gap-item">
        {[0, 1, 2, 3].map((row) => (
          <View key={row} className="h-[104px] rounded-card bg-muted" />
        ))}
      </View>
    );
  } else if (!userId) {
    empty = (
      <EmptyState
        title="Your journal lives in your account"
        description="Sign in to see the dreams you've kept on the website and to add new ones from this phone."
        action={{ label: "Sign in", onPress: () => router.push("/sign-in") }}
      />
    );
  } else if (state.status === "failed") {
    empty = (
      <View className="flex-1 items-center justify-center gap-item">
        <Text className="text-center text-[17px] leading-[24px] text-muted-foreground">{state.message}</Text>
        <Button
          onPress={() => {
            setState({ status: "loading" });
            void load();
          }}
        >
          Try again
        </Button>
      </View>
    );
  } else {
    empty = (
      <EmptyState
        title="No dreams yet"
        description="The dreams you keep will gather here, each with its interpretation."
        action={{ label: "Write tonight's dream", onPress: () => router.navigate("/") }}
      />
    );
  }

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={userId && state.status === "ready" ? state.dreams : []}
      keyExtractor={(dream) => dream.id}
      contentContainerStyle={contentStyle}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ItemSeparatorComponent={Separator}
      refreshControl={
        userId ? (
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.mutedForeground}
            onRefresh={() => {
              setRefreshing(true);
              void load().finally(() => setRefreshing(false));
            }}
          />
        ) : undefined
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.title}, ${formatDreamDate(item.createdAt)}`}
          onPress={() => router.push({ pathname: "/dream/[id]", params: { id: item.id } })}
          className="min-h-[104px] flex-row gap-item rounded-card bg-card p-item active:opacity-80"
        >
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              contentFit="cover"
              transition={150}
              accessible={false}
              style={{ width: 80, height: 80, borderRadius: 12, backgroundColor: colors.muted }}
            />
          ) : null}
          <View className="flex-1 gap-inline">
            <Text className="text-[13px] leading-[18px] text-muted-foreground">
              {formatDreamDate(item.createdAt)}
              {item.emotionalTheme ? ` · ${item.emotionalTheme}` : ""}
            </Text>
            <Text numberOfLines={1} className="text-[17px] font-semibold leading-[22px] text-foreground">
              {item.title}
            </Text>
            <Text numberOfLines={2} className="text-[15px] leading-[20px] text-muted-foreground">
              {item.excerpt}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}

function Separator() {
  return <View className="h-item" />;
}
