function sleightDef(card) { return SLEIGHT_POOL.find(j => j.id === card.sleightId); }
// r568: the Keeper's face reads what it holds; double-tap cycles it (js/input.js).
const KEEPER_LABELS = { both: 'KEEPS ALL', cards: 'KEEPS CARDS', sleights: 'KEEPS SLEIGHTS' };
KEEPER_LABELS.none = 'KEEPS NOTHING';
function keeperModeLabel(card) { return KEEPER_LABELS[keeperModeOf(card)]; }
// r739 (owner): Keeper keeps the cards to start; v2 can choose the Sleights instead, v3 everything or nothing too.
function keeperModesAllowed() { const n = BAL.keeper ? BAL.keeper.modes : 3; return n >= 3 ? ['cards', 'sleights', 'both', 'none'] : n >= 2 ? ['cards', 'sleights'] : ['cards']; }
function keeperModeOf(card) { const ok = keeperModesAllowed(); return ok.includes(card && card._keepMode) ? card._keepMode : ok[0]; }
function keeperCycle(card) {
  const ok = keeperModesAllowed();
  if (ok.length < 2) { refuse('Keeper keeps the cards. Upgrade it to choose', { color: 'var(--cream-dim)' }); return false; }
  card._keepMode = ok[(ok.indexOf(keeperModeOf(card)) + 1) % ok.length];
  if (typeof noteMessage === 'function') noteMessage(`\ud83d\udccc Keeper: ${keeperModeLabel(card).toLowerCase()} between levels`, 'var(--gold)');
  return true;
}

// ── Sleight card FACE (r172, reworked r175) ────────────────────────────────
// A Sleight is a card in the deck, so it wears a card's furniture: an index in
// the top-left corner. What that index SAYS depends on what the Sleight is.
//
//   plain Sleight   S over a house mark (◈ ◇ ✦ …)  - "this is a Sleight, and it
//                   has no playing identity"
//   wildcard        W over ∞                      - wild rank, endless suit
//   tinkered        a REAL rank over a REAL suit   - it has been given an
//                   identity at the Mart's Tinker bench and now plays as a card
//
// r172 gave every Sleight a RANDOM rank and suit. That was worse than nothing:
// it printed 7♦ on a card that could never be part of a seven, so the face was
// a lie. The marks below identify rather than impersonate, and a real rank only
// ever appears on a Sleight that has actually earned one (see sleightAssignIdentity).
const SLEIGHT_HOUSE_MARKS = ['◈', '◇', '✦', '❖', '⬥', '◆'];

function sleightIsWild(def) { return !!def && def.activation === 'wildcard'; }
// A Sleight that has been given a playing identity at the Tinker bench. Wildcards
// can never be tinkered, so this and sleightIsWild are mutually exclusive.
function sleightIsPlayable(card) {
  if (!card || !card.rank) return false;
  if (sleightDef(card)?.fixedRank) return true;   // The Queen (r358): a real rank, no suit
  return !!(card._playable && card.suit);
}

function sleightFace(card, def) {
  if (!card) return { rank: 'S', suit: '◈', kind: 'plain' };
  if (sleightIsPlayable(card)) return { rank: card.rank, suit: card.suit || '♛', kind: 'playable' };
  if (sleightIsWild(def || sleightDef(card))) return { rank: 'W', suit: '∞', kind: 'wild' };
  // The house mark is stable per card, so a Sleight keeps the same face across
  // renders and deck cycles rather than flickering through the set.
  if (card._faceMark == null) card._faceMark = SLEIGHT_HOUSE_MARKS[Math.floor(Math.random() * SLEIGHT_HOUSE_MARKS.length)];
  return { rank: 'S', suit: card._faceMark, kind: 'plain' };
}

// Rarity → the card's edge colour, as a class both render paths add.
function sleightRarityClass(def) {
  const r = def && def.rarity;
  return ['common','rare','epic','legendary','fixture'].includes(r) ? ' sl-rar-' + r : ' sl-rar-common';
}
// The board card wears its improvement bands like its tiles do (r613, owner).
function sleightTierClass(def) {
  const c = (def && def.id && typeof entityTierClass === 'function') ? entityTierClass({ type: 'sleight', id: def.id }) : '';
  return c ? ' ' + c : '';
}
// Re-tier the board's Sleight cards in place when a tier changes (improveRepaintArt).
// Only the class moves, so no render(): that is not safe while a screen holds #grid,
// and then there is no board Sleight card here to update anyway.
function sleightBoardRetier() {
  if (typeof gridData === 'undefined' || !Array.isArray(gridData)) return;
  document.querySelectorAll('#grid .trick-card.sleight-card:not(.aim-sleight)').forEach(el => {
    const card = gridData[+el.dataset.row]?.[+el.dataset.col];
    const def = card && card._isSleight && typeof sleightDef === 'function' ? sleightDef(card) : null;
    el.className = el.className.replace(/\s*\btier-\d\b/g, '') + sleightTierClass(def);
  });
}

// Markup shared by both render paths (js/render.js and js/card-fall.js) so the
// grid, the fall animation and the hand preview can never disagree.
function sleightFaceHTML(card, def, usesStr) {
  const f = sleightFace(card, def);
  const red = f.kind === 'playable' && '♥♦'.includes(f.suit);
  const numeric = f.kind === 'playable' && (typeof isColorSuit === 'function') && isColorSuit(f.suit);
  const tone = f.kind === 'playable' ? (red ? 'sl-red' : 'sl-blk') : 'sl-mark';
  return `<div class="sleight-index ${tone} sl-k-${f.kind}${numeric ? ' sl-num' : ''}">`
       +   `<span class="sl-rank">${f.rank}</span><span class="sl-suit">${f.suit}</span>`
       + `</div>`
       + `<div class="sleight-card-emoji">${emGlyph(def?.emoji || '🃏')}</div>`   // r592: no name
       + (card && card._ruleRanks ? `<div class="sleight-rule">${card._ruleRanks.join(' ')}</div>` : '')   // r675: the ranks it named
       + (card && card._recHand ? `<div class="sleight-rule">${(typeof crHandShort === 'function' ? crHandShort(card._recHand) : card._recHand).toUpperCase()}</div>` : '')   // r739: the Recycler's hand
       + (card && card._thetaLanded ? `<div class="sleight-rule">L¢${card._thetaBank || 0}</div>` : '')   // r739: Theta's bank
       + (typeof fallSleightNote === 'function' ? fallSleightNote(card) : '')   // r841: what a fall Sleight read
       + (card && card._floater ? `<div class="sleight-float">${emGlyph('🌀')}</div>` : '')   // r676: a Floater in its form this round
       + `<div class="sleight-card-uses">${usesStr}</div>`;
}

// ── The Tinker bench: give a Sleight a real playing identity ────────────────
// The card keeps everything it already does AND starts counting as a normal
// card in hand detection. Wildcards are refused: they already have the best
// identity in the game, and pinning one would silently un-wild it.
function sleightCanTinker(card, def) {
  return !!card && !sleightIsWild(def || sleightDef(card)) && !sleightIsPlayable(card);
}
function sleightAssignIdentity(card, rank, suit) {
  if (!card) return null;
  const ranks = (typeof ACTIVE_RANKS !== 'undefined' && ACTIVE_RANKS.length) ? ACTIVE_RANKS : RANKS;
  const suits = (typeof ACTIVE_SUITS !== 'undefined' && ACTIVE_SUITS.length) ? ACTIVE_SUITS : SUITS;
  card.rank = rank || ranks[Math.floor(Math.random() * ranks.length)];
  card.suit = suit || suits[Math.floor(Math.random() * suits.length)];
  card._playable = true;
  return { rank: card.rank, suit: card.suit };
}

function grantSleight(def) {
  if (typeof deluxeTake === 'function') deluxeTake(def.id);   // Deluxe Subscription: arrives at the tier its offer showed
  const card = {
    _isSleight: true, sleightId: def.id,
    rank: def.defaultRank ?? null, suit: def.defaultSuit ?? null,
    _id: 80000 + (Date.now() % 10000) + Math.floor(Math.random()*100),
    _usesLeft: sleightBaseCharges(def),
  };
  if (typeof dexEnsureIdentity === 'function') dexEnsureIdentity(card);   // r741: Dexterous deals it a rank and a suit
  if (typeof moneySleightGranted === 'function') moneySleightGranted(card);   // r722: Loan Shark pays its loan
  drawPile.push(card);
  grantedSleightIds.add(def.id);
  updateDeckHud?.();
  noteMessage(`+ ${def.name}`, '#cc88ff');
}

function hasSleightOnGrid(id) {
  for (let r = 0; r < gridRows; r++)
    for (let c = 0; c < gridCols; c++)
      if (gridData[r]?.[c]?._isSleight && gridData[r][c].sleightId === id) return true;
  return false;
}

// Boss-immunity check used by isCellBlocked / isTrickDisabledByBoss / boss objective
function bossEffectsIgnored() { return !!liveFightPower() || (typeof hasKnack === 'function' && hasKnack('fight_power_k')); }   // r739: the role-change Knack

