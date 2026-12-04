/** Languages Kasa knows. `khaya` is GhanaNLP's code where its engine supports the language. */
export type Lang = { code: string; name: string; native: string; region: string; khaya?: string; quality: "good" | "fair" | "experimental"; rtl?: boolean; aiStrong?: boolean };

export const LANGS: Lang[] = [
  { code: "en", name: "English", native: "English", region: "Official", khaya: "en", quality: "good", aiStrong: true },
  { code: "tw", name: "Twi (Asante)", native: "Twi", region: "Ashanti, Eastern, Bono", khaya: "tw", quality: "good" },
  { code: "fat", name: "Fante", native: "Mfantse", region: "Central", khaya: "fat", quality: "good" },
  { code: "ee", name: "Ewe", native: "Eʋegbe", region: "Volta", khaya: "ee", quality: "good" },
  { code: "gaa", name: "Ga", native: "Gã", region: "Greater Accra", khaya: "gaa", quality: "good" },
  { code: "dag", name: "Dagbani", native: "Dagbanli", region: "Northern", khaya: "dag", quality: "fair" },
  { code: "ar", name: "Arabic", native: "العربية", region: "Zongo communities, Islamic schools", quality: "good", rtl: true, aiStrong: true },
  { code: "wlx", name: "Waali", native: "Waale", region: "Upper West (Wa)", quality: "experimental" },
];

export const byCode = (c: string) => LANGS.find((l) => l.code === c);
