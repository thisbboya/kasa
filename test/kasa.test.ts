import { describe, it, expect } from "vitest";
import { translate, chunk } from "../src/engines";
import { lookup } from "../src/phrases";

const fakeAI = (reply: string) => ({ calls: 0, async run(_m: string, i: any) { this.calls++; this.last = i; return { response: reply }; } } as any);

describe("phrasebook", () => {
  it("matches both ways, ignoring case and end punctuation", () => {
    expect(lookup("Thank you!", "en", "tw")?.text).toBe("medaase");
    expect(lookup("Medaase", "tw", "en")?.text).toBe("thank you");
  });
});

describe("chunk", () => {
  it("splits long text at sentence ends", () => {
    const parts = chunk("A b c. ".repeat(200), 100);
    expect(parts.every((p) => p.length <= 100)).toBe(true);
    expect(parts.join("")).toBe("A b c. ".repeat(200));
  });
});

describe("translate", () => {
  it("prefers the phrasebook", async () => {
    const ai = fakeAI("x");
    const r = await translate({ ai }, "Good morning", "en", "tw");
    expect(r).toMatchObject({ text: "maakye", engine: "phrasebook" });
    expect(ai.calls).toBe(0);
  });
  it("uses Khaya when a key is set, and goes through English for two Ghanaian languages", async () => {
    const seen: string[] = [];
    const f = async (_u: any, i: any) => { const b = JSON.parse(i.body); seen.push(b.lang); return Response.json(`[${b.lang}] ${b.in}`); };
    const r = await translate({ khayaKey: "k", fetch: f as any, ai: fakeAI("no") }, "Where is the school?", "tw", "ee");
    expect(r.engine).toBe("khaya");
    expect(seen).toEqual(["tw-en", "en-ee"]);
  });
  it("falls back to AI and marks Waali experimental", async () => {
    const ai = fakeAI("Waali text");
    const r = await translate({ ai }, "The exam is tomorrow", "en", "wlx");
    expect(r).toMatchObject({ engine: "ai", quality: "experimental" });
    expect(r.note).toMatch(/native speaker/);
    expect(ai.last.messages[0].content).toContain("Waali");
  });
  it("falls back to AI when Khaya fails", async () => {
    const f = async () => new Response("down", { status: 503 });
    const r = await translate({ khayaKey: "k", fetch: f as any, ai: fakeAI("Akwaaba") }, "Hello friends", "en", "tw");
    expect(r).toMatchObject({ engine: "ai", quality: "fair" });
  });
  it("rejects unknown languages", async () => {
    await expect(translate({ ai: fakeAI("") }, "hi", "en", "xx")).rejects.toThrow("unsupported_language");
  });
  it("treats English to Arabic as good quality", async () => {
    const r = await translate({ ai: fakeAI("مرحبا") }, "Hello there friend", "en", "ar");
    expect(r).toMatchObject({ text: "مرحبا", quality: "good" });
    expect(r.note).toBeUndefined();
  });
});
