// The branching room map: 8 floors of paper-garden rooms ending at the
// Unfolded King. Every run rolls a fresh layout, so no two climbs agree.
export const NODE_INFO = {
  fight: { icon:'✕', label:'Fight',  hint:'Win a card + gold' },
  elite: { icon:'👑', label:'Elite',  hint:'Relic if you survive' },
  rest:  { icon:'🏮', label:'Rest',   hint:'Heal or sharpen a card' },
  event: { icon:'❓', label:'Curio',  hint:'A strange paper door' },
  shop:  { icon:'🧺', label:'Stall',  hint:'Spend gold on cards' },
  boss:  { icon:'♛', label:'THE KING', hint:'End the run, one way or another' },
};

export function generateMap(rng) {
  const floors = [];
  const kindsByFloor = [
    ['fight','fight','fight'],
    ['fight','event','fight'],
    ['fight','shop','fight','event'],
    ['elite','fight','rest'],
    ['fight','event','fight','shop'],
    ['fight','elite','fight'],
    ['rest','fight','rest'],
    ['boss'],
  ];
  kindsByFloor.forEach((kinds, floor) => {
    const shuffled = [...kinds].sort(() => rng() - 0.5);
    floors.push(shuffled.map((kind, i) => ({
      id: `${floor}-${i}`, floor, lane: i, kind,
      x: 8 + floor * 12, // percent across the map board
      y: shuffled.length === 1 ? 50 : 16 + (68 * i) / (shuffled.length - 1) + (rng() * 6 - 3),
      next: [], done: false,
    })));
  });
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const targets = floors[f + 1]
        .map(n => ({ n, d: Math.abs(n.y - node.y) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(targets[0].n.id);
      if (targets[1] && rng() < 0.65) node.next.push(targets[1].n.id);
    }
    // every next-floor room must be reachable from somewhere
    for (const target of floors[f + 1]) {
      if (!floors[f].some(n => n.next.includes(target.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.y - target.y) - Math.abs(b.y - target.y))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return floors;
}

export function reachableIds(floors, currentId) {
  if (!currentId) return floors[0].map(n => n.id);
  const flat = floors.flat();
  const cur = flat.find(n => n.id === currentId);
  return cur ? cur.next : [];
}
