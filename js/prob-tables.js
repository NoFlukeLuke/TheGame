// ══════════════════════════════════════════════
// PROBABILITY TABLES (r409) - dev panel -> Probabilities
// ══════════════════════════════════════════════
// Every weighted roll in the game, editable live, each with a plain description
// of what it decides and how to tune it. The tables themselves stay where they
// are read (balance.js, survival.js, map-mode.js...); this file only edits them
// IN PLACE, so every reader sees a change with no edit at its site.
//
// Storage holds OVERRIDES ONLY (lethe.probTables.v1, keyed table -> row), the
// goal tuner's rule (r197): a row set back to its shipped value is deleted, so an
// untouched row tracks the code. The shipped values are snapshotted at load,
// BEFORE any override is applied, and that snapshot is what Reset returns to.
//
// Two kinds of table:
//   'w'  weights. Only the RATIOS matter; the share column is the real chance.
//   'p'  independent chances, 0-100%. Each row is rolled on its own.
// The Flow reward chain's tables keep their own editor (js/flow-rewards.js); its
// section is shown on this tab as well as on the Flow tab.

const PROB_KEY = 'lethe.probTables.v1';

// A row is { k, label, get, set }. Built from an object or an array so the
// table and the editor cannot disagree about which keys exist.
function _ptObjRows(obj, labels) {
  return Object.keys(obj).map(k => ({ k, label: (labels && labels[k]) || k,
    get: () => obj[k], set: v => { obj[k] = v; } }));
}
function _ptArrRows(arr, labels, from) {
  const out = [];
  for (let i = from || 0; i < arr.length; i++)
    out.push({ k: String(i), label: (labels && labels[i]) || String(i), get: () => arr[i], set: v => { arr[i] = v; } });
  return out;
}
const _PT_TIERS = ['Common', 'Rare', 'Epic', 'Legendary'];

