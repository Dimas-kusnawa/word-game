[![make.fun · word-game](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dimas-kusnawa/word-game/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dimas-kusnawa/word-game/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Portmanteau Lab

A complete word game, built for the make.fun word-game bounty. Two words walk in. One word walks out.

## The twist

Every round fuses two words into **one real word that starts like the first and ends like the second** — a portmanteau. SMOKE + FOG → SMOG. BREAKFAST + LUNCH → BRUNCH. Borrow at least 2 letters from each side; more letters means more points, and matching the house fusion earns +5. The rule also admits surprises the house never planned: SPARK from SPOON + FORK, BRIT from BRITISH + EXIT, MERE from MEDICAL + CARE. Any real word that fits the splice counts.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no files to install.

- **Type letters** — spell your fusion
- **ENTER** — fuse it (a miss tells you exactly what to fix, and you may try again)
- **N** — next round (after a fusion is banked)
- **R** — restart the game

Five rounds per game, then a lab report: every fusion judged against the house fusion, your total score, and a rank from LAB INTERN to WORD SURGEON.

## Structure

The source is split by job under `game/src/`, one file per responsibility:

| File | Job |
| --- | --- |
| `words.js` | the 28 round pairs and the dictionary that judges real words |
| `scoring.js` | judging a fusion: the best splice, points, and the exact reason a miss fails |
| `state.js` | the game state: rounds, guesses, attempts, score, results |
| `render.js` | everything drawn: how-to-play, the round, the verdict, the lab report |
| `input.js` | keyboard and pointer input |
| `audio.js` | synthesised WebAudio ticks, chimes and fanfare — no audio files |
| `shots.js` | deterministic screenshot states (`?shot=start\|play\|fusion\|end`) |
| `random.js` | the seeded random source that deals the five rounds |
| `config.js` | tuning numbers, palette, ranks |
| `main.js` | boot and the game loop |

## Screenshots

Real renders of the game's own code, 1280×720:

1. `1-start.png` — the how-to-play screen: the twist, the rules, the worked example
2. `2-play.png` — round 2 in progress: SMOG banked, BRUN half-typed
3. `3-fusion.png` — SMOG fused: its green/blue splice and +9 on screen
4. `4-end.png` — the lab report after all five house fusions

## Bounty

Built for [u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — ref g53j9hdm.
