// ══════════════════════════════════════════════════════════════════════════════
// CHALLENGE CARDS (r444, reworked r450)
// ══════════════════════════════════════════════════════════════════════════════
// A challenge card sits on the board and asks for one thing. Two ways to meet one:
//
// THE CHALLENGE ROUND (Classic, the Schedule's AUDIT) - `crRound`
//   The full goal plus CR_CARDS (3) cards, one after another. The round cannot end
//   on the goal while a card is unsolved (roundQuotaMet asks crHoldsGoal).
//     all solved + goal              -> the reward is the PRIZE grid
//     clock out, goal met, unsolved  -> cleared, but the PENALTY grid comes first
//     clock out, goal not met        -> an ordinary lost round
//   Each card pays its reward (js/challenge-rewards.js). Classic plays one as node
//   `challengeNode` of every quarter; half the Schedule's challenge tiles are an
//   AUDIT, which adds CR_MAP_BONUS_SECONDS past the round cap.
//
// FLOW (r450, owner spec) - `crFlow`
//   Cards turn up on their own, at most CR_FLOW_PER_CYCLE per boss cycle, never within
//   a minute of a boss (on either side), and never while another challenge is warning
//   or on the board (r545, owner: one at a time). r528 (owner): a card comes near the START of a
//   level: each level rolls CR_FLOW_LEVEL_CHANCE, and its warning appears
//   CR_FLOW_LEVEL_DELAY seconds of live play in (crFlowLevelStart). Each has its own CR_FLOW_TIME clock that
//   only runs while the round clock does, so it waits out a level-up and resumes.
//   Solved: the card's reward. Timed out: stage 1's reward in reverse.
//
// TWO STAGES, ONE PAYOUT (r671, owner; CHALLENGE_REWARDS.md): clear stage 1 and
// the card offers stage 2: tap it and choose TAKE or RAISE (r921). A raise that clears
// pays the reward's second tier INSTEAD of its first; one that fails pays nothing
// and charges the penalty. What a card pays is js/challenge-rewards.js.
//
// THE CARD is a board object, not a hole: { _isStone, _isChallenge, cr }. Its
// requirement, progress and clock live ON it (`cr`), so two can share a board and
// a save carries them with gridData. _isStone buys every "not a real card"
// exclusion the engine already has; cardCan lets it only fall and render.
//
// ARRIVAL: the chosen cell pulses (cr-tele) for a few seconds, its card sinks into
// the table, and the challenge card drops in from above. Increments, solves and
// failures each have their own look and sound per family (slap / tap / thud).

const CR_CARDS = 3;
const CR_MAP_BONUS_SECONDS = 60;         // the Schedule's audit adds a minute
function crTimed(src) { return src === 'flow' || src === 'spot'; }
const CR_TELE_MS = { seq: 3000, flow: 15000, spot: 15000 };   // how long the cell pulses first (r545: timed +5s)
// Flow's warning marks a CELL and counts live seconds (crTick), so it waits out a
// pause. Discarding the card in that cell refuses the challenge: the player
// chooses whether to take it on (owner). r545: it also holds while the board
// will not take a tap (cards leaving or falling, a deal), so every second it shows
// is a second the player can act in.

const CR_FLOW_TIME = 60;                 // a Flow card's own clock
const CR_FLOW_PER_CYCLE = 2;             // cards per boss cycle (the random count only, crFlowFlat off)
const CR_FLOW_LEVEL_CHANCE = 0.5;
// r900 (owner): on the one-reward rule a challenge card comes on every CR_FLOW_EVERY-th
// level of the run (2, 4, 6...; r903: by the level's number, never on a Line Quotas level), has ONE stage, pays +1 reward at the level-up of
// the level it is finished in, and costs CR_FLOW_FAIL credits if its clock runs out.
const CR_FLOW_EVERY = 2;
const CR_FLOW_FAIL = 8;
function crFlowFlat() { return typeof flowActive === 'function' && flowActive() && (typeof flowOneReward !== 'function' || flowOneReward()); }
// r556: the Challenge Dial knack. +1 = more challenges, -1 = fewer, by
// BAL.challenge_dial.pct of the chance either way. Flipped by a double-tap on
// its tray chip (knackDoubleTap, js/hud.js). In SAVE_VARS; +1 on a new run.
let challengeDial = 1;
function crChanceMult() {
  if (typeof hasKnack !== 'function' || !hasKnack('challenge_dial')) return 1;
  return 1 + (challengeDial < 0 ? -1 : 1) * ((BAL.challenge_dial && BAL.challenge_dial.pct) || 25) / 100;
}
function crDialFlip() {
  challengeDial = challengeDial < 0 ? 1 : -1;
  const pct = (BAL.challenge_dial && BAL.challenge_dial.pct) || 25;
  if (typeof showMessage === 'function') showMessage(challengeDial > 0 ? `${knackName('challenge_dial')}: ${pct}% more challenges` : `${knackName('challenge_dial')}: ${pct}% fewer challenges`, 'var(--gold)');
}
// Does this mode deal challenge cards at all (Flow's level cards, the node modes'
// spot cards and challenge rounds)? The dial is a dead pick anywhere else.
function crModeHasCards() {
  if (typeof stackedActive === 'function' && stackedActive()) return false;   // r730: no fall, no challenge cards
  return (typeof flowActive === 'function' && flowActive()) || (typeof isActMode === 'function' && isActMode());
}        // r528: chance a Flow level opens with a card (while the cycle has room)
const CR_FLOW_LEVEL_DELAY = [3, 8];      // ...whose warning appears this many live seconds into the level          // ...this many seconds after the first
const CR_FLOW_BOSS_GAP = 60;             // no card within a minute of a boss (10s on the one-reward rule: crFlowGap)
function crFlowGap() { return crFlowFlat() ? 10 : CR_FLOW_BOSS_GAP; }
const CR_FLOW_TIER_W = [45, 40, 15];     // how often a Flow card's ladder STARTS at difficulty 1 / 2 / 3
// r671: a card whose stage 1 is difficulty CR_BONUS_D or more is HARD and pays
// from the hard reward list; the rest are STANDARD (js/challenge-rewards.js).
const CR_BONUS_D = 2;

var crRound = null;   // `var`: read by name from files above this one (TDZ)
var crFlow  = null;   // { at: clock value | null, used: cards this cycle, rolled: level, steps } - in SAVE_VARS
// r528: how often each hand type was played this run, so a challenge asks less for a
// hand the player has not been making (crReqWeight). In SAVE_VARS.
var crHandPlays = {};
// A SPOT card: an ordinary round in a node mode (Classic, Guided, the Schedule)
// has CR_SPOT_CHANCE of one challenge card, timed and refusable like Flow's.
// { at: clock value to arrive at | null } - in SAVE_VARS.
var crSpot  = null;
const CR_SPOT_CHANCE = 0.25;
let crArmed = null;   // { source, bonusSecs } | null - in SAVE_VARS
let crSeq = 0;        // id counter for cards
let crTele = [];      // pending arrivals: { r, c, src, tier, idx, el, timer }
let crQueue = [];     // ids of solved / failed cards waiting to leave the board
let crFallSnap = null;
let crRecent = [];    // the last hand scores, for "score X in one hand"

function crLive() { return !!(crRound && crRound.started && !crRound.over); }
function crHoldsGoal() {
  if (!crLive()) return false;
  if (crRound.solved < CR_CARDS) return true;
  // A raised card is a bet still open: the round waits for it.
  return crCards().some(([, , cd]) => cd.cr.src === 'seq' && !cd.cr.done && cd.cr.ladder && cd.cr.banked < cd.cr.tier);
}

// ── Board helpers ───────────────────────────────────────────────────────────
function crCards() {
  const out = [];
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    if (cd && cd._isChallenge && cd.cr) out.push([r, c, cd]);
  }
  return out;
}
function crFindCard(src) { const h = crCards().find(([, , cd]) => !src || cd.cr.src === src); return h ? [h[0], h[1]] : null; }
function crFindById(id) { const h = crCards().find(([, , cd]) => cd._id === id); return h || null; }
function crCardEl(cd) { return cd ? document.querySelector(`#grid [data-card-id="${cd._id}"]`) : null; }
// r677 (owner, to choose from): four looks for answering a cleared card, each its own
// switch. press: a tap answers at once. prompt: the cleared card names both choices and
// drains toward its auto-take. take: a PAID stamp, the paid figure flies off the card, the
// one passed up is struck. raise: a STAGE 2 stamp, the ask rolls up, the border turns red
// while stage 1 is at risk. All off is the r671 look. Only the preview (index.html?crfx,
// js/cr-fx-lab.js) turns them on; body.crfx-<key> gates their CSS.
// r681 (owner): press is kept, so it is on. r688 (owner): all four are kept. border (r688,
// a preview only): a timed card's clock is a ring round its edge that a hand sweeps away
// clockwise, and the background stays lit.
const CR_FX = { press: true, prompt: true, take: true, raise: true, border: false };
if (document.body) Object.keys(CR_FX).forEach(k => document.body.classList.toggle('crfx-' + k, CR_FX[k]));
function crFxOn(k) { return !!CR_FX[k]; }
function crFxSet(k, on) {
  CR_FX[k] = !!on;
  document.body.classList.toggle('crfx-' + k, !!on);
  crCards().forEach(([, , cd]) => crRepaint(cd));
}
function crOrdinary(cd) { return !!(cd && cd.rank && !cd._isStone && !cd._isSleight && !cd._isTrick); }
function _crPick(a) { return a[Math.floor(Math.random() * a.length)]; }
function _crPickW(a, w) {
  const ws = a.map(w), tot = ws.reduce((x, y) => x + y, 0);
  let x = Math.random() * tot;
  for (let i = 0; i < a.length; i++) { x -= ws[i]; if (x <= 0) return a[i]; }
  return a[a.length - 1];
}
function _crRound10(n) { return Math.max(10, Math.round(n / 10) * 10); }

// ── Arming the challenge round ──────────────────────────────────────────────
function crArmNext(opts) { crArmed = { source: 'node', bonusSecs: 0, ...(opts || {}) }; }
function crMaybeArmForNode(node) {
  const n = ACTIVE_MODE && ACTIVE_MODE.challengeNode;
  if (n && node === n) crArmNext({ source: 'node' });
}
function crOnLevelUp() {
  crRound = null;
  if (!crArmed) return;
  if (typeof bossActive !== 'undefined' && bossActive) { crArmed = null; return; }
  crRound = { source: crArmed.source, bonusSecs: crArmed.bonusSecs || 0, solved: 0,
              started: false, over: false, result: null };
  crArmed = null;
}
function crStartBonus() { return (crRound && !crRound.started) ? (crRound.bonusSecs || 0) : 0; }
function crApplyStartTime() {
  if (crRound && !crRound.started && crRound.bonusSecs > 0) roundSeconds += crRound.bonusSecs;
}
function crOnRoundStart() {
  // A finished card the queue does not know (a resumed save) leaves too; one still
  // charging its penalty bursts (crFailing) leaves when they end.
  for (const [, , cd] of crCards()) if (cd.cr.done && !crQueue.includes(cd._id) && !crFailing.has(cd._id)) crQueue.push(cd._id);
  if (crQueue.length) setTimeout(crDrain, 400);   // a card solved by the last hand of a round
  if (typeof crrPendingApply === 'function') crrPendingApply();   // r671: rewards paid after the last round
  crFlowLevelStart();
  if (!crRound) { crSpotRoll(); return; }
  if (crRound.started || crRound.over) return;
  crRound.started = true;
  showMessage(`⚑ Challenge level: ${CR_CARDS} challenge cards, one at a time, and the quota.`, 'var(--c-amber, #ffb347)', { ms: 4200 });
  setTimeout(() => crBeginArrival('seq', 1, 0), 650);
}