const PROB_TABLES = [
  { id: 'tier', group: 'Rarity', type: 'w', title: 'Entity rarity',
    desc: 'The tier of every Trick, Sleight and Knack offered by the shop, the ' + gridName('reward') + ', every pick of three and the events. A tier is rolled first, then an entity of that tier is picked at random.',
    how: 'Only the ratios matter. Raise Legendary to see top-tier offers more often; lower Common to thin out the cheap ones. If the rolled tier has nothing left to offer, the roll steps down a tier, so the top tiers deliver a little under their share.',
    rows: () => _ptArrRows(ENTITY_TIER_W, _PT_TIERS) },
  { id: 'prize', group: 'Rarity', type: 'w', title: `${gridName('prize')} rarity`,
    desc: `The same tier roll for the ${gridName('prize')} that follows a boss meeting. It is its own table so a boss meeting can pay better than an ordinary round.`,
    how: `Rare is the point of ${gridName('prize', { a: true })}; keep it the biggest share. Raise Epic/Legendary to make boss meetings feel more rewarding.`,
    rows: () => _ptArrRows(PRIZE_TIER_W, _PT_TIERS) },
  { id: 'improve', group: 'Rarity', type: 'w', title: 'Improvement target rarity',
    desc: 'Which of your own Tricks, Knacks or Sleights an improvement lands on: every improve tile, the shop\'s improvement and Flow\'s Improve screen. A tier you own is rolled first, then one of yours in that tier.',
    how: 'Only the ratios matter. Tiers you own nothing in are skipped, so a lone entity in your lowest tier still takes that tier\'s whole share.',
    rows: () => _ptArrRows(IMPROVE_TIER_W, _PT_TIERS) },
  { id: 'luck', group: 'Rarity', type: 'n', title: 'Luck tilt per tier',
    desc: 'How hard the Luck stat pushes the two rarity tables above. At L Luck, each tier\'s weight is multiplied by 1 + (L / 100) x this number. Common is always 0, so it is what everything shifts away from.',
    how: 'A bigger number makes Luck matter more for that tier. At 1.5, 100 Luck makes Legendary 2.5x as likely as at 0. Keep the numbers rising from Rare to Legendary or Luck starts favouring the middle.',
    rows: () => _ptArrRows(LUCK_TIER_STEP, _PT_TIERS, 1) },

  { id: 'svpick', group: 'Pick of three', type: 'w', title: 'Flow / Survival pick of three',
    desc: 'The TYPE of each of the three offers on a Flow or Survival level-up pick. Each offer rolls its type on its own, so three Tricks in one pick is normal.',
    how: 'Ratios. Raise Limit to see Limits more often. A type with nothing left to offer is skipped, so the pick always shows three.',
    rows: () => _ptObjRows(SURVIVAL_PICK_WEIGHTS, { trick: 'Trick', sleight: 'Sleight', knack: 'Knack', limit: 'Limit', event: 'Event' }) },
  { id: 'guidedpick', group: 'Pick of three', type: 'w', title: 'Schedule / Guided pick of three',
    desc: 'The type of each offer on the Schedule\'s pick of three (after a cleared round) and Guided\'s free pick. Rolled per offer, like the Flow table.',
    how: 'Ratios. There is no Limit row here: the Schedule sells limits through its Raise obligation instead.',
    rows: () => _ptObjRows(GUIDED_PICK_WEIGHTS, { trick: 'Trick', sleight: 'Sleight', knack: 'Knack', event: 'Event' }) },

  { id: 'rgbuff', group: gridName('reward'), type: 'w', title: `${gridName('reward')} tiles`,
    desc: 'What each buff tile on ' + gridName('reward', { a: true }) + ' is. Every buff cell rolls this table. Tricks are also guaranteed a minimum count per grid, so their real share is higher than the raw weight.',
    how: 'Ratios. Raise a row to see that tile more often. improve_* tiles fall back to a Trick when there is nothing to improve.',
    rows: () => REWARD_BUFF_CATS.map(c => ({ k: c.kind, label: c.kind, get: () => c.weight, set: v => { c.weight = v; } })) },
  { id: 'rgimprove', group: gridName('reward'), type: 'n', title: 'Improve a Trick tiles, Classic with a full Trick tray',
    desc: 'In Classic, while the Trick Limit is reached, a tile on ' + gridName('reward', { a: true }) + ' or ' + gridName('prize', { a: true }) + ' is an Improve a Trick tile this many times as often as the table says. Knack and Sleight improvements are not changed. The row is scaled so the chance itself is multiplied.',
    how: '1 turns it off. At 2 a tile that was Improve a Trick about 3% of the time is one about 6% of the time.',
    rows: () => [{ k: 'v', label: 'Times as often', get: () => IMPROVE_FULL_TRAY_MULT, set: v => { IMPROVE_FULL_TRAY_MULT = v; } }] },
  { id: 'rgprize', group: gridName('reward'), type: 'w', title: `${gridName('prize')} tiles`,
    desc: `The same roll for the ${gridName('prize')} after a boss meeting. No common resource tiles here: entities and permanent upgrades only.`,
    how: `Ratios. Limit tiles are also capped at 3 per ${gridName('prize')} whatever this says.`,
    rows: () => REWARD_PRIZE_CATS.map(c => ({ k: c.kind, label: c.kind, get: () => c.weight, set: v => { c.weight = v; } })) },

  { id: 'deckops', group: 'Deck editing', type: 'w', title: 'Deck edit operations',
    desc: 'Which card operations the Flow deck editor offers (three are drawn without repeats), and which card tiles the ' + gridName('reward') + ' offers. suit2/rank2 are the dual cards. replay, suit2 and rank2 are EVENT ONLY: only an event draws them, and an event buffs x pips at x2 and x mult at x3 where every editor buffs both at x1.5.',
    how: 'Ratios. A higher weight means that operation shows up more often among the three. Operations missing from the table count as 8.',
    rows: () => _ptObjRows(FLOWR_OP_WEIGHTS) },
  { id: 'dual', group: 'Deck editing', type: 'p1', title: 'Card buff landing chance',
    desc: 'When a card buff or a Second Suit / Second Rank operation is applied, the chance each selected card actually takes it. One card always does. Luck raises it; Full Stack raises it by a quarter.',
    how: '100% means every selected card always takes it.',
    rows: () => [{ k: 'v', label: 'Chance per card', get: () => FLOWR_DUAL_CHANCE, set: v => { FLOWR_DUAL_CHANCE = v; } }] },
  { id: 'growgrid', group: 'Pick of three', type: 'p1', title: 'Growing Balance Sheet (Classic)',
    desc: 'In Classic, the chance an ordinary Balance Sheet opens as three tiles and rolls for more, and the chance each roll adds a row or a column (a miss stops it). r725, the owner\'s experiment.',
    how: 'Open 0 turns it off. Grow 65% means about 2 extra lines on average before it stops.',
    rows: () => [{ k: 'open', label: 'Grids that grow', get: () => RG_GROW_OPEN, set: v => { RG_GROW_OPEN = v; } },
                 { k: 'step', label: 'Each roll grows', get: () => RG_GROW_STEP, set: v => { RG_GROW_STEP = v; } }] },
  { id: 'suitpack', group: 'Deck editing', type: 'p1', title: 'Crowns / Crescents pack chance',
    desc: 'On a card pack screen, the chance the last offer is a pack of a new suit: six Crowns (face cards) or six Crescents (any ranks), half and half.',
    how: '0 turns them off. At 25% about one card pack screen in four shows one.',
    rows: () => [{ k: 'v', label: 'Chance per screen', get: () => SUIT_PACK_CHANCE, set: v => { SUIT_PACK_CHANCE = v; } }] },

  { id: 'leveltype', group: 'Levels', type: 'p1', title: 'Flow shaped level chance',
    desc: 'From level 3, the chance a Flow level is a Relay (three quotas in a row) instead of a plain quota. Line Quotas is not rolled on the one-reward rule: it is every fifth level, three lines, and pays one more reward. Its chance here applies only with One reward a level-up switched off (dev -> Flow).',
    how: '0% switches that shape off in Flow. The two together are the share of shaped levels.',
    rows: () => [{ k: 'lines', label: 'Line Quotas', get: () => LEVEL_TYPE_LINES_CHANCE, set: v => { LEVEL_TYPE_LINES_CHANCE = v; } },
                 { k: 'relay', label: 'Relay', get: () => LEVEL_TYPE_RELAY_CHANCE, set: v => { LEVEL_TYPE_RELAY_CHANCE = v; } }] },

  { id: 'mapfill', group: 'Schedule map', type: 'w', title: 'Schedule obligation mix',
    desc: 'What fills the free cells of a Schedule map once the minimums are placed (1 shop, 1 challenge tile, 2 events; in IT\u2019s quarter also 1 ' + gridName('reward') + '). The reward row is used only in IT\u2019s quarter, and a map holds 2 ' + gridName('reward', { plural: true }) + ' at most. A challenge tile is an audit 40% of the time, else a priority account (a one-on-one when its ask is a boss handicap).',
    how: 'Ratios. Raise a row to see more of that obligation on the board. Maps that fail validation are re-rolled, so extreme numbers just cost generation time.',
    rows: () => MAP_FILL_W.map(e => ({ k: e[0], label: e[0], get: () => e[1], set: v => { e[1] = v; } })) },
  { id: 'mapmystery', group: 'Schedule map', type: 'w', title: 'What a mystery tile is',
    desc: 'A mystery (???) tile is rolled from this table when the map is drawn and shown when you commit to it. mini is a one-on-one: a priority account whose ask is a boss\u2019s handicap at half strength. reward is ' + gridName('reward', { a: true }) + ' in any quarter, still 2 a map at most. The last slot never rolls a plain round.',
    how: 'Ratios. Up to 2 mysteries a map (3 in R&D\u2019s quarter).',
    rows: () => MAP_MYSTERY_W.map(e => ({ k: e[0], label: e[0], get: () => e[1], set: v => { e[1] = v; } })) },
  { id: 'mapblank', group: 'Schedule map', type: 'w', title: 'Blank cells per map',
    desc: 'How many dead (blank) cells a Schedule map carries in its middle slots.',
    how: 'Ratios. Fewer blanks means more obligations to choose from.',
    rows: () => _ptArrRows(MAP_BLANK_ODDS, ['0 blanks', '1 blank', '2 blanks']) },
  { id: 'mapfunnel', group: 'Schedule map', type: 'w', title: 'Last slot width',
    desc: 'How many of the four lanes in the last slot before the boss meeting hold a real obligation.',
    how: 'Ratios. More solid lanes means more ways into the boss meeting.',
    rows: () => _ptObjRows(MAP_FUNNEL_SOLID_ODDS, { 2: '2 lanes', 3: '3 lanes', 4: '4 lanes' }) },

  { id: 'guidedx', group: 'Guided', type: 'p', title: 'Guided crossroads offers',
    desc: 'Guided only. Each kind is rolled on its own for the four-tile crossroads; anything left empty becomes an event.',
    how: 'Each row is an independent chance. Raising several above 50% crowds the board and the later rows get trimmed.',
    rows: () => GUIDED_ODDS.map(o => ({ k: o.kind, label: o.kind, get: () => o.chance, set: v => { o.chance = v; } })) },

  { id: 'sqshape3', group: 'Poker Squares', type: 'w', title: 'Squares 3-cell shapes',
    desc: 'How often each 3-cell tile shape is dealt. Shapes come from a bag, so a shape is not repeated until the bag empties.',
    how: 'Ratios. I is the straight bar.',
    rows: () => _ptArrRows(SQ_SHAPE_W[3], ['I', 'L']), after: () => { if (typeof sqBags !== 'undefined') sqBags = {}; } },
  { id: 'sqshape4', group: 'Poker Squares', type: 'w', title: 'Squares 4-cell shapes',
    desc: 'How often each 4-cell tile shape is dealt, from the same bag.',
    how: 'Ratios. I is the straight bar and is kept light on purpose.',
    rows: () => _ptArrRows(SQ_SHAPE_W[4], ['I', 'O', 'T', 'S', 'Z', 'J', 'L']), after: () => { if (typeof sqBags !== 'undefined') sqBags = {}; } },
  { id: 'deptmult', group: 'Schedule map', type: 'n', title: 'Department leans',
    desc: 'Each Schedule quarter belongs to one department (js/departments.js). Its own obligation is this many times as likely in the map\'s free cells, and a department weighs this much more when the quarter is its favourite.',
    how: '1 switches a lean off. The tile lean also moves the share of audits and hard rounds when the department is Legal or Operations.',
    rows: () => _ptObjRows(DEPT_CFG, { tileMult: 'Own obligation, x', favMult: 'Favourite quarter, x', lunchMult: 'Own R&R perk, x' }).filter(r => r.k === 'tileMult' || r.k === 'favMult' || r.k === 'lunchMult') },
  { id: 'deptpct', group: 'Schedule map', type: 'p', title: 'Department shares',
    desc: 'How often a map\'s event comes from the department\'s own pool, and how often an entity offer (after its rarity is rolled) is drawn from the Tricks, Knacks and Sleights with the department\'s focus tags.',
    how: '0 switches the share off. The offer lean is on top of the matches a plain draw already finds.',
    rows: () => _ptObjRows(DEPT_CFG, { eventPct: 'Events from its pool, %', leanPct: 'Offers leaning to its focus, %' }).filter(r => r.k === 'eventPct' || r.k === 'leanPct') },
  { id: 'lunch', group: 'Schedule map', type: 'w', title: 'R&R perks',
    desc: 'What leaving a Schedule slot after one obligation pays (js/skip-perks.js), rolled when you leave. A perk that cannot land right now is not rolled. The quarter\u2019s department makes its own perk more likely (Department leans, "Own R&R perk, x") (Accounting credits, HR charges, Operations stock, IT path, R&D permaprime, Marketing card buffs, Legal a picked improvement, Sales a random improvement).',
    how: 'Ratios. The player sees only the department\u2019s perk and its chance, never this table.',
    rows: () => _ptObjRows(LUNCH_W, { charges: '+5 Sleight charges', permaprime: 'Permaprime a random Trick', stock: '+1 swap, +1 discard for good',
      path: '+2 path, next grid', cardbuff: '3 deck cards buffed', improve: 'A random improvement', credits: '+10 to 20 credits', pick: 'An improvement you pick' }) },
  { id: 'sidecfg', group: 'Schedule map', type: 'n', title: 'Side projects',
    desc: 'The chance a quarter\u2019s schedule deals a side project (two linked levels in one lane, js/side-projects.js), and how many a run may have.',
    how: 'Percent a quarter, then the cap. A quarter with no two rounds one above the other in a lane deals none.',
    rows: () => _ptObjRows(SIDE_CFG, { chance: 'Chance a quarter, %', max: 'At most, a run' }) },
  { id: 'sidecost', group: 'Schedule map', type: 'w', title: 'Side project costs',
    desc: 'What a side project costs while it runs (the two levels), rolled at map build. HALF A BOSS is never rolled when a half is a one-on-one.',
    how: 'Ratios. 0 takes a cost out.',
    rows: () => _ptObjRows(SIDE_COST_W, { goal: 'QUOTA +15%', time: '-20s', stock: '-1 swap, -1 discard', hand: 'Hand Limit -1', focus: 'Focus at half rate', boss: 'Half a boss', war: '+3 War cards in the deck' }) },
  { id: 'sidepay', group: 'Schedule map', type: 'w', title: 'Side project rewards',
    desc: 'What a side project pays when its second level is cleared. One that cannot land pays the credits instead.',
    how: 'Ratios. 0 takes a reward out.',
    rows: () => _ptObjRows(SIDE_PAY_W, { tricks: 'Pick an epic+ Trick', permaprime: 'Permaprime a Trick you pick', tiers: 'Two improvements, picked', knacks: 'Pick a rare+ Knack', credits: '40 credits', slot: '+1 Trick Limit' }) },
  { id: 'sidepen', group: 'Schedule map', type: 'w', title: 'Side project penalties',
    desc: 'What walking away after the first level costs, on top of the cost already paid.',
    how: 'Ratios. 0 takes a penalty out.',
    rows: () => _ptObjRows(SIDE_PEN_W, { review: 'Boss +10%', credits: '-20 credits', tier: 'Lose an improvement', stays: 'The cost lasts to the boss meeting' }) },
  { id: 'offerneed', group: 'Rarity', type: 'n', title: 'Tricks for hands you cannot play yet',
    desc: 'A Trick that needs a bigger hand than your Hand Limit allows, or a flush before flushes are unlocked (TRICK_NEEDS), is still offered, at this share of its usual weight within its tier.',
    how: '100 offers them as often as any other Trick of the tier; 0 never offers them until the hand is playable.',
    rows: () => _ptObjRows(OFFER_NEED_W, { unplayable: 'Weight, % of normal' }) },
  { id: 'offerrecent', group: 'Rarity', type: 'n', title: 'Offers you were just shown',
    desc: 'A Trick, Knack or Sleight shown on one of your last few pick screens (rerolls count) is offered at this share of its usual weight within its tier. Owned ones are not affected.',
    how: '100 turns it off; 0 never shows a recent offer again while others are left. Screens is how many recent screens are remembered.',
    rows: () => _ptObjRows(OFFER_RECENT_W, { weight: 'Weight, % of normal', screens: 'Screens remembered' }) },
];

