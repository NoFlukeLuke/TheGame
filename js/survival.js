// ══════════════════════════════════════════════
// SURVIVAL MODE (r131+)
// ══════════════════════════════════════════════
// Endless escalating-goals poker. Clearing a round's goal shows an on-brand
// PICK-OF-THREE drawn from EVERY entity pool (Tricks, Sleights, Knacks, Limits);
// there is no reward grid and no node/act structure. A shop is available on
// demand from the coins chip for 5 coins. Bosses arrive every 8 clears (stage 2).
//
// Self-contained like js/match3.js: survivalActive() gates
// everything and the hooks in the shared engine are one-liners.

// True for BOTH survival flavours. Flow (js/flow-mode.js) is Survival with the round
// clock removed, and it reuses this whole file - the pick-of-three, the reward grants,
// the on-demand Mart, the boss reward and the 5-boss completion screen. Anything that
// must differ asks flowActive() specifically.
// Flag-based, not an id list (r234). A mode synthesized by the dev picker opts
// into this whole package - the pick-of-three loop, the endless structure, the
// score carry-over, the entity bans - by carrying `survival: true`, exactly as
// Survival and Flow now do. An id list could never see it.
function survivalActive() { return !!ACTIVE_MODE && ACTIVE_MODE.survival === true; }

// ── Tunables (all easy to change) ──
const SURVIVAL_ROUND_SECONDS = 120;   // 2-minute rounds (owner request; was 3)
const SURVIVAL_BASE_GOAL     = 900;   // first goal (lower than Classic's; both rose 20% with the r178 hand retune)
// r278: Survival's growth decoupled from Classic's GOAL_SCALE. The 5th boss
// lands around level 25-30 (a boss every 300s of live play, 120s rounds), and
// at 30%+ per level nothing reaches that deep: the bot sweep measured 0-1 wins
// in 100 at 30-35% against 22 in 100 at 22%. 25% keeps the endgame reachable
// while the last stretch still bites.
const SURVIVAL_GOAL_SCALE    = 1.25;
const SURVIVAL_GOAL_ROUND_TO = 50;    // goal rounding step (500 would snap 750 → 1000)
// Endless (post-run) scaling: the per-level GROWTH accelerates 65%, i.e. Classic's
// +35%/level becomes +57.75%/level. Applied only after the 5-boss run is continued.
const SURVIVAL_ENDLESS_ACCEL = 1.65;
const SURVIVAL_LEVEL_COINS   = 5;     // flat coins per goal cleared (r557, owner: Flow needs more cash; was 3)
const SURVIVAL_COINS_PER_10S = 1;     // + this per EFFICIENCY_SECONDS_PER_COIN left on the goal timer
                                      // (the constant is shared with the payout's Efficiency line - js/data/cards.js)
const SURVIVAL_SHOP_COST     = 5;     // coins to open the shop from the pick screen
const SURVIVAL_BOSS_EVERY_SECONDS = 300; // a boss arrives every 5 minutes of play
const SURVIVAL_BOSS_COUNT     = 4;    // run "completes" after this many bosses beaten (r484: 4, one per QRL quarter)
const SURVIVAL_BOSS_TIME_CAP  = 180;  // banked leftover time feeding the boss, capped
const SURVIVAL_BOSS_MIN_TIME  = 30;   // floor so a low bank can't hand an unwinnable boss
// Rerolls are a CARRY-OVER POOL (owner spec): 3 at run start, +2 per boss beaten.
// They do NOT refresh each level; unspent ones roll forward to the next reward.
// SHARED WITH THE SCHEDULE'S PICK since r282 - the pool, its price ladder and the
// Reroll tile all live in js/grid-pick.js (PICK_REROLLS_*, pickReroll*).
// Entities that only do something in the reward grid. Filtered out of every pool
// wherever the mode has no reward grid ACCESS - which is a property of the mode,
// not a synonym for survivalActive(): Poker Squares, Match-3 and Dominoes have no
// reward grid either, and the shop/offer paths they share all route through
// survivalEntityBanned. (The rare reward-grid PICK OFFER below does not un-ban
// these - a grid one pick in several hundred is still a dead slot for a Trick
// whose whole effect is "each reward grid".)
const SURVIVAL_BANNED_ENTITIES = new Set(['greedy_boi', 'more_better']);   // rain_check pays on a skipped pick since r362
// "This mode never opens a reward grid." The pick-of-three loop (Survival, Flow,
// a picker-built pick3 run), plus the non-poker loops. Classic/Guided/Schedule/
// Crunch all reach one, so they keep the reward-grid entities.
function modeHasNoRewardGrid() {
  if (survivalActive()) return true;
  if (typeof squaresActive === 'function' && squaresActive()) return true;
  if (typeof match3Active === 'function' && match3Active()) return true;
  return false;
}
// A reward grid after every cleared round: the act modes, minus Guided (a grid
// is a bought slot) and the Schedule (a grid is an occasional obligation).
function modeHasFrequentRewardGrid() {
  if (modeHasNoRewardGrid()) return false;
  if (typeof isActMode === 'function' && !isActMode()) return false;
  if (typeof ACTIVE_MODE !== 'undefined' && ACTIVE_MODE && ACTIVE_MODE.guided) return false;
  if (typeof mapActive === 'function' && mapActive()) return false;
  return true;
}
// Pick-3 draw weights. Trick:sleight:knack follow the Schedule pick's 60/25/15
// ratio (GUIDED_PICK_WEIGHTS, r287 - owner's numbers); limits keep roughly the
// share they had, since the guided table has no limit type at all. Guarantee
// below overrides droughts.
const SURVIVAL_PICK_WEIGHTS  = { trick: 53, sleight: 22, knack: 13, limit: 12, event: 2 };   // r795: event, 2 in 102
// ── The STANDARD REWARD GRID as a pick offer (owner spec) ────────────────────
// Weighted like a single rare Trick, literally: it is injected into the TRICK
// pool at tier 'rare', so its chance of showing is exactly one rare Trick's -
// the type roll x the rare-tier roll x one uniform slot among the rare Tricks.
// That is deliberately very rare. Choosing it opens the ordinary reward grid
// (rewardGridContext 'survival'), whose close runs the level-up exactly as a
// picked entity would - see survivalChoose and finishSurvival.
const SURVIVAL_GRID_OFFER = {
  id: '_pick_reward_grid', _gridPick: true, tier: 'rare',
  name: gridName('reward', { bare: true }),
  desc: `Open ${gridName('reward', { a: true })}: pick a connected path of tiles and take everything on it.`,
};
// Guarantee: at least one Limit AND one Knack option every 4 levels. When a type
// has not been OFFERED for this many levels, force it into the next initial draw.
const SURVIVAL_GUARANTEE_GAP = 3;     // 0,1,2 dry → force on the 4th (gap>=3)

// Tricks that stack, so they may be offered even when already owned (mirrors pickTrickOptions).
const SURVIVAL_STACKABLE_TRICKS = ['rich_soil','rowcol_triple_pips','rowcol_mult','rowcol_retrigger','rowcol_perm_double'];

// ── Per-run state ──
let survivalBossTimeBank      = 0;   // leftover seconds accumulated toward the next boss
let survivalLevelsSinceLimit  = 99;  // start high so the first few levels can front-load a Limit
let survivalLevelsSinceKnack  = 99;
let survivalPickOffered       = null; // the 3 options currently shown
let survivalBossPending       = false;// next dealt round is a boss (set every 8 clears)
let survivalPickKicker        = 'QUOTA CLEARED'; // header line above the pick (set per context)
let survivalBonusPick         = false;// true while showing the post-boss BONUS pick (no goal cleared)
let svLastOverflow = 0, svLastGoal = 0; // r441: the score over the goal at the last clear, paid as credits
let survivalSkipCarryover     = false;// triggerLevelUp flag: boss-reward round doesn't carry score / pay time-coins
let survivalBossesBeaten      = 0;    // bosses defeated this run
let survivalSecondsToBoss     = SURVIVAL_BOSS_EVERY_SECONDS; // live countdown to the next boss
let survivalEndless           = false;// true after the player continues past the 5-boss run
let survivalGridPickCarry     = false;// the open reward grid came off a goal-cleared pick: keep carry-over

