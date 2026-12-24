import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Intro } from "@/components/IntroGate";
import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useEntrance, useReduceMotion } from "@/lib/motion";
import { useSession } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";
import { markWelcomed } from "@/lib/welcome";

const pages = [
  {
    art: require("../assets/welcome-moon.jpg"),
    title: "Welcome to Dreamiric",
    body: "A quiet place to keep the dreams you'd otherwise lose by breakfast.",
  },
  {
    art: require("../assets/welcome-capture.jpg"),
    title: "Catch it before it fades",
    body: "Write it or say it aloud the moment you wake. A half-told dream waits here until you finish it.",
  },
  {
    art: require("../assets/welcome-meaning.jpg"),
    title: "See what it means",
    body: "Every dream you save gets an analysis and a painting of its own. Your first 10 dreams are free.",
  },
] as const;

/** The intro film, then three screens, shown once to a new signup and ending on their first dream. */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const window = useWindowDimensions();
  // Measured, not assumed: a page fills the screen it is shown in, which can be smaller than the window.
  const [size, setSize] = useState({ width: window.width, height: window.height });
  const { width, height } = size;
  const { session } = useSession();
  const enter = useEntrance("welcome");
  const scroll = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(0);
  // The page Continue is scrolling to; scroll positions on the way there must not move the dots back.
  const heading = useRef<number | null>(null);
  const last = page === pages.length - 1;
  // The film opens the welcome and can be skipped; with Reduce Motion on the screens start straight away.
  const reduceMotion = useReduceMotion();
  const [filmOver, setFilmOver] = useState(false);
  // While it covers them, the screens beneath stay out of a screen reader's way (aria-hidden below).
  const film = !filmOver && !reduceMotion;

  function remember() {
    if (session) void markWelcomed(session.user.id);
  }

  function skip() {
    remember();
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  function next() {
    tick();
    if (!last) {
      heading.current = page + 1;
      scroll.current?.scrollTo({ x: (page + 1) * width, animated: true });
      setPage(page + 1);
      return;
    }
    remember();
    if (router.canGoBack()) router.dismissTo("/");
    else router.replace("/");
  }

  function settle(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (width <= 0) return;
    const at = Math.round(event.nativeEvent.contentOffset.x / width);
    if (heading.current !== null) {
      if (at !== heading.current) return;
      heading.current = null;
    }
    setPage(at);
  }

  return (
    <View
      className="flex-1 bg-background"
      onLayout={(event) => {
        const next = event.nativeEvent.layout;
        if (next.width !== width || next.height !== height) setSize({ width: next.width, height: next.height });
      }}
    >
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => {
          heading.current = null;
        }}
        onMomentumScrollEnd={settle}
        onScroll={settle}
        scrollEventThrottle={64}
        aria-hidden={film}
        className="flex-1"
      >
        {pages.map((item, index) => (
          <View key={item.title} style={{ width, height }} accessibilityElementsHidden={index !== page}>
            <Image source={item.art} contentFit="cover" style={StyleSheet.absoluteFill} accessible={false} />
            <LinearGradient
              colors={[`${colors.background}00`, colors.background]}
              locations={[0.35, 0.78]}
              style={StyleSheet.absoluteFill}
            />
            <View className="flex-1 justify-end px-margin" style={[readable, { paddingBottom: insets.bottom + 132 }]}>
              <Animated.View entering={index === 0 ? enter(0) : undefined}>
                <Text
                  accessibilityRole="header"
                  className="text-[34px] leading-[42px] text-foreground"
                  style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
                >
                  {item.title}
                </Text>
              </Animated.View>
              <Animated.View entering={index === 0 ? enter(1) : undefined}>
                <Text className="pt-item text-[17px] leading-[25px] text-muted-foreground">{item.body}</Text>
              </Animated.View>
            </View>
          </View>
        ))}
      </ScrollView>

      {last || film ? null : (
        <View className="absolute right-0 px-stack" style={{ top: insets.top + 4 }}>
          <Pressable
            accessibilityRole="button"
            onPress={skip}
            className="min-h-[44px] min-w-[44px] items-center justify-center px-item active:opacity-60"
          >
            <Text className="text-[17px] text-foreground">Skip</Text>
          </Pressable>
        </View>
      )}

      <View
        className="absolute bottom-0 left-0 right-0"
        style={{ paddingBottom: insets.bottom + 16 }}
        aria-hidden={film}
      >
        <View className="gap-inset px-margin" style={readable}>
          <View
            accessible
            accessibilityLabel={`Page ${page + 1} of ${pages.length}`}
            className="flex-row items-center gap-stack"
          >
            {pages.map((item, index) => (
              <View
                key={item.title}
                className={`h-[6px] rounded-full ${index === page ? "w-[22px] bg-primary" : "w-[6px] bg-foreground/25"}`}
              />
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={next}
            className="min-h-[52px] items-center justify-center rounded-control bg-primary active:opacity-80"
          >
            <Text className="text-[17px] font-semibold text-primary-foreground">
              {last ? "Tell your first dream" : "Continue"}
            </Text>
          </Pressable>
        </View>
      </View>

      {film ? <Intro onDone={() => setFilmOver(true)} /> : null}
    </View>
  );
}
