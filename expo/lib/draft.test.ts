import { expect, test } from "bun:test";

import { formatDuration } from "./draft-format";

test("formats a recording length as minutes and seconds", () => {
  expect(formatDuration(0)).toBe("0:00");
  expect(formatDuration(65.9)).toBe("1:05");
  expect(formatDuration(-3)).toBe("0:00");
});
