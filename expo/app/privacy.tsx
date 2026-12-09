import { Linking, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/components/ScreenHeader";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";

const sections = [
  {
    title: "What we collect",
    body: "Your email address and sign-in details, the dreams you write or record, and what Dreamiric creates from them: interpretations, paintings and your conversations about a dream. A dream you have not saved yet is kept only on this phone.",
  },
  {
    title: "How it is used",
    body: "To keep your journal, interpret your dreams and paint them. Your dream text is sent to AI services for that purpose only. We do not sell your data or use it for advertising.",
  },
  {
    title: "Microphone",
    body: "Dreamiric uses the microphone only while you record a dream, and only after you allow it.",
  },
  {
    title: "Who can see it",
    body: "Your journal is private to your account. Nobody else using Dreamiric can read your dreams.",
  },
  {
    title: "Deleting your data",
    body: "You can delete your account and every dream at any time from the You tab, under Delete account. Records of past payments are kept where the law requires them.",
  },
  {
    title: "Contact",
    body: "Questions about your privacy: boxeavy@gmail.com",
  },
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background">
      <ScreenHeader />
      <ScrollView contentContainerStyle={[readable, { paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 32 }]}>
        <Text
          accessibilityRole="header"
          className="pb-inset text-[30px] leading-[38px] text-foreground"
          style={{ fontFamily: "PlayfairDisplay_600SemiBold" }}
        >
          Privacy policy
        </Text>
        <View className="gap-group">
          {sections.map((section) => (
            <View key={section.title} className="gap-stack">
              <Text accessibilityRole="header" className="text-[20px] font-semibold leading-[26px] text-foreground">
                {section.title}
              </Text>
              <Text selectable className="text-[17px] leading-[26px] text-muted-foreground">
                {section.body}
              </Text>
            </View>
          ))}
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL("https://dreamiric.com/privacy")}
            className="min-h-[44px] justify-center active:opacity-60"
          >
            <Text className="text-[17px] leading-[22px] text-primary">Read the full policy on dreamiric.com</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
