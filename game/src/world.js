// Mochi's Big Catch — the fishing simulation.
// One state object, explicit phases: title -> aim -> casting -> waiting
// -> bite -> reeling -> caught -> aim ... -> end. All rules live here;
// rendering and input only read and poke this state.

import {
  SPECIES, GEAR, SESSION_SECONDS, TARGET_SCORE, START_GOLDEN_BAIT, spotForPower,
} from "./data.js";
import { sfx } from "./sound.js";

// Small seeded RNG so staged screenshots are reproducible.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newGame(seed = 1) {
  return {
    phase: "title",
    rng: makeRng(seed),
    time: 0,                 // seconds into the session
    timeLeft: SESSION_SECONDS,
    score: 0,
    coins: 0,
    target: TARGET_SCORE,
    streak: 0,
    bestStreak: 0,
    goldenBait: START_GOLDEN_BAIT,
    baitArmed: false,
    gear: { reel: 0, line: 0, lure: 0 },
    album: {},               // speciesId -> {count, bestKg}
    catches: [],             // {species, kg, points, coins}
    heaviest: null,
    dockX: 0,                // -1..1 along the dock
    power: 0,                // cast charge 0..1
    charging: false,
    cast: null,              // {x, y, tx, ty, t, power, spot}
    bobber: null,            // {x, y, dip}
    waitTimer: 0,
    nibbleTimer: 0,
    biteTimer: 0,
    fish: null,              // hooked fish fight state
    lastCatch: null,
    banner: null,            // {text, sub, t, color}
    toast: null,             // {text, t}
    floaters: [],            // {x, y, text, t, color}
    particles: [],
    paused: false,
    ended: false,
    won: false,
    message: "Press START FISHING!",
  };
}

export function comboMultiplier(state) {
  if (state.streak >= 5) return 3;
  if (state.streak >= 3) return 2;
  return 1;
}

export function speciesFound(state) {
  return Object.keys(state.album).length;
}

function setBanner(state, text, sub, color = "#fde047") {
  state.banner = { text, sub, t: 2.6, color };
}

function setToast(state, text) {
  state.toast = { text, t: 2.2 };
  state.message = text;
}

export function startSession(state) {
  const seed = Math.floor(state.rng() * 1e9) + 7;
  const fresh = newGame(seed);
  Object.assign(state, fresh);
  state.phase = "aim";
  state.message = "Hold SPACE to charge your cast!";
  setBanner(state, "SUNSET FISHING!", `Score ${TARGET_SCORE} before dark — 3:00 on the clock`, "#fde047");
}

function pickSpecies(state, spotId) {
  const luck = 1 + state.gear.lure * 0.55 + (state.baitArmed ? 2.4 : 0);
  let total = 0;
  const pool = SPECIES.map((sp) => {
    let w = sp.weight;
    if (sp.zone === spotId) w *= 3.2;
    else if (spotId === "grotto" && sp.zone === "deep") w *= 0.55;
    else if (spotId === "deep" && sp.zone === "grotto") w *= 0.35;
    else w *= 0.12;
    if (sp.weight <= 7) w *= luck;          // rare fish love lures & golden bait
    total += w;
    return { sp, w };
  });
  let roll = state.rng() * total;
  for (const entry of pool) {
    roll -= entry.w;
    if (roll <= 0) return entry.sp;
  }
  return pool[pool.length - 1].sp;
}

export function beginCharge(state) {
  if (state.phase !== "aim" || state.paused) return;
  state.charging = true;
  state.power = 0;
}

export function releaseCast(state) {
  if (state.phase !== "aim" || !state.charging) return;
  state.charging = false;
  const power = Math.max(0.12, state.power);
  const spot = spotForPower(power);
  // Dock sits left; the bobber flies right, farther with more power.
  const startX = 300 + state.dockX * 55;
  const startY = 300;
  const tx = 430 + power * 430;
  const ty = 452 + power * 26;
  state.cast = { x: startX, y: startY, sx: startX, sy: startY, tx, ty, t: 0, power, spot };
  state.phase = "casting";
  state.message = `Casting to the ${spot.name}...`;
  sfx.cast();
}

