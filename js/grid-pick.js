// ══════════════════════════════════════════════════════════════════════════
// GRID PICK (r254, rebuilt r256) - the pick-of-three IS the board.
//
// The first two passes drew a panel OVER the grid. This one INHABITS it, the
// way the shop and the crossroads do: the board is re-laid for the screen, the
// real cards are cleared, and every cell is either an option tile or an inert
// black ambience card. There is no backdrop and nothing outside the grid's
// footprint, because there is nothing to put one behind - the tiles ARE what
// is on the board.
//
// THE LAYOUT (owner spec, r292) - a 6 x 4 board with NO DEAD ROW:
//
//     rows 0-2 : three options, each 2 CELLS WIDE x 3 CELLS TALL - the ENTITY
//                in the top 2x2, the DESCRIPTION in the block beneath it
//     row 3    : the screen's own action tiles (Survival's reroll / peek /
//                breakdown / shop) in the first 4 cells, then CONFIRM across
//                the last 2; any cell no action claims stays ambience
//
// That closes exactly: 3 x (2x3) = 18 cells, plus 6 below = 24.
//
// r256 opened on a full row of ambience above the options - and the tile's own
// contents did not reach its foot, so the board carried TWO dead bands, one
// above the tiles and one inside every one of them, which the owner read as two
// empty rows. THE FIX IS TO DROP A ROW, NOT TO SPEND ONE. The options keep
// three cells and simply start at row 0, so the board is a row shorter.
//
// THAT IS WHY THE TILE GETS BIGGER, AND IT IS THE ONE COUNTERINTUITIVE PART.
// `recomputeGridMetrics` holds the playing-card aspect, so a cell's width and
// height are locked together and FEWER ROWS IN THE SAME SLOT MEANS A WIDER
// CELL. Measured at 1440x820: 5 rows gives a 49x64 cell and a 198px tile, 4
// rows gives 53x70 and a 214px tile. Asking for MORE rows does the reverse and
// was measured too - at 7 rows (a 2x2 entity over a 2x4 description) the cell
// hits its floors at 40x53, the tile drops to 163px wide, the artwork shrinks
// by 20% and the board overflows its slot by ~117px. A taller tile is a
// narrower tile here, and the description wants width.
//
// The title is NOT on the board - every cell is spoken for. It goes in the HUD
// through enterGridScreenHud, the same readout the shop and the crossroads use.
//
// Three rules carried forward:
//  - The OBJECT floats (js/float-anim.js, the reward grid's drift); the NAME
//    and DESCRIPTION do not - a drifting paragraph is unreadable.
//  - The description never grows the tile. It clamps, and a clamped one grows
//    an ellipsis marking that there is more; the rest is read in the tooltip.
//  - The choices are neutral-bordered; rarity colour stays on the object,
//    where it means rarity.
//
// A TAP SELECTS AND READS; ONLY CONFIRM COMMITS (r280). A tap used to APPLY the
// offer on the spot, which is the one screen in the game where an unrecoverable
// grant was one stray tap away and the description was clamped to three lines
// while you made it. Now a tap marks the tile AND opens its full description,
// and the pick is taken by a CONFIRM tile in the action row - so reading and
// choosing are the same gesture and committing is a separate one.
//
// THE READ IS THE NON-INTERACTIVE TOOLTIP, DELIBERATELY. An interactive bubble
// (one carrying buttons) brings a full-screen backdrop that swallows the
// pointerdown dismissing it (r182), so moving to another option would cost two
// taps on the one screen where comparing three things IS the task. The plain
// bubble is pointer-events:none (css/tooltip.css) and a tap goes straight
// through it to whatever is underneath, CONFIRM included.
//
// TILES LIVE IN #grid AND MUST BE REMOVED BY HAND. render() only reconciles
// elements carrying [data-card-id], so anything else left in there is never
// cleaned up - that is the r248 crossroads leak, and closeGridPick is what
// stops this repeating it.
// ══════════════════════════════════════════════════════════════════════════

// The entity object AND the bare icon (a limit has no object) both drift.
const GRID_PICK_FLOAT_SEL = '.gp-art .reward-cell, .gp-art .gp-icon';

const GP_COLS = 6, GP_ROWS = 3;   // the board this screen asks for (r588: 4 -> 3, owner)
const GP_OPT_W = 2, GP_OPT_H = 2; // each option, in cells: the entity and its name over the words
const GP_OPT_ROW = 0;             // options start at the top - there is no ambience row above them

// CONFIRM owns the last cells of the action row, on EVERY screen that comes
// through here, whether or not the caller brought actions of its own. A control
// that commits has to be in the same place every time it appears - the shop's
// LEAVE and the reward grid's CONFIRM are fixed for the same reason - so the
// cells a caller may fill are whatever is left to the left of it.
const GP_CONFIRM_W = 2;
// r378 gave the options a 40ms lead over the ambience, because at 220 they were
// held invisible for a third of a second behind filler. r379 deleted the whole
// idea of a per-tile delay written at the call site: the order now falls out of
// where each tile ENDS (gridDealTiles, below), so a tile cannot be given a
// delay that disagrees with the distance it has to travel.
const GP_ACT_COLS  = GP_COLS - GP_CONFIRM_W;

// ── THE REROLL POOL (r282) - ONE pool, shared by every pick-of-three ─────────
// Survival owned this and the Schedule's pick had no reroll at all. It is RUN
// state, not mode state - a pool of free rerolls that carries between picks and
// grows as you beat bosses - so it lives here, with the screen, and both callers
// read it. A second copy in guided-mode.js is exactly how the two would drift.
//
// FREE FIRST, THEN PRICED. While the pool has any left a reroll costs nothing
// and spends one; after that it costs PICK_REROLL_STEP x (paid rerolls on THIS
// screen), so 5, 10, 15. The escalation resets per screen and the pool does not:
// that is what makes holding a free reroll for a later pick a real decision.
const PICK_REROLLS_START    = 3;   // at the start of a run
const PICK_REROLL_STEP      = 5;   // the price of the 1st, 2nd, 3rd PAID reroll

let pickRerollsLeft = PICK_REROLLS_START;  // the carry-over pool
let pickRerollsUsed = 0;                   // PAID rerolls on the screen that is open

function pickRerollsInit()  { pickRerollsLeft = PICK_REROLLS_START; pickRerollsUsed = 0; }
// Called when a pick OPENS, never when it refreshes - the price climbing within
// one screen is the whole point, and a reroll that reset it would be free.
function pickRerollsNewScreen() { pickRerollsUsed = 0; }
function pickRerollCost() { return pickRerollsLeft > 0 ? 0 : PICK_REROLL_STEP * (pickRerollsUsed + 1); }

// Spend one. Returns false and says why when it cannot, so a caller can simply
// `if (!pickRerollSpend()) return;` before drawing new offers.
function pickRerollSpend() {
  if (pickRerollsLeft > 0) { pickRerollsLeft--; return true; }
  const cost = pickRerollCost();
  if (coins < cost) { refuse('Not enough credits'); return false; }
  if (!(typeof overchoiceRefund === 'function' && overchoiceRefund())) coins -= cost;   // r885: Overchoice v4
  if (typeof updateCoinsUI === 'function') updateCoinsUI();
  pickRerollsUsed++;   // only a PAID reroll moves the price
  return true;
}

// The action tile, built once here so both screens print the same thing: FREE
// with the pool's count while it lasts, then the live price.
function pickRerollAction(onReroll) {
  const free = pickRerollsLeft > 0, cost = pickRerollCost();
  return { icon: '🎲', label: 'Reroll', reroll: true, _roll: onReroll,
           sub: free ? `FREE (${pickRerollsLeft})` : creditsTxt(cost),
           disabled: !free && coins < cost,
           onClick: () => { if (pickRerollSpend()) onReroll(); } };
}