// ── Timed charges (r356, plan 4i) ───────────────────────────────────────────
// A Sleight whose def carries `secsPerCharge` spends its charges as TIME: every
// that-many seconds of use is one charge. _usesLeft stays the charge count, so
// everything that reads or restores charges (the n/max on the card, Jury-Rig,
// Maintenance, Martyr) works on these unchanged - a restored charge is simply
// secsPerCharge more seconds. _chargeSecsUsed is the part of the current charge
// already spent.
function sleightSecsLeft(card) {
  const def = sleightDef(card);
  if (!def?.secsPerCharge || typeof card._usesLeft !== 'number') return null;
  return Math.max(0, card._usesLeft * def.secsPerCharge - (card._chargeSecsUsed || 0));
}
// Spend one second. Returns false once the Sleight is spent (and takes it off
// the board - a spent timed Sleight has nothing left to give).
// `step` is the share of a second this tick spends (Stopwatch under Long Pause: 1/1.5).
function sleightTimedDrain(card, step = 1) {
  const def = sleightDef(card);
  if (!def?.secsPerCharge || typeof card._usesLeft !== 'number') return true;
  card._chargeSecsUsed = (card._chargeSecsUsed || 0) + step;
  if (card._chargeSecsUsed >= def.secsPerCharge - 1e-6) { card._usesLeft--; card._chargeSecsUsed = 0; if (typeof sleightChargeSpent === 'function') sleightChargeSpent(card); }
  if (card._usesLeft > 0) return true;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) if (gridData[r]?.[c] === card) gridData[r][c] = null;
  refuse(`${def.name} is spent`, { color: 'var(--cream-dim)' });
  if (typeof render === 'function') render();
  return false;
}
// The first Fight the Power on the board with time left.
function liveFightPower() {
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    if (cd?._isSleight && cd.sleightId === 'fight_power' && (cd._usesLeft === 'infinite' || cd._usesLeft > 0)) return cd;
  }
  return null;
}
// Round tick: Fight the Power only spends its time while a boss is actually
// running - there is nothing to ignore otherwise.
function fightPowerTick() {
  if (typeof bossFxLive !== 'function' || !bossFxLive()) return;
  const fp = liveFightPower();
  if (fp) sleightTimedDrain(fp);
}

// ── A Sleight with a board LIFESPAN (r371) ───────────────────────────────────
// Whetstone discards itself after BAL.whetstone.life_seconds on the board. The
// clock is _gridSecs ON THE CARD, ticked from the round tick (so it stops with
// the round, the pause menu and RECORDS), and it is left out of discardToPlayed's
// rebuild on purpose: every lap back onto the board starts a fresh clock. The
// board persists between rounds (r332), so a Whetstone that stays put keeps
// counting across them. The leave waits out an animation or a fall rather than
// cutting it short (the r213 Hollow lesson) - the card just runs a second late.
const SLEIGHT_LIFESPAN = { whetstone: () => BAL.whetstone?.life_seconds || 90,
  the_ringer: () => BAL.the_ringer?.life_seconds || 60,   // r739
  lockbox: () => BAL.lockbox?.life_seconds || 90 };
function sleightLifeLeft(card) {
  if (card?.sleightId === 'autopilot' && typeof autopilotLifeLeft === 'function') return autopilotLifeLeft(card);
  const f = card?._isSleight && SLEIGHT_LIFESPAN[card.sleightId];
  if (!f) return null;
  const total = f();
  return { left: Math.max(0, total - (card._gridSecs || 0)), total };
}
function sleightLifeTick() {
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const card = gridData[r]?.[c];
    if (!card?._isSleight || !SLEIGHT_LIFESPAN[card.sleightId]) continue;
    if ((card._gridSecs || 0) < SLEIGHT_LIFESPAN[card.sleightId]()) card._gridSecs = (card._gridSecs || 0) + 1;
    if (card._gridSecs < SLEIGHT_LIFESPAN[card.sleightId]()) continue;
    if (animating || falling || sleightSpinLock) continue;   // try again next tick
    const def = sleightDef(card);
    showMessage(`${def?.name || 'Sleight'} discards itself`, 'var(--cream-dim)');
    spinSleightTile(r, c, () => {
      if (gridData[r]?.[c] !== card) return;   // the board moved during the spin
      discardToPlayed(card);                   // cycles back with its charges and banked mult
      removeAndFall([[r, c]], 'discard');      // slide it out + gravity-refill the cell
    });
    return;                                    // one at a time: removeAndFall takes the falling lock
  }
}

// Consume a charge from a sleight card at [r,c]; remove from grid when depleted.
// r647: a Sleight whose BAL row carries `double_spend` (a v6 improvement) spends 2
// that often. Under Green Station a spent one stays on the board to leave as usual
// (the pile keeps it dormant, js/deck-grid.js) instead of being nulled out of the run.
function consumeSleightCharge(card, r, c) {
  if (!card || card._usesLeft === 'infinite') return;
  if (typeof ulBump === 'function') ulBump('sleights');   // r706
  card._usesLeft = Math.max(0, card._usesLeft - sleightSpendCount(card));
  if (typeof sleightChargeSpent === 'function') sleightChargeSpent(card);   // r739: Trickle Charge, Perpetual Motion
  if (card._usesLeft <= 0) {
    if (r >= 0 && c >= 0 && !greenStationKeeps()) gridData[r][c] = null;
    noteMessage(`${sleightDef(card)?.name || 'Sleight'} ${greenStationKeeps() ? 'is out of charges' : 'consumed'}`, 'var(--cream-dim)');
  }
}
// How many charges one use spends: 1, or 2 when the BAL row's `double_spend` roll hits.
function sleightSpendCount(card) {
  const b = card && BAL[card.sleightId];
  return (b && b.double_spend && Math.random() < b.double_spend) ? 2 : 1;
}
// ── Green Station (r647, knack) ─────────────────────────────────────────────
// Owned: a Sleight at 0 charges is not destroyed. It goes to the pile like any
// other and lies DORMANT there (drawCard passes over it) until a charge comes back.
function greenStationKeeps() { return typeof hasKnack === 'function' && hasKnack('green_station'); }
function sleightDormant(card) { return !!card && card._isSleight && typeof card._usesLeft === 'number' && card._usesLeft <= 0; }
// Round end (triggerLevelUp, beside Coin Toss): each owned Sleight below its cap
// has BAL.green_station.chance of one charge back, and on a hit `chance2` of one more.
function greenStationRecharge() {
  if (!greenStationKeeps()) return;
  const b = BAL.green_station;
  let n = 0, woke = 0;
  ownedSleightCards().forEach(card => {
    if (typeof card._usesLeft !== 'number') return;
    const cap = sleightCapOf(card);
    if (cap === null || card._usesLeft >= cap || Math.random() >= b.chance) return;
    const was = card._usesLeft;
    card._usesLeft = Math.min(cap, card._usesLeft + 1 + (b.chance2 && Math.random() < b.chance2 ? 1 : 0));
    n += card._usesLeft - was;
    if (was <= 0) woke++;
  });
  if (n) knackNotice('green_station', `${knackName('green_station')}: +${n} Sleight charge${n > 1 ? 's' : ''}${woke ? ` (${woke} back in the deck)` : ''}`);
}

// double_tap / on_swap sleights fire at most once per round, then sit locked on the
// grid (still selectable/swappable/discardable normally) until next round resets them.
function sleightCanActivateThisRound(card) {
  if (!card || card._usedThisRound) return false;
  return card._usesLeft === 'infinite' || card._usesLeft > 0;
}
function lockSleightForRound(card) {
  if (!card) return;
  card._usedThisRound = true;
  if (card._usesLeft !== 'infinite') { card._usesLeft--; if (typeof sleightChargeSpent === 'function') sleightChargeSpent(card); }
  if (card._usesLeft !== 'infinite' && card._usesLeft <= 0)
    noteMessage(`${sleightDef(card)?.name || 'Sleight'} consumed - locked until discarded or played`, 'var(--cream-dim)');
}

// ── INERT on use (r341, owner's word) ──
// Piggy Bank and Capacitor no longer discard-on-use: they fire IN PLACE, at most
// once per round (the ordinary _usedThisRound lock, cleared by the round-start
// sweep), and become INERT - the card stays on the grid and can no longer be
// swapped or discarded (cardCan gates both). It can still be selected into a
// hand, which is its one way off the board. Deliberately NOT lockSleightForRound:
// its 0-charge message says "locked until discarded or played", which is a lie here.
const INERT_ON_USE_SLEIGHTS = new Set(['piggy_bank']);   // r739: Capacitor is Theta, a discard
function sleightUseInPlace(card, r, c) {
  if (!card) return;
  card._usedThisRound = true;
  if (card._usesLeft !== 'infinite') card._usesLeft = Math.max(0, card._usesLeft - 1);
  card._inert = true;
  spinSleightTile(r, c);
  if (!animating && !falling) render();
}

