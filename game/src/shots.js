// Staged screenshot scenes (?shot=title|play|feature|end).
// Each scene drives the real game state into a representative moment —
// the same draw code a player sees, frozen at a good frame.
// v2 scenes prove the new systems: rain + quest board (play), the
// legendary boss in a storm with his stamina bar (feature).

import { SPECIES, LEGENDARY } from "./data.js";
import { startSession } from "./world.js";

function seedAlbum(state, ids) {
  for (const id of ids) {
    const sp = SPECIES.find((s) => s.id === id);
    const kg = (sp.kg[0] + sp.kg[1]) / 2;
    state.album[id] = { count: 1 + Math.floor(state.rng() * 3), bestKg: kg };
    state.catches.push({ species: sp, kg, points: sp.points, coins: sp.coins, mult: 1, isNew: false });
  }
}

function setWeather(state, index) {
  state.weatherIndex = index; // 0 sunny, 1 rain, 2 storm
  state.weatherT = 20;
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
  if (name === "play" || name === "reel") {
    // Rain shower mid-fight: quest board, combo chip, tension meter.
    seedAlbum(state, ["minnow", "sardine", "perch", "carp", "koi"]);
    setWeather(state, 1);
    state.score = 940;
    state.coins = 86;
    state.streak = 5;
    state.goldenBait = 2;
    state.gear = { reel: 1, line: 1, lure: 0 };
    state.timeLeft = 104;
    state.questsCompleted = ["Catch 3 fish in Deep Channel", "Land a rare+ fish"];
    state.quests = [
      { id: "grotto", label: "Catch 2 fish in Golden Grotto", target: 2, progress: 1, rewardCoins: 60, rewardTime: 0 },
      { id: "storm", label: "Catch a fish in the Storm", target: 1, progress: 0, rewardCoins: 50, rewardTime: 8 },
      { id: "total", label: "Land 5 fish this session", target: 5, progress: 4, rewardCoins: 55, rewardTime: 10 },
    ];
    const sp = SPECIES.find((s) => s.id === "catfish");
    state.phase = "reeling";
    state.bobber = { x: 640, y: 462, dip: 1 };
    state.fish = {
      species: sp, kg: 9.4, x: 648, y: 492, spot: "grotto", isBoss: false,
      stamina: null, maxStamina: null,
      distance: 18, maxDistance: 44, tension: 63,
      dir: 1, dirTimer: 2, surgeTimer: 2, surging: 0, leap: 0.72, danger: 0,
    };
    state.message = "Hooked a King Catfish! Hold SPACE to reel!";
  } else if (name === "feature" || name === "catch") {
    // The legendary boss event, in a storm, stamina bar draining.
    seedAlbum(state, ["minnow", "sardine", "perch", "carp", "eel", "koi", "pike"]);
    setWeather(state, 2);
    state.score = 1710;
    state.coins = 164;
    state.streak = 5;
    state.goldenBait = 1;
    state.gear = { reel: 2, line: 1, lure: 1 };
    state.timeLeft = 73;
    state.questsCompleted = ["Catch 3 fish in Deep Channel", "Land a rare+ fish", "Reach a 3-catch streak"];
    state.quests = [
      { id: "boss", label: "Land Old Captain Carp", target: 1, progress: 0, rewardCoins: 120, rewardTime: 15 },
      { id: "storm", label: "Catch a fish in the Storm", target: 1, progress: 0, rewardCoins: 50, rewardTime: 8 },
      { id: "total", label: "Land 5 fish this session", target: 5, progress: 4, rewardCoins: 55, rewardTime: 10 },
    ];
    state.phase = "reeling";
    state.bobber = { x: 630, y: 462, dip: 1 };
    state.bossAnnounced = true;
    state.fish = {
      species: LEGENDARY, kg: 16.4, x: 632, y: 500, spot: "deep", isBoss: true,
      stamina: 62, maxStamina: 100,
      distance: 41, maxDistance: 82, tension: 68,
      dir: 1, dirTimer: 1, surgeTimer: 1, surging: 0, leap: 0.82, danger: 0,
    };
    state.banner = {
      text: "👑 LEGENDARY FISH!",
      sub: "OLD CAPTAIN CARP — drain his stamina bar!",
      t: 2.6, color: "#fbbf24",
    };
    state.message = "Hooked Old Captain Carp! Hold SPACE to reel!";
  } else if (name === "end") {
    seedAlbum(state, ["minnow", "sardine", "perch", "carp", "eel", "koi", "pike", "ray"]);
    const sp = SPECIES.find((s) => s.id === "golden");
    state.album[sp.id] = { count: 1, bestKg: 6.25 };
    state.album[LEGENDARY.id] = { count: 1, bestKg: 16.4 };
    const record = { species: LEGENDARY, kg: 16.4, points: 4050, coins: 283, mult: 3, isNew: true, isBoss: true, weatherMul: 1.5 };
    state.catches.push(record);
    state.heaviest = record;
    state.score = 3680;
    state.coins = 64;
    state.bestStreak = 6;
    state.gear = { reel: 2, line: 2, lure: 1 };
    state.questsCompleted = [
      "Catch 3 fish in Deep Channel", "Land a rare+ fish",
      "Reach a 3-catch streak", "Land Old Captain Carp",
    ];
    setWeather(state, 0);
    state.timeLeft = 0;
    state.phase = "end";
    state.ended = true;
    state.won = true;
  }
}