let gridScreenSaved = null;       // { rows, cols } to restore on close
let gridPickState = null;         // { offers, actions, onChoose } for a re-render

// ── THE BOARD TAKEOVER, shared by every screen that IS the board ────────────
// The shop's borrow (openShopGrid), generalised: save the player's board size,
// re-lay the grid at whatever size this screen wants, and clear the real cards
// so nothing shows between the tiles. Used by the pick-of-three here and by the
// tiled payout in js/interlude.js.
//
// NOTHING PUT IN #grid IS CLEANED UP FOR YOU. render() only reconciles elements
// carrying [data-card-id], so a screen's tiles must be removed by hand - that is
// the r248 crossroads leak, and gridScreenRelease is what stops it repeating.
function gridScreenTakeover(rows, cols) {
  if (typeof endBossApproach === 'function') endBossApproach();   // r391

  // The x/y selection readout means nothing on a board screen (there is no hand
  // being built) and it sits in the slot margin right beside the grid. Hidden
  // for the length of any takeover. The SHOP is untouched by this - it does not
  // come through here, because it repurposes that readout for its own count.
  document.body.classList.add('gp-active');
  if (!gridScreenSaved) gridScreenSaved = { rows: gridRows, cols: gridCols };
  // A ROUND-END FLASH ALREADY RUNNING IS STALE THE MOMENT THE BOARD CHANGES
  // HANDS (r380). flashRoundEnd now refuses to START one on a borrowed board,
  // but it runs for 1.4s and in Flow it fires while the counter card is up -
  // before the chain's first step takes the board - so the tail of it was
  // still on #grid when the options arrived. That tail is a TRANSFORM, which
  // makes #grid a stacking context and puts #flowr-bg over every tile; see the
  // note in js/score-anims.js. Measured: 3 of 3 steps caught it at 1440x820.
  document.getElementById('grid')?.classList.remove('round-end-flash');
  gridRows = rows; gridCols = cols;
  if (typeof gridSameBoxOn === 'function' && gridSameBoxOn()) gridSlotPin(true);
  gridSlotMeasureNow(() => { if (typeof recomputeGridMetrics === 'function') recomputeGridMetrics(); });
  const gridEl = document.getElementById('grid');
  if (gridEl) gridEl.innerHTML = '';
  return gridEl;
}

// `force` is the pick's own release. A LIVE PICK MUST NOT BE STRIPPED BY
// SOMEBODY ELSE'S CLEANUP (r377): the takeover slot is shared with the tiled
// payout, and this function removes .gp-opt wholesale - so a payout close that
// landed after a pick had opened would take the pick's options off the board
// and put the board back at the payout's size under them. Only closeGridPick
// and Survival's peek end a pick.
function gridScreenRelease(force) {
  if (!force && typeof gridPickState !== 'undefined' && gridPickState) return;
  document.body.classList.remove('gp-active');
  if (typeof gridDealClipOff === 'function') gridDealClipOff();
  const gridEl = document.getElementById('grid');
  if (gridEl) gridEl.querySelectorAll('.gp-opt, .gp-amb, .gp-act, #payout-overlay').forEach(el => el.remove());
  if (gridScreenSaved) { gridRows = gridScreenSaved.rows; gridCols = gridScreenSaved.cols; gridScreenSaved = null; }
  // A Flow chain keeps the pin between its steps; flowrFinish lets go.
  if (typeof gridSlotPin === 'function' && !(typeof flowrChainActive === 'function' && flowrChainActive())) gridSlotPin(false);
  gridSlotMeasureNow(() => { if (typeof recomputeGridMetrics === 'function') recomputeGridMetrics(); });
}

// r380: gp-active MOVES #grid-slot, and the slot carries a left/width transition
// (the column slide). Card size is computed from the slot's MEASURED box, and a
// box read the instant a class lands mid-transition is the box it is leaving - so
// the board would be sized for the old slot and overflow the new one. Measure with
// the transition off; hand it back a frame later so the ordinary slides still glide.
function gridSlotMeasureNow(fn) {
  const slot = document.getElementById('grid-slot');
  if (!slot) { fn(); return; }
  slot.style.transition = 'none';
  void slot.offsetWidth;
  try { fn(); } finally {
    requestAnimationFrame(() => { slot.style.transition = ''; });
  }
}

function gridPickTakeover() { return gridScreenTakeover(GP_ROWS, GP_COLS); }
function gridPickRelease()  { gridScreenRelease(true); }

// ── "IS THE BOARD SOMEBODY ELSE'S RIGHT NOW?" (r380) ────────────────────────
// One predicate for every screen that has borrowed #grid, so a round-level
// effect can ask before painting on a board that is not the round's. Today the
// one caller is flashRoundEnd (js/score-anims.js), which was flashing "the
// round just ended" - and, worse, a TRANSFORM - over a live pick-of-three; see
// the note there for why a transform on #grid is not cosmetic.
function gridScreenOwnsBoard() {
  try {
    if (document.body.classList.contains('gp-active')) return true;
    if (typeof shopGridActive !== 'undefined' && shopGridActive) return true;
    if (typeof rewardOnGrid !== 'undefined' && rewardOnGrid) return true;
    if (typeof mapActive === 'function' && mapActive()) return true;
    // r470: the deck editor borrows the real board too, so a round-level
    // effect (flashRoundEnd's transform above all) must not paint over it.
    if (typeof flowrDeckActive === 'function' && flowrDeckActive()) return true;
  } catch (e) {}
  return false;
}

// A cell box in the live board's own units. Shared with the tiled payout:
// every screen that inhabits the board places its tiles through this.
function gpBox(r, c, w, h) {
  const cw = (typeof CARD_W === 'number' ? CARD_W : 57);
  const ch = (typeof CARD_H === 'number' ? CARD_H : 75);
  const g  = (typeof CARD_GAP === 'number' ? CARD_GAP : 5);
  return `left:${cellLeft(c)}px;top:${cellTop(r)}px;`
       + `width:${w * cw + (w - 1) * g}px;height:${h * ch + (h - 1) * g}px;`;
}

// THE PICK'S ROWS ARE NOT EQUAL (r589, owner). The action row is at most
// GP_ACT_TALL x a cell's width tall (never more than a cell), so its tiles stay
// squarish when the board stretches its rows to fill a fixed box; the reward
// rows above share what that frees. gpRows(r, h) is the top and height of rows
// r..r+h-1 in board px; gpPickBox is gpBox on those rows.
const GP_ACT_TALL = 1.5;
function gpRows(r, h) {
  const last = GP_ROWS - 1;
  const span = GP_ROWS * CARD_H + last * CARD_GAP;
  const ah = Math.min(CARD_H, Math.round(CARD_W * GP_ACT_TALL));
  if (r >= last) return { top: GRID_PAD + span - ah, h: ah };
  const rh = (span - ah - last * CARD_GAP) / last;
  return { top: GRID_PAD + r * (rh + CARD_GAP), h: h * rh + (h - 1) * CARD_GAP };
}
function gpPickBox(r, c, w, h) {
  const y = gpRows(r, h);
  return `left:${cellLeft(c)}px;top:${y.top}px;width:${w * CARD_W + (w - 1) * CARD_GAP}px;height:${y.h}px;`;
}

