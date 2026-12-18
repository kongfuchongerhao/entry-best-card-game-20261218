// ui.js — renders every Lanternfall screen as HTML. Buttons carry data-action;
// main.js owns the single click/keyboard delegation, so no control is decorative.
import { byId, SUITS, WARDENS } from './cards.js';
import { computeIntent } from './ai.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(id, opts = {}) {
  const c = byId[id], s = SUITS[c.suit];
  const cls = ['card', opts.unaffordable ? 'unaffordable' : '', opts.chainable ? 'chainable' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" data-idx="${opts.idx ?? ''}" data-id="${id}" role="button" tabindex="0"` : '';
  return `<div class="${cls}" ${attrs} title="${esc(c.name)} — ${esc(c.text)}">
    <div class="cost">${c.cost}</div>
    <div class="suitbar" style="background:${s.hue}">${s.glyph} ${s.name.toUpperCase()}</div>
    <div class="art" style="color:${s.hue === '#7ee787' ? '#3f9e4d' : s.hue}">${s.glyph}</div>
    <div class="cname">${esc(c.name)}</div>
    <div class="ctext">${esc(c.text)}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
}

function header(run) {
  return `<header><div><h1>LANTERN<span class="fall">FALL</span></h1>
    <div class="sub">a duelling card game of the last lighthouse</div></div>
    <div class="hud"><span>DUEL <b>${Math.min(run.stage + 1, 3)} / 3</b></span>
    <span>SCORE <b>${run.score}</b></span><span>SEED <b>${run.seed}</b></span></div></header>`;
}

function hpBar(f) {
  const pct = Math.max(0, Math.min(100, f.hp / f.maxHp * 100));
  return `<div class="bar"><i style="width:${pct}%"></i><span>${Math.max(0, f.hp)} / ${f.maxHp} HP</span></div>`;
}
function statLine(f, extra = '') {
  return `<div class="stats"><span>Block <b>${f.block}</b></span><span>Venom <b>${f.venom}</b></span>
    <span>Weak <b>${f.weak}</b></span><span>Deck <b>${f.deck.length}</b></span>
    <span>Discard <b>${f.discard.length}</b></span>${extra}</div>`;
}

export function renderTitle(run, showRules) {
  return `${header(run)}
  <div class="overlay"><div class="panel sheet">
    <h2>LANTERN<span style="color:var(--gold)">FALL</span></h2>
    <p>Three wardens of the fog have come to put out the last lighthouse — and you are
    its keeper. Draft three cards, then duel: <b style="color:var(--ink)">chain one suit</b> to grow
    every strike and guard, or touch <b style="color:var(--ink)">all four suits in a turn</b> to call the Four Winds.</p>
    ${showRules ? `<div class="rules">
      <p><b>▲ Ember</b> strikes · <b>● Tide</b> block &amp; draw · <b>✦ Thorn</b> venom · <b>◆ Gale</b> tempo.
      Each card of the same suit played in a row gains <b>+1</b> damage or block per link.
      Playing all four suits in one turn grants <b>+1 Energy and a draw</b>.
      Venom ticks at the start of the victim's turn; Block resets each turn; Weak cuts attacks by 25%.
      The warden's next move is always telegraphed. Keys <b>1–9</b> play cards, <b>Space</b> ends the turn.
      Beat all three wardens: ${WARDENS.map(w => esc(w.name)).join(', ')}.</p></div>` : ''}
    <div class="row">
      <button class="primary" data-action="start">Light the Lantern — Draft</button>
      <button data-action="rules">${showRules ? 'Hide Rules' : 'How to Play'}</button>
    </div>
  </div></div>`;
}

export function renderDraft(run) {
  const d = run.draft;
  return `${header(run)}
  <div class="overlay"><div class="panel sheet" style="max-width:860px">
    <h2 style="font-size:32px">DRAFT — PICK ${4 - d.picksLeft} OF 3</h2>
    <p>Before facing <b style="color:var(--ink)">${esc(WARDENS[run.stage].name)}</b> (${WARDENS[run.stage].hp} HP),
    add one card to your 20-card deck. Picked so far: ${d.picked.length ? d.picked.map(id => esc(byId[id].name)).join(', ') : 'none'}.</p>
    <div id="draftRow">${d.offers.map(id => cardHtml(id, { action: 'draft', idx: id })).join('')}</div>
  </div></div>`;
}

export function renderDuel(run) {
  const d = run.duel, p = d.player, f = d.foe, w = d.warden;
  const intent = d.over ? '' : computeIntent(run).label;
  const chainTxt = d.chainSuit
    ? `Chain: <b>${SUITS[d.chainSuit].glyph} ${SUITS[d.chainSuit].name} ×${d.chain}</b> — next ${SUITS[d.chainSuit].name} card gains +${d.chain}`
    : 'Play cards of one suit in a row to build a chain — or touch all four suits for the Four Winds';
  return `${header(run)}
  <section class="panel" id="foeRow">
    <div class="portrait" style="color:${w.hue}">♜</div>
    <div class="who"><div class="name">${esc(w.name)}</div><div class="title">${esc(w.title)} — ${esc(w.blurb)}</div>
      ${hpBar(f)}${statLine(f)}<div id="intent">Intent: ${esc(intent)}</div></div>
    <div><div class="sub" style="text-align:center;margin-bottom:6px">warden's hand</div>
      <div id="foeHand">${f.hand.map(() => '<div class="back">✦</div>').join('')}</div></div>
  </section>
  <div id="mid">
    <section class="panel" id="table">
      <div id="chain">${chainTxt}</div>
      <div id="suits">${Object.entries(SUITS).map(([k, s]) =>
        `<span class="${d.suitsThisTurn.has(k) ? 'lit' : ''}" style="color:${s.hue}" title="${s.name}">${s.glyph}</span>`).join('')}</div>
      <div class="sub">${Object.values(SUITS).map(s => `<span style="color:${s.hue}">${s.glyph} ${s.name}</span> ${s.role}`).join(' &nbsp;·&nbsp; ')}</div>
      <div class="sub">Turn ${d.turn} · ${d.fourWinds ? 'Four Winds called this turn!' : 'Four Winds: play ▲ ● ✦ ◆ in one turn for +1 Energy, draw 1'}</div>
    </section>
    <aside class="panel" id="log">${run.log.slice(-9).map(m => `<div>${esc(m)}</div>`).join('')}</aside>
  </div>
  <section class="panel" id="playerRow">
    <div style="display:flex;gap:18px;align-items:center">
      <div class="portrait" style="width:64px;height:64px;flex-basis:64px;font-size:32px;color:#ffd98a">♟</div>
      <div class="who"><div class="name" style="font-size:19px">You — Keeper of the Light</div>${hpBar(p)}${statLine(p)}</div>
      <div style="text-align:center"><div class="sub">energy</div><div class="pips">${'◆'.repeat(p.energy)}${'◇'.repeat(Math.max(0, 5 - p.energy))}</div>
      <div class="sub">${p.energy} to spend</div></div>
    </div>
    <div id="hand">${p.hand.map((id, i) => cardHtml(id, {
      action: 'play', idx: i, key: i + 1,
      unaffordable: byId[id].cost > p.energy,
      chainable: d.chainSuit === byId[id].suit,
    })).join('') || '<div class="sub">Hand empty — end the turn to draw.</div>'}</div>
    <div id="controls">
      <span class="sub">Click a card or press 1–9 · gold ring = chain continues</span>
      <button class="primary" data-action="end">End Turn (Space)</button>
    </div>
  </section>`;
}

export function renderEnd(run) {
  const won = run.phase === 'victory' || run.phase === 'duel-won';
  const d = run.duel;
  const title = run.phase === 'victory' ? 'THE LIGHT HOLDS' : run.phase === 'duel-won' ? 'WARDEN DISPERSED' : 'THE LIGHT FALLS';
  const body = run.phase === 'victory'
    ? `All three wardens are fog on the water. Ships you will never see are already steering by your light. Final score ${run.score}.`
    : run.phase === 'duel-won'
      ? `${esc(d.warden.name)} dissolves. Score ${run.score}. The next warden is already climbing the rocks — draft three more cards.`
      : `${esc(d.warden.name)} snuffs the flame on turn ${d.turn}. Score ${run.score}. The fog keeps the coast tonight — relight and try a different chain.`;
  return `${header(run)}${d ? renderDuel(run).split('</header>')[1] : ''}
  <div class="overlay"><div class="panel sheet">
    <h2 style="color:${won ? 'var(--gold)' : '#ff8a7a'}">${title}</h2>
    <p>${body}</p>
    <div class="row">
      ${run.phase === 'duel-won' ? '<button class="primary" data-action="next">Next Warden — Draft</button>' : ''}
      <button class="${run.phase === 'duel-won' ? '' : 'primary'}" data-action="restart">${won && run.phase === 'victory' ? 'Play Again' : 'Relight the Lantern'}</button>
      <button data-action="title">Title Screen</button>
    </div>
  </div></div>`;
}

export function render(run, showRules) {
  if (run.phase === 'title') return renderTitle(run, showRules);
  if (run.phase === 'draft') return renderDraft(run);
  if (run.phase === 'duel') return renderDuel(run);
  return renderEnd(run);
}
