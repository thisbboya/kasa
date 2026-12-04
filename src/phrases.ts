/**
 * Community phrasebook: checked, everyday phrases. Exact matches here win over any machine engine,
 * which matters most for Waali, where no open translation model exists yet.
 * Add phrases with a pull request: each entry should be checked by a native speaker.
 * Entries marked `verified: false` came from public word lists and still need a speaker's check.
 */
export type Phrase = { en: string; [lang: string]: string | boolean | undefined; verified?: boolean };

export const PHRASES: Phrase[] = [
  { en: "good morning", tw: "maakye", gaa: "ojekoo", ee: "ŋdi", wlx: "ni so", verified: false },
  { en: "good evening", tw: "maadwo", ee: "fiẽ", verified: false },
  { en: "thank you", tw: "medaase", gaa: "oyiwaladonn", ee: "akpe", fat: "medaase", wlx: "a ni fa", verified: false },
  { en: "welcome", tw: "akwaaba", ee: "woezɔ", gaa: "mɛɛba", verified: false },
  { en: "how are you?", tw: "wo ho te sɛn?", ee: "efɔa?", verified: false },
  { en: "yes", tw: "aane", ee: "ɛ̃", verified: false },
  { en: "no", tw: "daabi", ee: "ao", verified: false },
];

const norm = (s: string) => s.trim().toLowerCase().replace(/[.!]+$/, "");

/** Exact phrasebook lookup in either direction. */
export function lookup(text: string, from: string, to: string): { text: string; verified: boolean } | null {
  const q = norm(text);
  for (const p of PHRASES) {
    const src = typeof p[from] === "string" ? norm(p[from] as string) : null;
    const dst = p[to];
    if (src === q && typeof dst === "string") return { text: dst, verified: !!p.verified };
  }
  return null;
}
