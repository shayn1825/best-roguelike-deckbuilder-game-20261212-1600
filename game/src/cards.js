// Card catalogue for Paperbloom Keep: every card the run can draft, grouped by
// the three plans a deck can lean into — Bloom (damage over time), Fold (block
// that converts to damage) and Sun (energy and draw). Rarity drives draft odds.
export const CARD_TYPES = {
  // --- starting deck ---
  petalCut:   { name:'Petal Cut',    cost:1, kind:'attack', rarity:'start', icon:'✂', hue:340, text:'Deal 6 damage.', dmg:6 },
  paperGuard: { name:'Paper Guard',  cost:1, kind:'skill',  rarity:'start', icon:'🛡', hue:200, text:'Gain 5 Block.', block:5 },
  // --- common ---
  thornSeed:  { name:'Thorn Seed',   cost:1, kind:'attack', rarity:'common', icon:'🌱', hue:120, text:'Deal 4. Apply 3 Bloom.', dmg:4, bloom:3 },
  doubleFold: { name:'Double Fold',  cost:1, kind:'skill',  rarity:'common', icon:'🪭', hue:205, text:'Gain 8 Block.', block:8 },
  sunSip:     { name:'Sun Sip',      cost:0, kind:'skill',  rarity:'common', icon:'☀', hue:45, text:'Gain 1 Energy. Draw 1.', energy:1, draw:1 },
  craneDive:  { name:'Crane Dive',   cost:1, kind:'attack', rarity:'common', icon:'🦢', hue:280, text:'Deal 5 damage twice.', dmg:5, hits:2 },
  dewMend:    { name:'Dew Mend',     cost:1, kind:'skill',  rarity:'common', icon:'💧', hue:185, text:'Heal 4 HP. Draw 1.', heal:4, draw:1 },
  gustSlice:  { name:'Gust Slice',   cost:1, kind:'attack', rarity:'common', icon:'🌬', hue:160, text:'Deal 5 to ALL enemies.', dmg:5, all:true },
  // --- uncommon ---
  bloomBurst: { name:'Bloom Burst',  cost:1, kind:'attack', rarity:'uncommon', icon:'🌸', hue:325, text:'Deal damage equal to 3× enemy Bloom.', burst:true },
  ironOrigami:{ name:'Iron Origami', cost:2, kind:'skill',  rarity:'uncommon', icon:'🗿', hue:215, text:'Gain 14 Block. Keep half next turn.', block:14, retain:true },
  foldBlade:  { name:'Fold Blade',   cost:1, kind:'attack', rarity:'uncommon', icon:'⚔', hue:230, text:'Deal 4 + your Block ÷ 2 damage.', foldBlade:true },
  pollenVeil: { name:'Pollen Veil',  cost:1, kind:'skill',  rarity:'uncommon', icon:'✨', hue:55, text:'Enemy loses 2 Strength. Gain 6 Block.', weaken:2, block:6 },
  kiteDance:  { name:'Kite Dance',   cost:1, kind:'skill',  rarity:'uncommon', icon:'🪁', hue:15, text:'Draw 3 cards.', draw:3 },
  beeSwarm:   { name:'Bee Swarm',    cost:2, kind:'attack', rarity:'uncommon', icon:'🐝', hue:50, text:'Deal 3 damage 4 times.', dmg:3, hits:4 },
  // --- rare ---
  thousandCranes:{ name:'Thousand Cranes', cost:3, kind:'attack', rarity:'rare', icon:'🕊', hue:300, text:'Deal 9 to ALL. Apply 4 Bloom to ALL.', dmg:9, all:true, bloomAll:4 },
  sunforge:   { name:'Sunforge',     cost:2, kind:'power',  rarity:'rare', icon:'🔆', hue:35, text:'Power: +1 Energy every turn.', power:'sunforge' },
  gardenHeart:{ name:'Garden Heart', cost:2, kind:'power',  rarity:'rare', icon:'💚', hue:140, text:'Power: Bloom ticks twice; heal 2/turn.', power:'garden' },
  mirrorFold: { name:'Mirror Fold',  cost:1, kind:'skill',  rarity:'rare', icon:'🪞', hue:260, text:'Double your Block. Draw 1.', doubleBlock:true, draw:1 },
};

export function startingDeck() {
  return ['petalCut','petalCut','petalCut','petalCut','paperGuard','paperGuard','paperGuard','paperGuard','thornSeed','sunSip'];
}

const RARITY_WEIGHT = { common: 62, uncommon: 30, rare: 8 };
export function draftChoices(rng, count = 3) {
  const pool = Object.keys(CARD_TYPES).filter(id => CARD_TYPES[id].rarity !== 'start');
  const picks = [];
  while (picks.length < count) {
    let roll = rng() * 100, rarity = 'common';
    for (const [r, w] of Object.entries(RARITY_WEIGHT)) { if (roll < w) { rarity = r; break; } roll -= w; }
    const ofRarity = pool.filter(id => CARD_TYPES[id].rarity === rarity && !picks.includes(id));
    if (ofRarity.length) picks.push(ofRarity[Math.floor(rng() * ofRarity.length)]);
  }
  return picks;
}

export const RELICS = [
  { id:'dewCharm',  icon:'💧', name:'Dew Charm',   text:'Heal 6 after every fight.' },
  { id:'sunCoin',   icon:'🪙', name:'Sun Coin',    text:'+40 gold now, +10 per fight.' },
  { id:'thornRing', icon:'🌹', name:'Thorn Ring',  text:'Enemies start with 2 Bloom.' },
  { id:'kiteString',icon:'🧵', name:'Kite String', text:'Draw 6 cards on turn 1.' },
  { id:'stoneFan',  icon:'🪭', name:'Stone Fan',   text:'Start each fight with 8 Block.' },
];
