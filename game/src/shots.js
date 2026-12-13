// Staged screenshot scenes (?shot=title|reel|catch|end).
// Each scene drives the real game state into a representative moment —
// the same draw code a player sees, frozen at a good frame.

import { SPECIES } from "./data.js";
import { startSession } from "./world.js";

function seedAlbum(state, ids) {
  for (const id of ids) {
    const sp = SPECIES.find((s) => s.id === id);
    const kg = (sp.kg[0] + sp.kg[1]) / 2;
    state.album[id] = { count: 1 + Math.floor(state.rng() * 3), bestKg: kg };
    state.catches.push({ species: sp, kg, points: sp.points, coins: sp.coins, mult: 1, isNew: false });
  }
}

export function stageShot(state, name) {
  state.time = 42;
  if (name === "title") {
    state.phase = "title";
    seedAlbum(state, ["minnow", "sardine", "perch"]);
    return;
  }
  startSession(state);
  state.banner = null;
  state.toast = null;
  if (name === "reel") {
    seedAlbum(state, ["minnow", "sardine", "perch", "carp", "koi"]);
    state.score = 940;
    state.coins = 86;
    state.streak = 3;
    state.goldenBait = 2;
    state.gear = { reel: 1, line: 1, lure: 0 };
    state.timeLeft = 104;
    const sp = SPECIES.find((s) => s.id === "catfish");
    state.phase = "reeling";
    state.bobber = { x: 640, y: 462, dip: 1 };
    state.fish = {
      species: sp, kg: 9.4, x: 648, y: 492,
      distance: 18, maxDistance: 44, tension: 63,
      dir: 1, dirTimer: 2, surgeTimer: 2, surging: 0, leap: 0.72, danger: 0,
    };
    state.message = "Hooked a King Catfish! Hold SPACE to reel!";
  } else if (name === "catch") {
    seedAlbum(state, ["minnow", "sardine", "perch", "carp", "eel", "koi"]);
    state.score = 1280;
    state.coins = 132;
    state.streak = 4;
    state.goldenBait = 1;
    state.gear = { reel: 2, line: 1, lure: 1 };
    state.timeLeft = 67;
    const sp = SPECIES.find((s) => s.id === "golden");
    state.album[sp.id] = { count: 1, bestKg: 6.25 };
    const record = { species: sp, kg: 6.25, points: 2100, coins: 193, mult: 2, isNew: true };
    state.catches.push(record);
    state.heaviest = record;
    state.lastCatch = record;
    state.phase = "caught";
    state.message = "Golden Whiskerfish landed!";
  } else if (name === "end") {
    seedAlbum(state, ["minnow", "sardine", "perch", "carp", "eel", "koi", "pike", "ray"]);
    const sp = SPECIES.find((s) => s.id === "golden");
    state.album[sp.id] = { count: 1, bestKg: 6.25 };
    const record = { species: sp, kg: 6.25, points: 2100, coins: 193, mult: 2, isNew: true };
    state.catches.push(record);
    state.heaviest = record;
    state.score = 2480;
    state.coins = 64;
    state.bestStreak = 5;
    state.gear = { reel: 2, line: 2, lure: 1 };
    state.timeLeft = 0;
    state.phase = "end";
    state.ended = true;
    state.won = true;
  }
}
