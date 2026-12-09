import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** The top bar of a pushed or modal screen: one way back, in reach of the status bar inset. */
export function ScreenHeader({ close }: { close?: boolean }) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  return (
    <View className="px-stack" style={{ paddingTop: insets.top + 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={close ? "Close" : "Back"}
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        className="min-h-[44px] min-w-[44px] items-center justify-center self-start rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps(close ? "xmark" : "chevron.left")} size={22} tintColor={colors.foreground} />
      </Pressable>
    </View>
  );
}