// The payload the tooltip reads. Built here rather than taken from the object's
// own data-et, because a LIMIT has no object at all and would otherwise be the
// one offer on this screen with nothing to read.
function gpTipPayload(p) {
  return { label: p.label, desc: p.desc, rarity: p.rarity || p.tier || 'common',
           type: p.entity, emoji: p.emoji || p.icon, uses: p.uses };
}

// One choice. p: { entity, id, emoji/icon, label, desc, rarity/tier, uses, tag }
function gridPickTileHTML(p, i) {
  const rar = (typeof tierId === 'function') ? tierId(p.rarity || p.tier || 'common') : (p.rarity || 'common');
  const isEnt = p.entity === 'trick' || p.entity === 'sleight' || p.entity === 'knack';
  // tip:false on the OBJECT and data-et on the TILE instead. Both carrying it
  // would re-anchor the bubble every time the pointer crossed between the
  // object and the words under it (the delegated listener keys on the NEAREST
  // [data-et]); one payload on the whole tile is one hover target.
  // artHTML is the escape hatch for an offer that is not an entity and is not
  // an icon either - today the Flow card pack, whose art is three real mini
  // playing cards. It is built by the caller, because what a pack looks like is
  // that feature's business and not this file's.
  const art = p.artHTML ? p.artHTML
    : (isEnt && typeof entityTileHTML === 'function')
    ? entityTileHTML({ entity: p.entity, id: p.id, emoji: p.emoji || p.icon, label: p.label, uses: p.uses }, rar,
                     { extraClass: 'gp-obj', tip: false })
    : `<div class="gp-icon">${p.icon || p.emoji || '\u25b2'}</div>`;
  const desc = (typeof colorizeKeywords === 'function') ? colorizeKeywords(p.desc || '') : (p.desc || '');
  const tip = encodeURIComponent(JSON.stringify(gpTipPayload(p)));
  // The art box is given the OBJECT'S OWN ASPECT (gp-art-<kind>), so the object
  // fills it instead of letterboxing inside a taller box - that slack was the
  // big gap between the icon and the name the owner called out.
  const kind = p.artKind || (isEnt ? p.entity : 'plain');
  // TWO BLOCKS (r292). .gp-head is the entity and its name, nothing else, and
  // .gp-body the description; r590 draws them as two tiles a board gap apart.
  // They are wrappers rather than four loose children because the halves have
  // to be SIZED against the tile (css/grid-pick.css): a flat child list can only
  // be centred as one group, which pooled the tile's slack at its foot.
  return `<div class="gp-opt gp-art-${kind} rar-${rar}${p.rarity === 'penalty' ? ' gp-penalty' : ''}${p._taken ? ' gp-taken' : ''}" data-gp="${i}" data-et="${tip}">`
    + `<div class="gp-head">`
    + (p.tag ? `<div class="gp-tag rar-${rar}${p.rarity === 'penalty' ? ' gp-penalty' : ''}">${p.tag}</div>` : '')
    + `<div class="gp-art" data-float-key="gp-${i}-${p.id || p.label || ''}">${art}</div>`
    + `<div class="gp-name">${p.label || ''}</div>`
    + `</div>`
    + `<div class="gp-body"><div class="gp-desc">${desc}</div>`
    + `<div class="gp-more" aria-hidden="true">\u2026</div></div>`
    + `</div>`;
}

// ── SELECT AND READ ─────────────────────────────────────────────────────────
// One tap does both jobs a player has on this screen: it marks the tile as the
// one they mean, and it opens the full description. Nothing is granted until
// CONFIRM. See the header for why the bubble is the NON-interactive one.
function gpShowRead(opt, p) {
  if (typeof showEntityTooltip !== 'function' || !p) return;
  // Portrait: the read opens ABOVE the tile - the side placement always
  // clamped it onto the other two options - and WIDE, so it is short enough to
  // sit in the centred board's top margin (r333; r326 shoved the whole board
  // to the slot's foot instead and the owner read it as the pick sitting too
  // low). Landscape keeps the side placement and the normal width: the board
  // there has real gutters and the bubble lands off the tiles already.
  const portrait = !document.getElementById('stage')?.classList.contains('landscape');
  showEntityTooltip(opt, gpTipPayload(p), portrait ? { prefer: 'above', wide: true } : {});
}

// Paint the selection onto tiles that are already on the board. Never a redraw:
// the options deal in once per screen and re-running that for a tap would
// replay the fall and restart every object's drift.
function gridPickPaintSelection() {
  const gridEl = document.getElementById('grid');
  if (!gridEl || !gridPickState) return;
  const sel = gridPickState.selected;
  gridEl.querySelectorAll('.gp-opt').forEach(el => {
    el.classList.toggle('gp-sel', +el.dataset.gp === sel);
  });
  const btn = gridEl.querySelector('.gp-confirm');
  if (!btn) { gridPickSyncButtons(); return; }   // r441: split screens have no CONFIRM tile
  const p = (gridPickState.offers || [])[sel];
  btn.classList.toggle('gp-act-off', !p);
  const sub = btn.querySelector('.gp-act-sub');
  if (sub) sub.textContent = p ? '' : 'TAP AN OPTION';
  gridPickSyncButtons();
}

