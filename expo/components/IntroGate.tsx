import { useEventListener } from "expo";
import { Image } from "expo-image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import {
  endIntroReplay,
  markIntroSeen,
  useIntroReplay,
  wasIntroSeen,
} from "@/lib/intro";
import { useReduceMotion } from "@/lib/motion";
import { useSampleData } from "@/lib/sample-data";
import { Video } from "@/lib/video";

const film = require("../assets/intro.mp4");
const lastFrame = require("../assets/intro-end.jpg");

// The film is 12 seconds; its last three settle on an empty night sky made for the name.
const TITLE_AT_MS = 8800;
const HOLD_AFTER_END_MS = 1400;
// If the film never starts or never reports its end, the app still opens.
const GIVE_UP_MS = 16000;
// Without the film (a shell that cannot play video), the still and the name show briefly instead.
const STILL_MS = 2600;
const LEAVE_MS = 500;

/**
 * The intro film, shown over the app the first time it is opened on this phone, with Skip.
 * It does not play again on its own afterwards, nor with Reduce Motion on, nor over the sample data used for store
 * images; "Watch the intro" on the You tab plays it again on request, and the welcome screens for a new signup open
 * with it.
 */
export function IntroGate() {
  const sample = useSampleData();
  const reduceMotion = useReduceMotion();
  const replay = useIntroReplay();
  const [stage, setStage] = useState<"checking" | "playing" | "done">(
    "checking",
  );

  useEffect(() => {
    let alive = true;
    void wasIntroSeen().then((seen) => {
      if (alive) setStage(seen ? "done" : "playing");
    });
    return () => {
      alive = false;
    };
  }, []);

  const finish = useCallback(() => {
    void markIntroSeen();
    setStage("done");
  }, []);

  // Asked for by name from the You tab, so it plays whatever was remembered.
  if (replay) return <Intro onDone={endIntroReplay} />;
  if (stage === "done" || sample || reduceMotion) return null;
  // A plain night ground for the instant storage takes to answer, so the app never flashes before its intro.
  if (stage === "checking")
    return <View className="bg-background" style={StyleSheet.absoluteFill} />;
  return <Intro onDone={finish} />;
}

/** The film with its Skip button and closing title, filling whatever it is laid over; calls onDone once it has faded out. */
export function Intro({ onDone }: { onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const title = useSharedValue(0);
  const veil = useSharedValue(1);
  const leaving = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const later = useCallback((run: () => void, ms: number) => {
    timers.current.push(setTimeout(run, ms));
  }, []);

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    veil.value = withTiming(0, {
      duration: LEAVE_MS,
      easing: Easing.out(Easing.cubic),
    });
    later(onDone, LEAVE_MS);
  }, [later, onDone, veil]);

  const showTitle = useCallback(() => {
    title.value = withTiming(1, {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    });
  }, [title]);

  useEffect(() => {
    if (Video) {
      later(showTitle, TITLE_AT_MS);
      later(leave, GIVE_UP_MS);
    } else {
      showTitle();
      later(leave, STILL_MS);
    }
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, [later, leave, showTitle]);

  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: title.value }));

  return (
    // Classes go on plain views: an animated view here takes only its style.
    <Animated.View style={[StyleSheet.absoluteFill, veilStyle]}>
      <View className="bg-background" style={StyleSheet.absoluteFill} />
      {Video ? (
        <Film onEnd={() => later(leave, HOLD_AFTER_END_MS)} />
      ) : (
        <Image
          source={lastFrame}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
          accessible={false}
        />
      )}

      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, titleStyle]}
      >
        <View className="flex-1 items-center justify-center px-margin">
          <Text
            accessibilityRole="header"
            className="text-center text-[44px] leading-[54px] text-foreground"
            style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
          >
            Dreamiric
          </Text>
          <Text className="pt-stack text-center text-[17px] leading-[25px] text-muted-foreground">
            Understand your dreams
          </Text>
        </View>
      </Animated.View>

      <View
        className="absolute right-0 px-stack"
        style={{ top: insets.top + 4 }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip intro"
          onPress={leave}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-background/50 px-inset active:opacity-60"
        >
          <Text className="text-[17px] text-foreground">Skip</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

/** The film itself: silent, played once, filling the screen. Rendered only when video playback is available. */
function Film({ onEnd }: { onEnd: () => void }) {
  // Non-null here: Intro renders this only when the module loaded.
  const { useVideoPlayer, VideoView } = Video!;
  const player = useVideoPlayer(film, (created) => {
    created.muted = true;
    created.loop = false;
    // Silent, so it must not stop music or a podcast the person is listening to.
    created.audioMixingMode = "mixWithOthers";
  });
  useEventListener(player, "playToEnd", onEnd);

  // Started once the picture is on screen: a play request made before that is dropped in a browser.
  useEffect(() => {
    player.play();
  }, [player]);

  return (
    <VideoView
      player={player}
      contentFit="cover"
      nativeControls={false}
      allowsPictureInPicture={false}
      playsInline
      accessible={false}
      style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
    />
  );
}
