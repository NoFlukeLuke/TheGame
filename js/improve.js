// ══════════════════════════════════════════════
// ENTITY IMPROVEMENT - tiers (r206)
// ══════════════════════════════════════════════
// An owned entity can get BETTER. Every entity carries an improvement TIER
// (0-5), and its tuning numbers in BAL grow with it. See ENTITY_IMPROVEMENTS.md
// for the design sheet: option 1 of every entity is "the number again", which is
// exactly what this file implements, generically, for all of them at once.
//
// ── The ladder (owner's spec) ────────────────────────────────────────────────
// Each improvement adds the entity's STEP, except the 5th which adds 3 steps.
// So a +5 bonus climbs +5, +5, +5, +5, +15:
//
//   tier      0    1    2    3    4    5
//   steps     0    1    2    3    4    7      <- improveSteps()
//   a +5      5   10   15   20   25   40
//
// ── Why this rewrites BAL instead of wrapping every read ─────────────────────
// The ~200 sites that read a tuning number do it as `BAL.rich_soil.mult`, and
// BAL is never written to anywhere in the game (verified). So the cheapest
// correct thing is to keep a pristine copy and RECOMPUTE BAL in place whenever a
// tier changes. Every existing read site then picks the new number up with no
// edit, and there is no per-access cost and no proxy identity surprise.
//
// It also means the PRINTED DESCRIPTION follows for free: applyBalDescriptions()
// rebuilds `desc` from BAL[id] through DESC_TEMPLATES, so an improved entity
// states its real number to the player without a single per-entity string.
//
// ── What may scale, and what must never ──────────────────────────────────────
// An ALLOWLIST of parameter names, not a denylist, and that is deliberate: a
// tuning number added to BAL later must not silently start scaling. Only the
// BONUS AMOUNT grows. Thresholds, intervals, costs, chances, cooldowns and
// requirements are all left alone - those are what option 2 (the looser
// trigger) is for, and doubling `quick_draw.window_ms` or halving a cooldown
// here would be a balance change nobody asked for.
//
// It also only ever touches ids that are REAL ENTITIES. BAL also holds global
// config (`_resources`, `wheel`, `shop_discount`), and
// none of that belongs to anything the player can own.

const IMPROVE_MAX_TIER = 5;
const RIGHT_TIME_PAUSE = [2, 3, 3.5, 4, 4.5, 5];   // r922: Right Time's and Right Place & Time's pause a card, by ladder row
// r923 (owner): Live Wire and Short Circuit start at x1.25 pips a card and never pass x2.5 (a Trick reads rows 0-3, then 5).
const LINE_XPIPS_LADDER = [1.25, 1.5, 1.75, 2, 2.25, 2.5];

// r908 (owner): the top version is per TYPE. Tricks stop at v5 (4 upgrades); Sleights and Knacks
// still run to v6 until the owner's upgrade triage settles them (Sleights are headed for v4, each
// Knack for a count of its own). Ladders are still WRITTEN as six rows (0..5). A type that stops
// sooner reads the LAST row at its top tier and skips the rows in between, so a Trick's v5 is what
// its v6 was (rows are cumulative, so nothing the skipped row gave is lost).
//   improveMaxTier(id)        the top tier this entity can reach
//   improvePlanTier(id, tier) the ladder row that tier reads (what hooks and IMPROVE_PLAN are given)
//   improveRowTier(id, row)   the tier a ladder row stands for (a hook's jump is a row)
const UPGRADE_MAX_TIER = { trick: 4, sleight: 5, knack: 5 };
let _impTypes = null;
function improveTypeOf(id) {
  if (!_impTypes) {
    _impTypes = new Map();
    // Later pools win: an id that is a Knack or a Sleight now and a retired Trick row for old saves
    // keeps the Knack's / Sleight's ladder (BAL is one row per id).
    (typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : []).forEach(e => { if (e) _impTypes.set(e.id, 'trick'); });
    (typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []).forEach(e => { if (e && (!e.retired || !_impTypes.has(e.id))) _impTypes.set(e.id, 'sleight'); });
    (typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : []).forEach(e => { if (e && (!e.retired || !_impTypes.has(e.id))) _impTypes.set(e.id, 'knack'); });
  }
  return _impTypes.get(id) || null;
}
function improveMaxTier(id) { const ty = improveTypeOf(id); return ty ? UPGRADE_MAX_TIER[ty] : IMPROVE_MAX_TIER; }
function improvePlanTier(id, tier) { return tier >= improveMaxTier(id) ? IMPROVE_MAX_TIER : Math.max(0, tier | 0); }
function improveRowTier(id, row) { return Math.min(improveMaxTier(id), Math.max(0, row | 0)); }

// Cumulative steps at a tier. The 5th improvement is worth 3, so 4 -> 7.
function improveSteps(tier) { return tier >= IMPROVE_MAX_TIER ? 7 : Math.max(0, tier); }

// Bonus amounts. Scaled as `base + step * steps`.
const IMPROVE_ADD = new Set([
  'pips','mult','seconds','focus','coins','credits','swaps','discards',
  'pips_per_card','mult_per_card','focus_per_card',
  'pause','pause_seconds',
  'pips_per_level','pips_per_streak','pips_per_hand','pips_per_discard','pips_per_charge',
  'pips_per_second','pips_per_adj','pips_per_five','pips_per_interval','pips_per',
  'mult_per_sleight','mult_per_hand','mult_per_spade','mult_per_interval','mult_per_pause','mult_per_ace',
  'mult_per_jack','mult_per_match','mult_per_prior','mult_per_nine','mult_per_milestone',
  'mult_per_type','mult_per_event','mult_per_n','mult_per',
  'focus_per_2','focus_per_stock','focus_on_enter','focus_cap',
  'perm_pips','perm_mult','flat_pips','face_pips','worth','extra_mult','per_jack','base',
  'extra_replays','retrigger_count','cap_gain','seconds_per_3','seconds_per_5','max_seconds','cap_bonus',
  'mult_step','pip_mult_step','pip_mult_per_replay','mult_mult_per_replay',
  'mult_mult_per_card','pip_mult_per_10_credits','pip_mult_per_missing','mult_mult_per_missing','chance_per',
]);

// Multipliers. The bonus is the part ABOVE x1, so x2 pips has a step of 1 and
// climbs x2, x3, x4 - never x2, x4, x8. Matches the sheet, where Aftershock's
// "x2 pips" carries an option 1 of "+1x pips".
const IMPROVE_MUL = new Set([
  'pip_mult','mult_mult','speed_mult','complexity_mult','window_mult',
  'multiplier','mult_x','interest_mult','pip_mult_base',
]);

// Where the owner's sheet names a step that is NOT the base value, or names only
// SOME of an entity's numbers. Naming any param here makes it the complete list
// for that entity - nothing else on it scales.
//   ENTITY_IMPROVEMENTS.md, "Improve option 1", is the source of truth.
const IMPROVE_STEP = {
  first_light:    { worth: 10 },        // Aces worth 21; the sheet says +10, not +21
  face_value:     { face_pips: 5 },     // face cards 15; the sheet says +5
  king_guard:     { pips: 10 },         // +10 pips is option 1; the +2 mult is option 2
  extra_discards: { max: 1 },           // Harvest grants 2; repeating it whole is too strong
  extra_swaps:    { max: 1 },           // Swap Shop, same
  greedy_boi:     { selection: 1 },     // +2 selection is a big step; the sheet steps by 1
  deja_vu:        { seconds: 1 },   // r859 (owner): 5 6 7 8 9, v6 12
  sundial:        { seconds: 5 },
  metronome:      { seconds: 3 },
  clockmaker:     { seconds: 5 },
  time_bank:      { seconds: 15 },
  carry_time:     { max_seconds: 15 },
  safety_net:     { seconds: 15 },
  long_pause:     { multiplier: 0.2 },  // 1.5x -> 1.7x, not 1.5x -> 2.0x
  coin_toss:      { chance: 0.15 },
  jury_rig:       { chance: 0.15 },
  time_slip:      { chance: 0.02 },   // r859 (owner): 5 7 9 11 13, v6 19%
  prime_time:     { pips_per_card: 11 }, // owner: +11 per improvement, not +23
  // r624, the owner's rare sheet
  heavy_hand:     { pips_per_card: 10 },
  high_pair:      { focus_per_card: 1 },   // r810: base is 1 now (was +2 on a base of 4)
  patience_reward:{ mult_per_second: 0.5 },
  first_play:     { focus: 1 },
  quarter_chime:  { pips: 30 },
  // r625, the owner's epic sheet
  rerun:          { pip_mult: 0.25 },
  full_effort:    { mult_mult: 0.5 },   // r913: x3 3.5 4 4.5, top x6.5; what it has lost stays lost
  royal_trio:     { mult_mult: 1 },
  frozen_moment:  { focus: 5 },
  before_the_tide:{ max_rank: 1 },
  kaleidoscope:   { extra: 1 },
  landfill:       { mult_per: 5, mult_per_flow: 3 },
  feelin_lucky:   { mult_mult: 0.75 },
  // r666: the Focus knacks' `focus` is a PRICE, and the generic rule added the
  // base to it, so every improvement made them dearer (10, 20, 30...). Only the
  // benefit grows now (same steps as before); the two with no benefit number get
  // 1 Focus cheaper a step (10 9 8 7 6, then 3 at the 5th).
  free_hand:      { seconds: 10 },
  double_down:    { hands: 3 },
  charged_card:   { focus: -1 },
  shuffle_up:     { focus: -1 },
};

