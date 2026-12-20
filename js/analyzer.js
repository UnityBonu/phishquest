// analyzer.js — finds red flags in a message the player pastes in
//
// No AI, no server: just rules that describe the tricks scammers use
// most often, in English, Russian and Kyrgyz. Each rule adds "risk points".
// The page (check.js) turns the result into a verdict and highlights.
//
// analyzeMessage(text) returns:
//   { score, verdict: "danger" | "warning" | "safe", flags: [...], links: [...] }
// Each flag: { type, match, start, end, weight }

// ---------- Word lists ----------
// "*" means "any letters here": "срочн*" finds "срочно" and "срочный",
// "*блокир*" also finds "заблокирована". Other terms match whole words only.

const TERMS = {
  urgency: [
    "urgent*", "urgently", "immediately", "right now", "act now", "within 24 hours", "within 48 hours",
    "last chance", "today only", "before midnight", "expires today",
    "срочн*", "немедленн*", "прямо сейчас", "в течение 24 часов", "в течение 48 часов", "последний шанс",
    "только сегодня", "до полуночи", "сегодня истекает",
    "шашылыш", "тезинен", "дароо", "азыр эле", "24 сааттын ичинде", "48 сааттын ичинде",
    "акыркы мүмкүнчүлүк", "бүгүн гана", "түн ортосуна чейин",
  ],
  threat: [
    "blocked", "suspended", "someone is trying", "will be deleted", "will be closed", "locked", "a fine", "arrest*", "debt",
    "*блокир*", "кто-то пытается", "приостановлен*", "будет удал*", "будет закрыт*", "штраф*", "арест*", "задолженност*",
    "бөгөттөл*", "кимдир бирөө", "өчүрүлөт", "айып*", "карыз*", "камак*",
  ],
  code: [
    "code", "sms code", "password", "log in with your", "sign in with your", "pin", "cvv", "cvc", "card number", "card details", "one-time code",
    "код*", "войти через", "пароль", "пароля", "пин-код", "номер карты", "данные карты", "смс-код",
    "кодду", "коддун", "аркылуу кир*", "сырсөз*", "карта номер*", "картанын номер*", "картаңыздын маалымат*",
  ],
  ask: [
    "send", "tell", "share", "give", "enter", "confirm", "provide", "verify", "type in", "log in", "sign in",
    "отправ*", "сообщ*", "назов*", "продикту*", "введ*", "скин*", "скаж*", "подтверд*", "войд*", "войти",
    "жөнөт*", "айт*", "жибер*", "киргиз*", "бер*", "ырас*", "кириңиз", "кирүү",
  ],
  never: [
    "never share", "do not share", "don't share", "never tell", "никому не сообщайте", "никому не говорите",
    "не сообщайте", "эч кимге айтпаңыз", "эч кимге бербеңиз", "эч кимге",
  ],
  money: [
    "pay", "payment", "transfer", "fee", "deposit", "prepay*", "delivery fee", "send money", "lend",
    "оплат*", "переведи*", "перевод*", "переведите", "комисси*", "предоплат*", "взнос*", "скинь", "займ*",
    "төлө*", "которуңуз", "которуп", "акча котор*", "салып жибер*", "акча сал*", "карызга",
  ],
  prize: [
    "you won", "you have won", "winner", "prize", "gift", "free", "bonus", "congratulations", "selected",
    "выиграл*", "победител*", "приз*", "подар*", "бесплатн*", "бонус*", "поздравляем", "отобран*",
    "уттуңуз", "утуп алдыңыз", "жеңүүчү*", "байге*", "белек*", "акысыз", "бонус*", "куттуктайбыз", "тандалдыңыз",
  ],
  easyMoney: [
    "easy money", "per day", "earn", "investment", "invest", "crypto*", "guaranteed", "passive income",
    "лёгкие деньги", "легкие деньги", "в день", "заработ*", "доход*", "инвести*", "крипт*", "гарантир*",
    "оңой акча", "күнүнө", "акча тап*", "киреше*", "инвестиц*", "кепилд*",
  ],
  impersonation: [
    "support team", "security service", "security team", "bank employee", "customer service", "telegram support",
    "служб* безопасности", "служб* поддержки", "сотрудник банка", "техподдержк*",
    "коопсуздук кызмат*", "колдоо кызмат*", "банктын кызматкер*",
  ],
  newNumber: [
    "new number", "my phone broke", "lost my phone", "it's me", "this is me",
    "новый номер", "телефон сломался", "потерял телефон", "это я",
    "жаңы номер*", "телефонум бузулду", "бул менмин",
  ],
};

