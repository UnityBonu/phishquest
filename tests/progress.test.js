// progress.test.js — points, ranks, badges and the daily challenge

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  pointsFor, rankFor, dailyMessages, dateKey, updateDaily, liveStreak, earnedBadges, emptyStats, DAILY_SIZE,
} from "../js/progress.js";
import { scenarios } from "../js/scenarios.js";

test("harder levels give more points, and a streak gives a bonus", () => {
  assert.equal(pointsFor("easy", 1), 10);
  assert.equal(pointsFor("hard", 1), 30);
  assert.equal(pointsFor("medium", 3), 25);
});

test("ranks go up with points", () => {
  assert.equal(rankFor(0).rank.id, "novice");
  assert.equal(rankFor(250).rank.id, "scout");
  assert.equal(rankFor(5000).rank.id, "guardian");
  assert.equal(rankFor(5000).next, null);
  assert.equal(rankFor(100).progress, 0.5);
});

test("the daily challenge is the same for everyone on the same day", () => {
  const a = dailyMessages(scenarios, "2026-12-20").map((s) => s.id);
  const b = dailyMessages(scenarios, "2026-12-20").map((s) => s.id);
  const c = dailyMessages(scenarios, "2026-12-21").map((s) => s.id);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.equal(a.length, DAILY_SIZE);
  assert.equal(new Set(a).size, DAILY_SIZE);
});

test("dateKey uses the local date", () => {
  assert.equal(dateKey(new Date(2026, 0, 5)), "2026-01-05");
});

test("the daily streak grows on back-to-back days and resets after a gap", () => {
  let daily = { lastDate: null, streak: 0 };
  daily = updateDaily(daily, "2026-12-30", 3);
  assert.equal(daily.streak, 1);
  daily = updateDaily(daily, "2026-12-31", 2);
  daily = updateDaily(daily, "2027-01-01", 3); // across the new year
  assert.equal(daily.streak, 3);
  assert.equal(daily.bestStreak, 3);
  assert.equal(updateDaily(daily, "2027-01-01", 0).streak, 3); // same day twice: no change
  assert.equal(updateDaily(daily, "2027-01-05", 1).streak, 1); // missed days
});

test("the streak on the menu disappears after a missed day", () => {
  const daily = { lastDate: "2026-12-20", streak: 4 };
  assert.equal(liveStreak(daily, "2026-12-21"), 4);
  assert.equal(liveStreak(daily, "2026-12-23"), 0);
});

test("badges are earned from stats", () => {
  const stats = { ...emptyStats(), rounds: 1, bestStreak: 5, levelBest: { hard: 7 }, langsUsed: 2 };
  const badges = earnedBadges(stats);
  for (const id of ["first", "streak5", "hard", "polyglot"]) assert.ok(badges.includes(id), id);
  assert.ok(!badges.includes("perfect"));
  assert.deepEqual(earnedBadges({ ...emptyStats(), langsUsed: 1 }), []);
});
