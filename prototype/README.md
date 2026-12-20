# ⚙️ Prototype Setup Guide

> **Fastest way:** just open the live site, nothing to install: **https://unitybonu.github.io/phishquest/**

PhishQuest is a static website: plain HTML, CSS and JavaScript with no build step, no backend and no API keys. You can run it on any computer in under a minute.

---

## 📋 Prerequisites

| Tool | Version | Needed for | Check with |
|------|---------|-----------|-----------|
| A modern browser | Chrome, Firefox, Safari or Edge | running the site | |
| Python | 3.x | a local web server (optional) | `python3 --version` |
| Node.js | 20+ | running the tests only | `node -v` |
| Git | any | cloning | `git --version` |

## 1️⃣ Clone the repository

```bash
git clone https://github.com/UnityBonu/phishquest.git
cd phishquest
```

## 2️⃣ Install dependencies

None. There is nothing to install.

## 3️⃣ Environment variables

None. PhishQuest uses no API keys and sends no data to any server.

## 4️⃣ Run the project

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. (Any static server works, for example `npx serve`.)

## 5️⃣ Try it out (30 seconds)

1. Click **Start playing** and pick **Easy**. Decide **Phish** or **Legit** for a message and read the highlighted red flags.
2. Open **Checker**, tap the **Bank SMS** example and press **Check**. You will see 4 red flags marked inside the message.
3. Switch the language to **RU** or **KY** in the header. The whole site, including the game, changes language.

## 🧪 Run the tests

```bash
npm test
```

This runs 125 unit tests with Node's built-in test runner. No `npm install` is needed. The same tests run on GitHub Actions for every push and pull request.

## 🛟 If something doesn't work

- **The page is blank when opened from a file:** some browsers block JavaScript modules on `file://`. Use the local server from step 4 or the live site.
- **Progress disappeared:** progress is saved in your browser's local storage. Private windows clear it when closed.
