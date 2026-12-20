// scenarios.test.js — checks that every game message is written correctly.
// Run with: npm test   (needs Node.js 20 or newer, no installs)

import { test } from "node:test";
import assert from "node:assert/strict";
import { scenarios } from "../js/scenarios.js";

const CHANNELS = ["sms", "email", "telegram"];

test("the game has 10 messages", () => {
  assert.equal(scenarios.length, 10);
});

test("every id is unique", () => {
  const ids = scenarios.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("there is a fair mix of phish and legit messages", () => {
  const phish = scenarios.filter((s) => s.isPhish).length;
  assert.ok(phish >= 3 && phish <= 7, `found ${phish} phish out of ${scenarios.length}`);
});

for (const s of scenarios) {
  test(`message ${s.id} is complete`, () => {
    assert.ok(CHANNELS.includes(s.channel), `unknown channel "${s.channel}"`);
    assert.ok(s.sender.trim(), "sender is empty");
    assert.ok(s.text.trim(), "text is empty");
    assert.equal(typeof s.isPhish, "boolean");

    if (s.isPhish) {
      assert.ok(s.redFlags.length > 0, "a phish message needs at least one red flag");
      for (const flag of s.redFlags) {
        // If the part is not in the text, it can't be highlighted in the game
        assert.ok(s.text.includes(flag.part), `red flag "${flag.part}" is not in the text`);
        assert.ok(flag.why.trim(), `red flag "${flag.part}" has no explanation`);
      }
    } else {
      assert.equal(s.redFlags.length, 0, "a legit message should have no red flags");
      assert.ok(s.whySafe?.trim(), "a legit message needs a whySafe explanation");
    }
  });
}