// The shipped values, taken before any override lands.
const _ptShipped = {};
PROB_TABLES.forEach(t => { _ptShipped[t.id] = {}; t.rows().forEach(r => { _ptShipped[t.id][r.k] = r.get(); }); });

let probOverrides = (() => { try { return JSON.parse(localStorage.getItem(PROB_KEY) || '{}') || {}; } catch (e) { return {}; } })();
function _ptSave() { try { localStorage.setItem(PROB_KEY, JSON.stringify(probOverrides)); } catch (e) {} }
// Apply stored overrides now.
PROB_TABLES.forEach(t => {
  const o = probOverrides[t.id]; if (!o) return;
  t.rows().forEach(r => { if (typeof o[r.k] === 'number') r.set(o[r.k]); });
  if (t.after) t.after();
});

function probSet(tid, k, v) {
  const t = PROB_TABLES.find(x => x.id === tid); if (!t) return;
  const r = t.rows().find(x => x.k === k); if (!r) return;
  let n = parseFloat(v); if (!Number.isFinite(n)) return;
  // Chances are typed as percent.
  if (t.type === 'p' || t.type === 'p1') n = n / 100;
  n = Math.max(0, n);
  if (t.type === 'p' || t.type === 'p1') n = Math.min(1, n);
  r.set(n);
  const shipped = _ptShipped[t.id][k];
  probOverrides[t.id] = probOverrides[t.id] || {};
  if (Math.abs(n - shipped) < 1e-9) delete probOverrides[t.id][k]; else probOverrides[t.id][k] = n;
  if (!Object.keys(probOverrides[t.id]).length) delete probOverrides[t.id];
  _ptSave();
  if (t.after) t.after();
  devRenderProbTables(tid);
}
function probResetTable(tid) {
  const t = PROB_TABLES.find(x => x.id === tid); if (!t) return;
  t.rows().forEach(r => r.set(_ptShipped[t.id][r.k]));
  delete probOverrides[t.id]; _ptSave();
  if (t.after) t.after();
  devRenderProbTables();
}
function probResetAll() { PROB_TABLES.forEach(t => probResetTable(t.id)); }
function probTablesTuned() { return Object.keys(probOverrides).length; }

