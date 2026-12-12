// All screens as HTML: title, branching map, combat with a fanned hand and
// readable enemy intents, card draft, rest, curio, stall and run endings.
// Origami creatures are inline SVG folded-paper shapes, no image assets.
import { CARD_TYPES } from './cards.js';
import { currentIntent, INTENT_LABEL } from './enemies.js';
import { NODE_INFO, reachableIds } from './map.js';

const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

export function origamiSvg(shape, hue, size = 150) {
  const c1 = `hsl(${hue} 75% 62%)`, c2 = `hsl(${hue} 80% 46%)`, c3 = `hsl(${(hue + 40) % 360} 85% 72%)`;
  const eye = `<circle cx="42" cy="46" r="4" fill="#263238"/><circle cx="58" cy="46" r="4" fill="#263238"/>`;
  const shapes = {
    bug: `<polygon points="50,8 88,70 50,96 12,70" fill="${c1}"/><polygon points="50,8 88,70 50,58" fill="${c2}"/><polygon points="12,70 50,58 50,96" fill="${c3}"/>${eye}`,
    beetle: `<polygon points="50,4 92,44 78,94 22,94 8,44" fill="${c2}"/><polygon points="50,4 92,44 50,52" fill="${c1}"/><polygon points="50,52 78,94 22,94" fill="${c3}"/><line x1="50" y1="10" x2="50" y2="92" stroke="#263238" stroke-width="3"/>${eye}`,
    mantis: `<polygon points="50,2 66,50 96,86 58,74 50,98 42,74 4,86 34,50" fill="${c1}"/><polygon points="50,2 66,50 50,62 34,50" fill="${c3}"/>${eye}`,
    snail: `<polygon points="20,86 84,86 70,60 30,60" fill="${c3}"/><circle cx="58" cy="42" r="30" fill="${c1}"/><path d="M58 20 a22 22 0 1 1 -22 22 a14 14 0 1 0 14 -14" fill="none" stroke="${c2}" stroke-width="6"/><circle cx="26" cy="52" r="4" fill="#263238"/>`,
    wasp: `<polygon points="50,14 80,52 50,96 20,52" fill="${c1}"/><polygon points="20,52 80,52 50,96" fill="${c2}"/><polygon points="8,26 42,40 14,54" fill="${c3}" opacity=".85"/><polygon points="92,26 58,40 86,54" fill="${c3}" opacity=".85"/>${eye}`,
    frog: `<polygon points="14,88 22,38 50,20 78,38 86,88" fill="${c1}"/><polygon points="22,38 50,58 78,38 86,88 14,88" fill="${c3}"/><circle cx="32" cy="30" r="10" fill="${c2}"/><circle cx="68" cy="30" r="10" fill="${c2}"/><circle cx="32" cy="30" r="4" fill="#fff"/><circle cx="68" cy="30" r="4" fill="#fff"/>`,
    moth: `<polygon points="50,30 4,8 16,66 46,58" fill="${c3}"/><polygon points="50,30 96,8 84,66 54,58" fill="${c3}"/><polygon points="50,22 64,58 50,98 36,58" fill="${c2}"/><circle cx="50" cy="34" r="9" fill="${c1}"/>${eye}`,
    king: `<polygon points="18,96 26,34 50,12 74,34 82,96" fill="${c2}"/><polygon points="26,34 50,58 74,34 82,96 18,96" fill="${c1}"/><polygon points="30,16 40,2 50,16 60,2 70,16 66,30 34,30" fill="#ffd54f"/><circle cx="50" cy="70" r="9" fill="#ffd54f"/>${eye}`,
    hero: `<polygon points="50,6 78,44 62,94 38,94 22,44" fill="#fff3e0"/><polygon points="50,6 78,44 50,56" fill="#ffb74d"/><polygon points="22,44 50,56 38,94" fill="#ffe0b2"/><polygon points="50,56 62,94 38,94" fill="#ffcc80"/><circle cx="43" cy="40" r="4" fill="#263238"/><circle cx="57" cy="40" r="4" fill="#263238"/><polygon points="50,46 44,54 56,54" fill="#e65100"/>`,
  };
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${shapes[shape] || shapes.bug}</svg>`;
}

export function cardHtml(cardId, opts = {}) {
  const card = CARD_TYPES[cardId];
  const cls = ['card', card.kind, opts.small ? 'small' : '', opts.disabled ? 'disabled' : '', opts.selected ? 'selected' : ''].join(' ');
  const action = opts.action ? `data-action="${opts.action}" data-idx="${opts.idx ?? ''}"` : '';
  return `<button class="${cls}" ${action} style="--hue:${card.hue};${opts.style || ''}" ${opts.disabled ? 'disabled' : ''}>
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-art">${card.icon}</span>
    <span class="card-kind">${card.kind.toUpperCase()} · ${card.rarity}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

function topBar(state) {
  return `<header class="topbar">
    <div class="brand">🌸 PAPERBLOOM KEEP</div>
    <div class="stat hp">❤ ${Math.max(0, state.hp)} / ${state.maxHp}</div>
    <div class="stat gold">🪙 ${state.gold} gold</div>
    <div class="stat deck">Deck ${state.deck.length}</div>
    <div class="stat relics">${state.relics.length ? state.relics.map(r => `<span title="${esc(r.name)}: ${esc(r.text)}">${r.icon}</span>`).join(' ') : 'no relics yet'}</div>
    <button class="mini" data-action="restart">↻ New run</button>
  </header>`;
}

function floaters(state, where) {
  return state.floaters.filter(f => f.where === where)
    .map(f => `<span class="floater ${f.kind}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</span>`).join('');
}

export function renderTitle(state) {
  return `<div class="screen title-screen">
    <div class="title-art">${origamiSvg('hero', 30, 190)}${origamiSvg('moth', 285, 150)}${origamiSvg('king', 355, 170)}</div>
    <h1>PAPERBLOOM<br>KEEP</h1>
    <p class="tagline">A roguelike deckbuilder in a folded-paper garden.<br>
    Draft cards, read enemy intents, climb 8 floors of branching rooms,<br>and unfold the King — before he folds you.</p>
    <div class="title-plans">
      <span>🌸 <b>Bloom</b> — poison that ticks before they strike</span>
      <span>🪭 <b>Fold</b> — block that becomes a blade</span>
      <span>☀ <b>Sun</b> — energy &amp; draw to play your whole hand</span>
    </div>
    <button class="big-btn" data-action="start">▶ Begin the climb</button>
    <p class="keys">Mouse or keys 1–9 to play cards · E ends turn · every run reshuffles the map &amp; draft</p>
  </div>`;
}

export function renderMap(state) {
  const reach = reachableIds(state.floors, state.currentId);
  const flat = state.floors.flat();
  const lines = flat.flatMap(n => n.next.map(id => {
    const t = flat.find(m => m.id === id);
    const active = reach.includes(id) && (state.currentId === n.id || !state.currentId);
    return `<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}" class="map-line ${active ? 'active' : ''}"/>`;
  })).join('');
  const nodes = flat.map(n => {
    const info = NODE_INFO[n.kind];
    const isReach = reach.includes(n.id);
    const isHere = state.currentId === n.id;
    return `<button class="map-node ${n.kind} ${isReach ? 'reach' : ''} ${n.done ? 'done' : ''} ${isHere ? 'here' : ''}"
      style="left:${n.x}%;top:${n.y}%" ${isReach ? `data-action="enter" data-idx="${n.id}"` : 'disabled'}
      title="${info.label} — ${info.hint}">
      <span class="node-icon">${n.done ? '✓' : info.icon}</span>
      <span class="node-label">${info.label}</span>
    </button>`;
  }).join('');
  return `${topBar(state)}<div class="screen map-screen">
    <h2>🗺 Choose your next room <span class="sub">— floor ${(state.currentFloor ?? -1) + 2} of 8 · glowing rooms are reachable · the King waits at the top</span></h2>
    <div class="map-board">
      <svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      <div class="map-hero" style="left:${state.currentId ? flat.find(n => n.id === state.currentId).x : 2}%;top:${state.currentId ? flat.find(n => n.id === state.currentId).y : 50}%">${origamiSvg('hero', 30, 54)}</div>
      ${nodes}
    </div>
    <div class="map-legend">${Object.values(NODE_INFO).map(i => `<span>${i.icon} <b>${i.label}</b> ${i.hint}</span>`).join('')}</div>
    ${state.message ? `<p class="banner">${esc(state.message)}</p>` : ''}
  </div>`;
}

function enemyHtml(state, enemy, idx) {
  const c = state.combat;
  const intent = currentIntent(enemy);
  const dead = enemy.hp <= 0;
  const targetable = c.selected !== null && !dead;
  return `<div class="enemy ${dead ? 'dead' : ''} ${enemy.boss ? 'boss' : ''} ${targetable ? 'targetable' : ''}"
      ${targetable ? `data-action="target" data-idx="${idx}"` : ''}>
    <div class="intent intent-${intent.kind}">${dead ? '✂ folded' : INTENT_LABEL[intent.kind](intent.amount)}</div>
    <div class="enemy-art ${state.shake === idx ? 'shake' : ''}">${origamiSvg(enemy.shape, enemy.hue, enemy.boss ? 210 : 158)}</div>
    <div class="enemy-name">${esc(enemy.name)}${enemy.elite ? ' 👑' : ''}</div>
    <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div>
      <span>❤ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}</span></div>
    <div class="badges">
      ${enemy.block ? `<span class="badge block">🛡 ${enemy.block}</span>` : ''}
      ${enemy.bloom ? `<span class="badge bloom">🌸 Bloom ${enemy.bloom}</span>` : ''}
      ${enemy.strength ? `<span class="badge str">⬆ Str ${enemy.strength}</span>` : ''}
      ${enemy.weak ? `<span class="badge weak">⬇ Weak ${enemy.weak}</span>` : ''}
    </div>
    ${floaters(state, 'enemy' + idx)}
  </div>`;
}

export function renderCombat(state) {
  const c = state.combat;
  const hand = c.hand.map((id, i) => {
    const card = CARD_TYPES[id];
    const rot = (i - (c.hand.length - 1) / 2) * 4;
    return cardHtml(id, {
      action: 'card', idx: i, key: i + 1,
      disabled: card.cost > c.energy,
      selected: c.selected === i,
      style: `transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 1.6}px);z-index:${i + 1}`,
    });
  }).join('');
  const energyOrbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : ''}"></span>`).join('');
  return `${topBar(state)}<div class="screen combat-screen">
    <div class="arena">
      <div class="hero-side">
        <div class="hero-art ${state.shake === 'hero' ? 'shake' : ''}">${origamiSvg('hero', 30, 168)}</div>
        <div class="enemy-name">You, the Paper Crane</div>
        <div class="hpbar hero-hp"><div class="hpfill" style="width:${Math.max(0, state.hp / state.maxHp * 100)}%"></div>
          <span>❤ ${Math.max(0, state.hp)} / ${state.maxHp}</span></div>
        <div class="badges">
          ${c.block ? `<span class="badge block big">🛡 Block ${c.block}</span>` : '<span class="badge dim">no block</span>'}
          ${c.powers.map(p => `<span class="badge power">✦ ${p === 'sunforge' ? 'Sunforge' : 'Garden Heart'}</span>`).join('')}
        </div>
        ${floaters(state, 'hero')}
      </div>
      <div class="vs">✕<span>Turn ${c.turn}</span></div>
      <div class="enemies">${c.enemies.map((e, i) => enemyHtml(state, e, i)).join('')}</div>
    </div>
    <div class="combat-log">${c.log.slice(0, 2).map(esc).join(' · ')}</div>
    <div class="hand-row">
      <div class="pile draw-pile">▤<b>${c.drawPile.length}</b><span>draw</span></div>
      <div class="energy-box"><div class="orbs">${energyOrbs}</div><b>${c.energy} / ${c.maxEnergy} ENERGY</b></div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — end the turn.</p>'}</div>
      <div class="pile discard-pile">🗑<b>${c.discard.length}</b><span>discard</span></div>
      <button class="end-turn" data-action="end-turn">End Turn ⏎<span>then Bloom ticks,<br>enemies act on intent</span></button>
    </div>
    ${c.selected !== null ? '<p class="banner target-banner">🎯 Choose a target enemy</p>' : ''}
  </div>`;
}

