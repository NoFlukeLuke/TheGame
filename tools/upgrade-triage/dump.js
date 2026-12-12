// Upgrade triage dump (r908). Loads the shipped game through the sim harness and writes one
// record per live Trick, Sleight and Knack for the owner's upgrade triage page: the v1 sentence,
// every number in its BAL row, and its upgrade ladder as the page should open it.
//
//   node tools/upgrade-triage/dump.js [--out file.json]
//
// What the ladder is, per type (owner, r908):
//   Trick    the game's own ladder, v2 to v5. v5 reads the last ladder row (what v6 was); the row
//            it skipped is kept in `fold` so the page can say what was folded in.
//   Sleight  a PROPOSAL of 3 upgrades (the game still runs v6): charges +25% an upgrade
//            (compounding, at least +1), and the ladder's distinct non-charge changes laid over
//            the three, the last row always last.
//   Knack    today's ladder with rows that change nothing dropped (0 to 5 upgrades).
const fs = require('fs');
const path = require('path');
const { load } = require('../sim/harness');

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const out = outAt >= 0 ? args[outAt + 1] : path.join(__dirname, 'page', 'data.json');

const G = load();
if (G.errors.length) { console.error('game load errors', G.errors); process.exit(1); }

// Ladder rows an entity can actually reach when a hook jumps tiers (js/improve.js IMPROVE_HOOKS).
const JUMPS = { shape_line: [5], undue_influence: [5], dazed: [3, 5] };

const raw = G.eval(`(() => {
  const live = { trick: UPGRADE_MAX_TIER.trick, sleight: UPGRADE_MAX_TIER.sleight, knack: UPGRADE_MAX_TIER.knack };
  // Read all six ladder rows: with every type at the full length a tier IS its row.
  UPGRADE_MAX_TIER.trick = UPGRADE_MAX_TIER.sleight = UPGRADE_MAX_TIER.knack = IMPROVE_MAX_TIER;
  const rec = [];
  const one = (type, e) => {
    const base = BAL_BASE[e.id] || null;
    const can = !!(IMPROVE_PLAN[e.id] || improveStepsFor(e.id));
    const rows = [];
    for (let t = 0; t <= IMPROVE_MAX_TIER; t++) {
      if (t && !can) break;
      entityTier[e.id] = t; applyEntityTiers();
      const b = BAL[e.id] || {}, nums = {};
      Object.keys(b).forEach(k => { if (typeof b[k] === 'number') nums[k] = b[k]; });
      rows.push({ d: String(e.desc || ''), n: nums, name: e.name,
        ch: type === 'sleight' ? (e.durability === 'infinite' ? 'inf' : (typeof e.durability === 'number' ? sleightBaseCharges(e) : null)) : null });
    }
    delete entityTier[e.id];
    rec.push({ t: type, id: e.id, name: rows[0].name, rar: e.tier || e.rarity || 'common', emoji: e.emoji || (type === 'trick' && typeof trickEmoji === 'function' ? trickEmoji(e) : ''),
      tags: e.tags || [], fused: !!e.fused, roleOnly: !!e.roleOnly, startOnly: !!e.startOnly, act: e.activation || '',
      can, hasBal: !!base, rows });
  };
  TRICK_POOL_ALL.forEach(e => { if (e && !e.retired) one('trick', e); });
  SLEIGHT_POOL.forEach(e => { if (e && !e.retired) one('sleight', e); });
  KNACK_POOL.forEach(e => { if (e && !e.retired) one('knack', e); });
  applyEntityTiers();
  Object.assign(UPGRADE_MAX_TIER, live);
  return JSON.stringify({ rec, live, build: typeof BUILD !== 'undefined' ? BUILD : '' });
})()`);
const { rec, live, build } = JSON.parse(raw);

const shape = d => d.replace(/\d+(?:\.\d+)?/g, '#');
const CHARGE_KEYS = new Set(['charges', 'use_seconds']);   // use_seconds is charges x seconds (Fight the Power)
// A key that only ever reads 0 or 1 and changes along the ladder is a switch: the sentence says what it does.
function switches(rows) {
  const sw = new Set();
  if (rows.length < 2) return sw;
  Object.keys(rows[0].n).forEach(k => {
    const vals = rows.map(r => r.n[k]);
    if (vals.every(v => v === 0 || v === 1) && new Set(vals).size > 1) sw.add(k);
  });
  return sw;
}
function step(prev, cur, sw, skipCharges) {
  const n = {}, s = [];
  Object.keys(cur.n).forEach(k => {
    if (cur.n[k] === prev.n[k]) return;
    if (skipCharges && CHARGE_KEYS.has(k)) return;
    if (sw.has(k)) s.push(k); else n[k] = cur.n[k];
  });
  const k = shape(prev.d) !== shape(cur.d) ? 'rule' : (Object.keys(n).length || s.length || prev.d !== cur.d) ? 'num' : 'same';
  return { n, s, d: cur.d, k };
}
// The sentence's SHAPE (numbers out), so a printed charge count does not make a row look different.
const sig = (r, noCh) => shape(r.d) + '|' + Object.keys(r.n).filter(k => !(noCh && CHARGE_KEYS.has(k))).map(k => k + '=' + r.n[k]).join(',');

