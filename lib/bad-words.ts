// Whole words only, so "class" never gets blocked. Edit freely: plain lowercase letters.
// "s", "ng", "mo" and "ka" at the end are covered, so "gago" also blocks "gagong".
// Left out because they are also names, places or everyday words:
// "dick", "bugo" (Cagayan de Oro), "leche" (leche flan), "boto" (vote), "gaga" (Lady Gaga).
const BLOCKED = `
  fuck fucker fuckin fucking fucked motherfucker motherfucking fck fuk
  shit shitty bullshit bitch bitches asshole bastard dickhead pussy cunt slut whore
  nigger nigga faggot fag retard retarded porn kys
  putangina tangina puta gago tanga bobo tarantado ulol kupal pokpok punyeta inutil
  tite puki kantot pakyu pakshet bwisit
  yawa giatay giataya pisti piste bilat otin iyot kayata
`
  .trim()
  .split(/\s+/);
const BLOCKED_PHRASES = ["putang ina", "tang ina", "kill yourself"];

const LOOKALIKES: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
};

/** "Sh1t" becomes "shit". Numbers on their own ("room 7173") stay numbers. */
function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\p{M}\p{Cf}]/gu, "") // accents and invisible characters
    .toLowerCase()
    .replace(/[a-z0-9@$!]*[a-z][a-z0-9@$!]*/g, (word) =>
      word
        .replace(/!+$/, "")
        .replace(/[013457@$!]/g, (character) => LOOKALIKES[character]),
    );
}

// Stretched letters still match ("fuuuck"), and a double letter must stay double,
// so the country Niger is fine.
const stretched = (word: string) =>
  word.replace(/([a-z])(\1?)/g, (_, letter, twice) =>
    twice ? `${letter}{2,}` : `${letter}+`,
  );

const PATTERN = new RegExp(
  `(?<![a-z])(?!puking(?![a-z]))(?:${[...BLOCKED, ...BLOCKED_PHRASES]
    .map((word) => stretched(word).replace(" ", "[\\s-]+"))
    .join("|")})(?:s|ng|mo|ka)?(?![a-z])`,
);

export function hasBadWord(text: string): boolean {
  return PATTERN.test(normalize(text));
}