// The round clock length for the active mode. Survival runs shorter rounds; every
// other mode keeps the global ROUND_DURATION. (Used by computeRoundResources and
// the clock-bar fill so both agree.)
// Flow's clock is the 5-minute SESSION clock counting down to the inspection, not a
// round clock - but it is the same variable, so the bar fill and computeRoundResources
// must size against it too.
function currentRoundDuration() {
  // A boss round's length is its window (r205 - the boss runs on this same clock).
  // Survival banks leftover time into it and Flow uses a flat one, so it is not
  // simply the mode's round length, and the clock bar needs the real denominator.
  // r872: Flow's clock is the whole quarter, review included, so its bar keeps one denominator.
  if (typeof flowActive === 'function' && flowActive() && typeof flowQuarterSeconds === 'function') return flowQuarterSeconds();
  if (bossActive) return bossWindowDuration;
  // Overtime (r562): every round length the mode has, once taken (js/overtime.js).
  const _ot = (typeof overtimeLenMult === 'function') ? overtimeLenMult() : 1;
  return _ot === 1 ? modeRoundDuration() : Math.round(modeRoundDuration() * _ot);
}
// The mode's own round length, before Overtime.
function modeRoundDuration() {
  if (typeof flowActive === 'function' && flowActive()) return flowSessionSeconds();
  // Crunch: the clock is the QUARTER's allowance, not a round's. This is what
  // startGame seeds the act bank from and what the clock bar fills against, so
  // both read the one number (js/crunch-mode.js).
  if (typeof crunchActive === 'function' && crunchActive()) return CRUNCH_ACT_SECONDS;
  // A picker-built mode names its own round length, and it is checked BEFORE the
  // survival fallback: a custom pick-of-three run still gets the clock it asked
  // for rather than Survival's 2:00 by virtue of sharing its loop.
  // r727: the difficulty tier takes seconds off every round (Flow's cut is on its
  // session, flowSessionSeconds above; Crunch's quarter bank is left alone).
  // r748: Precision adds a minute to every round (precisionClockBonus, js/protocols.js).
  const _cut = ((typeof difficultyTimeCut === 'function') ? difficultyTimeCut() : 0)
             - ((typeof precisionClockBonus === 'function') ? precisionClockBonus() : 0);
  if (typeof ACTIVE_MODE !== 'undefined' && ACTIVE_MODE && ACTIVE_MODE.clock) return Math.max(30, pickerRoundSeconds() - _cut);
  return Math.max(30, (survivalActive() ? SURVIVAL_ROUND_SECONDS : ROUND_DURATION) - _cut);
}

// Survival's goal curve: same growth rate as Classic from a lower start, and
// rounded to 50 (Classic rounds to 500, which would snap the 750 opener to 1000).
// In endless mode the per-level growth accelerates (see SURVIVAL_ENDLESS_ACCEL);
// levels before the switch keep the normal curve so the jump isn't retroactive.
// The four numbers below come from goalTune() (js/goal-tuning.js), which falls
// back to the constants above unless the dev panel's Goals group has moved them.
// r754 (owner): the curve is a TABLE now (FLOW_GOALS, js/flow-mode.js, read through
// flowGoalBase); survivalBase / survivalGrowth are no longer read. Endless grows
// past its switch level by the table's last step ratio, accelerated as before.
function survivalGoalForLevel(lv) {
  const step  = Math.max(1, goalTune('survivalRoundTo'));
  const from  = Math.min(lv, survivalEndlessFromLevel);
  let g = flowGoalBase(from) * goalTune('globalMult');
  const scale = goalTableRatio(flowGoalTable());
  if (survivalEndless && lv > survivalEndlessFromLevel) {
    const fast = 1 + (scale - 1) * goalTune('endlessAccel');
    g *= Math.pow(fast, lv - survivalEndlessFromLevel);
  }
  if (typeof limitlessGoalMult === 'function') g *= limitlessGoalMult(lv, scale);   // r749: Limitless's back half
  if (typeof difficultyGoalMult === 'function') g *= difficultyGoalMult();   // r728: tiers 7 and 8
  return Math.max(step, Math.round(g / step) * step);
}
let survivalEndlessFromLevel = Infinity; // level at which endless acceleration begins


// Reset per-run state at the start of a Survival game (called from startGame).
function survivalInitRun() {
  survivalBossTimeBank     = 0;
  survivalLevelsSinceLimit = 99;
  survivalLevelsSinceKnack = 99;
  survivalPickOffered      = null;
  survivalBossPending      = false;
  survivalBossesBeaten     = 0;
  survivalSecondsToBoss    = SURVIVAL_BOSS_EVERY_SECONDS;
  survivalEndless          = false;
  survivalEndlessFromLevel = Infinity;
  survivalGridPickCarry    = false;
  svGoalCells              = null;
  if (typeof flowrResetRun === 'function') flowrResetRun();
  bossNumber               = 0;
  bossBag                  = [];
  actBossId                = null;   // Survival/Flow draw at trigger time (r238)
  nextActBossId            = null;
  document.getElementById('stage')?.classList.add('survival-mode');
  updateSurvivalShopBtn();
}

// ══════════════════════════════════════════════
// COIN / TIME / SCORE PAYOUT (called from triggerLevelUp)
// ══════════════════════════════════════════════
// leftover = seconds left on the clock when the goal was cleared. Pays coins and
// banks time toward the next boss. Score carry-over is handled inline in
// triggerLevelUp (overflow above the goal seeds the next round).
function survivalAfterLevelUp(leftover, unspentActions = 0) {
  // Flow: the session clock is NOT spent by clearing a goal (it spans every goal in
  // the 5 minutes), so there is no "leftover" to pay out and no time to bank - its
  // boss runs a fixed window. Flat coins only.
  const _flow = (typeof flowActive === 'function' && flowActive());
  // Survival and Flow skip the payout screen, so the unspent-actions credits
  // (r218) are folded into their own coin step instead - the rule is every mode.
  // r441: Flow pays its own lines (flowLevelPayLines): level clear, the score
  // over the goal, interest, and unused stock only when rerolls are not split.
  const unspent = _flow ? 0 : unspentPayout(unspentActions);
  const gained = unspent + (_flow ? flowLevelPayLines(svLastOverflow, svLastGoal, coins, unspentActions).reduce((t, l) => t + l.amt, 0)
                       : SURVIVAL_LEVEL_COINS + Math.floor(Math.max(0, leftover) / efficiencySecondsPerCoin()) * SURVIVAL_COINS_PER_10S);
  coins += gained;
  updateCoinsUI();
  if (!_flow) survivalBossTimeBank = Math.min(SURVIVAL_BOSS_TIME_CAP, survivalBossTimeBank + Math.max(0, leftover));
  if (gained > 0) noteMessage(`+${creditsTxt(gained)}`, 'var(--c-yellow, #ffce2b)');
}

// Called once per second from the round tick (live play time only - the clock is
// paused during picks, the shop and menus, so this measures real playing time).
// When the 5-minute timer runs out the NEXT dealt round is a boss.
function survivalTickBossClock() {
  // Flow counts down to its boss on the VISIBLE clock (roundSeconds); onRoundEnd
  // fires the inspection at zero. This hidden cadence would be a second, competing
  // boss timer, so it sits out.
  if (typeof flowActive === 'function' && flowActive()) return;
  if (typeof bossesEnabled === 'function' && !bossesEnabled()) return;
  if (!survivalActive() || bossActive || survivalBossPending) return;
  survivalSecondsToBoss--;
  if (survivalSecondsToBoss <= 0) {
    survivalSecondsToBoss = SURVIVAL_BOSS_EVERY_SECONDS;
    survivalBossPending = true;
    showMessage('⚠ BOSS INCOMING', 'var(--red)');
  }
}