// ── The board's own buttons (r380) ──
// Owner: "i constantly reach for [PLAY] to confirm my choice". While a pick is
// up, PLAY is CONFIRM and DISCARD is SKIP - the shop's BUY/LEAVE takeover shape:
// markup saved, restored on close, render() kept off them (its _takeover guard).
let _gpBtnSaved = null;
// r797: the Schedule's pick of three wears the same keys (a pick opened with `split`), so
// both modes read CONFIRM / REROLL OPTIONS / REROLL REWARD TYPE and Skip is a tile.
function gpSplit() { return !!gridPickState && (!!gridPickState.split || (typeof flowSplitRerolls === 'function' && flowSplitRerolls())); }
function gpSplitTiles() {
  if (!gridPickState || !gridPickState.split) return flowrSplitTiles();
  return gridPickState.onSkip ? [{ icon: '\u23ed', label: 'Skip', sub: 'take none', onClick: () => gridPickSkipNow() }] : [];
}
function gpRerollType() {
  const sp = gridPickState && gridPickState.split;
  if (sp) { if (sp.onType) sp.onType(); else refuse('Nothing else to roll'); return; }
  flowRerollType();
}
function gridPickSkipNow() {
  if (!gridPickState || !gridPickState.onSkip) return;
  if (typeof overchoiceReskip === 'function' && overchoiceReskip(gridPickState)) return;   // r885: Overchoice v5
  gridPickState.onSkip();
}
function gridPickTakeButtons() {
  const play = document.getElementById('btn-play'), disc = document.getElementById('btn-discard');
  if (!play || !disc) return;
  const swap = document.getElementById('swap-indicator');
  if (!_gpBtnSaved) _gpBtnSaved = { play: play.innerHTML, disc: disc.innerHTML, swap: swap ? swap.innerHTML : null };
  play.classList.add('reward-buy'); play.innerHTML = 'C<br>O<br>N<br>F<br>I<br>R<br>M';
  // r728: a pick with no onSkip (the forced penalty pick) is not skippable, so the key says nothing.
  disc.classList.add('reward-clear'); disc.innerHTML = (gridPickState && !gridPickState.onSkip && !gridPickState.actions.length) ? '' : 'S<br>K<br>I<br>P';
  // r441: Flow's split rerolls. DISCARD rerolls the OPTIONS and shrinks; SWAP
  // rerolls the reward TYPE and grows (css/grid-pick.css, #stage.gp-split).
  const split = gpSplit();
  document.getElementById('stage')?.classList.toggle('gp-split', split);
  if (split && swap) swap.classList.add('gp-rr-type');
  if (split) disc.classList.add('gp-rr-opt');
  if (!gridPickTakeButtons._bound) {
    gridPickTakeButtons._bound = true;
    // Capture, and grid-pick.js loads before every other script that listens on
    // these buttons, so this runs first and stops the rest outright.
    // r472: not while the shop is open on top of the pick (its Shop tile). The
    // shop owns these buttons then; BUY twice used to skip the pick underneath,
    // and leaving the shop then put the pick's 4x6 size on the 4x4 play board.
    play.addEventListener('click', e => {
      if (!gridPickState || !_gpBtnSaved || (typeof shopGridActive !== 'undefined' && shopGridActive)) return;
      e.stopImmediatePropagation(); e.preventDefault(); gridPickConfirm();
    }, true);
    disc.addEventListener('click', e => {
      if (!gridPickState || !_gpBtnSaved || (typeof shopGridActive !== 'undefined' && shopGridActive)) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (gpSplit()) flowRerollOptions(); else gridPickSkipNow();
    }, true);
    swap?.addEventListener('click', e => {
      if (!gridPickState || !_gpBtnSaved || (typeof shopGridActive !== 'undefined' && shopGridActive) || !gpSplit()) return;
      e.stopImmediatePropagation(); e.preventDefault(); gpRerollType();
    }, true);
  }
  gridPickSyncButtons();
}
// r897 (owner): REROLL is a circular arrow on the keys, and every key's word stands up,
// one letter a line, like PLAY and CONFIRM.
const gpStack = w => [...w].join('<br>');
function gridPickSyncButtons() {
  if (!_gpBtnSaved || !gridPickState) return;
  const play = document.getElementById('btn-play'), disc = document.getElementById('btn-discard');
  if (play) play.disabled = gridPickState.selected < 0 || !(gridPickState.offers || [])[gridPickState.selected];
  if (disc) disc.disabled = !gridPickState.onSkip;
  if (gpSplit() && disc) {
    const swap = document.getElementById('swap-indicator');
    const hasOpts = (gridPickState.actions || []).some(a => a && a.reroll);
    disc.disabled = !hasOpts;
    disc.innerHTML = `<span class="rr-ico">\u21bb</span><span class="rr-word">${gpStack('PICKS')}</span><span class="rr-n">${flowRrLabel('opt')}</span>`;
    const typeOk = gridPickState.split ? !!gridPickState.split.onType : !(typeof flowrQueue !== 'undefined' && flowrQueue && flowrQueue[flowrIdx] === 'prize');
    if (swap) {
      swap.classList.toggle('gp-rr-off', !typeOk);
      swap.innerHTML = `<span class="rr-ico">\u21bb</span><span class="rr-word">${gpStack('TYPE')}</span><span class="rr-n">${flowRrLabel('type')}</span>`;
    }
  }
}
function gridPickReturnButtons() {
  if (!_gpBtnSaved) return;
  const play = document.getElementById('btn-play'), disc = document.getElementById('btn-discard');
  if (play) { play.classList.remove('reward-buy'); play.innerHTML = _gpBtnSaved.play; play.disabled = true; }
  if (disc) { disc.classList.remove('reward-clear', 'gp-rr-opt'); disc.innerHTML = _gpBtnSaved.disc; }
  const swap = document.getElementById('swap-indicator');
  if (swap && _gpBtnSaved.swap != null) { swap.classList.remove('gp-rr-type', 'gp-rr-off'); swap.innerHTML = _gpBtnSaved.swap; }
  document.getElementById('stage')?.classList.remove('gp-split');
  _gpBtnSaved = null;
}

// A tap on an option. Tapping the one already picked closes the read and keeps
// the selection - the bubble is a reference, not the choice, so dismissing it
// must never cost the pick you had made.
function gridPickSelect(i) {
  if (!gridPickState || gridPickState.leaving) return;
  const p = (gridPickState.offers || [])[i];
  if (!p || p._taken) return;   // r885: an option already taken (Overchoice v6)
  const gridEl = document.getElementById('grid');
  const opt = gridEl && gridEl.querySelector(`.gp-opt[data-gp="${i}"]`);
  // Tapping the picked option again UNSELECTS it (owner's ask, r362) and closes
  // its read, so a pick can be taken back without choosing something else.
  if (gridPickState.selected === i) {
    gridPickState.selected = -1;
    if (typeof hideEntityTooltip === 'function') hideEntityTooltip(true);
    gridPickPaintSelection();
    return;
  }
  gridPickState.skipArmedAt = 0;
  gridPickState.selected = i;
  gridPickPaintSelection();
  if (opt) gpShowRead(opt, p);
  if (typeof sfxCardSelect === 'function') { try { sfxCardSelect(); } catch (e) {} }
}

// r885: true once this pick has paid out one reward (Overchoice v6), so a skip
// after it pays nothing (rainCheckPay reads it). Cleared when a pick opens.
let _gpTookOne = false;
function gridPickTookOne() { return _gpTookOne; }

// CONFIRM. The only path that commits.
const GP_SKIP_WINDOW = 3000;
function gridPickConfirm() {
  if (!gridPickState || gridPickState.leaving) return;
  const i = gridPickState.selected;
  const p = (gridPickState.offers || [])[i];
  if (!p) {
    if (!gridPickState.onSkip) return;
    if (Date.now() - gridPickState.skipArmedAt < GP_SKIP_WINDOW) { gridPickSkipNow(); return; }
    gridPickState.skipArmedAt = Date.now();
    const btn = document.querySelector('#grid .gp-confirm');
    if (btn) { btn.classList.remove('gp-act-off'); const sub = btn.querySelector('.gp-act-sub'); if (sub) sub.textContent = 'PRESS AGAIN TO SKIP'; }
    setTimeout(() => { if (gridPickState && gridPickState.selected < 0) gridPickPaintSelection(); }, GP_SKIP_WINDOW);
    return;
  }
  // A Trick with the tray full is refused BEFORE the pick commits, so the
  // offer stays on the board and the player can sell one to make room (r408).
  if (typeof offerNeedsTrickSlot === 'function' && offerNeedsTrickSlot(p)) {
    refuseTrickCapacity(); return;
  }
  // r885: Overchoice v6 takes two. The first is granted in place and the pick
  // stays; the last one is the ordinary choice.
  const st = gridPickState;
  const takes = (typeof overchoiceTakes === 'function') ? overchoiceTakes() : 1;
  if (st.grant && (st.took || 0) < takes - 1 && st.offers.some((o, k) => k !== i && !o._taken)) {
    const ok = st.grant(i, p);
    if (ok === true) {
      st.took = (st.took || 0) + 1; st.ocTook = true; _gpTookOne = true;
      p._taken = true; st.selected = -1;
      if (typeof hideEntityTooltip === 'function') hideEntityTooltip(true);
      try { sfxRewardTaken?.(); } catch (e) {}
      const el = document.querySelector(`#grid .gp-opt[data-gp="${i}"]`);
      if (el) el.classList.add('gp-taken');
      gridPickPaintSelection();
      if (typeof knackNotice === 'function') knackNotice('overchoice', 'Overchoice: take one more');
      return;
    }
    if (ok === 'no') return;
  }
  gridPickState.onChoose(i, p);
}

