import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "dreamiric.welcomed.v1";

let welcomed: Set<string> | null = null;

async function load(): Promise<Set<string>> {
  if (welcomed) return welcomed;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    welcomed = new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    welcomed = new Set();
  }
  return welcomed;
}

/** Whether this account has already been through the welcome screens on this phone. */
export async function wasWelcomed(userId: string): Promise<boolean> {
  return (await load()).has(userId);
}

/** Remembers that this account has seen the welcome screens, so they never come back. */
export async function markWelcomed(userId: string): Promise<void> {
  const all = await load();
  if (all.has(userId)) return;
  all.add(userId);
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify([...all]));
  } catch {
    // Storage unavailable: remembered for as long as the app stays open.
  }
}

export { shouldWelcome } from "./welcome-rule";
