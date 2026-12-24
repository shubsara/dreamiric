import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "dreamiric.intro.seen.v1";

/** Whether the intro video has already played on this phone. A storage failure counts as seen, so it never loops. */
export async function wasIntroSeen(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(KEY)) === "1";
  } catch {
    return true;
  }
}

/** Remembers that the intro has played, so it never comes back. */
export async function markIntroSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, "1");
  } catch {
    // Storage unavailable: nothing to remember it in.
  }
}
