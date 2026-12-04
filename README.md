# kasa

Translate between English and Twi, Fante, Ewe, Ga, Dagbani, Waali and Arabic. There's a web page and a small JS file you can drop into your own app.

https://kasa.safeship.workers.dev

Kasa means "language" in Twi. I wanted Ghanaian languages in my own apps and most translation APIs either don't have them or get them badly wrong, so this puts the best free options behind one call.

## Usage

```js
import { Kasa } from "./kasa.js"; // sdk/kasa.js, no dependencies

const kasa = new Kasa();
const r = await kasa.translate("Welcome to class", { to: "tw" });

r.text    // the translation
r.quality // "verified", "good", "fair" or "experimental"
r.note    // why it's not fully trusted, if it isn't
```

Works in the browser, Node 18+, Deno, Bun and Workers.

Codes: `en`, `tw` Twi, `fat` Fante, `ee` Ewe, `gaa` Ga, `dag` Dagbani, `wlx` Waali, `ar` Arabic.

## Where the translations come from

1. A phrasebook in `src/phrases.ts`. If your text matches exactly, that's what you get.
2. [GhanaNLP Khaya](https://ghananlp.org), if you set a `KHAYA_KEY`. It's trained on Ghanaian data and is the best option for Twi, Fante, Ewe, Ga and Dagbani.
3. Cloudflare Workers AI otherwise. Free and needs no key, but rougher.

Waali is a guess for now. I couldn't find any open Waali translation model, only a speech recognition one ([KhayaAI/w2v-bert-wlx](https://huggingface.co/KhayaAI/w2v-bert-wlx)), so it'll stay marked experimental until the phrasebook grows.

## If you speak any of these

Please add phrases to `src/phrases.ts` and open a PR. Waali, Dagbani and Ga need it most. The starter entries came from public word lists and are marked `verified: false` until someone who speaks the language checks them.

## API

- `GET /v1/languages`
- `POST /v1/translate` with `{ "text": "...", "from": "en", "to": "tw" }`

Max 2000 characters a request, 30 requests a minute per IP. Results are cached for a week.

## Run it yourself

```
npm install
npx wrangler deploy
npx wrangler secret put KHAYA_KEY   # optional, free from GhanaNLP
```

## License

MIT