// ── Requirements: LADDERS (r463, owner spec) ────────────────────────────────
// Every challenge is a ladder of tiers, each { d: difficulty 1-3, n: target }.
// The card starts on its first tier. Clearing a tier BANKS it; if a higher tier
// exists the card offers it: a tap opens its details with TAKE (the banked payout)
// and RAISE (the next tier, no extra time; r921). A raise that fails loses everything banked
// and takes the raised tier's penalty. Unanswered, a cleared card takes its
// payout by itself after CR_CLEAR_HOLD live seconds. Counts carry across tiers.
const CR_CLEAR_HOLD = 6;
const CR_HANDS_LOW = ['Pair', 'Run of 3', 'Three of a Kind'];
const CR_HANDS_MID = ['Two Pair', 'Run of 4', 'Straight'];
const CR_HANDS_TOP = ['Flush', 'Full House', 'Four of a Kind'];
function _crCanMake() {
  return new Set((typeof achievableHandTypes === 'function' ? achievableHandTypes() : ['Pair'])
    .filter(h => (typeof HAND_BASE === 'undefined' || HAND_BASE[h]) && (typeof handIsActive !== 'function' || handIsActive(h))));
}
// "Score X in one hand", set from what recent hands actually scored rather than
// from the goal, which in Flow climbs far faster than a single hand does.
function _crBigTarget(mult) {
  const r = crRecent.slice(-8).sort((a, b) => a - b);
  const med = r.length ? r[Math.floor(r.length / 2)] : roundGoal * 0.15;
  return _crRound10(Math.max(50, med * mult));
}
const _crL = (...p) => p.map(([d, n]) => ({ d, n }));
// r555 (owner): TWO TIERS OF EVERY ASK. The ladders below are the ask met ANYWHERE
// on the board. The same ask with the counted hand TOUCHING the card is one
// difficulty higher (each tier's d + 1, capped at 3). r671: the payout no longer
// follows difficulty, so a tier repeating one is kept.
const _crTouch = l => l.map(t => ({ d: Math.min(3, t.d + 1), n: t.n }));
// Cards a hand type needs. "Playing 3 of any hand is tough unless the hand is one
// under your Selection Size" (owner): a hand that takes EVERY selected card has to
// come up whole, with no spare, so it gets the TIGHT ladder; one that leaves a card
// over gets the EASY one. The hand lists are by board availability (r178 survey:
// Pair on every board, Run of 3 73%, Straight 34%, Flush 17%, Four of a Kind 1-2%).
const CR_HAND_SIZE = { 'Pair': 2, 'Three of a Kind': 3, 'Run of 3': 3, 'Two Pair': 4, 'Run of 4': 4, 'Four of a Kind': 4,
                       'Straight': 5, 'Flush': 5, 'Full House': 5 };
// r910 (owner): "play a hand with a K in it". The rank is one the board holds now
// (a random board card's, so common ranks come up more), with two or more copies
// in the deck. Wilds are not a rank. `n` different ranks, or null if the board
// cannot name that many.
function _crRankPick(n) {
  const cnt = {};
  (typeof everyDeckCard === 'function' ? everyDeckCard() : []).forEach(c => { if (crOrdinary(c) && !isWildCard(c)) cnt[c.rank] = (cnt[c.rank] || 0) + 1; });
  const pool = [];
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    if (crOrdinary(cd) && !isWildCard(cd) && !cd._temp && (cnt[cd.rank] || 0) >= 2) pool.push(cd.rank);
  }
  const out = [];
  while (out.length < n) {
    const left = pool.filter(rk => !out.includes(rk));
    if (!left.length) return null;
    out.push(_crPick(left));
  }
  return out;
}
const _crLetters = () => typeof lettersOn === 'function' && lettersOn();
// Every type the board can actually support right now, with its ladder.
function crTypeDefs() {
  const sel = limits.selection.current, can = _crCanMake(), out = [];
  const suits = (typeof ACTIVE_SUITS !== 'undefined' && ACTIVE_SUITS.length) ? ACTIVE_SUITS : ['♠', '♥', '♦', '♣'];
  // Every ask but the fall cards and "N hands touching" comes in both tiers.
  const both = t => { out.push({ ...t, touch: false }); out.push({ ...t, touch: true, ladder: _crTouch(t.ladder) }); };
  const tight = h => (CR_HAND_SIZE[h] || 3) >= sel;
  // r910 (owner): a Letters run asks for no hand types (a word's type is not chosen).
  const lt = _crLetters();
  const named = (list, easy, hard) => { if (!lt) list.filter(h => can.has(h)).forEach(h => both({ kind: 'hand', hand: h, ladder: tight(h) ? hard(h) : easy(h) })); };
  out.push({ kind: 'touch', ladder: _crL([1, 3], [2, 5], [3, 7]) });
  // r910 (owner): a hand holding a named rank (a letter, in Letters), anywhere on the
  // board: never a touching tier. At Hand Limit 5+ a second card asks for two
  // different ranks in one hand.
  const r1 = _crRankPick(1), r2 = sel >= 5 ? _crRankPick(2) : null;
  if (r1) out.push({ kind: 'rank', ranks: r1, ladder: _crL([1, 1], [2, 2]) });
  if (r2) out.push({ kind: 'rank', ranks: r2, ladder: _crL([2, 1], [3, 2]) });
  // A Letters run leans on the letter ask at every difficulty: 2 words with one
  // letter, and 3 with another, so a harder card is still a letter card.
  const r3 = lt ? _crRankPick(3) : null;
  if (r3) { out.push({ kind: 'rank', ranks: [r3[1]], ladder: _crL([2, 2], [3, 3]) }); out.push({ kind: 'rank', ranks: [r3[2]], ladder: _crL([3, 3], [3, 4]) }); }
  named(CR_HANDS_LOW, () => _crL([1, 3], [2, 5], [3, 7]), () => _crL([1, 2], [2, 3], [3, 5]));
  named(CR_HANDS_MID, () => _crL([1, 2], [2, 3], [3, 5]), () => _crL([2, 1], [3, 2]));
  named(CR_HANDS_TOP, () => _crL([2, 1], [3, 2]), () => _crL([3, 1], [3, 2]));
  // Three of a suit in one hand: never at Selection 3 (a three-card flush is the
  // whole hand, owner: "crazy hard"); at 4 the hand has one spare card.
  if (sel >= 4) both({ kind: 'suit', suit: _crPick(suits), per: 3, ladder: sel === 4 ? _crL([2, 1], [3, 2]) : _crL([1, 1], [2, 2], [3, 3]) });
  if (sel >= 4) both({ kind: 'size', per: 4, ladder: sel === 4 ? _crL([2, 1], [3, 2]) : _crL([1, 2], [2, 4], [3, 6]) });
  if (can.size >= 3 && !lt) both({ kind: 'types', ladder: can.size >= 5 ? _crL([2, 3], [3, 5]) : _crL([2, 3], [3, can.size]).filter((t, i, a) => i === 0 || t.n > a[0].n) });
  both({ kind: 'big', ladder: _crL([2, _crBigTarget(1.3)], [3, _crBigTarget(1.8)]) });
  out.push({ kind: 'colfall', ladder: _crL([1, 2], [2, 3], [3, 5]) });
  out.push({ kind: 'rowhit', ladder: _crL([1, 2], [2, 3], [3, 5]) });
  // r671 (owner): two stages, never three. A ladder that cannot grow (hand types
  // when the board makes only three) keeps its one stage and pays when it clears.
  out.forEach(t => { t.ladder = t.ladder.slice(0, 2); });
  return out;
}
// A card whose ladder STARTS at difficulty `b` (1-3); the nearest lower start if
// none does.
function crRollReq(b) {
  const defs = crTypeDefs();
  let pool = [];
  for (let k = Math.max(1, Math.min(3, b)); k >= 1 && !pool.length; k--) pool = defs.filter(t => t.ladder[0].d === k);
  if (!pool.length) pool = defs;
  return { ..._crPickW(pool, crReqWeight), tier: 0, banked: -1, prog: 0, seen: [] };
}
// r528 (owner): the harder a hand, the less often a challenge names it; the hardest
// come up 4x less often than the easy ones. A hand not played yet this run (once a few
// hands are in) is asked CR_UNPLAYED_W as often again. Every other kind weighs 1.
const CR_HAND_W = { 'Two Pair': 0.8, 'Run of 4': 0.8, 'Straight': 0.6, 'Flush': 0.5, 'Full House': 0.5,
                    'Four of a Kind': 0.25 };
const CR_UNPLAYED_W = 0.6, CR_UNPLAYED_AFTER = 5;
// r910 (owner): how often a card names a rank. A Letters run leans on it.
const CR_RANK_W = { letters: 5, other: 1 };
function crReqWeight(t) {
  // r555: the two tiers of one ask share a little more than one ask's weight.
  const two = ('touch' in t) ? 0.6 : 1;
  if (t.kind === 'rank') return _crLetters() ? CR_RANK_W.letters : CR_RANK_W.other;
  if (t.kind !== 'hand') return two;
  const plays = crHandPlays || {}, total = Object.values(plays).reduce((a, b) => a + b, 0);
  return two * (CR_HAND_W[t.hand] ?? 1) * (total >= CR_UNPLAYED_AFTER && !plays[t.hand] ? CR_UNPLAYED_W : 1);
}
function crTarget(q) { return q.ladder[q.tier].n; }
function crDiff(q) { return q.ladder[q.tier].d; }
function crCanRaise(q) { return !q.done && q.banked === q.tier && q.tier < q.ladder.length - 1; }
function crCleared(q) { return !q.done && q.banked === q.tier; }
// Which family a requirement's effects belong to.
function crFamily(q) {
  if (!q) return 'slap';
  if (q.kind === 'colfall' || q.kind === 'rowhit') return 'thud';
  if (q.kind === 'touch') return 'tap';
  return 'slap';
}
// A hand's name as the hand preview prints it (HAND_LABEL: SET OF 3, RUN OF 4), with Two
// Pair as 2 PAIR (r681, owner: numbers, not words, to save room on the card).
function crHandShort(h) {
  const l = typeof HAND_LABEL !== 'undefined' && HAND_LABEL[h];
  if (!l) return String(h || '').toUpperCase();
  if (l.fam === 'TWO') return '2 PAIR';
  return l.fam + (l.size ? (/^\d/.test(l.size) ? ' OF ' : ' ') + l.size : '');
}
// r910: what a hand and a card are called on a challenge card (a word and a letter
// in a Letters run), and "a K" / "an A".
function _crNoun(k) { const lt = _crLetters(); return k === 'hand' ? (lt ? 'word' : 'hand') : (lt ? 'letter' : 'card'); }
function _crA(rk) { return ((_crLetters() ? /^[AEFHILMNORSX]$/ : /^(A|8)$/).test(String(rk)) ? 'an ' : 'a ') + rk; }
function _crSuit(s) { return typeof lettersColorWord === 'function' ? lettersColorWord(s) : s; }
function crReqShort(q) {
  if (!q) return '';
  const n = crTarget(q), H = _crNoun('hand').toUpperCase(), C = _crNoun('card').toUpperCase();
  switch (q.kind) {
    case 'touch':   return `${n} ${H}S TOUCHING`;
    case 'hand':    return n > 1 ? `${n}× ${crHandShort(q.hand)}` : crHandShort(q.hand);
    case 'rank':    return `PLAY ${q.ranks.join('+')}${n > 1 ? ' ×' + n : ''}`;   // one line: a 5 x 5 card is small
    case 'suit':    return _crLetters() ? `${q.per} ${String(_crSuit(q.suit)).toUpperCase()} IN A ${H}` : `${q.per}${q.suit} IN A HAND`;
    case 'size':    return `${n}× ${q.per}+ ${C}S`;
    case 'big':     return `${n.toLocaleString()} IN 1 ${H}`;
    case 'types':   return `${n} HAND TYPES`;
    case 'colfall':
    case 'rowhit':  return `IMPACT ${n}×`;
  }
  return '';
}
function crReqText(q, tier) {
  if (!q) return '';
  const n = q.ladder[tier == null ? q.tier : tier].n;
  const T = q.touch ? ` The ${_crNoun('hand')} must touch this card.` : '';   // r555: the touching tier
  const H = _crNoun('hand'), C = _crNoun('card');
  switch (q.kind) {
    case 'touch':   return `Score ${n} ${H}s that touch this card.`;
    case 'hand':    return (n > 1 ? `Score ${n} ${q.hand}s.` : `Score a ${q.hand}.`) + T;
    case 'rank':    return `Score ${n > 1 ? n + ' ' + H + 's' : 'a ' + H} with ${q.ranks.map(_crA).join(' and ')} in ${n > 1 ? 'each' : 'it'}.`;
    case 'suit':    return `Score a ${H} with ${q.per} or more ${_crSuit(q.suit)} ${_crLetters() ? 'tiles' : 'cards'}.` + T;
    case 'size':    return `Score ${n} ${H}s of ${q.per} or more ${C}s.` + T;
    case 'big':     return `Score ${n.toLocaleString()} or more in one ${H}.` + T;
    case 'types':   return `Score ${n} different hand types.` + T;
    // r517 (owner): either kind takes an IMPACT both ways: the card falls, or a card lands on it.
    case 'colfall': return `Impact this card ${n} times: make it fall, or land a card on it. No discards in its column.`;
    case 'rowhit':  return `Impact this card ${n} times: land a card on it, or make it fall. No discards in its row.`;
  }
  return '';
}
// Progress toward the CURRENT tier, as [done, of].
function crProg(q) {
  const n = crTarget(q);
  if (q.kind === 'big') return [Math.min(n, q.prog), n];
  return [Math.min(n, q.prog), n];
}

