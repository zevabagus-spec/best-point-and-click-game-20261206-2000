# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zevabagus-spec/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zevabagus-spec/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Gull Rock Light — a complete, original point and click game that plays offline in a desktop browser from its own files. You are Pip, apprentice keeper of Gull Rock Light. The great lamp has gone out on a storm night, and the tide-ship Aldermere is running blind toward the rocks. Search three painted scenes (the dock, the cottage, the lamp room), talk to Old Maren — who remembers everything you have done — find the oil and the matches, and relight the lamp before the ship finds the rocks.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser and click to play. No build step, no network request: every file the game loads sits under `game/`, and all sound is synthesised live with the Web Audio API.

## How it plays

Click anywhere to walk Pip there; click a ringed hotspot to use it. Pip walks over and the action answers at once — talk, look, take, enter. Objects in the pack (bottom strip) are picked up with a click, then clicked onto what they are for: the brass key opens the lamp room door, the oil can fills the great lamp, the matches light it. Using the wrong thing in the wrong place gets a story reason, not a silent shrug. Arrow keys or A / D walk, Enter confirms. The lamp puzzle is solved from the story, never by combining everything with everything: the lamp is dry until it is oiled, and a match before the oil only scorches the wick.

## How it is built

The game is one canvas and plain ES modules under `game/src/`, one file per job: `config.js` holds the shared constants, `random.js` the seeded generator, `audio.js` the synthesised sounds, `paint.js` every painted background, character and prop, `world.js` the scenes, hotspots, inventory and puzzle rules, `input.js` the mouse and keyboard, `render.js` the frame (dialogue bar, inventory strip, goal line, title and ending panels), `shots.js` the staged screenshot scenes, and `main.js` the boot and the fixed-step loop. `main.ts` at the root hands the game in with the kit's `buildDossier` from `vendor/makefun-game.ts`. Screenshots in `screenshots/` are real renders of the game's own code, staged with `?shot=dock|cottage|lamp|ending&seed=7` (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=pkrtjm47&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
