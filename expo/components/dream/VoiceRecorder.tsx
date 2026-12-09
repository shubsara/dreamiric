import type * as AudioModule from "expo-audio";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Linking, Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { formatDuration } from "@/lib/draft";
import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Props = {
  audio: typeof AudioModule;
  audioUri: string | null;
  audioSeconds: number;
  onRecorded: (uri: string, seconds: number) => void;
  onDiscard: () => void;
};

type Problem = "denied" | "failed" | null;

/** Records a spoken dream, plays it back and lets it be discarded. Releases the microphone when it leaves the screen. */
export function VoiceRecorder({ audio, audioUri, audioSeconds, onRecorded, onDiscard }: Props) {
  const colors = useThemeColors();
  const recorder = audio.useAudioRecorder(audio.RecordingPresets.HIGH_QUALITY);
  const state = audio.useAudioRecorderState(recorder, 250);
  const player = audio.useAudioPlayer(audioUri ? { uri: audioUri } : null);
  const playback = audio.useAudioPlayerStatus(player);
  const [problem, setProblem] = useState<Problem>(null);

  // Leaving the Voice mode mid-recording must not leave the microphone running.
  useEffect(() => {
    return () => {
      try {
        if (recorder.isRecording) void recorder.stop();
      } catch {
        // Already released with the screen.
      }
      void audio.setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    };
  }, [audio, recorder]);

  async function start() {
    setProblem(null);
    try {
      const permission = await audio.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setProblem("denied");
        return;
      }
      await audio.setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      tick();
    } catch {
      setProblem("failed");
    }
  }

  async function stop() {
    try {
      const seconds = state.durationMillis / 1000;
      await recorder.stop();
      await audio.setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      tick();
      if (recorder.uri) onRecorded(recorder.uri, seconds);
      else setProblem("failed");
    } catch {
      setProblem("failed");
    }
  }

  function togglePlayback() {
    if (playback.playing) {
      player.pause();
      return;
    }
    if (playback.duration > 0 && playback.currentTime >= playback.duration - 0.05) void player.seekTo(0);
    player.play();
  }

  const recording = state.isRecording;

  if (audioUri && !recording) {
    return (
      <View className="items-center gap-inset py-group">
        <Text className="text-[34px] leading-[41px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {formatDuration(playback.playing ? playback.currentTime : audioSeconds)}
        </Text>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">Your spoken dream is kept on this phone</Text>
        <View className="flex-row gap-inset pt-stack">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playback.playing ? "Pause recording" : "Play recording"}
            onPress={togglePlayback}
            className="min-h-[52px] flex-row items-center justify-center gap-stack rounded-control bg-secondary px-margin active:opacity-80"
          >
            <SymbolView {...symbolProps(playback.playing ? "pause.fill" : "play.fill")} size={18} tintColor={colors.foreground} />
            <Text className="text-[17px] font-semibold text-foreground">{playback.playing ? "Pause" : "Play"}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Discard recording"
            onPress={() => {
              player.pause();
              onDiscard();
            }}
            className="min-h-[52px] flex-row items-center justify-center gap-stack rounded-control px-margin active:bg-secondary"
          >
            <SymbolView {...symbolProps("trash")} size={18} tintColor={colors.destructive} />
            <Text className="text-[17px] text-destructive">Discard</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="items-center gap-inset py-group">
      <Text className="text-[34px] leading-[41px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {formatDuration(recording ? state.durationMillis / 1000 : 0)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={recording ? "Stop recording" : "Start recording"}
        onPress={recording ? stop : start}
        className="h-[112px] w-[112px] items-center justify-center rounded-full bg-primary active:opacity-80"
        style={{ shadowColor: colors.primary, shadowOpacity: recording ? 0.9 : 0.45, shadowRadius: recording ? 36 : 20, shadowOffset: { width: 0, height: 0 } }}
      >
        <SymbolView {...symbolProps(recording ? "stop.fill" : "mic.fill")} size={40} tintColor={colors.primaryForeground} />
      </Pressable>
      <Text className="text-center text-[15px] leading-[20px] text-muted-foreground">
        {recording ? "Listening. Tap to finish." : "Tap and tell it as it comes back to you"}
      </Text>
      {problem === "denied" ? (
        <View className="items-center gap-stack">
          <Text className="text-center text-[15px] leading-[20px] text-foreground">
            Dreamiric can't hear you until the microphone is allowed.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void Linking.openSettings()}
            className="min-h-[44px] justify-center px-inset active:opacity-80"
          >
            <Text className="text-[17px] text-primary">Open Settings</Text>
          </Pressable>
        </View>
      ) : null}
      {problem === "failed" ? (
        <Text className="text-center text-[15px] leading-[20px] text-foreground">
          The recording didn't start. Tap the microphone to try again.
        </Text>
      ) : null}
    </View>
  );
}
