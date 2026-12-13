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
];