// Ladders that are not "the number again" (r624, the owner's rare sheet). A
// function of the tier returning the values to write over the pristine row;
// an undefined value leaves that number alone. An entity listed here takes no
// generic step at all. Index = tier 0..5.
// r870 / r871 (owner): Cloud Nine's ladder. v2 a 3 scales too (+3) and the upgrade adds 3 3s and
// 3 9s; v3 +6 / +12; v4 a 6 scales (+9) and the upgrade adds 6 of each; v5 every figure +3
// (9 / 12 / 15); v6 it no longer deletes itself: when no scaler is left its mult doubles and it
// stops scaling. '9' in the adds is the Trick's main rank (the Editor can change it).
const CLOUD_NINE_UP_ADDS = { 1: { '3': 3, '9': 3 }, 3: { '3': 6, '6': 6, '9': 6 } };
function cloudNinePlan(t) {
  const v = Math.min(6, t + 1), a = CLOUD_NINE_UP_ADDS[t] || {};
  return { mult_per_nine: v >= 5 ? 15 : v >= 3 ? 12 : 9, mult_per_3: v >= 5 ? 9 : v >= 3 ? 6 : v >= 2 ? 3 : 0, mult_per_6: v >= 5 ? 12 : v >= 4 ? 9 : 0,
    add3: a['3'] || 0, add6: a['6'] || 0, add9: a['9'] || 0,
    s1: +(v === 1), s2: +(v === 2), s3: +(v === 3), s4: +(v === 4), s5: +(v === 5), s6: +(v === 6), double: v >= 6 ? 1 : 0 };
}