// THE DESCRIPTION FILLS ITS OWN CELLS (r292). The clamp was a fixed 5 lines,
// chosen against the r280 tile of 3 cells; on the 4-cell tile that left a band
// of bare tile under every short description and still cut the long ones early.
// It is MEASURED now - as many whole lines as the block can hold - so the words
// use the room the ambience row gave back.
//
// TWO PASSES, because the ellipsis mark is a line of the block too. The first
// pass fills it; if that overflows, one line is handed back for the mark to sit
// on. Without that the mark is pushed out of a block it exactly fills and the
// tile silently stops saying there is more to read.
//
// The mark is a MARK, not a control: the tap that reads the rest is the tap on
// the tile (css sets pointer-events:none on it), so it can never eat a
// selection.
function gpFitDesc(opt) {
  const body = opt.querySelector('.gp-body');
  const desc = opt.querySelector('.gp-desc');
  if (!body || !desc) return;
  const cs = getComputedStyle(body);
  const lh = parseFloat(getComputedStyle(desc).lineHeight) || 10;
  // clientHeight INCLUDES padding, and the block is padded - measuring against
  // it would promise the text a line and a half of room it does not have.
  const room = body.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  if (!(lh > 0) || !(room > 0)) return;   // not laid out yet - leave the CSS default
  let lines = Math.max(2, Math.floor(room / lh));
  desc.style.webkitLineClamp = lines;
  if (desc.scrollHeight > desc.clientHeight + 1 && lines > 2)
    desc.style.webkitLineClamp = lines - 1;
  opt.classList.toggle('gp-clipped', desc.scrollHeight > desc.clientHeight + 1);
}

// Wire a container of .gp-opt tiles: select on click, description fitting,
// name fitting, and the float driver.
function gridPickAfterRender(root, offers, onChoose) {
  root.querySelectorAll('.gp-opt').forEach(opt => {
    const i = +opt.dataset.gp;
    if (onChoose) opt.addEventListener('click', () => gridPickSelect(i));

  });
  // Measuring needs laid-out elements - callers invoke this after the tiles are
  // on the board (a hidden element measures zero, r239).
  //
  // NAMES BEFORE DESCRIPTIONS, in one frame: a name that shrinks or wraps
  // changes the head block's height, and the description's line count is
  // measured off what is left. Two frames would show the first answer first.
  requestAnimationFrame(() => {
    if (typeof fitRewardName === 'function')
      root.querySelectorAll('.gp-art .rwd-name').forEach(nm => fitRewardName(nm));
    // The tile's own name is 11px since r292 and the tile is two cells wide, so
    // the long single-word names (Kaleidoscope, Syncopation) no longer fit on a
    // line. r182's rule: a name is never broken mid-word - it shrinks, and only
    // truncates as a last resort. Without this they would simply be clipped by
    // the tile's overflow:hidden.
    if (typeof fitEntityName === 'function')
      root.querySelectorAll('.gp-name').forEach(nm => fitEntityName(nm, { maxLines: 2, minPx: 7 }));
    root.querySelectorAll('.gp-opt').forEach(opt => gpFitDesc(opt));
  });
  if (typeof startFloat === 'function') startFloat('gridpick', GRID_PICK_FLOAT_SEL);
}

// ══ THE DEAL (rebuilt r379) ═════════════════════════════════════════════════
// Owner: *"have them fall in one after another from the top of the option tray
// instead of from the top and however they fall now. Right now it's like they
// fall at the same time almost... And falling from above the tray sort of ruins
// the illusion as well... they should look like they are cards resting above
// the top of the tray, and fall bottom first, then after a short delay the tile
// above can begin to fall, and they'd only be visible as they come into the
// tray... It's almost maybe like they all fall from the same spot, but the
// bottom ones fall faster to reach their destination first."*
//
// WHAT IT USED TO DO, AND WHY IT READ AS ONE MOVE: every tile started the SAME
// distance above its OWN destination, so the whole board was already in its
// final arrangement, lifted, and slid down together. The stagger was there but
// it could not be seen, because nothing about a tile's fall said where on the
// board it was going.
//
// ── EVERY TILE'S BOTTOM EDGE STARTS ON THE TRAY'S LIP ───────────────────────
// That one rule produces all of it, and it is why there is no separate distance
// table, speed curve or ordering list:
//
//   D = the tile's own BOTTOM EDGE, measured down from the clip line.
//
//   * A tile bound for the bottom row travels furthest. Every tile takes the
//     SAME time, so it is also the FASTEST - the owner's "the bottom ones fall
//     faster to reach their destination first", for free.
//   * Ordering by D descending IS ordering by bottom edge, so dealing in that
//     order is "bottom first, then the tile above".
//   * Starting with the bottom edge on the lip means a tile is exactly fully
//     hidden at rest - "cards resting above the top of the tray" - whatever its
//     height. A shared line for the TOPS would leave a 3-cell option hanging
//     into view before it had moved.
//
// Horizontally nothing moves: each tile falls in its own column, straight down
// (owner's call - not a fan from a single point).
const GP_DEAL_DUR = 460;   // the same for every tile, which is what varies the speed
// THE ROW GAP IS AFTER A GROUP, NOT AN OFFSET FROM ITS START. A fixed offset is
// only a gap when a group holds one tile: the pick's bottom row holds five, so
// at 130 the options began falling before the last two buttons had left - the
// groups interleaved and "bottom first, then the row above" stopped reading.
const GP_DEAL_ROW = 90;    // the pause between one bottom-edge group and the next
const GP_DEAL_COL = 45;    // left to right within a group
const GP_DEAL_LIFT = 4;    // a hair more, so frame 1 is provably outside the clip
// THE VISIBLE PART OF THE FALL IS THE END OF IT, SO THE END MUST NOT BE THE
// FAST PART (r380). Owner: "frequently now i don't see any animation of things
// falling." The descent was ease-in AT THE ANIMATION LEVEL and ease-in AGAIN on
// its own middle keyframe, compounded - so a tile crept while it was still
// hidden above the clip and then whipped through the part the player can see.
// Measured per frame on a 421px option drop: 20, 22, 24, 24, 26, 15, 36, 53,
// 69px - the last 122px, which is where most of the tile is on screen, took TWO
// FRAMES. That reads as a snap, not a fall.
//
// The descent is LINEAR now (the animation-level easing) with one gentle ease-in
// on the first segment only, and it reaches the landing point at GP_DEAL_FALL of
// the duration - so px revealed per frame is near constant and the bounce is the
// only thing in the last quarter. The duration went 380 -> 460 with it, because
// a constant-speed fall over the same distance in the same time is slower at the
// end than the old one was and needs the room.
// AND THE WHOLE RUN IS BOUNDED. A board's tile COUNT is not something the
// screen controls - a two-offer pick is mostly ambience, and its 1x1 filler
// cells sit at four different bottom edges, so the honest ladder came out at
// 1055ms with inert black cards setting the pace for the last third of it.
// Past this the delays are scaled down together, which shortens the run
// without touching the order or the shape of it. Measured: 13 tiles 1055ms ->
// 800ms, and an ordinary three-offer pick (740ms) is untouched.
const GP_DEAL_FALL = 0.72;   // the share of the duration the descent itself takes
const GP_DEAL_EASE = 'cubic-bezier(.30,0,.62,1)';  // near linear, a soft push off
const GP_DEAL_MAX_LEAD = 420;

