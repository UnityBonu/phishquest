// quiz.js — the "Phish or Legit?" game
//
// Three screens on one page:
//   menu    → daily challenge, three levels, points, rank and badges
//   game    → one message at a time; the player answers Phish or Legit
//   results → score, points, new badges and a review of mistakes
//
// Everything the game shows comes from the "state" variables below, so when
// the player switches language we can simply draw the screen again.

import { scenarios } from "./scenarios.js";
import { t, tp, loc } from "./i18n.js";
import {
  pointsFor, STREAK_BONUS, rankFor, BADGES, earnedBadges,
  dailyMessages, dateKey, updateDaily, liveStreak, loadStats, saveStats, DAILY_SIZE,
} from "./progress.js";
import { countUp, replay, floatText, confetti, reducedMotion } from "./fx.js";

// ---------- Game state ----------
let mode = null; // "easy" | "medium" | "hard" | "daily"
let practice = false; // true when replaying today's daily challenge (no points)
let messages = []; // the shuffled list for this game
let current = 0; // index of the message on screen (0 = first)
let score = 0; // correct answers
let points = 0; // points earned this round
let streak = 0; // correct answers in a row right now
let bestStreak = 0; // longest streak in this game
let mistakes = []; // messages the player got wrong
let answered = null; // null, or { saysPhish, correct, gained } after an answer
let result = null; // what the results screen shows

// ---------- Elements ----------
const $ = (sel) => document.querySelector(sel);
const menuEl = $("#menu");
const gameEl = $("#game");
const resultsEl = $("#results");
const counterEl = $("#question-counter");
const scoreEl = $("#score");
const levelTagEl = $("#level-tag");
const progressEl = $("#progress-bar");
const channelEl = $("#message-channel");
const senderEl = $("#message-sender");
const avatarEl = $("#message-avatar");
const textEl = $("#message-text");
const stampEl = $("#verdict-stamp");
const phishBtn = $("#btn-phish");
const legitBtn = $("#btn-legit");
const feedbackEl = $("#feedback");
const nextBtn = $("#btn-next");
const cardEl = $("#message-card");

// Returns a new array in random order (Fisher–Yates shuffle)
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function show(screen) {
  menuEl.hidden = screen !== "menu";
  gameEl.hidden = screen !== "game";
  resultsEl.hidden = screen !== "results";
}

function visibleScreen() {
  if (!gameEl.hidden) return "game";
  if (!resultsEl.hidden) return "results";
  return "menu";
}

// =====================================================================
// MENU
// =====================================================================

// "5:04:12" until midnight, when the next daily challenge opens
function timeToMidnight() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const s = Math.floor((midnight - now) / 1000);
  const hh = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

let countdownTimer = null;

// "🔥 3 days in a row" with a flickering flame
export function setStreakChip(el, streak) {
  el.textContent = "";
  el.classList.toggle("is-hot", streak > 0);
  const flame = document.createElement("span");
  flame.className = "flame";
  flame.setAttribute("aria-hidden", "true");
  flame.textContent = streak ? "🔥" : "✨";
  el.append(flame, " ", streak ? tp("menu.streak", streak) : t("menu.streak.none"));
}

