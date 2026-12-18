// selftest.mjs — engine invariants, exploit checks, and balance simulation.
// Run: node tests/selftest.mjs   (exit 1 on any failure)
import { newRun, startDraft, pickDraft, startDuel, playCard, endTurn, canPlay } from '../game/src/engine.js';
import { takeTurn } from '../game/src/ai.js';
import { byId } from '../game/src/cards.js';

let fails = 0;
const ok = (cond, name) => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`); if (!cond) fails++; };

// 1. Draft always offers 3 distinct cards and yields a 23-card deck.
{
  const run = newRun(42); startDraft(run);
  ok(new Set(run.draft.offers).size === 3, 'draft offers 3 distinct cards');
  while (run.phase === 'draft') pickDraft(run, run.draft.offers[0]);
  const p = run.duel.player;
  ok(p.deck.length + p.hand.length === 23, 'deck+hand = 23 after draft');
  ok(p.hand.length === 5 && run.duel.foe.hand.length === 5, 'both hands start at 5');
}

// 2. Illegal plays are refused: unaffordable, wrong turn, bad index.
{
  const run = newRun(3); startDraft(run);
  while (run.phase === 'draft') pickDraft(run, run.draft.offers[0]);
  run.duel.player.energy = 0;
  const costly = run.duel.player.hand.findIndex(id => byId[id].cost > 0);
  ok(costly < 0 || playCard(run, 'player', costly) === null, 'unaffordable card refused');
  ok(playCard(run, 'foe', 0) === null, 'foe cannot play on player turn');
  ok(playCard(run, 'player', 99) === null, 'out-of-range index refused');
  ok(endTurn(run, 'foe') === false, 'foe cannot end player turn');
}

// 3. Energy never negative; card conservation; hand cap — over full simulated duels.
function simulate(seed, stage = 0) {
  const run = newRun(seed); run.stage = stage; startDraft(run);
  while (run.phase === 'draft') pickDraft(run, run.draft.offers[seed % 3]);
  let guard = 0, conserved = true, energyOk = true;
  while (!run.duel.over && guard++ < 200) {
    takeTurn(run, 'player');
    if (!run.duel.over) takeTurn(run, 'foe');
    for (const f of [run.duel.player, run.duel.foe]) {
      if (f.energy < 0) energyOk = false;
      if (f.hand.length > 10) conserved = false;
    }
    const p = run.duel.player;
    if (p.deck.length + p.hand.length + p.discard.length + p.exhausted.length !== 23) conserved = false;
  }
  return { run, conserved, energyOk, finished: !!run.duel.over, turns: run.duel.turn };
}
{
  let allConserved = true, allEnergy = true, allFinished = true, wins = 0, turns = 0;
  const N = 300;
  for (let s = 1; s <= N; s++) {
    const r = simulate(s * 7919);
    allConserved &&= r.conserved; allEnergy &&= r.energyOk; allFinished &&= r.finished;
    if (r.run.duel.over === 'win') wins++;
    turns += r.turns;
  }
  ok(allConserved, 'card conservation + hand cap over 300 duels');
  ok(allEnergy, 'energy never negative over 300 duels');
  ok(allFinished, 'every duel terminates (no state-machine deadlock)');
  const rate = (wins / N * 100).toFixed(1);
  console.log(`INFO greedy-vs-warden1 win rate ${rate}% avg turns ${(turns / N).toFixed(1)}`);
  ok(wins / N > 0.25 && wins / N < 0.85, `win rate in playable band (${rate}%)`);
}

// 4. Determinism: same seed, same opening hands.
{
  const a = newRun(99); startDraft(a); while (a.phase === 'draft') pickDraft(a, a.draft.offers[0]);
  const b = newRun(99); startDraft(b); while (b.phase === 'draft') pickDraft(b, b.draft.offers[0]);
  ok(JSON.stringify(a.duel.player.hand) === JSON.stringify(b.duel.player.hand), 'same seed same hand');
}

// 5. Chain bonus actually applies: second same-suit strike hits harder.
{
  const run = newRun(5); startDraft(run);
  while (run.phase === 'draft') pickDraft(run, run.draft.offers[0]);
  const d = run.duel;
  d.player.hand = ['flare', 'flare']; d.player.energy = 5; d.foe.block = 0;
  const hp0 = d.foe.hp;
  playCard(run, 'player', 0); const after1 = d.foe.hp;
  playCard(run, 'player', 0); const after2 = d.foe.hp;
  ok(hp0 - after1 === 6 && after1 - after2 === 7, `chain +1 on second Ember (6 then ${after1 - after2})`);
}

console.log(fails ? `\n${fails} FAILURES` : '\nALL PASS');
process.exit(fails ? 1 : 0);
