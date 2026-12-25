import { useSyncExternalStore } from "react";

// Asked for from the You tab: the film plays over the app, under Reduce Motion too.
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
