import { describe, expect, it } from "vitest";
import { recordingMimeType } from "./recording-format";

describe("recording formats", () => {
  it("prefers supported WebM audio", () => {
    expect(recordingMimeType(() => true)).toBe("audio/webm;codecs=opus");
  });
  it("uses MP4 when WebM is unavailable", () => {
    expect(recordingMimeType((type) => type === "audio/mp4")).toBe("audio/mp4");
  });
  it("lets the browser choose when none of the preferred types is supported", () => {
    expect(recordingMimeType(() => false)).toBe("");
  });
});
