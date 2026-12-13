// Mochi's Big Catch — species table, fishing spots, gear and tuning.
// Every fish is original: invented names, colours and fighting habits.

export const SESSION_SECONDS = 180;
export const TARGET_SCORE = 1600;
export const START_GOLDEN_BAIT = 3;

// zone: where a cast of that power lands. weight: base rarity weight.
// fight: how hard it pulls (tension gain). surge: seconds between runs.
// points/coins scale with the rolled weight of the individual fish.
export const SPECIES = [
  { id: "minnow", name: "Moon Minnow", zone: "shallows", weight: 30, kg: [0.2, 0.9],
    points: 40, coins: 6, fight: 0.55, surge: 3.4, size: 0.62,
    body: "#bfe3ff", belly: "#eef9ff", fin: "#5aa7d6", stripe: "#2f6f9f", pattern: "dots" },
  { id: "sardine", name: "Sunny Sardine", zone: "shallows", weight: 26, kg: [0.4, 1.4],
    points: 60, coins: 9, fight: 0.7, surge: 3.0, size: 0.72,
    body: "#ffd166", belly: "#fff3cf", fin: "#f59e0b", stripe: "#b45309", pattern: "bands" },
  { id: "perch", name: "Pebble Perch", zone: "shallows", weight: 20, kg: [0.8, 2.4],
    points: 90, coins: 14, fight: 0.9, surge: 2.8, size: 0.85,
    body: "#8fd694", belly: "#e6f7df", fin: "#3e9b4f", stripe: "#256b36", pattern: "bands" },
  { id: "carp", name: "Lantern Carp", zone: "deep", weight: 16, kg: [1.6, 4.2],
    points: 140, coins: 22, fight: 1.1, surge: 2.6, size: 1.0,
    body: "#ff9e7d", belly: "#ffe3d3", fin: "#e05d38", stripe: "#9a3412", pattern: "scales" },
  { id: "eel", name: "Ribbon Eel", zone: "deep", weight: 12, kg: [1.2, 3.6],
    points: 180, coins: 28, fight: 1.25, surge: 2.1, size: 1.05,
    body: "#a78bfa", belly: "#ede9fe", fin: "#7c3aed", stripe: "#4c1d95", pattern: "wave" },
  { id: "koi", name: "Velvet Koi", zone: "deep", weight: 9, kg: [2.2, 5.5],
    points: 240, coins: 38, fight: 1.35, surge: 2.4, size: 1.12,
    body: "#fff7ed", belly: "#ffffff", fin: "#f43f5e", stripe: "#e11d48", pattern: "patches" },
  { id: "pike", name: "Storm Pike", zone: "deep", weight: 7, kg: [3.0, 7.0],
    points: 320, coins: 50, fight: 1.55, surge: 1.9, size: 1.25,
    body: "#64748b", belly: "#e2e8f0", fin: "#334155", stripe: "#facc15", pattern: "jagged" },
  { id: "ray", name: "Crystal Ray", zone: "grotto", weight: 5, kg: [4.0, 9.0],
    points: 450, coins: 72, fight: 1.7, surge: 2.2, size: 1.4,
    body: "#67e8f9", belly: "#ecfeff", fin: "#0891b2", stripe: "#155e75", pattern: "crystal" },
  { id: "catfish", name: "King Catfish", zone: "grotto", weight: 3.2, kg: [6.0, 13.0],
    points: 650, coins: 105, fight: 1.95, surge: 1.7, size: 1.55,
    body: "#475569", belly: "#cbd5e1", fin: "#1e293b", stripe: "#f59e0b", pattern: "whiskers" },
  { id: "golden", name: "Golden Whiskerfish", zone: "grotto", weight: 1.6, kg: [3.5, 8.0],
    points: 1000, coins: 180, fight: 2.1, surge: 1.5, size: 1.45,
    body: "#fde047", belly: "#fef9c3", fin: "#f59e0b", stripe: "#b45309", pattern: "crown" },
];

// Cast power 0..1 lands in one of three spots; deeper spots hold rarer fish.
export const SPOTS = [
  { id: "shallows", name: "Sunny Shallows", maxPower: 0.45, label: "small & friendly" },
  { id: "deep", name: "Deep Channel", maxPower: 0.78, label: "bigger fighters" },
  { id: "grotto", name: "Golden Grotto", maxPower: 1.01, label: "rare legends" },
];

export function spotForPower(power) {
  for (const spot of SPOTS) if (power <= spot.maxPower) return spot;
  return SPOTS[SPOTS.length - 1];
}