// ── The face ────────────────────────────────────────────────────────────────
// r681 (owner): no picture of the ask's kind; the stage on top in its difficulty's colour
// (green / amber / red); a timed card's clock is its background, dark amber draining to
// near black (--crt, 1 to 0), with no seconds printed.
function crCardFaceHTML(card) {
  const q = card && card.cr;
  if (!q || !q.ladder) return '';
  const [done, of] = crProg(q);
  let prog;
  if (q.kind === 'big') prog = `<div class="cr-num">${done >= of ? '✓' : 'best ' + done.toLocaleString()}</div>`;
  else if (of <= 5) { prog = '<div class="cr-boxes">'; for (let i = 0; i < of; i++) prog += `<span class="cr-box${i < done ? ' on' : ''}"></span>`; prog += '</div>'; }
  else prog = `<div class="cr-num">${done}/${of}</div>`;
  const stage = q.ladder.length < 2 ? 'ONE STAGE' : `STAGE ${q.tier + 1}`;
  const mark = q.done === 'won' ? '✓ ' : q.done === 'lost' ? '✗ ' : '';
  const head = (q.src === 'seq' ? `<span class="cr-idx">${(q.idx || 0) + 1}/${CR_CARDS}</span>` : '')
             + `<span class="cr-stage d${crDiff(q)}">${mark}${stage}</span>`;
  const crt = Math.max(0, Math.min(1, q.timeLeft / (q.timeMax || CR_FLOW_TIME))).toFixed(3);
  const bg = !crTimed(q.src) ? '' : `<div class="cr-bg" style="--crt:${crt}"></div>`
           + (crFxOn('border') && !q.done ? `<div class="cr-clock" style="--crt:${crt}"></div>` : '');
  const more = !crCanRaise(q) ? '' : crFxOn('prompt') ? crMoreHTML(q)
             : `<div class="cr-more">▲ MORE?<i>tap to choose</i></div>`;
  const pay = (typeof crrFaceHTML === 'function') ? crrFaceHTML(q) : '';
  // r897 (owner): on a phone, a card too small for its words shows the progress alone; the
  // words are in a bubble beside it (crBubbleSync). A cleared card keeps its TAP / 2-TAP face.
  if (crCompact() && !more && !q.done) return bg + `<div class="cr-mini"><span class="cr-stage d${crDiff(q)}">${q.ladder.length < 2 ? '1' : q.tier + 1}</span>${prog}</div>`;
  return bg + `<div class="cr-head">${head}</div>`
       + `<div class="cr-req">${crReqShort(q)}</div>`
       + prog + pay + more;
}
// r677 'prompt': both answers with what each pays (r921: TAKE / RAISE, chosen on the details
// screen a tap opens), and a bar draining
// over the CR_CLEAR_HOLD live seconds before the card takes the payout itself. The face
// is rebuilt on every render, so the bar's animation starts that far through.
function crMoreHTML(q) {
  const id = crPayOf(q), r = CRR[id];
  const v = t => (r && r.face) ? crrFig(id, t) : crrShort(id, t);
  const gone = CR_CLEAR_HOLD - (q.hold != null ? q.hold : CR_CLEAR_HOLD);
  return `<div class="cr-more cr-more2">`
       + `<div class="crm-row"><span>TAKE</span><b>${v(0)}</b></div>`
       + `<div class="crm-row crm-up"><span>RAISE</span><b>${v(1)}</b></div>`
       + `<div class="crm-hold"><i style="animation-duration:${CR_CLEAR_HOLD}s;animation-delay:-${gone}s"></i></div></div>`;
}
function crRepaint(cd) {
  const el = crCardEl(cd);
  if (!el) return;
  el.innerHTML = crCardFaceHTML(cd);
  crBubbleSync();
  el.classList.toggle('cr-low', !!(crTimed(cd.cr.src) && !cd.cr.done && cd.cr.timeLeft <= 10));
  el.classList.toggle('cr-cleared', crCanRaise(cd.cr));
  el.classList.toggle('cr-raised', crRaisedLive(cd.cr));
}
// Raised and still open: stage 1 is at risk (r677 'raise' draws it).
function crRaisedLive(q) { return !!(q && q.ladder && !q.done && q.tier > 0); }
function crShowInfo(r, c) {
  const cd = (r != null) ? gridData[r]?.[c] : (crCards()[0] || [])[2];
  if (!cd || !cd.cr || !cd.cr.ladder) return;
  const q = cd.cr, [done, of] = crProg(q);
  const ladder = q.ladder.length > 1 ? ` Stage ${q.tier + 1} of ${q.ladder.length}.` : '';
  const extra = (q.kind !== 'big' && of > 1 ? ` (${done}/${of})` : '') + (crTimed(q.src) ? ` · ${q.timeLeft}s left` : '');
  const pays = (typeof crrInfoText === 'function') ? ' ' + crrInfoText(q) : '';
  showMessage(`⚑ ${crReqText(q)}${extra ? extra + '.' : ''}${ladder}${pays}`, 'var(--c-amber, #ffb347)', { ms: 4200 });
}
// ── The details screen (r911, owner) ────────────────────────────────────────
// A tap on a challenge card PAUSES THE GAME and brings its details up on the board:
// what it asks, the time left, the progress and the reward. The clock is held as a
// claim on gameTimerPaused (the round tick, so the card's own clock too) and given
// back when the screen closes, unless a screen between rounds has taken the board.
// PLAY reads RESUME while it is up; the other two keys are idle.
// r921 (owner): a CLEARED card with a stage left opens the same screen with TAKE and
// RAISE (PLAY = TAKE, DISCARD = RAISE, SWAP = RESUME). That is the only place the two
// are chosen; a card nobody answers still takes its payout after CR_CLEAR_HOLD.
let _crInfo = null;   // { id, ctl, held, timer, sig }
function crInfoOpenNow() { return !!_crInfo; }
function _crClock(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function crInfoHTML(cd) {
  const q = cd.cr, [done, of] = crProg(q), id = crPayOf(q), r = CRR[id] || CRR.credits;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const box = (title, main, small) => `<div class="cri-box"><b>${title}</b><span>${main}</span>${small ? `<small>${small}</small>` : ''}</div>`;
  const stage = q.ladder.length > 1 ? `Stage ${q.tier + 1} of ${q.ladder.length}.` : '';
  let prog;
  if (q.kind === 'big') prog = done >= of ? 'Done' : `Best ${done.toLocaleString()} of ${of.toLocaleString()}`;
  else prog = `${done} of ${of}`;
  if (q.done === 'won' || crCleared(q)) prog = 'Cleared';
  let boxes = '';
  if (q.kind !== 'big' && of <= 8) { boxes = '<i class="cri-pips">'; for (let i = 0; i < of; i++) boxes += `<i class="${i < done ? 'on' : ''}"></i>`; boxes += '</i>'; }
  const pen = crTimed(q.src) ? `Runs out: ${esc((r.penCan() ? r : CRR.credits).penSay)}.` : '';
  const time = crTimed(q.src) ? _crClock(q.timeLeft) : _crClock(typeof clockToGo === 'function' ? clockToGo() : roundSeconds);
  const timeNote = crTimed(q.src) ? pen : 'The level clock.';
  let pays = esc(r.say(Math.max(0, q.tier))) + '.';
  let raise = (q.ladder.length > 1 && q.tier === 0) ? `Raised to stage 2: ${esc(r.say(1))}.` : '';
  let timeMore = '';
  if (crCanRaise(q)) {   // r921: the choice, spelled out
    pays = `Take: ${esc(r.say(q.tier))}.`;
    const miss = crTimed(q.src) ? esc((r.penCan() ? r : CRR.credits).penSay) : 'the challenge is failed';
    raise = `Raise: ${esc(crReqText(q, q.tier + 1))} Pays ${esc(r.say(q.tier + 1))} instead. Miss it: ${miss}.`;
    if (q.hold != null) timeMore = ` Takes the reward itself in ${Math.max(0, q.hold)}s.`;
  }
  return `<div class="cri-wrap">`
       + box('REQUIREMENT', esc(crReqText(q)), stage)
       + `<div class="cri-two">` + box('TIME LEFT', time, timeNote + timeMore) + box('PROGRESS', prog + boxes, '') + `</div>`
       + box('REWARD', pays, raise)
       + `</div>`;
}
function crInfoClose() {
  const h = _crInfo; if (!h) return;
  _crInfo = null;
  clearInterval(h.timer);
  document.removeEventListener('keydown', h.onKey, true);
  if (h.ctl) h.ctl.close(true);
  if (typeof keysReturn === 'function' && h.keys) keysReturn();
  // the clock is ours to give back only while no screen between rounds has the board
  if (h.held && !roundEnded && !(typeof readHoldScreenUp === 'function' && readHoldScreenUp())
      && !(typeof runIsOver === 'function' && runIsOver())) gameTimerPaused = false;
  if (typeof sfxKeyClick === 'function') { try { sfxKeyClick('up'); } catch (e) {} }
}
// r921: TAKE or RAISE from the details screen (also what the ?crfx demos press).
function crInfoAct(kind) {
  const h = _crInfo; if (!h) return;
  const hit = crFindById(h.id);
  crInfoClose();
  if (!hit || !crCanRaise(hit[2].cr)) return;
  if (kind === 'raise') crRaise(hit[2]); else crCollect(hit[2]);
}
// True when the screen is up (the tap is answered).
function crInfoOpen(r, c) {
  const cd = gridData[r]?.[c];
  if (_crInfo) return true;
  if (!cd || !cd.cr || !cd.cr.ladder) return false;
  const stageOk = typeof boardScreenOpen === 'function' && typeof bsStage === 'function' && bsStage();
  if (!stageOk || roundEnded || (typeof runIsOver === 'function' && runIsOver())
      || (typeof keysTaken === 'function' && keysTaken())) { crShowInfo(r, c); return false; }
  const h = { id: cd._id, held: false, keys: false };
  const hold = () => { if (!roundEnded && !gameTimerPaused) { gameTimerPaused = true; h.held = true; } };
  hold();
  const can = crCanRaise(cd.cr);
  const resume = () => crInfoClose(), take = () => crInfoAct('take'), raise = () => crInfoAct('raise');
  const ctl = boardScreenOpen({ head: can ? `> STAGE ${cd.cr.tier + 1} CLEARED · GAME PAUSED` : '> CHALLENGE · GAME PAUSED',
    html: crInfoHTML(cd), cls: 'cri-screen' + (can ? ' cri-choice' : ''),
    keys: can ? [{ label: 'TAKE', primary: true, fn: take }, { label: 'RAISE', fn: raise }, { label: 'RESUME', dim: true, fn: resume }]
              : [{ label: 'RESUME', primary: true, fn: resume }] });
  if (!ctl) { if (h.held) gameTimerPaused = false; crShowInfo(r, c); return false; }
  h.ctl = ctl; _crInfo = h;
  if (typeof keysTake === 'function') {
    keysTake(can ? { play: { word: 'TAKE', fn: take }, disc: { word: 'RAISE', fn: raise }, swap: { word: 'RESUME', fn: resume } }
                 : { play: { word: 'RESUME', fn: resume } });
    h.keys = true;
  }
  // a tap on the glass once the header is typed resumes (the quarter screen's rule)
  ctl.el.addEventListener('pointerdown', e => { if (!ctl.finishTyping && !e.target.closest('.bs-key')) crInfoClose(); }, true);
  h.onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); crInfoClose(); } };
  document.addEventListener('keydown', h.onKey, true);
  // While it is up: hold the clock if something else let it go, follow the card,
  // and leave when the card or the level is gone.
  h.timer = setInterval(() => {
    if (_crInfo !== h) return;
    const hit = crFindById(h.id);
    if (!hit || roundEnded || (typeof runIsOver === 'function' && runIsOver())
        || (typeof readHoldScreenUp === 'function' && readHoldScreenUp())
        || (typeof boardScreenOpenNow === 'function' && boardScreenOpenNow() !== ctl)) { crInfoClose(); return; }
    hold();
    const html = crInfoHTML(hit[2]);
    if (html !== h.sig) { h.sig = html; ctl.body.innerHTML = html; }
  }, 250);
  h.sig = crInfoHTML(cd);
  return true;
}