// ══════════════════════════════════════════════
// PICK-OF-THREE - option pools & draw
// ══════════════════════════════════════════════
// True for entities whose whole effect is about the reward grid - survival has no
// reward grid, so offering them would be a dead pick. Also used to filter the Mart.
// Also the chokepoint for Flow's own ban list (clock entities in a mode with no round
// clock) - every offer pool already routes through here, so one test covers both.
function survivalEntityBanned(id) {
  // r646: a fused (INSEPARABLE) Trick exists only through its pair, never as an offer.
  if (typeof inseparableDef === 'function' && inseparableDef(id)) return true;
  // r739: a role-change Knack comes only from its Sleight's 5th improvement.
  if (typeof KNACK_POOL !== 'undefined' && KNACK_POOL.some(k => k.id === id && (k.roleOnly || k.startOnly))) return true;   // r749: startOnly
  // r753: a retired Knack or Sleight row is never offered.
  if (typeof KNACK_POOL !== 'undefined' && KNACK_POOL.some(k => k.id === id && k.retired)) return true;
  if (typeof SLEIGHT_POOL !== 'undefined' && SLEIGHT_POOL.some(k => k.id === id && k.retired)) return true;
  // r706: a locked Trick is never offered (js/unlocks.js).
  if (typeof trickLocked === 'function' && trickLocked(id)) return true;
  // r748: a protocol's Knack is locked until a run of that protocol is won, and is
  // never offered inside its own protocol (it would change nothing; js/protocols.js).
  if (typeof protoKnackBanned === 'function' && protoKnackBanned(id)) return true;
  if (id === 'undersight' && typeof undersightBanned === 'function' && undersightBanned()) return true;   // r783
  if (id === 'rewards_member' && typeof rewardsMemberBanned === 'function' && rewardsMemberBanned()) return true;   // r795
  // r727: Free Swaps / Free Discards do nothing at a difficulty where they cost no time.
  if (typeof difficultyOfferBanned === 'function' && difficultyOfferBanned(id)) return true;
  // r741: Stacked has no Focus, no draw pile and no fall; untimed, no clock (js/stack-mode.js).
  if (typeof stkEntityBanned === 'function' && stkEntityBanned(id)) return true;
  // r897: Letters leaves out the entities that need poker ranks, poker hands, kickers or a board search.
  if (typeof lettersEntityBanned === 'function' && lettersEntityBanned(id)) return true;
  // r651: Separation Anxiety is offered only with a fused Trick in the tray.
  if (id === 'separation_anxiety' && !(typeof trickTray !== 'undefined' && trickTray.some(t => t && t.fused))) return true;
  // The reward-grid-only entities are dead picks wherever the MODE never opens
  // a reward grid - the pick-of-three loop, and the non-poker loops too.
  if (modeHasNoRewardGrid() && SURVIVAL_BANNED_ENTITIES.has(id)) return true;
  // More Better (r362) only earns in modes that open a reward grid EVERY round -
  // the Guided crossroads and the Schedule sell grids as occasional stops.
  if (id === 'more_better' && !modeHasFrequentRewardGrid()) return true;
  // r556: the Challenge Dial turns a chance that only Flow and the node modes roll.
  if ((id === 'challenge_dial' || id === 'trophy_case' || id === 'very_rewarding') && typeof crModeHasCards === 'function' && !crModeHasCards()) return true;
  // The clock entities assume a round clock that REFILLS: First Wind measures its
  // grace window against ROUND_DURATION, and Carry Time banks the round's unused
  // seconds. Flow is the shipped mode with neither, and a picker-built run that
  // answered "no limit" is the other - which is why this is asked of the CLOCK
  // (modeHasNoRoundClock) and not of the mode, and why it is no longer behind the
  // survivalActive() early return: a custom no-clock run played on reward grids
  // is not survivalActive() at all.
  // Crunch has a clock that ENDS the round, so modeHasNoRoundClock is false for
  // it - but the question those two entities actually fail is "does the clock
  // refill per round", and Crunch's does not. First Wind measures its grace
  // window against ROUND_DURATION and the act bank opens far above it, so decay
  // would be held off for minutes; Carry Time would bank the same seconds at
  // every level of the quarter.
  const _noRefill = (typeof modeHasNoRoundClock === 'function' && modeHasNoRoundClock())
                 || (typeof crunchActive === 'function' && crunchActive());
  if (_noRefill && typeof FLOW_BANNED_ENTITIES !== 'undefined' && FLOW_BANNED_ENTITIES.has(id)) return true;
  // r578: Stand-In needs wilds in the deck.
  if (id === 'stand_in' && typeof deckWildCount === 'function' && deckWildCount() === 0) return true;
  // r571: one Focus knack at a time (js/focus-knacks.js).
  if (typeof focusKnackOfferBanned === 'function' && focusKnackOfferBanned(id)) return true;
  return false;
}

function survivalBuildPools() {
  const ownedTrick = new Set(acquiredTricks.map(b => b.id));
  const okT = (typeof ownedAllowIds === 'function') ? ownedAllowIds('trick') : new Set();   // r809: Old Tricks
  const tricks = TRICK_POOL.filter(b => !survivalEntityBanned(b.id) && (!ownedTrick.has(b.id) || okT.has(b.id) || SURVIVAL_STACKABLE_TRICKS.includes(b.id)));
  // The reward-grid offer rides the trick pool for its odds (see the const) -
  // APPENDED after the filters, never injected into TRICK_POOL itself, or it
  // would leak into the shop, the reward grid and every other draw.
  tricks.push(SURVIVAL_GRID_OFFER);
  const ownedKnack = new Set(acquiredKnacks.map(k => k.id));
  const okK = (typeof ownedAllowIds === 'function') ? ownedAllowIds('knack') : new Set();
  const knacks = KNACK_POOL.filter(k => knackOfferable(k) && !survivalEntityBanned(k.id) && (!ownedKnack.has(k.id) || okK.has(k.id)));
  const grantedSl = _grantedSleightSet();
  if (typeof ownedAllowIds === 'function') ownedAllowIds('sleight').forEach(id => grantedSl.delete(id));
  const sleights = SLEIGHT_POOL.filter(j => !survivalEntityBanned(j.id) && !grantedSl.has(j.id) && sleightOfferable(j));
  const lims = LIMITS_DEF.filter(d => limits[d.id].current < limits[d.id].max);
  // r795: one event a screen at most (js/event-files.js).
  const _ev = (typeof eventPickEntry === 'function') ? eventPickEntry(typeof FLOWR_EVENT_OUT !== 'undefined' ? FLOWR_EVENT_OUT : null) : null;
  return { trick: tricks, knack: knacks, sleight: sleights, limit: lims, event: _ev ? [_ev] : [] };
}

