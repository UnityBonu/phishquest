// password.js — Password Lab: strength checker + passphrase generator
//
// Everything happens inside the browser. The password is never saved,
// never logged and never sent anywhere.

import { t, tp } from "./i18n.js";
import { scramble, replay } from "./fx.js";

// ---------- Data ----------

// A small list of very common passwords (real leaks are full of these),
// plus local words people often use.
const COMMON_PASSWORDS = [
  "123456", "123456789", "12345678", "12345", "1234567", "1234567890",
  "111111", "000000", "123123", "654321", "666666", "121212", "112233",
  "password", "password1", "passw0rd", "qwerty", "qwerty123", "qwertyuiop",
  "abc123", "iloveyou", "admin", "welcome", "monkey", "dragon", "football",
  "letmein", "sunshine", "princess", "master", "superman", "starwars",
  "parol", "parol123", "salam", "salom", "bishkek", "osh", "tashkent",
  "samarkand", "kyrgyzstan", "uzbekistan", "qazaqstan", "almaty", "allah",
];

// Things people type when they are lazy: keyboard rows and counting
const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

// Short, easy words for the passphrase generator
const WORDS = [
  "apple", "river", "tiger", "cloud", "mango", "piano", "rocket", "forest",
  "camel", "lemon", "planet", "silver", "garden", "window", "castle", "cobalt",
  "pepper", "violet", "falcon", "harbor", "candle", "meadow", "pencil", "rabbit",
  "summer", "winter", "spring", "autumn", "orange", "purple", "yellow", "copper",
  "marble", "bridge", "island", "desert", "canyon", "valley", "glacier", "comet",
  "anchor", "basket", "button", "cookie", "dinner", "engine", "feather", "guitar",
  "helmet", "jacket", "kettle", "ladder", "magnet", "needle", "oyster", "parrot",
  "puzzle", "rubber", "saddle", "teapot", "tunnel", "turtle", "velvet", "walnut",
  "yogurt", "zebra", "bamboo", "cactus", "dolphin", "eagle", "ginger", "honey",
  "igloo", "jungle", "koala", "lantern", "melon", "nectar", "orbit", "pebble",
  "quartz", "raven", "shadow", "thunder", "unicorn", "volcano", "whale", "yarn",
];

// ---------- Elements ----------
const input = document.querySelector("#password-input");
const toggleBtn = document.querySelector("#toggle-visibility");
const meter = document.querySelector("#strength-meter");
const labelEl = document.querySelector("#strength-label");
const crackEl = document.querySelector("#crack-time");
const checksEl = document.querySelector("#checks");
const generateBtn = document.querySelector("#btn-generate");
const generatedEl = document.querySelector("#generated"); // read by screen readers
const generatedVisual = document.querySelector("#generated-visual"); // the animated copy
const copyBtn = document.querySelector("#btn-copy");
const copyStatus = document.querySelector("#copy-status");

// ---------- Analysis ----------

// Does the password contain 4+ characters in a row from a sequence? (e.g. "1234", "qwer")
function hasSequence(password) {
  const lower = password.toLowerCase();
  for (const seq of SEQUENCES) {
    for (let i = 0; i + 4 <= seq.length; i++) {
      const piece = seq.slice(i, i + 4);
      const reversed = [...piece].reverse().join("");
      if (lower.includes(piece) || lower.includes(reversed)) return true;
    }
  }
  return false;
}

// Does the password have the same character 3+ times in a row? (e.g. "aaa", "111")
function hasRepeats(password) {
  return /(.)\1\1/.test(password);
}

// Is the password (or the password without the numbers at the end) a common one?
function isCommon(password) {
  const lower = password.toLowerCase();
  const withoutEndingDigits = lower.replace(/\d+$/, "");
  return COMMON_PASSWORDS.includes(lower) || COMMON_PASSWORDS.includes(withoutEndingDigits);
}

// Does the password contain a common word (like "bishkek") or a year (like 2024)?
function hasCommonWordOrYear(password) {
  const lower = password.toLowerCase();
  const words = COMMON_PASSWORDS.filter((w) => /^[a-z]{3,}$/.test(w));
  return words.some((w) => lower.includes(w)) || /(19|20)\d\d/.test(lower);
}

// Estimates how many bits of randomness ("entropy") the password has.
// More bits = more guesses an attacker needs. Each extra bit doubles the work.
//
// Attackers don't guess letter by letter: they try common words, years,
// keyboard rows and repeats first. So we cut those patterns out, count only
// the random-looking characters that are left, and add a few bits per pattern.
function estimateBits(password) {
  let pool = 0; // how many different characters could be used
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 33;
  if (pool === 0) return 0;
  if (isCommon(password)) return 5;

  let rest = password.toLowerCase();
  let patterns = 0;

  // 1. Common words, longest first ("bishkek", "password", ...)
  const words = COMMON_PASSWORDS.filter((w) => /^[a-z]{3,}$/.test(w)).sort((a, b) => b.length - a.length);
  for (const word of words) {
    if (rest.includes(word)) {
      rest = rest.replace(word, "");
      patterns++;
    }
  }

  // 2. Years like 1999 or 2024
  rest = rest.replace(/(19|20)\d\d/g, () => {
    patterns++;
    return "";
  });

  // 3. Sequences of 4+ characters ("1234", "qwer", "dcba")
  for (const seq of SEQUENCES) {
    for (let len = seq.length; len >= 4; len--) {
      for (let i = 0; i + len <= seq.length; i++) {
        const piece = seq.slice(i, i + len);
        const reversed = [...piece].reverse().join("");
        for (const p of [piece, reversed]) {
          if (rest.includes(p)) {
            rest = rest.replace(p, "");
            patterns++;
          }
        }
      }
    }
  }

  // 4. Repeats like "aaa" or "1111" count as one character
  rest = rest.replace(/(.)\1{2,}/g, (match, char) => {
    patterns++;
    return char;
  });

  return rest.length * Math.log2(pool) + patterns * 8;
}

