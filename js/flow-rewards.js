// ══════════════════════════════════════════════
// FLOW MULTI-REWARD CHAIN (r325)
// ══════════════════════════════════════════════
// A Flow level-up can pay MORE THAN ONE reward screen. On each goal clear the
// count is rolled as a CHAIN - a chance of a 2nd, then (only if you got the
// 2nd) a chance of a 3rd, and so on to a cap of 5 - and each chance is a GOOD
// roll, so Luck multiplies it (luckChance: 30% at luck 10 is 33%).
//
// The count is announced by a COUNTER CARD over the board: it lands on x1 and
// every further reward CUTS IN - a stinger, a shake, the number bumping - so a
// big roll reads as the game interrupting itself with more. While a chain has
// screens left, the TOP EDGES of the queued chips peek out behind the current
// one, staggered, each in its kind's own colour, so "how much is still coming"
// is on screen without a number.
//
// The chain's screens (kinds): pick3 (the ordinary Survival pick), limits,
// deck (the deck-edit takeover below), sleights, improve. Ordering has three
// phases (owner spec):
//   1. until 2 EXTRA rewards have been rolled this run: the fixed dev-tunable
//      order (pick3, limits, deck, sleights, improve).
//   2. after that: shuffled, with slot 1 the ordinary pick3 at exactly 30%.
//   3. after the 2nd inspection is beaten: fully shuffled.
//
// FLOW ONLY. Survival keeps its single pick (the chain leans on Flow having no
// round clock to burn - five screens between Survival's 2:00 rounds is a wall).
// The post-boss prize grid and any bonus pick bypass the chain entirely.
//
// HOW IT HOOKS IN - three one-line seams, nothing else in the engine changes:
//   - survivalShowPick: `flowrMaybeStart()` takes over the goal-clear pick.
//   - survivalChoose:   `flowrAfterStep()` before its triggerLevelUp tail - a
//     mid-chain choose shows the next screen instead of dealing.
//   - finishSurvival (js/reward-grid.js): same guard, for the rare reward-grid
//     offer taken mid-chain.
// The LEVEL-UP RUNS ONCE, at the chain's end (flowrFinish), with the ordinary
// goal-clear carry-over - every screen before it only grants.

const FLOWR_MAX  = 5;

// ══════════════════════════════════════════════
// THE TABLE (r373) - two flat rolls, no chain, no order
// ══════════════════════════════════════════════
// Owner: *"is there a better way to work out the odds for getting more rewards?
// should it just be a certain percent chance that a given amount happens instead
// of a stacked chance?"* and *"the order shouldn't always be consistent ... we
// still want to favor certain options appearing, but not care about when they
// appear."*
//
// So the r325/r371 machinery is gone - the stacked chain, the fixed phase-1
// ORDER, the three phases, the permutation draw. There are now exactly TWO
// rolls, and both are ordinary weighted tables:
//
//   1. HOW MANY rewards this level-up pays - `counts`, a direct distribution
//      over 1..5 rather than a chance-of-one-more compounded four times.
//   2. WHAT EACH ONE IS - `odds`, rolled INDEPENDENTLY PER SLOT (with
//      replacement), so a kind's number is simply its share of every reward
//      screen in the game and says nothing about where it lands.
//
// A STACKED CHAIN COULD NOT EXPRESS THE OWNER'S TABLE. Under it the count and
// the kind were welded together - a kind's frequency was "the chain reached my
// slot" x "the order put me there" - so "cards on 15% of screens" was not a
// number anyone could set. Here it is the number.
//
// INDEPENDENT PER SLOT MEANS A CHAIN CAN REPEAT A KIND, deliberately: deduping
// would quietly make the printed odds wrong, and two pick-3 screens are two
// different sets of offers. Measured below.
const FLOWR_DEF  = {
  on: true,
  // Relative weight of 1..5 rewards. Owner's row, and it sums to 100 - so these
  // ARE the percentages. It is still normalised on read, which costs nothing and
  // means a retune that does not add up still plays the ratios it sets (the dev
  // panel prints what a row actually comes out as).
  // r391: +10 moved from 1 to 2 (owner: "tune up the chances of a second").
  // r621 (owner): 33 / 34 / 18 / 10 / 5 (was 38 / 42 / 10 / 6 / 4): a single
  // reward is rarer and three or more come about half again as often.
  counts: [33, 34, 18, 10, 5],
  // Share of every reward screen AFTER Tricks take theirs (r548): the Tricks
  // share is `trick` below, and these weights split the rest in their ratios.
  // r441: PICK 3 is the most common of the rest (owner), the SHOP is a reward
  // at 10. A `tricks` key here is ignored.
  // r706 (owner): an EVENT can take a reward screen's place, at `event`.
  // r869 (owner): `sheet` is the Balance Sheet as a reward. Tricks take their share first, so 10 here is about 5% of screens.
  odds: { pick3: 25, shop: 10, cards: 7, deck: 7, sleights: 8, limits: 8, improve: 4, knacks: 6, event: 5, sheet: 10 },
  // r548 (owner): TRICKS take a share of every screen set by the TRAY, not the
  // table. The run's first reward is a Tricks screen `first`% of the time, and
  // a miss makes the next level-up's first reward one. After that the share is
  // `base` minus `step` per Trick in the tray that came from a Tricks screen
  // (one taken from a pick of three does not count), never under `floor`.
  // r754: `flat` is the Tricks share when Settings -> Run -> Reward odds adapt is OFF.
  trick: { first: 90, base: 70, step: 10, floor: 30, flat: 40 },
  // r548 (owner): the SHOP is offered only with credits over `min`, and over
  // `rich` its weight takes +`richBonus`.
  shop: { min: 25, rich: 50, richBonus: 5 },
  // THE ONLY THING THAT STILL CARES ABOUT WHEN: the opening levels lean toward
  // LIMITS and switch IMPROVE off, because early on there is almost nothing
  // owned worth improving and a limit compounds for the rest of the run. It is
  // an OVERRIDE MAP over `odds`, not a second table, so a kind absent from it
  // keeps its ordinary share. The two moves cancel (+10 / -10), so the table
  // still sums to 100.
  early: { limits: 12, improve: 0 },
};
const FLOWR_EARLY_LEVELS = 5;              // `early` applies while level <= this

// ── REPEATS WITHIN ONE CHAIN (r374) ──
// Owner: *"the only one i don't want to see repeat is the generic pick three.
// the rest can, but should be pushed away from that trend if possible. not
// worried about it changing the odds on the grid so much."*
//
// So a kind already drawn in THIS chain has its weight multiplied by the damp
// for each time it has been drawn - compounding, so a third is rarer than a
// second - and PICK 3 is damped to nothing. That is the difference between
// "discouraged" and "never", in one mechanism.
//
// IT DOES MOVE THE MARGINALS, which the owner has accepted: weight taken off a
// repeat has to land somewhere, and it lands on the kinds not yet drawn. The
// shift is small because most chains are short (1 or 2 screens, 80% of them) -
// measured in the table at the head of this file.
const FLOWR_NO_REPEAT   = new Set(['pick3', 'sheet']);   // r869: one Balance Sheet a chain
const FLOWR_REPEAT_DAMP = 0.3;
const FLOWR_KEY  = 'lethe.flowRewards.v2'; // OVERRIDES ONLY (the goal-tuner rule)

const FLOWR_KINDS = {
  pick3:    { label: () => 'CHOOSE ONE', short: 'PICK 3',   color: '#5ad4c0' },
  cards:    { label: () => 'CARD PACK',  short: 'CARDS',    color: '#7fd45a' },
  deck:     { label: () => 'DECK EDIT',  short: 'DECK',     color: '#4aa3e0' },
  sleights: { label: () => flowrEntityWord('sleight', true),  short: () => flowrEntityWord('sleight', true), color: '#c07aee' },
  limits:   { label: () => 'LIMIT BREAK', short: 'LIMIT BREAK',   color: '#d4a017' },
  improve:  { label: () => 'UPGRADE',    short: 'UPGRADE',  color: '#e0813a' },
  knacks:   { label: () => flowrEntityWord('knack', true),    short: () => flowrEntityWord('knack', true),   color: '#ff6fa5' },
  tricks:   { label: () => flowrEntityWord('trick', true),    short: () => flowrEntityWord('trick', true),   color: '#e8dd54' },
  shop:     { label: () => 'SHOP',       short: 'SHOP',     color: '#ff9a3d' },
  event:    { label: () => 'EVENT',      short: 'EVENT',    color: '#6fc3ff' },
  sheet:    { label: () => gridName('reward', { bare: true, caps: true }), short: () => gridName('reward', { bare: true, caps: true }), color: '#c9a227' },
  // r409: the post-boss PRIZE GRID as a chain step. It is never ROLLED - it is
  // only ever placed first in a boss chain - so it is kept out of
  // FLOWR_KIND_IDS, which is what the odds tables and the dev panel walk.
  prize:    { label: () => gridName('prize', { caps: true }), short: () => gridName('prize', { bare: true, caps: true }), color: '#ffc94a' },
  // r677: a challenge card's Card buffs stage 2 (js/challenge-rewards.js). Never rolled either.
  cardpick: { label: () => 'BUFF CARDS', short: 'BUFF',     color: '#9be36b' },
  buffs:    { label: () => 'CARD BUFF',  short: 'BUFF',     color: '#5ad4c0' },   // r885: Full Stack's extra reward
  // r728: a forced penalty (difficulty tier 4+, js/difficulty.js); never rolled from the odds table.
  penalty:  { label: () => 'PENALTY',    short: 'PENALTY',  color: '#e0523a' },
};
// Events a Flow chain cannot host: they take the board for grids of their own,
// and the chain is holding it (r706).
const FLOWR_EVENT_OUT = new Set(['hot_streak', 'prize_ladder', 'call_it', 'overtime']);
const FLOWR_KIND_IDS = Object.keys(FLOWR_KINDS).filter(k => k !== 'prize' && k !== 'cardpick' && k !== 'penalty' && k !== 'buffs');

// ══════════════════════════════════════════════
// FLOW ECONOMY (r441) - dev panel -> Flow
// ══════════════════════════════════════════════
// Owner: leftover SWAPS reroll the reward TYPE and leftover DISCARDS reroll the
// OPTIONS, free up to what you finished the round holding, then escalating gold.
// They no longer pay credits. The score over the goal stops carrying into the
// next round and pays credits instead, and interest (1 per 10 held, the shared
// capped line) is paid at each level-up.
// `split` switches the reroll half off (back to the shared pool, stock pays gold).
// r546 (owner): the over-the-goal pay is front-loaded (`overSteps`). Each step is
// "percent over:credits added on reaching it": 10% over pays 5, 25% two more,
// then one more at 50, 100 and 200 (10 at most). It was 1 per 15%, uncapped.
const FLOWE_DEF = { split: true, overSteps: '10:5, 25:3, 50:2, 100:1, 200:1', multiStep: 10, oneReward: true };   // r557: 25% over pays 8, 50% 10, 100% 11, 200% 12 (was 7 / 8 / 9 / 10)
const FLOWE_KEY = 'lethe.flowEcon.v1';   // OVERRIDES ONLY
let flowEcon = (() => {
  try { return Object.assign({}, FLOWE_DEF, JSON.parse(localStorage.getItem(FLOWE_KEY) || '{}')); }
  catch (e) { return Object.assign({}, FLOWE_DEF); }
})();
function setFlowEcon(k, v) {
  flowEcon[k] = v;
  const ov = {};
  Object.keys(FLOWE_DEF).forEach(key => { if (flowEcon[key] !== FLOWE_DEF[key]) ov[key] = flowEcon[key]; });
  try { if (Object.keys(ov).length) localStorage.setItem(FLOWE_KEY, JSON.stringify(ov)); else localStorage.removeItem(FLOWE_KEY); } catch (e) {}
}
// r900 (owner): ONE reward a level-up. A finished challenge card adds one (crTakeFlowBonus,
// js/challenge-round.js) and so does a cleared Line Quotas level; nothing else changes
// the count. Off (dev -> Flow) brings back the random 1-5 count (FLOWR_DEF.counts).
function flowOneReward() { return flowEcon.oneReward !== false; }
function flowSplitRerolls() {
  return typeof flowActive === 'function' && flowActive() && !!flowEcon.split;
}
// Credits for the score over the goal. ONE function, read by the payment and
// by the breakdown that quotes it.
function flowOverSteps() {
  const parse = t => String(t).split(',').map(x => x.split(':').map(Number))
    .filter(p => p[0] > 0 && p[1] > 0).sort((a, b) => a[0] - b[0]);
  const st = parse(flowEcon.overSteps || '');
  return st.length ? st : parse(FLOWE_DEF.overSteps);
}
function flowOverGoalPay(over, goal) {
  if (!(goal > 0) || !(over > 0)) return 0;
  const pct = over / goal * 100;
  return flowOverSteps().reduce((t, [p, c]) => t + (pct >= p ? c : 0), 0);
}
// The breakdown's note: "5 at 10%, +2 at 25%, +1 at 50, 100, 200%".
function flowOverGoalNote() {
  const out = [];
  flowOverSteps().forEach(([p, c], i) => {
    const last = out[out.length - 1];
    if (i > 1 && last && last.c === c) last.p.push(p); else out.push({ c, p: [p] });
  });
  return out.map((g, i) => `${i ? '+' : ''}${g.c} at ${g.p.join(', ')}%`).join(', ');
}
// Every line a Flow level-up pays, for the payment and the breakdown alike.
const FLOW_PAR_SECS = 120;
// Live seconds the level being cleared took (the run stats' row: counted only while the clock could tick).
function flowLevelSecs() {
  const r = (typeof rsRow === 'function') ? rsRow(false) : null;
  return r ? (r.cleared && r.clearSecs != null ? r.clearSecs : r.secs) : null;
}
function flowEarlyPay() {
  const t = flowLevelSecs();
  return t == null ? 0 : Math.floor(Math.max(0, FLOW_PAR_SECS - t) / efficiencySecondsPerCoin());
}
function flowLevelPayLines(over, goal, held, unspent) {
  // r869 (owner): no flat pay. 1 credit per efficiencySecondsPerCoin() seconds the level took under FLOW_PAR_SECS.
  const lines = [{ label: payoutEfficiencyName(), note: `1 per ${efficiencySecondsPerCoin()}s under ${formatTime(FLOW_PAR_SECS)}`, amt: flowEarlyPay() }];
  const og = flowOverGoalPay(over, goal);
  lines.push({ label: `Over the quota (+${goal > 0 ? Math.floor(Math.max(0, over) / goal * 100) : 0}%)`,
               note: flowOverGoalNote(), amt: og });
  lines.push({ label: 'Interest', note: interestPayoutDesc(held), amt: interestPayout(held) });
  if (!flowEcon.split) lines.push({ label: 'Unused stock', note: unspentPayoutDesc(), amt: unspentPayout(unspent) });
  return lines;
}

// ── Split rerolls: the per-level-up budgets ──
// Snapshotted when the goal-clear reward opens, from the swaps and discards the
// round finished with. Free first, then PICK_REROLL_STEP x (paid this level-up).
let flowRr = { type: 0, opt: 0, paidType: 0, paidOpt: 0 };
function flowRrSnapshot() {
  flowRr = { type: Math.max(0, swaps || 0), opt: Math.max(0, discards || 0), paidType: 0, paidOpt: 0 };
  if (typeof overchoiceFree === 'function') { flowRr.type += overchoiceFree('type'); flowRr.opt += overchoiceFree('opt'); }   // r885
}
function flowRrCost(k) {
  if (flowRr[k] > 0) return 0;
  return PICK_REROLL_STEP * ((k === 'type' ? flowRr.paidType : flowRr.paidOpt) + 1);
}
function flowRrLabel(k) { return flowRr[k] > 0 ? `FREE ${flowRr[k]}` : creditsTxt(flowRrCost(k)); }
function flowRrSpend(k) {
  if (flowRr[k] > 0) { flowRr[k]--; return true; }
  const c = flowRrCost(k);
  if (coins < c) { refuse('Not enough credits'); return false; }
  if (!(typeof overchoiceRefund === 'function' && overchoiceRefund())) coins -= c;   // r885: Overchoice v4
  if (typeof updateCoinsUI === 'function') updateCoinsUI();
  if (k === 'type') flowRr.paidType++; else flowRr.paidOpt++;
  return true;
}
// DISCARD on a pick: reroll this screen's options (the screen's own reroll).
function flowRerollOptions() {
  if (!gridPickState || gridPickState.leaving) return;
  const rr = (gridPickState.actions || []).find(a => a && a.reroll);
  if (!rr || !rr._roll) { refuse('This screen has no options to reroll'); return; }
  if (!flowRrSpend('opt')) return;
  rr._roll();
  gridPickSyncButtons();
}
// SWAP on a pick: reroll what KIND of reward this screen is.
function flowRerollType() {
  if (!gridPickState || gridPickState.leaving) return;
  const cur = flowrQueue ? flowrQueue[flowrIdx] : 'pick3';
  if (cur === 'prize' || cur === 'sheet') return;
  const odds = Object.assign({}, flowrOddsNow());
  delete odds[cur];
  if (flowrQueue) flowrQueue.forEach((k, i) => { if (i !== flowrIdx && FLOWR_NO_REPEAT.has(k)) delete odds[k]; });
  let pick = null;
  for (let t = 0; t < 12 && Object.keys(odds).some(k => odds[k] > 0); t++) {
    const k = flowrRollKind(odds);
    if (k !== cur && flowrKindViable(k)) { pick = k; break; }
    delete odds[k];
  }
  if (!pick) { refuse('Nothing else to roll'); return; }
  if (!flowRrSpend('type')) return;
  flowrNoteSeen(pick);
  if (cur === 'pick3') {
    // The ordinary pick's own state goes with it; the dance is NOT cancelled.
    survivalHideContrib();
    survivalPickOverlay().classList.remove('show', 'sv-peek');
    survivalPickOffered = null;
  }
  closeGridPick();
  if (cur === 'pick3') survivalSyncPickAudio();
  if (!flowrQueue) { flowrQueue = [pick]; flowrIdx = 0; }
  else flowrQueue[flowrIdx] = pick;
  try { sfxShopOpen?.(); } catch (e) {}
  flowrShowStep();
}
// The tiles that replace REROLL and CONFIRM on a split screen.
function flowrSplitTiles() {
  const out = [];
  const rest = flowrQueue ? flowrQueue.length - flowrIdx : 0;
  // r564: console mode shows the queue on the location screen, so its tile is Peek
  // (the pick-of-three already carries one of its own).
  if (flowrConsoleOn()) {
    const has = gridPickState && (gridPickState.actions || []).some(a => a && a.label === 'Peek');
    if (!has) out.push({ icon: '\ud83d\udc41', label: 'Peek', sub: 'view grid', onClick: () => gridPeekFan(true) });
    // r565: Queue walks the rewards on the location screen.
    if (rest > 1) out.push({ icon: '\u2630', label: 'Queue', sub: `${rest} rewards`, onClick: () => flowrLocCycle() });
  } else if (rest > 1) out.push({ icon: '\u2630', label: 'Queue', sub: `${rest} rewards`,
    cls: flowrQueueOpen ? 'gp-act-on' : '', onClick: () => flowrToggleQueue() });
  if (gridPickState && gridPickState.onSkip) out.push({ icon: '\u23ed', label: 'Skip', sub: 'take none',
    onClick: () => gridPickSkipNow() });
  return out;
}

// ── The REWARD QUEUE: the stacked tabs spread out to show each title ──
let flowrQueueOpen = false;
function flowrToggleQueue(on) {
  flowrQueueOpen = (on == null) ? !flowrQueueOpen : !!on;
  document.getElementById('flowr-stack')?.classList.toggle('fst-open', flowrQueueOpen);
  if (gridPickState) gridPickRefresh(null, gridPickState.actions);
}

// ── Pseudo-forced kinds (r441) ──
// Owner: if no KNACKS reward came before a boss, the boss payout carries one.
// (The r441 "Tricks by the 3rd level-up since the boss" rule went in r548: the
// tray-set share below keeps Tricks common on its own.)
let flowrKnacksSeen = false;
function flowrNoteSeen(k) {
  if (k === 'knacks') flowrKnacksSeen = true;
}

// ── The TRICKS share (r548, owner) ──
// 'roll' until the run's first reward chain is built, 'owed' after a missed
// first roll (the next chain's first slot is Tricks), 'done' after. In SAVE_VARS.
let flowrFirstTrick = 'roll';
// Ids of the Tricks taken from a PICK OF THREE this run (the ordinary pick or
// the chain's pick3 step). They sit in the tray but do not lower the share.
let flowrPick3Tricks = [];
// Tricks in the tray that count against the share: every tray entry less the
// pick-of-three ones still in it. Selling one raises the share again.
function flowrTrickCount() {
  const ids = flowrPick3Tricks.slice();
  let n = 0;
  ((typeof trickTray !== 'undefined' && trickTray) || []).forEach(t => {
    const i = ids.indexOf(t.id);
    if (i >= 0) ids.splice(i, 1); else n++;
  });
  return n;
}
// Percent of every reward screen that is a Tricks screen, from the tray.
function flowrTrickShare() {
  const t = flowrCfg().trick;
  if (!rewardAdaptiveOn()) return Math.max(0, Math.min(100, t.flat));
  return Math.max(0, Math.min(100, Math.max(t.floor, t.base - t.step * flowrTrickCount())));
}
// Called from survivalGrant with the Trick just put in the tray: remembers it
// as a pick-of-three Trick unless the live screen is the chain's Tricks step.
function flowrNoteTrickTaken(trick) {
  if (!trick || !(typeof survivalActive === 'function' && survivalActive())) return;
  if (flowrQueue && flowrQueue[flowrIdx] === 'tricks') return;
  flowrPick3Tricks.push(trick.id);
}
// The run's first reward chain: slot 0 is Tricks `first`% of the time; a miss
// rolls slot 0 from the other kinds and owes the next chain a Tricks first slot.
// Mutates `queue` and `taken`; returns true when it set the slot.
function flowrFirstTrickSlot(queue, odds, taken) {
  if (!rewardAdaptiveOn()) return false;
  if (flowrFirstTrick === 'done' || !queue.length) return false;
  if (!flowrKindViable('tricks')) { flowrFirstTrick = 'done'; return false; }
  const hit = flowrFirstTrick === 'owed' || Math.random() * 100 < flowrCfg().trick.first;
  const was = queue[0];
  if (hit) queue[0] = 'tricks';
  else {
    const o = Object.assign({}, odds); delete o.tricks;
    queue[0] = flowrKindViable2(flowrRollKind(o));
    if (queue[0] === 'tricks') queue[0] = 'pick3';
  }
  if (taken && was !== queue[0]) {
    taken[was] = Math.max(0, (taken[was] || 0) - 1);
    taken[queue[0]] = (taken[queue[0]] || 0) + 1;
  }
  flowrFirstTrick = hit ? 'done' : 'owed';
  return true;
}

