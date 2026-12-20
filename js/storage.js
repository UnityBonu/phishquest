// storage.js — saves small things in the browser (localStorage)
// localStorage keeps small pieces of text even after the browser is closed.
// Nothing is sent to a server.
//
// Some browsers block localStorage (for example private mode or strict privacy
// settings). Then we simply play without saving instead of crashing the game.

const BEST_KEY = "phishquest-best-score";

// Reads a saved value (stored as JSON). Returns fallback if nothing is saved.
export function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch {
    return fallback;
  }
}

// Saves any value as JSON. Returns false if the browser blocked it.
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Returns the best score as a number, or null if the player never finished a game.
// key lets every level keep its own record (best-score-easy, ...).
export function getBestScore(key = BEST_KEY) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? null : Number(saved);
  } catch {
    return null;
  }
}

// Saves the score only if it beats the old best. Returns true for a new record.
export function saveBestScore(score, key = BEST_KEY) {
  const best = getBestScore(key);
  if (best === null || score > best) {
    try {
      localStorage.setItem(key, String(score));
    } catch {
      return false; // could not save, so it is not a saved record
    }
    return true;
  }
  return false;
}
