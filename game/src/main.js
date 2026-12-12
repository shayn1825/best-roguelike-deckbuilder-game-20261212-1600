// Paperbloom Keep — run orchestration: map → rooms → fights → draft → King.
// A fresh seed every run reshuffles the map, encounters and card draft, so
// the deck you build (and the run you get) is never the same twice.
import { CARD_TYPES, RELICS, draftChoices, startingDeck } from './cards.js';
import { encounterFor, makeEnemy } from './enemies.js';
import { generateMap } from './map.js';
import { combatOutcome, endTurn, playCard, startCombat } from './combat.js';
import { renderCombat, renderEnd, renderEvent, renderMap, renderRest, renderReward, renderShop, renderTitle } from './render.js';
import { sfx } from './audio.js';

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
let rng = mulberry32(Number(params.get('seed')) || (Date.now() % 2147483647));
let state;

function newRun() {
  state = {
    screen: 'title', hp: 72, maxHp: 72, gold: 60,
    deck: startingDeck(), relics: [], floors: generateMap(rng),
    currentId: null, currentFloor: -1, floorsCleared: 0,
    combat: null, floaters: [], shake: null, message: '',
    rewardChoices: [], rewardRelic: null, lastGold: 0,
    shopChoices: [], bought: [], eventText: '', pendingNode: null,
  };
}

const app = document.getElementById('app');
function render() {
  const views = { title: renderTitle, map: renderMap, combat: renderCombat, reward: renderReward,
    rest: renderRest, event: renderEvent, shop: renderShop, victory: renderEnd, over: renderEnd };
  app.innerHTML = (views[state.screen] || renderTitle)(state);
}

let floaterId = 0;
function emit(kind, text, target) {
  if (kind === 'play') sfx.play();
  if (kind === 'hit' || kind === 'bloomTick') sfx.hit();
  if (kind === 'hurt') { sfx.hurt(); state.shake = 'hero'; }
  if (kind === 'block') sfx.block();
  if (kind === 'heal') sfx.heal();
  if (kind === 'turn') sfx.turn();
  if (target === 'hero' || (target && typeof target === 'object')) {
    const idx = target === 'hero' ? null : state.combat.enemies.indexOf(target);
    if (idx !== null && idx >= 0 && (kind === 'hit' || kind === 'die')) state.shake = idx;
    const where = target === 'hero' ? 'hero' : 'enemy' + idx;
    const id = ++floaterId;
    state.floaters.push({ id, kind, text, where, x: 38 + rng() * 24, y: 18 + rng() * 16 });
    setTimeout(() => { state.floaters = state.floaters.filter(f => f.id !== id); if (state.screen === 'combat') render(); }, 1180);
  }
  setTimeout(() => { state.shake = null; }, 380);
}

function afterCombatCheck() {
  const outcome = combatOutcome(state);
  if (!outcome) return false;
  state.combat.over = true;
  if (outcome === 'lost') { state.screen = 'over'; sfx.lose(); render(); return true; }
  const node = state.pendingNode;
  state.floorsCleared = Math.max(state.floorsCleared, node.floor + 1);
  if (node.kind === 'boss') { state.screen = 'victory'; sfx.win(); render(); return true; }
  let gold = 18 + Math.floor(rng() * 16) + node.floor * 3;
  if (state.relics.some(r => r.id === 'sunCoin')) gold += 10;
  state.gold += gold; state.lastGold = gold;
  if (state.relics.some(r => r.id === 'dewCharm')) state.hp = Math.min(state.maxHp, state.hp + 6);
  state.rewardRelic = null;
  if (node.kind === 'elite') {
    const unowned = RELICS.filter(r => !state.relics.some(o => o.id === r.id));
    if (unowned.length) {
      state.rewardRelic = unowned[Math.floor(rng() * unowned.length)];
      state.relics.push(state.rewardRelic);
      if (state.rewardRelic.id === 'sunCoin') state.gold += 40;
    }
  }
  state.rewardChoices = draftChoices(rng, 3);
  state.screen = 'reward';
  sfx.coin();
  setTimeout(render, 650);
  render();
  return true;
}

function enterNode(node) {
  state.currentId = node.id;
  state.currentFloor = node.floor;
  node.done = true;
  state.pendingNode = node;
  state.message = '';
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    const enemies = encounterFor(node.kind, node.floor, rng).map(t => makeEnemy(t, rng, node.floor));
    startCombat(state, enemies, rng);
    state.screen = 'combat';
    sfx.draw();
  } else if (node.kind === 'rest') state.screen = 'rest';
  else if (node.kind === 'shop') { state.shopChoices = draftChoices(rng, 3); state.bought = []; state.screen = 'shop'; }
  else {
    state.eventText = 'A door of folded washi paper stands in the hedge, humming faintly. '
      + 'Behind it: the smell of rain, honey, and possibly a very good card.';
    state.screen = 'event';
  }
  render();
}

function toMap(message = '') { state.screen = 'map'; state.message = message; render(); }

function tryPlayCard(handIdx) {
  const c = state.combat;
  const card = CARD_TYPES[c.hand[handIdx]];
  if (!card || card.cost > c.energy) return;
  const alive = c.enemies.filter(e => e.hp > 0);
  const needsTarget = card.kind === 'attack' && !card.all && alive.length > 1;
  if (needsTarget && c.selected !== handIdx) { c.selected = handIdx; render(); return; }
  const targetIdx = c.enemies.findIndex(e => e.hp > 0);
  if (playCard(state, handIdx, targetIdx, rng, emit)) { render(); afterCombatCheck(); }
}

