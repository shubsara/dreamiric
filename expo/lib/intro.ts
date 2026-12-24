import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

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

// Asked for from the You tab: the film plays again whatever was remembered, and under Reduce Motion too.
let replaying = false;
const listeners = new Set<() => void>();

function setReplaying(value: boolean) {
  if (value === replaying) return;
  replaying = value;
  for (const notify of listeners) notify();
}

/** Plays the intro again, over the app. */
export function replayIntro(): void {
  setReplaying(true);
}

/** Ends a replay the person asked for. */
export function endIntroReplay(): void {
  setReplaying(false);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const readReplaying = () => replaying;

/** Whether the person has asked to watch the intro again. */
export function useIntroReplay(): boolean {
  return useSyncExternalStore(subscribe, readReplaying, readReplaying);
}