// Wrap a raw pool entry into a uniform option object the UI + granter understand.
function survivalMakeOption(type, data) {
  const o = _survivalMakeOption(type, data);
  if (o && data && (type === 'trick' || type === 'knack' || type === 'sleight') && typeof ownedHeld === 'function' && ownedHeld(type, data.id)) {
    o.owned = true; o.desc = 'You own this. ' + (o.desc || '');   // r809: Old Tricks
  }
  return o;
}
function _survivalMakeOption(type, data) {
  // The reward-grid offer wears the trick pool's odds but is not a Trick: its
  // own type keeps trickEmoji/injectTrickAfterReward from ever seeing it, and
  // the tile draws a plain icon (gridPickTileHTML's non-entity fallback, the
  // same one a limit takes) rather than a floppy disc it is not.
  if (type === 'trick' && data._gridPick)
    return { type: 'grid', data, id: data.id, name: data.name, icon: '🎁', desc: data.desc,
             tag: tierLabel('trick', 'rare').toUpperCase(), rar: 'rare' };
  if (type === 'trick')   return { type, data, id: data.id, name: shownEntityName(data, 'trick'), icon: (typeof trickEmoji === 'function' ? trickEmoji(data) : '🃏'), desc: deluxeOfferDesc(data.id, data.desc), tag: tierLabel('trick', data.tier).toUpperCase(), rar: data.tier };
  if (type === 'sleight') return { type, data, id: data.id, name: data.name, icon: data.emoji || '🎴', desc: deluxeOfferDesc(data.id, data.desc), tag: tierLabel('sleight', data.rarity).toUpperCase(), rar: data.rarity };
  if (type === 'knack')   return { type, data, id: data.id, name: data.name, icon: data.emoji || '🧿', desc: data.desc, tag: tierLabel('knack', data.rarity).toUpperCase(), rar: data.rarity };
  // Say how much, not just which - Starting Time moves by 15 and Focus Cap by 3,
  // and a card reading only 'Starting Time' promised the same as a +1. See
  // limitDeltaText in js/limits.js, which also handles the clamp near the cap.
  if (type === 'event')   return { type, data, id: data.id, name: eventPickName(data.id), icon: '🎲', desc: eventPickDesc(data.id), tag: 'EVENT', rar: 'rare' };
  if (type === 'limit')   return { type, data, id: data.id, name: `${limitDeltaText(data.id, 1)} ${data.label}`, icon: data.icon || '⬆', desc: data.desc, tag: 'LIMIT BREAK', rar: limitRarity(data) };
  return null;
}

// Pick a random unused entry of `type`; mark it used; return an option (or null).
function survivalDrawOne(type, pools, used) {
  const avail = pools[type].filter(d => !used[type].has(d.id));
  if (!avail.length) return null;
  // r201: SURVIVAL_PICK_WEIGHTS only ever chose the TYPE. Which ENTITY came out
  // was a flat pick, so the pick-of-three ignored rarity entirely.
  // SURVIVAL_PICK_WEIGHTS only ever chose the TYPE; which ENTITY came out was a
  // flat pick, so the pick-of-three ignored rarity (and Luck) entirely.
  const data = (type === 'event') ? avail[0] : (pickEntityByRarity(avail, d => (type === 'trick' ? d.tier : d.rarity) || 'common') || avail[0]);
  used[type].add(data.id);
  return survivalMakeOption(type, data);
}

// Weighted random type among those that still have available entries.
function survivalWeightedType(pools, used) {
  const types = Object.keys(SURVIVAL_PICK_WEIGHTS).filter(t => pools[t].some(d => !used[t].has(d.id)));
  if (!types.length) return null;
  // r741: Dexterous weighs Sleights 4x (dexSleightOfferMult, js/dexterous.js).
  const _w = t => SURVIVAL_PICK_WEIGHTS[t] * (t === 'sleight' && typeof dexSleightOfferMult === 'function' ? dexSleightOfferMult() : 1)
                * (t === 'limit' && typeof limitOfferMult === 'function' ? limitOfferMult() : 1)   // r750: Insatiable (growth_mindset)
                * (t === 'event' && typeof eventOfferMult === 'function' ? eventOfferMult() : 1);   // r795: Rewards Member
  const total = types.reduce((s, t) => s + _w(t), 0);
  let rng = Math.random() * total;
  for (const t of types) { rng -= _w(t); if (rng <= 0) return t; }
  return types[types.length - 1];
}

// Build the 3 options. On the initial level-up draw (isReroll=false) it honours the
// 4-level Limit/Knack guarantee and advances the drought counters; rerolls just
// redraw weighted (the guarantee was already satisfied by the initial offer).
function survivalPickOptions(isReroll) {
  const pools = survivalBuildPools();
  const used  = { trick: new Set(), knack: new Set(), sleight: new Set(), limit: new Set(), event: new Set() };
  const chosen = [];

  // r754: the guarantee and the early-limit guidance are adaptive odds (Settings -> Run).
  const _adapt = (typeof rewardAdaptiveOn !== 'function') || rewardAdaptiveOn();
  if (!isReroll && _adapt) {
    if (survivalLevelsSinceLimit >= SURVIVAL_GUARANTEE_GAP && pools.limit.length) { const o = survivalDrawOne('limit', pools, used); if (o) chosen.push(o); }
    if (survivalLevelsSinceKnack >= SURVIVAL_GUARANTEE_GAP && pools.knack.length) { const o = survivalDrawOne('knack', pools, used); if (o) chosen.push(o); }
    // Early-limit guidance (js/limits.js): while live, one option IS the boosted
    // Selection Size / grid-size limit - it takes a slot the weighted draw would
    // have filled, so nothing stacks.
    const _el = (typeof earlyLimitOfferId === 'function') ? earlyLimitOfferId() : null;
    if (_el && !chosen.some(o => o.type === 'limit' && o.id === _el)) {
      const def = pools.limit.find(d => d.id === _el);
      if (def && !used.limit.has(def.id)) { used.limit.add(def.id); chosen.push(survivalMakeOption('limit', def)); }
    }
  }

  let guard = 0;
  while (chosen.length < pickOfferN() && guard++ < 80) {
    const type = survivalWeightedType(pools, used);
    if (!type) break;
    const o = survivalDrawOne(type, pools, used);
    if (o) chosen.push(o);
  }

  if (!isReroll) {
    survivalLevelsSinceLimit = chosen.some(o => o.type === 'limit') ? 0 : survivalLevelsSinceLimit + 1;
    survivalLevelsSinceKnack = chosen.some(o => o.type === 'knack') ? 0 : survivalLevelsSinceKnack + 1;
  }
  // Shuffle so the guaranteed Limit/Knack aren't always in the same slots.
  return shuffle(chosen);
}

// ══════════════════════════════════════════════
// PICK UI (centred over the frozen board)
// ══════════════════════════════════════════════
function survivalPickOverlay() {
  let el = document.getElementById('survival-pick-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'survival-pick-overlay';
    // r256: the pick IS the board now (js/grid-pick.js) - the head, the three
    // choices and the reroll / peek / breakdown / shop buttons are all TILES in
    // the grid. What is left over here is the breakdown READER (a text list,
    // which is a panel by nature) and the button that brings a peeked pick
    // back. The overlay itself is inert; only those two take pointer events.
    el.innerHTML = `<div id="sv-pick-contrib"></div>
      <button id="sv-peek-restore" onclick="survivalTogglePeek()">CHOOSE ONE &#8250;</button>`;
    // Tap off the list to put it away. The overlay only takes pointer events
    // while .sv-reading is on, so this can never swallow a tile tap otherwise.
    el.addEventListener('pointerdown', e => {
      if (!el.classList.contains('sv-reading')) return;
      if (e.target.closest('#sv-pick-contrib')) return;   // scrolling the list
      survivalHideContrib();
    });
    (document.getElementById('grid-slot') || document.getElementById('stage') || document.body).appendChild(el);
  }
  return el;
}

// Survival's own controls, as the bottom row of the board. Four of them, and
// they fill GP_ACT_COLS exactly: CONFIRM owns the last two cells of that row on
// every grid-pick screen (r280), so a fifth entry here would be sliced off
// rather than drawn. Add one and something has to give.
function survivalPickActions() {
  return [
    pickRerollAction(() => survivalReroll()),
    { icon: '👁', label: 'Peek', sub: 'view grid', onClick: () => survivalTogglePeek() },
    { icon: '📊', label: 'Level', sub: 'breakdown', onClick: () => survivalToggleContrib() },
    { icon: '🛒', label: 'Shop', sub: creditsTxt(SURVIVAL_SHOP_COST), cls: 'gp-act-buy',
      disabled: coins < SURVIVAL_SHOP_COST, onClick: () => survivalOpenShop() },
  ];
}

