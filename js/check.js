// check.js — the "Check a suspicious message" page
//
// The rules live in analyzer.js. This file only reads the text box,
// calls analyzeMessage() and draws the result. Nothing is sent anywhere:
// there is no fetch() in this file, and the text is never saved.

import { analyzeMessage } from "./analyzer.js";
import { t, tp } from "./i18n.js";
import { replay, reducedMotion } from "./fx.js";
import { loadStats, saveStats, BADGES } from "./progress.js";

const form = document.querySelector("#check-form");
const input = document.querySelector("#check-input");
const errorEl = document.querySelector("#check-error");
const clearBtn = document.querySelector("#check-clear");
const resultEl = document.querySelector("#check-result");
const scanWrap = document.querySelector("#scan-wrap");
const toastEl = document.querySelector("#toast");

let lastText = null; // the text of the last check, to redraw after a language switch
let lastExample = null; // which example is in the box, so it can follow the language

// Turns a risk score into 0–100 for the gauge
function gaugeValue(score) {
  return Math.min(100, Math.round((score / 12) * 100));
}

function render(text, animate) {
  const analysis = analyzeMessage(text);
  const { verdict, score, highlights } = analysis;

  // One explanation per kind of red flag, in the order they appear
  const kinds = [];
  for (const f of analysis.flags.slice().sort((a, b) => a.start - b.start)) {
    if (!kinds.includes(f.type)) kinds.push(f.type);
  }

  resultEl.hidden = false;
  resultEl.dataset.verdict = verdict;

  // --- Verdict and gauge ---
  const value = gaugeValue(score);
  document.querySelector("#gauge-fill").style.setProperty("--value", value);
  document.querySelector("#gauge-needle").style.setProperty("--angle", `${-90 + value * 1.8}deg`);
  document.querySelector("#verdict-title").textContent = t(`check.verdict.${verdict}`);
  document.querySelector("#verdict-count").textContent = kinds.length
    ? `${t("check.risk")}: ${value}% · ${tp("check.flags", kinds.length)}`
    : `${t("check.risk")}: ${value}%`;
  document.querySelector("#verdict-advice").textContent = t(`check.advice.${verdict}`);

  // --- The message with numbered highlights (built with DOM methods, never innerHTML) ---
  const markedWrap = document.querySelector("#marked-wrap");
  const markedText = document.querySelector("#marked-text");
  markedWrap.hidden = highlights.length === 0;
  markedText.textContent = "";
  let position = 0;
  for (const h of highlights) {
    markedText.append(text.slice(position, h.start));
    const mark = document.createElement("mark");
    mark.textContent = text.slice(h.start, h.end);
    mark.dataset.flag = kinds.indexOf(h.type) + 1;
    mark.style.setProperty("--delay", `${0.2 + kinds.indexOf(h.type) * 0.15}s`);
    if (animate) mark.classList.add("anim-mark");
    markedText.append(mark);
    position = h.end;
  }
  markedText.append(text.slice(position));

  // --- One card per kind of red flag ---
  const list = document.querySelector("#flag-cards");
  list.innerHTML = "";
  kinds.forEach((type, i) => {
    const li = document.createElement("li");
    li.className = "flag-card";
    li.style.setProperty("--i", i);
    const title = document.createElement("strong");
    title.textContent = t(`flag.${type}`);
    const why = document.createElement("span");
    why.textContent = t(`flag.${type}.why`);
    li.append(title, why);
    list.append(li);
  });

  if (animate) {
    replay(resultEl, "anim-result");
    replay(scanWrap, "is-scanning");
  }
}

// Small message at the bottom of the screen, e.g. for a new badge
function toast(text) {
  toastEl.textContent = text;
  replay(toastEl, "is-shown");
  setTimeout(() => toastEl.classList.remove("is-shown"), 3500);
}

function check() {
  const text = input.value.trim();
  if (!text) {
    errorEl.textContent = t("check.empty");
    input.focus();
    return;
  }
  errorEl.textContent = "";
  if (lastExample && text !== t(`check.ex${lastExample}.text`)) lastExample = null;
  lastText = text;
  render(text, true);
  resultEl.focus({ preventScroll: true });
  resultEl.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });

  // Count the check for the "Investigator" badge (only a number, never the text)
  const stats = loadStats();
  stats.checks += 1;
  for (const id of saveStats(stats)) {
    const badge = BADGES.find((b) => b.id === id);
    toast(`${badge.icon} ${t(`badge.${id}`)}!`);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  check();
});

clearBtn.addEventListener("click", () => {
  input.value = "";
  lastText = null;
  lastExample = null;
  resultEl.hidden = true;
  errorEl.textContent = "";
  input.focus();
});

// Example buttons fill the box with a sample message in the current language
for (const chip of document.querySelectorAll("[data-example]")) {
  chip.addEventListener("click", () => {
    lastExample = chip.dataset.example;
    input.value = t(`check.ex${lastExample}.text`);
    check();
  });
}

document.addEventListener("langchange", () => {
  errorEl.textContent = "";
  // An untouched example switches to the new language too; the player's own text stays as it is
  if (lastExample && input.value.trim() === lastText) {
    input.value = t(`check.ex${lastExample}.text`);
    lastText = input.value.trim();
  }
  if (lastText) render(lastText, false);
});
