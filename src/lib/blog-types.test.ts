import { describe, expect, it } from "vitest";
import { blogFaqs } from "./blog-types";

describe("blogFaqs", () => {
  it("reads each question with its answer and drops Markdown links", () => {
    const body = [
      "Intro.",
      "## Frequently asked questions",
      "### Do recurring dreams stop?",
      "Yes. See [this guide](/blog/recurring-dreams-meaning).",
      "### Is it a warning?",
      "No.",
    ].join("\n");
    expect(blogFaqs(body)).toEqual([
      { question: "Do recurring dreams stop?", answer: "Yes. See this guide." },
      { question: "Is it a warning?", answer: "No." },
    ]);
  });

  it("returns nothing for an article without that heading", () => {
    expect(blogFaqs("## Something else\n### A question?\nAn answer.")).toEqual(
      [],
    );
  });
});