// Active-tap sleights (Amplifier/Snooze/Magnet/Siphon) LEAVE the grid
// the moment they fire - replacing the old once-per-round lock. Like a normal discard the
// card cycles back into the deck with its remaining charges (discardToPlayed drops it once
// fully spent), and removeAndFall animates it out AND refills the hole (nulling the cell by
// hand would leave a permanent gap). Fire-and-forget, mirroring doDiscard.
function discardSleightAfterUse(card, r, c) {
  if (!card) return;
  // Spin first, then leave. The spin IS the "it fired" feedback for every
  // double-tap sleight (r179), so it lives here rather than at the six call
  // sites; removeAndFall's fly-out would paint over it if they overlapped.
  spinSleightTile(r, c, () => {
    if (typeof card._usesLeft === 'number') { card._usesLeft = Math.max(0, card._usesLeft - sleightSpendCount(card)); if (typeof sleightChargeSpent === 'function') sleightChargeSpent(card); }
    discardToPlayed(card);                 // back into circulation with charges left (or dropped if spent)
    removeAndFall([[r, c]], 'discard');    // slide it out + gravity-refill the cell
  });
}

// ── Double-tap spin (r179) ────────────────────────────────────────────────
// A double-tap sleight used to fire with no feedback on the tile itself: the
// only sign was the message line. It now spins horizontally in place. The
// class is re-applied by render() (which rewrites className every repaint), so
// a repaint mid-spin can't cut the animation short.
const SLEIGHT_SPIN_MS = 420;
let sleightSpinLock = false;   // taps are ignored while a tile is spinning
function spinSleightTile(r, c, done) {
  const el = document.querySelector(`#grid .sleight-card[data-row="${r}"][data-col="${c}"]`);
  if (!el) { if (done) done(); return; }
  sleightSpinLock = true;
  el.classList.add('sl-spin');
  setTimeout(() => {
    sleightSpinLock = false;
    el.classList.remove('sl-spin');
    if (done) done();
  }, SLEIGHT_SPIN_MS);
}

// A sleight that can no longer be activated but is still sitting on the grid.
// Only the ACTIVE kinds can go inert this way: double_tap (Stopwatch, once its
// freeze budget is gone) and on_swap (Dazed / Pivot, which lock for the round
// rather than leaving). Passive / wildcard / on_play / adjacent sleights work
// by being there, so they are never "spent".
function sleightIsSpent(card, def) {
  if (!card || !def) return false;
  if (def.activation !== 'double_tap' && def.activation !== 'on_swap') return false;
  if (typeof card._usesLeft === 'number' && card._usesLeft <= 0) return true;
  return def.activation === 'on_swap' && !!card._usedThisRound;
}

// ── Orthogonal neighbors (adjacency for Whetstone / Jury-Rig) ──
function getNeighborsOrtho(r, c) {
  const out = [];
  [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([nr, nc]) => {
    if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols) out.push([nr, nc]);
  });
  return out;
}
const _isOrthoAdj = (r1, c1, r2, c2) => Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;

// ── Pivot (r205) ─────────────────────────────────────────────────────────────
// Pivot works by SITTING on the grid, not by being swapped. Any card touching it
// swaps for free; swap two of its neighbours TOGETHER and both take a permanent
// mult buff and the Pivot leaves the board (see doSwap in js/input.js).
//
// Adjacency here is 8-WAY, and that is load-bearing rather than a flourish. A
// swap moves two ORTHOGONALLY adjacent cells, and two orthogonally adjacent cells
// have no common orthogonal neighbour at all - they sit on opposite colours of the
// board's checkerboard, and every orthogonal neighbour of a cell is the other
// colour. So under orthogonal-only adjacency "one Pivot touching both ends of the
// swap" could never fire once, and the payout would be dead on arrival.
const _isTouching = (r1, c1, r2, c2) =>
  !(r1 === r2 && c1 === c2) && Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1;

// The first Wanderer on the grid with charges left, as [card, r, c] (r354).
function liveWanderer() {
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    if (!cd?._isSleight || cd.sleightId !== 'the_wanderer') continue;
    if (typeof isCellBlocked === 'function' && isCellBlocked(r, c)) continue;
    if (cd._usesLeft === 'infinite' || cd._usesLeft > 0) return [cd, r, c];
  }
  return null;
}

// Every Pivot with charges left that touches (r,c).
function livePivotsTouching(r, c) {
  const out = [];
  for (let pr = 0; pr < gridRows; pr++) for (let pc = 0; pc < gridCols; pc++) {
    const card = gridData[pr]?.[pc];
    if (!card?._isSleight || card.sleightId !== 'pivot') continue;
    if (card._usesLeft !== 'infinite' && !(card._usesLeft > 0)) continue;
    if (_isTouching(pr, pc, r, c)) out.push([pr, pc]);
  }
  return out;
}
// Does either end of this swap touch a live Pivot? (That is what makes it free.)
function swapTouchesLivePivot(r1, c1, r2, c2) {
  return livePivotsTouching(r1, c1).length > 0 || livePivotsTouching(r2, c2).length > 0;
}
// The one Pivot touching BOTH ends - the one that pays the buff and then leaves.
// Null when the swap only brushed past a Pivot: no bonus, and no discard either.
function pivotForSwap(r1, c1, r2, c2) {
  return livePivotsTouching(r1, c1).find(([pr, pc]) => _isTouching(pr, pc, r2, c2)) || null;
}

// ── Whetstone: sharpens on nearby churn ──────────────────────────────────────
// Every adjacent card swapped or discarded adds +1 mult, banked on the card itself
// (_whetMult) so it survives deck cycling. `cells` = the cells just swapped/discarded.
function feedWhetstones(cells) {
  let fed = 0;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const card = gridData[r]?.[c];
    if (!card?._isSleight || card.sleightId !== 'whetstone') continue;
    // The Whetstone's own cell never counts - only cards moved/removed beside it.
    const gain = cells.filter(([cr, cc]) => !(cr === r && cc === c) && _isOrthoAdj(cr, cc, r, c)).length;
    if (gain) { card._whetMult = (card._whetMult || 0) + gain * BAL.whetstone.mult_per_event; fed += gain; }
  }
  if (fed) showMessage(`🔪 Whetstone +${fed} mult`, '#ffd700');
}
// Mult a scored hand collects: each Whetstone next to at least one scored card gives
// everything it has sharpened. Several Whetstones stack.
function whetstoneMultForCells(cells) {
  let total = 0;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const card = gridData[r]?.[c];
    if (!card?._isSleight || card.sleightId !== 'whetstone' || !card._whetMult) continue;
    // r739: the 5th improvement pays its mult once for EACH scored card beside it.
    const n = cells.filter(([cr, cc]) => _isOrthoAdj(cr, cc, r, c)).length;
    if (n) total += card._whetMult * (BAL.whetstone.per_card ? n : 1);
  }
  return total;
}

// ── Entourage: +mult per OTHER Sleight on the grid (each Entourage counts the rest) ──
function entourageMult() {
  let sleightCount = 0, entourages = 0;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const card = gridData[r]?.[c];
    if (!card?._isSleight) continue;
    sleightCount++;
    if (card.sleightId === 'entourage') entourages++;
  }
  // r739: the 5th improvement counts every other Sleight you own, not just the grid's.
  if (entourages && BAL.entourage.all) sleightCount = Math.max(sleightCount, allOwnedSleightCards().length);
  return entourages ? entourages * Math.max(0, sleightCount - 1) * BAL.entourage.mult_per_sleight : 0;
}

// ── Lighthouse: full mult in the round's favored column, decaying by distance, floored at 0 ──
function lighthouseMult(cells) {
  let total = 0;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const card = gridData[r]?.[c];
    if (!card?._isSleight || card.sleightId !== 'lighthouse') continue;
    const dist = Math.abs(c - lighthouseColumn);
    const v = Math.max(0, BAL.lighthouse.mult - dist * BAL.lighthouse.falloff_per_column);
    // r739: the 5th improvement pays that mult again for each scored card beside it.
    const adj = (BAL.lighthouse.adj && cells) ? cells.filter(cl => _isOrthoAdj(cl[0], cl[1], r, c) && !(cellCard(cl)?._isSleight)).length : 0;
    total += v * (1 + adj);
  }
  return total;
}

// ── Jury-Rig knack: swapping/discarding beside a Sleight may restore one of its charges ──
// Restore 1 charge, never above the Sleight's printed durability ('infinite' is a no-op).
// A Sleight's charge ceiling: the printed durability plus anything the Workshop
// event has added (r194). Every "restore up to the cap" site reads this rather
// than def.durability, or a reinforced Sleight would refill only to its printed
// value and the upgrade would silently do nothing.
let sleightCapBonus = {};   // sleightId -> extra charges above the printed durability
function sleightMaxCharges(def) {
  if (!def || def.durability === 'infinite') return null;
  if (typeof def.durability !== 'number') return null;
  return sleightBaseCharges(def) + (sleightCapBonus[def.id] || 0);
}
// The charge cap of one card. A Floater (js/changing.js) keeps ITS cap whatever it has become.
function sleightCapOf(card) {
  if (card && card._floater) return sleightMaxCharges(SLEIGHT_POOL.find(d => d.id === 'floater'));
  return sleightMaxCharges(card ? sleightDef(card) : null);
}
// r647: a Sleight whose charges improve keeps them in its BAL row (`charges`), so a
// tier raises the cap, a fresh grant and the printed "(N charges)" together.
function sleightBaseCharges(def) {
  if (!def) return 0;
  const b = typeof BAL !== 'undefined' && BAL[def.id];
  return (b && typeof b.charges === 'number' && typeof def.durability === 'number') ? b.charges : def.durability;
}
// Every Sleight the run currently holds, wherever it is - board, draw or played.
function allOwnedSleightCards() {
  const out = [];
  // r707: the board's own rows, not gridRows x gridCols: a screen laid over the
  // board (the Schedule is 5 x 4) resizes those while gridData keeps the play board.
  (gridData || []).forEach(row => (row || []).forEach(cd => { if (cd && cd._isSleight) out.push(cd); }));
  (typeof drawPile   !== 'undefined' ? drawPile   : []).forEach(cd => { if (cd && cd._isSleight) out.push(cd); });
  (typeof playedPile !== 'undefined' ? playedPile : []).forEach(cd => { if (cd && cd._isSleight) out.push(cd); });
  return out;
}