// A tap on a challenge card (input.js) pauses the game and opens its details
// (crInfoOpen, r911). r921 (owner): a cleared card too; TAKE and RAISE are keys on
// that screen. Only where the screen cannot open (no stage, the keys already
// borrowed) does a cleared card fall back to r465's tap = take, double-tap = raise.
const CR_TAP_WAIT_MS = 500;
let _crTapAt = 0, _crTapId = null, _crTapTimer = null;
function crTap(r, c) {
  const cd = gridData[r]?.[c];
  if (!cd || !cd.cr) return;
  if (crFxOn('press') && !cd.cr.done) crFxPress(cd);
  if (cd.cr.done) return;
  if (crInfoOpen(r, c) || !crCanRaise(cd.cr)) return;
  const now = Date.now();
  if (_crTapId === cd._id && now - _crTapAt < CR_TAP_WAIT_MS) {
    clearTimeout(_crTapTimer); _crTapId = null;
    crRaise(cd);
    return;
  }
  _crTapAt = now; _crTapId = cd._id;
  clearTimeout(_crTapTimer);
  _crTapTimer = setTimeout(() => { _crTapId = null; const h = crFindById(cd._id); if (h && crCanRaise(h[2].cr)) crCollect(h[2]); }, CR_TAP_WAIT_MS + 10);
}

// ── Arrival ─────────────────────────────────────────────────────────────────
// Where a card may land. Fall cards have fixed rows: a column card starts at the
// top so it has room to fall, a row card at the bottom so cards can land on it.
// Everything else needs a playable neighbour, or "touch this card" could be
// impossible.
function crSpotsFor(q) {
  const sel = new Set((selected || []).map(([r, c]) => `${r}-${c}`));
  const taken = new Set(crTele.map(t => `${t.r}-${t.c}`));
  const out = [];
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    if (!crOrdinary(gridData[r]?.[c]) || isCellBlocked(r, c) || sel.has(`${r}-${c}`) || taken.has(`${r}-${c}`)) continue;
    if (q.kind === 'colfall' && r !== 0) continue;
    if (q.kind === 'rowhit' && r !== gridRows - 1) continue;
    // no two fall cards locking the same line
    if ((q.kind === 'colfall' || q.kind === 'rowhit') && crCards().some(([cr2, cc2, cd]) =>
        (q.kind === 'colfall' && cd.cr.kind === 'colfall' && cc2 === c) || (q.kind === 'rowhit' && cd.cr.kind === 'rowhit' && cr2 === r))) continue;
    const nb = [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].some(([nr, nc]) => nr >= 0 && nc >= 0 && nr < gridRows && nc < gridCols
      && crOrdinary(gridData[nr]?.[nc]) && !isCellBlocked(nr, nc));
    if (!nb) continue;
    out.push([r, c]);
  }
  return out;
}
function crBusy() {
  return animating || falling || dealPhase || roundEnded || gameTimerPaused
      || (typeof bossActive !== 'undefined' && bossActive);
}
// Pick the cell and pulse it. The card is placed when the pulse ends.
function crBeginArrival(src, tier, idx) {
  if (src === 'seq' && (!crLive() || crRound.solved >= CR_CARDS)) return;
  if (crBusy()) { setTimeout(() => crBeginArrival(src, tier, idx), 300); return; }
  // r900: a Flow card on the one-reward rule has one stage (no take-or-raise).
  const roll = () => { const x = crRollReq(tier); if (src === 'flow' && crFlowFlat()) x.ladder = x.ladder.slice(0, 1); return x; };
  let q = roll(), spots = crSpotsFor(q);
  for (let k = 0; k < 6 && !spots.length; k++) { q = roll(); spots = crSpotsFor(q); }
  if (!spots.length) { setTimeout(() => crBeginArrival(src, tier, idx), 600); return; }
  const [r, c] = _crPick(spots);
  const t = { r, c, src, tier, idx, q };
  crTele.push(t);
  if (crTimed(src)) {
    t.left = Math.round(CR_TELE_MS[src] / 1000);
    const st = src === 'flow' ? crFlowState() : crSpotState();
    if ((st.hints || 0) < 2) {
      st.hints = (st.hints || 0) + 1;
      showMessage(`⚑ A challenge card lands on the marked cell in ${t.left}s. Double-tap the cell to bring it now; discard the card there to refuse it.`, 'var(--c-amber, #ffb347)', { ms: 4600 });
    }
  }
  crTelePaint(t);
  sfxChallengeWarn();
  if (!crTimed(src)) t.timer = setTimeout(() => crLand(t), CR_TELE_MS[src] || 3000);
}
// Flow's warning MARKS A CELL (owner, r463). Plays and falls do not move it:
// whatever card sits there when the count ends is the one the challenge card
// replaces. Discarding the card IN that cell refuses the challenge
// (crTeleOnDiscard, from doDiscard: the player's own discard only, r528). This only keeps the
// pulse drawn - a takeover screen empties #grid and takes it with it.
function crTeleTrack() {
  for (const t of crTele) {
    if (!t.el || !t.el.isConnected) crTelePaint(t);
    else if (typeof cellLeft === 'function') { t.el.style.left = cellLeft(t.c) + 'px'; t.el.style.top = cellTop(t.r) + 'px'; }
  }
}
function crTeleOnDiscard(cells) {
  if (roundEnded) return;   // r545: the Flow deck editor's discard is not on the play board
  for (const t of crTele.slice()) {
    if (!crTimed(t.src)) continue;
    if (!(cells || []).some(([r, c]) => r === t.r && c === t.c)) continue;
    crTeleDrop(t);
    sfxChallengeDodge();
    noteMessage('⚑ Challenge refused');
  }
}
// r606 (owner): a double-tap on a marked cell lands its challenge now (onCardTap,
// above the swap lift: the card in that cell can still be swapped as the SECOND
// card, or with two selected and SWAP). False when no warning marks the cell.
function crTeleNow(r, c) {
  const t = crTele.find(x => x.r === r && x.c === c);
  if (!t) return false;
  clearTimeout(t.timer);
  t.left = null;   // the tick stops counting it; crLand waits out a busy board itself
  crLand(t);
  return true;
}
function crTelePaint(t) {
  const g = document.getElementById('grid'); if (!g || typeof cellLeft !== 'function') return;
  const el = document.createElement('div');
  el.className = 'cr-tele';
  el.style.left = cellLeft(t.c) + 'px'; el.style.top = cellTop(t.r) + 'px';
  el.style.setProperty('--cr-tele-ms', (CR_TELE_MS[t.src] || 3000) + 'ms');
  if (crTimed(t.src)) {
    el.classList.add('cr-tele-flow');
    const total = CR_TELE_MS[t.src] / 1000;
    el.style.setProperty('--cr-tp', String(1 - (t.left ?? total) / total));
    el.innerHTML = `<b>${t.left ?? total}</b>`;
  }
  if (t.el && t.el.isConnected) t.el.remove();
  g.appendChild(el); t.el = el;
}
function crTeleDrop(t) { if (t.el) t.el.remove(); crTele = crTele.filter(x => x !== t); clearTimeout(t.timer); }
function crLand(t) {
  if (t.src === 'seq' && (!crLive() || crRound.solved >= CR_CARDS)) { crTeleDrop(t); return; }
  if (t.src === 'flow' && !crFlowMayRun()) { crTeleDrop(t); return; }
  if (t.src === 'spot' && !crSpotMayRun()) { crTeleDrop(t); return; }
  if (crBusy()) { t.timer = setTimeout(() => crLand(t), 250); return; }
  // r528: a timed warning (Flow, spot) marks THE cell: the card lands there or not at all.
  // It used to fall back to a fresh spot whenever the cell stopped qualifying, and
  // crSpotsFor refuses a SELECTED cell, so lining up the marked card to discard it,
  // or a Sleight falling into the cell, moved the card next door (or, with no spot
  // free, dropped it without a word). A stone / challenge / Reshuffle card in the
  // cell still stops it; a selection on the cell is let go.
  if (crTimed(t.src)) {
    crTeleDrop(t);
    const cd = gridData[t.r]?.[t.c];
    if (cd && !crOrdinary(cd) && !cd._isSleight) return;
    selected = (selected || []).filter(([r, c]) => !(r === t.r && c === t.c));
  } else {
  // The cell may have changed while it pulsed; fall back to a fresh spot. Its own
  // pulse comes off first, or crSpotsFor would count the cell as taken.
  crTeleDrop(t);
  if (!crSpotsFor(t.q).some(([r, c]) => r === t.r && c === t.c)) {
    const s = crSpotsFor(t.q);
    if (!s.length) { if (t.src === 'seq') setTimeout(() => crBeginArrival('seq', t.tier, t.idx), 600); return; }
    [t.r, t.c] = _crPick(s);
  }
  }
  const old = gridData[t.r][t.c], oldEl = crCardEl(old);
  const place = () => {
    const cur = gridData[t.r]?.[t.c];
    if (crTimed(t.src)) {
      if (cur && !crOrdinary(cur) && !cur._isSleight) return;
      if (cur?._isSleight) discardToPlayed(cur);   // keeps its charges (discardToDrawPile drops Sleights)
      else if (cur) discardToDrawPile(cur);
      selected = (selected || []).filter(([r, c]) => !(r === t.r && c === t.c));
    } else {
      if (!crOrdinary(cur)) { if (t.src === 'seq') setTimeout(() => crBeginArrival('seq', t.tier, t.idx), 400); return; }
      discardToDrawPile(cur);
    }
    const q = { ...t.q, src: t.src, idx: t.idx };
    if (typeof crrRewardFor === 'function') q.pay = crrRewardFor(q);   // r671: what it pays is fixed as it lands
    if (crTimed(t.src)) { q.timeLeft = CR_FLOW_TIME; q.timeMax = CR_FLOW_TIME; }
    const card = { rank: '?', suit: 'stone', _isStone: true, _isChallenge: true, _id: `cr-${Date.now()}-${++crSeq}`, cr: q };
    gridData[t.r][t.c] = card;
    render();
    crFxLand(card);
    crShowInfo(t.r, t.c);
  };
  // The old card sinks into the table (the animation lab's Sink look), then the
  // challenge card drops in from above.
  if (oldEl && typeof cardAnimRunner === 'function' && cardAnimRunner('discard', 'sink')) {
    cardAnimRunner('discard', 'sink')({ cards: [oldEl] }).catch(() => {}).then(place);
  } else place();
}

// ── Scoring a hand ──────────────────────────────────────────────────────────
// playHand, after the score is committed and BEFORE the goal check.
function crOnHand(hand, handCells, finalScore) {
  if (typeof crrAfterHand === 'function') crrAfterHand();   // r671: a hand scored without Focus is spent
  if (!crHandPlays) crHandPlays = {};   // a save from before r528
  if (hand) crHandPlays[hand] = (crHandPlays[hand] || 0) + 1;
  if (finalScore > 0) { crRecent.push(finalScore); if (crRecent.length > 12) crRecent.shift(); }
  const cards = (handCells || []).map(cellCard).filter(Boolean);   // r732: a pulled cell carries its own card
  const touches = (r0, c0) => (handCells || []).some(([r, c]) => Math.abs(r - r0) + Math.abs(c - c0) === 1);
  for (const [r, c, cd] of crCards()) {
    const q = cd.cr;
    if (q.done || !q.ladder) continue;
    let inc = false;
    // r555: the touching tier counts only hands that touch the card.
    if (q.touch && !touches(r, c)) continue;
    switch (q.kind) {
      case 'touch': if (touches(r, c)) { q.prog++; inc = true; } break;
      case 'hand':  if (hand === q.hand) { q.prog++; inc = true; } break;
      // r910: every named rank is in the hand (a second rank counts; a wild is no rank)
      case 'rank':  if ((q.ranks || []).every(rk => cards.some(x => !isWildCard(x) && (x.rank === rk || x.rank2 === rk)))) { q.prog++; inc = true; } break;
      case 'suit':  if (cards.filter(x => x.suit === q.suit && !isWildCard(x)).length >= q.per) { q.prog++; inc = true; } break;
      case 'size':  if (handCells.length >= q.per) { q.prog++; inc = true; } break;
      case 'big':   if (finalScore > q.prog) { q.prog = Math.round(finalScore); inc = true; } break;
      case 'types': if (!q.seen.includes(hand)) { q.seen.push(hand); q.prog = q.seen.length; inc = true; } break;
      default: continue;   // fall cards count on the board, not on hands
    }
    if (inc) crAdvance(cd);
  }
}

