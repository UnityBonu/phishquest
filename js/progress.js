// progress.js — points, ranks, badges and the daily challenge
//
// The rules are plain functions (easy to test). The "stats" object is
// saved in the browser with storage.js. Nothing is sent anywhere.

import { load, save } from "./storage.js";

// ---------- Points ----------
export const LEVEL_POINTS = { easy: 10, medium: 20, hard: 30 };
export const STREAK_BONUS = 5; // extra points from the 3rd correct answer in a row

export function pointsFor(level, streak) {
  return LEVEL_POINTS[level] + (streak >= 3 ? STREAK_BONUS : 0);
}

// ---------- Ranks ----------
export const RANKS = [
  { id: "novice", min: 0 },
  { id: "scout", min: 200 },
  { id: "detective", min: 600 },
  { id: "guardian", min: 1200 },
];

// Returns the current rank, the next one, and how far along the player is (0–1)
export function rankFor(points) {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) if (points >= RANKS[i].min) index = i;
  const rank = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next ? (points - rank.min) / (next.min - rank.min) : 1;
  return { rank, next, progress };
}

// ---------- Daily challenge ----------
export const DAILY_SIZE = 3;

// "2026-12-20" in the player's own time zone
export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function previousDay(key) {
  const [y, m, d] = key.split("-").map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

// A random number generator that always gives the same numbers for the same
// seed. Same date → same seed → everyone gets the same 3 messages today.
function seededRandom(seedText) {
  let h = 2166136261; // FNV-1a hash of the text
  for (const ch of seedText) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return function next() {
    // mulberry32
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailyMessages(pool, key = dateKey()) {
  const random = seededRandom(`phishquest-${key}`);
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, DAILY_SIZE);
}

// Updates the daily streak after a finished challenge.
// Played yesterday → streak + 1. Missed a day → back to 1.
export function updateDaily(daily, key, score) {
  if (daily.lastDate === key) return { ...daily, firstToday: false };
  const streak = daily.lastDate === previousDay(key) ? daily.streak + 1 : 1;
  return {
    lastDate: key,
    lastScore: score,
    streak,
    bestStreak: Math.max(daily.bestStreak ?? 0, streak),
    days: (daily.days ?? 0) + 1,
    firstToday: true,
  };
}

// Streak shown on the menu: it is lost if the player skipped yesterday
export function liveStreak(daily, key = dateKey()) {
  if (!daily.lastDate) return 0;
  if (daily.lastDate === key || daily.lastDate === previousDay(key)) return daily.streak;
  return 0;
}

// ---------- Badges ----------
// test() receives the saved stats and returns true when the badge is earned
export const BADGES = [
  { id: "first", icon: "🎣", test: (s) => s.rounds >= 1 },
  { id: "perfect", icon: "🏆", test: (s) => s.perfectRounds >= 1 },
  { id: "streak5", icon: "🔥", test: (s) => s.bestStreak >= 5 },
  { id: "easy", icon: "🌱", test: (s) => (s.levelBest.easy ?? 0) >= 6 },
  { id: "medium", icon: "🦊", test: (s) => (s.levelBest.medium ?? 0) >= 6 },
  { id: "hard", icon: "🦅", test: (s) => (s.levelBest.hard ?? 0) >= 6 },
  { id: "daily1", icon: "📅", test: (s) => (s.daily.days ?? 0) >= 1 },
  { id: "daily3", icon: "⚡", test: (s) => (s.daily.bestStreak ?? 0) >= 3 },
  { id: "checker", icon: "🔍", test: (s) => s.checks >= 1 },
  { id: "polyglot", icon: "🌍", test: (s) => s.langsUsed >= 2 },
  { id: "points1000", icon: "⭐", test: (s) => s.points >= 1000 },
];

export function earnedBadges(stats) {
  return BADGES.filter((b) => b.test(stats)).map((b) => b.id);
}

// ---------- Saved stats ----------
const STATS_KEY = "phishquest-stats";

export function emptyStats() {
  return {
    points: 0,
    rounds: 0,
    perfectRounds: 0,
    bestStreak: 0,
    levelBest: {},
    checks: 0,
    daily: { lastDate: null, streak: 0, bestStreak: 0, days: 0 },
    badges: [],
  };
}

export function loadStats() {
  const stats = { ...emptyStats(), ...load(STATS_KEY, {}) };
  stats.langsUsed = load("phishquest-langs-used", []).length;
  return stats;
}

// Saves the stats and returns the badges that are new since last time
export function saveStats(stats) {
  const now = earnedBadges(stats);
  const fresh = now.filter((id) => !stats.badges.includes(id));
  stats.badges = now;
  const { langsUsed, ...rest } = stats;
  save(STATS_KEY, rest);
  return fresh;
}