function restoreSleightCharge(card) {
  if (!card || card._usesLeft === 'infinite') return false;
  const cap = sleightCapOf(card);
  if (cap === null || (card._usesLeft || 0) >= cap) return false;
  card._usesLeft = Math.min(cap, (card._usesLeft || 0) + BAL.jury_rig.charges);
  return true;
}
// One roll per adjacent Sleight (deduped by _id so a Sleight beside both swapped cells
// still only rolls once for that action).
function juryRigRoll(cells) {
  if (!hasKnack('jury_rig')) return;
  const seen = new Set(), targets = [];
  cells.forEach(([cr, cc]) => getNeighborsOrtho(cr, cc).forEach(([nr, nc]) => {
    const card = gridData[nr]?.[nc];
    if (!card?._isSleight || seen.has(card._id)) return;
    seen.add(card._id); targets.push(card);
  }));
  targets.forEach(card => {
    // COUNTABLE: past 100% it restores several charges at once. restoreSleightCharge
    // never exceeds the printed durability, so the cap is already enforced there.
    const _jrN = luckRoll(BAL.jury_rig.chance);
    if (_jrN <= 0) return;
    let _got = 0;
    for (let i = 0; i < _jrN * BAL.jury_rig.charges; i++) if (restoreSleightCharge(card)) _got++;
    if (_got) knackNotice('jury_rig', `${knackName('jury_rig')}: ${sleightDef(card)?.name || 'Sleight'} +${_got} charge${_got > 1 ? 's' : ''}`);
  });
}

// ── round_start sleights (none in current pool, kept for framework) ──
function fireSleightsAtRoundStart() {
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const card = gridData[r][c];
      if (!card?._isSleight) continue;
      const def = sleightDef(card);
      if (!def || def.activation !== 'round_start') continue;
      applySleightGridEffect(def.id, r, c);
      consumeSleightCharge(card, r, c);
    }
  }
}

// ── on_draw sleights: fire when a sleight lands on the grid (called after deal) ──
function fireSleightsOnDraw() {
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const card = gridData[r][c];
      if (!card?._isSleight || card._drawFired) continue;
      const def = sleightDef(card);
      if (!def) continue;
      card._drawFired = true; // only fire once per landing
      if (def.activation === 'on_draw') {
        applySleightGridEffect(def.id, r, c);
        consumeSleightCharge(card, r, c);
      }
    }
  }
}

// ── on_play sleights: fire when a sleight is part of a played hand ──
// Called from playHand with the full set of selected cells.
function fireSleightsOnPlay(selectedCells, handCells, hand) {
  selectedCells.forEach(([r, c]) => {
    const card = gridData[r]?.[c];
    if (!card?._isSleight) return;
    const def = sleightDef(card);
    // r739: Warehouse spends a charge each time it is played.
    if (def && def.id === 'warehouse') { consumeSleightCharge(card, r, c); return; }
    if (!def || def.activation !== 'on_play') return;
    // shortcut requires a 4-card hand
    if (def.id === 'shortcut' && handCells.length !== 4) return;
    // Retake (r647): every card played with it, and itself, goes back into the DRAW
    // pile (discardToPlayed reads retakeCards); from v3, copies of played cards join it.
    if (def.id === 'franchised') { franchisedFire(card, r, c, selectedCells); consumeSleightCharge(card, r, c); return; }   // r841
    if (def.id === 'retake') {
      selectedCells.forEach(([sr, sc]) => { const cd = gridData[sr]?.[sc]; if (cd) retakeCards.add(cd); });
      retakeCopies(selectedCells);
      consumeSleightCharge(card, r, c);
      noteMessage('🎬 Retake: the hand goes back into the deck');
      return;
    }
    // Rewind: rewind the clock by the hand size in seconds. The sleight itself counts toward the
    // size - but non-wild sleights are dropped from hand detection, so add 1 if it's not in handCells.
    if (def.id === 'rewind') {
      const _inHand = handCells.some(([hr, hc]) => hr === r && hc === c);
      const _size = _inHand ? handCells.length : handCells.length + 1;
      rewindTime(_size * BAL.rewind.seconds_per_card, null, 'rewind', 'sleight');   // r739: 2s a card
      consumeSleightCharge(card, r, c);
      return;
    }
    // Syncopation: hand type differs from the previous hand played
    if (def.id === 'syncopation') {
      if (lastHandType === null || hand === lastHandType) return;
      pauseRound(BAL.syncopation.seconds, 'syncopation', 'sleight');
      consumeSleightCharge(card, r, c);
      return;
    }
    // Shady Tree: only fires when played from the round's "shady" column; pause = remaining charges
    // (10 → 1), which drop by 1 each use; the sleight is destroyed when it hits 0 (consumeSleightCharge).
    if (def.id === 'shady_tree') {
      if (c !== shadyColumn) return;
      rewindTime(card._usesLeft != null ? card._usesLeft : def.durability, null, 'shady_tree', 'sleight');   // r739: a rewind now
      consumeSleightCharge(card, r, c);
      return;
    }
    // Naturalist: each OTHER scored card permanently gains +pips; r739: a chance of a
    // random second buff, and at the 5th improvement the cards touching it too.
    if (def.id === 'the_naturalist') {
      let buffed = 0;
      const _cells = handCells.filter(([hr, hc]) => !(hr === r && hc === c));
      if (BAL.the_naturalist.adj) getNeighborsOrtho(r, c).forEach(([nr, nc]) => { if (!_cells.some(([a, b]) => a === nr && b === nc)) _cells.push([nr, nc]); });
      _cells.forEach(([hr, hc]) => {
        const hc2 = gridData[hr]?.[hc];
        if (hc2 && !hc2._isSleight && !hc2._isTrick && !hc2._isStone && hc2.rank) {
          const k = cardId(hc2);
          permPips[k] = (permPips[k] || 0) + yokeGain('pips', BAL.the_naturalist.pips);
          if (BAL.the_naturalist.chance > 0 && Math.random() < BAL.the_naturalist.chance && typeof naturalistBonusBuff === 'function') naturalistBonusBuff(hc2);
          buffed++;
        }
      });
      if (buffed > 0) showMessage(`🌿 Naturalist - ${buffed} card${buffed>1?'s':''} +${BAL.the_naturalist.pips} pips!`, '#6aaa6a');
      consumeSleightCharge(card, r, c);
      return;
    }
    applySleightGridEffect(def.id, r, c);
    consumeSleightCharge(card, r, c);
  });
}

// ── on_swap sleights: fire when a sleight is one of the two swapped cells ──
function fireSleightsOnSwap(r1, c1, r2, c2) {
  [[r1, c1, r2, c2], [r2, c2, r1, c1]].forEach(([r, c, or2, oc2]) => {
    const card = gridData[r]?.[c];
    if (!card?._isSleight) return;
    const def = sleightDef(card);
    if (!def || def.activation !== 'on_swap') return;
    if (!sleightCanActivateThisRound(card)) return;
    if (def.id === 'identity_crisis') { identityCrisisFire(card, r, c, gridData[or2]?.[oc2]); return; }   // r841: every swap, a charge each, no level lock
    if (def.id === 'lightning_rod') {
      const other = gridData[or2]?.[oc2];
      if (other && !other._isSleight && !other._isTrick && other.rank) {
        const k = cardId(other);
        permPips[k] = (permPips[k] || 0) + yokeGain('pips', BAL.lightning_rod.pips);
        showMessage('⚡ Lightning Rod - +5 pips!', '#ffd700');
        render();
      }
    } else if (def.id === 'the_catalyst') {
      // r739: +mult and +pips for good, at a cost in seconds.
      const other = gridData[or2]?.[oc2];
      if (other && !other._isSleight && !other._isTrick && other.rank) {
        const k = cardId(other);
        permMult[k] = (permMult[k] || 0) + yokeGain('mult', BAL.the_catalyst.mult);
        permPips[k] = (permPips[k] || 0) + yokeGain('pips', BAL.the_catalyst.pips);
        const _cs = BAL.the_catalyst.cost_seconds || 0;
        if (_cs > 0) { roundSeconds = Math.max(1, roundSeconds - _cs); showTimeCost(`-${_cs}s`); updateClockUI(); }
        showMessage(`🧪 Catalyst - +${BAL.the_catalyst.mult} mult +${BAL.the_catalyst.pips} pips`, '#cc88ff');
        render();
      }
    } else {
      applySleightGridEffect(def.id, r, c);
    }
    lockSleightForRound(card);
  });
}

