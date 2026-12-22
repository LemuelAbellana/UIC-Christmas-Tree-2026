export const AUDIENCES = [
  { id: "mentor", label: "Mentor", emoji: "🎓", color: "var(--color-gold)" },
  { id: "friend", label: "Friend", emoji: "👥", color: "var(--color-coral)" },
  { id: "myself", label: "Myself", emoji: "💪", color: "var(--color-cloud)" },
  { id: "uic", label: "UIC", emoji: "🏫", color: "var(--color-green)" },
] as const;

export type Audience = (typeof AUDIENCES)[number]["id"];

export function isAudience(value: unknown): value is Audience {
  return AUDIENCES.some((a) => a.id === value);
}
