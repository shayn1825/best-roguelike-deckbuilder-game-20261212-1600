// Origami garden foes. Each has an intent cycle the player can read a turn
// ahead: attack (sword + number), guard (shield), grow (strength up) or sap
// (energy drain). Intents are the planning heart of every fight.
export const ENEMY_TYPES = {
  aphid:    { name:'Paper Aphid',    hp:22, hue:110, shape:'bug',   moves:[['attack',6],['attack',7],['guard',6]] },
  beetle:   { name:'Folded Beetle',  hp:34, hue:25,  shape:'beetle',moves:[['guard',9],['attack',9],['attack',11]] },
  mantis:   { name:'Scissor Mantis', hp:30, hue:150, shape:'mantis',moves:[['attack',8],['attack',5],['attack',13]] },
  snail:    { name:'Spiral Snail',   hp:42, hue:265, shape:'snail', moves:[['guard',12],['sap',1],['attack',10]] },
  wasp:     { name:'Sting Wasp',     hp:26, hue:48,  shape:'wasp',  moves:[['attack',4],['attack',4],['grow',2]] },
  frog:     { name:'Pond Frog',      hp:38, hue:175, shape:'frog',  moves:[['attack',10],['guard',8],['attack',14]] },
  eliteMoth:{ name:'Moon Moth Matron', hp:78, hue:285, shape:'moth', elite:true,
              moves:[['attack',12],['sap',1],['attack',16],['guard',14]] },
  boss:     { name:'The Unfolded King', hp:132, hue:355, shape:'king', boss:true,
              moves:[['attack',14],['grow',2],['attack',18],['guard',18],['sap',1],['attack',22]] },
};

export function makeEnemy(typeId, rng, floorScale = 0) {
  const t = ENEMY_TYPES[typeId];
  const hp = Math.round(t.hp * (1 + floorScale * 0.045) + rng() * 4);
  return {
    typeId, name: t.name, hue: t.hue, shape: t.shape, elite: !!t.elite, boss: !!t.boss,
    hp, maxHp: hp, block: 0, bloom: 0, strength: 0, weak: 0,
    moves: t.moves, moveIdx: Math.floor(rng() * t.moves.length),
  };
}

export function currentIntent(enemy) {
  const [kind, amount] = enemy.moves[enemy.moveIdx % enemy.moves.length];
  const shown = kind === 'attack' ? Math.max(1, amount + enemy.strength - enemy.weak) : amount;
  return { kind, amount: shown };
}

export const INTENT_LABEL = {
  attack: a => `✕ Attacks for ${a}`,
  guard:  a => `🛡 Guards +${a}`,
  grow:   a => `⬆ Grows +${a} Str`,
  sap:    a => `🌀 Saps ${a} Energy`,
};

export function encounterFor(nodeKind, depth, rng) {
  const pick = arr => arr[Math.floor(rng() * arr.length)];
  if (nodeKind === 'boss') return ['boss'];
  if (nodeKind === 'elite') return ['eliteMoth'];
  if (depth <= 1) return [pick(['aphid','wasp'])];
  if (depth <= 3) return [pick(['beetle','mantis','frog'])];
  if (depth <= 5) return rng() < 0.5 ? [pick(['mantis','snail']), pick(['aphid','wasp'])] : [pick(['frog','beetle'])];
  return rng() < 0.6 ? [pick(['snail','frog']), pick(['mantis','wasp'])] : [pick(['beetle','mantis']), pick(['aphid','wasp'])];
}
