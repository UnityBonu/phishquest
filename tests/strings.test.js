// strings.test.js — every text exists in Russian and Kyrgyz too,
// and no word accidentally mixes Latin and Cyrillic letters.

import { test } from "node:test";
import assert from "node:assert/strict";
import { STRINGS } from "../js/strings.js";

// Plural forms (.one / .few / .many) differ by language, so compare the base keys
const base = (key) => key.replace(/\.(one|few|many|other)$/, "");

for (const lang of ["ru", "ky"]) {
  test(`${lang} has every English text`, () => {
    const have = new Set(Object.keys(STRINGS[lang]).map(base));
    const missing = Object.keys(STRINGS.en).map(base).filter((k) => !have.has(k));
    assert.deepEqual([...new Set(missing)], []);
  });
}

test("no word mixes Latin and Cyrillic letters by accident", () => {
  for (const [lang, strings] of Object.entries(STRINGS)) {
    for (const [key, text] of Object.entries(strings)) {
      if (key === "learn.2.ex") continue; // this example mixes them on purpose
      assert.doesNotMatch(text, /\p{Script=Cyrillic}[a-z]|[a-z]\p{Script=Cyrillic}/u, `${lang} ${key}`);
    }
  }
});

test("placeholders like {n} are the same in every language", () => {
  const vars = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [key, text] of Object.entries(STRINGS.en)) {
    for (const lang of ["ru", "ky"]) {
      const other = STRINGS[lang][key];
      if (other !== undefined) assert.equal(vars(other), vars(text), `${lang} ${key}`);
    }
  }
});
