import { useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { getDream, type GetDreamOutput, listDreamMessages, sendDreamMessage } from "@/lib/api.gen";
import { apiMessage } from "@/lib/api-message";
import { plainReply, starterQuestions } from "@/lib/chat-text";
import { readable } from "@/lib/layout";
import { sampleDream, sampleMessages, useSampleData } from "@/lib/sample-data";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Bubble = { id: string; mine: boolean; content: string; waiting?: boolean };
type State =
  | { status: "loading" }
  | { status: "ready"; dream: GetDreamOutput }
  | { status: "failed"; message: string };

/** The conversation about one dream's symbols: the same one the website keeps under "Explore Symbols". */
export default function DreamChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const sample = useSampleData();
  const latestLoad = useRef(0);
  const list = useRef<FlatList<Bubble>>(null);
  const [state, setState] = useState<State>({ status: "loading" });
  const [messages, setMessages] = useState<Bubble[]>([]);
  const [draft, setDraft] = useState("");
  const [asking, setAsking] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const load = useCallback(async () => {
    // A newer load (such as sample data turning on) wins over an older request still in flight.
    const run = ++latestLoad.current;
    setState({ status: "loading" });
    try {
      const [dream, conversation] = sample
        ? [sampleDream(id), { messages: sampleMessages(id) }]
        : await Promise.all([getDream({ id }), listDreamMessages({ id })]);
      if (run !== latestLoad.current) return;
      // A role this build doesn't know is shown as the guide's.
      setMessages(conversation.messages.map((m) => ({ id: m.id, mine: m.role === "user", content: m.content })));
      setState({ status: "ready", dream });
    } catch (error) {
      if (run !== latestLoad.current) return;
      setState({ status: "failed", message: apiMessage(error, "This conversation couldn't be loaded.") });
    }
  }, [id, sample]);

  useEffect(() => {
    void load();
  }, [load]);

  const ask = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || asking !== null) return;
      setAsking(question);
      setDraft("");
      setProblem(null);
      try {
        const saved = await sendDreamMessage({ id, message: question });
        setMessages((current) => [
          ...current,
          { id: saved.question.id, mine: true, content: saved.question.content },
          { id: saved.reply.id, mine: false, content: saved.reply.content },
        ]);
      } catch (error) {
        // The question goes back into the field, so nothing typed is lost.
        setDraft((current) => current || question);
        setProblem(apiMessage(error, "The reply didn't arrive. Your question is still here, so you can send it again."));
      } finally {
        setAsking(null);
      }
    },
    [asking, id],
  );

  const bubbles = useMemo<Bubble[]>(
    () =>
      asking === null
        ? messages
        : [
            ...messages,
            { id: "asking", mine: true, content: asking },
            { id: "waiting", mine: false, content: "", waiting: true },
          ],
    [messages, asking],
  );

  const ready = state.status === "ready";
  const canSend = ready && asking === null && draft.trim().length > 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <ScreenHeader />
        {state.status === "loading" ? (
          <View accessibilityLabel="Loading the conversation" className="flex-1 gap-item px-margin pt-stack" style={readable}>
            <View className="h-[34px] w-2/3 rounded-control bg-muted" />
            <View className="h-[88px] w-5/6 rounded-card bg-muted" />
            <View className="h-[52px] w-2/3 self-end rounded-card bg-muted" />
            <View className="h-[120px] w-5/6 rounded-card bg-muted" />
          </View>
        ) : state.status === "failed" ? (
          <View className="flex-1 items-center gap-item px-margin pt-pause" style={readable}>
            <Text className="text-center text-[17px] leading-[24px] text-muted-foreground">{state.message}</Text>
            <Button onPress={() => void load()}>Try again</Button>
          </View>
        ) : (
          <FlatList
            ref={list}
            data={bubbles}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
            contentContainerStyle={[readable, { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 12 }]}
            ListHeaderComponent={
              <View className="gap-inline pb-stack">
                <Text
                  accessibilityRole="header"
                  className="text-[28px] leading-[36px] text-foreground"
                  style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
                >
                  Explore symbols
                </Text>
                <Text numberOfLines={1} className="text-[15px] leading-[21px] text-muted-foreground">
                  {state.dream.title}
                </Text>
              </View>
            }
            ListEmptyComponent={
              <View className="gap-item pt-stack">
                <Text className="text-[17px] leading-[24px] text-muted-foreground">
                  Ask about a symbol, a feeling or a figure in this dream.
                </Text>
                {starterQuestions(state.dream.symbols).map((question) => (
                  <Pressable
                    key={question}
                    accessibilityRole="button"
                    onPress={() => void ask(question)}
                    className="min-h-[44px] justify-center rounded-control bg-card px-4 py-3 active:bg-secondary"
                  >
                    <Text className="text-[17px] leading-[22px] text-foreground">{question}</Text>
                  </Pressable>
                ))}
              </View>
            }
            renderItem={({ item }) =>
              item.waiting ? (
                <View
                  accessibilityLiveRegion="polite"
                  accessibilityLabel="Writing a reply"
                  className="flex-row items-center gap-stack self-start rounded-card bg-card px-4 py-3"
                >
                  <ActivityIndicator size="small" color={colors.mutedForeground} />
                  <Text className="text-[15px] leading-[21px] text-muted-foreground">Looking into your dream…</Text>
                </View>
              ) : (
                <View
                  className={
                    item.mine
                      ? "max-w-[85%] self-end rounded-card bg-primary/25 px-4 py-3"
                      : "max-w-[92%] self-start rounded-card bg-card px-4 py-3"
                  }
                >
                  <Text selectable className="text-[17px] leading-[25px] text-foreground">
                    {item.mine ? item.content : plainReply(item.content)}
                  </Text>
                </View>
              )
            }
          />
        )}

        {ready ? (
          <View className="gap-stack px-margin pt-stack" style={[readable, { paddingBottom: insets.bottom + 8 }]}>
            {problem ? (
              <Text accessibilityLiveRegion="polite" className="text-[15px] leading-[21px] text-destructive">
                {problem}
              </Text>
            ) : null}
            <View className="flex-row items-end gap-stack">
              <Input
                value={draft}
                onChangeText={setDraft}
                multiline
                placeholder="Ask about a symbol…"
                accessibilityLabel="Your question"
                maxLength={2000}
                className="max-h-[132px] flex-1 text-[17px] leading-[22px]"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send"
                accessibilityState={{ disabled: !canSend }}
                disabled={!canSend}
                onPress={() => void ask(draft)}
                className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80 ${canSend ? "" : "opacity-40"}`}
              >
                <SymbolView {...symbolProps("arrow.up")} size={20} tintColor={colors.primaryForeground} />
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}