// ── Fall cards ──────────────────────────────────────────────────────────────
// removeAndFall snapshots the fall cards before it moves anything and compares
// at its tail. r517: an IMPACT is either - the card moved down, or the cell above it
// holds a different card - for both kinds, and counts once per fall.
function crBeforeFall() {
  crFallSnap = crCards().filter(([, , cd]) => cd.cr.kind === 'colfall' || cd.cr.kind === 'rowhit')
    .map(([r, c, cd]) => ({ id: cd._id, r, c, above: r > 0 ? (gridData[r - 1]?.[c]?._id ?? null) : null }));
}
function crAfterFall() {
  const snap = crFallSnap; crFallSnap = null;
  if (!snap || !snap.length) return;
  for (const s of snap) {
    const h = crFindById(s.id); if (!h) continue;
    const [r, c, cd] = h, q = cd.cr;
    if (q.done) continue;
    let hit = false;
    if (r > s.r) hit = true;
    else if (r > 0) { const now = gridData[r - 1]?.[c]?._id ?? null; hit = now != null && now !== s.above; }
    if (!hit) continue;
    q.prog++;
    crAdvance(cd);
  }
}
// doDiscard: refused while a selected card shares a fall card's locked line.
function crDiscardLocked(cells) {
  const locks = crCards().filter(([, , cd]) => !cd.cr.done && (cd.cr.kind === 'colfall' || cd.cr.kind === 'rowhit'));
  for (const [r0, c0, cd] of locks)
    if ((cells || []).some(([r, c]) => cd.cr.kind === 'colfall' ? c === c0 : r === r0))
      return cd.cr.kind === 'colfall' ? 'No discards in a challenge card’s column' : 'No discards in a challenge card’s row';
  return null;
}
// The locked line, drawn behind the cards. Called from render's tail.
// ── The phone bubble (r897, owner) ──────────────────────────────────────────
// Portrait, and the drawn card under CR_COMPACT_W / _H design px: the face is the stage
// number and the progress boxes; the ask and the pay line are in a bubble two cells wide
// beside the card, on the side where it covers the fewest cards (above, below, right, left;
// inside the board). It is up when the card lands; a tap on the card or the bubble hides
// it, a tap on the card opens its details (r911 crInfoOpen); `cr.bub` false = hidden.
const CR_COMPACT_W = 60, CR_COMPACT_H = 78;
function crCompact() {
  if (document.getElementById('stage')?.classList.contains('landscape')) return false;
  const w = typeof CARD_VIS_W !== 'undefined' ? CARD_VIS_W : CARD_W, h = typeof CARD_VIS_H !== 'undefined' ? CARD_VIS_H : CARD_H;
  return w < CR_COMPACT_W || h < CR_COMPACT_H;
}
function crBubbleSync() {
  const g = document.getElementById('grid'); if (!g) return;
  const want = new Map();
  if (crCompact() && typeof cellLeft === 'function' && !(typeof roundEnded !== 'undefined' && roundEnded))
    for (const [r, c, cd] of crCards()) { const q = cd.cr; if (q && q.ladder && !q.done && !crCanRaise(q) && q.bub !== false && crCardEl(cd)) want.set(String(cd._id), [r, c, cd]); }
  g.querySelectorAll('.cr-bub').forEach(e => { if (!want.has(e.dataset.id)) e.remove(); });
  want.forEach(([r, c, cd], id) => {
    const q = cd.cr;
    let el = g.querySelector(`.cr-bub[data-id="${id}"]`);
    if (!el) {
      el = document.createElement('div'); el.className = 'cr-bub'; el.dataset.id = id;
      const hide = e => { e.stopPropagation(); e.preventDefault(); const h = crCards().find(x => String(x[2]._id) === id); if (h) h[2].cr.bub = false; el.remove(); };
      ['pointerdown', 'pointerup', 'pointermove'].forEach(t => el.addEventListener(t, e => e.stopPropagation()));
      el.addEventListener('click', hide);
      g.appendChild(el);
    }
    const stage = q.ladder.length < 2 ? 'ONE STAGE' : `STAGE ${q.tier + 1}`;
    const html = `<div class="cr-head"><span class="cr-stage d${crDiff(q)}">${stage}</span></div><div class="cr-req">${crReqShort(q)}</div>${(typeof crrFaceHTML === 'function') ? crrFaceHTML(q) : ''}`;
    if (el._html !== html) { el.innerHTML = html; el._html = html; }
    el.className = 'cr-bub ' + (crCardEl(cd).className.match(/cr-(slap|tap|thud)/) || [''])[0];
    // Where: two cells wide, one tall. Count the cards each place would cover.
    const cols = Math.min(2, gridCols), opts = [];
    const add = (rr, c0, side) => { if (rr < 0 || rr >= gridRows || c0 < 0 || c0 + cols > gridCols) return;
      let n = 0; for (let k = 0; k < cols; k++) { if (rr === r && c0 + k === c) return; const x = gridData[rr]?.[c0 + k]; if (x) n += x._isChallenge ? 3 : 1; }
      opts.push({ rr, c0, n, side }); };
    [c, c - 1].forEach(c0 => { add(r - 1, c0, 'up'); add(r + 1, c0, 'down'); });
    add(r, c + 1, 'right'); add(r, c - cols, 'left');
    if (!opts.length) { el.remove(); return; }
    opts.sort((p1, p2) => p1.n - p2.n);
    const o = opts[0];
    el.dataset.side = o.side;
    el.style.left = cellLeft(o.c0) + 'px'; el.style.top = cellTop(o.rr) + 'px';
    el.style.width = (cellLeft(o.c0 + cols - 1) + CARD_W - cellLeft(o.c0)) + 'px'; el.style.height = CARD_H + 'px';
  });
}
function crPaintLocks() {
  const g = document.getElementById('grid'); if (!g) return;
  if (crTele.length && g.querySelector('[data-card-id]')) crTeleTrack();
  crBubbleSync();
  g.querySelectorAll('.cr-lock').forEach(e => e.remove());
  if (!g.querySelector('[data-card-id]') || typeof cellLeft !== 'function') return;
  const W = cellLeft(gridCols - 1) + CARD_W - cellLeft(0), H = cellTop(gridRows - 1) + CARD_H - cellTop(0);
  for (const [r, c, cd] of crCards()) {
    if (cd.cr.done || (cd.cr.kind !== 'colfall' && cd.cr.kind !== 'rowhit')) continue;
    const el = document.createElement('div');
    el.className = 'cr-lock cr-lock-' + (cd.cr.kind === 'colfall' ? 'col' : 'row');
    if (cd.cr.kind === 'colfall') { el.style.left = (cellLeft(c) - 3) + 'px'; el.style.top = (cellTop(0) - 3) + 'px'; el.style.width = (CARD_W + 6) + 'px'; el.style.height = (H + 6) + 'px'; }
    else { el.style.left = (cellLeft(0) - 3) + 'px'; el.style.top = (cellTop(r) - 3) + 'px'; el.style.width = (W + 6) + 'px'; el.style.height = (CARD_H + 6) + 'px'; }
    g.appendChild(el);
  }
}

