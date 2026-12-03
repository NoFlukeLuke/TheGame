// ══════════════════════════════════════════════
// LUCK (r196)
// ══════════════════════════════════════════════
// One stat that makes good things happen more often. Two effects, and nothing
// else in the game may roll a chance or draw a rarity without coming through
// here - see the chokepoint note below, which is the whole reason this file is
// a file and not four lines in balance.js.
//
// ── 1. Chance effects ────────────────────────────────────────────────────────
//   effective = printed x (1 + luck/100)
// Luck 10 is a nudge, luck 100 doubles every chance, and the result is ALLOWED
// PAST 100%: at 125% you get the effect once for certain and then a 25% roll for
// a second. That is why luckRoll returns a COUNT rather than a boolean, and it
// is the owner's spec - "a 125% to get +10 mult would mean you definitely get
// +10 mult, then a 25% you get an additional 10 mult."
//
// The formula is deliberately LINEAR. An odds-multiplier (p/(1-p) scaled) has
// nicer diminishing returns but asymptotes at 100% and can never reach the
// overflow above, so it was ruled out. The diminishing returns live in the
// PRICE instead - each point of Luck costs more than the last (shopLimitPrice
// scales on purchases) - which is a much easier thing to retune later than a
// formula every description depends on.
//
// ── 2. Rarity ────────────────────────────────────────────────────────────────
// luckTierWeights() shifts ENTITY_TIER_W up the ladder. See it for the shape.
//
// ── LUCK NEVER TOUCHES A ROLL AGAINST YOU ────────────────────────────────────
// Owner's call, and it is a rule rather than a default: Luck only makes good
// things happen MORE, never bad things happen LESS. The rolls in the game
// that go against the player are deliberately NOT wired to this file:
//
//   1. The Blight muting a card's Tricks       (js/scoring.js, 20%)
//   2. The Hand of Famine swapping a draw low  (js/boss.js, 70%)
//   3. Dark Mystery resolving badly            (js/reward-grid.js, 70%)
//   (r866: the Gamble's doors and stake, once 4 and 5, are gone. Stock Options,
//   js/events-monte.js, has no such roll: which card holds nothing is the
//   player's pick. Its two entities are ordinary Luck-tilted offer draws.)
//
// If you are adding luck to a new roll, ask which way it points first. A roll
// that decides WHICH bad thing happens rather than WHETHER one does (the
// Auditor choosing between a swap and a discard, Suspension choosing an entity)
// is not a luck roll at all - there is nothing there to improve.

// Modifiers stack on top of the limit, and unlike the limit they may go
// NEGATIVE - which is what makes a cursed-luck penalty tile possible later.
let luckModifiers = 0;

// The number every formula below reads. Floored at -100 so a chance can never
// come out negative and a rarity weight can never invert the ladder.
function luckTotal() {
  const base = (typeof limits !== 'undefined' && limits.luck) ? limits.luck.current : 0;
  // r409: a pick inside a Flow boss chain draws as if with FLOWR_BOSS_LUCK more.
  let boss = 0;
  try { if (flowrBossLuckOn) boss = FLOWR_BOSS_LUCK; } catch (e) {}
  return Math.max(-100, base + luckModifiers + boss);
}
// Luck as a plain multiplier on a chance: 1.0 at luck 0, 2.0 at luck 100.
function luckScale() { return 1 + luckTotal() / 100; }

// The effective chance of a GOOD effect. May exceed 1 - that is the overflow,
// not a bug. Callers that cannot repeat should print Math.min(1, ...) instead.
function luckChance(p) { return Math.max(0, p * luckScale()); }

// HOW MANY TIMES a good effect fires. floor() of the effective chance is
// guaranteed, and the fractional remainder is one more roll.
//   0.25 -> 0 usually, 1 a quarter of the time
//   1.25 -> 1 always, 2 a quarter of the time
// A site that CANNOT repeat (a pause becoming a rewind; one outcome out of two)
// asks `luckRoll(p) > 0` and simply wastes anything above 100%. A site that CAN
// repeat loops on the count. Which one a site is is a design fact about that
// effect, so it is decided at the call site rather than guessed at here.
function luckRoll(p) {
  const eff = luckChance(p);
  let n = Math.floor(eff);
  if (Math.random() < eff - n) n++;
  return n;
}

// The OTHER direction. A chance of something BAD has to get rarer as Luck
// climbs, or Luck is a stat that makes half of a duality card worse - which is
// exactly backwards. Dividing by the same scale is the mirror of luckChance, so
// one number tunes both halves: at Luck 100 a 50% bad roll becomes 25%.
function luckBadChance(p) { return Math.max(0, p / luckScale()); }