export function armGoldenBait(state) {
  if (state.phase !== "aim" || state.paused) return;
  if (state.baitArmed) { setToast(state, "Golden bait already on the hook!"); return; }
  if (state.goldenBait <= 0) { setToast(state, "No golden bait left!"); sfx.denied(); return; }
  state.goldenBait -= 1;
  state.baitArmed = true;
  setToast(state, "✨ Golden bait armed — rare fish incoming!");
  sfx.golden();
}

export function buyGear(state, gearId) {
  const item = GEAR.find((g) => g.id === gearId);
  if (!item || state.paused) return false;
  if (state.phase !== "aim" && state.phase !== "caught") return false;
  const level = state.gear[gearId];
  if (level >= item.max) { setToast(state, `${item.name} is maxed out!`); sfx.denied(); return false; }
  const price = item.prices[level];
  if (state.coins < price) {
    setToast(state, `${item.name} needs ${price} coins — catch & sell fish first!`);
    sfx.denied();
    return false;
  }
  state.coins -= price;
  state.gear[gearId] += 1;
  setToast(state, `Bought ${item.name} Lv${state.gear[gearId]} — ${item.blurb}!`);
  sfx.buy();
  return true;
}

function startWaiting(state) {
  const spot = state.cast.spot;
  state.bobber = { x: state.cast.tx, y: state.cast.ty, dip: 0 };
  state.cast = null;
  state.phase = "waiting";
  const base = spot.id === "grotto" ? 3.4 : spot.id === "deep" ? 2.8 : 2.2;
  state.waitTimer = base * (0.55 + state.rng() * 0.9) * (state.baitArmed ? 0.55 : 1);
  state.nibbleTimer = 0.7 + state.rng() * 0.8;
  state.message = `Waiting in the ${spot.name}... watch the bobber!`;
  sfx.splash();
  splash(state, state.bobber.x, state.bobber.y, 14);
}

function startBite(state) {
  const spotId = state.bobber.x > 770 ? "grotto" : state.bobber.x > 610 ? "deep" : "shallows";
  const species = pickSpecies(state, spotId);
  const kg = species.kg[0] + state.rng() * (species.kg[1] - species.kg[0]);
  state.fish = {
    species, kg,
    x: state.bobber.x, y: state.bobber.y + 46,
    distance: 26 + kg * 4.5,          // metres of line to win back
    maxDistance: 26 + kg * 4.5,
    tension: 18,
    dir: state.rng() < 0.5 ? -1 : 1,  // which way it runs; follow with A/D
    dirTimer: 1.6 + state.rng() * 1.6,
    surgeTimer: species.surge * (0.8 + state.rng() * 0.5),
    surging: 0,
    leap: 0,
    danger: 0,                        // seconds spent in the red
  };
  state.phase = "bite";
  state.biteTimer = 0.85;
  state.message = "❗ BITE! Press SPACE NOW!";
  sfx.bite();
  splash(state, state.bobber.x, state.bobber.y, 18);
}

export function pressAction(state) {
  // One button (SPACE / click) means different things per phase.
  if (state.paused) return;
  if (state.phase === "title") { startSession(state); return; }
  if (state.phase === "end") { startSession(state); return; }
  if (state.phase === "aim") { beginCharge(state); return; }
  if (state.phase === "waiting") {
    // Struck too early: the fish spooks and the cast is wasted.
    state.phase = "aim";
    state.bobber = null;
    state.streak = 0;
    setToast(state, "Too soon! You scared it away...");
    sfx.escape();
    return;
  }
  if (state.phase === "bite") {
    state.phase = "reeling";
    state.message = `Hooked a ${state.fish.species.name}! Hold SPACE to reel!`;
    if (state.fish.species.id === "golden") {
      setBanner(state, "✨ GOLDEN WHISKERFISH! ✨", "Hold on tight — this one is worth 1000!", "#fde047");
      sfx.golden();
    } else if (state.fish.species.weight <= 5) {
      setBanner(state, `RARE! ${state.fish.species.name.toUpperCase()}!`, "Keep the tension in the green!", "#67e8f9");
    }
    sfx.hook();
    return;
  }
  if (state.phase === "caught") {
    state.phase = "aim";
    state.lastCatch = null;
    state.message = "Hold SPACE to charge your next cast!";
  }
}