// Gear bought with market coins between catches. Each level is a real
// change: reel speed, tension headroom, or rare-fish luck.
export const GEAR = [
  { id: "reel", name: "Swift Reel", key: "1", max: 3, prices: [40, 90, 170],
    blurb: "+25% reel speed" },
  { id: "line", name: "Silk Line", key: "2", max: 3, prices: [35, 80, 150],
    blurb: "tension rises slower" },
  { id: "lure", name: "Lucky Lure", key: "3", max: 3, prices: [45, 100, 190],
    blurb: "rare fish bite more" },
];

export const CATS = [
  { name: "Mochi", fur: "#f59e0b", cream: "#fff7ed", stripe: "#b45309", scarf: "#e11d48" },
  { name: "Kiko", fur: "#334155", cream: "#f8fafc", stripe: "#0f172a", scarf: "#0ea5e9" },
  { name: "Suki", fur: "#fda4af", cream: "#fff1f2", stripe: "#e11d48", scarf: "#8b5cf6" },
  { name: "Tama", fur: "#a8a29e", cream: "#fafaf9", stripe: "#57534e", scarf: "#22c55e" },
];

export const TIPS = [
  "Hold SPACE to charge, release to cast far!",
  "Far casts reach the Golden Grotto.",
  "Press SPACE the instant the ! appears!",
  "Reel in bursts — red tension snaps the line!",
  "Follow the fish with A / D while reeling.",
  "Golden bait (G) calls rare fish.",
  "Spend market coins on gear: keys 1 2 3.",
  "Three catches in a row = combo points!",
  "Rain = faster bites. Storm = +50% points, wilder tension!",
  "Finish quests on the board for coins and bonus time!",
  "Old Captain Carp circles near the one-minute mark...",
];

// v2: weather phases cycle through the session. biteMul scales the wait
// for a bite, rareMul boosts rare species, tensionMul scales tension
// gain while reeling, pointsMul scales landed points.
export const WEATHERS = [
  { id: "sunny", icon: "☀️", label: "SUNNY", duration: 28,
    effect: "Calm water — normal bites & points",
    biteMul: 1, rareMul: 1, tensionMul: 1, pointsMul: 1, color: "#fde047" },
  { id: "rain", icon: "🌧️", label: "RAIN SHOWER", duration: 32,
    effect: "Bites 45% faster • rare fish bite more!",
    biteMul: 0.55, rareMul: 1.9, tensionMul: 1.08, pointsMul: 1, color: "#7dd3fc" },
  { id: "storm", icon: "⛈️", label: "STORM", duration: 35,
    effect: "Points x1.5 — but tension climbs 35% faster!",
    biteMul: 0.75, rareMul: 1.5, tensionMul: 1.35, pointsMul: 1.5, color: "#c4b5fd" },
];

// v2: quest board. Three quests are active at once; finishing one pays
// coins and/or bonus seconds and deals the next quest from this pool.
export const QUEST_POOL = [
  { id: "deep", label: "Catch 3 fish in Deep Channel", target: 3, rewardCoins: 45, rewardTime: 0 },
  { id: "rare", label: "Land a rare+ fish", target: 1, rewardCoins: 40, rewardTime: 8 },
  { id: "streak", label: "Reach a 3-catch streak", target: 3, rewardCoins: 0, rewardTime: 12 },
  { id: "grotto", label: "Catch 2 fish in Golden Grotto", target: 2, rewardCoins: 60, rewardTime: 0 },
  { id: "storm", label: "Catch a fish in the Storm", target: 1, rewardCoins: 50, rewardTime: 8 },
  { id: "total", label: "Land 5 fish this session", target: 5, rewardCoins: 55, rewardTime: 10 },
  { id: "heavy", label: "Land a fish over 5 kg", target: 1, rewardCoins: 45, rewardTime: 0 },
  { id: "coins", label: "Earn 120 market coins", target: 120, rewardCoins: 0, rewardTime: 15 },
  { id: "boss", label: "Land Old Captain Carp", target: 1, rewardCoins: 120, rewardTime: 15 },
  { id: "deep2", label: "Catch 4 more in Deep Channel", target: 4, rewardCoins: 70, rewardTime: 10 },
];

// v2: the legendary boss. Not part of the 10-species album; he arrives
// as a timed event, fights far harder, and has a stamina bar to drain.
export const LEGENDARY = {
  id: "captain", name: "Old Captain Carp", zone: "deep", weight: 1,
  kg: [14, 18], points: 1500, coins: 250, fight: 2.45, surge: 1.15, size: 2.15,
  body: "#b45309", belly: "#fef3c7", fin: "#78350f", stripe: "#f59e0b", pattern: "captain",
};
export const BOSS_AT_SECONDS = 52;
