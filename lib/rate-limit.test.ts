import { expect, it, vi } from "vitest";
import { countSave, LIMITS } from "./rate-limit";

vi.mock("server-only", () => ({})); // it throws outside Next.js

it("limits each address and kind by itself, and starts over after a minute", () => {
  const start = 1_000_000;
  for (let i = 0; i < LIMITS.post; i++)
    expect(countSave("post", "campus", start)).toBe(true);
  expect(countSave("post", "campus", start + 59_999)).toBe(false);
  expect(countSave("vote", "campus", start + 59_999)).toBe(true);
  expect(countSave("post", "home", start + 59_999)).toBe(true);
  expect(countSave("post", "campus", start + 60_000)).toBe(true);
});
