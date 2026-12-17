// storage.js — saves the best score in the browser (localStorage)
// localStorage keeps small pieces of text even after the browser is closed.
// Nothing is sent to a server.

const BEST_KEY = "phishquest-best-score";

// Returns the best score as a number, or null if the player never finished a game
export function getBestScore() {
  const saved = localStorage.getItem(BEST_KEY);
  return saved === null ? null : Number(saved);
}

// Saves the score only if it beats the old best. Returns true for a new record.
export function saveBestScore(score) {
  const best = getBestScore();
  if (best === null || score > best) {
    localStorage.setItem(BEST_KEY, String(score));
    return true;
  }
  return false;
}
