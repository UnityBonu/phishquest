// fx.js — small animation helpers
//
// Rule for every animation on the site: if the player asked their system
// for less motion (prefers-reduced-motion), we show the end result at once.
// CSS animations are switched off in base.css; this file does the same for
// the animations we run from JavaScript.

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Counts a number up: 0 → 120 over ~0.8s
export function countUp(el, to, { from = 0, duration = 800, format = (n) => String(n) } = {}) {
  if (reducedMotion() || to === from) {
    el.textContent = format(to);
    return;
  }
  const start = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3); // fast at first, slow at the end
    el.textContent = format(Math.round(from + (to - from) * eased));
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Restarts a CSS animation class, even if it is already on the element
export function replay(el, className) {
  el.classList.remove(className);
  void el.offsetWidth; // forces the browser to notice the removal
  el.classList.add(className);
}

// "+25" that floats up from an element and fades away
export function floatText(anchor, text, className = "") {
  if (reducedMotion()) return;
  const tag = document.createElement("span");
  tag.className = `float-text ${className}`;
  tag.textContent = text;
  tag.setAttribute("aria-hidden", "true");
  anchor.append(tag);
  tag.addEventListener("animationend", () => tag.remove());
}

// Confetti in the brand colors, drawn on a canvas over the whole page
export function confetti({ pieces = 120 } = {}) {
  if (reducedMotion()) return;
  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  ctx.scale(ratio, ratio);

  const colors = ["#3b2be0", "#d81b5e", "#08785a", "#ffd83d", "#17123b"];
  const bits = Array.from({ length: pieces }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 200,
    y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 14 - 4,
    size: 6 + Math.random() * 6,
    spin: Math.random() * Math.PI,
    turn: (Math.random() - 0.5) * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const start = performance.now();
  function frame(now) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of bits) {
      b.vy += 0.35; // gravity
      b.vx *= 0.99;
      b.x += b.vx;
      b.y += b.vy;
      b.spin += b.turn;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.spin);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      ctx.restore();
    }
    if (now - start < 2600) requestAnimationFrame(frame);
    else canvas.remove();
  }
  requestAnimationFrame(frame);
}

// Text that "decodes" from random letters into the final text.
// Screen readers get the final text at once (see the aria-hidden span).
export function scramble(el, finalText, duration = 600) {
  if (reducedMotion()) {
    el.textContent = finalText;
    return;
  }
  const chars = "abcdefghijkmnpqrstuvwxyz23456789-#!";
  const start = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const fixed = Math.floor(finalText.length * p);
    let out = finalText.slice(0, fixed);
    for (let i = fixed; i < finalText.length; i++) {
      out += finalText[i] === "-" ? "-" : chars[Math.floor(Math.random() * chars.length)];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Elements with class "reveal" fade and rise into view as you scroll.
// Children of a "reveal-stagger" parent come one after another.
export function setupReveal(root = document) {
  const items = root.querySelectorAll(".reveal");
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 },
  );
  items.forEach((el) => observer.observe(el));
}