// Turns bits into a human-friendly "time to crack".
// We assume an attacker with a fast computer trying 10 billion guesses per second.
function crackTime(bits) {
  const seconds = Math.pow(2, bits) / 2 / 1e10; // on average they find it halfway
  const units = [
    ["year", 31536000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ];
  // "about 3 days" / "примерно 3 дня" / "болжол менен 3 күн"
  const about = (value, unit) => t("pw.time.about", { n: value, unit: tp(`pw.unit.${unit}`, value) });
  if (seconds < 1) return t("pw.time.instant");
  if (seconds > 31536000 * 1e6) return t("pw.time.million");
  if (seconds > 31536000 * 1000) return t("pw.time.thousands");
  if (seconds > 31536000 * 100) return about(Math.round(seconds / 31536000 / 100), "century");
  for (const [name, size] of units) {
    if (seconds >= size) return about(Math.round(seconds / size), name);
  }
  return t("pw.time.instant");
}

// Gives a level from 0 (very weak) to 4 (very strong)
function strengthLevel(bits) {
  if (bits < 28) return 0;
  if (bits < 40) return 1;
  if (bits < 60) return 2;
  if (bits < 80) return 3;
  return 4;
}

let lastLevel = null; // to make the meter bounce only when the level changes

// ---------- Show the result on the page ----------
function update() {
  const password = input.value;

  if (password === "") {
    meter.className = "strength-meter";
    lastLevel = null;
    labelEl.textContent = t("pw.start");
    crackEl.textContent = "";
    checksEl.innerHTML = "";
    return;
  }

  const bits = estimateBits(password);
  const level = strengthLevel(bits);
  meter.className = `strength-meter level-${level}`;
  if (level !== lastLevel) replay(meter, "anim-level");
  lastLevel = level;
  labelEl.textContent = t("pw.strength", { level: t(`pw.level.${level}`) });
  crackEl.textContent = t("pw.crack", { time: crackTime(bits) });

  // The checklist: [passed?, text]
  const checks = [
    [password.length >= 12, t("pw.check.length")],
    [/[a-z]/.test(password) && /[A-Z]/.test(password), t("pw.check.case")],
    [/[0-9]/.test(password), t("pw.check.number")],
    [/[^a-zA-Z0-9]/.test(password), t("pw.check.symbol")],
    [!isCommon(password), t("pw.check.common")],
    [!hasCommonWordOrYear(password), t("pw.check.words")],
    [!hasSequence(password), t("pw.check.sequence")],
    [!hasRepeats(password), t("pw.check.repeat")],
  ];

  checksEl.innerHTML = "";
  for (const [passed, text] of checks) {
    const li = document.createElement("li");
    li.className = passed ? "check-pass" : "check-fail";
    li.textContent = `${passed ? "✓" : "✗"} ${text}`;
    checksEl.append(li);
  }
}

// ---------- Show / hide the password ----------
function toggleVisibility() {
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  toggleBtn.textContent = isHidden ? t("pw.hide") : t("pw.show");
  toggleBtn.setAttribute("aria-pressed", String(isHidden));
}

// ---------- Passphrase generator ----------
// crypto.getRandomValues gives truly unpredictable numbers (Math.random is not safe for passwords)
function randomIndex(max) {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

function generatePassphrase() {
  const words = [];
  for (let i = 0; i < 4; i++) {
    let word = WORDS[randomIndex(WORDS.length)];
    if (i === 0) word = word[0].toUpperCase() + word.slice(1); // one capital letter
    words.push(word);
  }
  const number = String(randomIndex(90) + 10); // two digits, 10–99
  const phrase = `${words.join("-")}-${number}`;
  generatedEl.textContent = phrase;
  generatedEl.parentElement.hidden = false;
  scramble(generatedVisual, phrase); // letters "decode" into the passphrase
  copyBtn.hidden = false;
  copyStatus.textContent = "";
}

async function copyPassphrase() {
  try {
    await navigator.clipboard.writeText(generatedEl.textContent);
    copyStatus.textContent = t("pw.copied");
  } catch {
    copyStatus.textContent = t("pw.copyFail");
  }
}

// ---------- Connect events ----------
input.addEventListener("input", update);
toggleBtn.addEventListener("click", toggleVisibility);
generateBtn.addEventListener("click", generatePassphrase);
copyBtn.addEventListener("click", copyPassphrase);

// After a language switch: redraw the result and keep the Show/Hide label right
document.addEventListener("langchange", () => {
  toggleBtn.textContent = input.type === "password" ? t("pw.show") : t("pw.hide");
  copyStatus.textContent = "";
  update();
});

update();