function survivalRenderPick() {
  survivalPickOverlay();
  // The choices are the shared on-board tiles (js/grid-pick.js): the object,
  // the name and the description, laid into the grid as 2x3 cell tiles with
  // ambience cards above and the controls below. A limit keeps the bare icon -
  // there is no object to show (gridPickTileHTML handles that case).
  const offers = (survivalPickOffered || []).map(opt => ({
    entity: opt.type, id: opt.id, emoji: opt.icon, icon: opt.icon,
    label: opt.name, desc: opt.desc, rarity: opt.rar, tag: opt.tag,
    uses: opt.type === 'sleight'
      ? (opt.data.durability === 'infinite' ? '\u221e' : opt.data.durability + 'x') : undefined,
  }));
  const actions = survivalPickActions();
  // A reroll swaps the offers under a board that is already dealt, so it
  // REDRAWS rather than re-dealing - the cards should not fall in twice for one
  // screen.
  if (typeof gridPickState !== 'undefined' && gridPickState) gridPickRefresh(offers, actions);
  else openGridPick({
    title: survivalPickKicker === 'BOSS DEFEATED' ? 'BOSS REWARD' : 'CHOOSE ONE',
    tone: 'reward', offers, actions,
    onChoose: (i) => survivalChoose(i),
    // r885: Overchoice v6 takes a first reward in place.
    grant: (i) => { const o = (survivalPickOffered || [])[i];
      if (!o || o.owned || !['trick', 'sleight', 'knack', 'limit'].includes(o.type)) return false;
      return survivalGrant(o) === false ? 'no' : true; },
    onSkip: () => survivalSkip(),
  });
}

function survivalUpdateRerollBtn() {
  // The reroll and shop controls are TILES on the board now (r256), so keeping
  // their affordability live is a redraw of the action row rather than a class
  // on a button. Called from js/hud.js, the Mart and the shop whenever credits
  // move while the pick is up.
  if (typeof gridPickState === 'undefined' || !gridPickState) return;
  // A chain step that is not the ordinary pick owns its own action row - stamping
  // survival's four over it would put Peek/Shop on a limits screen (r325).
  if (typeof flowrOwnsScreen === 'function' && flowrOwnsScreen()) {
    if (typeof flowrRefreshActions === 'function') flowrRefreshActions();   // r405
    return;
  }
  gridPickRefresh(null, survivalPickActions());
}

// Show the pick panel beside the preview. Called from the goal dance (after the
// cards fly into the preview) and from the post-boss reward. Does NOT advance the
// level - the deal happens when the player chooses (survivalChoose).
function survivalShowPick(bonus = false, kicker) {
  if (typeof runIsOver === 'function' && runIsOver()) return;   // r817: the run is over
  // Flow's multi-reward chain (js/flow-rewards.js, r325): a goal clear can pay
  // several screens. When it takes over it plays the counter card and shows
  // step 1 itself; the chain's own pick3 step calls back in with a bypass flag.
  // r441: the split reroll budgets come from the stock this round finished with.
  if (!bonus && typeof _flowrBypass !== 'undefined' && !_flowrBypass && typeof flowRrSnapshot === 'function') flowRrSnapshot();
  if (!bonus && typeof flowrMaybeStart === 'function' && flowrMaybeStart()) return;
  animating = false;
  survivalBonusPick = !!bonus;
  survivalPickKicker = kicker || (bonus ? 'BOSS DEFEATED' : 'QUOTA CLEARED');
  pickRerollsNewScreen();              // the PRICE ladder restarts on a new pick
  survivalPickOffered = survivalPickOptions(false);
  if (typeof sfxLevelUp === 'function') sfxLevelUp();
  survivalRenderPick();
  const ov = survivalPickOverlay();
  ov.classList.add('show');
  ov.classList.remove('sv-peek');   // a fresh pick always opens in front
  survivalHideContrib(); // start collapsed
  survivalSyncPickAudio();
  // The goal hand's score panel isn't refreshed by the (skipped) interlude - sync it.
  // r670: the SCORE number itself waits for the tally's climb (dncScoreShown).
  if (typeof updateScoreUI === 'function') updateScoreUI();
}

// ── Contributions breakdown (the payout's Contributions view, surfaced on the pick
//    because survival skips the payout). Reads the live round tally, which is still
//    populated here - triggerLevelUp (which resets it) only runs once you choose. ──
// THE BREAKDOWN IS A READING STATE, NOT A FLOATING PANEL (r282). The pick IS the
// board now (r256), and this list is ~155 stage px tall and centred - so it lay
// straight across the middle of all three option tiles AND took their taps, with
// almost no plate behind it to say it was there. Measured: a tile click under an
// open breakdown never lands.
//
// So opening it OWNS the screen: the overlay takes pointer events and dims the
// board behind an opaque plate, the tiles go inert, and a tap anywhere off the
// list closes it. One thing readable at a time, and one tap back to picking.
function survivalToggleContrib() {
  const panel = document.getElementById('sv-pick-contrib');
  if (!panel) return;
  if (panel.classList.contains('show')) { survivalHideContrib(); return; }
  panel.innerHTML = ((typeof roundContributionRowsHTML === 'function')
    ? roundContributionRowsHTML() : '<div class="contrib-empty">No breakdown.</div>') + flowPayoutRowsHTML();
  panel.classList.add('show');
  document.getElementById('sv-pick-contrib-btn')?.classList.add('sv-open');
  survivalPickOverlay().classList.add('sv-reading');
  document.body.classList.add('gp-reading');
}
// r441: what this level-up will pay, quoted from the same lines it pays.
function flowPayoutRowsHTML() {
  if (!(typeof flowActive === 'function' && flowActive()) || typeof flowLevelPayLines !== 'function') return '';
  if (survivalBonusPick || (typeof flowrBossChain !== 'undefined' && flowrBossChain)) return '';
  const lines = flowLevelPayLines(Math.max(0, score - roundGoal), roundGoal, coins, Math.max(0, swaps) + Math.max(0, discards));
  let html = `<div class="contrib-group-title">Paid at level-up</div>`;
  lines.forEach(l => {
    html += `<div class="contrib-row"><span class="contrib-label">${l.label}`
      + (l.note ? `<span class="contrib-count">${l.note}</span>` : '') + `</span>`
      + `<span class="contrib-val contrib-coin">+${l.amt}</span></div>`;
  });
  return html;
}
function survivalHideContrib() {
  const panel = document.getElementById('sv-pick-contrib');
  if (panel) { panel.classList.remove('show'); panel.innerHTML = ''; }
  document.getElementById('sv-pick-contrib-btn')?.classList.remove('sv-open');
  const ov = document.getElementById('survival-pick-overlay');
  ov?.classList.remove('sv-reading');
  document.body.classList.remove('gp-reading');
  // r405: a Flow chain screen lends the overlay for the reader; give it back.
  if (ov && ov.dataset.borrowed && !(typeof shopGridActive !== 'undefined' && shopGridActive)) {
    ov.classList.remove('show'); delete ov.dataset.borrowed;
  }
}

// ── PEEK (r197) ──────────────────────────────────────────────────────────────
// The pick opens DURING the goal dance - that is deliberate, the score count-up
// and the choosing happen together - but the panel lands on top of the finale
// that is still playing, and in portrait it is centred right over the board. So
// the panel can be put aside: peek hides it and hands the screen back, and one
// button brings it straight back. Nothing is decided or timed by this; the deal
// still waits on survivalChoose either way.
//
// The button that restores it lives OUTSIDE #survival-pick-panel, because the
// panel itself is pointer-events:none while peeking - a restore button inside it
// would be unreachable.
function survivalTogglePeek() {
  // r564: console mode peeks with the offers fanned small over the board.
  if (typeof flowrConsoleOn === 'function' && flowrConsoleOn() && typeof gridPeekFan === 'function') {
    survivalHideContrib(); gridPeekFan(!gridPeekFanOn()); return;
  }
  const ov = survivalPickOverlay();
  if (!ov.classList.contains('show')) return;
  ov.classList.toggle('sv-peek');
  const peeking = ov.classList.contains('sv-peek');
  if (peeking) { survivalHideContrib(); if (typeof hideEntityTooltip === 'function') hideEntityTooltip(true); }
  // r256: peek is no longer "hide a panel" - the pick IS the board, so peeking
  // hands the BOARD back (the real cards are re-rendered at the play size) and
  // restoring re-takes it over. gridPickState holds the offers across both.
  if (typeof gridPickSetShown === 'function') gridPickSetShown(!peeking);
  survivalSyncPickAudio();
}