// The vocabulary, never a typed word - Settings -> Display -> Wording moves
// Tricks/Sleights/Knacks to Utilities/Vendors/Certs and these headings with it
// (r198). `short` is a function for the same reason `label` is, and it is the
// PLURAL: the tab and the location chip name the same screen, and a screen
// offering three of something reading "NOW TRICK" against a chip reading
// "TRICKS" is two names for one thing.
function flowrEntityWord(type, plural) {
  return (typeof entityLabel === 'function' ? entityLabel(type, plural) : type).toUpperCase();
}
function flowrKindShort(kind) {
  const m = FLOWR_KINDS[kind] || FLOWR_KINDS.pick3;
  return (typeof m.short === 'function') ? m.short() : m.short;
}

// ── Config (dev -> Rewards). Overrides only; an untouched knob tracks FLOWR_DEF. ──
// THE KEY IS v2. The v1 shape held `chances`/`steps`/`weights`, none of which
// exist any more, and a stored order is not translatable into a per-slot odds
// table - so it is left behind rather than half-read (the r183 hbCfg2 -> hbCfg3
// rule: a saved value beats a default, and anyone who had tuned the old chain
// would otherwise keep a table this version cannot honour).
function flowrCfg() {
  let ov = {};
  try { ov = JSON.parse(localStorage.getItem(FLOWR_KEY) || '{}') || {}; } catch (e) {}
  return {
    on: (typeof ov.on === 'boolean') ? ov.on : FLOWR_DEF.on,
    counts: Array.isArray(ov.counts) && ov.counts.length === FLOWR_MAX ? ov.counts : FLOWR_DEF.counts.slice(),
    // Both maps MERGE over the defaults, so an override for one kind survives a
    // new kind landing beside it.
    odds:  flowrMerge(FLOWR_DEF.odds,  ov.odds),
    early: flowrMerge(FLOWR_DEF.early, ov.early),
    trick: flowrMerge(FLOWR_DEF.trick, ov.trick),
    shop:  flowrMerge(FLOWR_DEF.shop,  ov.shop),
  };
}
// Merge an override map over the defaults. A stored NULL is how "the owner
// cleared a key the shipped table sets" is written down: without it, blanking
// EARLY's limits or improve could not be saved at all, because the merge would
// hand the default straight back on the next read.
function flowrMerge(def, ov) {
  const out = Object.assign({}, def, (ov && typeof ov === 'object') ? ov : {});
  Object.keys(out).forEach(k => { if (out[k] === null) delete out[k]; });
  return out;
}
function flowrSaveCfg(cfg) {
  const ov = {};
  if (cfg.on !== FLOWR_DEF.on) ov.on = cfg.on;
  if (cfg.counts.join() !== FLOWR_DEF.counts.join()) ov.counts = cfg.counts;
  // A key the default sets and the live map no longer has was CLEARED, and is
  // stored as null (see flowrMerge) rather than silently reverting.
  const diff = (live, def) => {
    const o = {};
    Object.keys(live).forEach(k => { if (live[k] !== def[k]) o[k] = live[k]; });
    Object.keys(def).forEach(k => { if (!(k in live)) o[k] = null; });
    return Object.keys(o).length ? o : null;
  };
  const od = diff(cfg.odds, FLOWR_DEF.odds);   if (od) ov.odds = od;
  const ed = diff(cfg.early, FLOWR_DEF.early); if (ed) ov.early = ed;
  const td = diff(cfg.trick, FLOWR_DEF.trick); if (td) ov.trick = td;
  const sd = diff(cfg.shop,  FLOWR_DEF.shop);  if (sd) ov.shop  = sd;
  try {
    if (Object.keys(ov).length) localStorage.setItem(FLOWR_KEY, JSON.stringify(ov));
    else localStorage.removeItem(FLOWR_KEY);
  } catch (e) {}
}

// ── Run state ────────────────────────────────────────────────────────────────
let flowrQueue        = null;  // ['pick3','limits',...] for the level-up in progress
let flowrIdx          = 0;
// r671: a challenge card's pick rides the next chain as a step, some with a rarity
// floor ('rare' / 'epic'): flowrQueueFloors is indexed like flowrQueue, and
// flowrOfferFloor is the floor the step on screen draws from (flowrBuildOffers).
let flowrQueueFloors  = null;
let flowrOfferFloor   = null;
let flowrExtraEarned  = 0;     // extra rewards rolled this RUN - a dev-panel stat. In SAVE_VARS.
let _flowrBypass      = false; // survivalShowPick called BY the chain (its own pick3 step)

function flowrResetRun() { flowrPrdMisses = 0; flowrSingleRewards = 0; flowrKnacksSeen = false; flowrFirstTrick = 'roll'; flowrPick3Tricks = []; flowrQueueOpen = false; flowrQueue = null; flowrIdx = 0; flowrExtraEarned = 0; flowrBossChain = false; flowrBossLuckOn = false; flowrClearStack(); }
function flowrChainActive() { return !!flowrQueue; }
// True while a chain screen that is NOT the ordinary pick is up - what stops
// survivalUpdateRerollBtn stamping survival's four actions over this step's row.
function flowrOwnsScreen() { return !!flowrQueue && flowrQueue[flowrIdx] !== 'pick3'; }

// ── The two rolls ────────────────────────────────────────────────────────────
// A weighted pick over parallel key/weight arrays. One helper, both rolls, so
// "how the odds are read" is written once.
function flowrPickWeighted(keys, weights) {
  const total = weights.reduce((s, x) => s + Math.max(0, x || 0), 0);
  if (!(total > 0)) return keys[0];
  let r = Math.random() * total;
  for (let i = 0; i < keys.length; i++) {
    r -= Math.max(0, weights[i] || 0);
    if (r <= 0) return keys[i];
  }
  return keys[keys.length - 1];
}

// HOW MANY reward screens this level-up pays. A direct distribution over 1..5,
// NORMALISED - the shipped row sums to 85, and dividing by the real total keeps
// every ratio the owner set instead of inventing where the missing 15 goes.
//
// LUCK LEANS IT UP rather than multiplying a chance, because there is no chance
// left to multiply: every count above 1 is scaled by luckScale(), which is the
// shape flowrQtyRoll in this same file already uses for the deck editor's
// quantity. At 0 luck it is exactly the printed table.
// r449: MULTI-REWARD BUILD-UP. The chance of more than one reward is the
// table's own chance, plus `flowEcon.multiStep` (10%) for every level-up in a
// row that paid only one, back to the base the moment one pays more. Lucky and
// dry spells still happen; a drought just gets shorter as it goes. (r448 was
// Dota's exact PRD, which at a 62% base forced a multi by the 3rd try.)
let flowrPrdMisses = 0;   // level-ups in a row that paid one reward. In SAVE_VARS.
let flowrSingleRewards = 0;   // level-ups that paid exactly one reward, all run (Wait For Iiiit, r625). In SAVE_VARS.
function flowrMultiChance() {
  const w = flowrCfg().counts.slice(0, FLOWR_MAX);
  const ls = (typeof luckScale === 'function') ? luckScale() : 1;
  const ww = w.map((v, i) => Math.max(0, v || 0) * (i > 0 ? ls : 1));
  const tot = ww.reduce((a, b) => a + b, 0);
  // r728: at difficulty tier 6+ the chance of more than one reward is DIFF_MULTI_CUT points lower.
  const cut = (typeof difficultyMultiCut === 'function') ? difficultyMultiCut() / 100 : 0;
  return { p: tot > 0 ? Math.max(0, 1 - ww[0] / tot - cut) : 0, ww };
}
function flowrRollCount(state) {
  const st = state || { get m() { return flowrPrdMisses; }, set m(v) { flowrPrdMisses = v; } };
  const { p, ww } = flowrMultiChance();
  const chance = Math.min(1, p + (rewardAdaptiveOn() ? (flowEcon.multiStep / 100) * st.m : 0));
  if (Math.random() >= chance) { st.m++; return 1; }
  st.m = 0;
  const keys = ww.map((_, i) => i + 1).slice(1);
  return flowrPickWeighted(keys, ww.slice(1));
}

// True while the opening levels' override map applies.
function flowrEarly() {
  return (typeof level !== 'undefined' ? level : 1) <= FLOWR_EARLY_LEVELS;
}

// The live odds table: the ordinary one, with `early` laid over it while
// flowrEarly(). A kind absent from `early` keeps its ordinary share.
function flowrOddsNow() {
  const cfg = flowrCfg();
  const o = Object.assign({}, cfg.odds);
  const adapt = rewardAdaptiveOn();   // r754: off = the flat table (no early lean, no shop gate)
  if (adapt && flowrEarly()) Object.assign(o, cfg.early);
  // r548 (owner): the SHOP needs credits over shop.min; over shop.rich it takes
  // +richBonus. (The r448 full-tray cap and the r476 first-quarter +5 went with
  // the tray-set Tricks share below.)
  const c = (typeof coins !== 'undefined') ? coins : 0;
  if (adapt && c <= cfg.shop.min) o.shop = 0;
  else if (adapt && c > cfg.shop.rich) o.shop = (o.shop || 0) + cfg.shop.richBonus;
  // r741: Dexterous weighs the Sleights step 4x among the non-Trick kinds (js/dexterous.js).
  if (typeof dexSleightOfferMult === 'function') o.sleights = (o.sleights || 0) * dexSleightOfferMult();
  if (typeof limitOfferMult === 'function') o.limits = (o.limits || 0) * limitOfferMult();   // r750: Insatiable (growth_mindset)
  if (typeof eventOfferMult === 'function') o.event = (o.event || 0) * eventOfferMult();   // r795: Rewards Member
  if (typeof cardOfferMult === 'function') { const _cm = cardOfferMult(); o.cards = (o.cards || 0) * _cm; o.deck = (o.deck || 0) * _cm; }   // r783: Undersight protocol
  // r548: TRICKS take flowrTrickShare() percent of every screen; the other
  // kinds split the rest in the ratios the table sets.
  const share = flowrTrickShare();
  const others = FLOWR_KIND_IDS.filter(k => k !== 'tricks');
  const rest = others.reduce((s2, k) => s2 + Math.max(0, o[k] || 0), 0);
  others.forEach(k => { o[k] = rest ? Math.max(0, o[k] || 0) / rest * (100 - share) : 0; });
  o.tricks = share;
  return o;
}

// WHAT ONE SLOT IS. Rolled independently of every other slot, so a kind's
// weight is its share of reward screens and nothing about ordering.
function flowrRollKind(odds) {
  const keys = FLOWR_KIND_IDS.filter(k => (odds[k] || 0) > 0);
  if (!keys.length) return 'pick3';
  return flowrPickWeighted(keys, keys.map(k => odds[k]));
}

// The odds for the NEXT slot of a chain, given what it has already paid.
// EVERY KIND ZEROED IS NOT AN ANSWER - it would make flowrRollKind fall back to
// pick3, which is the one kind that must not repeat - so a table that damps to
// nothing hands back the undamped one.
function flowrDampOdds(odds, taken) {
  const out = {};
  let any = false;
  FLOWR_KIND_IDS.forEach(k => {
    const base = odds[k] || 0;
    if (base <= 0) return;
    const t = taken[k] || 0;
    if (t && FLOWR_NO_REPEAT.has(k)) return;
    out[k] = t ? base * Math.pow(FLOWR_REPEAT_DAMP, t) : base;
    if (out[k] > 0) any = true;
  });
  return any ? out : odds;
}

// The viability fallback, as an expression - a kind with nothing to offer shows
// the ordinary pick rather than an empty screen.
function flowrKindViable2(kind) { return flowrKindViable(kind) ? kind : 'pick3'; }

// THE SET WEIGHT IS NOT THE REALISED SHARE once repeats are damped, so the dev
// panel measures rather than prints the table back (r374). Weight taken off a
// repeat lands on the kinds not yet drawn, and pick3 - banned from repeating -
// pays for all of it: measured, a set 30 comes out at 25.2 and every other kind
// gains a little. A quoted number and a delivered number drifting apart is the
// r151 mistake, so the panel shows both.
//
// A Monte Carlo rather than a closed form: the damping compounds per draw and
// the count distribution is a second table on top, so the algebra is worse than
// the simulation. It deliberately re-uses the REAL roll functions, so it cannot
// describe a different game from the one being played.
//
// IT MUST NOT TOUCH THE SEEDED STREAM. js/seed.js REPLACES the global
// Math.random for a seeded run, and these 37,000 draws would advance it - so a
// dev panel opened mid-run would change every deck shuffle, reward grid and
// boss roll after it. This is cosmetic randomness and takes fxRandom(), the
// rule CLAUDE.md states for every animation driver; the swap-and-restore is
// seed.js's own withSeededRng shape, and it is safe because the sim is
// synchronous and nothing can interleave with it.
//
// CACHED on the live table, because flowrDevSync runs on every open and every
// edit and 20k chains is ~75ms - a visible hitch on each keystroke commit. The
// sim only depends on the tables, so a cache key of the tables is exact.
let _flowrSimCache = { key: null, out: null };
function flowrSimShare(trials) {
  const odds = flowrOddsNow();
  const key = JSON.stringify([odds, flowrCfg().counts, trials]);
  if (_flowrSimCache.key === key) return _flowrSimCache.out;
  const prev = Math.random;
  if (typeof fxRandom === 'function') Math.random = fxRandom;
  const out = {}; let screens = 0; const _simPrd = { m: 0 };
  try {
    for (let i = 0; i < trials; i++) {
      const n = flowrRollCount(_simPrd), taken = {};
      for (let j = 0; j < n; j++) {
        const k = flowrRollKind(flowrDampOdds(odds, taken));
        taken[k] = (taken[k] || 0) + 1;
        out[k] = (out[k] || 0) + 1; screens++;
      }
    }
  } finally { Math.random = prev; }
  Object.keys(out).forEach(k => { out[k] = out[k] / screens * 100; });
  _flowrSimCache = { key, out };
  return out;
}

// A kind with nothing to offer substitutes pick3 rather than showing an empty
// screen (the reward-grid "an event you cannot use is never offered" rule).
function flowrKindViable(kind) {
  try {
    if (kind === 'limits')   return LIMITS_DEF.some(d => limits[d.id].current < limits[d.id].max);
    if (kind === 'sleights') {
      const granted = _grantedSleightSet();
      return SLEIGHT_POOL.some(j => !survivalEntityBanned(j.id) && !granted.has(j.id) && sleightOfferable(j));
    }
    if (kind === 'improve')  return ['trick', 'knack', 'sleight'].some(t => ownedImprovable(t).length);
    if (kind === 'deck')     return true; // the board always holds ordinary cards
    if (kind === 'shop')     return typeof triggerShop === 'function';
    if (kind === 'event')    return typeof openEvent === 'function' && eligibleEventIds(liveEventIds().filter(id => !FLOWR_EVENT_OUT.has(id))).some(eventEligible);
    if (kind === 'cards')    return flowrPackRanks().length > 0;
    if (kind === 'knacks')   return survivalBuildPools().knack.length > 0;
    // The tray is a HARD CAP (r277) - a Trick you have no room for is REFUSED,
    // so a whole screen of them with a full tray is a screen you cannot spend.
    if (kind === 'tricks')   return !(typeof trickTrayFull === 'function' && trickTrayFull())
                                 && flowrTrickPool().length > 0;
  } catch (e) {}
  return kind === 'pick3';
}

// ── Entry: called from the top of survivalShowPick (goal-clear only) ─────────
function flowrMaybeStart() {
  if (typeof runIsOver === 'function' && runIsOver()) return;   // r817: the run is over
  if (_flowrBypass) return false;
  if (typeof flowActive !== 'function' || !flowActive()) return false;
  if (!flowrCfg().on) return false;
  if (flowrQueue) return false;
  // r380: THE WALKTHROUGH'S FIRST REWARD IS A PLAIN PICK. Flow is the first mode
  // now, so its walkthrough is most players' first reward screen, and its steps
  // describe a pick of three. The chain explains itself later through a tip
  // (js/insights.js, flow_chain) the first time a real one rolls.
  if (typeof tutorialActive === 'function' && tutorialActive()) return false;
  // A Flow challenge card solved (+1) or failed (-1) since the last level-up
  // (js/challenge-round.js). Never below one reward.
  // r671: a challenge card's picks join this chain as steps of their own.
  const _crs = (typeof crTakeFlowSteps === 'function') ? crTakeFlowSteps() : [];
  // A cleared Line Quotas round pays at least QUOTA_LINES_REWARDS (js/level-types.js).
  const _qf = (typeof quotaLinesRewardFloor === 'function') ? quotaLinesRewardFloor() : 0;
  // r749: Limitless pays one reward a level-up (js/protocols.js).
  // r900 (owner): one reward, +1 for each challenge card finished since the last
  // level-up, +1 for a cleared Line Quotas level. The old random count is the dev switch.
  const _one = flowOneReward();
  const _bonus = (_one && typeof crTakeFlowBonus === 'function') ? crTakeFlowBonus() : 0;
  const n = _one ? Math.min(FLOWR_MAX, 1 + _bonus + (_qf > 0 ? 1 : 0))
          : (typeof limitlessOn === 'function' && limitlessOn()) ? (_crs.length ? 0 : 1)
          : Math.max(_crs.length ? 0 : 1, _qf, Math.min(Math.max(0, FLOWR_MAX - _crs.length), flowrRollCount()));
  // EVERY SLOT IS ROLLED ON ITS OWN - a kind's weight is its share of reward
  // screens and says nothing about where it lands - but a kind already drawn in
  // THIS chain is damped (see FLOWR_REPEAT_DAMP), and pick3 to nothing. A kind
  // with nothing to offer falls back to pick3 rather than showing an empty
  // screen; that substitution is COUNTED too, so it cannot sneak a second pick3
  // past the damping either.
  const odds = flowrOddsNow();
  const queue = [], taken = {};
  for (let i = 0; i < n; i++) {
    const k = flowrKindViable2(flowrRollKind(flowrDampOdds(odds, taken)));
    queue.push(k);
    taken[k] = (taken[k] || 0) + 1;
  }
  // r548: the run's first chain opens on Tricks trick.first% of the time, or
  // owes it to the next one.
  flowrFirstTrickSlot(queue, odds, taken);
  flowrQueueFloors = queue.map(() => null);
  _crs.forEach(st => { queue.push(st.kind); flowrQueueFloors.push(st.floor || null); });
  // r792: Turbo pays every reward twice (js/protocols.js).
  if (typeof turboDoubleQueue === 'function') { const _d = turboDoubleQueue(queue, flowrQueueFloors); queue.length = 0; queue.push(..._d.queue); flowrQueueFloors = _d.floors; }
  // r728: at difficulty tier 4+ a level-up's chain ends on a forced penalty DIFF_PENALTY_FLOW % of the time.
  if (typeof difficultyPenaltyStepRolled === 'function' && difficultyPenaltyStepRolled()) { queue.push('penalty'); flowrQueueFloors.push(null); }
  // r885: Full Stack adds a card buff reward every other level.
  if (typeof fullStackDue === 'function' && fullStackDue()) { queue.push('buffs'); flowrQueueFloors.push(null); }
  queue.forEach(flowrNoteSeen);
  // One reward and it is the ordinary pick: today's behaviour, no ceremony.
  if (queue.length <= 1 && queue[0] === 'pick3') { flowrQueueFloors = null; return false; }
  flowrArm(queue, null);
  return true;
}

// The shared tail of both entries: install the queue, bank the count, and hold
// the tally (flowrIntro) until the counter - and, after a boss, the celebration
// in front of it - has played and step 1 is on screen.
function flowrArm(queue, counterOpts) {
  const n = queue.length;
  flowrQueue = queue;
  flowrIdx = 0;
  // The COUNT is banked synchronously - it is a run stat read by the dev panel
  // and must not wait on an animation - but nothing is SHOWN until the board is
  // still. See flowrWhenBoardStill.
  if (n > 1) flowrExtraEarned += n - 1;
  if (n === 1) flowrSingleRewards++;   // r625: Wait For Iiiit's Flow counter
  // THE TALLY WAITS FOR THIS (r376). The finale awaits flowrIntroWait() right
  // after the winners land in the preview, so the order the player sees is
  // explode -> fly -> counter -> (options deal in AND the tally resumes
  // together).
  let _introDone = null;
  flowrIntro = new Promise(res => { _introDone = res; });
  const _release = () => { const f = _introDone; _introDone = null; flowrIntro = null; f && f(); };
  flowrWhenBoardStill(() => {
    if (!flowrQueue) { _release(); return; }   // the run was abandoned while we waited
    // The first step comes in through the machine's screen change (r532).
    const first = () => (typeof screenChange === 'function' ? screenChange(flowrShowStep, { cmd: 'OPEN REWARDS' }) : flowrShowStep());
    if (n > 1 || counterOpts) flowrPlayCounter(n, () => { first(); _release(); }, counterOpts);
    else { first(); _release(); }
  });
}

