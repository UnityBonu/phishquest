// app.js — runs on every page: language, scroll animations, home page extras

import { tp } from "./i18n.js";
import { setupReveal } from "./fx.js";
import { load } from "./storage.js";
import { liveStreak } from "./progress.js";

setupReveal();

// ---------- Home page: today's date on the calendar + the daily streak ----------
const dayEl = document.querySelector("#home-day");
const streakEl = document.querySelector("#home-streak");

function renderHome() {
  if (dayEl) dayEl.textContent = new Date().getDate();
  if (streakEl) {
    const stats = load("phishquest-stats", {});
    const streak = liveStreak(stats.daily ?? {});
    streakEl.hidden = streak === 0;
    streakEl.textContent = "";
    streakEl.classList.add("is-hot");
    const flame = document.createElement("span");
    flame.className = "flame";
    flame.setAttribute("aria-hidden", "true");
    flame.textContent = "🔥";
    streakEl.append(flame, " ", tp("menu.streak", streak));
  }
}

renderHome();
document.addEventListener("langchange", renderHome);
