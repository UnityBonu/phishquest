// quiz.js — the "Phish or Legit?" game
//
// How the game works:
// 1. Shuffle the messages and show the first one.
// 2. The player clicks "Phish" or "Legit".
// 3. We check the answer, highlight the red flags and explain why.
// 4. "Next" shows the next message. After the last one we show the results.

import { scenarios } from "./scenarios.js";
import { getBestScore, saveBestScore } from "./storage.js";

// ---------- Game state: everything that changes while playing ----------
let messages = []; // the shuffled list for this game
let current = 0; // index of the message on screen (0 = first)
let score = 0; // correct answers
let streak = 0; // correct answers in a row right now
let bestStreak = 0; // longest streak in this game
let mistakes = []; // messages the player got wrong, for the review at the end

// ---------- Find the elements on the page once ----------
const gameEl = document.querySelector("#game");
const resultsEl = document.querySelector("#results");
const counterEl = document.querySelector("#question-counter");
const scoreEl = document.querySelector("#score");
const progressEl = document.querySelector("#progress-bar");
const channelEl = document.querySelector("#message-channel");
const senderEl = document.querySelector("#message-sender");
const textEl = document.querySelector("#message-text");
const phishBtn = document.querySelector("#btn-phish");
const legitBtn = document.querySelector("#btn-legit");
const feedbackEl = document.querySelector("#feedback");
const nextBtn = document.querySelector("#btn-next");
const againBtn = document.querySelector("#btn-again");
const cardEl = document.querySelector("#message-card");
const reviewEl = document.querySelector("#result-review");
const reviewListEl = document.querySelector("#review-list");

const CHANNEL_NAMES = { sms: "SMS", email: "Email", telegram: "Telegram" };

// Returns a new array in random order (Fisher–Yates shuffle)
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------- Start or restart the game ----------
// moveFocus is false on the first page load, so we don't jump over
// the menu and the skip link before the player has done anything.
function startGame(moveFocus = true) {
  messages = shuffle(scenarios);
  current = 0;
  score = 0;
  streak = 0;
  bestStreak = 0;
  mistakes = [];

  resultsEl.hidden = true;
  gameEl.hidden = false;
  showMessage(moveFocus);
}

// ---------- Show the current message ----------
function showMessage(moveFocus = true) {
  const message = messages[current];

  channelEl.textContent = CHANNEL_NAMES[message.channel];
  senderEl.textContent = message.sender;
  textEl.textContent = message.text; // plain text, no highlights yet

  counterEl.textContent = `Question ${current + 1} / ${messages.length}`;
  scoreEl.textContent = `Score: ${score}`;
  progressEl.style.width = `${(current / messages.length) * 100}%`;

  // Reset the buttons and the feedback box
  feedbackEl.innerHTML = "";
  feedbackEl.className = "feedback";
  phishBtn.disabled = false;
  legitBtn.disabled = false;
  phishBtn.classList.remove("is-chosen");
  legitBtn.classList.remove("is-chosen");
  nextBtn.hidden = true;

  // Move focus to the new message, so screen readers read it out loud
  // and keyboard players can press Tab once to reach the answer buttons.
  if (moveFocus) cardEl.focus();
}

// ---------- Highlight the red flags inside the message text ----------
// We build the text piece by piece with DOM methods (not innerHTML),
// so a message can never inject HTML into our page.
function highlightRedFlags(message) {
  textEl.textContent = "";
  let rest = message.text;

  // Find every red flag in the text and sort them by position
  const found = message.redFlags
    .map((flag, i) => ({ number: i + 1, part: flag.part, at: message.text.indexOf(flag.part) }))
    .filter((flag) => flag.at !== -1)
    .sort((a, b) => a.at - b.at);

  let position = 0;
  for (const flag of found) {
    // Normal text before the red flag
    textEl.append(message.text.slice(position, flag.at));

    // The red flag itself, inside a <mark> with its number
    const mark = document.createElement("mark");
    mark.textContent = flag.part;
    mark.dataset.flag = flag.number;
    textEl.append(mark);

    position = flag.at + flag.part.length;
  }
  // Normal text after the last red flag
  textEl.append(message.text.slice(position));
}