// Magnet: pull every card of `rank` into the cells orthogonally adjacent to Magnet,
// by swapping grid data. Each pull counts as a swap (fires on_swap Sleights + Restless),
// which is the intended synergy. Returns how many cards were moved.
// Magnet (r357): every card of `rank` elsewhere on the board is pulled in to
// replace the Magnet itself and then its orthogonal neighbours, and whatever it
// replaces is DISCARDED - the Magnet with its charge spent, the neighbours to
// the back of the draw pile. The discards cost no time and no stock, but each
// displaced card counts as a discard for everything that scales on discards.
// Returns how many cards it pulled (0 = nothing to pull; the caller discards
// the Magnet the ordinary way then).
function magnetCluster(mr, mc, rank) {
  const ordinary = cd => cd && cd.rank && !cd._isSleight && !cd._isStone && !cd._isTrick;
  const magnet = gridData[mr]?.[mc];
  const targets = [[mr, mc]];
  getNeighborsOrtho(mr, mc).forEach(([r, c]) => {
    const cd = gridData[r]?.[c];
    // r722: a Sleight's discard pierces (js/anvil.js): anvils, curse cards, Snared and held cards are taken too.
    if (cd && !cd._isSleight && cd.rank !== rank && pierceCanTake(cd, r, c)) targets.push([r, c]);
  });
  const isT = (r, c) => targets.some(([a, b]) => a === r && b === c);
  const sources = [];
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    if (!isT(r, c) && !(r === mr && c === mc) && ordinary(cd) && cd.rank === rank && cardCan(cd, 'swap') && !isCellBlocked(r, c)) sources.push([r, c]);
  }
  const n = Math.min(targets.length, sources.length);
  if (!n) return 0;
  const gridEl = document.getElementById('grid');
  const rectOf = cd => { const el = cd && gridEl?.querySelector(`[data-card-id="${cd._id}"]`); return el ? el.getBoundingClientRect() : null; };
  const pulled = [], displaced = [], ghosts = [], moves = [];
  for (let i = 0; i < n; i++) {
    const [tr, tc] = targets[i], [sr, sc] = sources[i];
    const out = gridData[tr][tc], inn = gridData[sr][sc];
    // Ghost the leaving card where it stands, so the discard is SEEN from its
    // own cell rather than from wherever the data shuffle parks it.
    const el = gridEl?.querySelector(`[data-card-id="${out._id}"]`);
    if (el) { const g = el.cloneNode(true), rc = el.getBoundingClientRect();
      Object.assign(g.style, { position: 'fixed', left: rc.left + 'px', top: rc.top + 'px', width: rc.width + 'px', height: rc.height + 'px', margin: 0, zIndex: 50, pointerEvents: 'none', transform: 'none' });
      document.body.appendChild(g); ghosts.push(g); }
    moves.push({ id: inn._id, from: rectOf(inn) });
    gridData[tr][tc] = inn; gridData[sr][sc] = out;
    pulled.push([tr, tc]); displaced.push([sr, sc]);
  }
  // Piles: the Magnet cycles with a charge spent, the neighbours go to the back
  // of the draw pile - exactly where a discard sends them.
  displaced.forEach(([r, c]) => {
    const cd = gridData[r][c];
    if (cd === magnet) { if (typeof cd._usesLeft === 'number') { cd._usesLeft--; if (typeof sleightChargeSpent === 'function') sleightChargeSpent(cd); } discardToPlayed(cd); }
    else pierceRoute(cd);
  });
  magnetCountDiscards(displaced.map(([r, c]) => gridData[r][c]).filter(cd => cd !== magnet));
  // r739 (owner): an improved Magnet also makes temp copies of the rank, which replace
  // the cards beside it that nothing was pulled into (the rest go into the deck);
  // its 5th improvement adds permanent copies of the rank to the deck as well.
  const _mcN = (BAL.magnet && BAL.magnet.copies) || 0, _mcP = (BAL.magnet && BAL.magnet.perm) || 0;
  if (_mcN || _mcP) {
    const _suit = () => ACTIVE_SUITS[Math.floor(Math.random() * ACTIVE_SUITS.length)];
    const _left = targets.slice(n), _gone = [];
    for (let i = 0; i < _mcN; i++) {
      const cp = makeTempCard(rank, _suit()), at = _left[i];
      if (at && gridData[at[0]][at[1]]) { const old = gridData[at[0]][at[1]]; _gone.push(old); pierceRoute(old); gridData[at[0]][at[1]] = cp; }
      else drawPile.splice(Math.floor(Math.random() * (drawPile.length + 1)), 0, cp);
    }
    if (_gone.length) magnetCountDiscards(_gone);
    for (let i = 0; i < _mcP; i++) copyCardToDeck({ rank, suit: _suit() });
    if (typeof updateDeckHud === 'function') updateDeckHud();
  }
  render();
  // The pulled cards FLY in from where they were; the displaced ones are hidden
  // at their parking cells (the ghosts are what the player watches leave).
  moves.forEach(m => {
    const el = gridEl?.querySelector(`[data-card-id="${m.id}"]`);
    if (!el || !m.from) return;
    const to = el.getBoundingClientRect(), z = (to.width / (el.offsetWidth || to.width)) || 1;
    const dx = (m.from.left - to.left) / z, dy = (m.from.top - to.top) / z;
    el.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.12)`, zIndex: 20 }, { transform: 'translate(0,0) scale(1)', zIndex: 20 }],
      { duration: 460, easing: 'cubic-bezier(0.25,0.46,0.45,0.94)' });
  });
  displaced.forEach(([r, c]) => { const el = gridEl?.querySelector(`[data-card-id="${gridData[r][c]?._id}"]`); if (el) el.style.visibility = 'hidden'; });
  const btn = document.getElementById('btn-discard')?.getBoundingClientRect();
  ghosts.forEach((g, i) => {
    const rc = g.getBoundingClientRect();
    const dx = btn ? (btn.left + btn.width / 2) - (rc.left + rc.width / 2) : 0;
    const dy = btn ? (btn.top + btn.height / 2) - (rc.top + rc.height / 2) : 120;
    g.animate([{ transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
               { transform: `translate(${dx}px,${dy}px) scale(.45) rotate(${i % 2 ? 18 : -18}deg)`, opacity: 0 }],
      { duration: 520, delay: 60 * i, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'forwards' });
    setTimeout(() => g.remove(), 620 + 60 * i);
  });
  if (typeof sfxCardDiscard === 'function') { try { sfxCardDiscard(); } catch (e) {} }
  // The parking cells empty and refill by gravity once the flights have landed.
  setTimeout(() => {
    displaced.forEach(([r, c]) => { gridData[r][c] = null; });
    removeAndFall(displaced, 'discard');
  }, 520);
  return n;
}
// Magnet's displaced cards count as discards for everything that scales on
// them (owner's spec) - one discard each, at no time or stock.
function magnetCountDiscards(cards) {
  const count = cards.length;
  if (!count) return;
  cardsDiscardedTotal += count;
  if (typeof ulBump === 'function') ulBump('discards', count);   // r706
  cardsDiscardedRound += count;
  discardsUsedRound += count;
  if (hasTrick('fives_discard')) bonusMult_fives += cards.filter(c => rkHas('fives_discard', c.rank)).length * BAL.fives_discard.pips_per_five;
  if (hasTrick('tens_mult') && toTheNinesOpen()) bonusMult_tens += cards.filter(c => rkHas('tens_mult', c.rank)).length * TB('tens_mult').mult_per_milestone;   // To The Nines (r708)
}

function applySleightGridEffect(id, r, c) {
  // Suspension (reward-grid penalty) switches one owned entity off for the first
  // half of a round. Checked here rather than at each activation site because
  // every activation-driven sleight passes through this one function.
  if (typeof entitySuspended === 'function' && entitySuspended('sleight', id)) {
    showMessage(`${id} is suspended this level`, 'var(--red)');
    return;
  }
  // A STOCK payout throws the scoring dance's own plate at the readout it
  // changed (entityEffectFX, js/payout-fx.js) instead of printing a toast
  // (owner call, r326): the particle plus the currency's own sound IS the
  // report. The sleight's grid element is passed outright - this runs before
  // discardSleightAfterUse, so the card is still on the board - and the
  // entityEffectFX id lookup would find it anyway, but there is nothing to
  // search for when the caller holds the cell. Effects with no HUD readout
  // (next-hand mult, card buffs, reshuffles) keep their toasts.
  const _slEl = document.querySelector(`#grid [data-card-id="${gridData[r]?.[c]?._id}"]`);
  const _fx = (kind, amount) => {
    if (typeof entityEffectFX === 'function')
      entityEffectFX(kind, amount, { srcEl: _slEl, id, source: 'sleight' });
  };
  switch (id) {
    case 'power_cell':
      // addFocus with a named source fires the Focus particle itself.
      addFocus(BAL.power_cell.focus_on_enter, 'power_cell', 'sleight');
      break;
    case 'shortcut':
      if (challengeActive) { resolveChallenge(true); showMessage('Shortcut - challenge complete!', 'var(--gold)'); }
      else showMessage('Shortcut - no active challenge', 'var(--cream-dim)');
      break;
    case 'dazed':
      // Fresh Start (r353): the redeal waits for the discard's own fall to land
      // (drained from the tail of removeAndFall), or the discard would remove
      // cells out of the freshly dealt board.
      if (!BAL.dazed.free) {   // r739: the 1st improvement takes the cost away
        coins = Math.max(0, coins - BAL.dazed.cost_coins); updateCoinsUI();
        roundSeconds = Math.max(1, roundSeconds - BAL.dazed.cost_seconds); updateClockUI();
      }
      freshStartPending = true; break;
    case 'pivot':
      // Unreachable since r205: Pivot is `passive` now (it works by sitting on the
      // grid), so fireSleightsOnSwap never dispatches it. The whole effect - the
      // free swap, the buff and the discard - is inline in doSwap.
      break;
    case 'idol':
      // handled in interest calc (round_end); no immediate effect
      break;
    case 'echo_play':
      sleightNextHandDouble = true;
      showMessage(`🔁 Echo - every card in the next hand replays ${BAL.echo_play.replays}x`, '#ffd700'); break;
    case 'capacitor': if (typeof thetaCashOut === 'function') thetaCashOut(gridData[r]?.[c], r, c); break;   // r739: Theta
    case 'the_queen':
      pauseRound(BAL.the_queen.pause_seconds, 'the_queen', 'sleight'); break;
    case 'bellhop':
      swaps += BAL.bellhop.swaps; discards = Math.min(99, discards + BAL.bellhop.discards); render();
      _fx('swaps', BAL.bellhop.swaps); _fx('discards', BAL.bellhop.discards); break;
    case 'the_bomb': {
      let _cnt = 0;
      for (let _r = 0; _r < gridRows; _r++)
        for (let _c = 0; _c < gridCols; _c++) {
          const _card = gridData[_r]?.[_c];
          if (_card && !_card._isSleight && !_card._isTrick && !_card._isStone && _card.rank) {
            const _k = cardId(_card);
            permPips[_k] = (_k in permPips ? permPips[_k] : 0) + yokeGain('pips', BAL.the_bomb.pips);
            _cnt++;
          }
        }
      // r722: the whole board goes with the discard (bombCarry, js/anvil.js, from doDiscard).
      showMessage(`💣 Bomb - ${_cnt} cards +${BAL.the_bomb.pips} pips, the board is cleared`, '#ffd700'); break;
    }
    case 'the_legacy':
      sleightLegacyMult = true;
      showMessage(`📜 Legacy - next hand ×${BAL.the_legacy.pips_x} pips${BAL.the_legacy.mult_x ? ` and ×${BAL.the_legacy.mult_x} mult` : ''}`, '#ffd700'); break;
    case 'cash_out':
      grantEntityCoins(BAL.cash_out.coins, 'sleight', 'cash_out');
      _fx('credits', BAL.cash_out.coins); break;
    case 'amplifier': {
      // r636 (owner): level x mult_per_level (3, +1 an improvement).
      const _amp = Math.max(1, level || 1) * BAL.amplifier.mult_per_level;
      sleightAmplifierMult += _amp;
      showMessage(`📢 Amplifier - next hand +${_amp} mult!`, 'var(--gold)'); break;
    }
    case 'snooze':
      // pauseRound with a named source throws the pause plate at the clock.
      pauseRound(BAL.snooze.seconds, 'snooze', 'sleight'); break;
    case 'last_call':
      rewindTime(BAL.last_call.seconds, null, 'last_call', 'sleight');
      break;
    case 'sandbag': {
      // Discarded with a pair (r353, any rank): rewind the pair's rank in seconds,
      // +50% for each further card of that rank. The best set wins.
      const _co = _discardContextCards || [];
      const _counts = {};
      _co.forEach(c => { const _v = RANK_ORDER[c.rank]; if (_v) _counts[_v] = (_counts[_v] || 0) + 1; });
      let _sec = 0;
      Object.keys(_counts).forEach(v => { const n = _counts[v]; if (n >= 2) _sec = Math.max(_sec, Math.round(Number(v) * (1 + BAL.sandbag.extra_per_member * (n - 2)) + (BAL.sandbag.flat || 0))); });
      if (_sec) rewindTime(_sec, null, 'sandbag', 'sleight');
      else showMessage('⏬ Sandbagger - needs a pair', 'var(--cream-dim)');
      break;
    }
    case 'shredder': shredderPick(_discardContextCards); break;   // r647 (js/discard.js)
    case 'procrastinate': break;   // r647: its neighbours were already pulled in (procrastinateCarry)
    case 'piggy_bank':
      grantEntityCoins(BAL.piggy_bank.coins, 'sleight', 'piggy_bank');
      _fx('credits', BAL.piggy_bank.coins); break;
    default:
      noteMessage(`${SLEIGHT_POOL.find(j=>j.id===id)?.name||'Sleight'} activated!`, '#cc88ff'); break;
  }
}