// ══════════════════════════════════════════════
// THE BOSS CHAIN (r409)
// ══════════════════════════════════════════════
// Owner: a Flow boss win "needs to adopt the regular order of animation" - the
// same explode -> fly -> counter -> options as a goal clear - with three
// differences: it always pays AT LEAST TWO rewards, the FIRST is always the
// prize grid, and the counter is preceded by a celebration (the boss passed,
// with a fanfare) that shakes and turns into the count. On top of that, more
// rewards are likelier than on an ordinary clear, and every pick in the chain
// draws as if the player held FLOWR_BOSS_LUCK more Luck.
//
// The 5th boss of a non-endless run is NOT a chain: it opens the run-complete
// screen, which pays its own prize grid on CONTINUE.
//
// Weights of 1..5 rewards. 1 is zero, which is the guarantee of two.
const FLOWR_BOSS_COUNTS = [0, 36, 30, 20, 14];
const FLOWR_BOSS_LUCK   = 10;   // r855 (owner): every Luck gain halved (was 20)
const FLOWR_PICKY_KINDS = new Set(['pick3', 'sleights', 'knacks', 'tricks', 'improve']);
let flowrBossChain  = false;   // the live chain is a boss payout
let flowrBossLuckOn = false;   // a pick in that chain is on screen - read by luckTotal()

function flowrBossChainEligible() {
  if (typeof flowActive !== 'function' || !flowActive()) return false;
  if (!flowrCfg().on || flowrQueue) return false;
  if (typeof tutorialActive === 'function' && tutorialActive()) return false;
  const beaten = (typeof survivalBossesBeaten !== 'undefined') ? survivalBossesBeaten : 0;
  return !!survivalEndless || beaten + 1 < SURVIVAL_BOSS_COUNT;
}

function flowrRollBossCount() {
  const ls = (typeof luckScale === 'function') ? luckScale() : 1;
  const w = FLOWR_BOSS_COUNTS.slice(0, FLOWR_MAX);
  return Math.max(2, flowrPickWeighted(w.map((_, i) => i + 1), w.map((v, i) => Math.max(0, v) * (i > 1 ? ls : 1))));
}

// Called with the boss already settled (endBoss ran). The queue is the prize
// grid plus N-1 ordinary rolled kinds; pick3 may still appear once, since the
// prize grid is not a pick.
function flowrStartBossChain(bossName) {
  if (typeof runIsOver === 'function' && runIsOver()) return;   // r817: the run is over
  const n = flowrRollBossCount();
  const odds = flowrOddsNow();
  const queue = ['prize'], taken = {};
  for (let i = 1; i < n; i++) {
    const k = flowrKindViable2(flowrRollKind(flowrDampOdds(odds, taken)));
    queue.push(k);
    taken[k] = (taken[k] || 0) + 1;
  }
  if (rewardAdaptiveOn() && !flowrKnacksSeen && !queue.includes('knacks') && flowrKindViable('knacks')) queue[1] = 'knacks';
  // A new boss cycle starts: the forcing counter resets.
  flowrKnacksSeen = false;
  queue.forEach(flowrNoteSeen);
  flowRrSnapshot();
  flowrBossChain = true;
  if (typeof turboDoubleQueue === 'function' && turboOn()) { const _d = turboDoubleQueue(queue, null); flowrArm(_d.queue, { boss: { name: bossName || '' } }); return true; }
  flowrArm(queue, { boss: { name: bossName || '' } });
  return true;
}

// The finale's handle on the beat above. Null when no chain is arming, so the
// ordinary single-pick path is untouched and awaits nothing.
let flowrShopStep = false;   // the open shop IS a chain step: closing it advances
let flowrIntro = null;
function flowrIntroWait() { return flowrIntro; }

// ── Wait for the win finale to let go of the board ──────────────────────────
// THE COUNT REVEAL MUST NOT RUN UNDER THE BLAST (r371). survivalShowPick is
// called from the goal dance the moment the winning cards have flown into the
// preview - about 3.3s into the finale - and the r280 blast is still in flight
// for another ~1.3s at the default 2x (and ~3.6s at 1x): the surrounding cards
// are flung to the corners, over the HUD, and on their way home. The counter
// card landed in the middle of that, so the one beat the whole chain is built
// around was competing with fifteen cards in flight. Measured at 1440x820: the
// counter opened at t=3366ms against a blast that settled at t=4627ms.
//
// Waiting costs nothing anyone can feel, because the TALLY is running through
// it - the score climb, the chips and the particles are all in the left column,
// which is where the player is looking while the board comes home. At high
// scoring speeds the blast is already over by 3.3s and there is no wait at all.
//
// dncSettleBlast() is the ONE release point - it runs when the animations
// finish, on a fast-forward and on an abort (js/score-dance.js) - so polling
// dncBlast cannot outlive the blast. The cap is insurance against an animation
// that never resolves, not a timeout any real path should reach.
//
// THE WAIT IS CAPPED (r376). Now that the TALLY waits on this beat too, an
// uncapped wait is dead air rather than a beat played under a running score
// climb: at 1x the blast runs ~3.6s past the fly-in. FLOWR_PRE_WAIT is both
// the pacing cap and the insurance against an animation that never resolves,
// and at that point the blast is in its RETURN leg with the cards converging
// on their own cells, which is a fine thing for the counter to land over. At
// 4x and up the blast is already done and the wait is 0.
const FLOWR_PRE_WAIT = 700;
function flowrWhenBoardStill(cb) {
  // `dncBlast` is a top-level `let` in another file: same global scope, but a
  // read before that file has been evaluated is a temporal-dead-zone THROW
  // rather than `undefined` (the r228 / r296 trap), so it is guarded.
  const still = () => {
    try { return !(typeof dncBlast !== 'undefined' && dncBlast && dncBlast.length); }
    catch (e) { return true; }
  };
  if (still()) { cb(); return; }
  const t0 = Date.now();
  const tick = () => {
    if (still() || Date.now() - t0 > FLOWR_PRE_WAIT) { cb(); return; }
    setTimeout(tick, 60);
  };
  setTimeout(tick, 60);
}

function flowrShowStep() {
  if (!flowrQueue) return;
  animating = false;
  const kind = flowrQueue[flowrIdx];
  if (typeof rsScreen === 'function') rsScreen('flow:' + kind);   // r755: run stats, one per reward chain step
  flowrOfferFloor = (flowrQueueFloors && flowrQueueFloors[flowrIdx]) || null;
  flowrBossLuckOn = flowrBossChain && FLOWR_PICKY_KINDS.has(kind);
  flowrRenderStack();
  // The step's own board decides the panel's size, and it holds it until the
  // NEXT step pins its own - so the gap in between cannot move it.
  flowrPinPanelSoon();
  if (kind === 'pick3') {
    _flowrBypass = true;
    try { survivalShowPick(false); } finally { _flowrBypass = false; }
    return;
  }
  if (kind === 'prize') { rewardGridContext = 'survival'; openPrizeGrid(); return; }
  if (kind === 'sheet') { rewardGridContext = 'survival'; openRewardGrid(); return; }   // r869
  if (kind === 'deck')  { flowrShowDeckPick(); return; }
  if (kind === 'buffs') { flowrShowDeckPick(true); return; }   // r885: Full Stack
  if (kind === 'cards') { flowrShowCardsPick(); return; }
  if (kind === 'shop')  { flowrShopStep = true; triggerShop(); return; }
  if (kind === 'event') { openEvent(() => flowrAfterStep(), { exclude: FLOWR_EVENT_OUT, reveal: id => revealEventOnBoard(id) }); return; }   // r795: the reveal
  if (kind === 'cardpick') { crrCardPick(() => flowrAfterStep()); return; }
  if (kind === 'penalty') { openPenaltyPick(() => flowrAfterStep()); return; }   // r728
  flowrShowEntityStep(kind);
}

// Called after ANY chain screen resolves (survivalChoose's tail, finishSurvival,
// and this file's own onChoose handlers). True = the chain took it - the caller
// must NOT run its own level-up.
function flowrAfterStep() {
  if (!flowrQueue) return false;
  const from = flowrQueue[flowrIdx];   // the tab just chosen - it is what fades
  flowrBossLuckOn = false; flowrOfferFloor = null;
  flowrIdx++;
  // NO flowrRenderStack() HERE (r400). flowrHandOver renders the new arrangement
  // itself, and it has to measure the OUTGOING tab first - rendering above it
  // meant the ghost was built from the INCOMING tab's label.
  // 200ms, not 380 (r378). The panel and its tabs stay lit between steps, so
  // this gap is a LIT EMPTY PANEL - and the incoming options then took another
  // 335ms to appear on top of it (see GP_OPT_LEAD). Measured end to end, the
  // hole between one step and the next was 735ms; it is ~265 now.
  // r380: the outgoing board has already left through rewardTransitionOut, so
  // the incoming one only needs a breath, not a pause.
  if (flowrIdx < flowrQueue.length) { flowrHandOver(from, () => flowrShowStep()); return true; }
  flowrFinish();
  return true;
}

// ══════════════════════════════════════════════
// THE PANEL HAND-OVER (r400) - the outgoing panel FADES; the next one arrives
// ══════════════════════════════════════════════
// Owner: *"can we just make it so the tray doesn't fall, and instead just fades
// away as the options explode out. and this happens in such a way to reveal the
// tile underneath without anything else happening. so the options explode, that
// tray fades out, and as both those things happen the tray underneath moved into
// place and is revealed. i think for it to move into place it needs to move down
// a few pixels then size up slightly."*
//
// r394 knocked the chosen TAB off its stack and r398 knocked the whole PANEL off,
// both behind a shine that was meant to read as the thing doing the knocking. The
// owner's verdict on r398: *"the timing is still off in the sense that the shine
// effect does not appear to trigger the tray falling, it happens distinctly"* -
// two events a third of a second apart cannot be made to read as one cause, and a
// panel tipping off the screen is a third moving object beside the exploding tiles
// and the arriving offers. So there is no shine and no fall: the outgoing panel
// simply goes, and the next one is already arriving underneath it.
//
// THE THREE THINGS OVERLAP ON PURPOSE, which is the whole of "as both those things
// happen". The tiles are already leaving through rewardTransitionOut before this is
// called; the ghost fades and the new panel rises over exactly the same window, and
// next() is called on the same frame so the offers deal in behind the fade.
const FLOWR_FADE_MS  = 300;   // the outgoing panel
const FLOWR_ENTER_MS = 360;   // the incoming one moving into place

// AND IT MAY NOT RESIZE *OR* MOVE (owner: "the tray shouldn't resize or move,
// otherwise the effect is ruined"). r398 pinned the SIZE (--fbg-w / --fbg-h) and
// left the POSITION, which is not enough: #flowr-bg is centred on #grid-slot, and
// closing a pick removes body.gp-active, which slides the slot (css/style.css
// 47.8%/42.2% against the play board's 41%/49%) - so between two steps the panel
// slid sideways and back. body.flowr-hold holds the takeover geometry across the
// hand-over; the next step's own takeover has it by the time this is released,
// and the DECK EDIT step legitimately wants the play board back, which is why the
// hold ends rather than lasting the chain.
function flowrHoldSlot(on) {
  document.body.classList.toggle('flowr-hold', !!on);
}

// An element's box in its host's own design px. Returns null when it cannot be
// measured (a display:none ancestor - the deck-edit step hides the tabs).
function flowrBoxIn(el, host) {
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return null;
  const r = el.getBoundingClientRect(), hr = host.getBoundingClientRect();
  const z = r.width / w;
  if (!(z > 0.01)) return null;
  return { left: (r.left - hr.left) / z - (host.clientLeft || 0),
           top:  (r.top  - hr.top ) / z - (host.clientTop  || 0), w, h };
}

function flowrHandOver(fromKind, next) {
  const skip = (typeof skipOn === 'function' && skipOn('transitions'));
  const host = document.getElementById('grid-slot');
  const stack0 = document.getElementById('flowr-stack');
  const cur0 = stack0?.querySelector('.fst-cur');
  const bg0 = document.getElementById('flowr-bg');
  // Measured BEFORE the rebuild below destroys them. The ghost takes the PANEL's
  // box and carries a copy of the tab at the measured offset between the two, so
  // the pair sits exactly where the real ones did even when the ladder has been
  // clamped down by max(0px, ...) on a deep chain.
  const pBox = (!skip && host && bg0) ? flowrBoxIn(bg0, host) : null;
  const tBox = (!skip && host && cur0) ? flowrBoxIn(cur0, host) : null;
  const label = bg0?.querySelector('.fbg-title')?.textContent || '';

  if (!skip) flowrHoldSlot(true);
  flowrRenderStack();                       // the new arrangement, underneath
  const bg = document.getElementById('flowr-bg');

  const release = () => flowrHoldSlot(false);

  // Nothing to fade (a skipped transition, or a board with no box yet): straight
  // through, exactly as before.
  if (!pBox) {
    if (bg && !skip) { bg.classList.remove('fbg-turn'); void bg.offsetWidth; bg.classList.add('fbg-turn'); }
    setTimeout(() => { release(); next(); }, skip ? 0 : 140);
    return;
  }

  const meta = FLOWR_KINDS[fromKind] || FLOWR_KINDS.pick3;

  const g = document.createElement('div');
  g.id = 'flowr-fall';
  g.style.cssText = `left:${pBox.left}px;top:${pBox.top}px;width:${pBox.w}px;height:${pBox.h}px;`;
  g.style.setProperty('--fc', meta.color);
  g.style.setProperty('--fst-c', meta.color);
  g.style.setProperty('--fst-fade-ms', FLOWR_FADE_MS + 'ms');
  // THE TAB RIDES THE PANEL, as one object; `right:auto;bottom:auto` because
  // .fst-chip positions itself by those.
  let tabHTML = '';
  if (tBox) {
    tabHTML = `<div class="ffl-tab fst-chip fst-cur" style="--fst-c:${meta.color};--fst-d:0;`
      + `left:${tBox.left - pBox.left}px;top:${tBox.top - pBox.top}px;right:auto;bottom:auto;`
      + `width:${tBox.w}px;height:${tBox.h}px;">${label}</div>`;
  }
  // The panel goes first so the tab paints over its top edge, exactly as the
  // ladder does at rest. The wrapper paints nothing of its own.
  g.innerHTML = '<div class="ffl-panel"></div>' + tabHTML
    + (label ? `<div class="ffl-title">${label}</div>` : '');
  host.appendChild(g);
  requestAnimationFrame(() => g.classList.add('fading'));

  next();                                    // the offers deal in behind the fade
  // AFTER next(), NOT BEFORE IT. flowrShowStep calls flowrRenderStack again, and
  // that REMOVES AND REBUILDS #flowr-stack (only the panel is reused, r378) - so
  // a class put on the ladder above this line was thrown away and only the panel
  // animated. Measured: enter true on #flowr-bg, false on #flowr-stack.
  flowrEnterPanel();
  setTimeout(() => { g.remove(); release(); }, FLOWR_FADE_MS + 120);
}

// The incoming panel and its ladder move into place: a few px high and a shade
// small, down and up to their resting box. A TRANSFORM, so nothing is measured
// and nothing reflows - the panel's box is pinned for the whole step and the
// owner's rule is that it must not resize or move.
//
// IT RELEASES ITSELF ON animationend, which is r281's rule: a `forwards`
// animation OWNS the property for good, and #flowr-bg's resting transform is its
// own centring - so anything that ever wants to transform this element would
// silently lose to a spent entrance. The last keyframe IS the resting place, so
// dropping the class is visually identical.
function flowrEnterPanel() {
  ['flowr-bg', 'flowr-stack'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('fbg-enter'); void el.offsetWidth;
    el.style.setProperty('--fbg-enter-ms', FLOWR_ENTER_MS + 'ms');
    el.classList.add('fbg-enter');
    el.addEventListener('animationend', function off(e) {
      if (e.target !== el) return;
      el.classList.remove('fbg-enter');
      el.removeEventListener('animationend', off);
    });
  });
}

function flowrFinish() {
  const _boss = flowrBossChain;
  flowrQueue = null; flowrIdx = 0; flowrQueueFloors = null; flowrOfferFloor = null;
  flowrBossChain = false; flowrBossLuckOn = false; flowrQueueOpen = false;
  // The play board comes back through the machine's screen change (r532): the
  // panel and its tabs leave with the reward screen, the level-up deals the
  // board on the way home.
  // A run quit or restarted while the panel turns must not get this level-up.
  const run = gameStartTime;
  const swap = () => {
    if (gameStartTime !== run || document.getElementById('main-menu-overlay')?.classList.contains('show')) return;
    flowrFinishSwap(_boss);
  };
  if (typeof screenChange === 'function') screenChange(swap, { cmd: 'DEAL' }); else swap();
}
function flowrFinishSwap(_boss) {
  if (typeof gridSlotPin === 'function') gridSlotPin(false);
  flowrClearStack();
  // A goal-clear chain carries the score overflow and pays the time credits
  // exactly as a single pick would. A BOSS chain does neither - no goal was
  // cleared - which is what the post-boss prize grid always did.
  survivalGridPickCarry = false;
  survivalBonusPick = false;
  survivalSkipCarryover = _boss;
  triggerLevelUp();
  survivalSkipCarryover = false;
}

// A one-shot wash over the board behind the counter. Its own element rather
// than a class on #grid-slot: that element is the positioning context for the
// board, the stack and the counter, and a filter or animation on it would make
// it the containing block for every fixed descendant (the r180 trap).
function flowrFlash() {
  const host = document.getElementById('grid-slot');
  if (!host) return;
  document.getElementById('flowr-flash')?.remove();
  const f = document.createElement('div');
  f.id = 'flowr-flash';
  host.appendChild(f);
  setTimeout(() => f.remove(), 700);
}

// ══════════════════════════════════════════════
// THE COUNTER CARD (option A) - "hold up, there's more"
// ══════════════════════════════════════════════
// ── HOW LONG THE COUNTER HOLDS BEFORE IT JUMPS (r380) ──────────────────────
// Owner: "the delay between one reward vs 2 or more needs 2 changes, it should
// take slightly longer to reveal the subsequent rewards, and the amount of time
// it takes should be slightly variable such that it genuinely feels surprising
// when multiple rewards trigger."
//
// THE SURPRISE IS AT THE FIRST BUMP, so that is the gap that got the length and
// most of the jitter: the card lands on x1, you read it as the ordinary one
// reward, and only then does it jump. A FIXED gap is learnable in about three
// level-ups - you stop reading the x1 and just wait out the beat - which is
// exactly the thing being asked for here. Later bumps are quicker and jittered
// less, so a run of them reads as one cascade rather than as the suspense beat
// played over again.
//
// fxRandom, NEVER Math.random: js/seed.js REPLACES the global for a seeded run,
// so rolling here would advance the deck, reward and boss streams by however
// many rewards a level-up happened to pay.
const FLOWR_BUMP_FIRST = 950, FLOWR_BUMP_FIRST_JIT = 520;
const FLOWR_BUMP_NEXT  = 620, FLOWR_BUMP_NEXT_JIT  = 300;
function flowrBumpGap(first) {
  const rnd = (typeof fxRandom === 'function') ? fxRandom() : Math.random();
  return first ? FLOWR_BUMP_FIRST + rnd * FLOWR_BUMP_FIRST_JIT
               : FLOWR_BUMP_NEXT  + rnd * FLOWR_BUMP_NEXT_JIT;
}

// ── THE REWARD CHIP'S LOOK (r380) ──────────────────────────────────────────
// Owner: "could we also give the reward chip some more options, like give me a
// few options for both how it appears and what it looks like. don't just vary
// the color of it, get 4 genuinely different looks."
//
// FIVE LOOKS, AND EACH ONE IS A DIFFERENT OBJECT WITH A DIFFERENT ENTRANCE -
// not one card in five palettes. The entrance is half of what a look IS: a
// stamp SLAMS, a receipt FEEDS, a marquee BOUNCES, a reel DROPS AND SPINS. All
// five are pure CSS over the same markup, so the JS below is unchanged by the
// choice and a sixth is a stylesheet block plus a row in this table.
//
// The style is a class on #flowr-counter AND on <body>, because the tab ladder
// is a separate element and the two are one object on screen - the counter
// lands over the panel the tabs hang off.
const FLOWR_CHIPS = [
  { id: 'stamp',   name: 'Stamp',   note: 'A rubber stamp that slams down askew, with a shockwave ring.' },
  { id: 'ticket',  name: 'Receipt', note: 'A perforated paper slip that feeds in from the top, dot-matrix.' },
  { id: 'marquee', name: 'Marquee', note: 'An arcade marquee with chase bulbs; bounces in and sweeps.' },
  { id: 'reel',    name: 'Reel',    note: 'A slot payout window that drops on a spring; the number spins up.' },
  { id: 'plate',   name: 'Plate',   note: 'The r376 card: a dark slab that fades and scales up.' },
];
// THE DEFAULT IS THE PLATE AGAIN (r394). Owner: "make the level up chip what it
// was at first visually, and add an explosion of colored particles underneath
// it." The other four stay in the picker - they are whole, and the dev panel's
// preview is where they are compared - but the slab is what ships.
//
// THE KEY IS BUMPED TO v2, the r183 hbCfg2 -> hbCfg3 rule: a stored value beats
// a default, so anyone who had already been shown the stamp would have kept it
// for ever.
const FLOWR_CHIP_KEY = 'lethe.flowrChip.v2';
let flowrChipStyle = (() => {
  try { const v = localStorage.getItem(FLOWR_CHIP_KEY);
        if (v && FLOWR_CHIPS.some(c => c.id === v)) return v; } catch (e) {}
  return 'plate';
})();
function setFlowrChipStyle(id) {
  if (!FLOWR_CHIPS.some(c => c.id === id)) return;
  flowrChipStyle = id;
  try { localStorage.setItem(FLOWR_CHIP_KEY, id); } catch (e) {}
  flowrApplyChipStyle();
}
function flowrApplyChipStyle() {
  FLOWR_CHIPS.forEach(c => document.body.classList.toggle('fcs-' + c.id, c.id === flowrChipStyle));
}
// Show the chip on its own, at a given count, so the four can be compared
// without playing a run. Dev panel -> Rewards.
function flowrPreviewChip(n) {
  flowrApplyChipStyle();
  flowrPlayCounter(Math.max(1, n || 3), null);
}