const IMPROVE_PLAN = {
  // a second replay chance, rolled only after the first succeeds; the 5th sets both to 77%
  ripple:           t => ({ chance: t >= 5 ? 0.77 : undefined, chance2: [0, 0.33, 0.44, 0.55, 0.66, 0.77][t] }),
  rowcol_retrigger: t => ({ chance: t >= 5 ? 0.77 : undefined, chance2: [0, 0.33, 0.44, 0.55, 0.66, 0.77][t] }),
  // +1 swap, +1 discard, -4 Focus lost, round and round; the 5th does all three
  release_valve:    t => ({ swaps: 1 + [0, 1, 1, 1, 2, 3][t], discards: 1 + [0, 0, 1, 1, 1, 2][t], focus_drop: 16 - 4 * [0, 0, 0, 1, 1, 2][t] }),
  // +5 pips, then one more hand, alternating; the 5th does both
  first_fruits:     t => ({ pips: 10 + 10 * [0, 1, 1, 2, 2, 3][t], hands: 1 + [0, 0, 1, 1, 2, 3][t] }),
  // +2 mult, then 2s less, alternating: +10 every 6s at tier 4; the 5th does both
  // r880 (owner): 2d20's rolls start higher each upgrade (1 3 5 7 9, then 15); the fusion follows.
  two_d20:          t => ({ lo: 1 + 2 * [0, 1, 2, 3, 4, 7][t] }),
  natural_20:       t => ({ lo: 1 + 2 * [0, 1, 2, 3, 4, 7][t] }),
  // r880 (owner): in Flow The Swift starts at 6 mult, not 8 (the clock there is the whole quarter).
  swift:            t => ({ mult_per_interval: ((typeof flowActive === 'function' && flowActive()) ? 6 : 8) + 2 * [0, 1, 1, 2, 2, 3][t], interval_seconds: 10 - 2 * [0, 0, 1, 1, 2, 3][t] }),
  // r646 (owner): 44% +16% an improvement, capped at 100%; the 5th adds Queens
  four_by_four:     t => ({ chance: Math.min(1, 0.44 + 0.16 * Math.min(t, 4)), queens: t >= 5 ? 1 : 0 }),
  // r646 (owner): one more replay, then a Luck-free chance of one more every time, alternating; 2 replays (3 plays) to start
  woodpecker:       t => ({ retrigger_count: [2, 3, 3, 4, 4, 4][t], chance_extra: [0, 0, 0.25, 0.25, 0.33, 0.5][t] }),
  // r646 (owner): +2 swaps, +2 discards, alternating; the 5th does both
  bellhop:          t => ({ swaps: 2 + 2 * [0, 1, 1, 2, 2, 3][t], discards: 2 + 2 * [0, 0, 1, 1, 2, 3][t] }),
  // r646 line Tricks (owner): +0.2x / +10% a tier for four tiers; the 5th marks a SECOND line at the base value (line2 / chance2)
  // r922 (owner): the four fused line Tricks climb their parts' ladders, and their top version marks a
  // second line at the parts' base values (rows 0-3 and 5 are read; a Trick tops out at v5, r908).
  short_circuit:          t => ({ mult: 15 + 15 * improveSteps(t), pip_mult: LINE_XPIPS_LADDER[t], line2: t >= 5 ? LINE_XPIPS_LADDER[0] : 0, mult2: t >= 5 ? 15 : 0 }),
  advanced_interrogation: t => ({ mult_mult: 1.5 + 0.25 * Math.min(4, t), chance: 0.25 + 0.1 * Math.min(4, t), line2: t >= 5 ? 1.5 : 0, chance2: t >= 5 ? 0.25 : 0 }),
  right_place_time:       t => ({ flat_pips: 20 + 20 * improveSteps(t), pause_seconds: RIGHT_TIME_PAUSE[t], flat_pips2: t >= 5 ? 20 : 0, pause2: t >= 5 ? 2 : 0 }),
  lidar:                  t => ({ chance: [2/3, 0.78, 0.89, 1, 1, 1][t], chance2: t >= 5 ? 0.5 : 0, extra_line: t >= 5 ? 1 : 0 }),
  // r922 (owner): a pause is per card scored, so it tops out at 5s (the generic step reached 16s)
  right_time:             t => ({ pause_seconds: RIGHT_TIME_PAUSE[t] }),
  line_xpips:       t => ({ pip_mult: LINE_XPIPS_LADDER[t], line2: t >= 5 ? LINE_XPIPS_LADDER[0] : 0 }),
  line_xmult:       t => ({ mult_mult: 1.5 + 0.25 * Math.min(4, t), line2: t >= 5 ? 1.5 : 0 }),
  obligatory:       t => ({ chance: 0.25 + 0.1 * Math.min(4, t), chance2: t >= 5 ? 0.25 : 0 }),
  suggestive:       t => ({ chance: 0.35 + 0.1 * Math.min(4, t), chance2: t >= 5 ? 0.35 : 0 }),
  // both chances +10%, then the credit share +15%, alternating; the 5th adds the second line at the base odds
  coin_sword:       t => ({ credit_chance: 0.1 + 0.1 * [0, 1, 1, 2, 2, 2][t], mult_chance: 0.2 + 0.1 * [0, 1, 1, 2, 2, 2][t], credit_pct: 0.25 + 0.15 * [0, 0, 1, 1, 2, 2][t], line2: t >= 5 ? 1 : 0 }),
  // Assembly Line (r646): +2 a tier (+1 in Flow); the 5th adds a second line
  assembly_line:    t => ({ mult_per_prior: 2 + 2 * Math.min(4, t), mult_per_flow: 1 + Math.min(4, t), lines: t >= 5 ? 2 : 1 }),
  // Lie Up (r828): +15 pips and +15 mult per card a tier to the 4th; the 5th lets the shape bend 3 times
  lie_up:           t => ({ pips_per_card: 15 + 15 * t, mult_per_card: 15 + 15 * t, bends: t >= 5 ? 99 : 1 }),   // r901 (owner): 15 a version; one bend; v6 any shape
  // r649: +2 mult a tier to the 4th; the 5th counts credit changes anywhere instead
  rising_tide:      t => ({ mult: 5 + t, xpips: t >= 5 ? 1 : 0 }),   // r850 (owner): +1 an upgrade; r851: v6 x pips = the quarter
  middle_man:       t => ({ mult_per: 3 + 2 * Math.min(t, 4), anywhere: t >= 5 ? 1 : 0 }),
  // ── r625, the owner's epic sheet ──
  // one more prime, then one more rolled rank, alternating; the 5th does both
  wild_heart:       t => ({ primes: 1 + [0, 1, 1, 2, 2, 3][t], extra_ranks: [0, 0, 1, 1, 2, 3][t] }),
  // +10s a tier; from the 3rd a hit also primes a random Trick
  double_jeopardy:  t => ({ pause_seconds: 15 + 10 * [0, 1, 2, 3, 4, 7][t], prime_random: t >= 3 ? 1 : 0 }),
  // +10% chance, then 10s sooner, alternating; the 5th does both
  hourglass:        t => ({ chance: 0.5 + 0.1 * [0, 1, 1, 2, 2, 3][t], interval_seconds: 60 - 10 * [0, 0, 1, 1, 2, 3][t] }),
  // +5 credits, +10 mult, 2s cheaper, round and round; the 5th does all three
  monochrome:       t => ({ coins: 5 + 5 * [0, 1, 1, 1, 2, 3][t], mult: 40 + 15 * [0, 0, 1, 1, 1, 2][t], seconds: 10 - 2 * [0, 0, 0, 1, 1, 2][t] }),
  // doubles one of the three in turn; the 5th doubles all three and lifts the silent all-three chance
  // r859 (owner): eeruh eeruh alternates +2% and +1s, v6 both; Company Time +2s an upgrade, v6 any Flush.
  replay_rewind:    t => ({ chance: [0.10, 0.12, 0.12, 0.14, 0.14, 0.16][t], seconds: [2, 2, 3, 3, 4, 5][t] }),
  deluge:           t => ({ seconds: [5, 7, 9, 11, 13, 13][t], any_size: t >= 5 ? 1 : 0 }),
  ninesong:         t => ({ seconds: 9 * [1, 2, 2, 2, 4, 8][t], mult: 40 * [1, 1, 2, 2, 2, 4][t], focus: 13 * [1, 1, 1, 2, 2, 4][t], all_chance: t >= 5 ? 0.35 : 0.2 }),
  // a second replay chance, +33% a tier (past 100% a third); the 5th adds a second marked line
  perfect_timing:   t => ({ chance2: [0, 0.33, 0.66, 0.99, 1, 1][t], extra_line: t >= 5 ? 1 : 0 }),   // r631 (owner): capped at a sure second replay
  // +8 mult, +4 Focus, alternating; the 5th does both
  shape_square:     t => ({ mult: 24 + 8 * [0, 1, 1, 2, 2, 3][t], focus: 16 + 4 * [0, 0, 1, 1, 2, 3][t] }),
  // improves only twice: the first jumps to tier 3 (buffed pips count), the second to tier 5 (6 rows + columns count)
  shape_line:       t => ({ buffs: 1, span6: t >= 1 ? 1 : 0 }),   // r767 (owner): buffs count from v1; the one improvement is the 6-line shape
  // +4 Focus, +4 credits, alternating; the 5th does both
  clean_sweep:      t => ({ focus: 8 + 4 * [0, 1, 1, 2, 2, 3][t], credits: 4 + 4 * [0, 0, 1, 1, 2, 3][t] }),
  // r870: Cloud Nine and To the Clouds read cloudNinePlan (above).
  nines_mult:       t => cloudNinePlan(t),
  to_the_clouds:    t => ({ ...cloudNinePlan(t), mult_per_milestone: 3 + 3 * t }),   // r708: Cloud Nine's ladder, and +3 a tier
  // clubs join at the 1st, x0.5 more time a tier from the 2nd, any club or spade at the 5th
  spade_flood:      t => ({ suits: t >= 5 ? 2 : t >= 1 ? 1 : 0, time_mult: [1, 1, 1.5, 2, 2.5, 2.5][t] }),
  // +3% a tier of a second force trigger per card
  temporal_rift:    t => ({ chance_extra: 0.03 * t }),
  // +10 pips, +10 mult, alternating; the 5th does both and adds a second secret cell
  heartwood:        t => ({ pips: 10 + 20 * [0, 1, 1, 2, 2, 3][t], mult: 10 + 20 * [0, 0, 1, 1, 2, 3][t], cells: t >= 5 ? 2 : 1 }),
  // each number by its base in turn; the 5th does all four and pays two of them
  four_horseman:    t => ({ pips: 40 * (1 + [0, 1, 1, 1, 1, 2][t]), mult: 40 * (1 + [0, 0, 1, 1, 1, 2][t]), focus: 13 * (1 + [0, 0, 0, 1, 1, 2][t]), pause: 8 * (1 + [0, 0, 0, 0, 1, 2][t]), picks: t >= 5 ? 2 : 1 }),
  // improves once, straight to tier 5
  undue_influence:  t => ({ faces: t >= 1 ? 1 : 0 }),
  // +0.75 a tier; the 5th extends to 3 rolled ranks (rolled through IMPROVE_HOOKS)
  patient_rulers:   t => ({ mult_mult: 1.5 + 0.75 * t, extra_ranks: t >= 5 ? 3 : 0 }),
  // +11% chance, +0.4x, alternating; the 5th does both and even cards replay
  even_better:      t => ({ chance: 0.66 + 0.11 * [0, 1, 1, 2, 2, 3][t], pip_mult: 2.25 + 0.4 * [0, 0, 1, 1, 2, 3][t], replay: t >= 5 ? 1 : 0 }),
  what_odds:        t => ({ mult_mult: 1.7 + 0.35 * t, replay: t >= 5 ? 1 : 0 }),
  hyper_focus:      t => ({ share: [0.5, 0.45, 0.45, 0.4, 0.4, 0.35][t], extra: [1, 1, 2, 2, 3, 4][t] }),   // r831 (owner): alternate a lower bar and one more application; v6 both
  critical:         t => ({ mult_mult: 3.5 + t, extra_family: t >= 5 ? 1 : 0 }),
  twinners:         t => ({ pip_mult: 2 + t, replay: t >= 5 ? 1 : 0 }),
  // one more application, then flushes, then more applications; sets at the 5th
  marathon:         t => ({ extra: [1, 2, 2, 3, 4, 4][t], flush: t >= 2 ? 1 : 0, sets: t >= 5 ? 1 : 0 }),
  // r802 (owner): a discard allowed, odd hands carry the bonus, a swap allowed, a prime chance, then every hand.
  employee_month:   t => ({ discards: t >= 1 ? 1 : 0, keep: t >= 2 ? 1 : 0, swaps: t >= 3 ? 1 : 0, prime_chance: t >= 4 ? 0.3 : 0, every: t >= 5 ? 1 : 0 }),
  // ── r647, the owner's new Sleights and Green Station ──
  // +2 charges a tier; the 5th gives 2 discards a use and half the time spends 2 charges
  // +1 charge, then a temp copy of a played card, alternating; the 5th refills and makes two copies permanent
  // +2 charges, then one more card deleted, alternating; the 5th refills and deletes them all
  // one more copy a tier; the 5th makes two of them permanent
  // +2 charges a tier; the 5th gives 2 swaps a use
  // +10% a tier; the 5th adds a 30% chance of a second charge
  // r677 (owner): v2 x buffs, v3 6 cards, v4 up to 3 buffed allowed, v5 second rank / suit, v6 8 cards and up to 6
  // r780 (owner): Jeitinho. v2 / v3 each give a swap (the hook); v4 4-card swaps, v5 3-card, v6 both.
  free_range_t:     t => ({ swaps: 2, extra: Math.min(t, 2), four: (t === 3 || t >= 5) ? 1 : 0, three: t >= 4 ? 1 : 0 }),
  touch_up:         t => ({ cards: t >= 5 ? 8 : t >= 2 ? 6 : 3, max: t >= 5 ? 6 : t >= 3 ? 3 : 0, kinds: t >= 4 ? 3 : t >= 1 ? 2 : 1 }),
  // r685 (owner): Trophy Case v2 epic, v3 arrive at v2, v4 at v3, v5 legendary, v6 at v5
  trophy_case:      t => ({ epic: t >= 1 ? 1 : 0, legend: t >= 4 ? 1 : 0, starts: [1, 1, 2, 3, 3, 5][t] }),
  // Stacked alternates +10% and -10s; v6 both, the time stopping at 5s
  stacked:          t => ({ chance: [0.25, 0.35, 0.35, 0.45, 0.45, 0.55][t], seconds: [30, 30, 20, 20, 10, 5][t] }),
  // r722 (owner): money and selling.
  small_change:     t => ({ pay: [1, 1, 2, 2, 2, 3][t], chance: [0, 0.5, 0, 0, 0.5, 0][t], replays: t >= 3 ? 1 : 0, fours: t >= 3 ? 1 : 0, fives: t >= 5 ? 1 : 0 }),
  time_and_a_half:  t => ({ pay: [1, 1, 1, 1, 2, 2][t], chance: [0, 0.5, 0.5, 0.5, 0, 0][t], replays: t >= 2 ? 1 : 0, window: [0.333, 0.333, 0.333, 0.5, 0.5, 0.667][t] }),
  bonus_structure:  t => ({ per10: [2, 3, 4, 4, 4, 5][t], flat: [0, 0, 0, 5, 10, 15][t] }),
  gold_standard:    t => ({ per: [4, 3, 3, 2, 2, 1][t], pips: [1, 1, 2, 2, 3, 4][t] }),
  expense_account:  t => ({ mult_per: [1, 1.25, 1.5, 1.75, 2, 3][t] }),
  insurance_policy: t => ({ per_credit: [3, 4, 5, 6, 7, 10][t] }),
  fire_sale:        t => ({ mult_per: [0.25, 0.35, 0.45, 0.55, 0.65, 1][t] }),
  trade_in_s:       t => ({ sleights: t >= 1 ? 1 : 0, knacks: t >= 2 ? 1 : 0, up: t >= 4 ? 2 : t >= 3 ? 1 : 0, payoff: t >= 5 ? 1 : 0 }),   // r897
  four_oh_one:      t => ({ step: [0.2, 0.25, 0.3, 0.35, 0.4, 0.4][t], both: t >= 5 ? 1 : 0 }),
  excursion_fund:   t => ({ credits: [5, 7, 9, 11, 13, 20][t] }),
  hedge_fund:       t => ({ pct: [10, 12, 14, 16, 18, 25][t] }),
  king_pawn:        t => ({ pct: [100, 110, 120, 130, 140, 175][t] }),
  buyback:          t => ({ pct: [100, 90, 80, 70, 60, 40][t] }),
  nest_egg:         t => ({ gain: [5, 8, 8, 11, 11, 14][t], bonus: [0.35, 0.35, 0.5, 0.5, 0.65, 0.8][t], flat: t >= 5 ? 20 : 0 }),
  loan_shark:       t => ({ pips: [30, 40, 50, 60, 70, 100][t], mult: [25, 32, 39, 46, 53, 74][t] }),
  bogo:             t => ({ charges: [3, 4, 4, 5, 5, 6][t], extra: [0, 0, 1, 1, 2, 3][t] }),
  // Very Rewarding: v2 three times; v3 a bonus easy stage 1 reward, v4 easy stage 2, v5 hard stage 1, v6 hard stage 2
  very_rewarding:   t => ({ times: t >= 1 ? 3 : 2, bonus: t >= 2 ? 1 : 0, stage: (t === 3 || t === 5) ? 1 : 0, hard: t >= 4 ? 1 : 0 }),
  green_station:    t => ({ chance: 0.3 + 0.1 * [0, 1, 2, 3, 4, 4][t], chance2: t >= 5 ? 0.3 : 0 }),
  // owner: +15% a tier to 75%; the 5th keeps 75% and rolls 50% for each further improvement
  // r885: Full Stack and Overchoice (js/pick-knacks.js).
  full_stack: t => ({ every: 2, fav_mult: 3, favs: t >= 4 ? 2 : t >= 1 ? 1 : 0, land_more: t >= 2 ? 0.25 : 0, sel: t >= 3 ? 1 : 0, sure: t >= 5 ? 1 : 0 }),
  overchoice: t => ({ more: 1, free_opt: t >= 1 ? 1 : 0, free_type: t >= 2 ? 1 : 0, refund: t >= 3 ? 0.5 : 0, reskip: t >= 4 ? 1 : 0, take: t >= 5 ? 2 : 1 }),
  deluxe_subscription: t => ({ chance: 0.15 * (1 + Math.min(t, 4)), chance2: t >= 5 ? 0.5 : 0 }),
  // the number is not the point: each improvement grows the cards' buffs (IMPROVE_HOOKS.yoked)
  yoked:            () => ({}),
  // ── r739: the owner's Sleight triage (and its two charge Knacks) ──
  the_queen: t => ({ pips: [10, 20, 20, 30, 30, 30][t], mult: [10, 20, 20, 30, 30, 30][t], pause_seconds: [5, 5, 15, 15, 25, 25][t], all_reach: t >= 5 ? 1 : 0 }),
  warehouse: t => ({ charges: [5, 6, 6, 7, 7, 7][t], counts: [2, 2, 3, 3, 4, 4][t], wild: t >= 5 ? 1 : 0 }),
  the_ringer: t => ({ charges: [10, 11, 11, 13, 13, 13][t], second: [0, 0.25, 0.25, 0.5, 1, 1][t], inert: t < 2 ? 1 : 0 }),
  fight_power: t => ({ charges: [9, 11, 13, 15, 17, 17][t], use_seconds: 20 * [9, 11, 13, 15, 17, 17][t] }),
  dazed: t => ({ free: t >= 1 ? 1 : 0, played: t >= 5 ? 1 : 0 }),
  pivot: t => ({ charges: [3, 3, 4, 4, 4, 5][t], mult: [20, 30, 30, 30, 40, 50][t], swaps: [1, 1, 1, 2, 2, 3][t] }),
  echo_play: t => ({ charges: [5, 6, 6, 7, 7, 8][t], replays: [2, 2, 3, 3, 4, 5][t] }),
  the_naturalist: t => ({ pips: [10, 20, 20, 30, 30, 30][t], chance: [0, 0, 0.5, 0.5, 1, 1][t], adj: t >= 5 ? 1 : 0 }),
  retake: t => ({ charges: [6, 8, 8, 8, 8, 8][t], copies_a: t >= 2 ? 2 : 0, perm_a: t >= 3 ? 1 : 0, copies_b: t >= 4 ? 2 : 0, perm_b: t >= 5 ? 1 : 0 }),
  the_bomb: t => ({ charges: [3, 4, 4, 5, 5, 5][t], pips: [3, 3, 9, 9, 15, 15][t], rank_up: t >= 5 ? 1 : 0 }),
  the_legacy: t => ({ charges: [5, 5, 6, 6, 7, 8][t], pips_x: [3, 4, 4, 5, 5, 6][t], mult_x: t >= 5 ? 6 : 0 }),
  last_call: t => ({ charges: [5, 6, 6, 7, 7, 8][t], seconds: [15, 15, 20, 20, 25, 30][t] }),   // r859: base 15s
  sandbag: t => ({ flat: [0, 5, 5, 10, 10, 15][t], extra_per_member: [0.5, 0.5, 0.75, 0.75, 1, 1.25][t] }),
  procrastinate: t => ({ charges: [5, 7, 7, 9, 9, 11][t], recharge: [0, 0, 1, 1, 2, 3][t] }),
  shredder: t => ({ charges: [3, 5, 5, 7, 7, 7][t], deletes: [1, 1, 2, 2, 3, 99][t] }),
  the_catalyst: t => ({ charges: [6, 6, 6, 7, 7, 8][t], mult: [20, 40, 40, 40, 60, 80][t], pips: [20, 20, 40, 40, 40, 60][t] }),
  the_wanderer: t => ({ charges: [5, 7, 9, 11, 13, 13][t] }),
  amplifier: t => ({ charges: [5, 6, 6, 7, 7, 8][t], mult_per_level: [5, 5, 10, 10, 15, 20][t] }),
  magnet: t => ({ charges: [5, 6, 6, 7, 7, 7][t], copies: [0, 0, 1, 1, 2, 2][t], perm: t >= 5 ? 2 : 0 }),
  photocopier: t => ({ charges: [5, 6, 6, 7, 7, 7][t], copies: [3, 3, 5, 5, 7, 7][t], permanent: t >= 5 ? 2 : 0 }),
  sequencer: t => ({ charges: [5, 6, 6, 6, 6, 8][t], copies: [3, 3, 5, 5, 7, 9][t], suit: t >= 3 ? 1 : 0 }),
  logistics_assistant: t => ({ charges: [12, 14, 14, 16, 16, 16][t], focus: [0, 0, 2, 2, 4, 4][t], stock_per: t >= 5 ? 2 : 0 }),
  keeper: t => ({ modes: [1, 2, 3, 3, 3, 3][t], inert: t < 3 ? 1 : 0, pay: t >= 4 ? 1 : 0, improve: t >= 5 ? 1 : 0 }),
  lockbox: t => ({ temp: [0, 2, 4, 6, 8, 8][t], perm: t >= 5 ? 2 : 0 }),
  dealers_choice: t => ({ charges: [3, 3, 5, 5, 7, 7][t], cards: [3, 5, 5, 7, 7, 7][t], perm: t >= 5 ? 1 : 0 }),
  all_hands: t => ({ charges: [3, 3, 3, 6, 6, 6][t], focus: [0, 0.5, 1, 1, 1, 1][t], applies: t >= 4 ? 2 : 1, boss: t >= 5 ? 1 : 0 }),
  reflect: t => ({ extra_replays: [2, 3, 3, 4, 4, 4][t], board_seconds: [60, 60, 75, 75, 90, 90][t], arrows: t >= 5 ? 2 : 1 }),
  soul_mirror: t => ({ flat: [0, 1, 1, 2, 2, 2][t], cost_seconds: [5, 5, 4, 4, 3, 3][t], arrows: t >= 5 ? 2 : 1 }),
  autopilot: t => ({ charges: [15, 18, 18, 18, 21, 24][t], max_hands: [5, 5, 7, 7, 7, 9][t], extra_applies: [0, 0, 0, 1, 1, 2][t] }),
  whetstone: t => ({ mult_per_event: [2, 2, 4, 4, 6, 6][t], life_seconds: [90, 120, 120, 150, 150, 150][t], per_card: t >= 5 ? 1 : 0 }),
  entourage: t => ({ mult_per_sleight: [10, 20, 30, 40, 50, 50][t], all: t >= 5 ? 1 : 0 }),
  lighthouse: t => ({ mult: [20, 40, 40, 60, 60, 60][t], falloff_per_column: [7, 7, 5, 5, 3, 3][t], adj: t >= 5 ? 1 : 0 }),
  capacitor: t => ({ charges: [5, 6, 6, 6, 7, 7][t], seconds: [10, 10, 9, 9, 9, 8][t], per: [1, 1, 1, 2, 2, 2][t] }),
  siphon: t => ({ charges: [4, 4, 5, 5, 5, 6][t], focus_cost: [15, 12, 12, 12, 9, 6][t], mult: [4, 4, 4, 5, 5, 6][t] }),
  rule_ranks: t => ({ charges: [6, 7, 7, 7, 8, 9][t], ranks: [2, 2, 4, 4, 4, 6][t], replays: [1, 1, 1, 2, 2, 3][t] }),
  // r841 (owner; js/fall-sleights.js)
  franchised: t => ({ charges: [4, 4, 5, 5, 6, 6][t], chance: [0.25, 0.4, 0.4, 0.55, 0.55, 0.55][t], stacked: t >= 5 ? 1 : 0 }),
  bogart: t => ({ charges: [4, 4, 5, 5, 6, 7][t], chance: [0.2, 0.35, 0.35, 0.5, 0.5, 0.65][t] }),
  corp_ladder: t => ({ charges: [4, 5, 5, 6, 6, 6][t], buff: [10, 10, 20, 20, 30, 30][t], reach: t >= 5 ? 2 : 1 }),
  identity_crisis: t => ({ charges: [5, 7, 7, 7, 9, 9][t], chance: [0.3, 0.3, 0.5, 0.5, 0.5, 0.7][t], entity: t >= 3 ? 1 : 0 }),
  // r854 (owner): Unionize. The 3rd upgrade is a 50% chance of one more replay; the last counts one more Sleight.
  org_chart: t => ({ charges: [5, 6, 7, 7, 8, 8][t], extra: t >= 3 ? 0.5 : 0, plus: t >= 5 ? 1 : 0 }),
  rule_evens: t => ({ charges: [5, 6, 6, 7, 7, 8][t], focus: [2, 2, 4, 4, 6, 6][t], credits: t >= 5 ? 2 : 0 }),
  rule_faces: t => ({ charges: [15, 18, 18, 21, 21, 21][t], seconds: 1, life: [60, 60, 75, 75, 90, 90][t], role: t >= 4 ? 1 : 0 }),   // r859 (owner): 1s; +3 charges / +15s on the grid alternating (mine); v6 the 3s Knack
  rule_faces_k: () => ({}),   // a role-change Knack never improves (it arrives at v6)
  slow_burn: t => ({ per: [1, 2, 2, 3, 3, 3][t], cap: [15, 15, 20, 20, 25, 25][t], keep: t >= 5 ? 1 : 0 }),
  recycler: t => ({ charges: [6, 7, 7, 8, 8, 10][t], free: [3, 3, 4, 4, 5, 5][t], anywhere: t >= 5 ? 1 : 0 }),
  trickle_charge: t => ({ chance: [0.25, 0.35, 0.45, 0.55, 0.55, 0.55][t], amount: t >= 4 ? 2 : 1, two: t >= 5 ? 1 : 0 }),
  perpetual_motion: t => ({ chance: [0.04, 0.06, 0.08, 0.1, 0.12, 0.14][t], amount: t >= 3 ? 2 : 1, time: t >= 4 ? 1 : 0, spend: t >= 5 ? 0.5 : 0 }),
};