// ── Clear, raise, collect, fail ─────────────────────────────────────────────
// After any progress: has the current tier been reached?
function crAdvance(cd) {
  const q = cd.cr;
  if (q.done) return;
  if (q.prog >= crTarget(q) && q.banked < q.tier) {
    q.banked = q.tier;
    if (q.src === 'seq' && crRound && !q.counted) {
      q.counted = true; crRound.solved++;
      // r616 (owner): the next round card is sent for now, not when this one leaves the
      // board, so the take-or-raise pause and a raise never eat the round's clock.
      if (!q.sentNext) { q.sentNext = true; if (crLive() && crRound.solved < CR_CARDS) setTimeout(() => crBeginArrival('seq', crRound.solved + 1, crRound.solved), 700); }
    }
    if (q.tier >= q.ladder.length - 1) { crCollect(cd); return; }
    q.hold = CR_CLEAR_HOLD;
    crRepaint(cd); crFxClear(cd);
    showMessage(`⚑ Cleared · tap the card to take ${crrSay(crPayOf(q), 0)} or raise: ${crReqText(q, q.tier + 1)} (${crrSay(crPayOf(q), 1)})`, 'var(--gold)', { ms: 4200 });
    return;
  }
  crRepaint(cd); crFxIncrement(cd);
}
function crRaise(cd) {
  const q = cd.cr;
  if (!crCanRaise(q)) return;
  const was = crReqShort(q);
  q.tier++; q.hold = null;
  crRepaint(cd); crFxRaise(cd, was);
  noteMessage(`⚑ Raised: ${crReqText(q)}`);
  if (q.prog >= crTarget(q)) crAdvance(cd);   // already there: banks at once
}
// Take the banked stage's payout (r671: one reward, stage 1's tier or stage 2's).
// In a challenge round the next card follows.
function crCollect(cd, opts) {
  const q = cd.cr;
  if (q.done || q.banked < 0) return;
  const live = opts && opts.live != null ? opts.live : !roundEnded;
  q.done = 'won';
  if (typeof ulBump === 'function') ulBump('challenges');   // r706
  crRepaint(cd); crFxSolve(cd);
  const cardEl = crCardEl(cd);
  // r677 'take': the plate leaves from the figure it pays.
  const src = (crFxOn('take') && cardEl && cardEl.querySelectorAll('.cr-pay b')[q.banked]) || cardEl;
  const said = crrPayCard(q, q.banked, { el: src, live, cd });   // r685: the challenge knacks (js/challenge-knacks.js)
  if (q.src === 'seq' && crRound) {
    const left = CR_CARDS - crRound.solved;
    showMessage(left > 0 ? `⚑ Challenge ${crRound.solved}/${CR_CARDS} done · ${said}`
                         : `⚑ All ${CR_CARDS} challenges done · ${said} · ${gridName('prize')} earned`, 'var(--gold)');
  } else showMessage(`⚑ Challenge done · ${said}`, 'var(--gold)');
  crQueue.push(cd._id);
  setTimeout(crDrain, crFxOn('take') ? 900 : 700);   // r677: the stamp is read before it goes
}
// r865 (owner's bug): the level ends while a card sits cleared and untaken (the
// hand that cleared it also met the goal, or a later one did). The round-end sweep
// takes every card off the board before crSettle looks, so the card was thrown away
// unpaid. Now it is TAKEN the moment the level is cleared, on the board, with its
// stamp and plate. Paid off the clock: seconds, stock and Focus wait for the next
// level (crPending). A raised card that has not made its stage is not cleared and
// keeps today's rule. Called from captureGoalHand and before every board sweep.
function crLevelCleared() {
  for (const [, , cd] of crCards()) if (cd.cr && cd.cr.ladder && crCleared(cd.cr)) crCollect(cd, { live: false });
}
// survivalRecycleBoard (r865): does a challenge card stay in its cell through Flow's
// redeal? Only one that is still running; a finished one leaves (Trophy Case's
// Sleight, if it was still waiting for the cell, goes into the deck).
function crRedealKeeps(cd) {
  if (!cd || !cd._isChallenge || !cd.cr) return false;
  if (!cd.cr.done) return true;
  crReleaseBecomes(cd);
  return false;
}
// The card's clock ran out short of its current stage. r671 (owner): it charges
// stage 1's reward IN REVERSE (crrPenaltyPlan), and a raised card loses its banked
// stage as well. r504: the card STAYS on the board and charges the penalty as a
// burst: a red plate flies from the card to the readout it costs and the cost is
// charged when it lands, with a hit sound and its own animation (a downgrade, a
// Trick leaving the tray...). The card leaves after it, and the notice prints then.
// crFailGen guards the timers against a new run (crReset).
let crFailGen = 0;
const crFailing = new Set();   // ids of failed cards still charging
const CR_FAIL_LEAD = 560, CR_FAIL_STEP = 640;   // ms: the fail shake, then one burst each
function crFail(cd) {
  const q = cd.cr;
  const lostBank = q.banked >= 0;
  q.done = 'lost';
  crRepaint(cd); crFxFail(cd);
  const plan = crrPenaltyPlan(crPayOf(q));
  const hits = [{ to: plan.to, label: plan.label, pay: el => { plan.said = plan.take(el) || plan.say; } }];
  const gen = crFailGen, id = cd._id;
  crFailing.add(id);
  hits.forEach((h, i) => setTimeout(() => { if (gen === crFailGen) crFxPenalty(id, h, i); }, CR_FAIL_LEAD + i * CR_FAIL_STEP));
  // The notice prints after the burst: printed first, it hung over the readout the
  // burst flies into.
  setTimeout(() => {
    if (gen !== crFailGen) return;
    crFailing.delete(id);
    showMessage(`⚑ ${lostBank ? 'Raise failed · stage 1 lost' : 'Challenge failed'} · ${plan.said || plan.say}`, 'var(--red)');
    crQueue.push(id); crDrain();
  }, CR_FAIL_LEAD + (hits.length - 1) * CR_FAIL_STEP + CR_FAIL_FLY + 260);
}
// The card leaves (a fresh card takes its cell); in a challenge round the next
// one is sent for. Never on top of a live fall.
function crDrain() {
  if (!crQueue.length) return;
  if (animating || falling) return;   // the fall's tail calls back
  // A round that is over (the goal hand's finale, a level-up screen) keeps the
  // card until play resumes; crOnRoundStart drains it then.
  if (roundEnded || gameTimerPaused || dealPhase) { setTimeout(crDrain, 500); return; }
  const ids = crQueue.splice(0);
  let nextSeq = false;
  for (const id of ids) {
    const h = crFindById(id);
    if (h) {
      const [r, c, cd] = h;
      crFxLeave(cd).then(() => {
        const again = crFindById(id);
        if (!again) return;
        // r685: Trophy Case's Sleight takes the cell the card leaves, turning over as it lands.
        const into = cd.cr.becomes; cd.cr.becomes = null;
        gridData[again[0]][again[1]] = into || drawCard() || null; render();
        const el = into && document.querySelector(`#grid [data-card-id="${into._id}"]`);
        if (el && typeof el.animate === 'function') el.animate([{ rotate: 'y 90deg', scale: 1.15 }, { rotate: 'y 0deg', scale: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
      });
      if (cd.cr.src === 'seq' && !cd.cr.sentNext) nextSeq = true;
    }
  }
  if (nextSeq && crLive() && crRound.solved < CR_CARDS) setTimeout(() => crBeginArrival('seq', crRound.solved + 1, crRound.solved), 700);
}

// ── The clock ───────────────────────────────────────────────────────────────
// The round tick, once per second of live clock. Flow cards count down; the Flow
// spawner reads the session clock.
function crTick() {
  const held = animating || falling || dealPhase || roundEnded;   // r545: no taps land now, so the warning waits
  for (const t of crTele.slice()) {
    if (!crTimed(t.src) || t.left == null || held) continue;
    t.left--;
    if (t.el) { t.el.style.setProperty('--cr-tp', String(1 - t.left / (CR_TELE_MS[t.src] / 1000))); const b = t.el.querySelector('b'); if (b) b.textContent = Math.max(0, t.left); }
    if (t.left <= 3 && t.left > 0) sfxChallengeTick();
    if (t.left <= 0) { t.left = null; crLand(t); }
  }
  for (const [, , cd] of crCards()) {
    const q = cd.cr;
    if (q.done || !q.ladder) continue;
    // A cleared card nobody answered takes its payout by itself.
    if (crCanRaise(q) && q.hold != null) { if (--q.hold <= 0) { crCollect(cd); continue; } }
    if (!crTimed(q.src)) continue;
    q.timeLeft = Math.max(0, (q.timeLeft || 0) - 1);
    crRepaint(cd);
    if (q.timeLeft <= 5 && q.timeLeft > 0 && !crCleared(q)) sfxChallengeTick();
    if (q.timeLeft <= 0) { if (crCleared(q)) crCollect(cd); else crFail(cd); }
  }
  crFlowTick();
  crSpotTick();
}

// ── Flow spawning ───────────────────────────────────────────────────────────
function crFlowState() { return crFlow || (crFlow = { at: null, used: 0, rolled: null, steps: [], qlv: 0, owed: 0, bonus: 0 }); }
// May a Flow card arrive or keep pulsing right now? Never in a boss, the
// walkthrough, or within a minute of either end of one.
function crFlowMayRun() {
  if (typeof flowActive !== 'function' || !flowActive()) return false;
  if (typeof bossActive !== 'undefined' && bossActive) return false;
  if (typeof tutorialActive === 'function' && tutorialActive()) return false;
  return (typeof clockToGo === 'function' ? clockToGo() : roundSeconds) >= CR_FLOW_TIME + crFlowGap();   // r872: time to the review's mark
}
// r528 (owner): cards come near the start of a level. Once per level (startRoundTimer
// also runs on resumes), while the cycle has room, roll CR_FLOW_LEVEL_CHANCE; a hit
// arrives CR_FLOW_LEVEL_DELAY live seconds in. The boss gaps still hold: nothing in the
// first minute of a cycle, and crFlowMayRun at the moment it arrives.
function crFlowLevelStart() {
  if (typeof flowActive !== 'function' || !flowActive()) return;
  if (typeof bossActive !== 'undefined' && bossActive) return;
  const st = crFlowState();
  if (st.rolled === level) return;
  st.rolled = level;
  const [a, b] = CR_FLOW_LEVEL_DELAY;
  if (crFlowFlat()) {
    // r900 (owner): every CR_FLOW_EVERY-th level OWES a card. One at a time:
    // a card owed while another is live arrives when that one is done (crFlowTick).
    // The Challenge Dial: up, the levels in between owe one that often too; down, a due
    // level skips it that often. None on the walkthrough or at the level cap.
    st.qlv = (st.qlv || 0) + 1;   // counted on the walkthrough too, so the levels after it keep their places
    if (typeof tutorialActive === 'function' && tutorialActive()) return;
    if (typeof flowLevelCap === 'function' && level >= flowLevelCap()) return;
    // r903 (owner): the EVEN levels of the run are the card levels, and a Line Quotas
    // level (every fifth, js/level-types.js) takes the level: no card is owed on it.
    if (typeof flowLinesLevel === 'function' && flowLinesLevel(level)) return;
    const m = crChanceMult(), p = level % CR_FLOW_EVERY === 0 ? m : m - 1;
    if (p > 0 && Math.random() < p) st.owed = (st.owed || 0) + 1;
    if (st.owed > 0) st.at = roundSeconds - Math.round(a + Math.random() * (b - a));
    return;
  }
  st.at = null;
  const S = (typeof flowSessionSeconds === 'function') ? flowSessionSeconds() : 300;
  if ((st.used || 0) >= CR_FLOW_PER_CYCLE || roundSeconds > S - CR_FLOW_BOSS_GAP) return;
  if (Math.random() >= CR_FLOW_LEVEL_CHANCE * crChanceMult()) return;
  st.at = roundSeconds - Math.round(a + Math.random() * (b - a));
}
function crFlowTick() {
  if (typeof flowActive !== 'function' || !flowActive()) return;
  if (typeof bossActive !== 'undefined' && bossActive) return;
  const st = crFlowState();
  if (crFlowFlat()) {
    if (!(st.owed > 0) || roundEnded) return;
    if (typeof roundQuota !== 'undefined' && roundQuota && roundQuota.kind === 'lines') return;   // r903: a Line Quotas level brings no card; one still owed waits for the next level
    if (st.at != null && roundSeconds > st.at) return;
    // The warning's seconds count too: the card must be able to run its whole clock before the review.
    if (clockToGo() < CR_FLOW_TIME + crFlowGap() + Math.round(CR_TELE_MS.flow / 1000)) return;
    if (crAnyLive()) { st.wait = 3; return; }
    if (st.wait > 0) { st.wait--; return; }
    st.at = null; st.owed--; st.used = (st.used || 0) + 1;
    crFlowSpawn();
    return;
  }
  if (!crFlowMayRun() || roundEnded) return;
  if (st.at != null && roundSeconds <= st.at) {
    st.at = null;
    if (!crAnyLive()) { st.used = (st.used || 0) + 1; crFlowSpawn(); }
  }
}
// r545 (owner): one challenge at a time, never two. A card still warning, or on
// the board and not finished, keeps the next one away (that level's roll is spent).
function crAnyLive() {
  return crTele.length > 0 || crCards().some(([, , cd]) => !cd.cr.done);
}
function crFlowSpawn() {
  const w = CR_FLOW_TIER_W, tot = w.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot, tier = 1;
  for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) { tier = i + 1; break; } }
  crBeginArrival('flow', tier, 0);
}
// flowTriggerBoss: nothing overlaps a boss. Cards on the board leave quietly.
function crFlowCancel() {
  crTele.filter(t => t.src === 'flow').forEach(crTeleDrop);
  for (const [r, c, cd] of crCards()) if (cd.cr.src === 'flow') gridData[r][c] = drawCard() || null;
  const st = crFlowState(); st.at = null;
}
// flowEndBoss: a fresh cycle. The level the boss interrupted does not roll again.
function crFlowNewCycle() { const st = crFlowState(); st.used = 0; st.at = null; st.qlv = 0; st.owed = 0; st.wait = 0; }
// flowrMaybeStart (r671): the picks Flow's challenge cards paid since the last
// level-up, as reward chain steps ({ kind, floor }). Spent once.
// r900: the extra rewards finished Flow cards have earned since the last level-up. Spent once.
function crTakeFlowBonus() { const st = crFlowState(), n = st.bonus || 0; st.bonus = 0; return n; }
function crTakeFlowSteps() {
  const st = crFlowState(), out = st.steps || [];
  st.steps = [];
  return out;
}

// ── Spot cards (r482) ───────────────────────────────────────────────────────
function crSpotState() { return crSpot || (crSpot = { at: null, hints: 0 }); }
function crSpotMayRun() {
  if (typeof isActMode !== 'function' || !isActMode()) return false;
  if (typeof crModeHasCards === 'function' && !crModeHasCards()) return false;   // r730
  if (typeof survivalActive === 'function' && survivalActive()) return false;
  if (typeof bossActive !== 'undefined' && bossActive) return false;
  if (typeof tutorialActive === 'function' && tutorialActive()) return false;
  if (crRound) return false;   // a challenge round has its own cards
  return !roundEnded && roundSeconds > CR_FLOW_TIME + 5;
}
// Rolled once per round at its start: maybe one card, arriving at a random point
// that leaves the card its full clock plus a beat.
function crSpotRoll() {
  const st = crSpotState();
  // startRoundTimer also runs on resumes (pause, dev panel, a shop): one roll a level.
  if (st.rolled === level) return;
  st.rolled = level; st.at = null;
  if (!crSpotMayRun() || Math.random() >= CR_SPOT_CHANCE * crChanceMult()) return;
  const hi = roundSeconds - 15, lo = CR_FLOW_TIME + 10;
  if (hi <= lo) return;
  st.at = Math.round(lo + Math.random() * (hi - lo));
}
function crSpotTick() {
  const st = crSpot;
  if (!st || st.at == null || roundSeconds > st.at) return;
  st.at = null;
  if (!crSpotMayRun() || crAnyLive()) return;
  const w = CR_FLOW_TIER_W, tot = w.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot, tier = 1;
  for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) { tier = i + 1; break; } }
  crBeginArrival('spot', tier, 0);
}
// The round is over: a spot card still pulsing never lands, one on the board
// leaves (a banked stage is paid, an open one costs nothing).
function crSpotSettle() {
  const st = crSpotState();
  st.at = null;
  crTele.filter(t => t.src === 'spot').forEach(crTeleDrop);
  for (const [r, c, cd] of crCards()) {
    if (cd.cr.src !== 'spot') continue;
    if (crCleared(cd.cr)) showMessage(`⚑ Challenge done · ${crrPayCard(cd.cr, cd.cr.banked, { live: false })}`, 'var(--gold)');
    crReleaseBecomes(cd);
    gridData[r][c] = drawCard() || null;
  }
  crQueue = crQueue.filter(id => crFindById(id));
  return Promise.resolve();
}

// r685: a card leaving at a round's end with Trophy Case's Sleight still waiting
// for its cell sends the Sleight into the deck instead.
function crReleaseBecomes(cd) {
  if (!cd || !cd.cr || !cd.cr.becomes) return;
  drawPile.push(cd.cr.becomes); cd.cr.becomes = null;
  if (typeof updateDeckHud === 'function') updateDeckHud();
}

