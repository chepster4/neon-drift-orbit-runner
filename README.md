[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/chepster4/neon-drift-orbit-runner/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/chepster4/neon-drift-orbit-runner/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

# NEON DRIFT — Orbit Runner

An original arcade game for the [make.fun "Make the best arcade game" bounty](https://make.fun/c/best-arcade-game-20261201-2000). Pure HTML5 canvas + vanilla JavaScript, no libraries, no network requests, no build step — open `game/index.html` in a desktop browser and play.

## The game

You pilot a small ship locked in orbit around a reactor core. The ship never stops circling — you steer how fast it goes around, and which of the three rings it rides.

- **One rule, learned in ten seconds:** ride the rings, eat the light, dodge the rock.
- **Risk pays:** energy cells on the inner ring are worth 3x the outer ring, and a combo multiplier (up to x8) grows while you keep collecting without a break.
- **Escalation you can read:** every 20 cells climbs one wave — rocks spawn faster and fly faster, and a wave bonus is paid on the spot.
- **Arcade-complete:** score at the top, lives as ship icons in the corner, wave number, credits, instant restart, pause, mute, and a game-over screen with the final score, wave reached, and best score.

## Controls

| Input | Action |
| --- | --- |
| ◀ ▶ / A D | Steer faster / slower around the orbit |
| ▲ ▼ / W S | Change ring (in toward the core / out) |
| Mouse | Move to steer; click above the core dives in, below climbs out |
| Enter / Space / click | Start, restart after game over |
| P | Pause |
| M | Mute |
| R | Instant restart |

Sound is synthesised live with WebAudio — no audio files.

## Play it

```sh
# Serve game/ statically (any static server works), then open http://localhost:8080
node serve.ts
```

## Files

- `game/index.html` — the page; `game/src/` — one file per job: `config.js` (tuning + palette), `random.js` (seeded RNG), `audio.js` (WebAudio synth), `input.js` (keyboard + mouse), `player.js` (ship orbit), `enemies.js` (asteroids), `pickups.js` (energy cells), `waves.js` (difficulty curve), `particles.js` (sparks + floating score), `world.js` (state + step), `render.js` (canvas scene), `hud.js` (score / lives / wave / title / game over), `shots.js` (deterministic screenshot scenes), `main.js` (loop + state machine).
- `screenshots/` — 4 real renders of the game's own code: `1-start.jpg` (cover), `2-risk.jpg`, `3-wave.jpg`, `4-gameover.jpg`.
- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Verify locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Two runs must write byte-identical output.
