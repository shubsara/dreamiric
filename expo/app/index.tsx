import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { VoiceRecorder } from "@/components/dream/VoiceRecorder";
import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { Audio } from "@/lib/audio";
import { type Draft, type DraftMode, emptyDraft, loadDraft, saveDraft } from "@/lib/draft";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

const modes: { label: string; value: DraftMode }[] = [
  { label: "Write", value: "write" },
  { label: "Speak", value: "voice" },
];

/** The capture screen: get the dream down, by thumb or by voice, before it fades. */
export default function CaptureScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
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

  const hasDream = draft.text.trim().length > 0 || draft.audioUri !== null;

  function keep() {
    void saveDraft(draft);
    success();
    toast.show({ message: "Kept on this phone" });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <StatusBar style="light" />
      <View className="flex-1 bg-background">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[readable, { paddingTop: insets.top + 32, paddingBottom: 32, flexGrow: 1 }]}
        >
          <View className="gap-group px-margin">
            <Text
              accessibilityRole="header"
              className="text-[34px] leading-[42px] text-foreground"
              style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
            >
              What did you dream?
            </Text>
            <SegmentedControl
              options={modes}
              value={draft.mode}
              onChange={(mode) => setDraft((d) => ({ ...d, mode }))}
            />
          </View>

          {draft.mode === "write" ? (
            <TextInput
              accessibilityLabel="Your dream"
              multiline
              value={draft.text}
              onChangeText={(text) => setDraft((d) => ({ ...d, text }))}
              placeholder="I was walking through a house I almost knew…"
              placeholderTextColor={colors.mutedForeground}
              selectionColor={colors.primary}
              textAlignVertical="top"
              className="min-h-[240px] flex-1 px-margin pt-group text-[17px] leading-[26px] text-foreground"
            />
          ) : Audio ? (
            <VoiceRecorder
              audio={Audio}
              audioUri={draft.audioUri}
              audioSeconds={draft.audioSeconds}
              onRecorded={(audioUri, audioSeconds) => setDraft((d) => ({ ...d, audioUri, audioSeconds }))}
              onDiscard={() => setDraft((d) => ({ ...d, audioUri: null, audioSeconds: 0 }))}
            />
          ) : (
            <View className="px-margin py-group">
              <Text className="text-center text-[17px] leading-[24px] text-muted-foreground">
                Speaking a dream needs the newest version of Dreamiric. Update the app, or write it down for now.
              </Text>
            </View>
          )}
        </ScrollView>

        <View className="px-margin pt-stack" style={[readable, { paddingBottom: insets.bottom + 12 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !hasDream }}
            disabled={!hasDream}
            onPress={keep}
            className={`min-h-[52px] items-center justify-center rounded-control active:opacity-80 ${hasDream ? "bg-primary" : "bg-secondary"}`}
          >
            <Text className={`text-[17px] font-semibold ${hasDream ? "text-primary-foreground" : "text-muted-foreground"}`}>
              Keep this dream
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