// ── THE CLIP: a tile is only visible once it is IN the tray ─────────────────
// clip-path on #grid, in its BORDER-box coordinates, set while tiles are in the
// air and cleared when they land. Three things make this the right element:
//  - it is the only ancestor whose box IS the tray;
//  - `inset()` TAKES NEGATIVE VALUES, so the region can extend above the box to
//    meet the Flow chain's panel, which sits --fbg-pad outside it (verified in a
//    real browser: inset(-40px 0 0 0) still hit-tests 30px above the box, while
//    inset(-9px 0 0 0) does not);
//  - clip-path does NOT create a containing block for fixed descendants (also
//    verified), so unlike a transform or a filter it cannot re-anchor anything.
// It is HELD ONLY FOR THE FALL, never for the whole screen, because it would
// otherwise cut the top row's selection lift and its shadow.
function gridDealClipY() {
  const bg = document.getElementById('flowr-bg');
  if (!bg) return 0;                       // no panel: the tray's lip IS the board's
  const pad = parseFloat(getComputedStyle(document.documentElement)
    .getPropertyValue('--fbg-pad')) || 0;
  return -pad;
}
let _gdClipTimer = null, _gdClipUntil = 0;
// A deal is in the air exactly while the clip is up, so the two are one state
// rather than two that could disagree.
function gridDealInFlight() { return _gdClipTimer !== null; }
// IT ONLY EVER EXTENDS. A second deal landing on top of a live one - the action
// row re-dealt by an affordability repaint, or the payout revealing a line
// while another is still in the air - would otherwise shorten the window to its
// own, and the tiles still falling would finish in the open. Measured: the
// re-deal cut an 860ms window to 680 and the last option landed unclipped.
function gridDealClip(ms) {
  const g = document.getElementById('grid');
  if (!g) return;
  g.style.clipPath = `inset(${gridDealClipY()}px 0px 0px 0px)`;
  const until = Date.now() + ms;
  if (_gdClipTimer && until <= _gdClipUntil) return;
  _gdClipUntil = until;
  clearTimeout(_gdClipTimer);
  _gdClipTimer = setTimeout(() => gridDealClipOff(), ms);
}
function gridDealClipOff() {
  clearTimeout(_gdClipTimer); _gdClipTimer = null; _gdClipUntil = 0; _gdAir = 0;
  const g = document.getElementById('grid');
  if (g) g.style.clipPath = '';
}

// A tile's bottom edge in #grid's BORDER-box units. offsetTop is relative to the
// offsetParent's PADDING box, so the walk accumulates to #grid's padding box and
// clientTop (the border) converts to the box clip-path measures from. Offsets
// are design px and are immune to the cabinet's zoom - never mix them with a
// rect (the r160 Trick-fan trap).
function gridDealBottom(el, gridEl) {
  let y = el.offsetTop, p = el.offsetParent;
  while (p && p !== gridEl) { y += p.offsetTop; p = p.offsetParent; }
  return y + el.offsetHeight + (gridEl ? gridEl.clientTop : 0);
}

// Deal a whole set at once: measure, order by bottom edge, then animate.
function gridDealTiles(els) {
  const gridEl = document.getElementById('grid');
  if (!gridEl || !els || !els.length) return;
  const clipY = gridDealClipY();
  const rows = els.map(el => ({ el, bottom: gridDealBottom(el, gridEl), x: el.offsetLeft }))
                  .sort((a, b) => (b.bottom - a.bottom) || (a.x - b.x));
  // GROUP BY BOTTOM EDGE, not by row index: a pick's option tiles are three
  // cells tall and its buttons one, so "which row is it in" does not order them
  // and "where does it end" does.
  let groupStart = 0, prevBottom = null, inGroup = 0, last = 0;
  rows.forEach(r => {
    if (prevBottom === null) { prevBottom = r.bottom; }
    else if (Math.abs(r.bottom - prevBottom) > 1) {
      groupStart = groupStart + (inGroup - 1) * GP_DEAL_COL + GP_DEAL_ROW;
      inGroup = 0; prevBottom = r.bottom;
    }
    r.delay = groupStart + inGroup * GP_DEAL_COL;
    inGroup++;
    last = Math.max(last, r.delay);
  });
  const squeeze = last > GP_DEAL_MAX_LEAD ? GP_DEAL_MAX_LEAD / last : 1;
  last = 0;
  rows.forEach(r => {
    const delay = Math.round(r.delay * squeeze);
    const dist = Math.max(40, r.bottom - clipY + GP_DEAL_LIFT);
    const a = gridTileFallIn(r.el, { delay, dist });
    last = Math.max(last, delay);
    // THE CLIP LIFTS WHEN THE LAST TILE ACTUALLY LANDS, and the timer below is
    // only the backstop. A computed end time was 90ms short in practice -
    // measured, one option finished its flight in the open - because a delay
    // plus a duration is not when an animation really resolves. The counter is
    // module-level so a second deal landing on a live one (the action row
    // re-dealt mid-flight) adds to the same tally instead of lifting the clip
    // out from under the tiles still falling.
    if (a && a.finished) { _gdAir++; a.finished.then(_gdLanded, _gdLanded); }
  });
  gridDealClip(last + GP_DEAL_DUR + 400);
}
let _gdAir = 0;
function _gdLanded() { if (--_gdAir <= 0) { _gdAir = 0; gridDealClipOff(); } }

// THE TRAY'S EXIT BELONGS TO js/reward-transition.js (r380). This file grew a
// gridDealOut - clones of the tiles dropping out through the bottom of the
// tray, the exact reverse of the deal - as its answer to "the animation
// between choices feels real empty and boring". rewardTransitionOut landed on
// main for the same beat from the other half of that report ("having the cards
// explode or something"), and it is the better one: it holds on the CHOICE
// first, it reuses the win finale's blast, which is already the game's word for
// "this board is done", it covers the deck editor as well as every pick, and it
// is switchable in Settings -> Skip. Two exits for one moment is the doubled
// vocabulary r233 spent a pass removing, so there is one.

// One tile's fall. `dist` is how far it drops; the caller decides that, because
// only the caller can see the whole set (see gridDealTiles).
//
// NO OPACITY RAMP. The clip is what reveals a tile now, so fading one in would
// mean it arrived twice - once by appearing and once by landing.
function gridTileFallIn(el, { delay = 0, dist = 260 } = {}) {
  if (!el.animate) return null;
  const B = 8, S = 0.10;
  const anim = el.animate([
    { transform: `translateY(${-dist}px) scaleY(1)`, easing: GP_DEAL_EASE },
    { transform: `translateY(0px) scaleY(0.985)`, offset: GP_DEAL_FALL },
    { transform: `translateY(${B}px) scaleY(${1 - S})`,     offset: GP_DEAL_FALL + 0.09 },
    { transform: `translateY(${-B * 0.7}px) scaleY(${1 + S})`, offset: GP_DEAL_FALL + 0.16 },
    { transform: `translateY(${B * 0.3}px) scaleY(${1 - S * 0.2})`, offset: GP_DEAL_FALL + 0.21 },
    { transform: 'translateY(0) scaleY(1)' },
  ], { duration: GP_DEAL_DUR, delay, easing: 'linear', fill: 'both' });
  // RELEASE THE TRANSFORM WHEN THE FALL ENDS (r281). `fill: 'both'` is what
  // holds the tile offset and invisible through its DELAY, and it is also what
  // makes the animation OUTLIVE the fall: a filling WAAPI animation owns
  // `transform` for good, so any CSS transform the tile takes afterwards is
  // silently ignored - which is why .gp-sel's lift and swell did nothing here
  // while a selected reward tile lifted fine. The reward grid gets away with it
  // by rebuilding its tiles on every click; this screen deliberately does not
  // redraw (r280), so the animation has to hand the property back itself. The
  // last keyframe IS the tile's resting place, so cancelling on finish is
  // visually identical. The second handler swallows the AbortError a cancel
  // from anywhere else would reject with.
  if (anim.finished) anim.finished.then(() => { try { anim.cancel(); } catch (e) {} }, () => {});
  return anim;
}