const SUSPICIOUS_TLDS = [
  "top", "xyz", "site", "online", "click", "icu", "live", "buzz", "tk", "ml", "ga", "cf", "gq",
  "rest", "win", "loan", "work", "vip", "pw", "cyou", "sbs", "pro", "info", "shop", "monster",
];

const SHORTENERS = [
  "bit.ly", "tinyurl.com", "cutt.ly", "clck.ru", "goo.su", "t.ly", "is.gd", "rb.gy",
  "shorturl.at", "tiny.cc", "ow.ly", "v.gd", "u.to",
];

// Brands scammers copy, and the domains that really belong to them
const BRANDS = {
  mbank: ["mbank.kg"],
  optima: ["optimabank.kg"],
  demir: ["demirbank.kg"],
  bakai: ["bakai.kg"],
  kicb: ["kicb.net"],
  elsom: ["elsom.kg"],
  odengi: ["odengi.kg"],
  click: ["click.uz"],
  payme: ["payme.uz"],
  uzum: ["uzum.uz", "uzum.com"],
  kaspi: ["kaspi.kz"],
  telegram: ["telegram.org", "t.me"],
  instagram: ["instagram.com"],
  whatsapp: ["whatsapp.com"],
  google: ["google.com"],
  apple: ["apple.com"],
  facebook: ["facebook.com"],
  tiktok: ["tiktok.com"],
  lalafo: ["lalafo.kg"],
  olx: ["olx.uz", "olx.kz"],
  wildberries: ["wildberries.ru"],
  ozon: ["ozon.ru"],
  tunduk: ["tunduk.kg"],
  salyk: ["salyk.kg", "sti.gov.kg"],
  gov: ["gov.kg", "gov.uz", "gov.kz", "gov.ru"],
};

// How many risk points each kind of red flag adds
export const WEIGHTS = {
  homograph: 5,
  lookalike: 4,
  codeRequest: 4,
  cardTransfer: 3,
  ipLink: 3,
  suspiciousTld: 3,
  shortener: 2,
  money: 2,
  prize: 2,
  easyMoney: 2,
  newNumber: 2,
  impersonation: 2,
  threat: 2,
  urgency: 2,
  insecureLink: 1,
  link: 1,
};

// ---------- Helpers ----------

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Builds a regular expression for a term. \p{L} = "any letter in any alphabet",
// so this works for Cyrillic too (the usual \b only knows Latin letters).
function termRegExp(term) {
  const startsWild = term.startsWith("*");
  const endsWild = term.endsWith("*");
  // A "*" in the middle ("служб* безопасности") stands for any word ending
  const core = escapeRegExp(term.replace(/^\*|\*$/g, "")).replace(/\\\*/g, "\\p{L}*");
  const before = startsWild ? "" : "(?<![\\p{L}\\p{N}])";
  const after = endsWild ? "[\\p{L}-]*" : "(?![\\p{L}\\p{N}])";
  const lead = startsWild ? "[\\p{L}]*" : "";
  return new RegExp(before + lead + core + after, "giu");
}

const TERM_REGEXPS = Object.fromEntries(
  Object.entries(TERMS).map(([group, terms]) => [group, terms.map(termRegExp)]),
);

function findTerms(text, group) {
  const found = [];
  for (const re of TERM_REGEXPS[group]) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      found.push({ match: m[0], start: m.index, end: m.index + m[0].length });
    }
  }
  return found;
}