// THE MUFFLE IS OFF (owner call). It was written for the r197 pick PANEL, which
// really did cover the board mid-dance. Since r256 the pick IS the board - the
// tiles inhabit #grid and nothing covers the preview in either orientation - so
// "the mix sounds like something is lying on it" describes a thing that is no
// longer on screen. The function stays as the chokepoint (every show / choose /
// peek path still calls it) so it only ever releases now; sfxSetMuffle itself
// stays in js/audio-mixer.js for the next screen that genuinely covers the board.
function survivalSyncPickAudio() {
  if (typeof sfxSetMuffle !== 'function') return;
  sfxSetMuffle(false);
}

// Draw a fresh three. The POOL and the PRICE are already spent by the shared
// Reroll tile (pickRerollAction -> pickRerollSpend), which only calls this when
// the reroll was actually paid for.
function survivalReroll() {
  survivalPickOffered = survivalPickOptions(true);
  if (typeof sfxShopOpen === 'function') sfxShopOpen();
  survivalRenderPick();
}

// Grant the chosen option, then run the level-up → deal. Because the grant happens
// BEFORE triggerLevelUp, the new limit values are already in place when triggerLevelUp
// sizes the board and computes swaps/discards/time - so a picked Limit applies to the
// very next round with no special-casing.
// Rain Check (r362): skipping a reward adds time - to the next round in
// Survival, straight onto the session clock in Flow (Flow does not refill).
function rainCheckPay() {
  if (typeof gridPickTookOne === 'function' && gridPickTookOne()) return;   // r885: one reward was already taken from this pick
  if (!hasTrick('rain_check') && !hasKnack('rain_check')) return;   // r625: a Knack
  const s = BAL.rain_check.seconds * trickFires('rain_check');
  if (typeof flowActive === 'function' && flowActive()) rewindTime(s, null, 'rain_check', 'trick');
  else { nextRoundSecondsDelta += s; showMessage(`Rain Check · +${s}s next level`, 'var(--gold)'); }
}

// CONFIRM pressed twice with nothing selected (r362): take nothing and go on
// exactly as a choice would, minus the grant.
function survivalSkip() {
  if (!survivalPickOffered) return;
  if (typeof cancelDance === 'function') cancelDance();
  survivalHideContrib();
  survivalPickOverlay().classList.remove('show', 'sv-peek');
  if (typeof closeGridPick === 'function') closeGridPick();
  survivalPickOffered = null;
  survivalSyncPickAudio();
  rainCheckPay();
  if (typeof flowrAfterStep === 'function' && flowrAfterStep()) return;
  survivalSkipCarryover = survivalBonusPick;
  survivalBonusPick = false;
  triggerLevelUp();
  survivalSkipCarryover = false;
}

function survivalChoose(i) {
  const opt = (survivalPickOffered || [])[i];
  if (!opt) return;
  // A Trick with a full tray is REFUSED HERE, before the pick closes, so the
  // offer stays on the board and the player can sell one and come back (r408).
  if (opt.type === 'trick' && !opt.owned && typeof trickTrayFullFor === 'function' && trickTrayFullFor(opt.id || (opt.data && opt.data.id))) {
    refuseTrickCapacity(); return;
  }
  if (typeof cancelDance === 'function') cancelDance(); // stop the score count-up if still running
  survivalHideContrib();
  survivalPickOverlay().classList.remove('show', 'sv-peek');
  if (typeof closeGridPick === 'function') closeGridPick();
  survivalPickOffered = null;
  survivalSyncPickAudio();
  // The reward-grid offer: instead of granting an entity and levelling up here,
  // open the STANDARD reward grid. closeRewardGrid's 'survival' continuation
  // (finishSurvival) runs the very triggerLevelUp this function would have run -
  // and reads survivalGridPickCarry so a goal-cleared pick keeps its score
  // carry-over and time credits, which the boss prize grid rightly skips.
  if (opt.type === 'grid') {
    survivalGridPickCarry = !survivalBonusPick;
    survivalBonusPick = false;
    rewardGridContext = 'survival';
    openRewardGrid();
    return;
  }
  // r795: the event offer opens its event; the pick's own tail runs when it closes.
  if (opt.type === 'event') {
    const _bonus = survivalBonusPick;
    survivalBonusPick = false;
    guidedOpenNamedEvent(opt.id, () => {
      if (typeof flowrAfterStep === 'function' && flowrAfterStep()) return;
      survivalSkipCarryover = _bonus;
      triggerLevelUp();
      survivalSkipCarryover = false;
    });
    return;
  }
  const tail = () => {
    // Mid-chain (Flow multi-reward, r325): the next screen opens instead of the
    // level-up, which runs ONCE at the chain's end (flowrFinish).
    if (typeof flowrAfterStep === 'function' && flowrAfterStep()) return;
    // Post-boss BONUS pick doesn't carry score or pay the time-coins (no goal was cleared).
    survivalSkipCarryover = survivalBonusPick;
    survivalBonusPick = false;
    triggerLevelUp(); // → showLevelUpScreen (survival) → survivalDealNext
    survivalSkipCarryover = false;
  };
  // r809: an owned offer asks copy or improve first (js/owned-offers.js).
  if (opt.owned && typeof ownedTake === 'function') { ownedTake(opt.type, opt.data, tail); return; }
  survivalGrant(opt);
  tail();
}

// Route each option type to the existing grant primitive.
function survivalGrant(opt) {
  switch (opt.type) {
    case 'trick': { const ok = injectTrickAfterReward(opt.data);   // false = refused, tray full
                    if (ok && typeof flowrNoteTrickTaken === 'function') flowrNoteTrickTaken(opt.data);
                    return ok; }
    case 'sleight': grantSleight(opt.data); noteMessage(`${opt.icon} ${opt.name}!`, '#c07aee'); break;
    case 'knack':   acquiredKnacks.push({ ...opt.data }); updateKnackList?.(); noteMessage(`${opt.icon} ${opt.name}!`, '#d4a017'); break;
    case 'limit': { const _say = limitBreakSay(opt.data.id);   // before the increment moves it
                    incrementLimit(opt.data.id); noteMessage(_say, '#5ad4c0'); break; }
  }
}

// ══════════════════════════════════════════════
// BOARD ANIMATION - spread/freeze on goal, deal on pick
// ══════════════════════════════════════════════
// Goal reached: nudge every card outward from the board centre (~20%) and freeze
// it there (fill:forwards) so the pick panel reads as opening "inside" the board.
function survivalSpreadFreeze() {
  const gridEl = document.getElementById('grid');
  if (!gridEl) return;
  const els = [...gridEl.querySelectorAll('[data-card-id]')];
  if (!els.length) return;
  const gr = gridEl.getBoundingClientRect();
  const cx = gr.left + gr.width / 2, cy = gr.top + gr.height / 2;
  els.forEach(el => {
    const r = el.getBoundingClientRect();
    const dx = (r.left + r.width / 2) - cx, dy = (r.top + r.height / 2) - cy;
    el.style.zIndex = '5';
    el.animate([
      { transform: 'translate(0,0)' },
      { transform: `translate(${dx * 0.2}px, ${dy * 0.2}px)` }
    ], { duration: 340, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'forwards' });
  });
}