function renderMenu(animate = false) {
  const stats = loadStats();
  const today = dateKey();

  // --- Daily challenge card ---
  const streakNow = liveStreak(stats.daily, today);
  const streakEl = $("#daily-streak");
  setStreakChip(streakEl, streakNow);

  const doneToday = stats.daily.lastDate === today;
  const statusEl = $("#daily-status");
  statusEl.hidden = !doneToday;
  $("#btn-daily").textContent = doneToday ? t("menu.daily.replay") : t("menu.daily.btn");
  $("#btn-daily").classList.toggle("btn-secondary", doneToday);
  $("#btn-daily").classList.toggle("btn-primary", !doneToday);

  clearInterval(countdownTimer);
  if (doneToday) {
    const tick = () => {
      statusEl.textContent = `✓ ${t("menu.daily.done", { score: stats.daily.lastScore, total: DAILY_SIZE })} · ${t("menu.daily.next", { time: timeToMidnight() })}`;
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  // --- Level cards ---
  for (const btn of document.querySelectorAll(".level-card")) {
    const level = btn.dataset.level;
    const best = stats.levelBest[level];
    const dots = { easy: 1, medium: 2, hard: 3 }[level];
    btn.innerHTML = "";
    const parts = [
      ["level-dots", "●".repeat(dots) + "○".repeat(3 - dots), true],
      ["level-name", t(`level.${level}`)],
      ["level-text", t(`level.${level}.text`)],
      ["level-meta", t("menu.level.meta", { pts: pointsFor(level, 0) })],
      ["level-best", best === undefined ? t("menu.level.new") : t("menu.level.best", { score: best, total: 8 })],
    ];
    for (const [cls, text, hidden] of parts) {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = text;
      if (hidden) span.setAttribute("aria-hidden", "true");
      btn.append(span);
    }
  }

  // --- Points, rank and progress to the next rank ---
  const { rank, next, progress } = rankFor(stats.points);
  const pointsEl = $("#stat-points");
  if (animate) countUp(pointsEl, stats.points);
  else pointsEl.textContent = stats.points;
  $("#stat-rank").textContent = t(`rank.${rank.id}`);
  $("#rank-fill").style.setProperty("--fill", `${Math.round(progress * 100)}%`);
  $("#rank-next").textContent = next
    ? t("stats.next", { n: next.min - stats.points, rank: t(`rank.${next.id}`) })
    : t("stats.max");

  // --- Badge cabinet: earned badges in color, locked ones greyed out ---
  const earned = earnedBadges(stats);
  $("#badge-count").textContent = t("badges.count", { got: earned.length, all: BADGES.length });
  const grid = $("#badge-grid");
  grid.innerHTML = "";
  BADGES.forEach((badge, i) => {
    const has = earned.includes(badge.id);
    const li = document.createElement("li");
    li.className = `badge-tile ${has ? "is-earned" : "is-locked"}`;
    li.style.setProperty("--i", i);
    const icon = document.createElement("span");
    icon.className = "badge-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = has ? badge.icon : "🔒";
    const name = document.createElement("strong");
    name.textContent = t(`badge.${badge.id}`);
    const desc = document.createElement("span");
    desc.className = "badge-desc";
    desc.textContent = t(`badge.${badge.id}.text`);
    li.append(icon, name, desc);
    if (!has) {
      // The lock icon is only for the eyes; screen readers hear "Locked"
      const locked = document.createElement("span");
      locked.className = "visually-hidden";
      locked.textContent = `(${t("badges.locked")})`;
      li.append(locked);
    }
    grid.append(li);
  });
}

function openMenu() {
  history.replaceState(null, "", "play.html");
  show("menu");
  renderMenu(true);
  $("#btn-daily").focus();
}

// =====================================================================
// GAME
// =====================================================================

function startGame(newMode, moveFocus = true) {
  mode = newMode;
  const stats = loadStats();
  practice = mode === "daily" && stats.daily.lastDate === dateKey();
  messages = mode === "daily" ? dailyMessages(scenarios) : shuffle(scenarios.filter((s) => s.level === mode));
  current = 0;
  score = 0;
  points = 0;
  streak = 0;
  bestStreak = 0;
  mistakes = [];
  answered = null;
  result = null;

  clearInterval(countdownTimer);
  history.replaceState(null, "", mode === "daily" ? "play.html?mode=daily" : `play.html?level=${mode}`);
  show("game");
  renderGame(moveFocus, true);
}

// First letter of the sender for the round avatar, or an emoji for numbers
function avatarFor(sender) {
  const first = [...sender.trim()][0] ?? "?";
  return /[\d+]/.test(first) ? "#" : first.toUpperCase();
}

// Draws the current message. If it was already answered (e.g. after a
// language switch), it also draws the highlights and the feedback.
function renderGame(moveFocus = false, animate = false) {
  const message = messages[current];
  const sender = loc(message.sender);

  levelTagEl.textContent = t(`level.${mode}`);
  levelTagEl.className = `level-tag tag-${mode}`;
  channelEl.textContent = t(`channel.${message.channel}`);
  senderEl.textContent = sender;
  avatarEl.textContent = avatarFor(sender);
  avatarEl.dataset.channel = message.channel;
  textEl.textContent = loc(message.text);

  counterEl.textContent = t("game.question", { n: current + 1, total: messages.length });
  scoreEl.textContent = t("game.points", { n: points });
  progressEl.style.width = `${(current / messages.length) * 100}%`;

  feedbackEl.innerHTML = "";
  feedbackEl.className = "feedback";
  cardEl.classList.remove("is-right", "is-wrong");
  stampEl.hidden = true;
  phishBtn.classList.remove("is-chosen");
  legitBtn.classList.remove("is-chosen");

  if (animate) replay(cardEl, "anim-incoming");

  if (answered) {
    drawAnswer(false);
  } else {
    phishBtn.disabled = false;
    legitBtn.disabled = false;
    nextBtn.hidden = true;
    // Move focus to the new message, so screen readers read it out loud
    // and keyboard players can press Tab once to reach the answer buttons.
    if (moveFocus) cardEl.focus();
  }
}

// ---------- Highlight the red flags inside the message text ----------
// We build the text piece by piece with DOM methods (not innerHTML),
// so a message can never inject HTML into our page.
function highlightRedFlags(message, animate) {
  const text = loc(message.text);
  textEl.textContent = "";

  const found = message.redFlags
    .map((flag, i) => ({ number: i + 1, part: loc(flag.part), at: text.indexOf(loc(flag.part)) }))
    .filter((flag) => flag.at !== -1)
    .sort((a, b) => a.at - b.at);

  let position = 0;
  for (const flag of found) {
    textEl.append(text.slice(position, flag.at));
    const mark = document.createElement("mark");
    mark.textContent = flag.part;
    mark.dataset.flag = flag.number;
    // Each highlight is drawn a little after the one before it
    mark.style.setProperty("--delay", `${0.15 + flag.number * 0.25}s`);
    if (animate) mark.classList.add("anim-mark");
    textEl.append(mark);
    position = flag.at + flag.part.length;
  }
  textEl.append(text.slice(position));
}

// ---------- Check the player's answer ----------
function answer(saysPhish) {
  if (answered) return;
  const message = messages[current];
  const correct = saysPhish === message.isPhish;
  let gained = 0;

  if (correct) {
    score++;
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    gained = pointsFor(message.level, streak);
    points += gained;
  } else {
    streak = 0;
    mistakes.push(message);
  }
  answered = { saysPhish, correct, gained };
  drawAnswer(true);
}

// Draws the result of the answer: stamp, highlights, explanation
function drawAnswer(animate) {
  const message = messages[current];
  const { saysPhish, correct, gained } = answered;

  phishBtn.disabled = true;
  legitBtn.disabled = true;
  (saysPhish ? phishBtn : legitBtn).classList.add("is-chosen");
  scoreEl.textContent = t("game.points", { n: points });

  // The stamp on the card: PHISH in pink or SAFE in green
  stampEl.hidden = false;
  stampEl.textContent = t(message.isPhish ? "stamp.phish" : "stamp.legit");
  stampEl.className = `verdict-stamp ${message.isPhish ? "is-phish" : "is-legit"}`;
  cardEl.classList.add(correct ? "is-right" : "is-wrong");
  if (animate) {
    replay(stampEl, "anim-stamp");
    replay(cardEl, correct ? "anim-pop" : "anim-shake");
    if (gained) {
      replay(scoreEl, "anim-bump");
      floatText(scoreEl, `+${gained}`, "is-points");
    }
  }

  // Headline: right or wrong, and what the message really was
  feedbackEl.innerHTML = "";
  const headline = document.createElement("p");
  headline.className = "feedback-title";
  headline.textContent = t(`fb.${correct ? "correct" : "wrong"}.${message.isPhish ? "phish" : "legit"}`);
  feedbackEl.append(headline);
  feedbackEl.className = `feedback ${correct ? "is-correct" : "is-wrong"}`;
  if (animate) replay(feedbackEl, "anim-rise");

  if (message.isPhish) {
    highlightRedFlags(message, animate);
    const list = document.createElement("ol");
    list.className = "flag-list";
    message.redFlags.forEach((flag, i) => {
      const item = document.createElement("li");
      item.style.setProperty("--i", i);
      const strong = document.createElement("strong");
      strong.textContent = `"${loc(flag.part)}"`;
      item.append(strong, ` — ${loc(flag.why)}`);
      list.append(item);
    });
    feedbackEl.append(list);
  } else {
    const why = document.createElement("p");
    why.textContent = loc(message.whySafe);
    feedbackEl.append(why);
  }

  if (correct && streak >= 3) {
    const fire = document.createElement("p");
    fire.className = "streak";
    fire.textContent = t("fb.streak", { n: streak, bonus: STREAK_BONUS });
    feedbackEl.append(fire);
  }

  // Show the "Next" button and move the keyboard focus to it
  nextBtn.textContent = current === messages.length - 1 ? t("game.finish") : t("game.next");
  nextBtn.hidden = false;
  if (animate) nextBtn.focus();
}

function next() {
  current++;
  answered = null;
  if (current < messages.length) {
    renderGame(true, true);
  } else {
    finish();
  }
}

// =====================================================================
// RESULTS
// =====================================================================

function finish() {
  const total = messages.length;
  const stats = loadStats();
  const today = dateKey();
  let isRecord = false;
  let dailyStreak = null;

  if (!practice) {
    stats.points += points;
    stats.rounds += 1;
    if (score === total) stats.perfectRounds += 1;
    stats.bestStreak = Math.max(stats.bestStreak, bestStreak);
    if (mode === "daily") {
      stats.daily = updateDaily(stats.daily, today, score);
      dailyStreak = stats.daily.streak;
    } else {
      const old = stats.levelBest[mode];
      isRecord = old === undefined || score > old;
      if (isRecord) stats.levelBest = { ...stats.levelBest, [mode]: score };
    }
  }
  const before = rankFor(stats.points - (practice ? 0 : points)).rank.id;
  const freshBadges = saveStats(stats);

  result = {
    score, total, points, practice, isRecord, dailyStreak, freshBadges,
    best: stats.levelBest[mode],
    mistakes: [...mistakes],
    rankUp: rankFor(stats.points).rank.id !== before ? rankFor(stats.points).rank.id : null,
  };
  show("results");
  progressEl.style.width = "100%";
  renderResults(true);
}

function renderResults(animate = false) {
  const r = result;
  const scoreHeading = $("#result-score");
  scoreHeading.textContent = t("res.score", { score: r.score, total: r.total });

  let key = "res.low";
  if (r.score === r.total) key = "res.perfect";
  else if (r.score >= r.total * 0.7) key = "res.great";
  else if (r.score >= r.total * 0.4) key = "res.ok";
  $("#result-message").textContent = t(key);

  // Points: count up from 0 for a bit of drama
  const pointsEl = $("#result-points");
  if (r.practice) {
    pointsEl.textContent = t("res.pointsPractice");
    pointsEl.classList.add("is-practice");
  } else {
    pointsEl.classList.remove("is-practice");
    const format = (n) => t("res.points", { n });
    if (animate) countUp(pointsEl, r.points, { format, duration: 1000 });
    else pointsEl.textContent = format(r.points);
  }

  const dailyEl = $("#result-daily");
  dailyEl.hidden = r.dailyStreak === null;
  if (r.dailyStreak !== null) dailyEl.textContent = tp("res.dailyDone", r.dailyStreak);

  // New badges, each one pops in after the other
  const fresh = [...r.freshBadges];
  if (r.rankUp) fresh.unshift(`rank:${r.rankUp}`);
  const newWrap = $("#new-badges");
  const list = $("#new-badge-list");
  list.innerHTML = "";
  newWrap.hidden = fresh.length === 0;
  fresh.forEach((id, i) => {
    const li = document.createElement("li");
    li.className = "badge badge-new";
    li.style.setProperty("--i", i);
    if (id.startsWith("rank:")) {
      li.textContent = `🎖️ ${t("stats.rank")}: ${t(`rank.${id.slice(5)}`)}`;
    } else {
      const badge = BADGES.find((b) => b.id === id);
      li.textContent = `${badge.icon} ${t(`badge.${id}`)}`;
    }
    list.append(li);
  });

  // Review: the messages the player got wrong, with the main lesson
  const reviewList = $("#review-list");
  reviewList.innerHTML = "";
  for (const missed of r.mistakes) {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${t(missed.isPhish ? "res.reviewPhish" : "res.reviewLegit")} · ${loc(missed.sender)}: `;
    const lesson = missed.isPhish ? loc(missed.redFlags[0].why) : loc(missed.whySafe);
    li.append(strong, lesson);
    reviewList.append(li);
  }
  $("#result-review").hidden = r.mistakes.length === 0;

  const bestEl = $("#result-best");
  if (mode === "daily" || r.practice) bestEl.textContent = "";
  else bestEl.textContent = r.isRecord ? t("res.record") : t("res.best", { score: r.best, total: r.total });

  if (animate) {
    replay(resultsEl, "anim-results");
    if (r.score >= r.total * 0.7) setTimeout(() => confetti({ pieces: r.score === r.total ? 180 : 100 }), 250);
    scoreHeading.focus();
  }
}

// =====================================================================
// START
// =====================================================================

phishBtn.addEventListener("click", () => answer(true));
legitBtn.addEventListener("click", () => answer(false));
nextBtn.addEventListener("click", next);
$("#btn-again").addEventListener("click", () => startGame(mode));
$("#btn-levels").addEventListener("click", openMenu);
$("#btn-quit").addEventListener("click", openMenu);
$("#btn-daily").addEventListener("click", () => startGame("daily"));
for (const btn of document.querySelectorAll(".level-card")) {
  btn.addEventListener("click", () => startGame(btn.dataset.level));
}

// Redraw the visible screen in the new language
document.addEventListener("langchange", () => {
  const screen = visibleScreen();
  if (screen === "menu") renderMenu();
  else if (screen === "game") renderGame();
  else renderResults();
});

// play.html?mode=daily or play.html?level=hard start a game at once
const params = new URLSearchParams(location.search);
const startLevel = params.get("level");
if (params.get("mode") === "daily") startGame("daily", false);
else if (["easy", "medium", "hard"].includes(startLevel)) startGame(startLevel, false);
else {
  show("menu");
  renderMenu(!reducedMotion());
}