// The bad-outcome counterpart to luckRoll. Same shape, so a call site reads the
// same either way and only the helper's name says which direction Luck pushes.
function luckBadRoll(p) {
  const eff = luckBadChance(p);
  let n = Math.floor(eff);
  if (Math.random() < eff - n) n++;
  return n;
}

// The same thing, DETERMINISTIC, for the two sites that must not call
// Math.random(): findBestHand scores every candidate hand through calcScore, so
// a real roll there would give the preview a different answer than the score.
// Both keep their existing hash and compare it against the luck-scaled
// threshold, so luck moves the threshold and the preview still matches.
function luckRollDet(p, id, salt) {
  const eff = luckChance(p);
  let n = Math.floor(eff);
  if (_detReplayRand(id, salt) < eff - n) n++;
  return n;
}

// ── Rarity ───────────────────────────────────────────────────────────────────
// Weight-shift: each tier above common is scaled by (1 + luck/100 x step), so
// the ladder tilts upward and renormalises itself through the existing weighted
// pick. Common is untouched at 1.0 - it is the tier everything falls back to,
// and scaling it as well would just cancel out.
//
// At luck 100 the table goes 59/28/10/3 -> 59/42/20/7.5, i.e. legendary roughly
// doubles and common drops from 59% to about 46% of the draw once renormalised.
const LUCK_TIER_STEP = [0, 0.5, 1, 1.5];   // common, rare, epic, legendary

function luckTierWeights(weights) {
  // r706: the parked meta unlock lifts the legendary weight back to its pre-r706 value.
  if (weights === ENTITY_TIER_W && typeof metaFlag === 'function' && metaFlag('legendary_find'))
    weights = weights.map((w, i) => i === 3 ? Math.max(w, META_LEGENDARY_W) : w);
  const L = luckTotal();
  if (!L) return weights;
  return weights.map((w, i) => Math.max(0, w * (1 + (L / 100) * (LUCK_TIER_STEP[i] ?? 0))));
}

// What the player would see if we printed it: the live table as percentages.
// Used by the RECORDS Limits tab so Luck is a number with a visible consequence
// rather than a stat you have to take on faith.
function luckTierPercents() {
  const w = luckTierWeights(ENTITY_TIER_W);
  const t = w.reduce((a, b) => a + b, 0) || 1;
  return w.map(x => Math.round((x / t) * 1000) / 10);
}