// The set being dealt, while a render is building it. Null except inside a
// gridPickRender that is animating in, so an actions-only repaint (r378) adds
// nothing to it and deals nothing.
let _gpDeal = null;

// Draw (or redraw) the taken-over board from gridPickState.
function gridPickRender(animateIn) {
  gridPeekFanClear();
  const gridEl = gridPickTakeover();
  if (!gridEl) return;
  const { offers, actions, onChoose } = gridPickState;
  // THE DEAL IS ONE PASS OVER THE WHOLE SET, AFTER EVERY TILE EXISTS (r379).
  // Each tile's fall is decided by where it ENDS relative to the others, which
  // nothing can know while they are still being appended one at a time.
  _gpDeal = animateIn ? [] : null;
  const put = (html, style) => {
    const d = document.createElement('div');
    d.innerHTML = html;
    const el = d.firstElementChild;
    el.style.cssText += style;
    gridEl.appendChild(el);
    if (_gpDeal) _gpDeal.push(el);
    return el;
  };

  // The options are CENTRED: two offers (the map's knack pick) is 4 cells of a
  // 6-wide board, and starting them at the left edge would leave a bare column
  // rather than a board. Everything they do not cover is ambience, so no cell
  // is ever empty.
  // r885: four options (Overchoice) are laid 2 x 2, each half the board wide and
  // one row tall, the entity beside its words (.gp-wide).
  const wide = offers.length >= 4;
  const span = wide ? GP_COLS : offers.length * GP_OPT_W;
  const startCol = Math.max(0, Math.floor((GP_COLS - span) / 2));

  // AMBIENCE FIRST, every cell not taken by an option, so a real tile always
  // paints over it rather than the other way round.
  for (let r = 0; r < GP_ROWS - 1; r++) {
    for (let c = 0; c < GP_COLS; c++) {
      const inOpt = r >= GP_OPT_ROW && r < GP_OPT_ROW + GP_OPT_H
                 && c >= startCol && c < startCol + span;
      if (inOpt) continue;
      put('<div class="gp-amb"></div>', gpPickBox(r, c, 1, 1));
    }
  }

  // The options themselves, 2 cells wide and 2 tall. --gp-gap splits each
  // into its entity tile and its description tile (r590).
  offers.forEach((p, i) => {
    if (wide) {
      if (i >= 4) return;
      put(gridPickTileHTML(p, i), gpPickBox(GP_OPT_ROW + (i >> 1), (i % 2) * 3, 3, 1) + `--gp-gap:${CARD_GAP}px;`).classList.add('gp-wide');
      return;
    }
    put(gridPickTileHTML(p, i), gpPickBox(GP_OPT_ROW, startCol + i * GP_OPT_W, GP_OPT_W, GP_OPT_H)
      + `--gp-gap:${CARD_GAP}px;`);
  });

  gridPickRenderActions(animateIn);
  if (typeof efiScan === 'function') requestAnimationFrame(() => efiScan(document.getElementById('grid')));   // r805: owned entities (an improve step) fly in
  gridPickAfterRender(gridEl, offers, onChoose);
  gridPickPaintSelection();
  if (_gpDeal) { gridDealTiles(_gpDeal); _gpDeal = null; }
}

// ── THE ACTION ROW ALONE (r378) ─────────────────────────────────────────────
// The last row: the screen's own actions as TILES (owner spec r256 - Survival's reroll
// is a tile on the board, not a button under a panel) in the cells to the LEFT
// of CONFIRM, then ambience for the cells no action claimed.
//
// IT IS ITS OWN FUNCTION BECAUSE AN AFFORDABILITY REPAINT MUST NOT TOUCH THE
// OPTIONS. survivalUpdateRerollBtn - whose own comment already calls itself "a
// redraw of the action row" - went through gridPickRefresh, which re-runs the
// whole of gridPickRender and therefore DESTROYS AND REBUILDS EVERY TILE. It is
// called from updateCoinsUI, i.e. every time credits move, which since r376 is
// during the tally playing UNDER the pick. Measured on a Flow chain: +6/-3 tiles
// 34ms into the deal-in (killing it outright, so the options POPPED instead of
// falling) and +3/-3 again at the end of the score climb.
function gridPickRenderActions(animateIn) {
  const gridEl = document.getElementById('grid');
  if (!gridEl || !gridPickState) return;
  const actions = gridPickState.actions;
  // Only THIS row's tiles. The last row's ambience carries gp-amb-act so it can
  // be cleared with the actions and never with the board's own filler.
  gridEl.querySelectorAll('.gp-act, .gp-amb-act').forEach(el => el.remove());
  // A REBUILD THAT LANDS MID-DEAL MUST FALL WITH IT (r379). r378 stopped the
  // affordability repaint from tearing down the OPTIONS, but it still rebuilds
  // this row - and survivalShowPick fires one synchronously, one line after
  // opening the pick. Measured: the five action tiles were already sitting in
  // the tray on the deal's first frame while the options were still above it.
  // They are re-dealt instead of popped, and because this row is the bottom
  // group its delay is 0 - which is exactly the delay it just lost.
  const own = (!_gpDeal && (animateIn || gridDealInFlight())) ? [] : null;
  const put = (html, style) => {
    const d = document.createElement('div');
    d.innerHTML = html;
    const el = d.firstElementChild;
    el.style.cssText += style;
    gridEl.appendChild(el);
    if (_gpDeal) _gpDeal.push(el); else if (own) own.push(el);
    return el;
  };
  // r441: in Flow's split mode REROLL and CONFIRM leave the tray - DISCARD and
  // SWAP are the two rerolls and PLAY confirms - so the row takes all six cells.
  const split = gpSplit();
  const cols = split ? GP_COLS : GP_ACT_COLS;
  const acts = (split ? (actions || []).filter(a => a && !a.reroll).concat(gpSplitTiles()) : (actions || [])).slice(0, cols);
  for (let c = 0; c < cols; c++) {
    const a = acts[c];
    if (!a) { put('<div class="gp-amb gp-amb-act"></div>', gpPickBox(GP_ROWS - 1, c, 1, 1)); continue; }
    const el = put(
      `<div class="gp-act${a.cls ? ' ' + a.cls : ''}${a.disabled ? ' gp-act-off' : ''}">`
      + `<div class="gp-act-icon">${a.icon || ''}</div>`
      + `<div class="gp-act-label">${a.label || ''}</div>`
      + (a.sub ? `<div class="gp-act-sub">${a.sub}</div>` : '')
      + `</div>`, gpPickBox(GP_ROWS - 1, c, 1, 1));
    if (!a.disabled && a.onClick) el.addEventListener('click', e => { e.stopPropagation(); if (gridPickState && gridPickState.leaving) return; a.onClick(); });
  }

  if (split) { if (own) gridDealTiles(own); return; }
  // CONFIRM, across the last cells of the row. Drawn disabled and lit by
  // gridPickPaintSelection - which is also what writes the chosen name into it,
  // so the tile that commits always says what it is about to commit to.
  const conf = put(
    `<div class="gp-act gp-confirm gp-act-off">`
    + `<div class="gp-act-icon">\u2713</div>`
    + `<div class="gp-act-label">Confirm</div>`
    + `<div class="gp-act-sub">TAP AN OPTION</div>`
    + `</div>`, gpPickBox(GP_ROWS - 1, GP_ACT_COLS, GP_CONFIRM_W, 1));
  conf.addEventListener('click', e => { e.stopPropagation(); gridPickConfirm(); });
  // SKIP (r380), in the same region as CONFIRM: a strip along its foot, so the
  // two controls that END the screen are always in one place. One tap, because
  // it is labelled; CONFIRM-with-nothing-picked still arms a skip too.
  if (gridPickState.onSkip) {
    const row = gpRows(GP_ROWS - 1, 1), sh = Math.round(row.h * 0.34);
    const w = GP_CONFIRM_W * CARD_W + (GP_CONFIRM_W - 1) * CARD_GAP;
    conf.style.height = (row.h - sh - 3) + 'px';
    conf.classList.add('gp-confirm-sk');
    const sk = put(`<div class="gp-act gp-skip"><div class="gp-act-label">Skip</div></div>`,
      `left:${cellLeft(GP_ACT_COLS)}px;top:${row.top + row.h - sh}px;width:${w}px;height:${sh}px;`);
    sk.addEventListener('click', e => { e.stopPropagation(); gridPickSkipNow(); });
  }
  if (own) gridDealTiles(own);
}