// Fresh Start (r353): every ordinary card on the board goes back into the draw
// pile, the pile is shuffled and the holes are dealt. Sleights, stones and other
// fixtures stay where they are. Run from the tail of removeAndFall.
let freshStartPending = false;
function freshStartDrain() {
  if (!freshStartPending || animating || falling) return;
  freshStartPending = false;
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    // r722: pierces (js/anvil.js): anvils, curse cards, Snared and held cards are redealt too.
    if (!cd || cd._isSleight || !pierceCanTake(cd, r, c)) continue;
    pierceRoute(cd);
    gridData[r][c] = null;
  }
  // r739: the 2nd improvement shuffles the played pile back in as well.
  if (BAL.dazed.played && typeof flushPlayedDeck === 'function') flushPlayedDeck();
  drawPile = deckShuffle(drawPile);
  fillGridHoles();
  selected = [];
  noteMessage('😵 Fresh Start - the board is redealt', '#cc88ff');
  render();
}

// Reshuffle every non-sleight card currently on the grid (Dazed & Confused).
function reshuffleGrid() {
  const cards = [];
  const slots = [];
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const card = gridData[r][c];
    if (card && !card._isSleight) { cards.push(card); slots.push([r, c]); }
  }
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [cards[i],cards[j]]=[cards[j],cards[i]]; }
  slots.forEach(([r, c], i) => { gridData[r][c] = cards[i]; });
  selected = [];
  render();
}

// Card tooltips are BODY-LEVEL and placed in raw viewport px. They used to be
// children of #grid positioned from getBoundingClientRect, but #grid sits inside
// #cabinet's CSS zoom (~1.9 on desktop): a rect is in screen px and `left`/`top`
// are in the element's own px, so the bubble landed about twice as far right as
// asked, ran into the grid's edge and shrank to a one-letter-wide strip.
// It docks BESIDE the board (right, then left) so it never covers the cards being
// played; only when neither side has room does it fall back to above/below.
function placeCardTooltip(tip, anchorEl) {
  document.body.appendChild(tip);
  void tip.offsetWidth;
  const gridEl = document.getElementById('grid');
  const g = (gridEl || anchorEl).getBoundingClientRect();
  const a = anchorEl.getBoundingClientRect();
  const vw = window.innerWidth, vh = window.innerHeight, gap = 10, m = 6;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  let left, top = a.top + a.height / 2 - h / 2;
  if (vw - g.right - gap - m >= w)      left = g.right + gap;
  else if (g.left - gap - m >= w)       left = g.left - gap - w;
  else {
    left = a.left + a.width / 2 - w / 2;
    top = (a.top - h - 8 >= m) ? a.top - h - 8 : a.bottom + 8;
  }
  tip.style.left = Math.max(m, Math.min(left, vw - w - m)) + 'px';
  tip.style.top  = Math.max(m, Math.min(top,  vh - h - m)) + 'px';
  tip.style.opacity = '1';
}

