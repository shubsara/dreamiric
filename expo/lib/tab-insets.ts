import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/**
 * Padding a tab screen's scroll content needs. iOS insets the first scroll view for the status bar and tab bar
 * itself; Android clears only the tab bar; Quick view clears neither.
 */
export function useTabScreenInsets(): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { top: 0, bottom: 0 };
  if (Platform.OS === "android") return { top: insets.top, bottom: 0 };
  return { top: insets.top, bottom: clearance };
}