// What an improvement DOES beyond its numbers (r625): a tier jump, a roll kept on
// the owned Trick, cards into the deck. Run by improveEntity after the tiers are
// applied, with the tier just reached. The owned Trick object (if any) is passed.
const IMPROVE_HOOKS = {
  full_stack: tier => { if (typeof fullStackUpgrade === 'function') fullStackUpgrade(tier); },   // r885: the 1st and 4th upgrade choose a buff
  // r780: Jeitinho's 1st and 2nd improvements each raise the swap limit by 1 and give the swap now.
  free_range_t: tier => { if (tier <= 2 && typeof hasKnack === 'function' && hasKnack('free_range_t') && incrementLimit('swaps')) swaps = Math.min(99, swaps + 1); },
  shape_line: tier => (tier >= 1 && tier < 5) ? 5 : undefined,   // r767: one improvement, straight to v6 (buffs count from the start)
  undue_influence: tier => (tier >= 1 && tier < 5) ? 5 : undefined,
  nines_mult: tier => (typeof cloudNineUpgrade === 'function' ? cloudNineUpgrade(tier) : undefined),   // r870: adds its cards
  to_the_clouds: tier => (typeof cloudNineUpgrade === 'function' ? cloudNineUpgrade(tier) : undefined),
  wild_heart: (tier, t) => { if (t) rollExtraRanks(t, '_heartRanks', BAL.wild_heart.extra_ranks, rkSet('wild_heart')); },
  patient_rulers: (tier, t) => { if (t) rollExtraRanks(t, '_prRanks', BAL.patient_rulers.extra_ranks, rkSet('patient_rulers')); },
  critical: (tier, t) => { if (t && BAL.critical.extra_family && !t._critFamily) t._critFamily = Math.random() < 0.5 ? 'set' : 'run'; },
  perfect_timing: () => { if (BAL.perfect_timing.extra_line && typeof markExtraLine === 'function') markExtraLine('perfect_timing'); },
  // r646: the line Tricks' 5th improvement marks a second line (js/scoring.js markExtraLine)
  short_circuit:          () => { if (BAL.short_circuit.line2 && typeof markExtraLine === 'function') markExtraLine('short_circuit'); },
  advanced_interrogation: () => { if (BAL.advanced_interrogation.line2 && typeof markExtraLine === 'function') markExtraLine('advanced_interrogation'); },
  right_place_time:       () => { if (BAL.right_place_time.flat_pips2 && typeof markExtraLine === 'function') markExtraLine('right_place_time'); },
  lidar:                  () => { if (BAL.lidar.extra_line && typeof markExtraLine === 'function') markExtraLine('lidar'); },
  line_xpips:    () => { if (BAL.line_xpips.line2 && typeof markExtraLine === 'function') markExtraLine('line_xpips'); },
  line_xmult:    () => { if (BAL.line_xmult.line2 && typeof markExtraLine === 'function') markExtraLine('line_xmult'); },
  obligatory:    () => { if (BAL.obligatory.chance2 && typeof markExtraLine === 'function') markExtraLine('obligatory'); },
  suggestive:    () => { if (BAL.suggestive.chance2 && typeof markExtraLine === 'function') markExtraLine('suggestive'); },
  coin_sword:    () => { if (BAL.coin_sword.line2 && typeof markExtraLine === 'function') markExtraLine('coin_sword'); },
  assembly_line: () => { if (BAL.assembly_line.lines > 1 && typeof markExtraLine === 'function') markExtraLine('assembly_line'); },
  // r739 (owner): every Sleight improvement refills its charges (sleightRefillAll, from improveEntity).
  // Fresh Start improves twice: the 1st jumps to tier 3 (no cost), the 2nd to tier 5 (the played pile too).
  dazed: tier => { if (tier === 1 || tier === 2) return 3; if (tier === 4) return 5; },
  // The 5th improvement of these four is a role change: the Sleight leaves the run as a Knack (js/sleight-roles.js).
  rule_faces: tier => { if (tier >= 5 && typeof sleightRoleChange === 'function') sleightRoleChange('rule_faces'); },
  fight_power: tier => { if (tier >= 5 && typeof sleightRoleChange === 'function') sleightRoleChange('fight_power'); },
  the_wanderer: tier => { if (tier >= 5 && typeof sleightRoleChange === 'function') sleightRoleChange('the_wanderer'); },
  the_ringer: tier => { if (tier >= 5 && typeof sleightRoleChange === 'function') sleightRoleChange('the_ringer'); },
  yoked: tier => { yokedImprove(tier); },
};
// r739 (owner): improving a Sleight refills every owned copy to its cap (a Floater
// that is this Sleight right now included), and a spent copy lying dormant wakes.
// A timed Sleight (Fight the Power, Stopwatch) also gets its part-spent charge back.
function sleightRefillAll(id) {
  if (typeof allOwnedSleightCards !== 'function' || !SLEIGHT_POOL.some(s => s.id === id)) return;
  allOwnedSleightCards().forEach(c => {
    if (c.sleightId !== id || typeof c._usesLeft !== 'number') return;
    const cap = sleightCapOf(c);
    if (cap != null) c._usesLeft = Math.max(c._usesLeft, cap);
    c._chargeSecsUsed = 0;
  });
}
// `n` distinct ranks, none in `not`, kept on the Trick under `key` (rolled once
// per count, so an earlier roll stays when the count grows).
function rollExtraRanks(t, key, n, not) {
  const have = t[key] || [];
  if (have.length >= n) { if (have.length > n) t[key] = have.slice(0, n); return; }
  const pool = Object.keys(RANK_ORDER).filter(r => RANK_ORDER[r] >= 1 && RANK_ORDER[r] <= 13 && r !== '1' && !not.includes(r) && !have.includes(r));
  while (have.length < n && pool.length) have.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  t[key] = have;
}
function ownedTrickObj(id) {
  // r676: Temp (js/changing.js) holds its form's rolled state while it is that form.
  return (typeof trickTray !== 'undefined' && trickTray.find(t => t && t.id === id)) || (typeof changelingFor === 'function' && changelingFor(id)) || null;
}

