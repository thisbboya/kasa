# Kasa

**Speak Ghana.** Translate between English and Twi, Fante, Ewe, Ga, Dagbani and Waali. It comes as a free web app and a one-file JavaScript SDK.

Live: https://kasa.safeship.workers.dev

## Use it in your app
```js
import { Kasa } from "./kasa.js";   // sdk/kasa.js, no dependencies

const kasa = new Kasa();
const r = await kasa.translate("Welcome to class", { to: "tw" });
r.text      // the translation
r.quality   // "verified" | "good" | "fair" | "experimental"
r.note      // why, when it isn't fully trusted
```
It works in browsers, Node 18+, Deno, Bun and Cloudflare Workers.

Language codes: `en`, `tw` (Twi), `fat` (Fante), `ee` (Ewe), `gaa` (Ga), `dag` (Dagbani), `wlx` (Waali).

## How it translates
1. **Community phrasebook** (`src/phrases.ts`). An exact match always wins.
2. **[GhanaNLP Khaya](https://ghananlp.org)**, which is trained on Ghanaian data. It is used when a `KHAYA_KEY` secret is set, and covers Twi, Fante, Ewe, Ga and Dagbani.
3. **Cloudflare Workers AI** is the fallback. It is free, needs no key, and is rougher.

Every answer says how sure it is. **Waali is experimental.** There is no open Waali translation model yet. The only open Waali model we know of is a speech-recognition model ([KhayaAI/w2v-bert-wlx](https://huggingface.co/KhayaAI/w2v-bert-wlx)). Treat Waali output as a guess until native speakers grow the phrasebook.

## Help wanted: native speakers
Add checked phrases to `src/phrases.ts` with a pull request. Waali, Dagbani and Ga need the most help. The starter entries came from public word lists and are marked `verified: false` until a speaker checks them.

## API
- `GET /v1/languages`
- `POST /v1/translate` with body `{ "text": "...", "from": "en", "to": "tw" }`

Limits: up to 2000 characters per request and 30 requests a minute per IP. Results are cached for a week.

## Run your own (free)
```
npm install
npx wrangler deploy
npx wrangler secret put KHAYA_KEY   # optional, a free key from GhanaNLP
```

## License
MIT. Made in Ghana.