const actions = {
  start: () => toMap('🌱 Floor 1: pick a glowing room. Read intents before you spend energy!'),
  restart: () => { rng = mulberry32(Date.now() % 2147483647); newRun(); state.screen = 'map'; render(); },
  enter: id => enterNode(state.floors.flat().find(n => n.id === id)),
  card: idx => tryPlayCard(Number(idx)),
  target: idx => {
    const c = state.combat;
    if (c.selected !== null && playCard(state, c.selected, Number(idx), rng, emit)) { render(); afterCombatCheck(); }
  },
  'end-turn': () => { endTurn(state, rng, emit); sfx.draw(); render(); afterCombatCheck(); },
  draft: idx => {
    const id = state.rewardChoices[Number(idx)];
    state.deck.push(id);
    toMap(`🂠 ${CARD_TYPES[id].name} added — deck is now ${state.deck.length} cards. Choose the next room.`);
  },
  'skip-draft': () => toMap('Skipped the draft. A lean deck draws its best cards more often.'),
  'rest-heal': () => { state.hp = Math.min(state.maxHp, state.hp + 18); sfx.heal(); toMap('🏮 Mended. The King is still up there.'); },
  'rest-gold': () => { state.gold += 45; sfx.coin(); toMap('🪙 +45 gold from the reeds.'); },
  'rest-card': () => {
    const uncommons = Object.keys(CARD_TYPES).filter(id => CARD_TYPES[id].rarity === 'uncommon');
    const id = uncommons[Math.floor(rng() * uncommons.length)];
    state.deck.push(id);
    toMap(`🌸 Pressed flower: ${CARD_TYPES[id].name} joined your deck.`);
  },
  'event-safe': () => { state.hp = Math.min(state.maxHp, state.hp + 6); sfx.heal(); toMap('🍵 Warm dew tea. +6 HP.'); },
  'event-risk': () => {
    if (rng() < 0.5) {
      const rares = Object.keys(CARD_TYPES).filter(id => CARD_TYPES[id].rarity === 'rare');
      const id = rares[Math.floor(rng() * rares.length)];
      state.deck.push(id);
      toMap(`🎲 The door blooms open — rare card ${CARD_TYPES[id].name} is yours!`);
    } else {
      state.hp -= 8; sfx.hurt();
      if (state.hp <= 0) { state.screen = 'over'; render(); return; }
      toMap('🎲 Thorns behind the door. -8 HP. The garden is not always kind.');
    }
  },
  buy: idx => {
    const i = Number(idx);
    if (state.gold < 50 || state.bought.includes(i)) return;
    state.gold -= 50; state.bought.push(i);
    state.deck.push(state.shopChoices[i]);
    sfx.coin(); render();
  },
  'leave-shop': () => toMap('🧺 Stall behind you. Onward and upward.'),
};

app.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el.dataset.idx);
});

document.addEventListener('keydown', e => {
  if (state.screen !== 'combat') return;
  if (e.key >= '1' && e.key <= '9') tryPlayCard(Number(e.key) - 1);
  if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') actions['end-turn']();
  if (e.key === 'Escape' && state.combat) { state.combat.selected = null; render(); }
});

// Screenshot staging: ?shot=combat|map|reward|boss&seed=7 renders a real,
// mid-run state of the game's own code for the entry screenshots.
function stageShot(kind) {
  state.hp = 54; state.gold = 128;
  state.deck = [...startingDeck(), 'bloomBurst', 'ironOrigami', 'beeSwarm', 'kiteDance', 'gustSlice'];
  state.relics = [RELICS[2], RELICS[4]];
  if (kind === 'map') {
    const flat = state.floors.flat();
    flat.filter(n => n.floor < 3).forEach(n => n.done = true);
    const here = flat.find(n => n.floor === 2);
    state.currentId = here.id; state.currentFloor = 2; state.floorsCleared = 3;
    state.screen = 'map';
    state.message = '🌸 Bloom is ticking, the stall is stocked, and the Elite moth guards a relic. Choose.';
  } else if (kind === 'reward') {
    state.rewardChoices = ['thousandCranes', 'foldBlade', 'sunforge'];
    state.lastGold = 34;
    state.rewardRelic = RELICS[0];
    state.screen = 'reward';
  } else {
    const boss = kind === 'boss';
    const enemies = boss
      ? [makeEnemy('boss', rng, 7)]
      : [makeEnemy('mantis', rng, 4), makeEnemy('snail', rng, 4)];
    enemies[0].hp = Math.round(enemies[0].maxHp * 0.62);
    enemies[0].bloom = 4;
    if (enemies[1]) { enemies[1].block = 9; enemies[1].bloom = 1; }
    state.pendingNode = { kind: boss ? 'boss' : 'fight', floor: boss ? 7 : 4 };
    startCombat(state, enemies, rng);
    state.combat.hand = ['bloomBurst', 'craneDive', 'ironOrigami', 'sunSip', 'beeSwarm'];
    state.combat.block = 11;
    state.combat.turn = boss ? 6 : 3;
    state.combat.log = [boss
      ? 'The King grows stronger — Bloom 6 will tick before he strikes for 18.'
      : 'Scissor Mantis intends 13. Bloom ticks first; block the rest.'];
    state.screen = 'combat';
  }
}

newRun();
const shot = params.get('shot');
if (shot) stageShot(shot);
render();