// Pristine BAL, captured at load before anything can have improved. One level
// deep is enough - every BAL entry is a flat object of numbers.
const BAL_BASE = {};
for (const id in BAL) { if (BAL[id] && typeof BAL[id] === 'object') BAL_BASE[id] = Object.assign({}, BAL[id]); }

// ── Descriptions that are not generated ─────────────────────────────────────
// Only 91 of the 196 entities carrying tuning numbers have a DESC_TEMPLATES
// entry; the other 105 have their description typed out in the data file with
// the number written into the sentence. Those would improve SILENTLY - Enriched
// would score +80 pips while still reading "Flushes score +40 pips", which is
// worse than not improving at all, because the sheet in front of the player
// would be wrong.
//
// So for those, the number is substituted into the printed text. Only a base
// value that appears EXACTLY ONCE is touched: "Sets score +3 mult per card in
// the largest set" has one 3, but a description mentioning its number twice (or
// mentioning another number equal to it) cannot be rewritten safely and is left
// alone rather than guessed at. Measured: 86 of the 105 rewrite cleanly, 10 are
// ambiguous and 9 never print their number at all.
//
// Always rewritten from the PRISTINE text, never from the last rewrite, or two
// improvements in a row would compound the substitution.
const DESC_BASE = {};
function captureDescBase() {
  [typeof TRICK_POOL !== 'undefined' ? TRICK_POOL : [],
   typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [],
   typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []].forEach(p =>
     p.forEach(e => { if (e && e.desc != null && DESC_BASE[e.id] == null) DESC_BASE[e.id] = e.desc; }));
}

