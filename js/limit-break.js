// ══════════════════════════════════════════════
// LIMIT BREAK (r866, owner)
// ══════════════════════════════════════════════
// A LIMIT BREAK is any raise of a limit, wherever it comes from. The r227
// two-stage screen (a free pick, then a second for a sacrifice, one offer
// blind) is gone. What used to open it (the Balance Sheet's Limit Break tile,
// the Schedule's Raise Request) opens a plain pick of 1 of 3 limits, weighted
// like every other limit offer (pickWeightedLimits).
//
// limitBreakSay(id) is the one notice wording for a raise. Call it BEFORE the
// raise: it reads the live limit.
function limitBreakSay(id, steps) {
  const def = LIMITS_DEF.find(d => d.id === id), l = limits[id];
  if (!def || !l) return 'Limit Break';
  const to = Math.min(l.max, l.current + (steps || 1) * limitStep(id)), u = limitUnit(id);
  return `Limit Break: +${to - l.current}${u} ${def.label}`;
}
function openLimitBreakPick(done) {
  const fin = () => { if (typeof done === 'function') done(); };
  const pool = LIMITS_DEF.filter(d => limitCanIncrement(d.id));
  if (!pool.length || typeof openGridPick !== 'function' || typeof survivalMakeOption !== 'function') { fin(); return; }
  const offers = pickWeightedLimits(3, pool).map(d => survivalMakeOption('limit', d));
  openGridPick({
    title: 'LIMIT BREAK', tone: 'reward',
    offers: offers.map(o => ({ entity: o.type, id: o.id, emoji: o.icon, icon: o.icon, label: o.name, desc: o.desc, rarity: o.rar, tag: o.tag })),
    actions: [],
    onChoose: i => { survivalGrant(offers[i]); fin(); },
    onSkip: fin,
  });
}

// ══════════════════════════════════════════════
// SLEIGHT SYSTEM - physical deck cards
// ══════════════════════════════════════════════
// Sleights live in the deck as special cards (_isSleight:true).
// They fall onto the grid and can be swapped/discarded/selected/played.
// LONG-PRESS: show tooltip (sleights may need single-tap to select for a hand).
// Activation depends on def.activation (see SLEIGHT_POOL header).

let sleightFreeSwapPending = false; // pivot: next swap costs no swap-charge/time

