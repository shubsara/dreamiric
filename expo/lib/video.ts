import { requireOptionalNativeModule } from "expo";
import type * as VideoModule from "expo-video";
import { Platform } from "react-native";

// Video playback needs native code that an older installed shell may not carry yet, so load it only when present.
export const Video: typeof VideoModule | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExpoVideo") ? require("expo-video") : null;
