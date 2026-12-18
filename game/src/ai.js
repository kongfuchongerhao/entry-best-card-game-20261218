// ai.js — warden brain + a greedy auto-player used by the balance simulation.
// Both only ever call the engine's legal-move surface (canPlay / playCard).
import { byId } from './cards.js';
import { canPlay, playCard, endTurn } from './engine.js';

function scoreCard(run, who, card) {
  const d = run.duel, me = d[who], foe = d[who === 'player' ? 'foe' : 'player'];
  const chain = d.chainSuit === card.suit ? d.chain : 0;
  let s = 0;
  if (card.dmg) s += (card.dmg + chain) * (foe.hp <= card.dmg + chain ? 4 : 1.6);
  if (card.block) s += (card.block + chain) * (me.hp < me.maxHp * 0.55 ? 1.1 : 0.55);
  if (card.venom) s += card.venom * 2.2;
  if (card.heal) s += Math.min(card.heal, me.maxHp - me.hp) * 1.3;
  if (card.draw) s += card.draw * 2.4;
  if (card.energy) s += card.energy * 2.0;
  if (card.weak) s += card.weak * 1.8;
  if (d.chainSuit === card.suit) s += 1.5;                       // keep the chain alive
  if (!d.suitsThisTurn.has(card.suit)) s += d.suitsThisTurn.size * 0.9; // chase Four Winds
  s -= card.cost * 0.4;
  return s;
}

export function bestMove(run, who) {
  const hand = run.duel[who].hand;
  let best = -1, bestScore = 0.5; // never play a card worth less than holding it
  hand.forEach((id, i) => {
    if (!canPlay(run, who, i)) return;
    const s = scoreCard(run, who, byId[id]);
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}

// Telegraphed intent: what the warden is visibly winding up, from its hand.
export function computeIntent(run) {
  const d = run.duel;
  const playable = d.foe.hand.map(id => byId[id]).filter(c => c.cost <= 5);
  const atk = playable.filter(c => c.dmg).sort((a, b) => b.dmg - a.dmg)[0];
  const def = playable.filter(c => c.block).sort((a, b) => b.block - a.block)[0];
  if (d.foe.hp < d.foe.maxHp * 0.4 && def) return { kind: 'defend', label: `Winding up a guard (${def.name})` };
  if (atk) return { kind: 'attack', label: `Winding up ${atk.name} — about ${Math.round(atk.dmg * d.warden.dmgMul)} damage` };
  return { kind: 'scheme', label: 'Gathering fog…' };
}

// Play one full turn for `who`; returns the list of played card ids.
export function takeTurn(run, who, maxPlays = 12) {
  const played = [];
  for (let n = 0; n < maxPlays && !run.duel.over; n++) {
    const i = bestMove(run, who);
    if (i < 0) break;
    const r = playCard(run, who, i);
    if (!r) break;
    played.push(r.card.id);
  }
  if (!run.duel.over) endTurn(run, who);
  return played;
}
