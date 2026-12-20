// storage.js — saves the best score in the browser (localStorage)
// localStorage keeps small pieces of text even after the browser is closed.
// Nothing is sent to a server.

const BEST_KEY = "phishquest-best-score";

// Returns the best score as a number, or null if the player never finished a game
// Some browsers block localStorage (for example private mode or strict privacy
// settings). Then we simply play without saving instead of crashing the game.
export function getBestScore() {
  try {
    const saved = localStorage.getItem(BEST_KEY);
    return saved === null ? null : Number(saved);
  } catch {
    return null;
  }
}

// Saves the score only if it beats the old best. Returns true for a new record.
export function saveBestScore(score) {
  const best = getBestScore();
  if (best === null || score > best) {
    try {
      localStorage.setItem(BEST_KEY, String(score));
    } catch {
      return false; // could not save, so it is not a saved record
    }
    return true;
  }
  return false;
}
