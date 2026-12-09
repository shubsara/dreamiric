import { palette } from "./theme";

/** The app's main sections, shared by the phone tab bar and Quick view's so the two cannot drift. */
export const tabs = [
  { name: "index", title: "Tonight", sf: { default: "moon", selected: "moon.fill" }, md: "dark_mode", web: "dark_mode" },
  { name: "journal", title: "Journal", sf: { default: "book", selected: "book.fill" }, md: "menu_book", web: "menu_book" },
  { name: "account", title: "You", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
] as const;

export const accent = palette.dark.primary;
/** Android's selected-tab pill: the violet, dimmed onto the night background. */
export const accentTint = "#2a2452";
