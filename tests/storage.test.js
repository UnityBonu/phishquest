// storage.test.js — checks that the best score is saved correctly.
// Node has no localStorage, so we give it a small fake one.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

let store;
globalThis.localStorage = {
  getItem: (key) => (key in store ? store[key] : null),
  setItem: (key, value) => (store[key] = String(value)),
};

const { getBestScore, saveBestScore } = await import("../js/storage.js");

beforeEach(() => {
  store = {};
});

test("no best score before the first game", () => {
  assert.equal(getBestScore(), null);
});

test("the first score is always a record", () => {
  assert.equal(saveBestScore(4), true);
  assert.equal(getBestScore(), 4);
});

test("a lower or equal score does not replace the record", () => {
  saveBestScore(7);
  assert.equal(saveBestScore(5), false);
  assert.equal(saveBestScore(7), false);
  assert.equal(getBestScore(), 7);
});

test("a higher score becomes the new record", () => {
  saveBestScore(7);
  assert.equal(saveBestScore(9), true);
  assert.equal(getBestScore(), 9);
});

test("the game still works when the browser blocks storage", () => {
  const real = globalThis.localStorage;
  globalThis.localStorage = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("blocked"); },
  };
  assert.equal(getBestScore(), null);
  assert.equal(saveBestScore(5), false);
  globalThis.localStorage = real;
});

test("load and save keep any value as JSON", async () => {
  const { load, save } = await import("../js/storage.js");
  assert.equal(load("missing", 42), 42);
  save("stats", { points: 120, badges: ["first"] });
  assert.deepEqual(load("stats", null), { points: 120, badges: ["first"] });
});