// Move current board cards back into the deck so a fresh deal can't deplete it.
//
// WITH A PERSISTING BOARD (r332) THE BOARD IS NOT RECYCLED AT ALL - only the
// round's played pile is cycled back in, exactly as every other mode does it.
//
// The old path below was also DESTROYING CARD IDENTITY every level: an ordinary
// card was pushed as a bare `{ rank, suit }`, so `_id` and every durable field
// went with it - permanent pips and mult, x-pips, x-mult, retriggers, curses,
// play counts. That is the r192 rule broken outright, and it is why a card buffed
// in Flow could never stay buffed. Keeping the board fixes it wholesale rather
// than by repairing the copy.
function survivalRecycleBoard() {
  // r568: with a Keeper on the board the keep path in survivalDealNext does the
  // per-card work; without one the whole board is recycled (the default again).
  if (typeof boardPersists === 'function' && boardPersists()) { flushPlayedDeck(); return; }
  for (let r = 0; r < gridRows; r++)
    for (let c = 0; c < gridCols; c++) {
      const card = gridData[r]?.[c];
      if (!card) continue;
      // r865: a challenge card is never shuffled into the deck (it was, and came back
      // dealt in a later level). One still running keeps its cell and its clock
      // (r453: a Flow card lasts across level-ups); a finished one is gone.
      if (card._isChallenge) { if (typeof crRedealKeeps === 'function' && crRedealKeeps(card)) continue; gridData[r][c] = null; continue; }
      if (card._isSleight || card._isStone) playedPile.push(card);      // preserve identity/charges
      else if (card.rank) playedPile.push(recycleCard(card));
      gridData[r][c] = null;
    }
  flushPlayedDeck(); // reshuffle everything back into the draw pile
}

// ── Board persistence between level-ups (dev -> Rewards, r324, owner request) ──
// 'redeal' is the shipped behaviour: recycle the whole board and deal fresh.
// 'keep' leaves the board standing across a level-up - only the goal hand's
// cards leave (they were SCORED, so they go through removeAndFall's 'play'
// accounting exactly as a mid-round hand's do) and gravity refills the holes.
// 'keep_nosleights' additionally lifts every Sleight off the board at the same
// moment, FREE: removeAndFall bills no time and no discard stock, and
// discardToPlayed cycles a charge-preserving copy back into the deck.
// A dev tuning knob, so localStorage and not SAVE_VARS (the r282 nsRates rule).
let svBoardMode = (() => { try { return localStorage.getItem('lethe.svBoard.v1') || 'redeal'; } catch (e) { return 'redeal'; } })();
function setSvBoardMode(m) {
  svBoardMode = (m === 'keep' || m === 'keep_nosleights') ? m : 'redeal';
  try { localStorage.setItem('lethe.svBoard.v1', svBoardMode); } catch (e) {}
}
// The goal hand's cells, captured in playHand at the moment the goal dance is
// started (both goal sites write it). gridData still HOLDS those cards at
// survivalDealNext time - the survival goal path never calls removeAndFall, the
// deck accounting has always happened here - so this is what tells the keep
// path which cells to remove. Null means "no capture" and forces a redeal.
let svGoalCells = null;

// After a pick: old cards fall out while the new board falls in (concurrent).
function survivalDealNext() {
  const gridEl = document.getElementById('grid');
  // ── Keep-board path (dev toggle above) ──
  // Only for an ordinary goal-cleared level-up: after a boss
  // (survivalSkipCarryover - the board can be carrying void-cell holes and the
  // prize grid already covered it), or when a picked Limit changed the board's
  // dimensions, the redeal below is the only correct answer.
  const _sameDims = gridRows === limits.grid_rows.current && gridCols === limits.grid_cols.current;
  const _keepMode = (typeof boardKeepMode === 'function') ? boardKeepMode() : null;
  if ((svBoardMode !== 'redeal' || _keepMode) && _sameDims && !survivalSkipCarryover && Array.isArray(svGoalCells)) {
    // Undo the spread-freeze: survivalSpreadFreeze holds every surviving card
    // 20% outward with fill:forwards WAAPI animations, which pin transform
    // until they are CANCELLED (the r281 gridTileFallIn lesson).
    [...(gridEl?.querySelectorAll('[data-card-id]') || [])].forEach(el => {
      try { el.getAnimations().forEach(a => a.cancel()); } catch (e) {}
      el.style.zIndex = '';
    });
    const cells = svGoalCells.filter(([r, c]) => gridData[r]?.[c]);
    {
      // r568: the Keeper's mode (or the dev 'keep_nosleights' switch) names what else leaves.
      const inList = new Set(cells.map(([r, c]) => `${r}-${c}`));
      for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
        const cd = gridData[r]?.[c];
        if (!cd || inList.has(`${r}-${c}`)) continue;
        const goes = _keepMode ? !boardKeepsCard(cd) : (svBoardMode === 'keep_nosleights' && cd._isSleight);
        if (goes) { cells.push([r, c]); inList.add(`${r}-${c}`); }
      }
    }
    svGoalCells = null;
    goalHandCards = null;               // the discardToPlayed sweep below banks them
    gameTimerPaused = false;             // the goal dance froze the clock; the new round is live
    animating = false;
    falling   = false;

    // THE WHOLE BOARD DEALS IN, exactly as the redeal path below does (r397).
    //
    // This used to hand the goal hand's cells to removeAndFall('play') - and
    // removeAndFall animates the cells it was GIVEN and leaves every other card
    // where it is, because in mid-round use they are on screen already. They are
    // not on screen here: the reward pick TOOK THE BOARD OVER and emptied #grid
    // of every card element, while gridData kept all sixteen. So the only thing
    // that dealt in was the two or three cells being replaced, in whatever
    // column they happened to sit, and the other thirteen snapped into place at
    // removeAndFall's closing render() - the owner's "it deals like 4 cards in
    // one corner, then the rest gets dealt". Measured at 1440x820: 2 cards on
    // screen for ~1.2s, then 16.
    //
    // r394 aimed at startNewRoundDealAnims, which this path never called - which
    // is why that fix could not touch it. The board mode is what routes here.
    //
    // NO GRAVITY, deliberately, and this is the one behaviour change. The board
    // is a POSITION YOU KEEP (r332: "the same cards come back to the same cells,
    // and only holes are filled"), and under a whole-board deal-in gravity has
    // nothing to show for itself anyway - every card arrives from above whether
    // it moved or not - so packing the columns would silently scramble the
    // arrangement the mode exists to preserve.
    if (typeof cardStatesOnLeave === 'function') cardStatesOnLeave(cells);
    cells.forEach(([r, c]) => {
      const card = gridData[r]?.[c];
      if (card) discardToPlayed(card);   // the 'play' accounting removeAndFall did
      if (gridData[r]) gridData[r][c] = null;
    });
    if (typeof boardSettleKept === 'function') boardSettleKept();   // r568: kept Sleights settle
    // Fill the holes, draining any queued Backfill copy first - removeAndFall's
    // own refill asks cardStatesDrawFor before the deck, and a queue left unread
    // would surface on the next fall instead.
    for (let c = 0; c < gridCols; c++) for (let r = 0; r < gridRows; r++) {
      if (gridData[r]?.[c] || isCellVoid(r, c)) continue;
      const bf = (typeof cardStatesDrawFor === 'function') ? cardStatesDrawFor(c) : null;
      gridData[r][c] = bf || drawCard() || null;
    }

    dealPhase = true;                    // hold render() off the board until the deal lands
    startNewRoundDealAnims();
    updateClockUI();
    if (survivalBossPending) { survivalBossPending = false; setTimeout(() => survivalTriggerBoss(), 950); }
    else svResumeAfterReward(startRoundTimer);
    return;
  }
  svGoalCells = null;
  // The goal hand leaves the board (r371). With the board persisting, the recycle
  // below keeps every cell - and the winning hand's cards were still sitting in
  // gridData, so they were dealt straight back in. This path is the default and
  // also where the keep modes fall through after a boss or a grid-size pick.
  liftGoalHand();
  // 1) Old frozen cards fall out (down + fade).
  const oldEls = [...(gridEl?.querySelectorAll('[data-card-id]') || [])];
  oldEls.forEach((el, i) => {
    el.style.zIndex = '4';
    el.animate([
      { transform: el.style.transform || 'translate(0,0)', opacity: 1 },
      { transform: 'translateY(220px)', opacity: 0 }
    ], { duration: 380, delay: (i % 6) * 20, easing: 'cubic-bezier(.4,0,.9,.5)', fill: 'forwards' });
  });
  // 2) Recycle the old board (iterate the CURRENT/old dims to recover every card),
  //    then apply any grid-size Limit picked this level and rebuild to the new dims.
  survivalRecycleBoard();
  gridRows = limits.grid_rows.current;
  gridCols = limits.grid_cols.current;
  recomputeGridMetrics();
  // conformGridToDims keeps every in-bounds card (and banks any that a shrunk
  // board leaves outside); fillGridHoles then deals into the empty cells alone -
  // which on a level where a grid limit was picked IS the new row or column.
  // With the board recycled (boardPersists() false) every cell is already null,
  // so this deals a full fresh board exactly as it used to.
  conformGridToDims();
  fillGridHoles();
  // 3) New cards drop in slightly after the old ones start leaving - reuse the
  //    shared deal-in animation, which clears leftover real cards and repaints.
  dealPhase = true;
  setTimeout(() => {
    gameTimerPaused = false;           // the goal dance froze the clock; the new round is live
    startNewRoundDealAnims();          // builds temp cards from gridData, drops them, clears dealPhase
    updateClockUI();
    if (survivalBossPending) {
      // This dealt board is a BOSS round - trigger it once the cards settle
      // instead of starting a normal goal timer.
      survivalBossPending = false;
      setTimeout(() => survivalTriggerBoss(), 950);
    } else {
      svResumeAfterReward(startRoundTimer);   // 120s round (roundSeconds set by computeRoundResources)
    }
  }, 90);
}

