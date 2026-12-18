// main.js — wiring: one delegated click handler + keyboard, warden turns on a
// short timer so the player can watch each card land. ?seed=N replays a run;
// ?shot=title|battle|victory|defeat renders deterministic screenshot presets
// of the same UI (used for screenshots/, never a separate mock).
import { newRun, startDraft, pickDraft, playCard, endTurn, nextStage } from './engine.js';
import { takeTurn, bestMove } from './ai.js';
import { render } from './ui.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || ((Math.random() * 1e9) | 0);
let run = newRun(seed);
let showRules = false;
let foeTimer = null;
const app = document.getElementById('app');
const status = document.getElementById('status');

function paint() {
  app.innerHTML = render(run, showRules);
  status.textContent = run.log[run.log.length - 1] || run.phase;
}

function foeTurn() {
  if (run.phase !== 'duel' || run.duel.over || run.duel.active !== 'foe') return;
  takeTurn(run, 'foe');
  paint();
}

function act(action, el) {
  if (action === 'start') { startDraft(run); }
  else if (action === 'rules') { showRules = !showRules; }
  else if (action === 'draft') { pickDraft(run, el.dataset.id); }
  else if (action === 'play') {
    if (run.phase === 'duel' && run.duel.active === 'player') playCard(run, 'player', Number(el.dataset.idx));
  } else if (action === 'end') {
    if (run.phase === 'duel' && run.duel.active === 'player' && endTurn(run, 'player')) {
      paint();
      foeTimer = setTimeout(foeTurn, 650);
      return;
    }
  } else if (action === 'next') { nextStage(run); }
  else if (action === 'restart') { run = newRun(seed + 1); startDraft(run); }
  else if (action === 'title') { run = newRun(seed); showRules = false; }
  paint();
}

app.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (el) act(el.dataset.action, el);
});
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); act('end', document.body); }
  const n = Number(e.key);
  if (n >= 1 && n <= 9 && run.phase === 'duel') {
    const el = app.querySelector(`[data-action="play"][data-idx="${n - 1}"]`);
    if (el) act('play', el);
  }
});

// --- deterministic screenshot presets (real engine states, same renderer) ---
function presetBattle() {
  run = newRun(7); startDraft(run);
  while (run.phase === 'draft') pickDraft(run, run.draft.offers[0]);
  // play two legal cards so the chain, log and spent energy are all visible
  for (let i = 0; i < 2; i++) { const m = bestMove(run, 'player'); if (m >= 0) playCard(run, 'player', m); }
}
const shot = params.get('shot');
if (shot === 'battle') presetBattle();
else if (shot === 'victory') { presetBattle(); run.duel.foe.hp = 0; run.stage = 2; run.score = 640; run.phase = 'victory'; run.duel.over = 'win'; }
else if (shot === 'defeat') { presetBattle(); run.duel.player.hp = 0; run.score = 210; run.phase = 'defeat'; run.duel.over = 'loss'; }
else if (shot === 'draft') { run = newRun(7); startDraft(run); }
paint();