// ══════════════════════════════════════════════
// THE CONFETTI (r394) - one burst per reward, in that reward's TIER colour
// ══════════════════════════════════════════════
// Owner: *"add an explosion of colored particles underneath it. The color of the
// particles changes for each additional reward, first its the color of common,
// then rare, etc. for the 5th reward, it explodes all the colors. So no matter
// how many there are, the first is always common color, second rare, etc. The
// exploded bits should be like confetti, mostly squares of slightly varying size
// and rotation, and the color can vary by a few shades to add a little depth.
// The confetti should launch in all directions under the level up chip and over
// the grid."*
//
// THE COLOUR IS THE RARITY LADDER, AND IT IS KEYED TO THE COUNT, NOT TO THE ROLL.
// Burst 1 is always mint, 2 cyan, 3 purple, 4 magenta, 5 all four - so a x3 is
// recognisably further up the same ladder as a x2 rather than a different colour
// each time. They are read off the live CSS custom properties rather than typed
// here, so a palette change moves them (the hex is only the fallback).
//
// A PIECE IS A PLAIN DIV, NOT A CANVAS. There are at most ~54 of them for about
// a second, they want the same z-index seam everything else in #grid-slot uses,
// and a canvas would need its own sizing, its own zoom handling and its own
// clear-down. Each one animates itself with WAAPI and removes itself.
const FLOWR_CONF_N     = 38;   // pieces per burst
const FLOWR_CONF_N_ALL = 68;   // the fifth, which throws every colour
const FLOWR_CONF_MS    = 1150;
const FLOWR_CONF_TIERS = [
  ['--c-mint',    '#35d59b'],
  ['--c-cyan',    '#16c8d8'],
  ['--c-purple',  '#9a6cff'],
  ['--c-magenta', '#ff2f8e'],
];
function flowrTierColor(i) {
  const [v, fb] = FLOWR_CONF_TIERS[Math.max(0, Math.min(FLOWR_CONF_TIERS.length - 1, i))];
  let c = '';
  try { c = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); } catch (e) {}
  return c || fb;
}
// A few shades either side of the tier colour, so a burst has depth rather than
// being one flat fill repeated thirty times. Mixing k% toward white or black is
// linear in the channels, which is all the variation this needs.
function flowrShade(hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const mix = (ch) => {
    const t = amt >= 0 ? 255 : 0, k = Math.abs(amt);
    return Math.round(ch + (t - ch) * k);
  };
  const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255);
  return `rgb(${r},${g},${b})`;
}

// index: which reward this burst is for, 0-based. At FLOWR_CONF_TIERS.length and
// beyond every colour is thrown at once - the owner's "for the 5th reward, it
// explodes all the colors".
// r396: tunable. Owner: "the confetti should be more opaque and larger, and
// should last a little longer before fading or falling ... make setting for the
// confetti to tone up down how impactful it is, and settings for the laser
// beams." Dev -> Aesthetics. OVERRIDES ONLY in storage (the r197 rule).
const FLOWR_FX_KEY = 'lethe.flowrFx.v1';
const FLOWR_FX_DEF = {
  confOn: 1, confAmount: 100, confSize: 170, confOpacity: 100, confTime: 160, confSpread: 130,
  laserOn: 1, laserLen: 100, laserWidth: 5, laserSpin: 100, laserGlow: 100,
};
const FLOWR_FX_TUNABLES = [
  { key: 'confOn',      label: 'Confetti on',          min: 0,  max: 1,   step: 1,  unit: '' },
  { key: 'confAmount',  label: 'Confetti amount',      min: 20, max: 300, step: 10, unit: '%' },
  { key: 'confSize',    label: 'Confetti size',        min: 50, max: 400, step: 10, unit: '%' },
  { key: 'confOpacity', label: 'Confetti opacity',     min: 20, max: 100, step: 5,  unit: '%' },
  { key: 'confTime',    label: 'Confetti time',        min: 50, max: 400, step: 10, unit: '%' },
  { key: 'confSpread',  label: 'Confetti spread',      min: 40, max: 300, step: 10, unit: '%' },
  { key: 'laserOn',     label: 'Laser beams on',       min: 0,  max: 1,   step: 1,  unit: '' },
  { key: 'laserLen',    label: 'Laser length',         min: 20, max: 250, step: 10, unit: '%' },
  { key: 'laserWidth',  label: 'Laser thickness',      min: 1,  max: 20,  step: 1,  unit: 'px' },
  { key: 'laserSpin',   label: 'Laser spin speed',     min: 0,  max: 400, step: 10, unit: '%' },
  { key: 'laserGlow',   label: 'Laser glow',           min: 0,  max: 300, step: 10, unit: '%' },
];
let flowrFx = (() => {
  let ov = {};
  try { ov = JSON.parse(localStorage.getItem(FLOWR_FX_KEY) || '{}') || {}; } catch (e) {}
  const o = Object.assign({}, FLOWR_FX_DEF);
  for (const k in ov) if (k in o && isFinite(+ov[k])) o[k] = +ov[k];
  return o;
})();
function setFlowrFx(key, v) {
  const t = FLOWR_FX_TUNABLES.find(x => x.key === key); if (!t) return;
  flowrFx[key] = Math.max(t.min, Math.min(t.max, Math.round(+v || 0)));
  const ov = {};
  for (const k in FLOWR_FX_DEF) if (flowrFx[k] !== FLOWR_FX_DEF[k]) ov[k] = flowrFx[k];
  try {
    if (Object.keys(ov).length) localStorage.setItem(FLOWR_FX_KEY, JSON.stringify(ov));
    else localStorage.removeItem(FLOWR_FX_KEY);
  } catch (e) {}
  devRenderFlowrFx();
}
function resetFlowrFx() {
  flowrFx = Object.assign({}, FLOWR_FX_DEF);
  try { localStorage.removeItem(FLOWR_FX_KEY); } catch (e) {}
  devRenderFlowrFx();
}
// Written, never rebuilt, while a field has focus (r282).
function devRenderFlowrFx() {
  const host = document.getElementById('dev-flowrfx-rows');
  if (!host) return;
  if (!host.dataset.built) {
    host.dataset.built = '1';
    host.innerHTML = FLOWR_FX_TUNABLES.map(t => `<div class="dev-row" style="align-items:center;gap:6px;margin-top:4px;">
      <span style="flex:1;font-family:'Crimson Pro',serif;font-size:12px;color:var(--cream);">${t.label}</span>
      <button class="dev-btn" onclick="setFlowrFx('${t.key}', flowrFx.${t.key} - ${t.step})">&minus;</button>
      <input id="dev-flowrfx-${t.key}" type="number" min="${t.min}" max="${t.max}" step="${t.step}"
        onchange="setFlowrFx('${t.key}', this.value)"
        style="width:56px;background:#1a1510;color:var(--cream);border:1px solid var(--border);border-radius:4px;padding:2px 4px;font-family:'Share Tech Mono',monospace;font-size:12px;text-align:center;">
      <span style="width:18px;font-family:'Share Tech Mono',monospace;font-size:11px;color:var(--cream-dim);">${t.unit}</span>
      <button class="dev-btn" onclick="setFlowrFx('${t.key}', flowrFx.${t.key} + ${t.step})">+</button>
    </div>`).join('');
  }
  FLOWR_FX_TUNABLES.forEach(t => {
    const el = document.getElementById('dev-flowrfx-' + t.key);
    if (el && document.activeElement !== el) el.value = flowrFx[t.key];
  });
}

function flowrFxLayer() {
  const host = document.getElementById('grid-slot');
  if (!host) return null;
  let layer = document.getElementById('flowr-confetti');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'flowr-confetti';
    host.appendChild(layer);
  }
  flowrFxHousingMask(layer);
  return layer;
}
// Console mode (r513): the confetti shows only through the screens, so it goes
// under the housing like everything else that flies. A mask built from the
// MC_SCREENS rects in the layer's own px; mask-clip no-clip because pieces are
// thrown well outside the slot the layer covers.
function flowrFxHousingMask(layer) {
  const s = layer.style;
  if (!(typeof trayMachineOn === 'function' && trayMachineOn()) || typeof MC_SCREENS === 'undefined') {
    s.webkitMaskImage = s.maskImage = ''; return;
  }
  const lr = layer.getBoundingClientRect(), z = lr.width / (layer.offsetWidth || 1);
  if (!(z > 0.01)) return;
  const land = document.getElementById('stage')?.classList.contains('landscape');
  const imgs = [], sizes = [], pos = [];
  MC_SCREENS.forEach(id => {
    const e = document.getElementById(id);
    if (!e || !e.offsetWidth || (land && id === 'hand-preview-area')) return;
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    imgs.push('linear-gradient(#000, #000)');
    sizes.push(`${(r.width / z).toFixed(1)}px ${(r.height / z).toFixed(1)}px`);
    pos.push(`${((r.left - lr.left) / z).toFixed(1)}px ${((r.top - lr.top) / z).toFixed(1)}px`);
  });
  s.webkitMaskImage = s.maskImage = imgs.join(', ') || 'linear-gradient(#0000, #0000)';
  s.webkitMaskSize = s.maskSize = sizes.join(', ');
  s.webkitMaskPosition = s.maskPosition = pos.join(', ');
  s.webkitMaskRepeat = s.maskRepeat = 'no-repeat';
  s.webkitMaskClip = s.maskClip = 'no-clip';
}
// The chip's own centre, in the slot's design px. Falls back to the slot's
// centre when the chip has not been laid out yet (the dev-panel preview).
// The zoom is read off the SLOT: the chip arrives at scale(.82), so its own
// rect/offsetWidth ratio is off by that much and the first burst missed its centre.
function flowrFxOrigin() {
  const host = document.getElementById('grid-slot');
  const card = document.getElementById('flowr-counter');
  const hr = host.getBoundingClientRect(), z = hr.width / (host.offsetWidth || 1);
  const r = card && card.offsetWidth ? card.getBoundingClientRect() : null;
  if (!r || !(z > 0.01)) return { x: host.offsetWidth / 2, y: host.offsetHeight / 2 };
  return { x: (r.left + r.width / 2 - hr.left) / z - (host.clientLeft || 0),
           y: (r.top + r.height / 2 - hr.top) / z - (host.clientTop || 0) };
}

function flowrConfetti(index) {
  if (typeof skipOn === 'function' && skipOn('transitions')) return;
  if (document.body.classList.contains('reduced-motion')) return;
  if (!flowrFx.confOn) return;
  const layer = flowrFxLayer(); if (!layer) return;
  // UNDER THE CHIP AND OVER THE BOARD: the layer sits at z-index 39 against the
  // counter's 40 (css/flow-rewards.css), in the same stacking context.
  const all = index >= FLOWR_CONF_TIERS.length;
  const palette = all ? FLOWR_CONF_TIERS.map((_, i) => flowrTierColor(i)) : [flowrTierColor(index)];
  const n = Math.round((all ? FLOWR_CONF_N_ALL : FLOWR_CONF_N) * flowrFx.confAmount / 100);
  const sz = flowrFx.confSize / 100, tm = flowrFx.confTime / 100;
  const sprd = flowrFx.confSpread / 100, op = flowrFx.confOpacity / 100;
  const { x: ox, y: oy } = flowrFxOrigin();
  const rnd = () => (typeof fxRandom === 'function' ? fxRandom() : Math.random());
  for (let i = 0; i < n; i++) {
    const a  = rnd() * Math.PI * 2;                 // all directions
    const sp = (90 + rnd() * 165) * sprd;
    const dx = Math.cos(a) * sp, dy = Math.sin(a) * sp;
    const drop = (120 + rnd() * 130) * sprd;        // gravity, applied at the end
    // MOSTLY SQUARES: one side is the base, the other within a fifth of it.
    const w = (4.5 + rnd() * 6) * sz, h = w * (0.82 + rnd() * 0.36);
    const col = palette[(rnd() * palette.length) | 0];
    const p = document.createElement('i');
    p.className = 'fcf';
    p.style.cssText = `left:${(ox - w / 2).toFixed(1)}px;top:${(oy - h / 2).toFixed(1)}px;`
      + `width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;`
      + `background:${flowrShade(col, (rnd() - 0.45) * 0.26)};`;
    layer.appendChild(p);
    const r0 = rnd() * 360, spin = (rnd() - 0.5) * 900;
    const dur = FLOWR_CONF_MS * tm * (0.72 + rnd() * 0.5);
    try {
      // Full opacity held to 75% of the flight, then the fall and fade together.
      p.animate([
        { transform: `translate(0,0) rotate(${r0}deg)`, opacity: op },
        { transform: `translate(${(dx * 0.72).toFixed(1)}px,${(dy * 0.72 + drop * 0.12).toFixed(1)}px) rotate(${(r0 + spin * 0.55).toFixed(0)}deg)`,
          opacity: op, offset: 0.45 },
        { transform: `translate(${(dx * 0.92).toFixed(1)}px,${(dy * 0.92 + drop * 0.55).toFixed(1)}px) rotate(${(r0 + spin * 0.85).toFixed(0)}deg)`,
          opacity: op, offset: 0.75 },
        { transform: `translate(${dx.toFixed(1)}px,${(dy + drop).toFixed(1)}px) rotate(${(r0 + spin).toFixed(0)}deg)`, opacity: 0 },
      ], { duration: Math.round(dur), easing: 'cubic-bezier(.16,.66,.44,1)', fill: 'forwards' })
        .finished.then(() => p.remove(), () => p.remove());
    } catch (e) { p.remove(); }
  }
}