// A number, not part of a longer number. Lookbehind is supported everywhere the
// game runs (the CRT shell is already ES2020+).
function _numRe(v) { return new RegExp('(?<![0-9.])' + String(v).replace('.', '\\.') + '(?![0-9.])', 'g'); }

function rewriteDescForTier(e) {
  const base = DESC_BASE[e.id];
  if (base == null) return;
  const plan = improveStepsFor(e.id), src = BAL_BASE[e.id];
  if (!plan || !src) return;
  let out = base;
  for (const k in plan) {
    const from = src[k], to = BAL[e.id][k];
    if (from === to) continue;
    const hits = base.match(_numRe(from));
    if (!hits || hits.length !== 1) continue;   // ambiguous - leave the sentence alone
    out = out.replace(_numRe(from), String(to));
  }
  e.desc = out;
}

// id -> tier. Per run; in SAVE_VARS.
let entityTier = {};
function entityTierOf(id) { const t = (entityTier && entityTier[id]) || 0; return t ? Math.min(t, improveMaxTier(id)) : 0; }   // r908: a saved Trick at the old v6 reads v5

// Every id the player can actually own. Rebuilt on demand rather than cached,
// because the mode entity filter rewrites TRICK_POOL in place at startGame.
function improvableIds() {
  const out = new Set();
  // r831: every Trick row, not the offer pool: a Trick the pool leaves out (locked here, a tour's
  // grant) still takes its ladder when it is owned.
  [typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : (typeof TRICK_POOL !== 'undefined' ? TRICK_POOL : []),
   typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [],
   typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []].forEach(p => p.forEach(e => out.add(e.id)));
  return out;
}

// What one improvement adds to each of an entity's numbers, and how.
// Returns { param: [step, isMultiplier] } or null when nothing on it can grow.
function improveStepsFor(id) {
  const base = BAL_BASE[id];
  if (!base) return null;
  const over = IMPROVE_STEP[id];
  const out = {};
  for (const k in base) {
    const v = base[k];
    if (typeof v !== 'number') continue;
    if (over) { if (!(k in over)) continue; out[k] = [over[k], IMPROVE_MUL.has(k)]; continue; }
    if (IMPROVE_ADD.has(k)) out[k] = [v, false];
    else if (IMPROVE_MUL.has(k)) out[k] = [v - 1, true];
  }
  return Object.keys(out).length ? out : null;
}

// True when improving this entity would actually change a number.
function canImprove(id) { return (!!IMPROVE_PLAN[id] || !!improveStepsFor(id)) && entityTierOf(id) < improveMaxTier(id); }

// Recompute every entity's numbers from the pristine table. Called whenever a
// tier changes, and on restore.
function applyEntityTiers() {
  const ids = improvableIds();
  ids.forEach(id => {
    const base = BAL_BASE[id];
    if (!base || !BAL[id]) return;
    const row   = improvePlanTier(id, entityTierOf(id));   // r908: the ladder row this tier reads
    const steps = improveSteps(row);
    const plan  = improveStepsFor(id);
    for (const k in base) BAL[id][k] = base[k];          // reset first, so a tier can go down
    if (IMPROVE_PLAN[id]) {                               // r624: a ladder of its own, no generic step
      const v = IMPROVE_PLAN[id](row);
      for (const k in v) if (v[k] !== undefined) BAL[id][k] = typeof v[k] === 'number' ? Math.round(v[k] * 1000) / 1000 : v[k];
      return;
    }
    if (!steps || !plan) return;
    for (const k in plan) {
      const [step] = plan[k];
      BAL[id][k] = Math.round((base[k] + step * steps) * 1000) / 1000;
    }
  });
  // r749: Attention to Detail scales card-condition Tricks after the tiers (js/protocols.js).
  if (typeof detailApply === 'function') detailApply();
  // Descriptions are generated from BAL, so an improved entity states its real
  // number with no per-entity string anywhere.
  if (typeof applyBalDescriptions === 'function') applyBalDescriptions();
  // applyBalDescriptions only rewrites the 91 templated entities. The rest keep
  // whatever string they were last given, so they are restored from pristine and
  // then re-substituted - which also puts a de-improved entity back correctly.
  [typeof TRICK_POOL !== 'undefined' ? TRICK_POOL : [],
   typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [],
   typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []].forEach(p => p.forEach(e => {
     if (e) v6NameApply(e);
     if (!e || !BAL_BASE[e.id]) return;
     if (typeof DESC_TEMPLATES !== 'undefined' && DESC_TEMPLATES[e.id]) return;  // generated already
     if (DESC_BASE[e.id] == null) return;
     if (!entityTierOf(e.id) && !(typeof detailBoosted === 'function' && detailBoosted(e.id))) { e.desc = DESC_BASE[e.id]; return; }
     rewriteDescForTier(e);
  }));
  flowWordApply();
  syncOwnedEntityDescs();
}

