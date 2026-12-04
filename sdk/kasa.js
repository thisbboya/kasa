/**
 * Kasa SDK: translate between English and Ghanaian languages.
 *
 *   import { Kasa } from "./kasa.js";
 *   const kasa = new Kasa();                       // uses the free public endpoint
 *   const r = await kasa.translate("Good morning", { to: "tw" });
 *   r.text     // "Maakye"
 *   r.quality  // "verified" | "good" | "fair" | "experimental"
 *
 * Languages: en, tw (Twi), fat (Fante), ee (Ewe), gaa (Ga), dag (Dagbani), wlx (Waali), ar (Arabic).
 * No dependencies. Works in browsers, Node 18+, Deno, Bun and Cloudflare Workers.
 */
export class Kasa {
  constructor({ endpoint = "https://kasa.safeship.workers.dev", fetch: f } = {}) {
    this.endpoint = endpoint.replace(/\/$/, "");
    this.f = f ?? globalThis.fetch.bind(globalThis);
  }

  async languages() {
    const r = await this.f(`${this.endpoint}/v1/languages`);
    return (await r.json()).languages;
  }

  async translate(text, { from = "en", to }) {
    if (!to) throw new Error("Kasa: pass { to: 'tw' } (or another language code)");
    const r = await this.f(`${this.endpoint}/v1/translate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, from, to }),
    });
    const j = await r.json();
    if (!r.ok) throw Object.assign(new Error(j.message || j.error || "Kasa request failed"), { code: j.error, status: r.status });
    return j;
  }
}
export default Kasa;
