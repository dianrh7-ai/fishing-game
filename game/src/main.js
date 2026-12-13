// Mochi's Big Catch — boot, input and the frame loop.
// Keyboard: SPACE cast/strike/reel, A/D move & follow, G golden bait,
// 1/2/3 buy gear, P pause, M mute. Mouse: hold/release does SPACE's job,
// and the shop rows and buttons are clickable.

import { newGame, update, pressAction, releaseCast, armGoldenBait, buyGear } from "./world.js";
import { draw, W, H } from "./render.js";
import { stageShot } from "./shots.js";
import { unlockAudio, setMuted, isMuted } from "./sound.js";
import { TIPS } from "./data.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261213);
const state = newGame(seed);
const shot = params.get("shot");
if (shot) stageShot(state, shot);

const keys = { left: false, right: false, reel: false };
let spaceHeld = false;
let mouseHeld = false;

function actionDown() {
  unlockAudio();
  if (state.phase === "reeling") { keys.reel = true; return; }
  pressAction(state);
}

function actionUp() {
  keys.reel = false;
  if (state.phase === "aim" && state.charging) releaseCast(state);
}

window.addEventListener("keydown", (event) => {
  const code = event.code;
  if (["Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(code)) {
    event.preventDefault();
  }
  if (event.repeat) return;
  unlockAudio();
  if (code === "KeyA" || code === "ArrowLeft") keys.left = true;
  if (code === "KeyD" || code === "ArrowRight") keys.right = true;
  if (code === "Space" || code === "Enter") {
    if (!spaceHeld) { spaceHeld = true; actionDown(); }
  }
  if (code === "KeyG") armGoldenBait(state);
  if (code === "Digit1") buyGear(state, "reel");
  if (code === "Digit2") buyGear(state, "line");
  if (code === "Digit3") buyGear(state, "lure");
  if (code === "KeyP" || code === "Escape") {
    if (state.phase !== "title" && state.phase !== "end") state.paused = !state.paused;
  }
  if (code === "KeyM") setMuted(!isMuted());
});

window.addEventListener("keyup", (event) => {
  const code = event.code;
  if (code === "KeyA" || code === "ArrowLeft") keys.left = false;
  if (code === "KeyD" || code === "ArrowRight") keys.right = false;
  if (code === "Space" || code === "Enter") {
    spaceHeld = false;
    if (!mouseHeld) actionUp();
  }
});

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

// Shop rows live in the right panel; clicking one buys that gear.
function shopRowAt(pos) {
  if (pos.x < 946) return null;
  const shopY = 84 + 5 * 62 + 14;
  for (let i = 0; i < 3; i++) {
    const gy = shopY + 50 + i * 52;
    if (pos.y >= gy && pos.y <= gy + 46) return ["reel", "line", "lure"][i];
  }
  return null;
}

canvas.addEventListener("mousedown", (event) => {
  unlockAudio();
  const pos = canvasPos(event);
  const gearId = shopRowAt(pos);
  if (gearId && (state.phase === "aim" || state.phase === "caught")) {
    buyGear(state, gearId);
    return;
  }
  mouseHeld = true;
  actionDown();
});

window.addEventListener("mouseup", () => {
  if (mouseHeld) {
    mouseHeld = false;
    if (!spaceHeld) actionUp();
  }
});

canvas.addEventListener("touchstart", (event) => {
  event.preventDefault();
  unlockAudio();
  mouseHeld = true;
  actionDown();
}, { passive: false });
canvas.addEventListener("touchend", (event) => {
  event.preventDefault();
  mouseHeld = false;
  if (!spaceHeld) actionUp();
}, { passive: false });

// Rotating tip line under the canvas.
const tipEl = document.getElementById("tip");
let tipIndex = 0;
function rotateTip() {
  if (tipEl) tipEl.textContent = "💡 " + TIPS[tipIndex % TIPS.length];
  tipIndex += 1;
}
rotateTip();
setInterval(rotateTip, 5200);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(state, dt, keys);
  else state.time += dt * 0.25; // gentle idle motion for staged shots
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handle for the headless playtest harness (not used by the game itself).
window.__mochi = { state, pressAction, releaseCast, armGoldenBait, buyGear, keys, update };