// r814 (owner): in Flow the clock cards measure the QUARTER (clockElapsed, js/hand-detect.js),
// so their sentences say so. Phrase-based, so a fused Trick that carries one is covered too.
// Reversible: the level wording is kept on the row (`_lvDesc`) and put back outside Flow.
const FLOW_QUARTER_PHRASES = [
  [/\b(elapsed|paused|rewound) this level\b/g, '$1 this quarter'],
  [/\bthird of (the|a) level\b/g, 'third of $1 quarter'],
  [/\b(half|two thirds)\]\]\]\] of the level\b/g, '$1]]]] of the quarter'],
  [/\bof the level pay\b/g, 'of the quarter pay'],
  [/\bremaining level time\b/g, 'remaining quarter time'],
  [/\bseconds of a level\b/g, 'seconds of a quarter'],
];
function flowWordApply() {
  const flow = typeof flowActive === 'function' && flowActive();
  [typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : [],
   typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [],
   typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []].forEach(p => p.forEach(e => {
    if (!e || typeof e.desc !== 'string') return;
    const base = (e._qDesc != null && e.desc === e._qDesc) ? e._lvDesc : e.desc;   // a regenerated sentence replaces the old base
    let d = base;
    if (flow) for (const [re, to] of FLOW_QUARTER_PHRASES) d = d.replace(re, to);
    // r831: a sentence may carry its Flow number as "(÷ 3 in Flow)": Flow reads that number, elsewhere it goes.
    d = flow ? d.replace(/÷ [\d.]+ \(÷ ([\d.]+) in Flow\)/g, '÷ $1') : d.replace(/ \(÷ [\d.]+ in Flow\)/g, '');
    if (typeof lettersPhrase === 'function') d = lettersPhrase(e, d);   // r897: a Letters run reads ranks as letters
    if (d === base) { if (e._qDesc != null) { e.desc = base; delete e._qDesc; delete e._lvDesc; } return; }
    e._lvDesc = base; e._qDesc = d; e.desc = d;
  }));
}

// V6 names (r635, owner; js/data/v6-names.js): at tier 5 an entity listed there
// takes its v6 name, below it the base name (captured the first time it is seen,
// so a later rename in the pool row is still the base).
const NAME_BASE = {};
function v6NameApply(e) {
  if (typeof V6_NAMES === 'undefined' || !V6_NAMES[e.id]) return;
  if (!(e.id in NAME_BASE)) NAME_BASE[e.id] = e.name;
  e.name = entityTierOf(e.id) >= improveMaxTier(e.id) ? V6_NAMES[e.id] : NAME_BASE[e.id];   // r908: the top version's name (a Trick's v5)
}

// The pools hold the canonical entity; what the player OWNS are copies made at
// grant time ({...pick}), so a regenerated desc has to be pushed onto them or
// the tray and the Knack row keep quoting the pre-improvement number.
function syncOwnedEntityDescs() {
  const from = id => {
    for (const p of [typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : (typeof TRICK_POOL !== 'undefined' ? TRICK_POOL : []),   // r831: every row
                     typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [],
                     typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []]) {
      const hit = p.find(e => e.id === id);
      if (hit) return hit;
    }
    return null;
  };
  [typeof acquiredTricks !== 'undefined' ? acquiredTricks : [],
   typeof trickTray      !== 'undefined' ? trickTray      : [],
   typeof acquiredKnacks !== 'undefined' ? acquiredKnacks : []].forEach(list => {
    // The name too (r561): a renamed entity in a saved run shows its current name.
    (list || []).forEach(e => {
      if (e && e.id === 'changeling' && typeof changelingDescApply === 'function') { changelingDescApply(e); return; }   // r676: Temp prints its form's sentence
      const src = e && from(e.id); if (src && src.desc) e.desc = src.desc; if (src && src.name) e.name = src.name;
      // r646: a marked Trick's description names its line; the regenerated sentence says "a marked row or column"
      // again, so the label is put back from the registry (it used to be lost at every improvement).
      if (e && e._posAxis != null && typeof positionDescApply === 'function') { e._posDescBase = e.desc; positionDescApply(e); }
      if (typeof rkDescApply === 'function') rkDescApply(e);   // r698: ranks rechosen at the Editor
    });
  });
}

// Raise one entity's tier. Returns the new tier, or 0 when nothing happened.
function improveEntity(id) {
  if (!canImprove(id)) return 0;
  const _was = entityTierOf(id), _descWas = _impDescOf(id);
  entityTier[id] = _was + 1;
  applyEntityTiers();
  // r625: a hook may jump the tier (Straight Shot, Undue Influence) or roll
  // something onto the owned Trick; the tiers are applied again after a jump.
  const hook = IMPROVE_HOOKS[id];
  if (hook) {
    // r908: a hook is given the ladder ROW (a Trick's v5 is row 5), and a jump it returns is a row.
    const jump = hook(improvePlanTier(id, entityTier[id]), ownedTrickObj(id));
    if (typeof jump === 'number' && improveRowTier(id, jump) > entityTier[id]) { entityTier[id] = improveRowTier(id, jump); applyEntityTiers(); hook(improvePlanTier(id, entityTier[id]), ownedTrickObj(id)); }
  }
  sleightRefillAll(id);   // r739: a Sleight's improvement refills it
  improveRepaintArt();
  if (typeof ulBump === 'function') ulBump('improves');   // r706
  // r627: the improvement animation (js/improve-anim.js) plays from a queue, so a
  // many-tiered grant is one scene and a sequence can hold it until its end.
  if (typeof improveAnimNote === 'function') improveAnimNote(id, _was, entityTier[id], _descWas, _impDescOf(id));
  markTierSeen(id, entityTier[id]);   // r651: every tier reached is logged; Builds shows only reached tiers
  return entityTier[id];
}
// The printed sentence of an entity as the player sees it (the owned copy, else the pool's).
function _impDescOf(id) {
  const o = (typeof ownedTrickObj === 'function' && ownedTrickObj(id))
    || (typeof acquiredKnacks !== 'undefined' && acquiredKnacks.find(k => k && k.id === id));
  if (o && o.desc) return o.desc;
  for (const p of [typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : [], typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [], typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []]) {
    const e = p.find(x => x && x.id === id); if (e) return e.desc || '';
  }
  return '';
}

// Tiers the player has REACHED, across runs (r634, owner): the Builds screen
// prints an entity's v2 to v5 freely and its v6 only once it has been taken
// there in a run. A collection log like js/discovery.js, not run state.
const TIER_SEEN_KEY = 'lethe.tierSeen.v1';
let _tierSeen = null;
function _tierSeenMap() {
  if (_tierSeen) return _tierSeen;
  try { _tierSeen = JSON.parse(localStorage.getItem(TIER_SEEN_KEY) || '{}') || {}; } catch (e) { _tierSeen = {}; }
  return _tierSeen;
}
function markTierSeen(id, tier) {
  const m = _tierSeenMap();
  if ((m[id] || 0) >= tier) return;
  m[id] = tier;
  try { localStorage.setItem(TIER_SEEN_KEY, JSON.stringify(m)); } catch (e) {}
}
function improveTierSeen(id, tier) { return (_tierSeenMap()[id] || 0) >= tier; }

// THE ART FOLLOWS THE TIER AT ONCE (r612, owner). The tray chips carry the tier's
// bands and badge, and they were only redrawn by callers that remembered to (the
// reward grid did; the shop, events, Flow's improve step and the Review state did
// not), so an improved Trick kept its old art until something else repainted the
// tray. Every improve and downgrade now repaints here. Coalesced to one paint per
// task, so a multi-step grant (The Draw) still paints once, before the next frame.
let _improveRepaintQueued = false;
function improveRepaintArt() {
  if (_improveRepaintQueued) return;
  _improveRepaintQueued = true;
  queueMicrotask(() => {
    _improveRepaintQueued = false;
    if (typeof renderTrickTray === 'function') renderTrickTray();
    if (typeof updateKnackList === 'function') updateKnackList();
    if (typeof sleightBoardRetier === 'function') sleightBoardRetier();   // r613: board Sleights wear bands
  });
}

