[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Avapage/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Avapage/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Run — The Great Turkey Escape

Thanksgiving is coming, and one turkey is not going to be dinner. Run
800 metres from the farmyard, through the barn, across the kitchen, and
out the forest gate — while the farmer chases you every step of the way.

## How to play

- **SPACE / click** — jump (press again mid-air for a flap, a second jump)
- **↓ / S** — duck under low swings
- **P** — pause, **M** — mute
- Jump the fences and hay bales, leap the hot ovens, and jump clean over
  the swinging carving knives. Grab corn for points. Every hit costs a
  life and lets the farmer gain ground; three hits, or the farmer catching
  you, and it's Thanksgiving dinner. Reach the forest gate at 800 m and
  the turkey lives to gobble another day.

## What makes it a game

- **Three stages, one escape:** the farmyard (fences, hay, puddles), the
  barn (carving knives join in), the kitchen (hot ovens, faster knives).
- **A farmer who chases:** the gap bar shows how close he is. Clean
  running and corn push him back; every stumble pulls him closer.
- **Skill, not luck:** a seeded farm (same seed, same farm), a flap for
  a second jump, and a lookahead autopilot that stages the screenshots
  by really playing — the escaped screen is a genuine 800 m run.
- **All original art and sound:** every sprite is drawn from shapes in
  `game/src/art.js`; every sound is synthesised with WebAudio in
  `game/src/audio.js`. No files are loaded over the network.

## Structure

- `game/src/config.js` — every tuning number in one place
- `game/src/rng.js` — the seeded farm generator (rewindable for the pilot)
- `game/src/world.js` — physics, hazards, corn, the farmer, the stages
- `game/src/art.js` — the turkey, the farmer, the oven, the knife, scenery
- `game/src/render.js` — the HUD and the title / paused / caught / escaped screens
- `game/src/shots.js` — the autopilot that stages the screenshots
- `game/src/input.js`, `game/src/audio.js`, `game/src/main.js` — input, sound, boot

## Run it

```
python3 -m http.server 8000 --directory game   # then open http://localhost:8000
node take-shots.mjs                            # retake screenshots/ (needs puppeteer)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand the game in
```

## Bounty

[Make the best turkey escape game](https://make.fun/c/turkey-run-game-01)
— $250 shared by the 20 best-ranked entries.