function landFish(state) {
  const fish = state.fish;
  const sp = fish.species;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const mult = comboMultiplier(state);
  const weightBonus = Math.round((fish.kg / sp.kg[1]) * sp.points * 0.6);
  const points = (sp.points + weightBonus) * mult;
  const coins = sp.coins + Math.round(fish.kg * 2);
  state.score += points;
  state.coins += coins;
  const entry = state.album[sp.id] || { count: 0, bestKg: 0 };
  const isNew = entry.count === 0;
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, fish.kg);
  state.album[sp.id] = entry;
  const record = { species: sp, kg: fish.kg, points, coins, mult, isNew };
  state.catches.push(record);
  if (!state.heaviest || fish.kg > state.heaviest.kg) state.heaviest = record;
  state.lastCatch = record;
  state.fish = null;
  state.bobber = null;
  state.baitArmed = false;
  state.phase = "caught";
  state.message = `${sp.name} landed! +${points} pts, +${coins} coins at market.`;
  if (mult > 1) setBanner(state, `🔥 COMBO x${mult}!`, `${state.streak} catches in a row!`, "#fb923c");
  sfx.catchFish(sp.weight <= 7);
  sfx.coin();
  splash(state, 380, 470, 26);
  state.floaters.push({ x: 470, y: 300, text: `+${points}`, t: 1.6, color: "#fde047" });
}

function loseFish(state, reason) {
  state.fish = null;
  state.bobber = null;
  state.baitArmed = false;
  state.streak = 0;
  state.phase = "aim";
  setToast(state, reason);
}

export function splash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y,
      vx: (state.rng() - 0.5) * 190,
      vy: -60 - state.rng() * 170,
      t: 0.55 + state.rng() * 0.4,
      r: 2 + state.rng() * 3.5,
      color: "#bae6fd",
    });
  }
}

function endSession(state) {
  state.phase = "end";
  state.ended = true;
  state.won = state.score >= state.target;
  state.fish = null;
  state.bobber = null;
  sfx.end(state.won);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// input: {left, right, reel} held-key snapshot from main.js.
export function update(state, dt, input) {
  if (state.paused) return;
  state.time += dt;
  if (state.banner) { state.banner.t -= dt; if (state.banner.t <= 0) state.banner = null; }
  if (state.toast) { state.toast.t -= dt; if (state.toast.t <= 0) state.toast = null; }
  state.floaters = state.floaters.filter((f) => (f.t -= dt) > 0);
  for (const f of state.floaters) f.y -= 42 * dt;
  state.particles = state.particles.filter((p) => (p.t -= dt) > 0);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }

  const inSession = ["aim", "casting", "waiting", "bite", "reeling", "caught"].includes(state.phase);
  if (inSession) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; endSession(state); return; }
  }

  if (state.phase === "aim") {
    if (input.left) state.dockX = clamp(state.dockX - dt * 1.4, -1, 1);
    if (input.right) state.dockX = clamp(state.dockX + dt * 1.4, -1, 1);
    if (state.charging) {
      state.power = clamp(state.power + dt * 0.85, 0, 1);
      if (state.power >= 1) releaseCast(state); // full charge auto-casts
    }
  } else if (state.phase === "casting") {
    const c = state.cast;
    c.t += dt * 1.7;
    const t = Math.min(1, c.t);
    c.x = c.sx + (c.tx - c.sx) * t;
    c.y = c.sy + (c.ty - c.sy) * t - Math.sin(t * Math.PI) * 150;
    if (c.t >= 1) startWaiting(state);
  } else if (state.phase === "waiting") {
    state.waitTimer -= dt;
    state.nibbleTimer -= dt;
    state.bobber.dip = Math.max(0, state.bobber.dip - dt * 3);
    if (state.nibbleTimer <= 0 && state.waitTimer > 0.35) {
      state.bobber.dip = 1;
      state.nibbleTimer = 0.8 + state.rng() * 1.1;
      sfx.nibble();
    }
    if (state.waitTimer <= 0) startBite(state);
  } else if (state.phase === "bite") {
    state.biteTimer -= dt;
    state.bobber.dip = 1.6;
    if (state.biteTimer <= 0) {
      sfx.escape();
      loseFish(state, "It spat the hook! Strike faster on the ❗");
    }
  } else if (state.phase === "reeling") {
    updateFight(state, dt, input);
  }
}