// ── The shared rarity draw (r203) ────────────────────────────────────────────
// Every path that hands the player an entity "at random" should come through
// here. It lived as a closure inside _generateRewardContent until r203, which is
// exactly why two paths never got it: the Twin Path event and
// applyRewardRandomTrick both drew FLAT from the whole pool, so a Twin Path
// handed out two entities at 31% epic-or-better each while the reward grid
// beside it was running 13%.
//
// `tierOf` differs by pool - Tricks carry `tier`, Sleights and Knacks carry
// `rarity` - so it is passed in rather than guessed at.
function pickEntityByRarity(pool, tierOf, weights, tiers) {
  const x = _pickEntityByRarity(pool, tierOf, weights, tiers);
  if (typeof deluxeNote === 'function') deluxeNote(x);   // Deluxe Subscription: the offer may come improved
  return x;
}
function _pickEntityByRarity(pool, tierOf, weights, tiers) {
  if (pool && pool.length) pool = pool.filter(x => !(x && x.fused) && !(x && x.tier && typeof trickLocked === 'function' && trickLocked(x.id)));   // r646: a fused Trick is never drawn; r706: nor a locked one
  if (!pool || !pool.length) return null;
  const T = tiers   || ENTITY_TIERS;
  const W = luckTierWeights(weights || ENTITY_TIER_W).slice();
  // A pool with no BOTTOM tiers (e.g. a pool that has run out of commons) used to roll
  // common 71% of the time, find nothing at or below it and fall through to a
  // FLAT pick - which made legendaries several times likelier than the table
  // says (r408). Tiers below the lowest one present are dropped from the roll,
  // so the remaining tiers keep their ratios. Gaps above still cascade down.
  let lo = 0;
  while (lo < T.length - 1 && !pool.some(x => tierOf(x) === T[lo])) W[lo++] = 0;
  const total = W.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total, ti = 0;
  for (let i = 0; i < W.length; i++) { roll -= W[i]; if (roll <= 0) { ti = i; break; } }
  // Walk DOWN from the rolled tier, never up: an exhausted legendary pool hands
  // back an epic, not a fresh roll that could land higher than it rolled.
  for (let i = ti; i >= 0; i--) {
    const t = pool.filter(x => tierOf(x) === T[i]);
    // r673: on the Schedule, the quarter's department leans the pick within the tier.
    if (t.length) return offerWeightedPick(typeof deptLean === 'function' ? deptLean(t) : t);
  }
  return offerWeightedPick(pool);
}
// r624 (owner): a Trick for a hand you cannot play yet (a 4- or 5-card hand under
// the current Selection Size, a flush before flushes are unlocked) is still offered,
// at OFFER_NEED_W.unplayable % of its usual weight. TRICK_NEEDS (js/data/tricks.js)
// says which Tricks need what. Anything else in the pool weighs 1.
const OFFER_NEED_W = { unplayable: 50 };
// r716 (owner): what you were just shown comes back less often, never never. A Trick,
// Knack or Sleight on one of the last OFFER_RECENT_W.screens pick screens weighs
// OFFER_RECENT_W.weight % within its tier. Noted by openGridPick / gridPickRefresh
// (rerolls included), cleared by startGame. Owned things are not damped, so an
// improvement still lands on what you own as often as before.
const OFFER_RECENT_W = { weight: 35, screens: 2 };
let offerRecent = [];   // one id list per recent screen, newest last
function offerRecentNote(offers) {
  const ids = (offers || []).filter(o => o && o.id && !o._improve && /^(trick|knack|sleight)$/.test(o.entity)).map(o => o.id);
  if (!ids.length) return;
  const last = offerRecent[offerRecent.length - 1];
  if (last && last.join() === ids.join()) return;   // the same screen repainted
  offerRecent.push(ids);
  while (offerRecent.length > Math.max(0, OFFER_RECENT_W.screens | 0)) offerRecent.shift();
}
// r754 (owner): Settings -> Run -> "Reward odds adapt to the run". Off, every
// reward roll is its flat table: no Tricks share from the tray, no first-chain
// Tricks, no shop credit gate, no early-level lean, no dry-spell build-up, no
// Knack owed before a boss, no four-level limit / Knack guarantee or early-limit
// guidance on the pick of three, no full-tray Trick improvement boost in Classic,
// and Tricks for hands you cannot play yet weigh the same as any other. Entity
// and protocol effects (Dexterous, Insatiable, departments, Luck) still apply.
function rewardAdaptiveOn() { return typeof SETTINGS === 'undefined' || !SETTINGS || SETTINGS.rewardAdaptive !== false; }
function offerWeightMult(x) {
  let m = 1;
  if (!rewardAdaptiveOn()) return m;
  if (x && x.id && offerRecent.some(ids => ids.includes(x.id))
      && !(typeof entityOwnedNow === 'function' && entityOwnedNow(x.id))) m = OFFER_RECENT_W.weight / 100;
  const need = x && x.id && typeof TRICK_NEEDS !== 'undefined' ? TRICK_NEEDS[x.id] : null;
  if (!need) return m;
  const sel = (typeof limits !== 'undefined' && limits.selection) ? limits.selection.current : 5;
  const short = (need.size && need.size > sel) || (need.hand && typeof handIsActive === 'function' && !handIsActive(need.hand));
  return short ? m * OFFER_NEED_W.unplayable / 100 : m;
}
function offerWeightedPick(list) {
  const w = list.map(offerWeightMult), total = w.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < list.length; i++) { roll -= w[i]; if (roll <= 0) return list[i]; }
  return list[list.length - 1];
}

// r590 (owner): an offer with no rarity of its own (a deck op, a card pack, a
// limit) wears one from how often it is drawn, its share of its table's weight.
// Display only: nothing rolls on it.
const SHARE_RARITY = [[0.10, 'common'], [0.06, 'rare'], [0.025, 'epic']];
function rarityForShare(share) {
  for (const [min, tier] of SHARE_RARITY) if (share >= min) return tier;
  return 'legendary';
}
// Survival and Flow ban entities their mode cannot support, and CLAUDE.md is
// explicit that "a new offer path must call survivalEntityBanned or the bans
// leak". The reward grid had its own closure for this; lifting it here means the
// two paths fixed in r203 get it as well - Twin Path never consulted it at all.
function offerBannedGlobal(id) {
  return typeof survivalEntityBanned === 'function' && survivalEntityBanned(id);
}
// The two shapes used everywhere, so call sites do not repeat the accessor.
function pickTrickByRarity(pool) { return pickEntityByRarity(pool, b => b.tier   || 'common'); }
function pickKnackByRarity(pool) { return pickEntityByRarity(pool, b => b.rarity || 'common'); }