const ents = rec.map(e => {
  const rows = e.rows, sw = switches(rows);
  const o = { t: e.t, id: e.id, name: e.name, rar: e.rar, desc: rows[0].d,
    nums: Object.keys(rows[0].n).filter(k => !sw.has(k)).map(k => [k, rows[0].n[k]]), up: [], flags: [] };
  if (e.fused) o.fused = 1;
  if (e.act) o.act = e.act;
  if (rows[0].ch != null) o.ch = rows[0].ch;
  if (rows.length > 1 && rows[5].name !== rows[0].name) o.top = rows[5].name;
  // today's game, for reference: every row's sentence
  if (rows.length > 1 && e.t === 'sleight') o.was = rows.slice(1).map(r => r.d);
  if (e.id === 'changeling' || e.id === 'floater') o.flags.push('Its upgrades pass to whatever it has become.');
  if (e.roleOnly) o.flags.push('Arrives fully upgraded when its Sleight changes role. Never upgraded on its own.');
  if (e.startOnly) o.flags.push('A protocol gives this at the start. Never offered.');
  if (!e.can) { o.flags.push(e.hasBal ? 'No upgrades today: none of its numbers is set to grow.' : 'No upgrades today: it has no numbers.'); return o; }

  if (e.t === 'trick') {
    const reach = JUMPS[e.id] || [1, 2, 3, 5];
    let prev = rows[0];
    reach.forEach(r => { o.up.push({ ...step(prev, rows[r], sw), row: r }); prev = rows[r]; });
    if (!JUMPS[e.id]) {
      const a = step(rows[3], rows[4], sw), b = step(rows[4], rows[5], sw);
      o.fold = { d: rows[4].d, k4: a.k, k5: b.k, n: a.n };
      if (a.k === 'rule' && b.k === 'rule') o.flags.push('REVIEW: v5 and v6 were both rule changes. The new v5 holds both.');
      else if (a.k === 'rule') o.flags.push('The old v5 was a rule change and the old v6 a number. The new v5 holds both.');
    } else o.flags.push('Upgrades once, straight to its top version.');
  } else if (e.t === 'sleight') {
    const reach = JUMPS[e.id] || [1, 2, 3, 4, 5];
    const D = reach.filter((r, i) => sig(rows[r], true) !== sig(rows[i ? reach[i - 1] : 0], true));
    let picks;
    if (D.length <= 3) picks = Array(3 - D.length).fill(null).concat(D);
    else { picks = [D[0], D[Math.round((D.length - 1) / 2)], D[D.length - 1]]; o.flags.push(`REVIEW: ${D.length} separate changes today, folded into 3 upgrades.`); }
    let prev = rows[0], c = typeof rows[0].ch === 'number' ? rows[0].ch : null;
    picks.forEach(r => {
      const st = r == null ? { n: {}, s: [], d: prev.d, k: 'same' } : step(prev, rows[r], sw, true);
      if (c != null) { c = c + Math.max(1, Math.round(c * 0.25)); st.n = { charges: c, ...st.n }; if (st.k === 'same') st.k = 'num'; }
      st.d = st.d.replace(/\s*\(\d+ charges?\)/g, '');   // the proposal's charges are its own number
      if (r != null) { st.row = r; prev = rows[r]; }
      o.up.push(st);
    });
    if (c == null && picks.some(r => r == null)) o.flags.push('REVIEW: no charges to raise, so an upgrade here does nothing yet.');
    o.chWas = rows.map(r => r.ch);
  } else {
    const reach = JUMPS[e.id] || [1, 2, 3, 4, 5];
    let prev = rows[0];
    reach.forEach(r => { const st = step(prev, rows[r], sw); if (st.k === 'same') { o.same = (o.same || 0) + 1; return; } o.up.push({ ...st, row: r }); prev = rows[r]; });
    if (!o.up.length) o.flags.push('Its upgrades change nothing a player can read (the work is done in code).');
  }
  return o;
});

fs.writeFileSync(out, JSON.stringify({ build, live, ents }));
const by = t => ents.filter(e => e.t === t);
console.log(`wrote ${out}: ${by('trick').length} Tricks, ${by('sleight').length} Sleights, ${by('knack').length} Knacks, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
console.log('flagged for review:', ents.filter(e => e.flags.some(f => f.startsWith('REVIEW'))).map(e => e.t[0] + ':' + e.name).join(', '));
