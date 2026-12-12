// Turn engine: energy, hand, block, Bloom ticks and enemy intents resolving
// in a fixed order the player can plan around. Emits events for damage
// numbers, shakes and sounds; rendering lives elsewhere.
import { CARD_TYPES } from './cards.js';
import { currentIntent } from './enemies.js';

export function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function startCombat(state, enemies, rng) {
  const relic = id => state.relics.some(r => r.id === id);
  state.combat = {
    enemies, turn: 1, energy: 3, maxEnergy: 3,
    block: relic('stoneFan') ? 8 : 0, retainBlock: false,
    drawPile: shuffle(state.deck, rng), hand: [], discard: [], exhaust: [],
    powers: [], log: ['The paper garden rustles…'], selected: null, over: false,
  };
  if (relic('thornRing')) enemies.forEach(e => e.bloom += 2);
  drawCards(state, relic('kiteString') ? 6 : 5, rng);
}

export function drawCards(state, n, rng) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) { c.drawPile = shuffle(c.discard, rng); c.discard = []; }
    if (c.drawPile.length && c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(state, enemy, raw, emit) {
  const blocked = Math.min(enemy.block, raw);
  enemy.block -= blocked;
  const dealt = raw - blocked;
  enemy.hp -= dealt;
  emit('hit', dealt > 0 ? `-${dealt}` : 'Blocked', enemy);
  if (enemy.hp <= 0) emit('die', '✂ folded!', enemy);
  return dealt;
}

export function playCard(state, handIdx, targetIdx, rng, emit) {
  const c = state.combat;
  const cardId = c.hand[handIdx];
  const card = CARD_TYPES[cardId];
  if (!card || c.energy < card.cost || c.over) return false;
  const alive = c.enemies.filter(e => e.hp > 0);
  const target = c.enemies[targetIdx] && c.enemies[targetIdx].hp > 0 ? c.enemies[targetIdx] : alive[0];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  (card.kind === 'power' ? c.exhaust : c.discard).push(cardId);
  c.selected = null;
  emit('play', card.name, null);

  const hits = card.hits || 1;
  if (card.burst && target) damageEnemy(state, target, target.bloom * 3, emit);
  else if (card.foldBlade && target) damageEnemy(state, target, 4 + Math.floor(c.block / 2), emit);
  else if (card.dmg) {
    const targets = card.all ? alive : [target].filter(Boolean);
    for (const t of targets) for (let h = 0; h < hits; h++) if (t.hp > 0) damageEnemy(state, t, card.dmg, emit);
  }
  if (card.bloom && target && target.hp > 0) { target.bloom += card.bloom; emit('bloom', `🌸 Bloom ${target.bloom}`, target); }
  if (card.bloomAll) alive.forEach(t => { if (t.hp > 0) t.bloom += card.bloomAll; });
  if (card.weaken && target) { target.weak += card.weaken; emit('weaken', `-${card.weaken} Str`, target); }
  if (card.block) { c.block += card.block; emit('block', `🛡 +${card.block}`, 'hero'); }
  if (card.retain) c.retainBlock = true;
  if (card.doubleBlock) { c.block *= 2; emit('block', `🛡 ${c.block}!`, 'hero'); }
  if (card.heal) { state.hp = Math.min(state.maxHp, state.hp + card.heal); emit('heal', `+${card.heal} HP`, 'hero'); }
  if (card.energy) c.energy += card.energy;
  if (card.draw) drawCards(state, card.draw, rng);
  if (card.power) { c.powers.push(card.power); emit('power', '✦ Power!', 'hero'); }
  c.log.unshift(`Played ${card.name}.`);
  return true;
}

export function endTurn(state, rng, emit) {
  const c = state.combat;
  if (c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  // Bloom ticks before enemies act — a Bloom kill denies the attack entirely.
  const ticks = c.powers.includes('garden') ? 2 : 1;
  for (const e of c.enemies) {
    if (e.hp > 0 && e.bloom > 0) {
      for (let t = 0; t < ticks && e.hp > 0; t++) { e.hp -= e.bloom; emit('bloomTick', `🌸 -${e.bloom}`, e); }
      e.bloom = Math.max(0, e.bloom - 1);
      if (e.hp <= 0) emit('die', '✂ folded!', e);
    }
  }
  if (c.powers.includes('garden')) state.hp = Math.min(state.maxHp, state.hp + 2);
  let sap = 0;
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    const intent = currentIntent(e);
    e.block = 0;
    if (intent.kind === 'attack') {
      const blocked = Math.min(c.block, intent.amount);
      c.block -= blocked;
      const dealt = intent.amount - blocked;
      state.hp -= dealt;
      emit(dealt > 0 ? 'hurt' : 'block', dealt > 0 ? `-${dealt} HP` : 'Blocked!', 'hero');
      c.log.unshift(`${e.name} attacks for ${intent.amount}${blocked ? ` (${blocked} blocked)` : ''}.`);
    } else if (intent.kind === 'guard') { e.block += intent.amount; emit('block', `🛡 +${intent.amount}`, e); }
    else if (intent.kind === 'grow') { e.strength += intent.amount; emit('grow', `⬆ +${intent.amount} Str`, e); }
    else if (intent.kind === 'sap') { sap += intent.amount; emit('sap', '🌀 sapped!', 'hero'); }
    e.weak = Math.max(0, e.weak - 1);
    e.moveIdx++;
  }
  c.turn++;
  c.block = c.retainBlock ? Math.floor(c.block / 2) : 0;
  c.retainBlock = false;
  c.maxEnergy = 3 + (c.powers.includes('sunforge') ? 1 : 0);
  c.energy = Math.max(0, c.maxEnergy - sap);
  drawCards(state, 5, rng);
  emit('turn', `Turn ${c.turn}`, null);
}

export function combatOutcome(state) {
  if (state.hp <= 0) return 'lost';
  if (state.combat && state.combat.enemies.every(e => e.hp <= 0)) return 'won';
  return null;
}
