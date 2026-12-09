import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "dreamiric.draft.v1";

export type DraftMode = "write" | "voice";
export type Draft = { text: string; mode: DraftMode; audioUri: string | null; audioSeconds: number };

export const emptyDraft: Draft = { text: "", mode: "write", audioUri: null, audioSeconds: 0 };

/** Reads the unfinished dream kept on this phone, so a half-told dream is waiting where it was left. */
export async function loadDraft(): Promise<Draft> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return emptyDraft;
    return { ...emptyDraft, ...(JSON.parse(raw) as Partial<Draft>) };
  } catch {
    return emptyDraft;
  }
}

export async function saveDraft(draft: Draft): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Storage full or unavailable: the dream stays on screen, so nothing is lost while the app is open.
  }
}

export { formatDuration } from "./draft-format";