// BACK INTO THE ROUND ON A 3-2-1 (r380). Owner: "for going from a reward back to
// the game in flow, maybe do the 321". The board has just dealt in under the
// countdown, so the clock starts on a board the player has had a second to look
// at instead of the instant the last reward screen let go.
//
// showBossCountdown is the countdown with NOTHING ELSE in it - no deal, no clock
// refill. show321Countdown winds roundSeconds up to the round-time limit, which
// would refill Flow's session clock at every level (the Crunch trap, r293). Only
// Flow: Survival is hidden and its per-level clock is its own business.
function svResumeAfterReward(go0) {
  // r391: the warmup must never survive a reward screen, and the clock must
  // never be left held. `once` because both the countdown's resolve and the
  // safety timeout can reach it; the timeout covers a countdown that never
  // resolves (the frozen-clock, no-3-2-1 report from the last 15 seconds).
  if (typeof endBossApproach === 'function') endBossApproach();
  let done = false;
  const go = () => {
    if (done) return; done = true;
    if (typeof isPaused === 'undefined' || !isPaused) gameTimerPaused = false;
    go0();
    if (typeof tickBossApproach === 'function') tickBossApproach();
  };
  setTimeout(go, 3500);
  const plain = (typeof skipOn === 'function' && skipOn('transitions'))
             || !(typeof flowActive === 'function' && flowActive())
             || typeof showBossCountdown !== 'function';
  if (plain) { go(); return; }
  showBossCountdown().then(() => go(), () => go());
}

// ══════════════════════════════════════════════
// BOSS ROUND (every 8 clears) - uses the banked leftover time as its clock
// ══════════════════════════════════════════════
function survivalTriggerBoss() {
  const t = Math.max(SURVIVAL_BOSS_MIN_TIME, Math.min(SURVIVAL_BOSS_TIME_CAP, Math.round(survivalBossTimeBank)));
  triggerBoss(null, t);  // boss objective is checked in playHand (survival plays real hands)
}

// Boss defeated: grant carry-over rerolls, then either finish the run (after the
// 5th boss) or hand out a bonus pick and continue.
// (endBoss already cleared modifiers/blocked cells and zeroed the time bank.)
function survivalBossBookkeeping() {
  if (typeof flowEndBoss === 'function') flowEndBoss(); // Flow: refill the session clock on the next deal
  survivalBossesBeaten++;
  if (typeof investmentSettle === 'function') investmentSettle();   // r805: a review beaten is Flow's quarter turning
  if (typeof limitlessOnBoss === 'function') limitlessOnBoss();   // r749: Limitless's back half starts at the 2nd boss
  if (typeof asmLineRollover === 'function') asmLineRollover();   // r646: Assembly Line counts the last QUARTER in Flow
  survivalSecondsToBoss = SURVIVAL_BOSS_EVERY_SECONDS; // restart the 5-minute cadence
}
function survivalPostBossReward() {
  survivalBossBookkeeping();
  survivalSpreadFreeze();
  if (!survivalEndless && survivalBossesBeaten >= SURVIVAL_BOSS_COUNT) {
    gameTimerPaused = true;
    if (roundInterval) { clearInterval(roundInterval); roundInterval = null; }
    setTimeout(() => { if (typeof onGameWin === 'function') onGameWin(); else onGameEnd(false); }, 420);   // r680: the finale, with ENDLESS
    return;
  }
  // r188: the post-boss reward is the PRIZE GRID, not the pick-of-three. Same
  // occasion, but the grid is what every other mode's boss pays out in, and it
  // hands out several things off one connected path instead of one. The
  // 'survival' context in closeRewardGrid runs survivalChoose's own tail.
  showMessage(`BOSS ${survivalBossesBeaten}/${SURVIVAL_BOSS_COUNT} DEFEATED`, 'var(--gold)');
  const _prize = () => setTimeout(() => { rewardGridContext = 'survival'; openPrizeGrid(); }, 320);
  if (typeof investmentReportMaybe === 'function') investmentReportMaybe(_prize); else _prize();   // r805
}

// ══════════════════════════════════════════════
// RUN COMPLETE (4 bosses) - the finale offers ENDLESS (r680, js/endless.js)
// ══════════════════════════════════════════════
// The r155 RUN COMPLETE overlay (Retire / Continue) is gone: the fifth boss
// goes to the finale like every other win, and its ENDLESS key runs this.
// Goals accelerate from the NEXT level onward; rounds resume as normal.
function survivalContinueEndless() {
  survivalEndless = true;
  survivalEndlessFromLevel = level;   // levels beyond this one use the faster curve
  showMessage('ENDLESS. Quotas climb faster. No quarter resource limit.', 'var(--c-coral, #ff6a3c)');
  rewardGridContext = 'survival'; openPrizeGrid();   // the payout the last boss earned
}

// ══════════════════════════════════════════════
// ON-DEMAND SHOP (button by the coins chip)
// ══════════════════════════════════════════════
// Opened from the PICK screen (owner request, r155) - the pick stays open behind the
// Mart, so leaving the shop returns you to your three options.
function survivalOpenShop() {
  if (!survivalActive()) return;
  if (typeof shopGridActive !== 'undefined' && shopGridActive) return;
  if (coins < SURVIVAL_SHOP_COST) { showMessage(`Entry fee is ${creditsTxt(SURVIVAL_SHOP_COST)}`, 'var(--red)'); return; }
  coins -= SURVIVAL_SHOP_COST;
  updateCoinsUI();
  survivalShopFromPick = survivalPickOverlay().classList.contains('show');
  if (typeof sfxSetMuffle === 'function') sfxSetMuffle(false);
  triggerShop();
}
let survivalShopFromPick = false;

// Legacy no-op: the shop button used to live by the coins chip. It now lives on the
// pick screen, so this only keeps the old chip buttons hidden.
function updateSurvivalShopBtn() {
  document.querySelectorAll('.survival-shop-btn').forEach(btn => btn.classList.remove('sv-on'));
}