// ── The challenge round's clock and settlement ──────────────────────────────
function crOnClockOut() {
  // A cleared, unanswered round card takes its payout; a raised one that did not
  // make its tier is a fail and no longer counts as done.
  for (const [, , cd] of crCards()) {
    const q = cd.cr;
    if (q.src !== 'seq' || q.done || !q.ladder) continue;
    if (crCleared(q)) crCollect(cd);
    else if (q.counted && crRound) { q.counted = false; crRound.solved--; }
  }
  // Goal met and every card done, but no hand ended the round (the last card
  // cleared by a fall): end it through the interlude so the prize and mini grids
  // are paid, not the legacy level-up path.
  if (!crHoldsGoal()) {
    if (!crRound || crRound.over || goalReachedThisRound || !roundQuotaMet()) return false;
    crRound.over = true;
    goalReachedThisRound = true; roundEnded = true;
    if (typeof touchUpOnClear === 'function') touchUpOnClear([]);
    if (typeof moneyOnClear === 'function') moneyOnClear();
    clearInterval(roundInterval); roundInterval = null;
    gameTimerPaused = true; frozenRoundSeconds = roundSeconds;
    if (typeof flashRoundEnd === 'function') flashRoundEnd();
    setTimeout(() => startInterlude(), 900);
    return true;
  }
  crRound.over = true;
  if (!roundQuotaMet()) { crRound.over = false; return false; }
  crRound.result = 'lost';
  goalReachedThisRound = true;
  if (typeof touchUpOnClear === 'function') touchUpOnClear([]);
    if (typeof moneyOnClear === 'function') moneyOnClear();
  roundEnded = true;
  clearInterval(roundInterval); roundInterval = null;
  gameTimerPaused = true;
  frozenRoundSeconds = roundSeconds;
  crTele.filter(t => t.src === 'seq').forEach(crTeleDrop);
  const at = crCards().find(([, , cd]) => cd.cr.src === 'seq' && !cd.cr.done);
  if (at) { at[2].cr.done = 'lost'; crRepaint(at[2]); crFxFail(at[2]); }
  showMessage(`⚑ Out of time · ${crRound.solved}/${CR_CARDS} challenges solved`, 'var(--red)');
  if (typeof flashRoundEnd === 'function') flashRoundEnd();
  setTimeout(() => startInterlude(), 900);
  return true;
}
// r671: the picks challenge cards paid this round open last (crrRunScreens).
function crSettle() {
  const spot = crSpotSettle();
  return (crRound ? spot.then(crSettleRound) : spot).then(() => crrRunScreens());
}
function crSettleRound() {
  crTele.filter(t => t.src === 'seq').forEach(crTeleDrop);
  for (const [r, c, cd] of crCards()) {
    if (cd.cr.src !== 'seq') continue;
    // Cleared but never taken: paid as if taken. With no clock left, what needs
    // one waits for the next round (crPending).
    if (crCleared(cd.cr)) showMessage(`⚑ Challenge done · ${crrPayCard(cd.cr, cd.cr.banked, { live: false })}`, 'var(--gold)');
    crReleaseBecomes(cd);
    gridData[r][c] = drawCard() || null;
  }
  crQueue = [];
  if (!crRound.result) crRound.result = crRound.solved >= CR_CARDS ? 'won' : 'lost';
  crRound.over = true;
  // Penalty grid first (a lost round), then the cards' picks, then the ordinary rewards.
  return crRound.result === 'lost' ? new Promise(res => openPenaltyGrid(res)) : Promise.resolve();
}
function crTakePrize() {
  const won = !!(crRound && crRound.result === 'won');
  if (crRound && crRound.result) crRound = null;
  return won;
}
function crReset() {
  if (_crInfo) crInfoClose();
  crFailGen++; crFailing.clear();   // drops a failed card's penalty bursts still to come
  crTele.forEach(t => { if (t.el) t.el.remove(); clearTimeout(t.timer); });
  crRound = null; crArmed = null; crFlow = null; crSpot = null; crHandPlays = {}; crTele = []; crQueue = []; crRecent = []; crFallSnap = null;
  if (typeof crrReset === 'function') crrReset();
}