function updateFight(state, dt, input) {
  const fish = state.fish;
  const sp = fish.species;
  fish.leap = Math.max(0, fish.leap - dt * 1.4);

  // The fish runs left or right; leaning the rod the same way eases tension.
  fish.dirTimer -= dt;
  if (fish.dirTimer <= 0) {
    fish.dir = state.rng() < 0.5 ? -1 : 1;
    fish.dirTimer = 1.3 + state.rng() * 1.7;
  }
  const following = (fish.dir < 0 && input.left) || (fish.dir > 0 && input.right);
  const fighting = (fish.dir < 0 && input.right) || (fish.dir > 0 && input.left);

  // Surges: telegraphed runs where reeling is dangerous.
  fish.surgeTimer -= dt;
  if (fish.surgeTimer <= 0 && fish.surging <= 0) {
    fish.surging = 0.85;
    fish.surgeTimer = sp.surge * (0.8 + state.rng() * 0.6);
    fish.leap = 1;
    sfx.surge();
    splash(state, fish.x, 462, 12);
  }
  const surging = fish.surging > 0;
  if (surging) fish.surging -= dt;

  const lineEase = 1 - state.gear.line * 0.16;
  if (input.reel) {
    const reelSpeed = (5.2 + state.gear.reel * 1.35) * (surging ? 0.35 : 1);
    fish.distance -= reelSpeed * dt;
    let gain = (9 + sp.fight * 7.5) * lineEase;
    if (surging) gain *= 2.15;
    if (following) gain *= 0.55;
    if (fighting) gain *= 1.45;
    fish.tension += gain * dt;
    if (state.rng() < dt * 9) sfx.reelTick();
  } else {
    fish.tension -= 26 * dt;
    fish.distance += (surging ? 3.4 : 1.15) * dt; // it swims back out
  }
  if (following) fish.tension -= 7 * dt;
  fish.tension = clamp(fish.tension, 0, 118);
  fish.distance = clamp(fish.distance, 0, fish.maxDistance * 1.25);

  // Fish position: closer to the dock as distance shrinks, darting sideways.
  const closeness = 1 - fish.distance / fish.maxDistance;
  fish.x = 830 - closeness * 430 + fish.dir * 46;
  fish.y = 505 - closeness * 30;

  if (fish.tension >= 100) {
    fish.danger += dt;
    if (fish.danger > 0.55) {
      sfx.snap();
      loseFish(state, "💥 SNAP! The line broke in the red zone!");
      return;
    }
  } else {
    fish.danger = Math.max(0, fish.danger - dt * 2);
  }
  if (fish.distance >= fish.maxDistance * 1.22) {
    sfx.escape();
    loseFish(state, "It ran too far and slipped the hook...");
    return;
  }
  if (fish.distance <= 0) landFish(state);
}