// Knock one tier OFF. The counterpart to improveEntity, and the first thing in
// the game that can move a tier down (the Review card state's idle half). It
// goes through applyEntityTiers exactly as improveEntity does, so BAL is
// rewritten and the printed description follows the number back down - a Trick
// that silently kept quoting its improved value would be worse than not
// downgrading at all. Floors at 0; returns the new tier. r671: opts.anim plays the
// improvement scene in reverse (a failed challenge takes an improvement back).
function downgradeEntity(id, opts) {
  const cur = entityTierOf(id);
  if (cur <= 0) return 0;
  const _descWas = _impDescOf(id);
  entityTier[id] = cur - 1;
  applyEntityTiers();
  if (typeof chgSyncTiers === 'function') chgSyncTiers(id);   // r676: Temp / Floater pass the tier to their form
  if (typeof syncOwnedEntityDescs === 'function') syncOwnedEntityDescs();
  improveRepaintArt();
  if (opts && opts.anim && typeof improveAnimNote === 'function') improveAnimNote(id, cur, entityTier[id], _descWas, _impDescOf(id));
  return entityTier[id];
}

function resetEntityTiers() { entityTier = {}; applyEntityTiers(); }

// ── Which of your entities gets improved ─────────────────────────────────────
// Owned, improvable, not already maxed. Drawn through the SHARED rarity draw
// (pickEntityByRarity, js/luck.js), so it reads the same probability table as
// every other entity draw and Luck tilts it the same way. Owning three commons
// and one rare therefore favours a common twice over: once because there are
// three of them, and again because the table itself leans common.
function ownedImprovable(type) {
  const rar = e => e.tier || e.rarity || 'common';
  let list = [];
  if (type === 'trick')   list = trickTray;
  if (type === 'knack')   list = (typeof acquiredKnacks !== 'undefined' ? acquiredKnacks : []) || [];
  if (type === 'sleight') list = (typeof allOwnedSleightCards === 'function')
      ? dedupeById(allOwnedSleightCards().map(c => c._floater ? SLEIGHT_POOL.find(d => d.id === 'floater') : (typeof sleightDef === 'function' ? sleightDef(c) : null)).filter(Boolean))
      : [];
  return list.filter(e => e && canImprove(e.id)).map(e => ({ id: e.id, name: e.name, rarity: rar(e) }));
}

function dedupeById(list) {
  const seen = new Set(), out = [];
  list.forEach(e => { if (e && !seen.has(e.id)) { seen.add(e.id); out.push(e); } });
  return out;
}

function pickImproveTarget(type) {
  const pool = ownedImprovable(type);
  if (!pool.length) return null;
  if (typeof pickEntityByRarity === 'function') {
    const hit = pickEntityByRarity(pool, e => e.rarity, IMPROVE_TIER_W);
    if (hit) return hit;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

// What one more improvement would read as, without leaving anything changed.
// Temporarily bumping and restoring is safe here: applyEntityTiers is pure over
// entityTier + BAL_BASE, and JS is single-threaded so nothing observes the gap.
// steps (r752): how many improvements ahead to read (Spin to Improve gives two).
function improvePreview(id, steps) {
  const src = () => {
    for (const p of [typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : (typeof TRICK_POOL !== 'undefined' ? TRICK_POOL : []),   // r831: every row
                     typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [],
                     typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []]) {
      const hit = p.find(e => e.id === id);
      if (hit) return hit;
    }
    return null;
  };
  const e = src();
  if (!e) return null;
  const before = e.desc, was = entityTierOf(id);
  if (!canImprove(id)) return { before, after: before, tier: was };
  const to = Math.min(improveMaxTier(id), was + Math.max(1, steps || 1));
  entityTier[id] = to;
  applyEntityTiers();
  const after = src().desc;
  entityTier[id] = was;
  applyEntityTiers();
  return { before, after, tier: to };
}

// ── THE DELTA, IN ONE SENTENCE (r281) ───────────────────────────────────────
// An improve offer used to print the WHOLE description TWICE - the old one, an
// arrow, the new one. On a 120px reward tile that is two paragraphs of nearly
// identical prose with the one thing that actually changed buried in the middle
// of each. Owner's call: print the sentence ONCE and mark the number that moves
// where it stands, "+5 (-> +10)".
//
// IT WORKS BECAUSE THE TWO SENTENCES ARE THE SAME SENTENCE. applyBalDescriptions
// regenerates `desc` from BAL through one template, and the typed descriptions
// are rewritten by substituting the number into the pristine text - so before
// and after are word-for-word identical apart from their numbers. Splitting both
// on digit runs and walking them in parallel therefore pairs each number with
// its counterpart.
//
// IF THAT STOPS BEING TRUE THE WALK BAILS AND RETURNS null, and every caller
// falls back to printing both descriptions. A different number COUNT, or any
// difference in the words between two numbers - a template that rewords itself,
// a hand-typed sentence that says "double" at one tier and "triple" at the next
// - means we are not looking at one sentence with a number in it, and a delta
// drawn over two different sentences would be a lie the player cannot check.
const _IMP_NUM_SPLIT = /(\d+(?:\.\d+)?)/;

// The sign or multiplier glued to a number reads as PART of the number, so it
// has to travel with it: "+5", "x1.5", "+x0.75", "2x", "25%", "3s". Left behind,
// the parenthetical says "5 (-> 10)" next to a stranded +.
function _impIsMulCh(ch) { return ch === '×' || ch === 'x' || ch === 'X'; }
function _impTakePrefix(lit) {
  let i = lit.length, pre = '';
  // A bare x is only a multiplier when it is not the tail of a word ("max 60s").
  if (i > 0 && _impIsMulCh(lit[i - 1]) &&
      (lit[i - 1] === '×' || !/[A-Za-z]/.test(lit[i - 2] || ''))) { pre = lit[i - 1] + pre; i--; }
  // ...and a sign is only a sign when it is not the dash of a range ("3-5").
  if (i > 0 && (lit[i - 1] === '+' || lit[i - 1] === '-') && !/\d/.test(lit[i - 2] || '')) { pre = lit[i - 1] + pre; i--; }
  return [lit.slice(0, i), pre];
}
function _impTakeSuffix(lit) {
  const c = lit[0];
  if (c === '%' || c === '×') return [c, lit.slice(1)];
  // "2x mult" / "3s of clock" - but never "15 seconds", where the s opens a word.
  if ((c === 'x' || c === 'X' || c === 's') && !/[A-Za-z]/.test(lit[1] || '')) return [c, lit.slice(1)];
  return ['', lit];
}

// The description, once, with every number that moves marked in place.
// Returns null when the two are not the same sentence - see above.
function improveDeltaHTML(before, after) {
  const a = before == null ? '' : String(before);
  const b = after  == null ? '' : String(after);
  if (!a || a === b) return null;
  const pa = a.split(_IMP_NUM_SPLIT), pb = b.split(_IMP_NUM_SPLIT);
  if (pa.length !== pb.length) return null;

  const lits = [], nums = [], numsB = [];
  for (let i = 0; i < pa.length; i++) {
    if (i % 2 === 0) { if (pa[i] !== pb[i]) return null; lits.push(pa[i]); }
    else { nums.push(pa[i]); numsB.push(pb[i]); }
  }
  const marks = [];
  let moved = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === numsB[i]) { marks.push(null); continue; }
    // Left to right, and the two takes work on OPPOSITE ends of a literal, so a
    // literal sitting between two changed numbers can safely give up both.
    const pre = _impTakePrefix(lits[i]);
    lits[i] = pre[0];
    const suf = _impTakeSuffix(lits[i + 1]);
    lits[i + 1] = suf[1];
    marks.push({ pre: pre[1], suf: suf[0] });
    moved++;
  }
  if (!moved) return null;

  let out = lits[0];
  for (let i = 0; i < nums.length; i++) {
    const m = marks[i];
    out += m
      ? `<b class="imp-was">${m.pre}${nums[i]}${m.suf}</b> <b class="imp-now">(→ ${m.pre}${numsB[i]}${m.suf})</b>`
      : nums[i];
    out += lits[i + 1];
  }
  return out;
}

// What an improve offer should print: the sentence with its deltas marked, or
// null when that cannot be done honestly. One helper so the reward grid, the
// shop, the events and the dev panel cannot drift apart on the fallback.
function improveDeltaFor(id) {
  const pv = (typeof improvePreview === 'function') ? improvePreview(id) : null;
  if (!pv || pv.after === pv.before) return null;
  return improveDeltaHTML(pv.before, pv.after);
}


// Snapshot the printed text before anything can have improved. balance.js has
// already run applyBalDescriptions() by the time this file loads, so what is
// captured here is the real base wording for both templated and typed entities.
captureDescBase();

// r767: a Trick's display name by id: the owned copy (so a v6 name shows), else the pool row.
// Notices and preview labels read this, never a typed name, so a rename lands everywhere.
function trickNameOf(id) {
  const o = ownedTrickObj(id);
  if (o && o.name) return o.name;
  const p = (typeof TRICK_POOL_ALL !== 'undefined') && TRICK_POOL_ALL.find(t => t.id === id);
  return p ? p.name : id;
}
