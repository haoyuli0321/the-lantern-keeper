# the-lantern-keeper

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/haoyuli0321/the-lantern-keeper/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/haoyuli0321/the-lantern-keeper/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Mira, the young keeper of a lighthouse cottage, has one job before the storm: relight the lamp. The oil can is on the shelf, the brass lamp on the table is dry, and Old Bram dozes by the fire with all the advice she needs — if she asks him at the right moment. A painted point-and-click adventure: find the oil, fill the lamp, strike the match, and bring the light back before the boats round the point.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or open `game/index.html` directly — no network, no build step, no install.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vpxftj5y&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

## Play

| Action | How |
| --- | --- |
| Click a glowing thing | Examine it, take it, or talk to it |
| Click an item in your pack | Hold it — then click a hotspot to use it there |
| Click the lamp with the oil can held | Fill the lamp |
| Click the lamp with the matches held | Strike a match and light it |
| Talk to Old Bram | He remembers what you have done and answers to match |
| M | Mute |

Win by lighting the lamp: oil first, then a match. The lamp will not catch dry, and Bram will tell you so.

## The cottage

- **The window** — dusk over the sea, the lighthouse on its rock, its beam sweeping while the rain runs down the glass
- **The hearth** — a fire that flickers, a kettle, and a framed chart of the coast
- **The shelf** — jars, books, and Bram's oil can
- **The table** — the brass lamp, a mug, and a book left open
- **Old Bram** — retired keeper, dozing in his armchair, full of advice
- **Mira** — the keeper, red scarf, pocket watch, and a box of matches

## Files

- `game/index.html` — the page; `game/src/` holds the game, one job per file: `config.js` (tuning, colours and every line of dialogue), `random.js` (seeded RNG), `world.js` (rules, hotspots, inventory, Bram's memory), `input.js` (pointer and keys), `audio.js` (synthesised sound), `render.js` (the painted cottage, characters, dialogue and pack), `shots.js` (screenshot scenes), `main.js` (boot and the game loop).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes the dossier with the vendored library.
- `screenshots/` — the game's own renders: title, mid-play, the lamp filled, and the light lit.
