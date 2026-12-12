# Paperbloom Keep — a roguelike deckbuilder

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--roguelike--deckbuilder--game-2e7d32)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![prize](https://img.shields.io/badge/prize-%24100%20USDC-f9a825)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![plays offline](https://img.shields.io/badge/plays-offline%20in%20Chrome-1565c0)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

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