// LASER BEAMS (r396). Two per reward, spinning out of the chip: x1 is two, x2
// four ... Beam pair i takes tier colour i, so a x3 shows mint, cyan and purple
// together and a x5's fifth pair throws every colour down its length. Rebuilt on
// each bump; removed with the confetti layer at the counter's finish.
function flowrLasers(k) {
  if (typeof skipOn === 'function' && skipOn('transitions')) return;
  if (document.body.classList.contains('reduced-motion')) return;
  flowrLasersClear();
  if (!flowrFx.laserOn || k < 1) return;
  const host = document.getElementById('grid-slot'); if (!host) return;
  const { x, y } = flowrFxOrigin();
  const spinMs = flowrFx.laserSpin > 0 ? 4200 / (flowrFx.laserSpin / 100) : 0;
  const spinDir = ((typeof fxRandom === 'function' ? fxRandom() : Math.random()) < 0.5 ? '' : '-') + '360deg';
  // Console mode (r510): the beams run the whole screen but are only ever seen
  // through the screens, UNDER what each one shows (cards, numbers, Tricks).
  // One wheel per screen, clipped to it, hub on the same point; the housing
  // between them hides the rest.
  if (typeof trayMachineOn === 'function' && trayMachineOn() && typeof MC_SCREENS !== 'undefined') {
    const st = document.getElementById('stage');
    const len = Math.hypot(st.offsetWidth, st.offsetHeight) * flowrFx.laserLen / 100;
    const hr = host.getBoundingClientRect(), z = hr.width / (host.offsetWidth || 1);
    const hx = hr.left + (x + (host.clientLeft || 0)) * z, hy = hr.top + (y + (host.clientTop || 0)) * z;
    const land = st.classList.contains('landscape');
    MC_SCREENS.forEach(id => {
      const scr = document.getElementById(id);
      if (!scr || !scr.offsetWidth || (land && id === 'hand-preview-area')) return;
      if (scr.checkVisibility && !scr.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
      const r = scr.getBoundingClientRect();
      const clip = document.createElement('div');
      clip.className = 'flz-clip';
      scr.classList.add('flz-host');
      if (getComputedStyle(scr).position === 'static') scr.classList.add('flz-rel');
      const w = flowrLaserWheel(k, len, (hx - r.left) / z - scr.clientLeft, (hy - r.top) / z - scr.clientTop);
      clip.appendChild(w);
      scr.insertBefore(clip, scr.firstChild);
      flowrLaserAnimate(w, spinMs, spinDir);
    });
    return;
  }
  const len = Math.hypot(host.offsetWidth, host.offsetHeight) * 0.75 * flowrFx.laserLen / 100;
  const wrap = flowrLaserWheel(k, len, x, y);
  wrap.id = 'flowr-lasers';
  (flowrFxLayer() || host).appendChild(wrap);
  flowrLaserAnimate(wrap, spinMs, spinDir);
}
// One wheel: a zero-size hub at (x, y) with k pairs of beams.
function flowrLaserWheel(k, len, x, y) {
  const wrap = document.createElement('div');
  wrap.className = 'flz-wheel';
  wrap.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;`;
  const n = k * 2, thick = flowrFx.laserWidth, glow = flowrFx.laserGlow / 100;
  const allCols = FLOWR_CONF_TIERS.map((_, i) => flowrTierColor(i));
  for (let i = 0; i < n; i++) {
    const pair = i >> 1;
    const col = pair < FLOWR_CONF_TIERS.length ? flowrTierColor(pair) : null;
    const b = document.createElement('i');
    b.className = 'flz';
    const bg = col
      ? `linear-gradient(90deg, #fff 0%, ${col} 12%, ${col} 70%, transparent 100%)`
      : `linear-gradient(90deg, #fff 0%, ${allCols.map((c, j) => `${c} ${12 + j * 18}%`).join(', ')}, transparent 100%)`;
    const gc = col || allCols[3];
    b.style.cssText = `width:${len.toFixed(0)}px;height:${thick}px;margin-top:${(-thick / 2).toFixed(1)}px;`
      + `background:${bg};box-shadow:0 0 ${(6 * glow).toFixed(1)}px ${(2 * glow).toFixed(1)}px ${gc};`
      + `transform:rotate(${(i * 360 / n).toFixed(1)}deg);`;
    wrap.appendChild(b);
  }
  return wrap;
}
function flowrLaserAnimate(wrap, spinMs, spinDir) {
  try {
    const a = wrap.animate([{ opacity: 0, scale: '0.2' }, { opacity: 1, scale: '1' }],
      { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1.2)', fill: 'both' });
    a.onfinish = () => { wrap.style.opacity = 1; a.cancel(); };   // a fill:'both' animation owns its property for good
    if (spinMs) wrap.animate([{ rotate: '0deg' }, { rotate: spinDir }], { duration: spinMs, iterations: Infinity });
  } catch (e) {}
}
function flowrLasersClear() {
  document.getElementById('flowr-lasers')?.remove();
  document.querySelectorAll('.flz-clip').forEach(e => e.remove());
  document.querySelectorAll('.flz-host').forEach(e => e.classList.remove('flz-host', 'flz-rel'));
}
function flowrClearConfetti() { document.getElementById('flowr-confetti')?.remove(); flowrLasersClear(); }

function flowrPlayCounter(n, done, opts) {
  const boss = opts && opts.boss;
  // Settings -> Skip -> Reward count-up (r380). The number is still worth
  // saying, so it is a toast rather than nothing; the tabs above the board show
  // the chain either way.
  if (typeof skipOn === 'function' && skipOn('rewardCount')) {
    showMessage(`${boss ? flowrBossPassedText() : 'GOAL CLEARED'} · ×${n} REWARDS`, boss ? '#ffc94a' : '#7fd45a');
    done && done();
    return;
  }
  // A boss win opens on the celebration, which shakes and hands over to the
  // ordinary counter at its own spot (r409).
  if (boss) { flowrBossCelebrate(boss, () => flowrCountUp(n, done, flowrBossPassedText().replace('!', ''))); return; }
  flowrCountUp(n, done, 'QUOTA CLEARED');
}

// "BOSS PASSED!" or "REVIEW PASSED!", by the live wording (Settings -> Display
// -> Wording). In corporate the boss is the manager review.
function flowrBossPassedText() {
  return (typeof activeLexicon !== 'undefined' && activeLexicon === 'corporate') ? 'MEETING PASSED!' : 'BOSS PASSED!';
}

// ══════════════════════════════════════════════
// THE BOSS CELEBRATION (r409) - pop up, fanfare, shake, then the count
// ══════════════════════════════════════════════
const FLOWR_CEL_HOLD  = 1250;  // on screen before it starts to shake
const FLOWR_CEL_SHAKE = 720;   // the shake, building
function flowrBossCelebrate(boss, done) {
  const host = document.getElementById('grid-slot') || document.getElementById('stage') || document.body;
  document.getElementById('flowr-cel')?.remove();
  const el = document.createElement('div');
  el.id = 'flowr-cel';
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  el.innerHTML = `<div class="fcel-kick">${esc(boss.name)}</div>`
    + `<div class="fcel-title">${flowrBossPassedText()}</div>`;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  try { sfxBossFanfare?.(); } catch (e) {}
  flowrFlash();
  flowrConfetti(4);          // every colour - this is the big one
  flowrLasers(5);
  let over = false;
  const burst = () => {
    if (over) return; over = true;
    el.classList.remove('shake'); el.classList.add('burst');
    try { sfxWinExplode?.(); } catch (e) {}
    setTimeout(() => el.remove(), 320);
    done && done();
  };
  const tShake = setTimeout(() => { if (!over) el.classList.add('shake'); }, FLOWR_CEL_HOLD);
  const tBurst = setTimeout(burst, FLOWR_CEL_HOLD + FLOWR_CEL_SHAKE);
  // The goal hand's SKIP cuts straight to the count.
  try {
    if (typeof dncFFRegister === 'function') dncFFRegister(() => {
      clearTimeout(tShake); clearTimeout(tBurst); burst();
    });
  } catch (e) {}
}

function flowrCountUp(n, done, kick) {
  // r691 (owner): in console mode the counter is a child of #grid, under the board's
  // screen door and inside its clip; elsewhere it stays in the slot as before.
  const _mc = typeof trayMachineOn === 'function' && trayMachineOn();
  const host = (_mc && document.getElementById('grid')) || document.getElementById('grid-slot') || document.getElementById('stage') || document.body;
  document.getElementById('flowr-counter')?.remove();
  flowrApplyChipStyle();
  const el = document.createElement('div');
  el.id = 'flowr-counter';
  el.className = 'fc-s-' + flowrChipStyle;
  // .fc-deco and .fc-pips are always emitted and are used by some looks and
  // not others - a look is a stylesheet block, never a second markup builder.
  el.innerHTML = `<i class="fc-deco"></i><div class="fc-kick">${kick || 'GOAL CLEARED'}</div>`
    + `<div class="fc-num"><b>&times;</b><em>1</em></div><div class="fc-sub">REWARD</div>`
    + `<i class="fc-pips"></i>`;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  // ONE SOUND WITH A TAIL (r378), not sfxLevelUp + sfxSuccess stacked. Owner:
  // "can we make the sound... have longer or bigger tails? So the interruption
  // feels more substantial?" sfxRewardCount rings on past its own attack and
  // takes a `step` so the run of bumps climbs; the four packs each carry their
  // own with a real reverb send. See js/audio.js.
  try { sfxRewardCount?.(0); } catch (e) {}
  // LOUD (r376): the beat the whole chain is built around, and the tally is
  // now held for it, so it gets a flash over the board and a shake of its own.
  flowrFlash();
  flowrConfetti(0);        // burst 1 is always the common colour
  flowrLasers(1);
  let k = 1;
  const num = el.querySelector('.fc-num em'), sub = el.querySelector('.fc-sub');
  el.style.setProperty('--fc-k', 1);
  const bump = () => {
    k++;
    num.textContent = k;
    sub.textContent = 'REWARDS';
    // The count as a NUMBER too, so a look can react to it (the marquee lights
    // one bulb per reward) without reading the text back out of the DOM.
    el.style.setProperty('--fc-k', k);
    // restart the pop (the r277 pulse rule: remove, reflow, re-add)
    el.classList.remove('fc-pop'); void el.offsetWidth; el.classList.add('fc-pop');
    // The same sound one step up, so the run reads as one thing escalating.
    // sfxWinExplode joins it on the big ones, where the card is already
    // claiming the screen.
    try { sfxRewardCount?.(k - 1); } catch (e) {}
    if (k >= 4) { try { sfxWinExplode?.(); } catch (e) {} }
    flowrConfetti(k - 1);  // 2nd = rare, 3rd = epic, 4th = legendary, 5th = all
    flowrLasers(k);
    if (k < n) setTimeout(bump, flowrBumpGap(false));
    else setTimeout(finish, 900);
  };
  const finish = () => {
    el.classList.remove('show');
    setTimeout(() => { el.remove(); flowrClearConfetti(); done && done(); }, 260);
  };
  if (n > 1) setTimeout(bump, flowrBumpGap(true));
  else setTimeout(finish, 900);
  // The goal hand's SKIP cuts this too, or pressing it would leave the player
  // watching a counter they have just asked to skip past.
  try {
    if (typeof dncFFRegister === 'function') dncFFRegister(() => {
      if (!el.isConnected) return;
      k = n; num.textContent = n; el.style.setProperty('--fc-k', n);
      sub.textContent = n > 1 ? 'REWARDS' : 'REWARD';
      finish();
    });
  } catch (e) {}
}

// ══════════════════════════════════════════════
// THE PANEL'S SIZE IS PINNED FOR THE WHOLE STEP (r398)
// ══════════════════════════════════════════════
// Owner: *"at no point should the thing all the options and buttons are sitting
// in change size suddenly."* It did, twice, in every gap between two steps.
//
// The panel is sized in pure CSS off --grid-w / --grid-h, which is exactly
// right while a step is up and WRONG the moment it is not: closing a pick calls
// gridScreenRelease(), which hands gridRows/gridCols back to the PLAY board,
// and opening the next one takes them again. Measured at 1440x820 across one
// hand-over, the panel went
//
//     615 x 534  (the 4x6 pick board)
//  -> 561 x 707  (the 4x4 play board, for the length of the gap)
//  -> 615 x 534
//
// - narrower AND 173px taller, and back, with nothing on it. That is the
// "shape of the square changes suddenly and weirdly", and it also meant the
// falling ghost was built at the WRONG width, because it is measured during
// exactly that window.
//
// --fbg-w / --fbg-h are the pinned figures and BOTH the panel and the tab
// ladder read them, falling back to --grid-w / --grid-h when nothing is pinned.
// One write moves both and there are no inline styles to unpick.
function flowrPinPanel() {
  const cs = getComputedStyle(document.documentElement);
  const w = cs.getPropertyValue('--grid-w').trim();
  const h = cs.getPropertyValue('--grid-h').trim();
  if (!w || !h || parseFloat(w) <= 0 || parseFloat(h) <= 0) return;
  document.documentElement.style.setProperty('--fbg-w', w);
  document.documentElement.style.setProperty('--fbg-h', h);
}
function flowrUnpinPanel() {
  document.documentElement.style.removeProperty('--fbg-w');
  document.documentElement.style.removeProperty('--fbg-h');
}
// The pin is taken on the frame AFTER the screen opens: #grid-slot carries a
// left/width transition on the takeover (r237/r380), so the board's final box
// is not known on the synchronous call.
function flowrPinPanelSoon() {
  requestAnimationFrame(() => requestAnimationFrame(flowrPinPanel));
}

// ══════════════════════════════════════════════
// THE STACK (option C) - queued chips peeking out behind the current one
// ══════════════════════════════════════════════
function flowrRenderStack() {
  const host = document.getElementById('grid-slot');
  document.getElementById('flowr-stack')?.remove();
  // THE PANEL IS REUSED, NOT REBUILT (r378). It carries a .28s transition on
  // its background and border so the step's colour CROSS-FADES; removing and
  // re-appending it started a fresh element every time, so the transition had
  // nothing to transition from and the colour snapped.
  const existing = document.getElementById('flowr-bg');
  if (!flowrQueue) { existing?.remove(); }
  if (!host || !flowrQueue) return;
  const rest = flowrQueue.slice(flowrIdx);
  const cur  = FLOWR_KINDS[rest[0]] || FLOWR_KINDS.pick3;

  // ── THE PANEL (r373) ──
  // Owner: *"if we're going to use these title cards, then the background of the
  // whole pick three should match the color of the title card. so not the
  // options themselves, but the negative space around each of the options and
  // buttons. that way it doesn't look like the title is jutting into the
  // option."*
  //
  // The chips were already drawn as TABS - `border-radius: 7px 7px 0 0` and
  // `border-bottom: none` - and there was no panel for them to be tabs ON, so
  // the current one read as a label stuck to the top of the first option tile.
  // This is that panel: the board's own box, padded out, washed in the current
  // step's colour, behind every tile and button.
  //
  // IT IS SIZED IN PURE CSS FROM `--grid-w` / `--grid-h` (js/grid-metrics.js,
  // published on documentElement) and centred, because `#grid` is centred in
  // `#grid-slot` on BOTH axes - measured at 1440x820 and 420x820. So there is no
  // JS measurement and no resize handler, the same way `#sel-count` is placed
  // (r216). It is a SIBLING of `#grid`, not a child: the pick empties `#grid` on
  // every render and a child would be destroyed with the tiles.
  const bg = existing || document.createElement('div');
  bg.id = 'flowr-bg';
  bg.style.setProperty('--fc', cur.color);
  if (!existing) host.appendChild(bg);
  // r474: the current step's title is TEXT ON THE PANEL, not a tab tucked into
  // its edge (owner: "not a separate piece"), so there is no seam to show.
  let title = bg.querySelector('.fbg-title');
  if (!title) { title = document.createElement('div'); title.className = 'fbg-title'; bg.appendChild(title); }
  title.textContent = flowrKindShort(rest[0]);
  // r558: console mode's fixed box has no room above it for the queued tabs (they
  // peeked into the timer band), so there the queue is text at the band's right end
  // (css/skin-machine.css shows it and stands the tab stack down).
  let next = bg.querySelector('.fbg-next');
  if (!next) { next = document.createElement('div'); next.className = 'fbg-next'; bg.appendChild(next); }
  next.textContent = rest.length > 1 ? 'THEN ' + rest.slice(1).map(flowrKindShort).join(' · ') : '';

  // ── THE PANEL TURNS OVER BETWEEN STEPS (r380) ──
  // Owner: "the animation between choices could use some more va va voom, it
  // feels real empty and boring currently." The gap was a lit empty panel and
  // a colour cross-fade, which is not an event. On a real step change the
  // panel now takes a bright band ACROSS IT in the incoming colour and a short
  // squash, so the screen visibly turns over rather than quietly restocking.
  //
  // IT FIRES ON A STEP CHANGE AND NOTHING ELSE. flowrRenderStack is called from
  // flowrShowStep AND flowrAfterStep - twice per step - and from every redraw,
  // so keying it off the call would sweep two or three times for one turn.
  // r394: THE HAND-OVER OWNS THIS NOW. It used to fire from here on an index
  // change, which is after the index has already moved - so the wipe ran in the
  // INCOMING colour on a tab that had already been swapped, polishing the arrival
  // instead of the departure. flowrHandOver fires the squash at the moment the
  // outgoing tab is knocked off, and the wipe only where there is no tab to knock
  // (the deck-edit step, which hides the ladder). _flowrLastIdx is kept because
  // flowrRenderStack is called twice per step and neither may double-fire.
  if (_flowrLastIdx !== flowrIdx) _flowrLastIdx = flowrIdx;

  // THE CURRENT TAB IS THE TITLE CARD, so it is drawn even when it is the only
  // one: a one-step chain (a lone CARD PACK, say) would otherwise get a coloured
  // panel with nothing naming it. Only the QUEUE behind it is conditional.
  const el = document.createElement('div');
  el.id = 'flowr-stack';
  if (flowrQueueOpen) el.classList.add('fst-open');
  el.style.setProperty('--fst-n', rest.length);
  // r441: hover (or the Queue tile) spreads the tabs to show every title.
  el.addEventListener('mouseenter', () => el.classList.add('fst-hover'));
  el.addEventListener('mouseleave', () => el.classList.remove('fst-hover'));
  // Furthest-back first, so DOM order is paint order (the rewind-ghost rule):
  // the current step's chip goes in last and sits lowest and on top.
  // ONLY THE CURRENT CHIP IS LABELLED (r371). The chips are stacked a few px
  // apart and each is far taller than that band, so an 8px label on a queued one
  // came out cut through the middle of its own glyphs - a rendering fault rather
  // than a card peeking out from behind another. The colour is what the queued
  // chips were always meant to carry ("how much is still coming is on screen
  // without a number").
  // r474: depth 0 (the current step) draws no tab - its title is on the panel.
  // The stack goes in BEFORE the panel at the same z-index, so the queued tabs
  // paint behind it and only their tops peek above its edge.
  el.innerHTML = rest.slice().reverse().map((kind, i) => {
    const meta = FLOWR_KINDS[kind] || FLOWR_KINDS.pick3;
    const depth = rest.length - 1 - i;              // 0 = current
    if (depth === 0) return '';
    return `<div class="fst-chip" style="--fst-c:${meta.color}; --fst-d:${depth}">`
      + `<span>${flowrKindShort(kind)}</span></div>`;
  }).join('');
  host.insertBefore(el, bg);
  flowrLocPaint();
}
let _flowrLastIdx = -1;
// ── CONSOLE MODE: the reward queue is in the LOCATION screen (r564, owner) ──
// The left column's location screen reads REWARD and holds one tile per step
// left in the chain, each in its step's colour: the current one on top at the
// left, the queued ones behind it, each peeking out to the RIGHT with its name.
// The board's panel carries no title band and no tab stack there (css). Other
// looks keep the tabs. Repainted from flowrRenderStack; cleared with the chain.
function flowrConsoleOn() { return typeof trayMachineOn === 'function' && trayMachineOn(); }
function flowrLocPaint() {
  const loc = document.getElementById('screen-location');
  const on = !!(flowrQueue && flowrConsoleOn() && loc);
  document.body.classList.toggle('flowr-loc', on);
  flowrLocCycleStop();
  if (!on) { loc?.querySelector('.loc-steps')?.remove(); return; }
  let box = loc.querySelector('.loc-steps');
  if (!box) {
    box = document.createElement('div'); box.className = 'loc-steps'; loc.appendChild(box);
    // r565: a tap walks the queue (each reward to the front for 1.5s, twice); a
    // second tap stops it. On a mouse, hovering a tile brings it forward (css).
    box.addEventListener('click', e => { e.stopPropagation(); _flowrLocCycle ? flowrLocCycleStop() : flowrLocCycle(); });
  }
  const rest = flowrQueue.slice(flowrIdx);
  box.style.setProperty('--n', rest.length);
  box.innerHTML = '<span class="loc-rtag">REWARD</span><span class="loc-row">'
    + rest.map((k, i) => {
      const m = FLOWR_KINDS[k] || FLOWR_KINDS.pick3;
      return `<span class="loc-step${i ? '' : ' loc-cur'}" style="--c:${m.color};--i:${i};z-index:${20 - i}">`
        + `<b>${flowrKindShort(k)}</b></span>`;
    }).join('') + '</span>';
  // Widths as fractions of the row, so nothing has to be measured (the screen may
  // not be laid out yet). Each queued tile shows a sliver `sp` of the row at its right
  // end. On a phone the slivers are bare colour strips and the current name keeps the room.
  const n = rest.length, land = document.getElementById('stage')?.classList.contains('landscape');
  // r565: a phone lays the row out as flex instead: the current tile just wide
  // enough for its name, the queued ones sharing the rest (css .loc-flex).
  box.classList.toggle('loc-flex', !land);
  if (!land) return;
  const sp = n > 1 ? Math.min(0.24, 0.64 / (n - 1)) : 0, wp = 1 - sp * (n - 1);
  box.classList.toggle('loc-thin', sp < 0.11);
  [...box.querySelector('.loc-row').children].forEach((t, i) => {
    t.style.left = (i * sp * 100).toFixed(2) + '%'; t.style.width = (wp * 100).toFixed(2) + '%';
    if (i) t.firstChild.style.maxWidth = `calc(100% * ${sp.toFixed(4)} / ${wp.toFixed(4)} - 8px)`;
  });
  // r707: a long name on a narrow front tile (BENEFITS PACKAGE with 3+ steps) is
  // fitted once the row is laid out: its type steps down on one line and on two,
  // and whichever is bigger wins.
  const curB = box.querySelector('.loc-cur b');
  if (curB) requestAnimationFrame(() => flowrLocFitName(curB));
}
function flowrLocFitName(b) {
  if (!b.isConnected) return;
  const st = b.style;
  const oneLine = () => { st.whiteSpace = st.lineHeight = st.textAlign = ''; };
  st.fontSize = st.letterSpacing = ''; oneLine();
  const cs = getComputedStyle(b), base = parseFloat(cs.fontSize) || 17, ls0 = parseFloat(cs.letterSpacing) || 0;
  const fits = () => b.scrollWidth <= b.clientWidth + 0.5 && b.offsetHeight <= b.parentNode.clientHeight + 0.5;
  const size = px => { st.fontSize = px + 'px'; st.letterSpacing = (ls0 * px / base).toFixed(2) + 'px'; };
  const shrink = () => { let px = base; size(px); while (!fits() && px > 7) size(--px); return fits() ? px : 0; };
  if (fits()) return;
  const one = shrink();
  st.whiteSpace = 'normal'; st.lineHeight = '1'; st.textAlign = 'center';
  const two = shrink();
  if (one >= two) { oneLine(); size(one || 7); }
}

// The queue walk: each step left takes the front of the row in turn, its name on
// its colour with "n/N", `FLOWR_LOC_SHOW` each, `FLOWR_LOC_LOOPS` times through.
const FLOWR_LOC_SHOW = 1500, FLOWR_LOC_LOOPS = 2;
let _flowrLocCycle = null;
function flowrLocCycle() {
  const row = document.querySelector('#screen-location .loc-steps .loc-row');
  if (!row || !flowrQueue) return;
  flowrLocCycleStop();
  const rest = flowrQueue.slice(flowrIdx), n = rest.length;
  const ov = document.createElement('span'); ov.className = 'loc-peek'; row.appendChild(ov);
  let k = 0;
  const step = () => {
    if (k >= n * FLOWR_LOC_LOOPS) { flowrLocCycleStop(); return; }
    const i = k % n, m = FLOWR_KINDS[rest[i]] || FLOWR_KINDS.pick3;
    ov.style.setProperty('--c', m.color);
    ov.innerHTML = `<b>${flowrKindShort(rest[i])}</b><i>${i + 1}/${n}</i>`;
    ov.classList.remove('lp-in'); void ov.offsetWidth; ov.classList.add('lp-in');
    try { sfxKeyClick?.('down'); } catch (e) {}
    k++; _flowrLocCycle.t = setTimeout(step, FLOWR_LOC_SHOW);
  };
  _flowrLocCycle = { ov, t: 0 };
  step();
}
function flowrLocCycleStop() {
  if (!_flowrLocCycle) return;
  clearTimeout(_flowrLocCycle.t); _flowrLocCycle.ov.remove(); _flowrLocCycle = null;
}

function flowrClearStack() {
  flowrStepActions = null;
  flowrLocCycleStop();
  document.body.classList.remove('flowr-loc');
  document.querySelector('#screen-location .loc-steps')?.remove();
  try { flowrReleaseOverlay(); } catch (e) {}
  document.getElementById('flowr-stack')?.remove();
  document.getElementById('flowr-bg')?.remove();
  document.getElementById('flowr-fall')?.remove();
  flowrUnpinPanel();
  // r400: the hold moves #grid-slot, so it may never outlive the chain - a stale
  // one would leave the PLAY board at the takeover's narrower box.
  flowrHoldSlot(false);
  _flowrLastIdx = -1;
}

// ══════════════════════════════════════════════
// ENTITY STEPS - limits / sleights / improve, on the shared pick board
// ══════════════════════════════════════════════
let _flowrStepOffers = null;

// Every tier, commons included, on the ordinary rarity roll (owner, r515:
// only the boss reward grid lifts the floor). SURVIVAL_GRID_OFFER is excluded:
// it rides the trick pool for its odds and is not a Trick (js/survival.js says
// so in as many words).
function flowrTrickPool() {
  try {
    return survivalBuildPools().trick.filter(t => !t._gridPick);
  } catch (e) { return []; }
}

// Three distinct entries of a pool, drawn through the SHARED rarity table so
// Luck tilts these exactly as it tilts every other offer (js/luck.js). A flat
// pool[random] here would silently opt out of both.
function flowrDrawThree(pool, tierOf) {
  const out = [], used = new Set();
  for (let i = 0; i < pickOfferN() && used.size < pool.length; i++) {
    const avail = pool.filter(e => !used.has(e.id));
    const pick = (typeof pickEntityByRarity === 'function' ? pickEntityByRarity(avail, tierOf) : null) || avail[0];
    if (!pick) break;
    used.add(pick.id);
    out.push(pick);
  }
  return out;
}

// r671: keep only offers at or above flowrOfferFloor's rarity (a challenge card's
// "rare or better" pick); an empty result keeps the whole pool.
const FLOWR_RAR_RANK = { common: 0, rare: 1, epic: 2, legendary: 3, mythic: 3 };
function flowrFloorPool(pool, tierOf) {
  if (!flowrOfferFloor) return pool;
  const min = FLOWR_RAR_RANK[flowrOfferFloor] || 0;
  const up = pool.filter(e => (FLOWR_RAR_RANK[tierOf(e)] || 0) >= min);
  return up.length ? up : pool;
}
function flowrBuildOffers(kind) {
  const out = [];
  try {
    if (kind === 'limits') {
      const pool = LIMITS_DEF.filter(d => limits[d.id].current < limits[d.id].max);
      shuffle(pool.slice()).slice(0, pickOfferN()).forEach(d => out.push(survivalMakeOption('limit', d)));
    } else if (kind === 'sleights') {
      const granted = _grantedSleightSet();
      if (typeof ownedAllowIds === 'function') ownedAllowIds('sleight').forEach(id => granted.delete(id));   // r809: Old Tricks
      const pool = flowrFloorPool(SLEIGHT_POOL.filter(j => !survivalEntityBanned(j.id) && !granted.has(j.id) && sleightOfferable(j)), j => j.rarity || 'common');
      const used = new Set();
      for (let i = 0; i < pickOfferN() && used.size < pool.length; i++) {
        const avail = pool.filter(j => !used.has(j.id));
        const pick = pickEntityByRarity(avail, j => j.rarity || 'common') || avail[0];
        if (!pick) break;
        used.add(pick.id);
        out.push(survivalMakeOption('sleight', pick));
      }
    } else if (kind === 'knacks') {
      flowrDrawThree(flowrFloorPool(survivalBuildPools().knack, k => k.rarity || 'common'), k => k.rarity || 'common')
        .forEach(k => out.push(survivalMakeOption('knack', k)));
    } else if (kind === 'tricks') {
      flowrDrawThree(flowrFloorPool(flowrTrickPool(), t => t.tier || 'common'), t => t.tier || 'common')
        .forEach(t => out.push(survivalMakeOption('trick', t)));
    } else if (kind === 'improve') {
      // Owned, improvable, all three types - the same draw the improve reward
      // tiles use, so Luck tilts which of your own things is offered.
      const pool = [];
      ['trick', 'knack', 'sleight'].forEach(t => ownedImprovable(t).forEach(e => pool.push({ ...e, etype: t })));
      const used = new Set();
      for (let i = 0; i < pickOfferN() && used.size < pool.length; i++) {
        const avail = pool.filter(e => !used.has(e.id));
        const pick = pickEntityByRarity(avail, e => e.rarity || 'common', IMPROVE_TIER_W) || avail[0];
        if (!pick) break;
        used.add(pick.id);
        const delta = (typeof improveDeltaFor === 'function' ? improveDeltaFor(pick.id) : null)
                   || (typeof improvePreview === 'function' ? (improvePreview(pick.id) || {}).after : '') || '';
        out.push({ type: 'improve', id: pick.id, etype: pick.etype, name: pick.name,
                   icon: '⬆', desc: delta, rar: pick.rarity,
                   tag: 'v' + ((typeof entityTierOf === 'function' ? entityTierOf(pick.id) : 0) + 2) + '.0' });
      }
    }
  } catch (e) {}
  return out.filter(Boolean);
}


// ── Round breakdown + Shop on the chain's own screens (r405) ─────────────────
// The ordinary pick-of-three carries Reroll / Peek / Round / Shop; the chain's
// other screens (limits, improve, cards, knacks, tricks, sleeps, deck) carried
// only Reroll. Round and Shop are offered here too - there is room, the action
// row holds four. The reader and the shop are survival's own (one
// implementation, several screens), so these only borrow the pick overlay they
// draw in for as long as they are open.
//
// Peek is NOT here: it hands the board back, and on a chain screen the panel and
// the tab ladder sit over that board too.
let flowrStepActions = null;     // () => the live step's action row
function flowrBorrowOverlay() {
  const ov = survivalPickOverlay();
  if (!ov.classList.contains('show')) { ov.classList.add('show'); ov.dataset.borrowed = '1'; }
  return ov;
}
function flowrReleaseOverlay() {
  const ov = document.getElementById('survival-pick-overlay');
  if (ov && ov.dataset.borrowed) { ov.classList.remove('show'); delete ov.dataset.borrowed; }
}
function flowrToggleRound() {
  const panel = document.getElementById('sv-pick-contrib');
  const opening = !(panel && panel.classList.contains('show'));
  if (opening) flowrBorrowOverlay();
  survivalToggleContrib();
  if (!opening) flowrReleaseOverlay();
}
function flowrOpenShop() {
  if (typeof shopGridActive !== 'undefined' && shopGridActive) return;
  // A refusal (not enough credits) just toasts; only a real open borrows the
  // overlay. The shop opens a beat later, so its state cannot be tested here.
  if (coins < SURVIVAL_SHOP_COST) { survivalOpenShop(); return; }
  // Paying the fee repaints credits, which redraws this row and releases the
  // borrowed overlay before survivalOpenShop reads it, so say it outright.
  const fee = coins;
  survivalOpenShop();
  if (coins < fee) survivalShopFromPick = true;   // the shop took the fee: closing it returns to this step
}
function flowrCommonActions() {
  return [
    { icon: '\ud83d\udcca', label: 'Level', sub: 'breakdown', onClick: () => flowrToggleRound() },
    { icon: '\ud83d\uded2', label: 'Shop', sub: creditsTxt(SURVIVAL_SHOP_COST), cls: 'gp-act-buy',
      disabled: coins < SURVIVAL_SHOP_COST, onClick: () => flowrOpenShop() },
  ];
}
// Redraw the live step's action row (credits moved, or the shop just closed).
function flowrRefreshActions() {
  flowrReleaseOverlay();
  if (!(flowrStepActions && typeof gridPickState !== 'undefined' && gridPickState)) return;
  if (typeof shopGridActive !== 'undefined' && shopGridActive) return;
  // The shop cleared #grid on its way out: put the step's offers back.
  if (!document.querySelector('#grid .gp-opt')) { gridPickState.actions = flowrStepActions(); gridPickRender(true); return; }
  gridPickRefresh(null, flowrStepActions());
}

function flowrShowEntityStep(kind) {
  const offers = flowrBuildOffers(kind);
  if (!offers.length) { flowrAfterStep(); return; }
  _flowrStepOffers = offers;
  if (typeof pickRerollsNewScreen === 'function') pickRerollsNewScreen(); // price ladder restarts per screen
  const meta = FLOWR_KINDS[kind];
  const rerollAct = () => pickRerollAction(() => {
    const fresh = flowrBuildOffers(kind);
    if (fresh.length) { _flowrStepOffers = fresh; gridPickRefresh(fresh.map(o => ({
      entity: o.type === 'improve' ? o.etype : o.type, _improve: o.type === 'improve', id: o.id, emoji: o.icon, icon: o.icon,
      label: o.name, desc: o.desc, rarity: o.rar, tag: o.tag })), null); }
  });
  flowrStepActions = () => [rerollAct(), ...flowrCommonActions()];
  openGridPick({
    title: meta.label(),
    tone: 'reward',
    offers: offers.map(o => ({
      entity: o.type === 'improve' ? o.etype : o.type,   // improve shows the real owned object
      _improve: o.type === 'improve',
      id: o.id, emoji: o.icon, icon: o.icon,
      label: o.name, desc: o.desc, rarity: o.rar, tag: o.tag,
    })),
    actions: flowrStepActions ? flowrStepActions() : [],
    onChoose: (i) => { flowrGrantOffer(_flowrStepOffers[i]); _flowrStepOffers = null; flowrAfterImprove(flowrAfterStep); },
    grant: (i) => { const o = _flowrStepOffers && _flowrStepOffers[i]; if (!o || o.owned) return false; flowrGrantOffer(o); return true; },   // r885: Overchoice v6
    onSkip: () => { _flowrStepOffers = null; rainCheckPay(); flowrAfterStep(); },
  });
  try { sfxShopOpen?.(); } catch (e) {}
}

// r627: an improve pick plays its animation (js/improve-anim.js) before the chain
// moves on; any other pick continues at once.
function flowrAfterImprove(next) {
  if (typeof improveAnimFlush !== 'function') { next(); return; }
  improveAnimFlush().then(next, next);
}
function flowrGrantOffer(opt) {
  if (!opt) return;
  if (opt.type === 'improve') {
    const tier = improveEntity(opt.id);
    if (typeof syncOwnedEntityDescs === 'function') syncOwnedEntityDescs();
    noteMessage(`⬆ ${opt.name} upgraded to v${tier}.0`, '#e0813a');
    try { sfxSuccess?.(); } catch (e) {}
    return;
  }
  survivalGrant(opt);   // limit / sleight rows are survival's own option shape
}

// ══════════════════════════════════════════════
// DECK EDIT - the takeover step
// ══════════════════════════════════════════════
// A pick of three drawn from the op table below; choosing one hands you the
// REAL BOARD with the HUD swapped to a DECK EDIT chip and a banner over the
// slot, so it reads as an editor and not the game. Every op works through
// SELECTED CARDS: the adjacency ops through one card, firing on its orthogonal
// neighbours; the buff ops through up to 3 cards you pick yourself.
//
// ── EVERY OP IS CONFIRMED, AND NOTHING FIRES ON A TAP (r378) ────────────────
// Owner: *"all the card buff options should need to be confirmed before
// happening. Select whatever amount of cards, then press select, then you find
// out."* The buff ops already worked that way; the four ADJACENCY ops fired the
// instant a card was touched, so the one screen in the game whose whole purpose
// is a permanent change to the deck was also the one where a stray tap
// committed it. Selecting is now selecting on every op and APPLY is the only
// thing that commits.
//
// ── THE SELECTION MUST BE CONNECTED (r378) ──────────────────────────────────
// Owner: *"Card selections for the card buffs should probably need to be
// adjacent. To be able to use the leftover swaps and discards for the last
// round to organize the board for that purpose."* So a buff op's cards are one
// orthogonally connected group, exactly as a hand is - which turns the last
// round's unspent swaps and discards into preparation for this screen rather
// than into nothing.
//
// ── THE REVEAL ──────────────────────────────────────────────────────────────
// The quantity is rolled AT COMMIT, weighted low (the owner's .43/.36/.21), and
// revealed one card at a time: every candidate JIGGLES as its result lands, a
// hit goes green on sfxRewardGood and a miss goes grey on sfxRewardBad. The
// adjacency ops reveal their losers too - the neighbours the roll passed over -
// so what the roll actually did is on screen rather than implied by what
// changed. Selecting fewer cards concentrates the roll (a rolled 3 clamps to
// what you selected); deliberately NOT explained anywhere in-game (owner's
// call).
//
// A MISS IS NOT A REFUSAL, and the two must not share a sound. sfxNoSwaps is
// now the game's one "you may not do that" (refuse(), js/round-timers.js); a
// card the roll passed over is an OUTCOME, so it takes sfxRewardBad.

const FLOWR_DECK_OPS = [
  { id: 'suit', adj: true, max: 4, luckMax: true, icon: '♠', name: 'Suit Spread',
    desc: 'Select a card, then APPLY. Up to 4 cards next to it change to its suit.' },
  { id: 'rank', adj: true, max: 4, luckMax: true, icon: '⇅', name: 'Rank Pull',
    desc: 'Select a card, then APPLY. Up to 4 cards next to it move one rank toward it.' },
  { id: 'del', adj: true, max: 3, icon: '✂', name: 'Cut',
    desc: 'Select a card, then APPLY. 1-3 cards next to it leave the run for good.' },
  { id: 'copy', adj: true, max: 3, icon: '⧉', name: 'Stamp',
    desc: 'Select a card, then APPLY. 1-3 cards next to it become copies of it.' },
  // r567: a flag, not a number, so it is its own op rather than a buff row.
  { id: 'fodder', fodder: true, icon: '♻', name: 'Fodder',
    desc: 'Pick up to 3 touching cards, then APPLY. Each becomes Fodder: swapping or discarding it, or a card beside it, costs no time and no stock.' },
  { id: 'pips',   buff: { key: 'pips',   range: [25, 25, 1],    word: 'pips'   }, icon: '➕', name: 'Pip Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards score +25 pips.' },
  { id: 'mult',   buff: { key: 'mult',   range: [25, 25, 1],    word: 'mult'   }, icon: '✖', name: 'Mult Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards score +25 mult.' },
  { id: 'focus',  buff: { key: 'focus',  range: [1, 2, 1],      word: 'Focus'  }, icon: '◉', name: 'Focus Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards grant +1 to +2 Focus when they score.' },
  { id: 'time',   buff: { key: 'time',   range: [1, 2, 1],      word: 's'      }, icon: '⏱', name: 'Time Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards rewind the clock 1s or 2s when scored.' },
  { id: 'replay', buff: { key: 'retrig', range: [1, 2, 1],      word: 'replay' }, icon: '↻', name: 'Replay Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards replay +1 to +2 times.' },
  // r576 (owner): x1.5 flat on every card editor surface. An EVENT buffs harder
  // (EVENT_X_BUFF below): x2 pips, x3 mult.
  { id: 'xmult',  buff: { key: 'xmult',  range: [1.5, 1.5, 0.5],  word: '× mult', x: true }, icon: '⨉', name: '×Mult Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards multiply the mult by ×1.5.' },
  { id: 'xpips',  buff: { key: 'xpips',  range: [1.5, 1.5, 0.25], word: '× pips', x: true }, icon: '∗', name: '×Pips Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards multiply their pips by ×1.5.' },
  // r392: the card that SCORES CREDITS (the gold coin face).
  { id: 'coins',  buff: { key: 'coin',   range: [1, 3, 1],      word: 'credits' }, icon: '🪙', name: 'Coin Buff',
    desc: 'Pick up to 3 touching cards, then APPLY. Each may take it. Buffed cards pay +1 to +3 credits when they score.' },
  // r392: THE RAREST TWO. Each of up to 4 touching cards has a chance to take a
  // second suit / rank from another card in the group (js/deck-grid.js).
  { id: 'suit2', dual: 'suit', icon: '♠♥', name: 'Second Suit',
    desc: 'Pick up to 4 touching cards, then APPLY. Each may take a SECOND SUIT from another card in the group - it counts for either suit in a flush (both, if it doubles one) and fires Tricks for both.' },
  { id: 'rank2', dual: 'rank', icon: '7/8', name: 'Second Rank',
    desc: 'Pick up to 4 touching cards, then APPLY. Each may take a SECOND RANK from another card in the group - it fills two ranks in a run or a set, and fires Tricks for both.' },
];

// r392 HOW OFTEN EACH OP IS OFFERED (owner's tiers, pending the full table in
// TODO.md). Rarest: the two dual ops. Then Stamp and the x buffs; then Focus and
// Time; then the flat buffs and Suit Spread. Rank Pull, Cut, Replay and Coin are
// placed by guess. Read by the deck-edit pick AND the reward grid's card tiles.
// r576 (owner): the two multipliers are 3x rarer than an ordinary buff (the
// flat buffs average ~12), and Replay, Second Suit and Second Rank are EVENT
// ONLY (EVENT_ONLY_OPS): no editor, grid tile, reserve or pack draws them.
const FLOWR_OP_WEIGHTS = {
  suit2: 2, rank2: 2,
  copy: 6, xmult: 4, xpips: 4, replay: 6,
  focus: 10, time: 10, coins: 10, rank: 10, del: 10, fodder: 8,
  pips: 16, mult: 16, suit: 16,
};
function flowrOpWeight(op) { return (FLOWR_OP_WEIGHTS[op.id] ?? 8) * (typeof fullStackFavMult === 'function' ? fullStackFavMult(op.id) : 1); }   // r885: Full Stack's chosen buffs
// Weighted draw of n DIFFERENT ops, optionally from a filtered list.
const EVENT_ONLY_OPS = new Set(['replay', 'suit2', 'rank2']);
function flowrDrawOps(n, list, opts) {
  const ev = !!(opts && opts.event);
  const pool = (list || FLOWR_DECK_OPS).filter(o => ev || !EVENT_ONLY_OPS.has(o.id)), out = [];
  while (out.length < n && pool.length) {
    const tot = pool.reduce((t, o) => t + flowrOpWeight(o), 0);
    let x = Math.random() * tot, k = 0;
    for (; k < pool.length - 1; k++) { x -= flowrOpWeight(pool[k]); if (x <= 0) break; }
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}
// r590: an op's rarity is its share of the editor's draw, so the event-only ops
// (outside that draw) read rarer still.
function flowrOpRarity(op) {
  const tot = FLOWR_DECK_OPS.filter(o => !EVENT_ONLY_OPS.has(o.id)).reduce((t, o) => t + flowrOpWeight(o), 0);
  return rarityForShare(flowrOpWeight(op) / (tot || 1));
}
const FLOWR_DUAL_MAX = 4;
let FLOWR_DUAL_CHANCE = 0.6;   // per card, luck-scaled
// r875: ONE landing chance for every card buff the player aims (the buff ops and
// the two dual ops): each selected card rolls on its own. Was a 1-3 count roll
// (.43/.36/.21) for the buff ops. Read this, never the constant.
function cardBuffLandChance() {
  if (typeof fullStackSure === 'function' && fullStackSure()) return 1;   // r885: Full Stack v6
  const p = (typeof luckChance === 'function') ? luckChance(FLOWR_DUAL_CHANCE) : FLOWR_DUAL_CHANCE;
  return p * (typeof fullStackLandMult === 'function' ? fullStackLandMult() : 1);
}
function flowrSelMax(op) { return (op && op.dual ? FLOWR_DUAL_MAX : FLOWR_BUFF_MAX) + (typeof fullStackSelBonus === 'function' ? fullStackSelBonus() : 0); }   // r885: Full Stack v4

let _flowrDeckOp = null, _flowrDeckSel = [], _flowrDeckBusy = false;
let _flowrPlayHTML = null;

// ══════════════════════════════════════════════
// SWAP AND DISCARD ON THE EDIT SCREEN (r395)
// ══════════════════════════════════════════════
// Owner: "implement the system where you can discard and swap cards in the card
// buff selection screen. So double tapping needs to prep for a swap and
// selecting cards can work for starting the buff or discarding, depending on
// the button you select."
//
// This is the other half of r378's adjacency rule, which was added so that "the
// leftover swaps and discards for the last round" could be spent ORGANISING the
// board for a buff - and then there was no way to spend them here at all.
//
// IT IS THE BOARD'S OWN VOCABULARY, deliberately, not a new one: DOUBLE-TAP a
// card to lift it and tap a neighbour to trade (input.js's gesture, and r307's
// in the shop), and the SELECTION routes to whichever action button is pressed -
// PLAY is APPLY (r328) and DISCARD is DISCARD.
//
// NOTHING IS REIMPLEMENTED. doSwap and doDiscard own every rule there is -
// adjacency, Free Range, Pivot, Wanderer, Royal Reach, Snared, the boss
// refusals, the stock, Whetstone, Jury-Rig, the Vulture, the
// on_discard Sleights and the gravity refill - and getting any one of those
// subtly different here is exactly how two vocabularies start to drift.
let _flowrLift = null;                      // the card lifted for a swap: {id, r, c}
let _flowrTapCell = null, _flowrTapAt = 0;  // double-tap window, DOUBLE_TAP_MS
let _flowrActing = false;                   // true only while doSwap/doDiscard runs for us

// THE CLOCK IS NOT BILLED HERE, and that is r307's rule rather than a new one:
// this screen sits BETWEEN rounds, so organising the board costs the STOCK the
// round left over - which is the whole point of it - and not the session clock
// the inspection is counting down to. interactTimeCostMult() is the one number
// both charge sites AND the Time pop-up read (r326), so one clause covers all
// three and a quoted cost can never drift from a billed one.
function deckEditFreeInteract() { return _flowrActing; }
// render()'s button guard asks this (the r247 takeover rule): while the deck
// edit is up, PLAY is the APPLY button and render must not write over it.
function flowrDeckActive() { return !!_flowrDeckOp; }

// r885: buffsOnly is Full Stack's extra reward (the buff rows and Fodder).
function flowrOpDescNow(op) {
  const add = (typeof fullStackSelBonus === 'function') ? fullStackSelBonus() : 0;
  return add ? op.desc.replace(/up to (\d+) touching/, (m, d) => `up to ${+d + add} touching`) : op.desc;
}
function flowrShowDeckPick(buffsOnly) {
  const draw = () => flowrDrawOps(pickOfferN(), buffsOnly ? fullStackOps() : null);
  let ops = draw();   // r392: weighted by FLOWR_OP_WEIGHTS
  const toOffer = op => ({ entity: 'deckop', id: op.id, icon: op.icon, emoji: op.icon,
                           label: op.name, desc: flowrOpDescNow(op), rarity: flowrOpRarity(op), tag: buffsOnly ? 'BUFF' : 'DECK' });
  // r441: the deck pick rerolls like every other screen.
  const rerollAct = () => pickRerollAction(() => { ops = draw(); gridPickRefresh(ops.map(toOffer), null); });
  flowrStepActions = () => [rerollAct(), ...flowrCommonActions()];
  openGridPick({
    title: buffsOnly ? 'CARD BUFF' : 'DECK EDIT', tone: 'reward',
    offers: ops.map(toOffer),
    actions: flowrStepActions(),
    onChoose: (i) => flowrDeckBegin(ops[i]),
    onSkip: () => { rainCheckPay(); flowrAfterStep(); },
  });
}

function flowrDeckClearGoalHand() {
  const cells = (typeof svGoalCells !== 'undefined' && Array.isArray(svGoalCells)) ? svGoalCells : null;
  const want = new Set(goalHandCards || []);
  let n = 0;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const card = gridData[r]?.[c];
    const inCells = cells && cells.some(([a, b]) => a === r && b === c);
    if (!card || !(want.has(card) || inCells)) continue;
    discardToPlayed(card);
    gridData[r][c] = drawCard() || null;
    n++;
  }
  goalHandCards = null;
  if (cells) svGoalCells = [];
  return n;
}

function flowrDeckBegin(op) {
  _flowrDeckOp = op;
  _flowrDeckSel = [];
  _flowrDeckBusy = false;
  gameTimerPaused = true;
  if (typeof enterGridScreenHud === 'function') enterGridScreenHud('DECK EDIT', 'reward');
  document.body.classList.add('flowr-deck');
  // The cards come back - but NOT the winning hand (r408). Its cards are still
  // in gridData (only their DOM left with the dance), so the editor used to let
  // you buff the very cards you had just won with, which then went to the
  // played pile anyway. They leave the board here and their cells are refilled,
  // and svGoalCells is emptied so the keep path has nothing left to remove.
  flowrDeckClearGoalHand();
  try { render(); } catch (e) {}
  flowrPaintQrl();
  // THE DECK EDIT USES THE PLAY BOARD, not the 6x4 pick board, so it re-pins:
  // flowrShowStep pinned the OP PICK's size a moment ago and the panel has to
  // wrap the real board now. It is the one step whose panel legitimately
  // changes size, and it does so behind the falling panel of the step before.
  flowrPinPanelSoon();
  flowrDeckBanner();
  flowrDeckHintMaybePrint();
  // The board's own action column is the editor's: PLAY becomes APPLY for the
  // buff ops (the shop's BUY pattern - save the markup, restore on exit).
  // render()'s button guard skips its disabled writes while flowrDeckActive().
  const play = document.getElementById('btn-play');
  if (play) {
    if (_flowrPlayHTML === null) _flowrPlayHTML = play.innerHTML;
    play.classList.add('reward-buy');
    play.innerHTML = 'A<br>P<br>P<br>L<br>Y';
    play.disabled = true;   // buff ops enable it once a card is picked
  }
  const disc = document.getElementById('btn-discard');
  if (disc) disc.disabled = true;   // lit by flowrDeckSyncUI once something is picked
  _flowrLift = null; _flowrTapCell = null; _flowrTapAt = 0; _flowrActing = false;
  const gridEl = document.getElementById('grid');
  // CAPTURE PHASE, the squares rule: input.js binds its own pointerdown here and
  // a tap means "select into a hand", which this screen does not have.
  gridEl?.addEventListener('pointerdown', flowrDeckTap, true);
}

// The APPLY press: a capture listener on the play button, the Poker Squares
// pattern. The tricks-ui playHand listener on the same button no-ops with
// nothing selected, so it cannot double-fire underneath.
document.getElementById('btn-play')?.addEventListener('click', e => {
  if (!_flowrDeckOp) return;
  e.stopPropagation();
  flowrDeckConfirm();
}, true);

// The DISCARD press (r395). stopImmediatePropagation rather than the APPLY
// listener's stopPropagation, because the other listener on this button IS
// doDiscard - it would run on the play grid's own empty `selected` and be a
// no-op today, but "harmless because the thing underneath happens to do
// nothing" is not a guarantee worth relying on twice.
document.getElementById('btn-discard')?.addEventListener('click', e => {
  if (!_flowrDeckOp) return;
  e.stopImmediatePropagation();
  flowrDeckDiscard();
}, true);

// The banner sits OVER THE CHIPS ROW, never over the board (owner's call - it
// was covering the top cards). It mounts on #stage: in landscape it takes the
// left column's chip band (the .score-subbox row is display:none on every
// grid-screen and #screen-location says DECK EDIT, so the space is free), and
// in portrait the top-bar band. CSS owns the placement; stage px throughout.
function flowrDeckBanner() {
  const host = document.getElementById('stage') || document.body;
  document.getElementById('flowr-banner')?.remove();
  const op = _flowrDeckOp;
  const el = document.createElement('div');
  el.id = 'flowr-banner';
  // r636: the swap gesture moved to a printed notice (flowrDeckHintMaybePrint).
  if (op.buff || op.dual || op.fodder) {
    el.innerHTML = `<b>${op.name}</b><span id="fb-note">Pick up to ${flowrSelMax(op)} touching cards, then APPLY or DISCARD · <i id="fb-count">0/${flowrSelMax(op)}</i></span>`;
  } else {
    el.innerHTML = `<b>${op.name}</b><span id="fb-note">Select a card, then press APPLY · <i id="fb-count">none</i></span>`;
  }
  host.appendChild(el);
}

// r636 (owner): how to swap cards in the editor prints as a notice on the first
// DECK_HINT_FIRST deck edits, then on every DECK_HINT_EVERY-th, until the notice's
// eye button turns it off for good. Store { n: deck edits so far, off }.
const DECK_HINT_KEY = 'lethe.deckEditHint.v1', DECK_HINT_FIRST = 10, DECK_HINT_EVERY = 5;
function flowrDeckHintStore(st) {
  if (st) { try { localStorage.setItem(DECK_HINT_KEY, JSON.stringify(st)); } catch (e) {} return st; }
  try { return JSON.parse(localStorage.getItem(DECK_HINT_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function flowrDeckHintMaybePrint() {
  const st = flowrDeckHintStore();
  if (st.off) return;
  st.n = (st.n || 0) + 1;
  flowrDeckHintStore(st);
  if (st.n > DECK_HINT_FIRST && (st.n - DECK_HINT_FIRST) % DECK_HINT_EVERY) return;
  showMessage('Swap cards: double-tap one, or pick 2 and press SWAP', '#8fd0ff',
    { mute: () => flowrDeckHintStore(Object.assign(flowrDeckHintStore(), { off: true })) });
}

function flowrDeckFindCell(el) {
  const id = el?.dataset?.cardId;
  if (id == null) return null;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    if (cd && String(cd._id) === String(id)) return [r, c, cd];
  }
  return null;
}

// A WILD IS NOT AN ORDINARY CARD HERE (r378), and every op breaks on one:
//  - Suit Spread from a wild gives its neighbours WILD_SUIT, a suit the mode
//    does not have. That is the one thing js/data/cards.js says never to do -
//    inventing a face puts a card into play the deck cannot hold.
//  - Stamp from a wild MINTS WILDS, past whatever wildCardCount() set.
//  - Rank Pull toward a wild is a dud: WILD_RANK is not in ACTIVE_RANKS, so the
//    index lookup fails and nothing moves.
//  - A pip, mult or replay buff ON a wild is worth nothing - calcScore returns
//    on a wild before any per-card bookkeeping (r325).
// One clause closes all four, on both the source and the target side.
function flowrDeckOrdinary(cd) {
  if (typeof isWildCard === 'function' && isWildCard(cd)) return false;
  return !!cd && !!cd.rank && !cd._isSleight && !cd._isStone && !cd.trick && !cd.challengeCard;
}

// THE BUFF SELECTION IS ONE ORTHOGONALLY CONNECTED GROUP (r378), the same rule
// a hand follows - which is what makes the round's leftover swaps and discards
// worth spending on the shape of the board rather than on nothing.
//
// A DESELECT THAT WOULD SPLIT THE GROUP IS REFUSED rather than silently pruning
// the cards it stranded. Removing a card the player did not tap is the worse
// surprise, and with a cap of 3 the only breaking case is the middle of a line,
// where either end works instead.
const FLOWR_BUFF_MAX = 3;
// One beat per card, shared by both apply paths so the two cannot drift. The
// jiggle is 420ms, so this leaves the card still moving as the next one starts -
// a run of results rather than a queue of them.
const FLOWR_REVEAL_MS = 420;
function _flowrAdjacent(a, b) { return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1; }
function _flowrConnected(sel) {
  if (sel.length < 2) return true;
  const seen = new Set([0]); const stack = [0];
  while (stack.length) {
    const i = stack.pop();
    sel.forEach((o, j) => { if (!seen.has(j) && _flowrAdjacent(sel[i], o)) { seen.add(j); stack.push(j); } });
  }
  return seen.size === sel.length;
}

function flowrDeckSyncUI() {
  const op = _flowrDeckOp; if (!op) return;
  const n = _flowrDeckSel.length;
  const cnt = document.getElementById('fb-count');
  if (cnt) cnt.textContent = (op.buff || op.dual || op.fodder) ? `${n}/${flowrSelMax(op)}`
                                     : (n ? `${_flowrDeckSel[0].cd.rank}${_flowrDeckSel[0].cd.suit}` : 'none');
  const btn = document.getElementById('btn-play'); if (btn) btn.disabled = n === 0;
  // DISCARD is lit by the same selection APPLY is. It is OPTIMISTIC (r389's
  // rule): doDiscard still refuses out loud when the stock is gone or a card is
  // Snared, which reads better than a button that is dark for a reason the
  // player cannot see.
  const dsc = document.getElementById('btn-discard'); if (dsc) dsc.disabled = n === 0;
  { const si = document.getElementById('swap-indicator'); if (si) si.classList.toggle('swap-armed', n === 2 && swaps > 0); }
  flowrPaintLift();
  flowrPaintQrl();
}

// QRL (r484): on a buff op, a card that cannot take another buff kind this
// quarter is greyed and says why on hover; a tap refuses with the same words.
function flowrPaintQrl() {
  const op = _flowrDeckOp, kind = op && op.buff ? qrlPayloadKind({ [op.buff.key]: 1 }) : null;
  document.querySelectorAll('#grid .card[data-card-id]').forEach(el => {
    const hit = op && op.buff ? flowrDeckFindCell(el) : null;
    const full = !!(hit && flowrDeckOrdinary(hit[2]) && qrlCardFull(hit[2], kind));
    el.classList.toggle('qrl-full', full);
    if (full) el.title = QRL_TEXT.full() + '\n' + QRL_TEXT.fullWhy();
    else if (el.title && el.classList.contains('qrl-titled')) el.removeAttribute('title');
    el.classList.toggle('qrl-titled', full);
  });
}

// The lifted card is the only thing on screen that says a swap is half-made, so
// it is painted from one place and repainted after every render() that doSwap
// or removeAndFall runs underneath us.
function flowrPaintLift() {
  document.querySelectorAll('#grid .card.flowr-lift').forEach(el => el.classList.remove('flowr-lift'));
  if (!_flowrLift) return;
  document.querySelector(`#grid [data-card-id="${_flowrLift.id}"]`)?.classList.add('flowr-lift');
}

function flowrClearLift() { _flowrLift = null; _flowrTapCell = null; _flowrTapAt = 0; flowrPaintLift(); }

// THE SELECTION IS DROPPED BY A SWAP OR A DISCARD, never carried across one.
// Both end in a render() that rebuilds the cards, so every element reference in
// _flowrDeckSel is stale and every .flowr-sel class is gone - and the board has
// moved under the pick anyway, which is the rule every other screen in the game
// follows when its offers change (r282).
function flowrDropSelection() {
  _flowrDeckSel = [];
  document.querySelectorAll('#grid .card.flowr-sel, #grid .card.flowr-src')
    .forEach(el => el.classList.remove('flowr-sel', 'flowr-src'));
  flowrDeckSyncUI();
}

// _flowrActing is what makes the clock free (above) and what lets doDiscard past
// its `roundEnded` guard - true here, because the goal hand that opened this
// chain set it and only the level-up at the chain's END clears it again.
function flowrDeckAct(fn) {
  _flowrActing = true;
  try { fn(); } finally { _flowrActing = false; }
}

function flowrDeckSwap(r, c) {
  const from = _flowrLift; if (!from) return;
  flowrClearLift();
  flowrDeckAct(() => doSwap(from.r, from.c, r, c));
  // doSwap ends in a render(), so every .flowr-sel is already gone and every
  // element reference in _flowrDeckSel is stale - flowrDropSelection is what
  // makes the STATE agree with the board again.
  flowrDropSelection();
}

// DISCARD. doDiscard reads the PLAY GRID's own `selected`, so the editor's pick
// is handed over as that and taken back afterwards - the board is the same
// board and the cells are the same cells, so there is nothing to translate.
function flowrDeckDiscard() {
  if (_flowrDeckBusy || !_flowrDeckOp || !_flowrDeckSel.length) return;
  if (animating || falling) return;
  const cells = _flowrDeckSel.map(s => [s.r, s.c]);
  const before = discards;
  flowrClearLift();
  const _keep = selected;
  selected = cells;
  flowrDeckAct(() => doDiscard());
  // doDiscard empties `selected` on success and leaves it alone on a refusal,
  // so its own answer is what says whether anything happened.
  const went = selected.length === 0 || discards !== before;
  if (!went) selected = _keep;
  if (went) flowrDropSelection(); else flowrDeckSyncUI();
}

// SWAP with exactly two cards picked swaps them, like the SWAP button on the
// play board. Capture + stopImmediatePropagation: input.js's own listener on
// this button reads the play grid's `selected`, which this screen leaves empty.
document.getElementById('swap-indicator')?.addEventListener('click', e => {
  if (!_flowrDeckOp) return;
  e.stopImmediatePropagation();
  if (_flowrDeckBusy || animating || falling) return;
  if (_flowrDeckSel.length !== 2) {
    if (_flowrDeckSel.length > 0) refuse('Select exactly 2 cards to swap them', { color: 'var(--cream-dim)' });
    return;
  }
  const [a, b] = _flowrDeckSel;
  flowrClearLift();
  flowrDeckAct(() => doSwap(a.r, a.c, b.r, b.c));
  flowrDropSelection();
}, true);

function flowrDeckTap(e) {
  // The whole board is the editor's while this listener exists: every tap stops
  // here, so input.js's select/swap gestures can never fire underneath.
  e.stopPropagation(); e.preventDefault();
  if (_flowrDeckBusy) return;
  // A settling board is not a board to act on - the r278 card-states rule. A
  // discard runs removeAndFall, which takes the `falling` lock and rewrites
  // every card element underneath us.
  if (animating || falling) return;
  const cardEl = e.target.closest('[data-card-id]');
  if (!cardEl) return;
  const hit = flowrDeckFindCell(cardEl);
  if (!hit) return;
  const [r, c, cd] = hit;
  const id = String(cd._id);

  // ── A LIFTED CARD IS WAITING FOR ITS PARTNER, and that outranks everything
  // below: this tap is the second half of a swap, not a selection.
  if (_flowrLift) {
    if (_flowrLift.id === id) { flowrClearLift(); try { sfxCardSelect?.(); } catch (e2) {} return; }
    flowrDeckSwap(r, c);
    return;
  }

  // r885: a wild can be picked, to swap or discard it. APPLY refuses it (flowrDeckConfirm).
  if (!flowrDeckOrdinary(cd) && !(typeof isWildCard === 'function' && isWildCard(cd))) { refuse('Pick an ordinary card'); return; }

  // ── DOUBLE-TAP LIFTS IT. The gesture is input.js's, down to DOUBLE_TAP_MS,
  // because a player who has learnt it on the board must not have to learn a
  // second one here. The first tap of the pair has already toggled the
  // selection, so arming UNDOES that toggle - a double-tap means "swap this",
  // not "swap this and also change what I had picked".
  const _now = Date.now();
  const _dbl = _flowrTapCell === id && (_now - _flowrTapAt) < DOUBLE_TAP_MS;
  _flowrTapCell = id; _flowrTapAt = _now;
  if (_dbl) {
    // UNDOING THE TOGGLE MUST NOT SPLIT THE GROUP - r378's rule applies to a
    // card leaving the selection however it leaves. A card whose removal would
    // strand the others simply stays picked; the swap that follows drops the
    // whole selection anyway, so the only case this protects is the player
    // lifting a card and then changing their mind.
    const back = _flowrDeckSel.findIndex(x => x.id === id);
    if (back >= 0) {
      const rest = _flowrDeckSel.filter((_, k) => k !== back);
      if (_flowrConnected(rest)) {
        _flowrDeckSel = rest;
        cardEl.classList.remove('flowr-sel', 'flowr-src');
      }
    }
    _flowrLift = { id, r, c };
    flowrDeckSyncUI();
    try { sfxCardSelect?.(); } catch (e2) {}
    return;
  }

  const op = _flowrDeckOp;
  const i = _flowrDeckSel.findIndex(x => x.id === id);

  // ── ADJACENCY OPS: ONE source card, and a tap MOVES it. It no longer fires.
  if (op.adj) {
    if (i >= 0) { _flowrDeckSel = []; cardEl.classList.remove('flowr-src'); }
    else {
      document.querySelectorAll('#grid .card.flowr-src').forEach(el => el.classList.remove('flowr-src'));
      _flowrDeckSel = [{ id, r, c, cd, el: cardEl }];
      cardEl.classList.add('flowr-src');
    }
    flowrDeckSyncUI();
    try { sfxCardSelect?.(); } catch (e2) {}
    return;
  }

  // ── BUFF OPS: a connected group, capped at FLOWR_BUFF_MAX.
  if (i >= 0) {
    const rest = _flowrDeckSel.filter((_, k) => k !== i);
    if (!_flowrConnected(rest)) { refuse('That would split the group'); return; }
    _flowrDeckSel = rest; cardEl.classList.remove('flowr-sel');
  } else {
    if (_flowrDeckSel.length >= flowrSelMax(op)) { refuse(`Up to ${flowrSelMax(op)} cards`); return; }
    if (op.buff && qrlCardFull(cd, qrlPayloadKind({ [op.buff.key]: 1 }))) { refuse(QRL_TEXT.full() + '. ' + QRL_TEXT.fullWhy()); return; }
    const cand = { id, r, c, cd, el: cardEl };
    if (_flowrDeckSel.length && !_flowrDeckSel.some(o => _flowrAdjacent(o, cand))) {
      refuse('Pick a card touching the ones you have'); return;
    }
    _flowrDeckSel.push(cand); cardEl.classList.add('flowr-sel');
  }
  flowrDeckSyncUI();
  try { sfxCardSelect?.(); } catch (e2) {}
}

// APPLY. One entry point for both kinds, so the button cannot end up wired to
// one of them (the whole reason the adjacency ops fired on a tap).
function flowrDeckConfirm() {
  if (_flowrDeckBusy || !_flowrDeckOp || !_flowrDeckSel.length) return;
  flowrClearLift();   // a half-made swap is not part of the op
  // r885: wilds take a buff only with Stand-In, and never a suit or rank op.
  if (_flowrDeckSel.some(s => typeof isWildCard === 'function' && isWildCard(s.cd))
      && !((_flowrDeckOp.buff || _flowrDeckOp.fodder) && hasKnack('stand_in'))) {
    refuse('Wilds cannot be buffed in this way'); return;
  }
  if (_flowrDeckOp.adj) { const s0 = _flowrDeckSel[0]; flowrAdjApply(s0.r, s0.c, s0.cd); }
  else if (_flowrDeckOp.dual) flowrDualConfirm();
  else if (_flowrDeckOp.fodder) flowrFodderConfirm();
  else flowrBuffConfirm();
}
// r567: every picked card becomes Fodder (no roll: the op is the decision).
function flowrFodderConfirm() {
  if (_flowrDeckBusy || !_flowrDeckSel.length) return;
  _flowrDeckBusy = true;
  const op = _flowrDeckOp, sel = _flowrDeckSel.slice();
  const _pb = document.getElementById('btn-play'); if (_pb) _pb.disabled = true;
  sel.forEach((s, i) => setTimeout(() => { flowrRevealCard(s.el, true); permFodder[cardId(s.cd)] = 1; }, FLOWR_REVEAL_MS * (i + 1)));
  setTimeout(() => {
    try { render(); } catch (e) {}
    noteMessage(`${op.icon} Fodder on ${sel.length} card${sel.length === 1 ? '' : 's'}`, '#ff6a52');
    flowrDeckEnd();
  }, FLOWR_REVEAL_MS * (sel.length + 1) + 420);
}

// r392 SECOND SUIT / SECOND RANK. Each selected card rolls; a hit takes the
// suit (or rank) of ANOTHER card in the group, chosen at random - which can be
// its own suit again, making a double suit (two hearts), or its own rank (7/7).
function flowrDualConfirm() {
  if (_flowrDeckBusy || !_flowrDeckSel.length) return;
  const op = _flowrDeckOp;
  if (_flowrDeckSel.length < 2) { refuse('Pick at least 2 touching cards'); return; }
  _flowrDeckBusy = true;
  const _pb = document.getElementById('btn-play'); if (_pb) _pb.disabled = true;
  const sel = _flowrDeckSel.slice();
  const _won = cardBuffLandRoll(sel.length);   // r885: one always lands
  let hits = 0;
  sel.forEach((s, i) => {
    const won = _won.has(i);
    let donor = null;
    if (won) { const others = sel.filter(o => o !== s); donor = others[Math.floor(Math.random() * others.length)]; }
    setTimeout(() => {
      flowrRevealCard(s.el, won);
      if (!won || !donor) return;
      hits++;
      if (op.dual === 'suit') s.cd.suit2 = donor.cd.suit; else s.cd.rank2 = donor.cd.rank;
      if (typeof clearHandCompCache === 'function') clearHandCompCache();
    }, FLOWR_REVEAL_MS * (i + 1));
  });
  setTimeout(() => {
    try { render(); } catch (e) {}
    noteMessage(`${op.icon} ${op.name} on ${hits} card${hits === 1 ? '' : 's'}`, '#e8b0ff');
    flowrDeckEnd();
  }, FLOWR_REVEAL_MS * (sel.length + 1) + 420);
}

// ── THE REVEAL (r378) ───────────────────────────────────────────────────────
// One card's result. Every candidate jiggles as its number lands, so a miss is
// something the player WATCHES rather than something they infer from a card
// that did not change. The classes carry the colour; .flowr-jig carries the
// movement and is removed after it so a second reveal on the same card - a
// board that a later step edits again - restarts it.
function flowrRevealCard(el, won) {
  if (!el) return;
  el.classList.remove('flowr-sel', 'flowr-src', 'flowr-jig');
  void el.offsetWidth;
  el.classList.add(won ? 'flowr-won' : 'flowr-miss', 'flowr-jig');
  setTimeout(() => el.classList.remove('flowr-jig'), 420);
  try { (won ? sfxRewardGood : sfxRewardBad)?.(); } catch (e) {}
}

// Weighted-low roll over [1..max]: the owner's .43/.36/.21 at max 3, the same
// descending-linear shape at other maxes. Luck multiplies the weight of every
// count above 1, so a lucky run leans higher without a new formula.
function flowrQtyRoll(max) {
  const ls = (typeof luckScale === 'function') ? luckScale() : 1;
  const base3 = [0.43, 0.36, 0.21];
  const w = [];
  for (let k = 1; k <= max; k++) {
    let wk = (max === 3) ? base3[k - 1] : (max - k + 1);
    if (k > 1) wk *= ls;
    w.push(wk);
  }
  const total = w.reduce((s, x) => s + x, 0);
  let rng = Math.random() * total;
  for (let k = 0; k < w.length; k++) { rng -= w[k]; if (rng <= 0) return k + 1; }
  return max;
}

// THE TWO MULTIPLIERS ARE WORTH MORE IN AN EVENT (r576, owner). Every card
// editor surface buffs x pips and x mult at x1.5; when an EVENT hands one out it
// is x2 pips or x3 mult. Every event that rolls a buff goes through these two,
// so the event value is written once.
const EVENT_X_BUFF = { xpips: 2, xmult: 3 };
function buffValueFor(op, event) {
  if (event && op && EVENT_X_BUFF[op.id] != null) return EVENT_X_BUFF[op.id];
  return flowrValRoll(op.buff.range);
}
// n DIFFERENT buff rows, weighted by FLOWR_OP_WEIGHTS, each with its value.
// opts.event lets the event-only rows in (Replay) and buffs at event strength;
// opts.only / opts.skip filter the rows by id. -> [{ op, v, label, e }]
function rollBuffs(n, opts) {
  const o = opts || {};
  let rows = FLOWR_DECK_OPS.filter(x => x.buff);
  if (o.only) rows = rows.filter(x => o.only.includes(x.id));
  if (o.skip) rows = rows.filter(x => !o.skip.includes(x.id));
  return flowrDrawOps(n, rows, { event: !!o.event }).map(op => {
    let v = buffValueFor(op, !!o.event);
    if (o.mult && !op.buff.x) v = Math.round(v * o.mult);
    else if (o.mult && op.buff.x) v = Math.round((1 + (v - 1) * o.mult) * 100) / 100;
    return { op, v, label: flowrBuffLabel(op.buff, v), e: { [op.buff.key]: v } };
  });
}

// Weighted-low roll over an inclusive numeric range with a step.
function flowrValRoll(range) {
  const [lo, hi, step] = range;
  const vals = [];
  for (let v = lo; v <= hi + 1e-9; v += step) vals.push(Math.round(v * 100) / 100);
  const w = vals.map((_, i) => vals.length - i);        // descending linear
  const total = w.reduce((s, x) => s + x, 0);
  let rng = Math.random() * total;
  for (let i = 0; i < vals.length; i++) { rng -= w[i]; if (rng <= 0) return vals[i]; }
  return vals[vals.length - 1];
}

// ── Adjacency ops: APPLY rolls, then every NEIGHBOUR reveals ─────────────────
// EVERY eligible neighbour is revealed, not just the ones the roll took. A card
// the roll passed over used to do nothing at all and look no different from a
// card that was never a candidate, so "1-3 adjacent cards" was a promise the
// screen never showed the player being kept.
function flowrAdjApply(r, c, sel) {
  const op = _flowrDeckOp;
  const neigh = (typeof getNeighborsOrtho === 'function' ? getNeighborsOrtho(r, c) : [])
    .filter(([nr, nc]) => flowrDeckOrdinary(gridData[nr]?.[nc])
      && !(typeof isCellBlocked === 'function' && isCellBlocked(nr, nc)));
  if (!neigh.length) { refuse('No ordinary card next to that one'); return; }
  _flowrDeckBusy = true;
  const _pb = document.getElementById('btn-play'); if (_pb) _pb.disabled = true;
  const count = Math.min(neigh.length, flowrQtyRoll(op.max));
  const order = shuffle(neigh.slice());
  const won = new Set(order.slice(0, count).map(([nr, nc]) => nr + ',' + nc));
  const gridEl = document.getElementById('grid');
  const elOf = (rr, cc) => {
    const cd = gridData[rr]?.[cc];
    return cd ? gridEl?.querySelector(`[data-card-id="${cd._id}"]`) : null;
  };
  // The reveal walks the neighbours in BOARD order, not in roll order - the
  // roll's own order would leak which ones won before their card moved.
  neigh.forEach(([tr, tc], i) => {
    setTimeout(() => {
      const hitIt = won.has(tr + ',' + tc);
      flowrRevealCard(elOf(tr, tc), hitIt);
      if (!hitIt) return;
      const t = gridData[tr]?.[tc];
      if (!t) return;
      if (op.id === 'suit') { t.suit = sel.suit; }
      else if (op.id === 'rank') {
        const ord = (typeof ACTIVE_RANKS !== 'undefined' && ACTIVE_RANKS) ? ACTIVE_RANKS : RANKS;
        const si = ord.indexOf(sel.rank), ti = ord.indexOf(t.rank);
        if (si >= 0 && ti >= 0 && si !== ti) t.rank = ord[ti + (si > ti ? 1 : -1)];
      }
      else if (op.id === 'copy') { t.rank = sel.rank; t.suit = sel.suit; }
      else if (op.id === 'del') {
        if (typeof cardAnimExit === 'function') cardAnimExit('cut', [elOf(tr, tc)]);   // r445: the chosen cut look
        if (typeof expectedDeckTotal !== 'undefined') expectedDeckTotal--;
        gridData[tr][tc] = (typeof drawCard === 'function' ? drawCard() : null) || null;
      }
    }, FLOWR_REVEAL_MS * (i + 1));
  });
  setTimeout(() => {
    try { render(); } catch (e) {}
    if (typeof updateDeckHud === 'function') updateDeckHud();
    noteMessage(`${op.icon} ${op.name}: ${count} card${count === 1 ? '' : 's'}`, '#4aa3e0');
    flowrDeckEnd();
  }, FLOWR_REVEAL_MS * (neigh.length + 1) + 420);
}

// ── Buff ops: selection then APPLY, with a one-by-one reveal ─────────────────
function flowrBuffConfirm() {
  if (_flowrDeckBusy || !_flowrDeckSel.length) return;
  _flowrDeckBusy = true;
  const op = _flowrDeckOp, b = op.buff;
  const _won = cardBuffLandRoll(_flowrDeckSel.length);   // r885: each card rolls; one always lands
  const winners = new Set(_flowrDeckSel.filter((_, i) => _won.has(i)).map(s => s.id));
  const q = winners.size;
  const v = flowrValRoll(b.range);
  const label = flowrBuffLabel(b, v);   // shared with the card packs - one wording
  const _pb = document.getElementById('btn-play'); if (_pb) _pb.disabled = true;
  _flowrDeckSel.forEach((s, i) => {
    setTimeout(() => {
      const won = winners.has(s.id);
      flowrRevealCard(s.el, won);
      if (won) enhanceCardKey(cardId(s.cd), { [b.key]: v });
    }, FLOWR_REVEAL_MS * (i + 1));
  });
  setTimeout(() => {
    try { render(); } catch (e) {}
    noteMessage(`${op.icon} ${label} on ${q} card${q === 1 ? '' : 's'}`, '#5ad4c0');
    flowrDeckEnd();
  }, FLOWR_REVEAL_MS * (_flowrDeckSel.length + 1) + 420);
}

function flowrDeckEnd() {
  document.getElementById('grid')?.removeEventListener('pointerdown', flowrDeckTap, true);
  document.querySelectorAll('#grid .card.qrl-full, #grid .card.qrl-titled').forEach(el => { el.classList.remove('qrl-full', 'qrl-titled'); el.removeAttribute('title'); });
  document.getElementById('flowr-banner')?.remove();
  document.body.classList.remove('flowr-deck');
  // Hand the play button back (the exitShopGridButtons shape); render() paints
  // the real disabled state on the next repaint.
  const play = document.getElementById('btn-play');
  if (play && _flowrPlayHTML !== null) {
    play.classList.remove('reward-buy');
    play.innerHTML = _flowrPlayHTML;
    play.disabled = true;
  }
  document.querySelectorAll('.flowr-sel, .flowr-src, .flowr-lift, .flowr-hit, .flowr-won, .flowr-miss, .flowr-jig')
    .forEach(el => el.classList.remove('flowr-sel', 'flowr-src', 'flowr-lift', 'flowr-hit', 'flowr-won', 'flowr-miss', 'flowr-jig'));
  _flowrLift = null; _flowrTapCell = null; _flowrTapAt = 0; _flowrActing = false;
  if (typeof exitGridScreenHud === 'function') exitGridScreenHud();
  _flowrDeckOp = null; _flowrDeckSel = []; _flowrDeckBusy = false;
  // r380: THE REVEAL GETS A BEAT, then the board explodes out. It used to cut
  // straight to the next screen the moment the last card turned - the owner's
  // "too jumpy". The cards removed here are rebuilt by whatever comes next: a
  // takeover empties #grid anyway, and the chain's level-up deals the board in.
  // r393: a reward-grid dual tile runs this editor on the round's own board and
  // hands back to the round instead of the Flow chain.
  if (flowrDeckDone) { const cb = flowrDeckDone; flowrDeckDone = null; try { render(); } catch (e) {} setTimeout(cb, 700); return; }
  if (typeof rewardTransitionOut === 'function') rewardTransitionOut(() => flowrAfterStep(), { breathe: 800, taken: true });
  else flowrAfterStep();
}
let flowrPendingDual = null, flowrDeckDone = null;
// Called at the top of startRoundTimer: true = the editor took over first.
function flowrMaybeRunPendingDual() {
  if (!flowrPendingDual || (typeof bossActive !== 'undefined' && bossActive)) return false;
  if (!gridData.some(row => row && row.some(c => c && !c._isSleight))) return false;
  const op = flowrPendingDual; flowrPendingDual = null;
  flowrDeckDone = () => { gameTimerPaused = false; startRoundTimer(); };
  flowrDeckBegin(op);
  return true;
}

// ══════════════════════════════════════════════
// CARD PACK (r371) - three cards that JOIN the deck
// ══════════════════════════════════════════════
// Owner: "an option for a level up that offers you a pick three between three
// groups of cards. the choices should each contain 3 cards, adjacent in rank,
// matching in suit, and each group has a different buff on it already. in the
// late game i was running out of cards."
//
// So each offer is a RUN OF THREE IN ONE SUIT, already carrying one buff, and
// taking it puts those three cards into the draw pile for good. It is the only
// reward in the game that makes the deck BIGGER, which is the point: every
// other card reward edits or removes what you already hold, and a long Flow run
// thins itself out through Cut, Monopoly and the card states until there is not
// enough deck left to fill a grown board.
//
// THE THREE CARDS ARE A RUN IN A SUIT, so a pack is not just deck size - it is
// a Straight Flush of 3 posted straight into the deck, and the flush OVERLAY
// (r199) pays it inside any hand those cards land in.
//
// THE BUFF TABLE IS THE DECK EDITOR'S (FLOWR_DECK_OPS). One table, two
// consumers - r151's rule, after a quoted cost and a charged cost drifted
// apart. A retune there moves both, and a new buff op is offered by both with
// no second edit.

const FLOWR_PACK_SIZE   = 3;   // cards per pack - also the run length
const FLOWR_PACK_OFFERS = 3;

// +5 pips / x1.5 mult / +2s - the one place a buff op's VALUE is put into
// words, read by the pack tiles AND by the deck editor's own reveal.
function flowrBuffLabel(b, v) {
  if (!b) return '';
  if (b.x) return `×${v} ${String(b.word).replace('× ', '')}`;
  return `+${v}${b.word === 's' ? 's rewind' : ' ' + b.word}`;
}
// What a buffed card does, as a verb phrase: "score +3 mult", or for time "rewind the clock 3s when scored".
function flowrBuffDoes(b, v, plural) {
  if (b && b.word === 's') return `${plural ? 'rewind' : 'rewinds'} the clock ${v}s when scored`;
  return `${plural ? 'score' : 'scores'} ${flowrBuffLabel(b, v)}`;
}

// The ranks and suits a pack may be built from are the ones THE RUN'S DECK
// ACTUALLY HOLDS, never ACTIVE_RANKS x ACTIVE_SUITS. That is r211's Card Market
// rule: inventing a face is the one way to put a card into play that the mode
// does not have - Spectrum has no courts, the Spectrum tuner can switch a value
// off, and the r318 weighted deck ships nine ranks of thirteen, where an
// off-ladder rank is a card that can never be part of a run (rankRunVals
// returns [] for it).
// A WILD IS NOT A FACE. everyDeckCard() returns wilds - they are ordinary deck
// cards carrying WILD_RANK / WILD_SUIT - and WILD_SUIT is "a non-suit,
// deliberately" (js/data/cards.js), absent from ACTIVE_SUITS. Left in, the
// builder offered a pack of A✳ 2✳ 3✳: three ORDINARY cards wearing the wild's
// suit, which is in no flush and is a suit the mode does not have. Measured on
// a real Flow board before the fix.
//
// isWildCard() is tested EXPLICITLY and the suits are then intersected with
// ACTIVE_SUITS, which is the rule that file states in as many words: r164
// relied on the wild's absence from ACTIVE_SUITS alone and r165 had to undo it,
// so both flush sites test the predicate as well. Same here.
function flowrPackFaces() {
  const ranks = new Set(), suits = new Set();
  const legal = new Set((typeof ACTIVE_SUITS !== 'undefined' && ACTIVE_SUITS) ? ACTIVE_SUITS : SUITS);
  try {
    (typeof everyDeckCard === 'function' ? everyDeckCard() : []).forEach(cd => {
      if (!cd || !cd.rank) return;
      if (typeof isWildCard === 'function' && isWildCard(cd)) return;
      ranks.add(cd.rank);
      const s = (typeof cardColorSuit === 'function') ? cardColorSuit(cd) : cd.suit;
      if (s && legal.has(s)) suits.add(s);
    });
  } catch (e) {}
  return { ranks, suits };
}

// Every window of FLOWR_PACK_SIZE CONSECUTIVE entries of the live rank ladder
// whose every rank is in the deck. Returns the windows themselves, so the
// viability test and the builder cannot disagree about what is available.
function flowrPackRanks() {
  const order = (typeof ACTIVE_RANKS !== 'undefined' && ACTIVE_RANKS && ACTIVE_RANKS.length)
    ? ACTIVE_RANKS : (typeof RANKS !== 'undefined' ? RANKS : []);
  const have = flowrPackFaces().ranks;
  const out = [];
  for (let i = 0; i + FLOWR_PACK_SIZE <= order.length; i++) {
    const win = order.slice(i, i + FLOWR_PACK_SIZE);
    if (win.every(r => have.has(r))) out.push(win);
  }
  return out;
}

function flowrBuildPacks() {
  const windows = flowrPackRanks();
  if (!windows.length) return [];
  const faces = flowrPackFaces();
  const suitPool = shuffle([...faces.suits]);
  const buffPool = shuffle(FLOWR_DECK_OPS.filter(o => o.buff && !EVENT_ONLY_OPS.has(o.id)).slice());   // r576: Replay is event-only
  const winPool  = shuffle(windows.slice());
  const out = [];
  for (let i = 0; i < FLOWR_PACK_OFFERS && buffPool.length; i++) {
    // Each pool WRAPS rather than running short, so three offers are built even
    // on a deck down to one suit or one legal run (the Forge's rule, r294).
    const suit = suitPool.length ? suitPool[i % suitPool.length] : (ACTIVE_SUITS || SUITS)[0];
    const win  = winPool[i % winPool.length];
    const op   = buffPool[i];                 // DIFFERENT buff per group, by spec
    const v    = flowrValRoll(op.buff.range);
    out.push({ suit, ranks: win.slice(), op, value: v, label: flowrBuffLabel(op.buff, v) });
  }
  // r709: the last offer may be a pack of a new suit (js/suit-packs.js).
  if (out.length && typeof suitPackRoll === 'function' && !(typeof lettersOn === 'function' && lettersOn()) && Math.random() < SUIT_PACK_CHANCE) out[out.length - 1] = suitPackRoll();
  return out;
}

// The mini playing cards the tile is made of - the .ev-cardchip vocabulary the
// events already use for "your real cards", so a screen about the deck is made
// of cards rather than of an icon standing in for them.
function flowrPackArtHTML(pack) {
  return `<div class="flowr-pack-art">`
    + pack.ranks.map(r =>
        `<span class="ev-cardchip flowr-pack-card${['♥', '♦'].includes(pack.suit) ? ' red' : ''}">`
        + `${r}${pack.suit}</span>`).join('')
    + `</div>`;
}

let _flowrPacks = null;

function flowrShowCardsPick() {
  const packs = flowrBuildPacks();
  if (!packs.length) { flowrAfterStep(); return; }
  _flowrPacks = packs;
  if (typeof pickRerollsNewScreen === 'function') pickRerollsNewScreen();
  const rerollAct = () => pickRerollAction(() => {
    const fresh = flowrBuildPacks();
    if (fresh.length) { _flowrPacks = fresh; gridPickRefresh(tiles(), null); }
  });
  flowrStepActions = () => [rerollAct(), ...flowrCommonActions()];
  const tiles = () => _flowrPacks.map((p, i) => ({
    entity: 'cardpack', id: 'pack' + i, artKind: 'pack', artHTML: flowrPackArtHTML(p),
    icon: p.suit, emoji: p.suit, rarity: p.special ? 'epic' : flowrOpRarity(p.op), tag: p.special ? 'NEW SUIT' : 'CARDS',   // r590: the buff it carries
    label: p.special ? p.label : `${p.ranks[0]}-${p.ranks[p.ranks.length - 1]} ${p.suit}`,
    desc: p.special ? suitPackDesc(p) : `${p.ranks.length} cards join your deck: ${p.ranks.map(r => r + p.suit).join(', ')}. `
        + `Each one ${flowrBuffDoes(p.op.buff, p.value)}.`,
  }));
  openGridPick({
    title: FLOWR_KINDS.cards.label(), tone: 'reward',
    offers: tiles(),
    actions: flowrStepActions(),
    onChoose: (i) => { flowrGrantPack(_flowrPacks[i]); _flowrPacks = null; flowrAfterStep(); },
    grant: (i) => { const p = _flowrPacks && _flowrPacks[i]; if (!p) return false; flowrGrantPack(p); return true; },
    onSkip: () => { _flowrPacks = null; rainCheckPay(); flowrAfterStep(); },
  });
  try { sfxShopOpen?.(); } catch (e) {}
}

function flowrGrantPack(pack) {
  if (!pack) return;
  let made = 0;
  pack.ranks.forEach(rank => {
    // copyCardToDeck stamps a fresh _id, pushes to the draw pile, reshuffles and
    // bumps expectedDeckTotal - so the deck audit balances with no bookkeeping
    // here. The buff is keyed off THAT card's id (r192), never off its face: the
    // deck can legitimately hold another 7 of spades and this must not buff it.
    const card = (typeof copyCardToDeck === 'function') ? copyCardToDeck({ rank, suit: pack.suit }) : null;
    if (!card) return;
    if (pack.op) try { enhanceCardKey(cardId(card), { [pack.op.buff.key]: pack.value }); } catch (e) {}
    made++;
  });
  if (typeof updateDeckHud === 'function') updateDeckHud();
  noteMessage(`🃏 ${made} card${made === 1 ? '' : 's'} joined the deck · ${pack.label}`, '#7fd45a');
  try { sfxCoin?.(); } catch (e) {}
}

// ══════════════════════════════════════════════
// DEV PANEL (dev -> Rewards) - the chain's knobs
// ══════════════════════════════════════════════
// THE CHIP PICKER IS BUILT FROM FLOWR_CHIPS, so a new look is one row in that
// table and nothing here. Built once and then only written - a rebuild would
// reset the select while it is open (the r282 NS-editor rule).
// r394: it lives in the AESTHETICS group now (owner: "for this type of stuff it
// can all go in aesthetics"), so it is its own function rather than a block
// inside the chain's sync - one picker, whichever group opens it.
function flowrSyncChipPicker() {
  const chip = document.getElementById('dev-flowr-chip');
  if (!chip) return;
  if (!chip.options.length) chip.innerHTML = FLOWR_CHIPS
    .map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  if (document.activeElement !== chip) chip.value = flowrChipStyle;
  const note = document.getElementById('dev-flowr-chip-note');
  if (note) note.textContent = (FLOWR_CHIPS.find(c => c.id === flowrChipStyle) || {}).note || '';
}

function flowrDevSync() {
  const cfg = flowrCfg();
  flowrSyncChipPicker();
  const on = document.getElementById('dev-flowr-on'); if (on) on.checked = cfg.on;
  const sp = document.getElementById('dev-flowe-split'); if (sp) sp.checked = !!flowEcon.split;
  const ov = document.getElementById('dev-flowe-over'); if (ov) ov.value = flowOverSteps().map(p => p.join(':')).join(', ');
  const ms = document.getElementById('dev-flowe-step'); if (ms) ms.value = flowEcon.multiStep;
  const o1 = document.getElementById('dev-flowe-one'); if (o1) o1.checked = flowOneReward();
  const bl = document.getElementById('dev-flow-bosslv'); if (bl && document.activeElement !== bl && typeof FLOW_BOSS_GOAL_LEVELS !== 'undefined') bl.value = FLOW_BOSS_GOAL_LEVELS.join(', ');
  cfg.counts.forEach((v, i) => {
    const el = document.getElementById('dev-flowr-c' + i);
    if (el && document.activeElement !== el) el.value = v;
  });
  // The counts are WEIGHTS and are normalised, so the panel prints what they
  // actually come out as - the shipped row sums to 85 and would otherwise read
  // as five percentages that do not add up.
  const cOut = document.getElementById('dev-flowr-counts-out');
  if (cOut) {
    const t = cfg.counts.reduce((s2, x) => s2 + Math.max(0, x || 0), 0) || 1;
    cOut.textContent = '= ' + cfg.counts.map(v => (Math.max(0, v || 0) / t * 100).toFixed(1) + '%').join(' / ');
  }
  // Both rows are built from the KIND TABLE, so a new kind gets its knobs for
  // free. Built ONCE and then only written - a full rebuild would tear the field
  // being typed in out from under the caret (the r282 NS-editor rule).
  const mk = (host, field, placeholder) => {
    if (!host) return;
    if (!host.children.length) {
      host.innerHTML = FLOWR_KIND_IDS.map(k =>
        `<label>${flowrKindShort(k)} <input id="dev-flowr-${field}-${k}" type="number" min="0" max="100"`
        + ` step="0.5" style="width:46px;" placeholder="${placeholder}"`
        + ` onchange="flowrDevSet('${field}', this.value, '${k}')"><span class="dev-flowr-pct"></span></label>`).join('');
    }
  };
  mk(document.getElementById('dev-flowr-odds'),  'odds',  '');
  mk(document.getElementById('dev-flowr-early'), 'early', '-');
  // r548: the Tricks share and the shop gates.
  [['trick', 'first'], ['trick', 'base'], ['trick', 'step'], ['trick', 'floor'], ['trick', 'flat'],
   ['shop', 'min'], ['shop', 'rich'], ['shop', 'richBonus']].forEach(([f, k]) => {
    const el = document.getElementById(`dev-flowr-${f}-${k}`);
    if (el && document.activeElement !== el) el.value = cfg[f][k];
  });

  const live = flowrOddsNow();
  const sim  = flowrSimShare(20000);      // what the damping actually delivers
  FLOWR_KIND_IDS.forEach(k => {
    const eo = document.getElementById('dev-flowr-odds-' + k);
    // Tricks' weight is the live share (r548), not a table entry: read-only.
    if (k === 'tricks') { if (eo) { eo.value = live.tricks.toFixed(0); eo.disabled = true; eo.title = 'Set by the tray, see the Tricks share row'; } }
    else if (eo && document.activeElement !== eo) eo.value = cfg.odds[k];
    const pc = eo && eo.parentElement.querySelector('.dev-flowr-pct');
    // The MEASURED share, not the weight normalised - see flowrSimShare.
    if (pc) pc.textContent = ' \u2192' + (sim[k] || 0).toFixed(1) + '%';
    const ee = document.getElementById('dev-flowr-early-' + k);
    // BLANK means "no override", which is not the same as 0 ("never") - so an
    // absent key writes an empty field rather than a zero the owner never set.
    if (k === 'tricks') { if (ee) { ee.value = ''; ee.disabled = true; } }
    else if (ee && document.activeElement !== ee) ee.value = (cfg.early[k] == null) ? '' : cfg.early[k];
  });

  const ph = document.getElementById('dev-flowr-phase');
  if (ph) ph.textContent = `${flowrEarly() ? 'EARLY table (level <= ' + FLOWR_EARLY_LEVELS + ')' : 'standard table'}`
    + ` \u00b7 level ${typeof level !== 'undefined' ? level : '?'} \u00b7 ${flowrExtraEarned} extra earned`
    + ` \u00b7 Tricks in tray counted: ${flowrTrickCount()} \u00b7 first Tricks: ${flowrFirstTrick}`
    + (rewardAdaptiveOn() ? '' : ' \u00b7 ADAPTIVE ODDS OFF (Settings -> Run)')
    + ` \u00b7 live: ` + FLOWR_KIND_IDS.filter(k => (live[k] || 0) > 0).map(k => flowrKindShort(k) + ' ' + (+live[k].toFixed(1))).join(', ');
}
function flowrDevSet(field, value, i) {
  const cfg = flowrCfg();
  if (field === 'on')    cfg.on = !!value;
  if (field === 'count') cfg.counts[i] = Math.max(0, Math.min(999, parseFloat(value) || 0));
  if (field === 'odds')  cfg.odds[i]   = Math.max(0, Math.min(100, parseFloat(value) || 0));   // i is the kind id
  if (field === 'trick') cfg.trick[i]  = Math.max(0, Math.min(100, parseFloat(value) || 0));   // i is first/base/step/floor
  if (field === 'shop')  cfg.shop[i]   = Math.max(0, Math.min(9999, parseFloat(value) || 0));  // i is min/rich/richBonus
  if (field === 'early') {
    const raw = String(value).trim();
    if (raw === '') delete cfg.early[i];                                                       // blank = no override
    else cfg.early[i] = Math.max(0, Math.min(100, parseFloat(raw) || 0));
  }
  flowrSaveCfg(cfg);
  flowrDevSync();
}
function flowrDevReset() { try { localStorage.removeItem(FLOWR_KEY); } catch (e) {} flowrDevSync(); }
