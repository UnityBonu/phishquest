<h1 align="center">🎣 PhishQuest</h1>
<h3 align="center"><em>Spot the scam before it spots you.</em></h3>

<p align="center">
PhishQuest helps people in Kyrgyzstan and Central Asia learn to recognize scam messages by playing a short game with real-looking SMS, email and Telegram messages, in English, Russian and Kyrgyz.
</p>

<p align="center">
<strong>▶️ Play it live: <a href="https://unitybonu.github.io/phishquest/">unitybonu.github.io/phishquest</a></strong><br>
<strong>🎬 Demo video (2 min): <a href="https://youtu.be/yoQi5CDCmW0">youtu.be/yoQi5CDCmW0</a></strong><br>
Themes: Cybersecurity · Education · Beginner Friendly
</p>

<p align="center">
<img src="docs/screenshots/home.png" alt="PhishQuest home page: the headline 'Spot the scam before it spots you' next to a fake bank SMS with its look-alike link circled" width="800">
</p>

---

# 💡 Inspiration

Almost everyone we know has received a message like *"Mbank: your card is blocked, confirm here"* or *"Mom, this is my new number, send money"*. The links look real, the bank names are real, and the message always says it is urgent. People who lose money are not careless. Nobody ever showed them what a fake message looks like.

Most anti-phishing training is in English, uses American banks and examples, and reads like a lecture. We wanted something that uses the banks, shops and scams people here actually see (Mbank, Optima, Lalafo, parcel and tax scams, "new number" stories), speaks their language, and takes five minutes instead of an hour.

# ⚡ What It Does

You read a message the way you would on your phone and decide: **Phish or Legit?** After every answer, PhishQuest highlights the red flags right inside the message and explains each one in plain words. After a few rounds you start seeing the tricks on your own.

| Feature | What you get |
|---|---|
| 🎮 **Phish or Legit?** | 24 realistic SMS, email and Telegram messages with local examples. Three levels (Easy, Medium, Hard), points, ranks and 11 badges. |
| 📅 **Daily challenge** | 3 messages a day, the same for everyone, with a day streak. |
| 🔍 **Message checker** | Paste a suspicious message or link and see its red flags: look-alike domains, hidden Cyrillic letters in links, requests for codes, threats, "new number" stories and more. |
| 🔐 **Password Lab** | See how strong a password really is and generate a strong passphrase. |
| 📖 **Learn** | The six red flags, and what to do if you already clicked. |
| 🌐 **Three languages** | English, Russian and Kyrgyz. Switch any time with EN / RU / KY. |

Everything runs in your browser. **Nothing you type is ever sent to a server.**

<p align="center">
<img src="docs/screenshots/game.png" alt="A fake lottery SMS in the game with three red flags highlighted and explained" width="49%">
<img src="docs/screenshots/checker.png" alt="The message checker marking four red flags in a fake bank SMS" width="49%">
</p>
<p align="center">
<img src="docs/screenshots/password-lab.png" alt="Password Lab showing a strength meter" width="49%">
<img src="docs/screenshots/home-mobile-ky.png" alt="The home page on a phone, in Kyrgyz" width="22%">
</p>

# 🔧 How We Built It

PhishQuest is a static website with **no framework, no build step and no backend**, so it loads fast on a slow phone connection and anyone can run it by opening a file.

- **Frontend:** plain HTML, CSS and JavaScript (ES modules). Five pages: home, game, checker, Password Lab, learn.
- **Design system:** CSS custom properties for colors, type and spacing (`css/tokens.css`), shared components and a separate motion layer (`css/motion.css`).
- **Message checker:** a rule-based analyzer (`js/analyzer.js`) that finds red flags with regular expressions and Unicode script checks, for example a domain that mixes Latin and Cyrillic letters (`mbаnk.kg` with a Cyrillic "а").
- **Translations:** our own small i18n module with all texts in English, Russian and Kyrgyz (`js/strings.js`). Plural forms use the browser's built-in `Intl.PluralRules`.
- **Progress:** points, ranks, badges and streaks are saved in `localStorage` on the player's own device.
- **Testing:** 125 unit tests with Node's built-in test runner, run by GitHub Actions on every push and pull request.
- **Hosting:** GitHub Pages.
- **Built with AI:** this is a solo project made with Claude (Anthropic) as an AI pair programmer. I chose the idea, wrote the first scenarios, set the direction and reviewed and merged every change. Claude wrote most of the code, most of the scenarios, the Russian and Kyrgyz translations, this README, and the demo video with its AI voice-over.

