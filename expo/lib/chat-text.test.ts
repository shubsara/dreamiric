import { describe, expect, test } from "bun:test";

import { plainReply, starterQuestions } from "./chat-text";

describe("plainReply", () => {
  test("removes bold, italics and headings but keeps the words", () => {
    expect(plainReply("## The Sea\n\nThe **water** is *deep* here.")).toBe("The Sea\n\nThe water is deep here.");
  });

  test("turns list marks into bullets and trims extra blank lines", () => {
    expect(plainReply("Consider:\n\n\n\n* the door\n- the key\n")).toBe("Consider:\n\n• the door\n• the key");
  });

  test("leaves ordinary text and lone asterisks alone", () => {
    expect(plainReply("2 * 3 is six, isn't it?")).toBe("2 * 3 is six, isn't it?");
  });
});

describe("starterQuestions", () => {
  test("asks about up to three symbols, then a general question", () => {
    const questions = starterQuestions([{ name: "Ocean" }, { name: "Key" }, { name: "Door" }, { name: "Owl" }]);
    expect(questions).toEqual([
      "What does “Ocean” mean in this dream?",
      "What does “Key” mean in this dream?",
      "What does “Door” mean in this dream?",
      "Why did this dream feel the way it did?",
    ]);
  });

  test("skips empty and repeated symbols, and still offers a question without any", () => {
    expect(starterQuestions([{ name: " " }, { name: "Key" }, { name: "Key" }])).toHaveLength(2);
    expect(starterQuestions([])).toEqual(["Why did this dream feel the way it did?"]);
  });
});
