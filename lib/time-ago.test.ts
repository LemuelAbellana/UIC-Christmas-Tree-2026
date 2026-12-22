import { expect, it } from "vitest";
import { timeAgo } from "./time-ago";

const now = new Date("2026-12-25T12:00:00Z");
const ago = (seconds: number) =>
  timeAgo(new Date(now.getTime() - seconds * 1000), now);

it("picks the biggest unit that fits", () => {
  expect(ago(-5)).toBe("just now");
  expect(ago(59)).toBe("just now");
  expect(ago(60)).toBe("1 minute ago");
  expect(ago(3 * 3600)).toBe("3 hours ago");
  expect(ago(8 * 86400)).toBe("1 week ago");
});
