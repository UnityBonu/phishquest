// i18n.js — the site in three languages: English, Russian and Kyrgyz
//
// How it works:
// - The HTML is written in English. Elements that need translating carry
//   data-i18n="key" (text), data-i18n-html="key" (text with <em>/<strong>)
//   or data-i18n-attr="aria-label:key; placeholder:key" (attributes).
// - On load we pick the language (saved choice, else the browser language)
//   and swap every marked text for the string from strings.js.
// - When the player switches language we swap the texts again and fire a
//   "langchange" event, so the game can redraw what is on screen.

import { STRINGS } from "./strings.js";
import { load, save } from "./storage.js";

export const LANGS = ["en", "ru", "ky"];
const LANG_KEY = "phishquest-lang";

function detectLang() {
  const saved = load(LANG_KEY, null);
  if (LANGS.includes(saved)) return saved;
  const browser = (typeof navigator !== "undefined" && navigator.language) || "en";
  const short = browser.slice(0, 2).toLowerCase();
  return LANGS.includes(short) ? short : "en";
}

let lang = typeof document === "undefined" ? "en" : detectLang();

export function getLang() {
  return lang;
}

// t("game.question", { n: 2, total: 8 }) → "Question 2 / 8"
// Missing in Russian or Kyrgyz? We fall back to English, never to a blank.
export function t(key, vars = {}) {
  const text = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
}

// Plural forms: "1 day", "2 days" / "1 день", "3 дня", "5 дней".
// Intl.PluralRules knows the rules of every language, we only give the words.
export function tp(key, n, vars = {}) {
  const form = new Intl.PluralRules(lang).select(n);
  const full = `${key}.${form}`;
  const exists = STRINGS[lang]?.[full] ?? STRINGS.en[full];
  return t(exists ? full : `${key}.other`, { n, ...vars });
}

// Messages in scenarios.js store text as { en, ru, ky }. loc() picks ours.
export function loc(value) {
  if (value && typeof value === "object") return value[lang] ?? value.en;
  return value;
}

// Swap all marked texts inside root for the current language
export function applyTranslations(root = document) {
  for (const el of root.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n);
  }
  // Only our own strings from strings.js go through innerHTML, never user text
  for (const el of root.querySelectorAll("[data-i18n-html]")) {
    el.innerHTML = t(el.dataset.i18nHtml);
  }
  for (const el of root.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [attr, key] = pair.split(":").map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    }
  }
  const page = document.body.dataset.page;
  if (page) document.title = t(`title.${page}`);
  document.documentElement.lang = lang;

  for (const btn of document.querySelectorAll("[data-lang]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  }
}

export function setLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  lang = next;
  save(LANG_KEY, next);
  // Remember every language the player has used (for the Polyglot badge)
  const used = new Set(load("phishquest-langs-used", []));
  used.add(next);
  save("phishquest-langs-used", [...used]);

  document.body.classList.add("is-switching-lang");
  applyTranslations();
  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  setTimeout(() => document.body.classList.remove("is-switching-lang"), 400);
}

// ---------- Start ----------
if (typeof document !== "undefined") {
  const used = new Set(load("phishquest-langs-used", []));
  used.add(lang);
  save("phishquest-langs-used", [...used]);

  applyTranslations();
  for (const btn of document.querySelectorAll("[data-lang]")) {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  }
}
