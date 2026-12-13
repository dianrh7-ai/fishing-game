// Mochi's Big Catch — all canvas drawing.
// Readability first: a big cat, a big fish, a big tension meter, and a
// catch log / market panel that is always on screen.

import { SPECIES, GEAR, CATS, TARGET_SCORE, SESSION_SECONDS } from "./data.js";
import { comboMultiplier, speciesFound, currentWeather } from "./world.js";
import { isMuted } from "./sound.js";

export const W = 1280;
export const H = 720;
const PANEL_X = 928;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color = "#fff", align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function outlined(ctx, str, x, y, size, color, align = "center") {
  ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(4, size / 7);
  ctx.strokeStyle = "rgba(30,20,60,0.85)";
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// ---------------------------------------------------------------- cats
export function drawCat(ctx, x, y, s, cat, pose = "sit", t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const bob = Math.sin(t * 2.2 + x * 0.01) * 1.6;
  ctx.translate(0, bob);
  // tail
  ctx.strokeStyle = cat.fur;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-26, 34);
  ctx.quadraticCurveTo(-58, 26 + Math.sin(t * 3) * 6, -52, -6);
  ctx.stroke();
  ctx.strokeStyle = cat.stripe;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-54, 2);
  ctx.lineTo(-52, -8);
  ctx.stroke();
  // body
  ctx.fillStyle = cat.fur;
  ctx.beginPath();
  ctx.ellipse(0, 18, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cat.cream;
  ctx.beginPath();
  ctx.ellipse(4, 28, 20, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  // feet
  ctx.fillStyle = cat.cream;
  ctx.beginPath(); ctx.ellipse(-16, 47, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, 47, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  // arm reaching for the rod
  ctx.strokeStyle = cat.fur;
  ctx.lineWidth = 13;
  ctx.beginPath();
  if (pose === "fish") { ctx.moveTo(18, 8); ctx.lineTo(48, -12); }
  else if (pose === "cheer") { ctx.moveTo(18, 4); ctx.lineTo(44, -34); }
  else { ctx.moveTo(18, 12); ctx.lineTo(34, 34); }
  ctx.stroke();
  ctx.fillStyle = cat.cream;
  ctx.beginPath();
  const paw = pose === "fish" ? [50, -13] : pose === "cheer" ? [46, -36] : [36, 36];
  ctx.arc(paw[0], paw[1], 8, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.fillStyle = cat.fur;
  ctx.beginPath();
  ctx.arc(2, -26, 30, 0, Math.PI * 2);
  ctx.fill();
  // ears
  for (const side of [-1, 1]) {
    ctx.fillStyle = cat.fur;
    ctx.beginPath();
    ctx.moveTo(2 + side * 24, -44);
    ctx.lineTo(2 + side * 30, -72);
    ctx.lineTo(2 + side * 4, -52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.moveTo(2 + side * 20, -48);
    ctx.lineTo(2 + side * 25, -64);
    ctx.lineTo(2 + side * 9, -52);
    ctx.closePath();
    ctx.fill();
  }
  // forehead stripes
  ctx.strokeStyle = cat.stripe;
  ctx.lineWidth = 4;
  for (const dx of [-11, 0, 11]) {
    ctx.beginPath();
    ctx.moveTo(2 + dx, -54);
    ctx.lineTo(2 + dx, -44);
    ctx.stroke();
  }
  // muzzle + nose + mouth
  ctx.fillStyle = cat.cream;
  ctx.beginPath();
  ctx.ellipse(8, -14, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e11d48";
  ctx.beginPath();
  ctx.moveTo(12, -20); ctx.lineTo(20, -20); ctx.lineTo(16, -14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(11, -12, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.arc(21, -12, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // eyes
  ctx.fillStyle = "#1e293b";
  ctx.beginPath(); ctx.ellipse(-8, -30, 4.4, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, -30, 4.4, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(-6.6, -32.4, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(19.4, -32.4, 1.7, 0, Math.PI * 2); ctx.fill();
  // whiskers
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  for (const dy of [-4, 1, 6]) {
    ctx.beginPath(); ctx.moveTo(20, -16 + dy); ctx.lineTo(44, -19 + dy * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -16 + dy); ctx.lineTo(-28, -19 + dy * 1.7); ctx.stroke();
  }
  // scarf
  ctx.fillStyle = cat.scarf;
  rr(ctx, -24, -4, 54, 13, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, 6); ctx.lineTo(34, 6); ctx.lineTo(30, 30); ctx.lineTo(20, 26);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- fish
export function drawFish(ctx, x, y, s, sp, flip = 1, t = 0, silhouette = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * flip, s);
  const wag = Math.sin(t * 7 + x * 0.02) * 0.16;
  const body = silhouette ? "#1e3a5f" : sp.body;
  const belly = silhouette ? "#274b73" : sp.belly;
  const fin = silhouette ? "#16283f" : sp.fin;
  const stripe = silhouette ? "#16283f" : sp.stripe;
  // tail
  ctx.fillStyle = fin;
  ctx.save();
  ctx.translate(-52, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-34, -26); ctx.lineTo(-26, 0); ctx.lineTo(-34, 26);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // body
  const grad = ctx.createLinearGradient(0, -34, 0, 34);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(15,40,70,0.35)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // dorsal fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-26, -24); ctx.quadraticCurveTo(2, -46, 26, -22);
  ctx.quadraticCurveTo(0, -16, -26, -24);
  ctx.fill();
  // patterns
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 31, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = stripe;
  if (sp.pattern === "bands" || sp.pattern === "jagged") {
    for (const bx of [-34, -12, 10]) {
      ctx.beginPath();
      ctx.moveTo(bx, -32); ctx.lineTo(bx + 11, -32); ctx.lineTo(bx + 4, 32); ctx.lineTo(bx - 7, 32);
      ctx.closePath(); ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    }
  } else if (sp.pattern === "dots" || sp.pattern === "crystal") {
    for (const [dx, dy, r] of [[-36, -8, 6], [-16, 8, 7], [2, -12, 5], [16, 10, 6], [-2, 16, 4]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
    }
  } else if (sp.pattern === "patches" || sp.pattern === "scales") {
    for (const [dx, dy, r] of [[-30, -10, 15], [6, 12, 17], [30, -14, 11]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.62, 0.4, 0, Math.PI * 2);
      ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
    }
  } else if (sp.pattern === "wave") {
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = -52 + i * 4.4;
      const py = Math.sin(i * 0.85) * 11;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.globalAlpha = 0.65; ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  // pectoral fin
  ctx.fillStyle = fin;
  ctx.save();
  ctx.translate(16, 12);
  ctx.rotate(0.5 + wag);
  ctx.beginPath();
  ctx.ellipse(0, 10, 9, 17, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // gill + eye + mouth
  ctx.strokeStyle = "rgba(15,40,70,0.4)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(30, 0, 19, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(40, -9, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.beginPath(); ctx.arc(42.5, -9, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(44, -11, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(52, 5, 6, -0.4, 1.5);
  ctx.stroke();
  if (sp.pattern === "whiskers" || sp.pattern === "crown" || sp.pattern === "captain") {
    ctx.strokeStyle = silhouette ? "#16283f" : "#fef3c7";
    ctx.lineWidth = 3;
    for (const dy of [-3, 4]) {
      ctx.beginPath(); ctx.moveTo(54, 4 + dy); ctx.lineTo(78, -2 + dy * 2.2); ctx.stroke();
    }
  }
  if (sp.pattern === "captain" && !silhouette) {
    // captain's hat, scar and gold trim — the legend reads at a glance
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath(); ctx.ellipse(34, -30, 26, 9, -0.12, 0, Math.PI * 2); ctx.fill();
    rr(ctx, 16, -52, 38, 24, 7); ctx.fill();
    ctx.fillStyle = "#f8fafc"; rr(ctx, 16, -36, 38, 8, 4); ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.arc(35, -44, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(30, -16); ctx.lineTo(44, -2); ctx.stroke();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-6, 4, 26, -0.7, 0.9); ctx.stroke();
  }
  if (sp.pattern === "crown" && !silhouette) {
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(24, -30); ctx.lineTo(28, -46); ctx.lineTo(36, -34);
    ctx.lineTo(44, -48); ctx.lineTo(50, -32); ctx.lineTo(54, -30);
    ctx.lineTo(52, -24); ctx.lineTo(26, -24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e11d48";
    ctx.beginPath(); ctx.arc(39, -30, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- scene
function drawScene(ctx, state) {
  const t = state.time;
  const dayFrac = 1 - state.timeLeft / SESSION_SECONDS;
  // sunset sky, deepening as the session runs out
  const weatherId = currentWeather(state).id;
  const sky = ctx.createLinearGradient(0, 0, 0, 450);
  if (weatherId === "storm") {
    sky.addColorStop(0, "#111827"); sky.addColorStop(0.45, "#374151");
    sky.addColorStop(0.78, "#6d28d9"); sky.addColorStop(1, "#9a3412");
  } else if (weatherId === "rain") {
    sky.addColorStop(0, "#334155"); sky.addColorStop(0.45, "#7e5a8a");
    sky.addColorStop(0.78, "#c2703d"); sky.addColorStop(1, "#d97706");
  } else {
    sky.addColorStop(0, dayFrac > 0.75 ? "#312e81" : "#7c3aed");
    sky.addColorStop(0.45, "#db2777");
    sky.addColorStop(0.78, "#f97316");
    sky.addColorStop(1, "#fbbf24");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_X, 452);
  // sun sinking
  const sunY = 300 + dayFrac * 105;
  const glow = ctx.createRadialGradient(690, sunY, 10, 690, sunY, 190);
  glow.addColorStop(0, "rgba(254,240,138,0.95)");
  glow.addColorStop(0.35, "rgba(251,191,36,0.55)");
  glow.addColorStop(1, "rgba(251,191,36,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(460, sunY - 200, 460, 400);
  ctx.fillStyle = "#fef08a";
  ctx.beginPath(); ctx.arc(690, sunY, 52, 0, Math.PI * 2); ctx.fill();
  // clouds
  ctx.fillStyle = weatherId === "sunny" ? "rgba(255,220,230,0.75)"
    : weatherId === "rain" ? "rgba(71,85,105,0.92)" : "rgba(31,41,55,0.96)";
  for (const [cx, cy, s] of [[150, 105, 1], [470, 72, 0.8], [790, 130, 1.15], [330, 168, 0.65]]) {
    const drift = ((t * 6 + cx) % 1050) - 60;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 23], [-34, 8, 21], [8, -13, 22]]) {
      ctx.beginPath();
      ctx.ellipse(drift + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // distant hills + lighthouse
  ctx.fillStyle = "#4c1d95";
  ctx.beginPath();
  ctx.moveTo(0, 452); ctx.lineTo(0, 392); ctx.quadraticCurveTo(180, 330, 360, 398);
  ctx.quadraticCurveTo(560, 352, 760, 404); ctx.quadraticCurveTo(860, 380, PANEL_X, 410);
  ctx.lineTo(PANEL_X, 452); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(858, 322, 22, 78);
  ctx.fillStyle = "#e11d48";
  ctx.fillRect(858, 338, 22, 13); ctx.fillRect(858, 364, 22, 13);
  ctx.beginPath(); ctx.moveTo(852, 322); ctx.lineTo(869, 300); ctx.lineTo(886, 322); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fde047";
  ctx.beginPath(); ctx.arc(869, 314, 6, 0, Math.PI * 2); ctx.fill();
  // water
  const water = ctx.createLinearGradient(0, 448, 0, H);
  water.addColorStop(0, "#0ea5e9");
  water.addColorStop(0.35, "#0369a1");
  water.addColorStop(1, "#082f49");
  ctx.fillStyle = water;
  ctx.fillRect(0, 448, PANEL_X, H - 448);
  // sun glitter path
  ctx.fillStyle = "rgba(254,240,138,0.5)";
  for (let i = 0; i < 26; i++) {
    const gy = 458 + i * 10;
    const gw = 26 + Math.sin(t * 3 + i * 1.7) * 16 + i * 1.6;
    ctx.fillRect(690 - gw / 2 + Math.sin(i * 7.3) * 14, gy, gw, 3.4);
  }
  // spot zone markers under the surface
  const zones = [
    { x: 520, label: "SUNNY SHALLOWS" },
    { x: 695, label: "DEEP CHANNEL" },
    { x: 845, label: "GOLDEN GROTTO" },
  ];
  ctx.strokeStyle = "rgba(186,230,253,0.35)";
  ctx.setLineDash([6, 8]);
  ctx.lineWidth = 2;
  for (const zx of [608, 778]) {
    ctx.beginPath(); ctx.moveTo(zx, 452); ctx.lineTo(zx, 700); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const z of zones) text(ctx, z.label, z.x, 690, 15, "rgba(224,242,254,0.85)", "center", 900);
  // underwater silhouettes + plants + bubbles
  const swimmers = [
    [540, 560, 0.55, 1], [700, 610, 0.7, -1], [830, 545, 0.8, 1], [625, 645, 0.5, 1],
  ];
  swimmers.forEach(([sx, sy, ss, flip], i) => {
    const driftX = sx + Math.sin(t * 0.5 + i * 2.1) * 26 * flip;
    drawFish(ctx, driftX, sy + Math.sin(t * 1.3 + i) * 6, ss, SPECIES[i * 2 + 1], flip, t + i, true);
  });
  ctx.strokeStyle = "#0d9488";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (const px of [470, 600, 745, 880, 905]) {
    ctx.beginPath();
    ctx.moveTo(px, 720);
    ctx.quadraticCurveTo(px + Math.sin(t * 1.6 + px) * 14, 665, px + Math.sin(t * 1.6 + px + 1) * 20, 622);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(224,242,254,0.65)";
  for (let i = 0; i < 18; i++) {
    const bx = 450 + ((i * 97) % 450);
    const by = 700 - ((t * 26 + i * 53) % 235);
    ctx.beginPath(); ctx.arc(bx, by, 2.4 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  // surface waves
  ctx.strokeStyle = "rgba(224,242,254,0.8)";
  ctx.lineWidth = 3;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= PANEL_X; x += 16) {
      const y = 452 + row * 13 + Math.sin(x * 0.045 + t * 2.6 + row * 1.8) * 3.4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.75 - row * 0.2;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  drawDock(ctx, state);
}

function drawDock(ctx, state) {
  const t = state.time;
  // posts
  ctx.fillStyle = "#6b3f22";
  for (const px of [36, 150, 264, 378]) ctx.fillRect(px, 430, 20, 190);
  // planks
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? "#a16207" : "#b45309";
    rr(ctx, 8 + i * 63, 416, 58, 24, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(8 + i * 63, 434, 58, 4);
  }
  ctx.fillStyle = "#78350f";
  ctx.fillRect(0, 440, 448, 10);
  // bucket of caught fish + lantern
  ctx.fillStyle = "#0369a1";
  ctx.beginPath();
  ctx.moveTo(58, 382); ctx.lineTo(112, 382); ctx.lineTo(104, 418); ctx.lineTo(66, 418);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(58, 382, 54, 8);
  if (state.catches.length) {
    const last = state.catches[state.catches.length - 1];
    drawFish(ctx, 85, 376, 0.42, last.species, 1, t);
  }
  text(ctx, `${state.catches.length} caught`, 85, 368, 15, "#fff", "center", 900);
  ctx.fillStyle = "#451a03";
  ctx.fillRect(404, 352, 6, 64);
  const lampGlow = ctx.createRadialGradient(407, 344, 4, 407, 344, 58);
  lampGlow.addColorStop(0, "rgba(253,224,71,0.9)");
  lampGlow.addColorStop(1, "rgba(253,224,71,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(345, 282, 124, 124);
  ctx.fillStyle = "#fde047";
  rr(ctx, 394, 330, 26, 30, 6); ctx.fill();
  ctx.strokeStyle = "#451a03"; ctx.lineWidth = 3;
  rr(ctx, 394, 330, 26, 30, 6); ctx.stroke();
  // the audience: Kiko, Suki, Tama watch from the dock
  drawCat(ctx, 138, 372, 0.62, CATS[1], "sit", t + 1);
  drawCat(ctx, 196, 378, 0.56, CATS[2], state.phase === "caught" ? "cheer" : "sit", t + 2);
  drawCat(ctx, 34, 316, 0.46, CATS[3], "sit", t + 3);
  // Mochi, big and centre-left
  const mochiX = 300 + state.dockX * 55;
  const pose = state.phase === "caught" || state.phase === "end" ? "cheer" : "fish";
  drawCat(ctx, mochiX, 352, 1.18, CATS[0], pose, t);
  text(ctx, "MOCHI", mochiX, 448, 16, "#fff", "center", 900);
  drawRodAndLine(ctx, state, mochiX);
}

function rodTip(state, mochiX) {
  const bend = state.phase === "reeling" && state.fish
    ? Math.min(46, state.fish.tension * 0.42)
    : state.charging ? state.power * 26 : 8;
  return { x: mochiX + 150, y: 238 + bend };
}

function drawRodAndLine(ctx, state, mochiX) {
  const tip = rodTip(state, mochiX);
  const handX = mochiX + 56;
  const handY = 336;
  // rod
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 22);
  ctx.quadraticCurveTo(handX + 70, handY - 62, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(handX + 44, handY - 42);
  ctx.quadraticCurveTo(handX + 96, handY - 66, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#334155";
  ctx.beginPath(); ctx.arc(handX + 6, handY + 12, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.arc(handX + 6, handY + 12, 6, 0, Math.PI * 2); ctx.fill();

  let target = null;
  if (state.phase === "casting" && state.cast) target = state.cast;
  else if (state.bobber) target = { x: state.bobber.x, y: state.bobber.y + state.bobber.dip * 7 };
  else if (state.phase === "reeling" && state.fish) target = fishScreenPos(state);
  else if (state.phase === "aim") target = { x: tip.x + 14, y: tip.y + 52 + Math.sin(state.time * 2.4) * 5 };
  if (!target) return;
  const taut = state.phase === "reeling";
  ctx.strokeStyle = taut && state.fish && state.fish.tension > 78 ? "#f87171" : "rgba(248,250,252,0.92)";
  ctx.lineWidth = taut ? 3 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = taut ? 6 : 42;
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag * 0.4, target.x, target.y);
  ctx.stroke();
  if (state.phase === "aim" || state.phase === "casting") drawBobber(ctx, target.x, target.y, state.baitArmed);
  if (state.bobber && state.phase !== "reeling") {
    drawBobber(ctx, target.x, target.y, state.baitArmed);
    // ripple rings
    ctx.strokeStyle = "rgba(224,242,254,0.75)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 2; i++) {
      const r = 16 + ((state.time * 26 + i * 17) % 34);
      ctx.globalAlpha = 1 - r / 55;
      ctx.beginPath();
      ctx.ellipse(target.x, state.bobber.y + 5, r, r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  if (state.phase === "bite") {
    const pulse = 1 + Math.sin(state.time * 16) * 0.14;
    outlined(ctx, "!", target.x, target.y - 74, 92 * pulse, "#fde047");
    outlined(ctx, "BITE!", target.x, target.y - 128, 40, "#fff");
  }
}

function drawBobber(ctx, x, y, golden) {
  ctx.fillStyle = golden ? "#fde047" : "#ef4444";
  ctx.beginPath(); ctx.arc(x, y, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.stroke();
  if (golden) outlined(ctx, "✨", x + 20, y - 18, 24, "#fde047");
}

export function fishScreenPos(state) {
  const fish = state.fish;
  const leapY = fish.leap > 0 ? Math.sin(Math.min(1, fish.leap) * Math.PI) * 88 : 0;
  return {
    x: fish.x,
    y: fish.y - leapY + Math.sin(state.time * 5) * 5,
    leap: fish.leap,
  };
}

function drawHookedFish(ctx, state) {
  if (state.phase !== "reeling" || !state.fish) return;
  const pos = fishScreenPos(state);
  const sp = state.fish.species;
  // splash ring where it thrashes
  ctx.strokeStyle = "rgba(224,242,254,0.85)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(pos.x, 462, 66 + Math.sin(state.time * 9) * 10, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  const tilt = state.fish.dir * -0.18 + (pos.leap > 0 ? -0.35 : 0);
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(tilt);
  drawFish(ctx, 0, 0, sp.size * 1.28, sp, state.fish.dir > 0 ? 1 : -1, state.time);
  ctx.restore();
  outlined(ctx, state.fish.isBoss ? `👑 ${sp.name}  ${state.fish.kg.toFixed(1)} kg`
      : `${sp.name}  ${state.fish.kg.toFixed(1)} kg`,
    pos.x, pos.y - (state.fish.isBoss ? 128 : 92), state.fish.isBoss ? 36 : 30,
    state.fish.isBoss ? "#fbbf24" : "#fff");
  // run-direction arrow: follow it with A / D
  const arrow = state.fish.dir < 0 ? "◀◀ FOLLOW A" : "FOLLOW D ▶▶";
  const ax = pos.x + state.fish.dir * 128;
  ctx.fillStyle = "rgba(8,47,73,0.82)";
  rr(ctx, ax - 76, pos.y - 26, 152, 40, 12); ctx.fill();
  text(ctx, arrow, ax, pos.y - 5, 21, "#7dd3fc", "center", 900);
  if (state.fish.surging > 0 && !state.banner) outlined(ctx, "⚠ IT'S RUNNING!", 626, 248, 40, "#f87171");
}

// ---------------------------------------------------------------- v2: weather / quests / boss
function drawWeatherFx(ctx, state) {
  const w = currentWeather(state);
  if (w.id === "sunny") return;
  const t = state.time;
  const storm = w.id === "storm";
  // rain streaks over the scene (deterministic from time, no state)
  ctx.strokeStyle = storm ? "rgba(191,219,254,0.75)" : "rgba(186,230,253,0.6)";
  ctx.lineWidth = storm ? 2.6 : 2;
  ctx.lineCap = "round";
  const drops = storm ? 130 : 85;
  const slant = storm ? 14 : 7;
  ctx.beginPath();
  for (let i = 0; i < drops; i++) {
    const x = ((i * 173) % 980) - 30 + Math.sin(i * 9.1) * 8;
    const y = ((i * 211 + t * (storm ? 780 : 560)) % 760) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - slant, y + (storm ? 30 : 22));
  }
  ctx.stroke();
  // rain rings on the water
  ctx.strokeStyle = "rgba(224,242,254,0.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = 430 + ((i * 149) % 480);
    const r = 4 + ((t * 30 + i * 13) % 16);
    ctx.globalAlpha = Math.max(0, 0.8 - r / 22);
    ctx.beginPath(); ctx.ellipse(x, 462 + (i % 5) * 22, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (storm) {
    // periodic lightning flash + bolt
    const cycle = t % 4.7;
    if (cycle < 0.14) {
      ctx.fillStyle = "rgba(254,249,195,0.34)";
      ctx.fillRect(0, 0, PANEL_X, 452);
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      let bx = 760 + Math.sin(Math.floor(t / 4.7) * 7.3) * 90, by = 58;
      ctx.moveTo(bx, by);
      for (const [dx, dy] of [[-26, 62], [18, 8], [-34, 78], [22, 10], [-20, 66]]) {
        bx += dx; by += dy; ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }
    // wind-blown waves
    ctx.strokeStyle = "rgba(224,242,254,0.9)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 420; x <= PANEL_X; x += 14) {
      const y = 450 + Math.sin(x * 0.06 + t * 5) * 6;
      if (x === 420) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawQuestBoard(ctx, state) {
  if (["title", "end", "caught"].includes(state.phase)) return;
  const x = 14, y = 86, w = 308, h = 186;
  ctx.fillStyle = "rgba(30,16,64,0.9)";
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, "📜 QUEST BOARD", x + 16, y + 24, 23, "#4ade80", "left", 900);
  text(ctx, `${state.questsCompleted.length} done`, x + w - 14, y + 24, 17, "#bbf7d0", "right", 900);
  state.quests.forEach((q, i) => {
    const qy = y + 48 + i * 46;
    const frac = q.target ? Math.min(1, q.progress / q.target) : 1;
    text(ctx, q.label, x + 16, qy + 8, q.label.length > 26 ? 14 : 16.5, "#fff", "left", 900);
    const reward = [q.rewardCoins ? `🪙${q.rewardCoins}` : "", q.rewardTime ? `⏰+${q.rewardTime}s` : ""]
      .filter(Boolean).join(" ");
    if (reward) text(ctx, reward, x + w - 14, qy + 8, 15, "#fcd34d", "right", 900);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    rr(ctx, x + 16, qy + 20, w - 110, 13, 7); ctx.fill();
    ctx.fillStyle = frac >= 1 ? "#4ade80" : "#38bdf8";
    if (frac > 0) { rr(ctx, x + 16, qy + 20, Math.max(14, (w - 110) * frac), 13, 7); ctx.fill(); }
    text(ctx, `${q.progress}/${q.target}`, x + w - 14, qy + 27, 16, "#e0f2fe", "right", 900);
  });
}

function drawBossBar(ctx, state) {
  if (state.phase !== "reeling" || !state.fish || !state.fish.isBoss) return;
  const x = 164, y = 492, w = 600;
  ctx.fillStyle = "rgba(69,26,3,0.92)";
  rr(ctx, x - 16, y - 34, w + 32, 76, 16); ctx.fill();
  ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
  rr(ctx, x - 16, y - 34, w + 32, 76, 16); ctx.stroke();
  outlined(ctx, "👑 OLD CAPTAIN CARP — LEGENDARY", x + w / 2, y - 16, 24, "#fbbf24");
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  rr(ctx, x, y + 2, w, 26, 10); ctx.fill();
  const frac = Math.max(0, state.fish.stamina / state.fish.maxStamina);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#ef4444"); grad.addColorStop(0.55, "#f59e0b"); grad.addColorStop(1, "#fde047");
  ctx.fillStyle = grad;
  if (frac > 0) { rr(ctx, x, y + 2, Math.max(20, w * frac), 26, 10); ctx.fill(); }
  text(ctx, `STAMINA ${Math.ceil(state.fish.stamina)} / ${state.fish.maxStamina} — reel steady to drain him!`,
    x + w / 2, y + 16, 17, "#fff", "center", 900);
}

// ---------------------------------------------------------------- HUD
function drawHud(ctx, state) {
  ctx.fillStyle = "rgba(30,16,64,0.86)";
  rr(ctx, 14, 12, 900, 62, 16); ctx.fill();
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  const urgent = state.timeLeft <= 30 && state.phase !== "title" && state.phase !== "end";
  text(ctx, `⏰ ${mins}:${String(secs).padStart(2, "0")}`, 30, 44, 33,
    urgent ? "#f87171" : "#fff", "left", 900);
  text(ctx, `⭐ ${state.score}/${TARGET_SCORE}`, 172, 44, 28, "#fde047", "left", 900);
  text(ctx, `🪙 ${state.coins}`, 362, 44, 28, "#fcd34d", "left", 900);
  text(ctx, `✨x${state.goldenBait}${state.baitArmed ? "!" : ""}`, 468, 44, 22,
    state.baitArmed ? "#fde047" : "#e2e8f0", "left", 900);
  // weather chip: icon + phase, always readable
  const w = currentWeather(state);
  ctx.fillStyle = w.id === "sunny" ? "rgba(217,119,6,0.92)"
    : w.id === "rain" ? "rgba(2,105,161,0.95)" : "rgba(76,29,149,0.97)";
  rr(ctx, 528, 21, 184, 44, 12); ctx.fill();
  ctx.strokeStyle = w.color; ctx.lineWidth = 2.5;
  rr(ctx, 528, 21, 184, 44, 12); ctx.stroke();
  text(ctx, `${w.icon} ${w.label}`, 620, 44, w.label.length > 6 ? 19 : 23, "#fff", "center", 900);
  // combo chip: big and always on, so the streak system reads instantly
  const mult = comboMultiplier(state);
  ctx.fillStyle = state.streak >= 3 ? "#ea580c" : "rgba(255,255,255,0.14)";
  rr(ctx, 724, 21, 178, 44, 12); ctx.fill();
  if (state.streak >= 3) { ctx.strokeStyle = "#fdba74"; ctx.lineWidth = 2.5; rr(ctx, 724, 21, 178, 44, 12); ctx.stroke(); }
  text(ctx, state.streak >= 2 ? `🔥 COMBO x${mult} · ${state.streak}` : `🔥 streak ${state.streak}/3`,
    813, 44, 20, state.streak >= 2 ? "#fff" : "#cbd5e1", "center", 900);
  // score progress bar
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  rr(ctx, 172, 64, 180, 7, 4); ctx.fill();
  ctx.fillStyle = "#fde047";
  rr(ctx, 172, 64, 180 * Math.min(1, state.score / TARGET_SCORE), 7, 4); ctx.fill();
  // weather effect pill under the HUD (hidden on title/end overlays)
  if (!["title", "end"].includes(state.phase)) {
    ctx.fillStyle = "rgba(8,47,73,0.88)";
    rr(ctx, 338, 84, 576, 38, 19); ctx.fill();
    ctx.strokeStyle = w.color; ctx.lineWidth = 2;
    rr(ctx, 338, 84, 576, 38, 19); ctx.stroke();
    text(ctx, `${w.icon} ${w.label}: ${w.effect}`, 626, 104, 18.5, "#fff", "center", 900);
  }
}

function drawPanel(ctx, state) {
  ctx.fillStyle = "#1e1b4b";
  ctx.fillRect(PANEL_X, 0, W - PANEL_X, H);
  ctx.fillStyle = "#312e81";
  ctx.fillRect(PANEL_X, 0, 5, H);
  const x = PANEL_X + 18;
  const w = W - PANEL_X - 36;
  outlined(ctx, "🐟 CATCH LOG", PANEL_X + (W - PANEL_X) / 2, 34, 30, "#fde047");
  text(ctx, `${speciesFound(state)} / ${SPECIES.length} species  •  ${state.catches.length} fish`,
    PANEL_X + (W - PANEL_X) / 2, 64, 17, "#c7d2fe", "center", 800);
  // species album: 2 columns x 5 rows
  SPECIES.forEach((sp, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = x + col * (w / 2 + 4);
    const cy = 84 + row * 62;
    const cw = w / 2 - 4;
    const got = state.album[sp.id];
    ctx.fillStyle = got ? "rgba(253,224,71,0.16)" : "rgba(255,255,255,0.06)";
    rr(ctx, cx, cy, cw, 56, 10); ctx.fill();
    if (got) { ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; rr(ctx, cx, cy, cw, 56, 10); ctx.stroke(); }
    drawFish(ctx, cx + 30, cy + 28, 0.3, sp, 1, state.time, !got);
    text(ctx, got ? sp.name.replace(" Whiskerfish", " Whisker") : "???", cx + 60, cy + 19, 12.5, got ? "#fff" : "#94a3b8", "left", 900);
    text(ctx, got ? `x${got.count}  best ${got.bestKg.toFixed(1)}kg` : sp.zone,
      cx + 60, cy + 39, 12, got ? "#fcd34d" : "#64748b", "left", 700);
  });
  // market + gear shop
  const shopY = 84 + 5 * 62 + 14;
  outlined(ctx, "🛒 TACKLE SHOP", PANEL_X + (W - PANEL_X) / 2, shopY + 8, 26, "#7dd3fc");
  text(ctx, `market coins: 🪙 ${state.coins}  (fish sell on landing)`,
    PANEL_X + (W - PANEL_X) / 2, shopY + 34, 15, "#c7d2fe", "center", 700);
  GEAR.forEach((item, i) => {
    const gy = shopY + 50 + i * 52;
    const level = state.gear[item.id];
    const maxed = level >= item.max;
    const price = maxed ? null : item.prices[level];
    const afford = !maxed && state.coins >= price;
    ctx.fillStyle = afford ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.06)";
    rr(ctx, x, gy, w, 46, 10); ctx.fill();
    ctx.fillStyle = afford ? "#22c55e" : "#475569";
    rr(ctx, x + 8, gy + 8, 30, 30, 8); ctx.fill();
    text(ctx, item.key, x + 23, gy + 24, 19, "#fff", "center", 900);
    text(ctx, `${item.name}  ${"●".repeat(level)}${"○".repeat(item.max - level)}`,
      x + 48, gy + 16, 17, "#fff", "left", 900);
    text(ctx, item.blurb, x + 48, gy + 34, 13.5, "#a5b4fc", "left", 700);
    text(ctx, maxed ? "MAX" : `🪙 ${price}`, x + w - 10, gy + 24, 19,
      afford ? "#fde047" : "#94a3b8", "right", 900);
  });
  const dayValue = state.catches.reduce((sum, c) => sum + c.coins, 0);
  text(ctx, `today's catch sold for 🪙 ${dayValue}`,
    PANEL_X + (W - PANEL_X) / 2, H - 18, 16, "#fcd34d", "center", 800);
}

// ---------------------------------------------------------------- meters
function drawCastMeter(ctx, state) {
  if (state.phase !== "aim") return;
  const x = 190, y = 622, w = 560, h = 40;
  ctx.fillStyle = "rgba(8,47,73,0.85)";
  rr(ctx, x - 14, y - 42, w + 28, 96, 16); ctx.fill();
  text(ctx, state.charging ? "RELEASE TO CAST!" : "HOLD SPACE / CLICK — CAST POWER",
    x + w / 2, y - 20, 21, "#fff", "center", 900);
  // zone segments: shallows / deep / grotto
  const zones = [
    { to: 0.45, color: "#38bdf8", label: "SHALLOWS" },
    { to: 0.78, color: "#2563eb", label: "DEEP" },
    { to: 1.0, color: "#d97706", label: "GROTTO ✨" },
  ];
  let from = 0;
  for (const z of zones) {
    ctx.fillStyle = z.color;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(x + from * w, y, (z.to - from) * w, h);
    ctx.globalAlpha = 1;
    text(ctx, z.label, x + ((from + z.to) / 2) * w, y + h / 2, 16, "#fff", "center", 900);
    from = z.to;
  }
  if (state.power > 0) {
    ctx.fillStyle = "#fde047";
    ctx.fillRect(x, y + h - 9, state.power * w, 9);
    const nx = x + state.power * w;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(nx - 11, y - 8); ctx.lineTo(nx + 11, y - 8); ctx.lineTo(nx, y + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 3, y, 6, h);
  }
  ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
}

function drawTensionMeter(ctx, state) {
  if (state.phase !== "reeling" || !state.fish) return;
  const fish = state.fish;
  const x = 164, y = 596, w = 600, h = 46;
  ctx.fillStyle = "rgba(8,47,73,0.88)";
  rr(ctx, x - 16, y - 48, w + 32, 122, 16); ctx.fill();
  text(ctx, "LINE TENSION — REEL IN BURSTS, EASE OFF IN RED!",
    x + w / 2, y - 26, 19, "#fff", "center", 900);
  const zones = [
    { to: 0.55, color: "#22c55e", label: "SAFE" },
    { to: 0.8, color: "#facc15", label: "TIGHT" },
    { to: 1.0, color: "#ef4444", label: "SNAP!" },
  ];
  let from = 0;
  for (const z of zones) {
    ctx.fillStyle = z.color;
    ctx.fillRect(x + from * w, y, (z.to - from) * w, h);
    text(ctx, z.label, x + ((from + z.to) / 2) * w, y + h / 2, 19, "#fff", "center", 900);
    from = z.to;
  }
  const frac = Math.min(1, fish.tension / 100);
  const nx = x + frac * w;
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.moveTo(nx - 13, y - 10); ctx.lineTo(nx + 13, y - 10); ctx.lineTo(nx, y + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 4, y, 8, h);
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
  if (fish.tension >= 80) {
    outlined(ctx, "⚠ EASE OFF!", x + w / 2, y - 66, 34,
      Math.sin(state.time * 14) > 0 ? "#f87171" : "#fff");
  }
  // distance-to-dock bar
  const dy = y + h + 12;
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  rr(ctx, x, dy, w, 14, 7); ctx.fill();
  const closeness = 1 - fish.distance / fish.maxDistance;
  ctx.fillStyle = "#38bdf8";
  rr(ctx, x, dy, Math.max(14, closeness * w), 14, 7); ctx.fill();
  text(ctx, `🐟 ${fish.distance.toFixed(0)} m from the dock`, x + w / 2, dy + 7, 15, "#fff", "center", 900);
}

// ---------------------------------------------------------------- overlays
function drawBannerAndToast(ctx, state) {
  if (state.banner) {
    const a = Math.min(1, state.banner.t / 0.5);
    ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(30,16,64,0.92)";
    rr(ctx, 338, 130, 576, 88, 18); ctx.fill();
    ctx.strokeStyle = state.banner.color; ctx.lineWidth = 3.5;
    rr(ctx, 338, 130, 576, 88, 18); ctx.stroke();
    outlined(ctx, state.banner.text, 626, 163, 37, state.banner.color);
    text(ctx, state.banner.sub, 626, 196, 18.5, "#fff", "center", 800);
    ctx.globalAlpha = 1;
  }
  if (state.toast && state.phase !== "caught" && !(state.fish && state.fish.isBoss)) {
    ctx.fillStyle = "rgba(8,47,73,0.88)";
    rr(ctx, 214, 540, 500, 44, 14); ctx.fill();
    text(ctx, state.toast.text, 464, 563, 20, "#fff", "center", 900);
  } else if (["waiting", "casting", "bite"].includes(state.phase)) {
    ctx.fillStyle = "rgba(8,47,73,0.78)";
    rr(ctx, 214, 540, 500, 44, 14); ctx.fill();
    text(ctx, state.message, 464, 563, 20, "#fff", "center", 900);
  }
  for (const f of state.floaters) outlined(ctx, f.text, f.x, f.y, 44, f.color);
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.min(1, p.t * 1.8);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (state.paused) {
    ctx.fillStyle = "rgba(15,10,40,0.72)";
    ctx.fillRect(0, 0, PANEL_X, H);
    outlined(ctx, "⏸ PAUSED", 464, 330, 64, "#fff");
    text(ctx, "Press P to keep fishing", 464, 388, 24, "#c7d2fe", "center", 800);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = "rgba(30,16,64,0.45)";
  ctx.fillRect(0, 0, PANEL_X, H);
  outlined(ctx, "MOCHI'S", 464, 112, 78, "#fde047");
  outlined(ctx, "BIG CATCH", 464, 186, 96, "#fff");
  ctx.fillStyle = "#4c1d95";
  rr(ctx, 254, 228, 420, 44, 22); ctx.fill();
  ctx.strokeStyle = "#c4b5fd"; ctx.lineWidth = 3;
  rr(ctx, 254, 228, 420, 44, 22); ctx.stroke();
  text(ctx, "⛈️ STORM & LEGENDS 👑", 464, 251, 27, "#ede9fe", "center", 900);
  ctx.fillStyle = "rgba(8,47,73,0.9)";
  rr(ctx, 184, 300, 560, 196, 20); ctx.fill();
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3;
  rr(ctx, 184, 300, 560, 196, 20); ctx.stroke();
  const lines = [
    "🎯 Score 1600 pts before the sun sets (3:00)",
    "🌧️ Rain = fast bites • ⛈️ Storm = x1.5 points!",
    "📜 Finish quests for coins & bonus time",
    "👑 Old Captain Carp arrives — drain his stamina!",
    "Strike on the ❗, reel in bursts, dodge the RED",
    "Follow runs A / D • Golden bait G • Gear 1 2 3",
  ];
  lines.forEach((line, i) => text(ctx, line, 464, 332 + i * 28, 20.5, "#e0f2fe", "center", 800));
  const pulse = 1 + Math.sin(state.time * 4) * 0.03;
  ctx.save();
  ctx.translate(464, 562);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#16a34a";
  rr(ctx, -170, -34, 340, 68, 34); ctx.fill();
  ctx.strokeStyle = "#bbf7d0"; ctx.lineWidth = 4;
  rr(ctx, -170, -34, 340, 68, 34); ctx.stroke();
  text(ctx, "▶  START FISHING", 0, 2, 32, "#fff", "center", 900);
  ctx.restore();
  drawFish(ctx, 712, 604, 1.05, SPECIES[9], -1, state.time);
  outlined(ctx, "Golden Whiskerfish + Old Captain Carp await...", 640, 668, 20, "#fde047");
}

function drawCaught(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  ctx.fillStyle = "rgba(30,16,64,0.55)";
  ctx.fillRect(0, 0, PANEL_X, H);
  const cx = 464, cy = 330;
  ctx.fillStyle = "#fff7ed";
  rr(ctx, cx - 300, cy - 215, 600, 430, 26); ctx.fill();
  ctx.strokeStyle = c.species.id === "golden" ? "#f59e0b" : "#0ea5e9";
  ctx.lineWidth = 6;
  rr(ctx, cx - 300, cy - 215, 600, 430, 26); ctx.stroke();
  outlined(ctx, c.isBoss ? "👑 LEGENDARY CAUGHT!" : c.isNew ? "🎉 NEW SPECIES!" : "🎣 CAUGHT!",
    cx, cy - 168, 44, c.isBoss || c.isNew ? "#d97706" : "#0369a1");
  // sunburst behind the fish
  ctx.save();
  ctx.translate(cx, cy - 52);
  ctx.fillStyle = "rgba(253,224,71,0.5)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(150, -17); ctx.lineTo(150, 17);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  drawFish(ctx, cx, cy - 52, Math.min(c.species.size * 1.9, 2.15), c.species, 1, state.time);
  drawCat(ctx, cx - 228, cy + 58, 0.95, CATS[0], "cheer", state.time);
  outlined(ctx, c.species.name, cx + 30, cy + 62, 46, "#1e293b");
  text(ctx, `${c.kg.toFixed(2)} kg   •   +${c.points} pts${c.mult > 1 ? `  (combo x${c.mult})` : ""}${c.weatherMul > 1 ? "  (storm x1.5)" : ""}`,
    cx + 30, cy + 108, 27, "#b45309", "center", 900);
  text(ctx, `sold at market for 🪙 ${c.coins}   •   streak 🔥 ${state.streak}`,
    cx + 30, cy + 144, 22, "#475569", "center", 800);
  ctx.fillStyle = "#16a34a";
  rr(ctx, cx - 150, cy + 168, 300, 52, 26); ctx.fill();
  text(ctx, "SPACE — CAST AGAIN", cx, cy + 195, 23, "#fff", "center", 900);
}

function drawEnd(ctx, state) {
  ctx.fillStyle = "rgba(15,10,40,0.62)";
  ctx.fillRect(0, 0, PANEL_X, H);
  const cx = 464;
  ctx.fillStyle = "#1e1b4b";
  rr(ctx, cx - 330, 74, 660, 560, 26); ctx.fill();
  ctx.strokeStyle = state.won ? "#facc15" : "#38bdf8";
  ctx.lineWidth = 5;
  rr(ctx, cx - 330, 74, 660, 560, 26); ctx.stroke();
  outlined(ctx, state.won ? "🏆 SUNSET CHAMPION!" : "🌅 THE SUN HAS SET",
    cx, 128, 46, state.won ? "#fde047" : "#fff");
  text(ctx, state.won
    ? `You beat the ${TARGET_SCORE} target — Mochi eats like royalty tonight!`
    : `Target was ${TARGET_SCORE} — the golden one is still out there...`,
    cx, 168, 20, "#c7d2fe", "center", 800);
  drawCat(ctx, cx - 238, 258, 1.05, CATS[0], "cheer", state.time);
  drawCat(ctx, cx + 238, 268, 0.8, CATS[1], "cheer", state.time + 1);
  if (state.heaviest) {
    drawFish(ctx, cx, 256, Math.min(state.heaviest.species.size * 1.55, 1.75), state.heaviest.species, 1, state.time);
    text(ctx, `heaviest: ${state.heaviest.species.name} ${state.heaviest.kg.toFixed(2)} kg`,
      cx, 322, 20, "#fcd34d", "center", 900);
  }
  const dayValue = state.catches.reduce((sum, c) => sum + c.coins, 0);
  const rows = [
    ["⭐ Final score", `${state.score} / ${TARGET_SCORE}`],
    ["🐟 Fish caught", `${state.catches.length}`],
    ["📖 Species logged", `${speciesFound(state)} / ${SPECIES.length}`],
    ["📜 Quests completed", `${state.questsCompleted.length}`],
    ["🔥 Best streak", `${state.bestStreak}`],
    ["🪙 Market earnings", `${dayValue} coins`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 356 + i * 37;
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.1)";
    rr(ctx, cx - 250, y - 17, 500, 34, 9); ctx.fill();
    text(ctx, label, cx - 228, y + 1, 21, "#e0e7ff", "left", 800);
    text(ctx, value, cx + 228, y + 1, 23, "#fde047", "right", 900);
  });
  const pulse = 1 + Math.sin(state.time * 4) * 0.03;
  ctx.save();
  ctx.translate(cx, 592);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#16a34a";
  rr(ctx, -170, -30, 340, 60, 30); ctx.fill();
  text(ctx, "▶  FISH AGAIN", 0, 1, 29, "#fff", "center", 900);
  ctx.restore();
}

export function draw(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state);
  drawWeatherFx(ctx, state);
  drawHookedFish(ctx, state);
  if (state.phase === "reeling" && state.fish) {
    const tip = rodTip(state, 300 + state.dockX * 55);
    const pos = fishScreenPos(state);
    ctx.strokeStyle = state.fish.tension > 78 ? "#f87171" : "rgba(248,250,252,0.95)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(pos.x + state.fish.dir * 62, pos.y - 6);
    ctx.stroke();
  }
  drawHud(ctx, state);
  drawQuestBoard(ctx, state);
  drawPanel(ctx, state);
  drawBossBar(ctx, state);
  drawCastMeter(ctx, state);
  drawTensionMeter(ctx, state);
  drawBannerAndToast(ctx, state);
  if (state.phase === "title") drawTitle(ctx, state);
  if (state.phase === "caught") drawCaught(ctx, state);
  if (state.phase === "end") drawEnd(ctx, state);
}