// ══════════════════════════════════════════════════════════════════════════════
// LOOKS. WAAPI on the standalone translate / scale / rotate properties, so they
// compose with the heartbeat's transform, and every animation cancels on finish.
// ══════════════════════════════════════════════════════════════════════════════
function _crAnim(el, frames, opts) {
  if (!el || typeof el.animate !== 'function') return Promise.resolve();
  const a = el.animate(frames, opts);
  return a.finished.catch(() => {}).then(() => a.cancel());
}
// Small particles in #grid at a card's centre.
function crBurst(cd, n, cls, spread) {
  const el = crCardEl(cd), g = document.getElementById('grid');
  if (!el || !g) return;
  const x = el.offsetLeft + el.offsetWidth / 2, y = el.offsetTop + el.offsetHeight / 2;
  const rnd = typeof fxRandom === 'function' ? fxRandom : Math.random;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'cr-p ' + cls;
    p.style.left = x + 'px'; p.style.top = y + 'px';
    g.appendChild(p);
    const ang = (cls === 'cr-dust') ? (Math.PI * (0.05 + 0.9 * rnd())) : rnd() * Math.PI * 2;
    const d = spread * (0.5 + rnd() * 0.6);
    const dx = Math.cos(ang) * d * (cls === 'cr-dust' ? 1 : 1), dy = (cls === 'cr-dust' ? -Math.abs(Math.sin(ang)) * d * 0.35 + el.offsetHeight * 0.4 : Math.sin(ang) * d);
    p.animate([{ translate: '0px 0px', scale: '1', opacity: 1 }, { translate: `${dx}px ${dy}px`, scale: '0.3', opacity: 0 }],
      { duration: 480 + rnd() * 260, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.catch(() => {}).then(() => p.remove());
  }
}
// Dropped in from above: big and high, then it lands with a squash.
function crFxLand(cd) {
  sfxChallengeLand();
  const el = crCardEl(cd);
  _crAnim(el, [
    { translate: '0px -140px', scale: '1.6', rotate: '-8deg', opacity: 0, filter: 'drop-shadow(0 40px 14px rgba(0,0,0,.6))' },
    { translate: '0px -40px', scale: '1.2', rotate: '-3deg', opacity: 1, offset: 0.55 },
    { translate: '0px 3px', scale: '1.12 0.84', rotate: '0deg', offset: 0.8, filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.6))' },
    { translate: '0px -2px', scale: '0.96 1.05', offset: 0.9 },
    { translate: '0px 0px', scale: '1', opacity: 1 } ], { duration: 620, easing: 'cubic-bezier(.45,0,.4,1)' });
  setTimeout(() => crBurst(cd, 10, 'cr-dust', 46), 480);
}
function crFxIncrement(cd) {
  const el = crCardEl(cd), fam = crFamily(cd.cr);
  if (fam === 'slap') {
    sfxChallengeSlap();
    _crAnim(el, [ { scale: '1', rotate: '0deg' }, { scale: '1.18 0.82', rotate: '-4deg', offset: 0.25 },
                  { scale: '0.94 1.06', rotate: '3deg', offset: 0.55 }, { scale: '1', rotate: '0deg' } ], { duration: 360, easing: 'ease-out' });
    crBurst(cd, 6, 'cr-spark', 34);
  } else if (fam === 'tap') {
    sfxChallengeTap();
    _crAnim(el, [ { scale: '1' }, { scale: '1.08', offset: 0.3 }, { scale: '1' } ], { duration: 300, easing: 'ease-out' });
    crBurst(cd, 8, 'cr-ring', 30);
  } else {
    sfxChallengeThud();
    _crAnim(el, [ { translate: '0px -10px', scale: '1' }, { translate: '0px 2px', scale: '1.16 0.8', offset: 0.35 },
                  { translate: '0px -3px', scale: '0.95 1.06', offset: 0.65 }, { translate: '0px 0px', scale: '1' } ], { duration: 420, easing: 'ease-out' });
    crBurst(cd, 12, 'cr-dust', 52);
  }
  const b = el && el.querySelector('.cr-box.on:last-of-type');
  if (b) _crAnim(b, [{ scale: '1.9' }, { scale: '1' }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' });
}
// A tier cleared: a stamp, and the card lifts and glows while it waits for an answer.
function crFxClear(cd) {
  sfxChallengeClear();
  const el = crCardEl(cd); if (!el) return;
  _crAnim(el, [ { scale: '1' }, { scale: '1.14', offset: 0.3 }, { scale: '0.97', offset: 0.6 }, { scale: '1' } ], { duration: 460, easing: 'ease-out' });
  crBurst(cd, 10, 'cr-spark', 44);
}
// Raised: a spring upward and a rising sweep.
// r677 'raise': a STAGE 2 stamp slams across the card, the old ask rolls up out of
// the face as the new one rolls in, the new boxes drop into the strip, the raised
// payout pops, and red sparks replace the rings. The red border is CSS (.cr-raised).
function crFxRaise(cd, was) {
  sfxChallengeRaise();
  const el = crCardEl(cd); if (!el) return;
  _crAnim(el, [ { translate: '0px 0px', scale: '1' }, { translate: '0px -16px', scale: '1.1', offset: 0.4 }, { translate: '0px 3px', scale: '0.96 1.04', offset: 0.75 }, { translate: '0px 0px', scale: '1' } ], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  if (!crFxOn('raise')) { crBurst(cd, 8, 'cr-ring', 40); return; }
  crBurst(cd, 14, 'cr-spark cr-hot', 54);
  crStamp(cd, 'crs-raise', `STAGE ${cd.cr.tier + 1}`, 1300);
  const req = el.querySelector('.cr-req');
  if (req && was) {
    const old = document.createElement('div');
    old.className = 'cr-req crs-old'; old.textContent = was;
    req.parentNode.insertBefore(old, req);
    old.style.top = req.offsetTop + 'px';
    _crAnim(old, [ { translate: '0px 0px', opacity: 1 }, { translate: '0px -14px', opacity: 0 } ], { duration: 360, easing: 'ease-in' }).then(() => old.remove());
    _crAnim(req, [ { translate: '0px 14px', opacity: 0, color: '#ff8a7a' }, { translate: '0px 14px', opacity: 0, offset: 0.35 },
                   { translate: '0px -2px', opacity: 1, color: '#ff8a7a', offset: 0.8 }, { translate: '0px 0px', opacity: 1 } ], { duration: 640, easing: 'ease-out' });
  }
  const of = cd.cr.ladder[cd.cr.tier - 1] ? cd.cr.ladder[cd.cr.tier - 1].n : 0;
  el.querySelectorAll('.cr-box').forEach((b, i) => {
    if (i < of) return;
    _crAnim(b, [ { translate: '0px -10px', scale: '1.6', opacity: 0 }, { translate: '0px -10px', opacity: 0, offset: 0.4 },
                 { translate: '0px 1px', scale: '1', opacity: 1, offset: 0.8 }, { translate: '0px 0px', scale: '1', opacity: 1 } ], { duration: 700, easing: 'ease-out' });
  });
  const sg = el.querySelector('.cr-stage');
  if (sg) _crAnim(sg, [ { scale: '1' }, { scale: '1.7', offset: 0.4 }, { scale: '1' } ], { duration: 560, delay: 120, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  const up = el.querySelectorAll('.cr-pay b')[cd.cr.tier];
  if (up) _crAnim(up, [ { scale: '1' }, { scale: '1.6', offset: 0.45 }, { scale: '1' } ], { duration: 620, delay: 200, easing: 'cubic-bezier(.3,1.5,.5,1)' });
}
function crFxSolve(cd) {
  sfxChallengeSolve();
  const el = crCardEl(cd); if (!el) return;
  el.classList.add('cr-won');
  _crAnim(el, [ { scale: '1', rotate: '0deg' }, { scale: '1.25', rotate: '6deg', offset: 0.35 }, { scale: '1', rotate: '0deg' } ], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  crBurst(cd, 16, 'cr-spark', 60);
  // r677 'take': a PAID stamp, kept until the card leaves (crFxLeave takes it with it).
  if (crFxOn('take')) {
    cd._crStamp = crStamp(cd, 'crs-take', 'PAID', 0);
    const got = el.querySelectorAll('.cr-pay b')[cd.cr.banked];
    if (got) _crAnim(got, [ { scale: '1' }, { scale: '1.6', offset: 0.4 }, { scale: '1' } ], { duration: 520, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  }
}
// r677 'press': a tap answers at once. The card dips under the finger while a take
// still waits out the double-tap window.
function crFxPress(cd) {
  const el = crCardEl(cd); if (!el) return;
  if (typeof sfxKeyClick === 'function') sfxKeyClick('down');
  _crAnim(el, [ { scale: '1', filter: 'brightness(1)' }, { scale: '0.86', filter: 'brightness(1.45)', offset: 0.3 }, { scale: '1', filter: 'brightness(1)' } ],
    { duration: 240, easing: 'ease-out' });
}
// A stamp laid over a card. A child of #grid, not of the card: render() rebuilds a
// card's face on every pass and would take it off. ms 0 = the caller removes it.
function crStamp(cd, cls, text, ms) {
  const el = crCardEl(cd), g = document.getElementById('grid');
  if (!el || !g) return null;
  const s = document.createElement('div');
  s.className = 'cr-stamp ' + cls;
  s.style.left = el.offsetLeft + 'px'; s.style.top = el.offsetTop + 'px';
  s.style.width = el.offsetWidth + 'px'; s.style.height = el.offsetHeight + 'px';
  s.innerHTML = `<b>${text}</b>`;
  g.appendChild(s);
  if (ms) setTimeout(() => s.remove(), ms);
  return s;
}
function crFxFail(cd) {
  sfxChallengeExpire();
  const el = crCardEl(cd); if (!el) return;
  el.classList.add('cr-lost');
  _crAnim(el, [ { translate: '0px 0px' }, { translate: '-5px 0px', offset: 0.15 }, { translate: '5px 0px', offset: 0.3 },
                { translate: '-4px 0px', offset: 0.45 }, { translate: '3px 0px', offset: 0.6 }, { translate: '0px 0px' } ], { duration: 520 });
}
// One penalty burst (r504): the card kicks and flashes red, a red plate flies to
// the readout, and on landing the readout jolts, the cost is charged and the hit
// sounds. The plate is the payout plate (efxFly, js/payout-fx.js). A card already
// gone (the round ended under it) fires from the readout itself.
const CR_FAIL_FLY = 620;   // efxFly's flight, for the leave timer; the landing reads efxFly's own return
const CR_FAIL_PLATE = 1.7;   // the penalty plate's size against an ordinary payout plate
const CR_FAIL_TARGETS = { time: 'time', credits: 'credits', level: 'level' };
function crFxPenalty(id, h, i) {
  const at = crFindById(id), el = at && crCardEl(at[2]);
  if (el) {
    _crAnim(el, [ { scale: '1', filter: 'brightness(1)' }, { scale: '1.12 0.9', filter: 'brightness(1.6) saturate(1.6)', offset: 0.25 },
                  { scale: '0.97 1.03', offset: 0.6 }, { scale: '1', filter: 'brightness(1)' } ], { duration: 340, easing: 'ease-out' });
    crBurst(at[2], 6, 'cr-spark', 30);
  }
  sfxChallengePenaltyFire(i);
  // r671: a penalty with no readout on screen (a reroll, the next boss) rises off the card.
  const to = CR_FAIL_TARGETS[h.to] || h.to;
  const fly = (typeof crrFly === 'function') ? crrFly(el, to, h.label, true)
            : ((typeof efxFly === 'function' && efxFly(el, to, h.label, '#ff4d4d', 'loss', CR_FAIL_PLATE)) || 0);
  setTimeout(() => {
    if (h.pay) h.pay(el);
    sfxChallengePenalty(i);
    const t = to && typeof efxTargetEl === 'function' && efxTargetEl(to);
    if (t) { t.classList.remove('cr-loss-hit'); void t.offsetWidth; t.classList.add('cr-loss-hit'); setTimeout(() => t.classList.remove('cr-loss-hit'), 520); }
  }, fly);
}
function crFxLeave(cd) {
  const el = crCardEl(cd), stamp = cd._crStamp;
  cd._crStamp = null;
  if (!el) { if (stamp) stamp.remove(); return Promise.resolve(); }
  const won = cd.cr.done === 'won';
  const frames = won
    ? [ { translate: '0px 0px', scale: '1', opacity: 1 }, { translate: '0px -60px', scale: '0.6', opacity: 0 } ]
    : [ { translate: '0px 0px', scale: '1', rotate: '0deg', opacity: 1 }, { translate: '0px 30px', scale: '0.5', rotate: '18deg', opacity: 0 } ];
  const opts = { duration: 380, easing: won ? 'cubic-bezier(.4,0,.2,1)' : 'ease-in' };
  if (stamp) _crAnim(stamp, frames, opts).then(() => stamp.remove());
  return _crAnim(el, frames, opts);
}

// ── Sounds (synthesised; catalogued in js/audio-assets.js, group Challenge) ──
function _crVoice(build) {
  const v = (typeof sfxVolume === 'function') ? sfxVolume() : 1; if (v <= 0) return;
  try { const ctx = getAudioCtx(); build(ctx, v, ctx.currentTime, sfxOut(ctx)); } catch (e) {}
}
function _crNoise(ctx, sec, shape) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * sec)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  const rnd = typeof fxRandom === 'function' ? fxRandom : Math.random;
  for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * shape(i / n);
  return b;
}
function _crHit(ctx, out, t, buf, gain, type, freq, q) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q || 0.8; g.gain.value = gain;
  s.connect(f).connect(g).connect(out); s.start(t);
}
function _crTone(ctx, out, t, f0, f1, dur, gain, type) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
// The cell starts to pulse: a soft rising siren of three pings.
function sfxChallengeWarn() {
  _crVoice((ctx, v, t, out) => { [0, 0.18, 0.36].forEach((d, i) => _crTone(ctx, out, t + d, 620 + i * 140, 700 + i * 140, 0.16, 0.06 * v, 'triangle')); });
}
// Dropped from above: a falling whoosh into a thump.
function sfxChallengeLand() {
  _crVoice((ctx, v, t, out) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = _crNoise(ctx, 0.36, p => Math.sin(p * Math.PI)); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.34); g.gain.value = 0.10 * v;
    s.connect(f).connect(g).connect(out); s.start(t);
    _crTone(ctx, out, t + 0.33, 140, 48, 0.28, 0.22 * v, 'sine');
    _crHit(ctx, out, t + 0.33, _crNoise(ctx, 0.12, p => 1 - p), 0.12 * v, 'lowpass', 600);
  });
}
// A hand counted toward a card: a flat-palm slap.
function sfxChallengeSlap() {
  _crVoice((ctx, v, t, out) => {
    _crHit(ctx, out, t, _crNoise(ctx, 0.07, p => Math.pow(1 - p, 3)), 0.30 * v, 'bandpass', 1500, 0.7);
    _crHit(ctx, out, t, _crNoise(ctx, 0.05, p => Math.pow(1 - p, 2)), 0.18 * v, 'highpass', 3800, 0.6);
    _crTone(ctx, out, t, 210, 120, 0.09, 0.12 * v, 'sine');
  });
}
// A touching hand: a light wooden tap.
function sfxChallengeTap() {
  _crVoice((ctx, v, t, out) => { _crTone(ctx, out, t, 880, 760, 0.09, 0.10 * v, 'triangle'); _crHit(ctx, out, t, _crNoise(ctx, 0.03, p => 1 - p), 0.08 * v, 'bandpass', 2600, 2); });
}
// A fall card falls, or is landed on: a heavy stone thud with grit.
function sfxChallengeThud() {
  _crVoice((ctx, v, t, out) => {
    _crTone(ctx, out, t, 96, 38, 0.36, 0.30 * v, 'sine');
    _crTone(ctx, out, t, 180, 70, 0.14, 0.10 * v, 'triangle');
    _crHit(ctx, out, t, _crNoise(ctx, 0.22, p => Math.pow(1 - p, 1.5)), 0.16 * v, 'lowpass', 900);
    _crHit(ctx, out, t + 0.03, _crNoise(ctx, 0.18, p => (1 - p) * (0.4 + 0.6 * Math.abs(Math.sin(p * 40)))), 0.07 * v, 'bandpass', 2200, 1.2);
  });
}
// Solved: a stamp, then a bright rising chime.
function sfxChallengeSolve() {
  _crVoice((ctx, v, t, out) => {
    _crTone(ctx, out, t, 160, 80, 0.12, 0.18 * v, 'sine');
    [659.3, 830.6, 987.8, 1318.5].forEach((f, i) => _crTone(ctx, out, t + 0.06 + i * 0.07, f, f, 0.32, 0.09 * v, 'triangle'));
  });
}
// Failed: a sagging buzz that crumbles.
function sfxChallengeExpire() {
  _crVoice((ctx, v, t, out) => {
    _crTone(ctx, out, t, 330, 110, 0.55, 0.10 * v, 'sawtooth');
    _crTone(ctx, out, t, 220, 74, 0.55, 0.08 * v, 'square');
    _crHit(ctx, out, t + 0.35, _crNoise(ctx, 0.3, p => (1 - p) * (p * 30 % 1 < 0.4 ? 1 : 0.2)), 0.10 * v, 'lowpass', 1400);
  });
}
// A penalty burst leaves the card: a short falling whip.
function sfxChallengePenaltyFire(i) {
  _crVoice((ctx, v, t, out) => { _crTone(ctx, out, t, 520 - (i || 0) * 60, 180, 0.16, 0.06 * v, 'sawtooth'); });
}
// A penalty lands on its readout: a heavy low hit and a sour buzz, each one lower.
function sfxChallengePenalty(i) {
  const k = Math.pow(0.84, i || 0);
  _crVoice((ctx, v, t, out) => {
    _crTone(ctx, out, t, 150 * k, 42 * k, 0.42, 0.30 * v, 'sine');
    _crTone(ctx, out, t, 233 * k, 110 * k, 0.32, 0.07 * v, 'square');
    _crTone(ctx, out, t + 0.01, 247 * k, 116 * k, 0.32, 0.06 * v, 'sawtooth');
    _crHit(ctx, out, t, _crNoise(ctx, 0.2, p => Math.pow(1 - p, 2)), 0.16 * v, 'lowpass', 700);
  });
}
// A tier cleared: two bright notes.
function sfxChallengeClear() {
  _crVoice((ctx, v, t, out) => { _crTone(ctx, out, t, 784, 784, 0.14, 0.09 * v, 'triangle'); _crTone(ctx, out, t + 0.1, 1175, 1175, 0.22, 0.09 * v, 'triangle'); });
}
// Raised to the next tier: a rising sweep with a click.
function sfxChallengeRaise() {
  _crVoice((ctx, v, t, out) => {
    _crTone(ctx, out, t, 300, 1200, 0.32, 0.08 * v, 'sawtooth');
    _crTone(ctx, out, t + 0.02, 450, 1800, 0.3, 0.05 * v, 'triangle');
    _crHit(ctx, out, t + 0.3, _crNoise(ctx, 0.03, p => 1 - p), 0.1 * v, 'bandpass', 3000, 2);
  });
}
// A marked card discarded: the challenge is refused - a short falling swish.
function sfxChallengeDodge() {
  _crVoice((ctx, v, t, out) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = _crNoise(ctx, 0.22, p => Math.sin(p * Math.PI)); f.type = 'bandpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.2); g.gain.value = 0.08 * v;
    s.connect(f).connect(g).connect(out); s.start(t);
    _crTone(ctx, out, t, 520, 300, 0.18, 0.05 * v, 'triangle');
  });
}
// The last five seconds of a Flow card.
function sfxChallengeTick() {
  _crVoice((ctx, v, t, out) => _crTone(ctx, out, t, 1240, 1240, 0.05, 0.05 * v, 'square'));
}

// Dev panel: the next round is a challenge round; drop a Flow card now.
function devArmChallengeRound() {
  crArmNext({ source: 'dev' });
  showMessage('Next level is a challenge level', 'var(--gold)');
}
function devSpotChallengeNow(tier) {
  if (typeof closeDevPanel === 'function') closeDevPanel();
  if (!crSpotMayRun()) { showMessage('Ordinary levels of a node mode only', 'var(--red)'); return; }
  crBeginArrival('spot', tier || 2, 0);
}
function devFlowChallengeNow(tier) {
  if (typeof closeDevPanel === 'function') closeDevPanel();
  if (typeof flowActive !== 'function' || !flowActive()) { showMessage('Flow only', 'var(--red)'); return; }
  crBeginArrival('flow', tier || 2, 0);
}