export function renderReward(state) {
  return `${topBar(state)}<div class="screen reward-screen">
    <h2>🏆 Victory! <span class="sub">+${state.lastGold} gold · draft 1 card into your deck (${state.deck.length} cards)</span></h2>
    <div class="draft-row">${state.rewardChoices.map((id, i) => cardHtml(id, { action: 'draft', idx: i })).join('')}</div>
    ${state.rewardRelic ? `<p class="banner">👑 Elite relic claimed: ${state.rewardRelic.icon} <b>${esc(state.rewardRelic.name)}</b> — ${esc(state.rewardRelic.text)}</p>` : ''}
    <button class="mini wide" data-action="skip-draft">Skip card → back to map</button>
  </div>`;
}

export function renderRest(state) {
  return `${topBar(state)}<div class="screen choice-screen">
    <h2>🏮 Lantern Rest <span class="sub">the paper garden is quiet here</span></h2>
    <div class="choice-row">
      <button class="choice" data-action="rest-heal"><span class="choice-icon">❤</span><b>Rest &amp; mend</b><span>Heal 18 HP<br>(${state.hp} → ${Math.min(state.maxHp, state.hp + 18)})</span></button>
      <button class="choice" data-action="rest-gold"><span class="choice-icon">🪙</span><b>Search the reeds</b><span>Find 45 gold<br>for the stall</span></button>
      <button class="choice" data-action="rest-card"><span class="choice-icon">🌸</span><b>Press a flower</b><span>Add a random<br>uncommon card</span></button>
    </div>
  </div>`;
}

