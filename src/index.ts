import { LANGS, byCode } from "./langs";
import { translate } from "./engines";

export interface Env {
  ASSETS: Fetcher;
  AI: { run(model: string, input: unknown): Promise<any> };
  KHAYA_KEY?: string;
  LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

const cors = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type" };
const json = (b: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json; charset=utf-8", ...cors, ...extra } });

async function sha(s: string) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...d.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (req.method === "OPTIONS" && url.pathname.startsWith("/v1/")) return new Response(null, { headers: cors });

    if (url.pathname === "/v1/languages") return json({ languages: LANGS.map(({ khaya, ...l }) => l) }, 200, { "cache-control": "public, max-age=3600" });

    if (url.pathname === "/v1/translate" && req.method === "POST") {
      const ip = req.headers.get("cf-connecting-ip") ?? "local";
      if (env.LIMIT && !(await env.LIMIT.limit({ key: ip })).success) return json({ error: "slow_down" }, 429);
      const b = (await req.json().catch(() => ({}))) as { text?: string; from?: string; to?: string };
      const text = String(b.text ?? "").trim();
      if (!text || text.length > 2000) return json({ error: "text_required", message: "Send 1 to 2000 characters." }, 400);
      if (!byCode(b.from ?? "") || !byCode(b.to ?? "")) return json({ error: "unsupported_language", languages: LANGS.map((l) => l.code) }, 400);

      // Same input → same answer: cache for a week to save the free AI quota.
      const key = new Request(`https://kasa.cache/${b.from}/${b.to}/${await sha(text)}`);
      const cache = (caches as any).default as Cache;
      const hit = await cache.match(key);
      if (hit) return json({ ...(await hit.json() as object), cached: true });
      try {
        const r = await translate({ khayaKey: env.KHAYA_KEY, ai: env.AI }, text, b.from!, b.to!);
        const body = { from: b.from, to: b.to, ...r };
        ctx.waitUntil(cache.put(key, new Response(JSON.stringify(body), { headers: { "cache-control": "public, max-age=604800" } })));
        return json(body);
      } catch (e) {
        return json({ error: "translation_failed", message: "No engine could translate that right now. Try again." }, 502);
      }
    }
    return env.ASSETS.fetch(req);
  },
};
