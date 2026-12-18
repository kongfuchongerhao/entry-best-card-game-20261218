# Lanternfall

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kongfuchongerhao/entry-best-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kongfuchongerhao/entry-best-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete original duelling card game for the make.fun card-game competition.
Three wardens of the fog have come to put out the last lighthouse; you are its
keeper. Static files, no network, no build step.

## How to play

Open `game/index.html`. Draft 3 cards (1-of-3, three times) into your 20-card
deck, then duel. Click a card or press 1–9; Space ends the turn.

- **Chain** — every card of the same suit played in a row gains +1 damage or
  block per link. Gold-ringed cards continue your chain.
- **Four Winds** — touch all four suits (▲ Ember strikes, ● Tide block/draw,
  ✦ Thorn venom, ◆ Gale tempo) in one turn for +1 Energy and a draw.
- **Telegraphed intent** — the warden's next move is always shown; its hand is
  on the table as card backs, yours face-up with readable cost, suit and text.
- **Ladder** — beat the Fog Warden, the Salt Widow and the Last Light, drafting
  three more cards before each duel. Venom ticks each turn, Block resets,
  Weak cuts attacks by 25%, energy grows from 3 to 5 over the duel.
- `?seed=N` replays a deterministic run.

## Architecture

| File | Responsibility |
| --- | --- |
| `game/src/cards.js` | 20-card pool, four suits, starter deck, draft pool, wardens |
| `game/src/engine.js` | pure duel state machine: draft, chain, Four Winds, venom/weak/block |
| `game/src/ai.js` | warden brain, telegraphed intent, greedy auto-player for balance sims |
| `game/src/ui.js` | title / draft / table / win / loss screens as HTML |
| `game/src/main.js` | click + keyboard wiring, warden turn timer, screenshot presets |
| `game/index.html` | static page + styles (no network, local font stack) |
| `main.ts` | make.fun hand-in entry (builds the dossier) |
| `tests/selftest.mjs` | invariants, exploit checks, 300-duel balance simulation |

## Self-tests (measured)

`node tests/selftest.mjs` — ALL PASS, including: draft offers 3 distinct cards;
unaffordable / wrong-turn / out-of-range plays refused; card conservation and
energy-never-negative over 300 simulated duels; every duel terminates;
same-seed determinism; chain bonus verified (6 then 7). Greedy auto-player vs
the first warden: **54.3% win rate, 4.0 turns average** (measured, 300 duels).

## Screenshots

`screenshots/` — real browser renders of the game's own code: the duel table
(cover: both hands, chain state, intent, HP/energy), the title screen, the
victory screen and the defeat screen. Rendered from
`game/index.html?shot=battle|title|victory|defeat&seed=7`, deterministic
presets of the same engine and renderer.
