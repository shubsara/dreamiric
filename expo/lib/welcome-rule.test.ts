import { expect, test } from "bun:test";

import { shouldWelcome } from "./welcome-rule";

const now = Date.parse("2026-12-20T04:00:00Z");

test("a brand-new signup is welcomed once", () => {
  expect(shouldWelcome({ createdAt: "2026-12-20T03:55:00Z", now, alreadyWelcomed: false })).toBe(true);
  expect(shouldWelcome({ createdAt: "2026-12-20T03:55:00Z", now, alreadyWelcomed: true })).toBe(false);
});

test("an existing account signing in on a new phone is not welcomed", () => {
  expect(shouldWelcome({ createdAt: "2026-11-01T10:00:00Z", now, alreadyWelcomed: false })).toBe(false);
  expect(shouldWelcome({ createdAt: "2026-12-19T03:59:00Z", now, alreadyWelcomed: false })).toBe(false);
});

test("a missing or unreadable creation date never shows the welcome", () => {
  expect(shouldWelcome({ createdAt: null, now, alreadyWelcomed: false })).toBe(false);
  expect(shouldWelcome({ createdAt: "not a date", now, alreadyWelcomed: false })).toBe(false);
});
