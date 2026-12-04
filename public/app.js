import { Kasa } from "/kasa.js";
const kasa = new Kasa({ endpoint: location.origin });
const $ = (s) => document.querySelector(s);
const from = $("#from"), to = $("#to"), src = $("#src"), dst = $("#dst"), go = $("#go"), badge = $("#badge"), note = $("#note"), copy = $("#copy");
const LABEL = { verified: "Checked by a speaker", good: "Ghanaian-trained", fair: "Good guess", experimental: "Experimental" };
const SAMPLES = ["Good morning", "Thank you", "Welcome to class", "Where is the library?", "Your exam starts at 9 o'clock."];

const langs = await kasa.languages();
for (const sel of [from, to]) sel.innerHTML = langs.map((l) => `<option value="${l.code}">${l.name}</option>`).join("");
from.value = "en"; to.value = "tw";
$("#chips").innerHTML = SAMPLES.map((s) => `<button class="chip" type="button">${s}</button>`).join("");
$("#chips").addEventListener("click", (e) => { if (e.target.matches(".chip")) { from.value = "en"; src.value = e.target.textContent; run(); } });

$("#swap").addEventListener("click", () => {
  [from.value, to.value] = [to.value, from.value];
  if (!dst.classList.contains("placeholder")) { src.value = dst.textContent; run(); }
});
go.addEventListener("click", run);
src.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run(); });
copy.addEventListener("click", async () => { await navigator.clipboard.writeText(dst.textContent); copy.textContent = "Copied"; setTimeout(() => (copy.textContent = "Copy"), 1200); });

async function run() {
  const text = src.value.trim();
  if (!text) return src.focus();
  if (from.value === to.value) to.value = from.value === "en" ? "tw" : "en";
  go.disabled = true; go.textContent = "Translating…";
  try {
    const r = await kasa.translate(text, { from: from.value, to: to.value });
    dst.textContent = r.text; dst.classList.remove("placeholder");
    badge.hidden = false; badge.className = `badge ${r.quality}`; badge.textContent = LABEL[r.quality] ?? r.quality;
    copy.hidden = false;
    note.hidden = !r.note; note.textContent = r.note ?? "";
  } catch (e) {
    dst.textContent = e.message; dst.classList.add("placeholder"); badge.hidden = true; copy.hidden = true; note.hidden = true;
  } finally { go.disabled = false; go.textContent = "Translate"; }
}
