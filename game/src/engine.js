// engine.js — pure Lanternfall duel state machine. No DOM: the UI renders it,
// the self-test simulates it, the AI plays through the same legal moves.
import { byId, STARTER, DRAFT_POOL, WARDENS } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const shuffle = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function fighter(hp) {
  return { hp, maxHp: hp, block: 0, venom: 0, weak: 0, energy: 0, hand: [], deck: [], discard: [], exhausted: [] };
}

export function newRun(seed = 1) {
  return { seed, rng: makeRng(seed), stage: 0, score: 0, phase: 'title', duel: null, draft: null, log: [] };
}

export function startDraft(run) {
  const pool = shuffle([...DRAFT_POOL], run.rng);
  run.draft = { offers: pool.slice(0, 3), picksLeft: 3, picked: [] };
  run.phase = 'draft';
  return run.draft;
}

export function pickDraft(run, cardId) {
  const d = run.draft;
  if (!d || !d.offers.includes(cardId)) return false;
  d.picked.push(cardId); d.picksLeft--;
  if (d.picksLeft > 0) {
    const pool = shuffle(DRAFT_POOL.filter(id => !d.picked.includes(id)), run.rng);
    d.offers = pool.slice(0, 3);
  } else { startDuel(run); }
  return true;
}

export function startDuel(run) {
  const w = WARDENS[run.stage];
  const player = fighter(60);
  const foe = fighter(w.hp);
  const extra = run.draft ? run.draft.picked : [];
  player.deck = shuffle([...STARTER, ...extra], run.rng);
  foe.deck = shuffle([...STARTER, ...shuffle([...DRAFT_POOL], run.rng).slice(0, 2 + run.stage)], run.rng);
  run.duel = {
    warden: w, player, foe, turn: 1, active: 'player',
    chainSuit: null, chain: 0, suitsThisTurn: new Set(), fourWinds: false,
    intent: null, over: null, playedThisTurn: 0,
  };
  foe.block = 8 + run.stage * 4;
  drawCards(run, player, 5); drawCards(run, foe, 5);
  beginTurn(run, 'player');
  run.phase = 'duel';
  log(run, `Duel ${run.stage + 1}: ${w.name} — ${w.title}.`);
  return run.duel;
}

export function log(run, msg) { run.log.push(msg); if (run.log.length > 60) run.log.shift(); }

export function drawCards(run, f, n) {
  for (let i = 0; i < n; i++) {
    if (f.hand.length >= 10) return;
    if (!f.deck.length) { f.deck = shuffle(f.discard, run.rng); f.discard = []; }
    if (!f.deck.length) return;
    f.hand.push(f.deck.pop());
  }
}

function beginTurn(run, who) {
  const d = run.duel, f = d[who];
  d.active = who; d.chainSuit = null; d.chain = 0; d.suitsThisTurn = new Set(); d.fourWinds = false; d.playedThisTurn = 0;
  f.block = 0;
  f.energy = Math.min(3 + ((d.turn - 1) / 3 | 0), 5);
  if (f.venom > 0) { f.hp -= f.venom; log(run, `${who === 'player' ? 'You take' : d.warden.name + ' takes'} ${f.venom} Venom damage.`); f.venom = Math.max(0, f.venom - 1); }
  if (f.weak > 0) f.weak--;
  checkOver(run);
  if (who === 'foe') d.intent = null;
}

export function chainBonus(d, card) {
  return (d.chainSuit === card.suit) ? d.chain : 0; // +1 per prior same-suit card this turn
}

export function canPlay(run, who, idx) {
  const d = run.duel;
  if (!d || d.over || d.active !== who) return false;
  const card = byId[d[who].hand[idx]];
  return !!card && card.cost <= d[who].energy;
}

export function playCard(run, who, idx) {
  if (!canPlay(run, who, idx)) return null;
  const d = run.duel, me = d[who], foe = d[who === 'player' ? 'foe' : 'player'];
  const [id] = me.hand.splice(idx, 1);
  const card = byId[id];
  me.energy -= card.cost;
  const bonus = chainBonus(d, card);
  if (d.chainSuit === card.suit) d.chain++; else { d.chainSuit = card.suit; d.chain = 1; }
  d.suitsThisTurn.add(card.suit); d.playedThisTurn++;
  const mul = who === 'foe' ? d.warden.dmgMul : 1;
  let dealt = 0;
  if (card.dmg) {
    let raw = Math.round((card.dmg + bonus) * mul);
    if (me.weak > 0) raw = Math.floor(raw * 0.75);
    if (card.pierce) { foe.hp -= raw; dealt = raw; }
    else { const absorbed = Math.min(foe.block, raw); foe.block -= absorbed; dealt = raw - absorbed; foe.hp -= dealt; }
  }
  if (card.block) me.block += card.block + bonus;
  if (card.heal) me.hp = Math.min(me.maxHp, me.hp + card.heal);
  if (card.venom) foe.venom += card.venom;
  if (card.weak) foe.weak += card.weak;
  if (card.energy) me.energy += card.energy;
  if (card.draw) drawCards(run, me, card.draw);
  (card.exhaust ? me.exhausted : me.discard).push(id);
  if (d.suitsThisTurn.size === 4 && !d.fourWinds) {
    d.fourWinds = true; me.energy += 1; drawCards(run, me, 1);
    log(run, `FOUR WINDS! All four suits in one turn: +1 Energy, draw 1.`);
    if (who === 'player') run.score += 25;
  }
  log(run, `${who === 'player' ? 'You play' : d.warden.name + ' plays'} ${card.name}${bonus ? ` (chain +${bonus})` : ''}${card.dmg ? ` — ${dealt} damage through` : ''}.`);
  checkOver(run);
  return { card, dealt, bonus };
}

export function endTurn(run, who) {
  const d = run.duel;
  if (!d || d.over || d.active !== who) return false;
  const f = d[who];
  f.discard.push(...f.hand); f.hand = [];
  if (who === 'player') { drawCards(run, d.foe, Math.max(0, 5 - d.foe.hand.length)); beginTurn(run, 'foe'); }
  else { d.turn++; drawCards(run, d.player, 5); beginTurn(run, 'player'); }
  return true;
}

function checkOver(run) {
  const d = run.duel;
  if (!d || d.over) return;
  if (d.foe.hp <= 0) {
    d.over = 'win';
    run.score += 100 + Math.max(0, d.player.hp) * 2 + Math.max(0, 30 - d.turn) * 5;
    run.phase = run.stage >= WARDENS.length - 1 ? 'victory' : 'duel-won';
    log(run, `${d.warden.name} dissolves into harmless fog.`);
  } else if (d.player.hp <= 0) {
    d.over = 'loss'; run.phase = 'defeat';
    log(run, `Your lantern gutters out on turn ${d.turn}.`);
  }
}

export function nextStage(run) {
  if (run.phase !== 'duel-won') return false;
  run.stage++; startDraft(run); return true;
}
