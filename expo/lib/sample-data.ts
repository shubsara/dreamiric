import { Asset } from "expo-asset";
import { useSyncExternalStore } from "react";

import type { GetAccountOutput, GetDreamOutput, ListDreamMessagesOutput, ListDreamsOutput } from "./api.gen";

/**
 * Sample-data mode, for store screenshots: screens show the made-up account and dreams below instead of
 * reading the signed-in account. A link with `lovable-sample-data=1` turns it on and `=0` turns it off.
 * Held in memory only, so a restart turns it off. Nothing here is ever written to the journal.
 */
let on = false;
const listeners = new Set<() => void>();

export function setSampleData(next: boolean): void {
  if (on === next) return;
  on = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether the screens are showing made-up records right now. */
export function useSampleData(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => on,
    () => on,
  );
}

export const sampleUser = { id: "sample-user", email: "mira.solberg@example.com" };

export const sampleAccount: GetAccountOutput = {
  isPro: false,
  plan: null,
  proUntil: null,
  dreamCount: 4,
  freeLimit: 10,
  managedByApple: false,
};

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const painting = (module: number) => Asset.fromModule(module).uri;

function allDreams(): GetDreamOutput[] {
  return [
    {
      id: "sample-stairs",
      title: "The door in the meadow",
      dreamText:
        "I was walking barefoot through a meadow at night when I found a door standing on its own in the grass. It was already open. Behind it a staircase made of small lights wound up into the sky, and I knew someone was waiting at the top, though I couldn't say who. I climbed for a long time and never felt tired.",
      emotionalTheme: "Wonder",
      imageUrl: painting(require("../assets/welcome-meaning.jpg")),
      interpretation:
        "A door that stands open with no walls around it suggests a change you are free to make rather than one being forced on you. Climbing without tiring points to energy you already have for it. The figure waiting at the top may be a version of yourself you are growing toward.",
      symbols: [
        { name: "Open door", meaning: "An invitation you have already half accepted." },
        { name: "Staircase of lights", meaning: "Progress made one small, clear step at a time." },
        { name: "Meadow at night", meaning: "A calm, open part of yourself that feels safe to explore." },
      ],
      createdAt: daysAgo(0),
    },
    {
      id: "sample-sea",
      title: "A thin moon over still water",
      dreamText:
        "I was in a small boat with no oars. The sea was completely flat and a thin moon laid a path of light across it. I wasn't afraid. I just kept drifting along the path and listening to the water.",
      emotionalTheme: "Calm",
      imageUrl: painting(require("../assets/welcome-moon.jpg")),
      interpretation:
        "Drifting without oars and without fear suggests you are learning to trust where things are carrying you. The path of light gives the drifting a direction, even though you are not steering.",
      symbols: [
        { name: "Crescent moon", meaning: "A beginning that is still quiet and small." },
        { name: "Still sea", meaning: "Feelings that have settled after a restless stretch." },
      ],
      createdAt: daysAgo(2),
    },
    {
      id: "sample-window",
      title: "The window that showed morning",
      dreamText:
        "It was the middle of the night in my old bedroom, but the window showed a sunrise over a valley I had never seen. My notebook was open on the table and the page was already full of handwriting that was mine.",
      emotionalTheme: "Hope",
      imageUrl: painting(require("../assets/welcome-capture.jpg")),
      interpretation:
        "A sunrise seen from a dark room suggests you can already picture what comes after a hard season. The page written in your own hand hints that you know more about the way forward than you give yourself credit for.",
      symbols: [
        { name: "Sunrise", meaning: "Relief that is closer than it feels." },
        { name: "Notebook", meaning: "Thoughts that are ready to be put into words." },
      ],
      createdAt: daysAgo(5),
    },
    {
      id: "sample-train",
      title: "Late for a train that waited",
      dreamText:
        "I ran through a station with a suitcase that kept getting heavier. When I reached the platform the train was still there, doors open, and the conductor smiled as if I was exactly on time.",
      emotionalTheme: "Relief",
      imageUrl: null,
      interpretation:
        "The fear of being late next to a train that waits suggests the deadline is stricter in your head than in the world. The heavy suitcase may be something you could set down.",
      symbols: [
        { name: "Train", meaning: "A path that is already laid out for you." },
        { name: "Heavy suitcase", meaning: "Worries you are carrying further than you need to." },
      ],
      createdAt: daysAgo(9),
    },
  ];
}

export function sampleDreams(): ListDreamsOutput["dreams"] {
  return allDreams().map((dream) => ({
    id: dream.id,
    title: dream.title,
    excerpt: dream.dreamText,
    emotionalTheme: dream.emotionalTheme,
    imageUrl: dream.imageUrl,
    interpreted: dream.interpretation !== null,
    createdAt: dream.createdAt,
  }));
}

/** The made-up dream with this id; an unknown id fails like a dream that isn't there. */
export function sampleDream(id: string): GetDreamOutput {
  const dream = allDreams().find((candidate) => candidate.id === id);
  if (!dream) throw new Error("No such sample dream");
  return dream;
}

export function sampleMessages(id: string): ListDreamMessagesOutput["messages"] {
  if (id !== "sample-stairs") return [];
  return [
    { id: "sample-m1", role: "user", content: "What does the open door mean in this dream?", createdAt: daysAgo(0) },
    {
      id: "sample-m2",
      role: "assistant",
      content:
        "The door stands in an open meadow, with no wall to hold it. Nothing is shut in or out, so walking through is a choice, not an escape. It may reflect a change you already feel ready for.",
      createdAt: daysAgo(0),
    },
    { id: "sample-m3", role: "user", content: "And who was waiting at the top?", createdAt: daysAgo(0) },
    {
      id: "sample-m4",
      role: "assistant",
      content:
        "You never saw them, but you were sure they were there. Figures like that are often a part of yourself: the person you expect to be once the climb is done. How did it feel to know they were waiting?",
      createdAt: daysAgo(0),
    },
  ];
}
