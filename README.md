# Paperbloom Keep — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shayn1825/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shayn1825/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in a folded-paper garden. You are the Paper
Crane; the Unfolded King waits at the top of 8 floors of branching rooms.

- **Draft a deck** from 18 cards across three plans: 🌸 Bloom (damage over
  time that ticks *before* enemies strike), 🪭 Fold (block that becomes a
  blade), ☀ Sun (energy and draw).
- **Read enemy intents** — every origami foe telegraphs its next move
  (attack / guard / grow / sap) a full turn ahead, so every energy point is
  a planning decision.
- **Climb a fresh map every run**: fights, an elite Moon Moth with a relic,
  lantern rests, curious paper doors, a card stall, and the boss.
- Energy orbs, draw/discard piles, block, powers, relics, gold, keyboard
  (1–9 play, E end turn) and mouse, synthesized paper sounds, zero assets,
  zero network requests.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome,
or open the file directly. Screenshot staging: `?shot=combat|map|reward|boss&seed=7`.

## Layout

- `game/src/cards.js` — card catalogue, draft odds, relics
- `game/src/enemies.js` — origami foes and their intent cycles
- `game/src/map.js` — branching 8-floor room map generator
- `game/src/combat.js` — turn engine (energy, Bloom ticks, intents)
- `game/src/render.js` — every screen, inline-SVG origami art
- `game/src/audio.js` — synthesized WebAudio paper sounds
- `game/src/main.js` — run orchestration
- `main.ts` — hand-in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`

Built for the [make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
best roguelike deckbuilder game bounty ($100). MIT licensed.