// ---------- Check the player's answer ----------
function answer(playerSaysPhish) {
  const message = messages[current];
  const correct = playerSaysPhish === message.isPhish;

  if (correct) {
    score++;
    streak++;
    bestStreak = Math.max(bestStreak, streak);
  } else {
    streak = 0;
    mistakes.push(message);
  }
  scoreEl.textContent = `Score: ${score}`;

  // Lock the answer buttons so the player can't answer twice
  phishBtn.disabled = true;
  legitBtn.disabled = true;
  (playerSaysPhish ? phishBtn : legitBtn).classList.add("is-chosen");

  // Headline: right or wrong, and what the message really was
  const verdict = message.isPhish ? "phish" : "legit";
  const headline = document.createElement("p");
  headline.className = "feedback-title";
  headline.textContent = correct
    ? `Correct. This one is ${verdict}.`
    : `Not quite. This one is ${verdict}.`;
  feedbackEl.append(headline);
  feedbackEl.classList.add(correct ? "is-correct" : "is-wrong");

  if (message.isPhish) {
    // Show the numbered red flags in the text and explain each one
    highlightRedFlags(message);
    const list = document.createElement("ol");
    list.className = "flag-list";
    for (const flag of message.redFlags) {
      const item = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = `"${flag.part}"`;
      item.append(strong, ` — ${flag.why}`);
      list.append(item);
    }
    feedbackEl.append(list);
  } else {
    const why = document.createElement("p");
    why.textContent = message.whySafe;
    feedbackEl.append(why);
  }

  if (streak >= 3) {
    const fire = document.createElement("p");
    fire.className = "streak";
    fire.textContent = `🔥 ${streak} in a row!`;
    feedbackEl.append(fire);
  }

  // Show the "Next" button and move the keyboard focus to it
  nextBtn.textContent = current === messages.length - 1 ? "See my results" : "Next message";
  nextBtn.hidden = false;
  nextBtn.focus();
}

// ---------- Go to the next message, or finish ----------
function next() {
  current++;
  if (current < messages.length) {
    showMessage();
  } else {
    showResults();
  }
}

// ---------- Results screen ----------
function showResults() {
  gameEl.hidden = true;
  resultsEl.hidden = false;
  progressEl.style.width = "100%";

  const total = messages.length;
  document.querySelector("#result-score").textContent = `You scored ${score} / ${total}`;

  let message;
  if (score === total) message = "Perfect! Scammers have no chance with you.";
  else if (score >= total * 0.7) message = "Great job! Just a few traps got you.";
  else if (score >= total * 0.4) message = "Not bad! Read the red flags and try again.";
  else message = "Scammers are tricky. Check the Learn page and try again!";
  document.querySelector("#result-message").textContent = message;

  // Badges the player earned in this game
  const badges = [];
  if (score === total) badges.push("🏆 Perfect Score");
  if (score >= total * 0.8) badges.push("🦅 Sharp Eye");
  if (bestStreak >= 5) badges.push(`🔥 Streak x${bestStreak}`);
  if (badges.length === 0) badges.push("🌱 Getting Started");

  const badgesEl = document.querySelector("#result-badges");
  badgesEl.innerHTML = "";
  for (const name of badges) {
    const li = document.createElement("li");
    li.className = "badge";
    li.textContent = name;
    badgesEl.append(li);
  }

  // Review: the messages the player got wrong, with the main lesson
  reviewListEl.innerHTML = "";
  for (const missed of mistakes) {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${missed.isPhish ? "Phish" : "Legit"} · ${missed.sender}: `;
    const lesson = missed.isPhish ? missed.redFlags[0].why : missed.whySafe;
    li.append(strong, lesson);
    reviewListEl.append(li);
  }
  reviewEl.hidden = mistakes.length === 0;

  // Best score saved in the browser
  const isRecord = saveBestScore(score);
  document.querySelector("#result-best").textContent = isRecord
    ? "🎉 New personal best!"
    : `Your best score: ${getBestScore()} / ${total}`;

  document.querySelector("#result-score").focus();
}

// ---------- Connect the buttons to the functions ----------
phishBtn.addEventListener("click", () => answer(true));
legitBtn.addEventListener("click", () => answer(false));
nextBtn.addEventListener("click", next);
againBtn.addEventListener("click", () => startGame());

startGame(false);
