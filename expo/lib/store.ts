import { requireOptionalNativeModule } from "expo";
import type * as IapModule from "expo-iap";
import { Platform } from "react-native";

// Dreamiric Pro is sold through the App Store. The purchase module is native code that an older installed shell,
// Android and Quick view do not carry, so it loads only when present; screens show why buying is unavailable otherwise.
export const Store: typeof IapModule | null =
  Platform.OS === "ios" && requireOptionalNativeModule("ExpoIap") ? require("expo-iap") : null;