// Finds links and bare domains: "https://x.com/a", "click-uz.top/verify", "1.2.3.4"
const LINK_RE = /(?:https?:\/\/)?(?:(?:\d{1,3}\.){3}\d{1,3}|(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+\p{L}{2,})(?::\d+)?(?:\/[^\s]*)?/giu;

export function findLinks(text) {
  const links = [];
  for (const m of text.matchAll(LINK_RE)) {
    let raw = m[0].replace(/[.,!?;:)»"'”]+$/u, ""); // drop punctuation at the end
    const hostStart = raw.replace(/^https?:\/\//i, "");
    const host = hostStart.split(/[/:]/)[0].toLowerCase();
    // Skip things that are clearly not domains, like "3.5" or "e.g"
    if (!/\p{L}/u.test(host) && !/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) continue;
    links.push({
      raw,
      host,
      secure: /^https:\/\//i.test(raw),
      hasScheme: /^https?:\/\//i.test(raw),
      start: m.index,
      end: m.index + raw.length,
    });
  }
  return links;
}

// "salyk.gov.kg-pay.com" → "kg-pay.com": the part that really decides who owns a site
export function registeredDomain(host) {
  const parts = host.split(".");
  return parts.slice(-2).join(".");
}

function belongsTo(host, official) {
  return host === official || host.endsWith("." + official);
}

// Latin and Cyrillic letters mixed in one domain: "mbаnk.kg" with a Cyrillic "а"
function isHomograph(host) {
  return /[a-z]/i.test(host) && /\p{Script=Cyrillic}/u.test(host);
}

// ---------- The analysis ----------
export function analyzeMessage(text) {
  const flags = [];
  const add = (type, match, start, end) => flags.push({ type, match, start, end, weight: WEIGHTS[type] });

  // 1. Links
  const links = findLinks(text);
  for (const link of links) {
    const { host, raw, start, end } = link;
    const tld = host.split(".").pop();

    if (isHomograph(host) || host.includes("xn--")) {
      add("homograph", raw, start, end);
      continue;
    }
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
      add("ipLink", raw, start, end);
      continue;
    }
    if (SHORTENERS.some((s) => belongsTo(host, s))) {
      add("shortener", raw, start, end);
      continue;
    }

    // A brand name inside a domain that the brand doesn't own
    const brand = Object.keys(BRANDS).find((name) => host.includes(name));
    const official = brand && BRANDS[brand].some((d) => belongsTo(host, d));
    if (brand && !official) {
      add("lookalike", raw, start, end);
    } else if (SUSPICIOUS_TLDS.includes(tld)) {
      add("suspiciousTld", raw, start, end);
    } else if (!official) {
      add("link", raw, start, end);
    }

    if (link.hasScheme && !link.secure) add("insecureLink", raw, start, end);
  }

  // 2. Asking for a code or password ("send the code", "кодду жөнөтүңүз").
  // Kyrgyz puts the verb after the word, English and Russian usually before,
  // so we look for an "ask" word up to 40 characters on either side.
  const asks = findTerms(text, "ask");
  const nevers = findTerms(text, "never");
  for (const code of findTerms(text, "code")) {
    const nearAsk = asks.some((a) => a.end >= code.start - 40 && a.start <= code.end + 40);
    // "Never share this code" is the bank warning you: that's a good sign
    const nearNever = nevers.some((n) => Math.abs(n.start - code.start) <= 50);
    if (nearAsk && !nearNever) add("codeRequest", code.match, code.start, code.end);
  }

  // 3. Words and phrases scammers use
  const groups = ["urgency", "threat", "money", "prize", "easyMoney", "impersonation", "newNumber"];
  for (const group of groups) {
    for (const m of findTerms(text, group)) add(group, m.match, m.start, m.end);
  }

  // A full card number plus "send" or "pay" = "send money to this card"
  const card = text.match(/\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/);
  if (card && (asks.length || flags.some((f) => f.type === "money"))) {
    add("cardTransfer", card[0], card.index, card.index + card[0].length);
  }

  // ---------- Score ----------
  // Every kind of red flag counts once, so "free free free" doesn't stack up.
  const kinds = new Map();
  for (const f of flags) kinds.set(f.type, Math.max(kinds.get(f.type) ?? 0, f.weight));
  let score = [...kinds.values()].reduce((sum, w) => sum + w, 0);
  // A bank warning "never share this code" with no link lowers the risk
  if (nevers.length && !links.length) score = Math.max(0, score - 2);

  let verdict = "safe";
  if (score >= 5) verdict = "danger";
  else if (score >= 2) verdict = "warning";

  // Sort by position and remove overlaps so they can be highlighted
  flags.sort((a, b) => a.start - b.start || b.end - a.end);
  const highlights = [];
  for (const f of flags) {
    const last = highlights[highlights.length - 1];
    if (!last || f.start >= last.end) highlights.push(f);
  }

  return { score, verdict, flags, highlights, kinds: [...kinds.keys()], links };
}
