# Mochi's Big Catch

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/dianrh7-ai/fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/dianrh7-ai/fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entry for the Make.fun bounty **"Make the best fishing game"**:
https://make.fun/bounty/best-fishing-game-20261213-1200
($100 prize pool, 50 paid places, deadline 14 Dec 2026 19:00 WIB.)

Mochi the orange cat fishes from a sunset dock with Kiko, Suki and Tama
watching. One 3-minute session: charge a cast into the Sunny Shallows,
the Deep Channel or the Golden Grotto, strike the instant the bite
lands, then reel in bursts while the line-tension meter climbs toward
the red snap zone. Ten original species — from the Moon Minnow to the
crowned Golden Whiskerfish — fill the catch log, every landed fish sells
at market for coins, and coins buy real gear (Swift Reel, Silk Line,
Lucky Lure) that changes the next cast. Golden bait, catch streaks with
combo multipliers, surge runs you follow with A/D, and a target of
1600 points before the sun sets.

## How to play

- **SPACE / click (hold & release)** — charge and cast; farther casts
  reach rarer fish
- **SPACE / click** — strike when the big **!** appears
- **Hold SPACE** — reel; ease off when tension enters the red
- **A / D** — move along the dock, and lean with the fish's run
- **G** — arm golden bait (3 per session) for rare fish
- **1 / 2 / 3** (or click the shop) — buy gear with market coins
- **P** pause, **M** mute

## Run it

Static files, no build step, no network: serve `game/` with any static
server, or run `node serve.ts` and open http://localhost:8080/.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` via
`vendor/makefun-game.ts` (kit copy, unchanged).

## Files

- `main.ts` — hand-in program (hand-written, Node standard library)
- `serve.ts` — local static server for playtesting
- `vendor/makefun-game.ts` — kit vendor file, byte-identical
- `game/index.html`, `game/style.css` — page frame
- `game/src/data.js` — species, spots, gear, tuning
- `game/src/world.js` — fishing simulation and rules
- `game/src/render.js` — all canvas drawing (cats, fish, meters, log)
- `game/src/sound.js` — WebAudio synth effects, no audio files
- `game/src/main.js` — input, frame loop, shop clicks
- `game/src/shots.js` — staged screenshot scenes (`?shot=title|reel|catch|end`)
- `screenshots/` — 4 real renders, 1280x720

All art is drawn in code, all sound is synthesized, and the game runs
fully offline in a desktop browser.
