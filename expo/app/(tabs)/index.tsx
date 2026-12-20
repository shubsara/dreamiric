import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";

import { VoiceRecorder } from "@/components/dream/VoiceRecorder";
import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, createDream } from "@/lib/api.gen";
import { apiMessage } from "@/lib/api-message";
import { Audio } from "@/lib/audio";
import { type Draft, type DraftMode, emptyDraft, loadDraft, saveDraft } from "@/lib/draft";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { useTabScreenInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

const modes: { label: string; value: DraftMode }[] = [
  { label: "Write", value: "write" },
  { label: "Speak", value: "voice" },
];

/** The capture screen: get the dream down, by thumb or by voice, before it fades. */
export default function CaptureScreen() {
  const insets = useTabScreenInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const { session } = useSession();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    let alive = true;
    void loadDraft().then((saved) => {
      if (!alive) return;
      loaded.current = true;
      // Keep anything typed in the moment before storage answered.
      setDraft((current) => (current.text || current.audioUri ? current : saved));
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const id = setTimeout(() => void saveDraft(draft), 300);
    return () => clearTimeout(id);
  }, [draft]);

  const text = draft.text.trim();
  const hasDream = text.length > 0 || draft.audioUri !== null;
  const canJournal = session !== null && text.length > 0;

  async function keep() {
    if (saving) return;
    await saveDraft(draft);
    if (!session) {
      success();
      toast.show({
        message: "Kept on this phone. Sign in to add it to your journal.",
        action: { label: "Sign in", onPress: () => router.push("/sign-in") },
      });
      return;
    }
    if (!text) {
      success();
      toast.show({ message: "Your recording is kept on this phone. Write the dream down to add it to your journal." });
      return;
    }
    setSaving(true);
    try {
      const dream = await createDream({ dreamText: text });
      // The dream is in the journal now, so only a recording (if any) stays behind as the draft.
      const rest = { ...draft, text: "" };
      setDraft(rest);
      await saveDraft(rest);
      success();
      router.push({ pathname: "/dream/[id]", params: { id: dream.id, fresh: "1" } });
    } catch (error) {
      toast.show({
        message: apiMessage(error, "Couldn't reach your journal. Your dream is still kept on this phone."),
        // The server answers 403 when the free dreams are used; the dream stays as a draft meanwhile.
        action:
          error instanceof ApiError && error.status === 403
            ? { label: "See Pro", onPress: () => router.push("/pro") }
            : undefined,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <StatusBar style="light" />
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24, flexGrow: 1 }]}
      >
        <View className="gap-group px-margin">
          <Text
            accessibilityRole="header"
            className="text-[34px] leading-[42px] text-foreground"
            style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
          >
            What did you dream?
          </Text>
          <SegmentedControl options={modes} value={draft.mode} onChange={(mode) => setDraft((d) => ({ ...d, mode }))} />
        </View>

        {draft.mode === "write" ? (
          <TextInput
            accessibilityLabel="Your dream"
            multiline
            value={draft.text}
            onChangeText={(value) => setDraft((d) => ({ ...d, text: value }))}
            placeholder="I was walking through a house I almost knew…"
            placeholderTextColor={colors.mutedForeground}
            selectionColor={colors.primary}
            textAlignVertical="top"
            className="min-h-[240px] flex-1 px-margin pt-group text-[17px] leading-[26px] text-foreground"
          />
        ) : Audio ? (
          <View className="flex-1">
            <VoiceRecorder
              audio={Audio}
              audioUri={draft.audioUri}
              audioSeconds={draft.audioSeconds}
              onRecorded={(audioUri, audioSeconds) => setDraft((d) => ({ ...d, audioUri, audioSeconds }))}
              onDiscard={() => setDraft((d) => ({ ...d, audioUri: null, audioSeconds: 0 }))}
            />
          </View>
        ) : (
          <View className="flex-1 px-margin py-group">
            <Text className="text-center text-[17px] leading-[24px] text-muted-foreground">
              Speaking a dream needs the newest version of Dreamiric. Update the app, or write it down for now.
            </Text>
          </View>
        )}

        <View className="px-margin pt-inset">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !hasDream || saving, busy: saving }}
            disabled={!hasDream || saving}
            onPress={() => void keep()}
            className={`min-h-[52px] items-center justify-center rounded-control active:opacity-80 ${hasDream ? "bg-primary" : "bg-secondary"}`}
          >
            <Text className={`text-[17px] font-semibold ${hasDream ? "text-primary-foreground" : "text-muted-foreground"}`}>
              {saving ? "Saving…" : canJournal ? "Save to journal" : "Keep this dream"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
