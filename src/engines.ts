import { byCode } from "./langs";
import { lookup } from "./phrases";

export type Result = { text: string; engine: "phrasebook" | "khaya" | "ai"; quality: "verified" | "good" | "fair" | "experimental"; note?: string };
export type Deps = {
  khayaKey?: string;
  ai?: { run(model: string, input: unknown): Promise<any> };
  fetch?: typeof fetch;
};

// Khaya accepts short inputs; long text goes in sentence-sized chunks.
export function chunk(text: string, max = 500): string[] {
  const parts = text.match(/[^.!?\n]+[.!?]*\s*|\n+/g) ?? [text];
  const out: string[] = []; let cur = "";
  for (const p of parts) {
    if ((cur + p).length > max && cur) { out.push(cur); cur = ""; }
    if (p.length > max) { for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max)); continue; }
    cur += p;
  }
  if (cur) out.push(cur);
  return out;
}

async function khaya(d: Deps, text: string, from: string, to: string): Promise<string> {
  const f = d.fetch ?? fetch;
  const pieces = [];
  for (const c of chunk(text)) {
    const r = await f("https://translation-api.ghananlp.org/v1/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Ocp-Apim-Subscription-Key": d.khayaKey! },
      body: JSON.stringify({ in: c, lang: `${from}-${to}` }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) throw new Error(`khaya ${r.status}`);
    const j = await r.json() as unknown;
    pieces.push(typeof j === "string" ? j : String((j as any)?.out ?? (j as any)?.translation ?? ""));
  }
  return pieces.join(" ").trim();
}

const MODELS = ["@cf/google/gemma-3-12b-it", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];

async function ai(d: Deps, text: string, from: string, to: string): Promise<string> {
  const F = byCode(from)!, T = byCode(to)!;
  const messages = [
    { role: "system", content: `You translate from ${F.name} to ${T.name} (${T.native}). Reply with the translation only: no notes, no quotes, no romanisation. Keep names, numbers and formatting. Use the correct special letters (ɛ, ɔ, ŋ, ʋ, ƒ, ɖ) where the language uses them. Write Arabic in Arabic script, Modern Standard Arabic.` },
    { role: "user", content: text },
  ];
  let last: unknown;
  for (const m of MODELS) {
    try {
      const r = await d.ai!.run(m, { messages, max_tokens: 800, temperature: 0.2 });
      const out = String(r?.response ?? "").trim();
      if (out) return out;
    } catch (e) { last = e; }
  }
  throw last ?? new Error("ai_empty");
}

/** Best available translation: checked phrase → Khaya (Ghanaian-trained) → general AI model. */
export async function translate(d: Deps, text: string, from: string, to: string): Promise<Result> {
  const F = byCode(from), T = byCode(to);
  if (!F || !T) throw new Error("unsupported_language");
  if (from === to) return { text, engine: "phrasebook", quality: "verified" };

  const p = lookup(text, from, to);
  if (p) return { text: p.text, engine: "phrasebook", quality: p.verified ? "verified" : "fair", note: p.verified ? undefined : "From a public word list; not yet checked by a native speaker." };

  // Khaya goes through English, so non-English pairs take two hops.
  if (d.khayaKey && F.khaya && T.khaya) {
    try {
      const out = from === "en" || to === "en"
        ? await khaya(d, text, F.khaya, T.khaya)
        : await khaya(d, await khaya(d, text, F.khaya, "en"), "en", T.khaya);
      if (out) return { text: out, engine: "khaya", quality: "good" };
    } catch { /* fall through to AI */ }
  }
  if (!d.ai) throw new Error("no_engine");
  const out = await ai(d, text, from, to);
  if (F.aiStrong && T.aiStrong) return { text: out, engine: "ai", quality: "good" };
  const q = [F.quality, T.quality].includes("experimental") ? "experimental" : "fair";
  return { text: out, engine: "ai", quality: q, note: q === "experimental" ? `${byCode(from === "en" ? to : from)!.name} has no open translation model yet. This is a best guess: check it with a native speaker.` : T.aiStrong && F.aiStrong ? undefined : "General AI translation. Add a free GhanaNLP key for better results." };
}