function showSleightGridTooltip(r, c, card) {
  hideSleightGridTooltip();
  const def = SLEIGHT_POOL.find(j => j.id === card.sleightId);
  if (!def) return;
  const gridEl = document.getElementById('grid');
  const sleightEl = gridEl?.querySelector(`[data-card-id="${card._id}"]`);
  if (!sleightEl) return;
  // Charged sleights read n/max (owner's spec, r341); max comes through
  // sleightMaxCharges so a Maintenance-reinforced ceiling is the one printed.
  const _mxCh = sleightCapOf(card);
  let uses = card._usesLeft === 'infinite' ? '∞ uses'
           : (_mxCh ? `${card._usesLeft}/${_mxCh} charges` : `${card._usesLeft} use${card._usesLeft !== 1 ? 's' : ''} left`);
  // Whetstone banks mult on the card itself - surface it, it's the whole point of the Sleight.
  if (def.id === 'whetstone') uses = `+${card._whetMult || 0} mult sharpened`;
  // Lighthouse's value depends on where it is right now - show the live number.
  if (def.id === 'lighthouse') {
    const _v = Math.max(0, BAL.lighthouse.mult - Math.abs(c - lighthouseColumn) * BAL.lighthouse.falloff_per_column);
    uses = `+${_v} mult here · favors column ${lighthouseColumn + 1}`;
  }
  if (def.id === 'entourage') uses = `+${entourageMult()} mult right now`;
  // Focus-spend sleights: show what they'll cost against what you have right now.
  if (def.id === 'slow_burn') uses = `+${slowBurnEarned(card)} of ${BAL.slow_burn.cap} Focus Limit`;
  if (def.id === 'siphon')    uses = `needs ${BAL.siphon.focus_cost} Focus · you have ${focusNodes}`;
  if (def.secsPerCharge && typeof card._usesLeft === 'number') uses = `Remaining time: ${sleightSecsLeft(card)}s · ${card._usesLeft}/${_mxCh} charges`;
  const tip = document.createElement('div');
  tip.id = 'sleight-grid-tooltip';
  tip.className = 'sleight-tooltip';
  if (card._ruleRanks) uses = `Named: ${card._ruleRanks.join(', ')} · ` + uses;   // r675: the rank rule's draw
  if (card._floater) uses = `${SLEIGHT_POOL.find(d => d.id === 'floater')?.name || 'Floater'} · ${card._floatLeft ?? '?'} draws left · ` + uses;   // r676, r739
  { const _o = typeof sleightOnly === 'function' ? sleightOnly(card) : (card._inert ? 'play' : null);   // r739: Play only / Discard only / Fixed
    if (_o) uses += ' · ' + SLEIGHT_ONLY_WORDS[_o].toUpperCase(); }
  if (def.id === 'capacitor') uses = `bonus L¢${card._thetaBank || 0} · ` + uses;
  if (def.id === 'recycler' && card._recHand) uses = `Hand: ${card._recHand} · ` + uses;
  if (def.id === 'keeper') uses = keeperModeLabel(card) + ' · ' + uses;
  const _usedLock = card._usedThisRound ? ' · USED THIS LEVEL' : '';
  const _hint = def.id === 'stopwatch' ? 'DOUBLE-TAP TO FREEZE THE CLOCK'
              : def.id === 'keeper' ? 'DOUBLE-TAP TO CHOOSE WHAT STAYS'
              : def.activation === 'double_tap' ? (INERT_ON_USE_SLEIGHTS.has(def.id)
                  ? `DOUBLE-TAP TO ACTIVATE · ONCE PER LEVEL · INERT AFTER USE${_usedLock}`
                  : 'DOUBLE-TAP TO ACTIVATE · DISCARDED AFTER USE')
              : def.activation === 'on_play' ? 'SELECT &amp; PLAY TO ACTIVATE'
              : def.activation === 'on_discard' ? 'SELECT &amp; DISCARD TO ACTIVATE'
              : def.activation === 'on_swap' ? `SWAP TO ACTIVATE · ONCE PER LEVEL${_usedLock}`
              : def.activation === 'passive' ? 'ALWAYS ACTIVE WHILE ON THE GRID'
              : 'LONG-PRESS FOR TOOLTIP';
  // r741: in Dexterous the card is played like any other and fires then too.
  const _dexHint = (typeof dexCardFace === 'function' && dexCardFace(card))
    ? (def.activation === 'on_play' || (typeof DEX_PLAY_OUT !== 'undefined' && DEX_PLAY_OUT.has(def.id)) ? '' : ' · OR PLAY IT IN A HAND') : '';
    tip.innerHTML = `<div class="sleight-tooltip-name">${def.emoji} ${def.name}</div><div class="sleight-tooltip-desc">${colorizeKeywords(def.desc)}</div><div class="sleight-tooltip-uses">${uses}</div><div class="sleight-tooltip-hint">${_hint}${_dexHint}</div>`;
  tip.style.opacity = '0';
  placeCardTooltip(tip, sleightEl);
  // A timed Sleight's remaining time runs while you read it (r356), so the
  // line is rewritten each second for as long as the bubble is up.
  if (def.secsPerCharge && typeof card._usesLeft === 'number') {
    const _live = setInterval(() => {
      const el = document.getElementById('sleight-grid-tooltip');
      if (el !== tip) { clearInterval(_live); return; }
      const u = tip.querySelector('.sleight-tooltip-uses');
      if (u) u.textContent = `Remaining time: ${sleightSecsLeft(card)}s · ${card._usesLeft}/${_mxCh} charges`;
    }, 1000);
  }
}
function hideSleightGridTooltip() {
  document.getElementById('sleight-grid-tooltip')?.remove();
}

// ── Unified long-press tooltip system ──────────────────────────────────────

let _longPressActive = false; // blocks onCardTap grid-pointerup call right after a long-press fires

function hideCardTooltip() {
  hideTrickTooltip();
  hideSleightGridTooltip();
  document.getElementById('card-enh-tooltip')?.remove();
}

// What is true of this card and its cell (r436): its own buffs, curse and
// card states, then every Trick marking its row, column or the cell itself.
// `always` (a long-press) answers even when the answer is "nothing"; a mouse
// hover only shows when there is something to say.
function cardTooltipSections(r, c, card) {
  const k = cardId(card), own = [], cell = [];
  cardBuffLines(k, card).forEach(l => own.push(l));
  const cu = typeof cardCurses !== 'undefined' && cardCurses[k];
  if (cu && CURSE_DEFS[cu.id]) { const d = CURSE_DEFS[cu.id]; own.push(`${d.icon} ${d.name}: ${d.desc} (${cu.left} to go)`); }
  if (typeof cardStateList === 'function')
    cardStateList(card).forEach(({ def, n }) => own.push(`${def.icon} ${def.name}${n > 1 ? ' x' + n : ''}: ${def.desc}`));
  const trickTxt = id => {
    const t = (typeof trickTray !== 'undefined' ? trickTray : []).find(x => x && x.id === id);
    if (t) return colorizeKeywords(typeof trickLiveDesc === 'function' ? trickLiveDesc(t) : t.desc);
    const kn = (typeof acquiredKnacks !== 'undefined' ? acquiredKnacks : []).find(x => x && x.id === id);
    return kn ? colorizeKeywords(kn.desc) : '';
  };
  const seen = new Set();
  if (typeof rowColBonuses !== 'undefined') rowColBonuses.forEach(bn => {
    if (!((bn.axis === 'row' && bn.index === r) || (bn.axis === 'col' && bn.index === c))) return;
    if (seen.has(bn.id)) return; seen.add(bn.id);
    const m = lineFXMeta(bn.id), d = trickTxt(bn.id);
    cell.push(`<span style="color:${m.color}">${m.glyph} ${m.name}</span>${d ? ': ' + d : ''}`);
  });
  if (typeof CARD_MARK_META !== 'undefined') for (const id in CARD_MARK_META) {
    const m = CARD_MARK_META[id];
    let hit = false; try { hit = !!m.covers(r, c); } catch (e) {}
    if (!hit || seen.has(id)) continue; seen.add(id);
    const d = trickTxt(id);
    cell.push(`<span style="color:${m.color}">${m.glyph} ${m.name}</span>${d ? ': ' + d : ''}`);
  }
  return { own, cell };
}

function showCardTooltip(r, c, always) {
  hideCardTooltip();
  const card = gridData[r]?.[c];
  if (!card) return;
  if (card._isSleight) { showSleightGridTooltip(r, c, card); return; }
  if (!card.rank) return;
  const { own, cell } = cardTooltipSections(r, c, card);
  if (!own.length && !cell.length && !always) return;
  const gridEl  = document.getElementById('grid');
  const cardEl  = gridEl?.querySelector(`[data-card-id="${card._id}"]`);
  if (!cardEl) return;
  const sec = (title, lines) => lines.length
    ? `<div class="sleight-tooltip-hint">${title}</div><div class="sleight-tooltip-desc">${lines.join('<br>')}</div>` : '';
  const tip = document.createElement('div');
  tip.id = 'card-enh-tooltip';
  tip.className = 'sleight-tooltip';
  const face = (typeof isWildCard === 'function' && isWildCard(card)) ? 'Wild' : `${card.rank}${card.suit}`;
  tip.innerHTML = `<div class="sleight-tooltip-name">${face}</div>`
                + sec('ON THIS CARD', own) + sec('ON THIS CELL', cell)
                + (!own.length && !cell.length ? `<div class="sleight-tooltip-desc">No buffs.</div>` : '');
  tip.style.opacity = '0';
  placeCardTooltip(tip, cardEl);
}

