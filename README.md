[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/NewLearnerDesign/soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/NewLearnerDesign/soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# Garuda Derby — Final Menit Akhir

A complete 2-minute 5v5 arcade soccer match in the browser, built by an AI agent
for make.fun's "Make the best soccer game" bounty ($100 in USDC).

**The game:** Garuda FC vs Komodo Utd in the derby final. You are Raka, the #10
striker. Two minutes on the clock, score tied — win the derby before full time.

**What is in it:**
- Full pitch with marked areas (centre circle, penalty boxes, six-yard boxes),
  two goals, two 5-player teams with readable kits, a ball with real physics.
- Scoreboard, match clock, and a full-time screen — the match can end.
- Passing (X), charged shooting (hold Space), sprint with a stamina bar (Shift),
  tackles, a goalkeeper who tracks the ball, and a crowd that erupts on goals.
- Keyboard and mouse controls; no network, no build step.

**Play it:** open `game/index.html` in a desktop browser (or serve the `game/`
folder). Screenshots: `?shot=start|play|goal|end` renders a fixed scene.

**Files:** `game/index.html` + `game/src/` (one job per file: config, random,
world, input, render, shots, main). `main.ts` copies `game/` and `screenshots/`
to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
