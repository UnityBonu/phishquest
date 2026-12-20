// scenarios.test.js — checks that every game message is written correctly,
// in all three languages.
// Run with: npm test   (needs Node.js 20 or newer, no installs)

import { test } from "node:test";
import assert from "node:assert/strict";
import { scenarios, LEVELS } from "../js/scenarios.js";

const CHANNELS = ["sms", "email", "telegram"];
const LANGS = ["en", "ru", "ky"];

// A field is either one string for every language, or { en, ru, ky }
function inEveryLanguage(value) {
  return LANGS.map((lang) => (typeof value === "string" ? value : value?.[lang]));
}

test("every level has 8 messages", () => {
  for (const level of LEVELS) {
    assert.equal(scenarios.filter((s) => s.level === level).length, 8, level);
  }
});

test("every id is unique", () => {
  const ids = scenarios.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every level has a fair mix of phish and legit messages", () => {
  for (const level of LEVELS) {
    const phish = scenarios.filter((s) => s.level === level && s.isPhish).length;
    assert.ok(phish >= 3 && phish <= 6, `${level}: found ${phish} phish out of 8`);
  }
});

for (const s of scenarios) {
  test(`message ${s.id} is complete in every language`, () => {
    assert.ok(LEVELS.includes(s.level), `unknown level "${s.level}"`);
    assert.ok(CHANNELS.includes(s.channel), `unknown channel "${s.channel}"`);
    assert.equal(typeof s.isPhish, "boolean");

    const senders = inEveryLanguage(s.sender);
    const texts = inEveryLanguage(s.text);
    LANGS.forEach((lang, i) => {
      assert.ok(senders[i]?.trim(), `sender is empty in ${lang}`);
      assert.ok(texts[i]?.trim(), `text is empty in ${lang}`);
    });

    if (s.isPhish) {
      assert.ok(s.redFlags.length > 0, "a phish message needs at least one red flag");
      for (const flag of s.redFlags) {
        const parts = inEveryLanguage(flag.part);
        const whys = inEveryLanguage(flag.why);
        LANGS.forEach((lang, i) => {
          // If the part is not in the text, it can't be highlighted in the game
          assert.ok(texts[i].includes(parts[i]), `${lang}: red flag "${parts[i]}" is not in the text`);
          assert.ok(whys[i]?.trim(), `${lang}: red flag "${parts[i]}" has no explanation`);
        });
      }
    } else {
      assert.equal(s.redFlags.length, 0, "a legit message should have no red flags");
      inEveryLanguage(s.whySafe).forEach((why, i) => assert.ok(why?.trim(), `${LANGS[i]}: no whySafe`));
    }
  });
}
