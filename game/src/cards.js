// cards.js — Lanternfall card pool. Four suits; chaining one suit builds power,
// touching all four suits in a single turn triggers the Four Winds bonus.
export const SUITS = {
  ember: { name: 'Ember', glyph: '▲', hue: '#ff7a3c', role: 'burning strikes' },
  tide:  { name: 'Tide',  glyph: '●', hue: '#3cc8ff', role: 'shield & draw' },
  thorn: { name: 'Thorn', glyph: '✦', hue: '#7ee787', role: 'venom & drain' },
  gale:  { name: 'Gale',  glyph: '◆', hue: '#d8b4fe', role: 'tempo & energy' },
};

// effect fields: dmg, block, draw, heal, venom, weak, energy, exhaust(self), pierce
export const CARDS = [
  { id:'spark',    name:'Spark Jab',    suit:'ember', cost:0, dmg:3,  text:'Deal 3.' },
  { id:'flare',    name:'Flare Arc',    suit:'ember', cost:1, dmg:6,  text:'Deal 6.' },
  { id:'pyre',     name:'Pyre Brand',   suit:'ember', cost:2, dmg:9, venom:2, text:'Deal 9. Apply 2 Venom.' },
  { id:'sunfall',  name:'Sunfall',      suit:'ember', cost:3, dmg:15, exhaust:true, text:'Deal 15. Exhaust.' },
  { id:'kindle',   name:'Kindle',       suit:'ember', cost:0, energy:1, exhaust:true, text:'Gain 1 Energy. Exhaust.' },
  { id:'aegis',    name:'Tide Aegis',   suit:'tide',  cost:1, block:7, text:'Gain 7 Block.' },
  { id:'undertow', name:'Undertow',     suit:'tide',  cost:1, dmg:4, draw:1, text:'Deal 4. Draw 1.' },
  { id:'bulwark',  name:'Harbour Wall', suit:'tide',  cost:2, block:13, text:'Gain 13 Block.' },
  { id:'deepdraw', name:'Deep Current', suit:'tide',  cost:1, draw:2, text:'Draw 2.' },
  { id:'mend',     name:'Salt Mend',    suit:'tide',  cost:2, heal:8, block:4, text:'Heal 8. Gain 4 Block.' },
  { id:'sting',    name:'Thorn Sting',  suit:'thorn', cost:0, dmg:2, venom:2, text:'Deal 2. Apply 2 Venom.' },
  { id:'briar',    name:'Briar Lash',   suit:'thorn', cost:1, dmg:5, venom:2, text:'Deal 5. Apply 2 Venom.' },
  { id:'drain',    name:'Root Drain',   suit:'thorn', cost:2, dmg:6, heal:5, text:'Deal 6. Heal 5.' },
  { id:'sap',      name:'Sap Hex',      suit:'thorn', cost:1, weak:2, text:'Apply 2 Weak (attacks -25%).' },
  { id:'bloom',    name:'Night Bloom',  suit:'thorn', cost:2, venom:5, exhaust:true, text:'Apply 5 Venom. Exhaust.' },
  { id:'gust',     name:'Gust Cut',     suit:'gale',  cost:0, dmg:3, draw:1, exhaust:true, text:'Deal 3. Draw 1. Exhaust.' },
  { id:'zephyr',   name:'Zephyr Step',  suit:'gale',  cost:1, block:5, draw:1, text:'Gain 5 Block. Draw 1.' },
  { id:'cyclone',  name:'Cyclone',      suit:'gale',  cost:2, dmg:8, pierce:true, text:'Deal 8 through Block.' },
  { id:'tailwind', name:'Tailwind',     suit:'gale',  cost:1, energy:2, exhaust:true, text:'Gain 2 Energy. Exhaust.' },
  { id:'skyfall',  name:'Skyfall Pike', suit:'gale',  cost:3, dmg:12, draw:1, text:'Deal 12. Draw 1.' },
];
export const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));

// Starter deck: 20 cards, five per suit, so chains and Four Winds are both live.
export const STARTER = [
  'spark','spark','flare','flare','pyre',
  'aegis','aegis','undertow','undertow','deepdraw',
  'sting','sting','briar','briar','sap',
  'gust','zephyr','zephyr','cyclone','tailwind',
];
// Draft pool: the strong, build-defining cards offered 1-of-3 before each duel.
export const DRAFT_POOL = ['sunfall','kindle','bulwark','mend','drain','bloom','skyfall','pyre','cyclone','deepdraw'];

export const WARDENS = [
  { name:'The Fog Warden',  title:'Keeper of the First Shoal', hp:64, dmgMul:1.0,  hue:'#8fb8c9', blurb:'It counts your lantern strokes and answers in fog.' },
  { name:'The Salt Widow',  title:'Keeper of the Drowned Bell', hp:76, dmgMul:1.1, hue:'#c9a0dc', blurb:'Her veil is woven from every ship that trusted the light.' },
  { name:'The Last Light',  title:'What the Lighthouse Was Hiding', hp:90, dmgMul:1.2, hue:'#ffb35c', blurb:'The flame itself, tired of being watched, stands up.' },
];
