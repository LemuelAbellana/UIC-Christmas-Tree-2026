import { hasBadWord } from "@/lib/bad-words";

export const NAME_MAX = 40;

/** False for text made only of spaces or invisible characters. */
function isVisible(text: string): boolean {
  const drawnBlank = /[\u115F\u1160\u3164\uFFA0\u2800]/g;
  return /[\p{L}\p{N}\p{P}\p{S}]/u.test(text.replace(drawnBlank, ""));
}

/** Counts the way PostgreSQL does, so an emoji is 1 and not 2. */
export function countChars(text: string): number {
  return [...text].length;
}

type Result =
  | { ok: true; body: string; name: string | null }
  | { ok: false; error: string };

/** Checks what a visitor typed. Every server action that saves text must use this. */
export function checkSubmission(
  form: FormData,
  limits: { min: number; max: number },
): Result {
  const read = (key: string) => {
    const value = form.get(key);
    return typeof value === "string"
      ? value
          .replace(/\0/g, "")
          .replace(/[\u202A-\u202E\u2066-\u2069]/g, "")
          .replace(/\r\n?/g, "\n")
          .replace(/\n{3,}/g, "\n\n")
          .trim()
      : "";
  };
  const body = read("body");
  const name = read("name").replace(/\s+/g, " ");
  const length = countChars(body);

  if (length < limits.min || !isVisible(body))
    return {
      ok: false,
      error:
        limits.min === 1
          ? "Write something first."
          : `Write at least ${limits.min} characters.`,
    };
  if (length > limits.max)
    return { ok: false, error: `Keep it to ${limits.max} characters.` };
  if (countChars(name) > NAME_MAX)
    return { ok: false, error: `Keep your name to ${NAME_MAX} characters.` };
  if (hasBadWord(body) || hasBadWord(name))
    return {
      ok: false,
      error: "Please keep it kind. Try rewording your message.",
    };
  return { ok: true, body, name: isVisible(name) ? name : null };
}