// ── The editor ──
function _ptTableHTML(t) {
  const rows = t.rows();
  const tot = rows.reduce((a, r) => a + Math.max(0, r.get()), 0) || 1;
  const tuned = probOverrides[t.id] || {};
  const pct = t.type === 'p' || t.type === 'p1';
  const body = rows.map(r => {
    const v = r.get();
    const shown = pct ? +(v * 100).toFixed(2) : +(+v).toFixed(3);
    const share = t.type === 'w' ? `${(Math.max(0, v) / tot * 100).toFixed(1)}%` : '';
    const mark = (r.k in tuned) ? ' dev-pt-tuned' : '';
    return `<label class="dev-pt-row${mark}" title="shipped: ${pct ? (+(_ptShipped[t.id][r.k] * 100).toFixed(2)) + '%' : _ptShipped[t.id][r.k]}">
      <span class="dev-pt-k">${r.label}</span>
      <input type="number" min="0" step="${pct ? 1 : (t.type === 'n' ? 0.1 : 0.5)}" value="${shown}"
        onchange="probSet('${t.id}','${r.k}',this.value)">${pct ? '<i>%</i>' : ''}
      <span class="dev-pt-share">${share}</span>
    </label>`;
  }).join('');
  const kind = t.type === 'w' ? 'weights: the share column is the real chance'
             : t.type === 'n' ? 'multipliers' : 'independent chances';
  return `<div class="dev-pt" data-pt="${t.id}">
    <div class="dev-pt-head"><b>${t.title}</b> <span class="dev-pt-kind">${kind}</span>
      <button class="dev-btn dev-pt-reset" onclick="probResetTable('${t.id}')">Reset</button></div>
    <div class="dev-note">${t.desc}</div>
    <div class="dev-note dev-pt-how"><b>Tuning:</b> ${t.how}</div>
    <div class="dev-pt-rows">${body}</div>
  </div>`;
}
function devRenderProbTables(onlyId) {
  const host = document.getElementById('dev-prob-tables'); if (!host) return;
  if (onlyId) {
    const el = host.querySelector(`[data-pt="${onlyId}"]`);
    const t = PROB_TABLES.find(x => x.id === onlyId);
    if (el && t) { el.outerHTML = _ptTableHTML(t); return; }
  }
  let html = '', grp = '';
  PROB_TABLES.forEach(t => {
    if (t.group !== grp) { grp = t.group; html += `<div class="dev-pt-group">${grp}</div>`; }
    html += _ptTableHTML(t);
  });
  host.innerHTML = html;
}
