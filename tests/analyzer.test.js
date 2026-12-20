// analyzer.test.js — the message checker finds the right red flags

import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeMessage, registeredDomain, findLinks } from "../js/analyzer.js";
import { scenarios } from "../js/scenarios.js";

const kinds = (text) => analyzeMessage(text).kinds;

test("reads a domain from the right", () => {
  assert.equal(registeredDomain("salyk.gov.kg-pay.com"), "kg-pay.com");
  assert.equal(registeredDomain("mbank.kg"), "mbank.kg");
});

test("finds links with and without https", () => {
  const links = findLinks("Open https://mbank.kg/app or click-uz.top/verify.");
  assert.deepEqual(links.map((l) => l.host), ["mbank.kg", "click-uz.top"]);
});

test("a brand name on someone else's domain is a look-alike", () => {
  assert.ok(kinds("Verify: mbank-kg.top/unlock").includes("lookalike"));
  assert.ok(kinds("Pay at salyk.gov.kg-pay.com").includes("lookalike"));
  assert.ok(!kinds("Open https://mbank.kg").includes("lookalike"));
  assert.ok(!kinds("Open https://app.mbank.kg").includes("lookalike"));
});

test("catches a Cyrillic letter hidden in a Latin domain", () => {
  assert.ok(kinds("Update here: mb\u0430nk.kg/app").includes("homograph"));
});

test("short links, IP links and cheap domains are flagged", () => {
  assert.ok(kinds("bit.ly/abc").includes("shortener"));
  assert.ok(kinds("http://192.168.1.10/login").includes("ipLink"));
  assert.ok(kinds("easy-job.top").includes("suspiciousTld"));
});

test("asking for a code is a red flag in all three languages", () => {
  assert.ok(kinds("Send us the code you just received").includes("codeRequest"));
  assert.ok(kinds("Отправьте нам код из SMS").includes("codeRequest"));
  assert.ok(kinds("Азыр келген кодду бизге жөнөтүңүз").includes("codeRequest"));
});

test("a bank warning not to share the code is safe", () => {
  assert.equal(analyzeMessage("Your login code is 482913. Never share this code with anyone.").verdict, "safe");
  assert.equal(analyzeMessage("Ваш код: 482913. Никому не сообщайте этот код.").verdict, "safe");
  assert.equal(analyzeMessage("Кирүү кодуңуз: 482913. Бул кодду эч кимге айтпаңыз.").verdict, "safe");
});

test("Cyrillic words are matched as whole words", () => {
  assert.ok(kinds("Срочно переведите деньги").includes("urgency"));
  assert.ok(kinds("Картаңыз бөгөттөлдү").includes("threat"));
  // "который" must not count as the Kyrgyz word "которуу" (to transfer)
  assert.ok(!kinds("Код, который вы получили").includes("money"));
});

test("a normal message from a friend is safe", () => {
  assert.equal(analyzeMessage("Want to go to a cafe for tea tomorrow?").verdict, "safe");
  assert.equal(analyzeMessage("Эртең кафеге чай ичкени барабызбы?").verdict, "safe");
});

// The game's own messages are a good test set: every scam should be caught
// and every safe message should pass, in every language.
for (const s of scenarios) {
  for (const lang of ["en", "ru", "ky"]) {
    test(`game message ${s.id} (${lang}) gets the right verdict`, () => {
      const { verdict } = analyzeMessage(s.text[lang]);
      if (s.isPhish) assert.notEqual(verdict, "safe");
      else assert.equal(verdict, "safe");
    });
  }
}