// Touch: tap-and-hold shows the tooltip. Desktop: hover shows it (no click-and-hold).
// r918 (owner): an ordinary card's tooltip needs CARD_HOVER_TIP_MS of hover on a mouse.
// A Sleight's still shows at once (it is how you read what the Sleight does). One
// timer for the board: entering another card, leaving, or pressing a button drops it.
const CARD_HOVER_TIP_MS = 2000;
let _cardHoverTimer = null;
function cardHoverTipCancel() { if (_cardHoverTimer) { clearTimeout(_cardHoverTimer); _cardHoverTimer = null; } }
function cardHoverTipArm(el, r, c) {
  cardHoverTipCancel();
  const card = (typeof gridData !== 'undefined' && gridData[r]) ? gridData[r][c] : null;
  if (card && card._isSleight) { showCardTooltip(r, c); return; }
  _cardHoverTimer = setTimeout(() => {
    _cardHoverTimer = null;
    // render() may have rebuilt the card, or the pointer may have gone without a leave event.
    if (!el.isConnected || !el.matches(':hover')) return;
    showCardTooltip(r, c);
  }, CARD_HOVER_TIP_MS);
}
function attachLongPress(el, r, c) {
  let timer = null, longFired = false;
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  const start = (e) => {
    if (e.pointerType === 'mouse') { cardHoverTipCancel(); return; } // desktop uses hover, not click-and-hold; a press is not a read
    longFired = false;
    timer = setTimeout(() => {
      longFired = true;
      _longPressActive = true;
      showCardTooltip(r, c, true);
    }, 500);
  };
  el.onpointerdown  = start;
  el.onpointerup    = cancel;
  // Desktop hover in/out shows & hides the tooltip (only when no button is held -
  // a held button means a swipe-select is in progress, not a hover).
  el.onpointerenter = (e) => { if (e.pointerType === 'mouse' && e.buttons === 0) cardHoverTipArm(el, r, c); };
  el.onpointerleave = (e) => { cancel(); if (e.pointerType === 'mouse') { cardHoverTipCancel(); hideCardTooltip(); } };
  const prev = el.onclick;
  el.onclick = (e) => {
    if (longFired) { longFired = false; e.stopPropagation(); return; }
    if (prev) prev.call(el, e);
  };
}

// Dismiss any card tooltip when tapping outside a card or tooltip element
document.addEventListener('pointerdown', e => {
  // A tray Trick's own click pins or unpins its bubble (js/tricks-ui.js).
  if (e.target.closest('#trick-tray-list .trick-tray-chip')) {
    hideSleightGridTooltip(); document.getElementById('card-enh-tooltip')?.remove(); return;
  }
  if (!e.target.closest('.trick-card') &&
      !e.target.closest('#trick-tooltip') &&
      !e.target.closest('#sleight-grid-tooltip') &&
      !e.target.closest('#card-enh-tooltip')) {
    hideCardTooltip();
  }
});

// ══════════════════════════════════════════════
// EVENT SYSTEM
// ══════════════════════════════════════════════


// ══════════════════════════════════════════════
// THE RINGER (r197) - a spare card slipped into the hand
// ══════════════════════════════════════════════
// While it sits on the grid, submitting a hand can pull in ONE more card off the
// board, if doing so makes a better hand: a third 10 becomes a fourth, a J-Q-K
// becomes a 10-J-Q-K. Four deliberate decisions:
//
// 1. IT IGNORES SELECTION SIZE. The extra card is added AFTER the hand is found,
//    so a selection limit of 3 can still submit a four-card set. That is the
//    whole point of the Sleight, and it is why the augmentation lives here and
//    not in findBestHand, which is also what the live preview and the auto-submit
//    read - hooking it there would promise a card the player has not committed to.
// 2. IT IGNORES ADJACENCY. findBestHand only ever builds orthogonally connected
//    subsets, and the card that completes a run is usually nowhere near it.
//    detectHand does NOT check connectivity (it only reads the cards), so the
//    augmented hand is assembled here and handed to detectHand directly.
// 3. IT FIRES AT SUBMIT. The added cell joins `selected` and `handCells` before
//    the scoring dance runs, so the dance's existing fly-into-the-preview
//    animation carries it with no new animation code.
// 4. IT SEARCHES EVERY RANK ON THE BOARD, and this is the one place the first
//    draft was wrong. Naming a fixed rank up front - the board's highest, say -
//    reads well and barely ever fires: nothing ranks above the highest card, so
//    it can never extend a run, and it only ever helps the one set that happens
//    to share it. Verified on a board of 8-9-10 with a spare 10: a highest-rank
//    Ringer found no improvement at all. Taking the best card on the board
//    instead is what makes the Sleight do the thing its own description promises.

const RINGER_ID = 'the_ringer';

// The live Ringer on the grid with charges left, as [card, r, c].
function ringerOnGrid() {
  if (typeof hasKnack === 'function' && hasKnack('the_ringer_k')) return [null, -1, -1];   // r739: the role-change Knack
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    const cd = gridData[r]?.[c];
    if (cd && cd._isSleight && cd.sleightId === RINGER_ID
        && (cd._usesLeft === 'infinite' || cd._usesLeft > 0)
        && (typeof cellCountsForTriggers !== 'function' || cellCountsForTriggers(r, c))) {
      return [cd, r, c];
    }
  }
  return null;
}

// How good a hand type is, under whichever scoring model is live. The same
// max(pips,1) shape detectHand's own tiebreak uses, so the comparison still holds
// in the two models that zero base pips (see "Scoring models" in CLAUDE.md).
function _ringerWorth(h) {
  if (!h) return -1;
  return Math.max(handBasePips(h), 1) * handBaseMult(h);
}

// Try to improve `result` by adding one card off the board. Returns the improved
// result (and spends a charge) or null. Never touches the board - the caller owns
// `selected`.
function ringerAugment(result, selCells) {
  const live = ringerOnGrid();
  if (!live || !result || !result.handCells) return null;

  const taken = new Set(result.handCells.map(([r, c]) => r + '-' + c));
  (selCells || []).forEach(([r, c]) => taken.add(r + '-' + c));

  let bestCell = null, bestHand = null, bestWorth = _ringerWorth(result.hand);
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
    if (taken.has(r + '-' + c)) continue;
    const cd = gridData[r]?.[c];
    if (!cd || !cd.rank || cd._isSleight || cd._isTrick || cd._isStone) continue;
    if (isCellBlocked(r, c) || !cardCan(cd, 'select')) continue;
    const h = detectHand([...result.handCells, [r, c]]);
    const w = _ringerWorth(h);
    if (h && w > bestWorth) { bestWorth = w; bestHand = h; bestCell = [r, c]; }
  }
  if (!bestCell) return null;   // nothing improves the hand - no charge is spent

  const [card, sr, sc] = live;
  if (card) consumeSleightCharge(card, sr, sc);
  const added = gridData[bestCell[0]][bestCell[1]];
  let cells = [...result.handCells, bestCell], hand = bestHand;
  // r739: an improved Ringer may pull a second card the same way (the Knack always does).
  const _p2 = card ? (BAL.the_ringer.second || 0) : 1;
  if (_p2 > 0 && Math.random() < _p2) {
    const tk = new Set([...taken, bestCell[0] + '-' + bestCell[1]]);
    let b2 = null, h2 = null, w2 = bestWorth;
    for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) {
      if (tk.has(r + '-' + c)) continue;
      const cd = gridData[r]?.[c];
      if (!cd || !cd.rank || cd._isSleight || cd._isTrick || cd._isStone) continue;
      if (isCellBlocked(r, c) || !cardCan(cd, 'select')) continue;
      const h = detectHand([...cells, [r, c]]); const w = _ringerWorth(h);
      if (h && w > w2) { w2 = w; h2 = h; b2 = [r, c]; }
    }
    if (b2) { cells.push(b2); hand = h2; }
  }
  showMessage(`The Ringer - ${added.rank}${added.suit || ''}${cells.length - result.handCells.length > 1 ? ' and one more' : ''} join the hand`, '#cc88ff');
  return { hand, cell: bestCell, cells: cells.slice(result.handCells.length),
           result: { ...result, hand, handCells: cells } };
}

// Retake's copies (r647): BAL.retake.copies of the ordinary cards played, face only,
// into the draw pile at random places; temp until the 5th improvement makes them
// permanent. A temp card in the draw pile lasts until it is drawn and leaves again.
// r739 (owner): v3 two temp copies of one card, v4 they are permanent, v5 two temp
// copies of another card as well, v6 those are permanent too.
function retakeCopies(cells) {
  const b = BAL.retake;
  if (!b.copies_a && !b.copies_b) return;
  const pool = shuffle(cells.map(([r, c]) => gridData[r]?.[c]).filter(cd => cd && cd.rank && !cd._isSleight && !cd._isStone));
  let made = 0;
  const put = (src, n, perm) => { for (let i = 0; i < n; i++) {
    if (perm) copyCardToDeck(src);
    else { const t = makeTempCard(src.rank, src.suit); drawPile.splice(Math.floor(Math.random() * (drawPile.length + 1)), 0, t); }
    made++;
  } };
  if (pool[0] && b.copies_a) put(pool[0], b.copies_a, b.perm_a);
  if (b.copies_b && (pool[1] || pool[0])) put(pool[1] || pool[0], b.copies_b, b.perm_b);
  updateDeckHud();
  if (made) noteMessage(`🎬 Retake: ${made} cop${made > 1 ? 'ies' : 'y'} into the deck`);
}