function gridPickLeave(i, go) {
  if (!gridPickState || gridPickState.leaving) return;
  gridPickState.leaving = true;
  const chosen = i >= 0 ? document.querySelectorAll('#grid .gp-opt')[i] : null;
  if (typeof rewardTransitionOut === 'function') rewardTransitionOut(go, { chosen });
  else go();
}

// opts: { kicker, title, tone, offers, actions, onChoose(i, offer) }
function openGridPick(opts) {
  if (typeof runIsOver === 'function' && runIsOver()) return;   // r817: the run is over
  if (typeof rsScreen === 'function') rsScreen('pick');   // r755: run stats
  // r897: a reward board that closed just before this put the dark between-levels veil up
  // (closeRewardGrid, for the deal it expects next). A pick is a screen of its own: the veil goes.
  document.getElementById('next-goal-bg')?.classList.remove('show');
  // r749: Limitless shows two options (js/protocols.js).
  let offers = (typeof protoTrimOffers === 'function') ? protoTrimOffers(opts.offers || []) : (opts.offers || []);
  if (typeof hiringFreezeTrim === 'function') offers = hiringFreezeTrim(offers, true);   // r869: Hiring Freeze
  if (typeof offerRecentNote === 'function') offerRecentNote(offers);
  gridPickState = {
    offers, actions: opts.actions || [], selected: -1, split: opts.split || null, grant: opts.grant || null, took: 0,
    // r380: the board LEAVES before the next screen arrives - a beat on the
    // choice, then the tiles explode out (js/reward-transition.js). The commit
    // is locked the moment it is pressed, so a second tap during the beat does
    // nothing rather than choosing twice.
    onChoose: (i, offer) => gridPickLeave(i, () => { closeGridPick(); opts.onChoose && opts.onChoose(i, offer); }),
    // r362: a screen that may be SKIPPED passes onSkip. CONFIRM with nothing
    // selected arms it ('PRESS AGAIN TO SKIP'); a second press inside
    // GP_SKIP_WINDOW takes nothing.
    onSkip: opts.onSkip ? () => gridPickLeave(-1, () => { closeGridPick(); opts.onSkip(); }) : null, skipArmedAt: 0,
  };
  _gpTookOne = false;
  gameTimerPaused = true;
  if (typeof enterGridScreenHud === 'function') enterGridScreenHud(opts.title || 'TAKE ONE', opts.tone || 'reward');
  gridPickRender(true);
  gridPickTakeButtons();
}

// Re-draw without re-dealing (a reroll swapped the offers under us).
function gridPickRefresh(offers, actions) {
  if (!gridPickState) return;
  // NEW OFFERS DROP THE SELECTION. A reroll swaps what is on the board out from
  // under it, so index 1 is a different entity afterwards and holding the mark
  // there would arm CONFIRM on something the player never read. An actions-only
  // refresh (Survival repainting affordability as credits move) keeps it.
  if (offers && typeof protoTrimOffers === 'function') offers = protoTrimOffers(offers);   // r749: Limitless
  if (offers && typeof hiringFreezeTrim === 'function') offers = hiringFreezeTrim(offers, false);
  if (offers && typeof offerRecentNote === 'function') offerRecentNote(offers);
  if (offers)  { gridPickState.offers = offers; gridPickState.selected = -1;
                 if (typeof hideEntityTooltip === 'function') hideEntityTooltip(true); }
  if (actions) gridPickState.actions = actions;
  // AN ACTIONS-ONLY REFRESH REDRAWS THE ACTION ROW AND NOTHING ELSE (r378).
  // See gridPickRenderActions: going through the full render tore down every
  // option tile, mid-deal-in on the way in and again mid-tally.
  if (!offers) { gridPickRenderActions(false); gridPickPaintSelection(); return; }
  gridPickRender(false);
  gridPickSyncButtons();
}

// Put the board back without ending the pick (Survival's peek), and bring it
// back again. The offers are held in gridPickState, so this is a redraw.
function gridPickSetShown(on) {
  if (!gridPickState) return;
  if (on) { gridPickRender(false); }
  else {
    gridPickRelease();
    if (typeof stopFloat === 'function') stopFloat('gridpick');
    if (typeof render === 'function') { try { render(); } catch (e) {} }
  }
}

// ── PEEK, console mode (r564, owner) ────────────────────────────────────────
// Peek hands the board back, and the offers do not vanish: each shrinks to its
// object alone (no name, no description) and they fan out over the foot of the
// board, so every card on it can be seen and the choice is still in view. Tap any
// of them (or Peek again) to bring the pick back. gridPickRender clears the fan,
// so a reroll or a confirm taken while peeking cannot leave it behind.
let _gpPeek = null;
function gridPeekFanOn() { return !!_gpPeek; }
function gridPeekFanClear() {
  if (!_gpPeek) return;
  _gpPeek.remove(); _gpPeek = null;
  document.body.classList.remove('gp-peeking');
}
function gridPeekFan(on) {
  if (!gridPickState) return;
  if (!on) { if (_gpPeek) gridPickSetShown(true); return; }
  if (_gpPeek) return;
  const arts = [...document.querySelectorAll('#grid .gp-opt')].map(o => {
    const a = o.querySelector('.gp-art .reward-cell, .gp-art .gp-icon');
    return a ? a.cloneNode(true) : null;
  }).filter(Boolean);
  if (typeof hideEntityTooltip === 'function') hideEntityTooltip(true);
  gridPickSetShown(false);
  const slot = document.getElementById('grid-slot'); if (!slot) return;
  const fan = document.createElement('div');
  fan.id = 'gp-peek-fan';
  fan.style.setProperty('--n', arts.length);
  arts.forEach((a, i) => {
    a.removeAttribute('data-float-key');
    const b = document.createElement('button');
    b.className = 'gpf-tile'; b.style.setProperty('--i', i);
    b.appendChild(a);
    b.addEventListener('click', e => { e.stopPropagation(); gridPeekFan(false); });
    fan.appendChild(b);
  });
  slot.appendChild(fan);
  _gpPeek = fan;
  document.body.classList.add('gp-peeking');
  try { sfxShopOpen?.(); } catch (e) {}
}

function closeGridPick() {
  gridPeekFanClear();
  gridPickReturnButtons();
  gridPickRelease();
  gridPickState = null;
  if (typeof stopFloat === 'function') stopFloat('gridpick');
  if (typeof clearFloatSeeds === 'function') clearFloatSeeds('gp-');
  if (typeof hideEntityTooltip === 'function') hideEntityTooltip(true);
  if (typeof exitGridScreenHud === 'function') exitGridScreenHud();
}