```
index.html  play.html  check.html  password.html  learn.html
css/   tokens · base · components · pages · motion
js/    scenarios · quiz · progress · analyzer · check · password · i18n · strings · storage
tests/ analyzer · progress · scenarios · storage · strings
```

# 🧗 Challenges We Ran Into

- **Three languages, three grammars.** "1 message, 2 messages, 5 messages" works differently in English, Russian and Kyrgyz. Hard-coded endings looked broken in Russian. We moved every text into one strings file, used `Intl.PluralRules` for counts, and added tests that fail if any language is missing a key.
- **Scams that look exactly like the real thing.** The most dangerous links swap one Latin letter for an identical Cyrillic one, which a person cannot see. We added a check that looks at the alphabet of each letter in a domain, not just how it looks.
- **Being fun without being annoying.** Animations made the game feel alive, but they can make some people dizzy. Every animation turns off when the system asks for reduced motion.
- **Storage that never crashes the game.** Private browsing modes can block `localStorage`. All saving goes through a small wrapper that falls back safely, so the game still works.

# 🏅 Accomplishments That We're Proud Of

- A complete, working product that anyone can use **right now** on a phone, in their own language.
- **24 scenarios** based on scams that really circulate in Kyrgyzstan and nearby countries, each with explained red flags.
- **Privacy by design:** no accounts, no tracking, no server. The checker never sends your message anywhere.
- **125 automated tests** passing on every change, plus keyboard navigation, visible focus and screen reader labels throughout.

# 📚 What We Learned

- **Technical:** good localization is more than translating words. Plurals, word order and text length all change the layout, so the design has to leave room for the longest language.
- **Product:** people remember a red flag much better when they see it highlighted inside a message they just got wrong than when they read a list of rules.

# 🔮 What's Next

- **Next week:** more scenarios from scams people send us, including voice-call and WhatsApp scripts.
- **Next semester:** a teacher mode so schools and universities can run a class session and see group results.
- **The dream:** Uzbek, Kazakh and Tajik versions, so the whole region can practice spotting scams in their own language.

# 👥 Team Members

| Name | Role | Owned | Find them |
|------|------|-------|-----------|
| Khadichabonu | Designer and developer | Idea, design, game content, translations, development | [GitHub](https://github.com/UnityBonu) |

---

# ▶️ Run It Yourself

No installs needed. Full steps are in [prototype/README.md](prototype/README.md).

```bash
git clone https://github.com/UnityBonu/phishquest.git
cd phishquest
python3 -m http.server 8000   # then open http://localhost:8000
```

Run the tests (Node.js 20 or newer, no `npm install` needed):

```bash
npm test
```

# 🗺 Repository Map

This project is a fork of the [Hack University starter project](https://github.com/HACKUNIVERSITYWORLDWIDE/starter-hackathon-project).

```
phishquest/
├── README.md            ← you are here
├── index.html …         ← the website (5 pages)
├── css/  js/  img/      ← styles, game logic, logo
├── tests/               ← 125 unit tests (npm test)
├── docs/screenshots/    ← images used in this README
├── devpost/             ← Devpost submission guide
├── prototype/           ← how to run the project
├── presentation/        ← pitch structure
└── demo-video/          ← demo video script
```

# ✅ Final Submission Checklist

- [x] Repository is **public** and a fork of the starter project
- [x] Main README filled in
- [x] Code pushed and runs, live at https://unitybonu.github.io/phishquest/
- [x] [prototype/README.md](prototype/README.md) has working setup steps
- [ ] [devpost/README.md](devpost/README.md) write-up copied to Devpost
- [x] Demo video recorded and uploaded: https://youtu.be/yoQi5CDCmW0
- [ ] All links work in incognito mode
- [ ] Submitted on Devpost **before the deadline** (Dec 31, 2026, 11:45 PM EST)

---

<p align="center">Made for <strong>305 CodeFest</strong>, December 2026 · Built on the Hack University starter project</p>