export function renderEvent(state) {
  return `${topBar(state)}<div class="screen choice-screen">
    <h2>❓ A Curious Paper Door</h2>
    <p class="event-text">${esc(state.eventText)}</p>
    <div class="choice-row">
      <button class="choice" data-action="event-risk"><span class="choice-icon">🎲</span><b>Knock boldly</b><span>50%: gain a rare card<br>50%: lose 8 HP</span></button>
      <button class="choice" data-action="event-safe"><span class="choice-icon">🍵</span><b>Sip dew tea</b><span>Heal 6 HP<br>and move on</span></button>
    </div>
    ${state.message ? `<p class="banner">${esc(state.message)}</p>` : ''}
  </div>`;
}

export function renderShop(state) {
  return `${topBar(state)}<div class="screen reward-screen">
    <h2>🧺 The Paper Stall <span class="sub">you have 🪙 ${state.gold} gold · cards cost 50</span></h2>
    <div class="draft-row">${state.shopChoices.map((id, i) =>
      cardHtml(id, { action: 'buy', idx: i, disabled: state.gold < 50 || state.bought?.includes(i) })).join('')}</div>
    <button class="mini wide" data-action="leave-shop">Leave → back to map</button>
  </div>`;
}

export function renderEnd(state) {
  const won = state.screen === 'victory';
  return `<div class="screen title-screen">
    <div class="title-art">${origamiSvg(won ? 'hero' : 'king', won ? 30 : 355, 200)}</div>
    <h1>${won ? 'THE KING<br>IS UNFOLDED!' : 'FOLDED<br>FLAT…'}</h1>
    <p class="tagline">${won
      ? 'The paper garden blooms again. Your deck did that.'
      : 'The garden keeps your creases. Draft sharper, read the intents, climb again.'}<br>
      Floors cleared: <b>${state.floorsCleared}</b> · Deck: <b>${state.deck.length} cards</b> · Gold: <b>${state.gold}</b> · Relics: <b>${state.relics.length}</b></p>
    <button class="big-btn" data-action="restart">▶ New run — new map, new draft</button>
  </div>`;
}
