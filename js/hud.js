function sfxBonusHand() {
  // Soft, quick rising ping - ducks under the goal-dance audio
  playTone({ freq: 880, type: 'sine', gain: 0.08, attack: 0.005,
             decay: 0.05, sustain: 0.4, release: 0.18, duration: 0.1 });
  playTone({ freq: 1320, type: 'sine', gain: 0.05, attack: 0.005,
             decay: 0.05, sustain: 0.3, release: 0.18, duration: 0.1, delay: 0.05 });
}

function showBonusHandScoreFlash(cells, scoreAmount) {
  // Floating "+N" text above the centroid of played cells
  if (!cells.length) return;
  const gridEl = document.getElementById('grid');
  let avgX = 0, avgY = 0;
  cells.forEach(([r, c]) => { avgX += cellLeft(c) + CARD_W / 2; avgY += cellTop(r) + CARD_H / 2; });
  avgX /= cells.length; avgY /= cells.length;

  const flash = document.createElement('div');
  flash.textContent = `+${scoreAmount.toLocaleString()}`;
  flash.style.cssText = `
    position: absolute;
    left: ${avgX}px;
    top: ${avgY}px;
    transform: translate(-50%, -50%);
    font-family: var(--f-ui);
    font-size: 32px;
    font-weight: 600;
    color: #f5c042;
    text-shadow: 0 0 8px rgba(0,0,0,0.9), 0 0 16px rgba(245,192,66,0.5);
    -webkit-text-stroke: 1.5px rgba(0,0,0,0.85);
    pointer-events: none;
    z-index: 80;
    opacity: 0;
    transition: opacity 0.2s ease, transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1);
  `;
  gridEl.appendChild(flash);
  void flash.offsetWidth;
  flash.style.opacity = '1';
  flash.style.transform = `translate(-50%, calc(-50% - 40px)) scale(1.1)`;
  setTimeout(() => {
    flash.style.opacity = '0';
    flash.style.transform = `translate(-50%, calc(-50% - 60px)) scale(1)`;
  }, 700);
  setTimeout(() => flash.remove(), 1100);
}

// BETWEEN ROUNDS the panel answers two different questions (r217).
//
// During a round it reads SCORE / GOAL, which is the live race. On a
// grid-takeover screen - the reward grid, a shop, an event - there is no live
// race: `score` has already been banked and zeroed by triggerLevelUp, so the
// panel was reading "Score 0" over "GOAL <the next one>" for the whole of every
// between-rounds screen. Zero is not what the round was worth, and it is the
// number the player most wants while deciding what to take.
//
// So on those screens it reads LAST ROUND over what that round scored, and
// NEXT GOAL over the goal about to be asked for. The progress bar is hidden:
// it would sit at 100% and mean nothing.
//
// `body.grid-screen` is the switch, set by enterGridScreenHud() and cleared by
// exitGridScreenHud() (js/shop-grid-preview.js), which is the same class the
// PIPS/MULT/FOCUS -> LOCATION swap already rides - so all three screens get
// this with no per-screen wiring.
function scorePanelIsBetweenRounds() {
  return document.body.classList.contains('grid-screen') && lastRoundGoal > 0;
}

function updateScoreUI() {
  if (suppressScoreDisplay) return; // hold display during goal hand dance
  const between = scorePanelIsBetweenRounds();
  const totalLabel = document.getElementById('score-total-label');
  const goalLabel  = document.getElementById('score-goal-label');
  const barWrap    = document.getElementById('score-progress-bar-wrap');
  if (totalLabel) totalLabel.textContent = between ? 'Last level' : 'Score';
  // lexTerm, never a literal: this label is the one r293 flipped from a
  // hardcoded QUOTA, and hardcoding GOAL instead is the same bug mirrored.
  const goalWord = (typeof lexTerm === 'function') ? lexTerm('goal') : 'QUOTA';
  if (goalLabel)  goalLabel.textContent  = between ? ('NEXT ' + goalWord) : goalWord;
  if (barWrap)    barWrap.style.visibility = between ? 'hidden' : '';

  // r670: while hands are still dancing the box shows what has been danced (js/score-dance.js).
  const live = (typeof dncScoreShown === 'function') ? dncScoreShown() : score;
  const shownScore = between ? lastRoundScore : live;
  // animateDigitEl rolls the digits; between rounds the number is a finished
  // fact rather than a climbing tally, so it is written straight in.
  // r696: while the rising score owns the box (js/score-rise.js) its wheels are the number.
  const riseOwns = typeof scoreRiseOwns === 'function' && scoreRiseOwns() && !between;
  if (!between && !riseOwns) animateDigitEl(document.getElementById('score-total-num'), shownScore);
  const scoreDisplayEl = document.getElementById('score-total-num');
  if (scoreDisplayEl && scoreDisplayEl.style.visibility !== 'hidden' && !riseOwns) {
    scoreDisplayEl.textContent = scoreTxt(shownScore);
  }
  const _rq = (typeof roundQuota !== 'undefined') ? roundQuota : null;
  const pct = (_rq && typeof roundQuotaFrac === 'function') ? roundQuotaFrac() : Math.min(live / Math.max(1, roundGoal), 1);
  const bar = document.getElementById('score-progress-bar');
  if (bar) bar.style.width = Math.round(pct * 100) + '%';
  // r399: a shaped round names its own progress in the goal box (js/level-types.js).
  const _q = (!between && typeof roundQuota !== 'undefined') ? roundQuota : null;
  if (_q && _q.kind === 'relay') {
    const _n = _q.bars.length, _i = Math.min(_q.idx, _n - 1);
    if (goalLabel) goalLabel.textContent = `${goalWord} ${Math.min(_q.idx + 1, _n)}/${_n}`;
    document.getElementById('goal-display').textContent = _q.idx >= _n ? 'DONE' : `${scoreTxt(_q.prog)}/${scoreTxt(_q.bars[_i])}`;
  } else if (_q && _q.kind === 'lines') {
    if (goalLabel) goalLabel.textContent = 'LINES';
    if (typeof roundQuotaPaintHud === 'function') roundQuotaPaintHud();   // count + per-line meters
  } else {
    document.getElementById('goal-display').textContent = scoreTxt(roundGoal);
  }
  document.getElementById('level-display').textContent = level;
  updateCoinsUI();
  updateRunProgressUI();
}

// Called from dance to update live pips/mult sub-boxes
function updateDanceSubboxes(pips, mult) {
  const pipsEl = document.getElementById('pips-val');
  const multEl = document.getElementById('mult-val');
  const prevPips = parseFloat(pipsEl.dataset.displayVal) || 0;
  const prevMult = parseFloat(multEl.dataset.displayVal) || 0;
  if (pips !== prevPips) { animateDigitEl(pipsEl, Math.round(pips)); popSubbox('pips-box'); }
  if (mult !== prevMult) { animateDigitEl(multEl, parseFloat(mult.toFixed(1))); popSubbox('mult-box'); }
}

// ── Selection readouts (r197, split r214) ──
// TWO readouts, deliberately answering different questions:
//   #sel-display (top bar, beside the coins) is STATIC - the Selection Size limit
//     itself. It is a property of the run, so it only moves when the limit is
//     upgraded, and it is readable at a glance without tracking a live count.
//   #sel-count (in the board's own margin) is the LIVE tally, x/y, where x is what
//     is in hand right now and y is the most this screen will take. On the reward
//     grid that is picked tiles over the pick cap.
// Both are written here so they can never disagree about the cap.
// r893: the one tally (what is picked, the most this screen takes, the least it needs, and
// whether a count means anything here), read by the readout, the squares on the PLAY key
// (js/stock-bulbs.js) and the number on it (playCountSync).
function selTally() {
  const onReward = (typeof rewardOnGrid !== 'undefined' && rewardOnGrid);
  const onShop   = (typeof shopGridActive !== 'undefined' && shopGridActive);
  // The shop counts WEIGHT, not tiles: a row label takes two of your picks
  // (r307), so the x/y has to agree with the cap that refused the third.
  const n   = onShop ? (shopGridMode === 'buy' ? shopgSelWeight() : 0)
            : onReward ? rewardSelected.size : selected.length;
  const cap = (onShop || !onReward) ? limits.selection.current : rewardSelectionCap();
  const min = onShop ? 1
            : onReward ? (typeof rewardMinPicks === 'function' ? rewardMinPicks() : 1)
                       : (typeof handMinSelection === 'function' ? handMinSelection() : 1);
  // Only where a selection means something (r255). This used to be "gridData has
  // rows", which is true of a board of NULLS and of every screen that merely
  // BORROWS the grid - so the readout hung over the map, the crossroads, the
  // payout pick and the interlude, saying 0/3 about nothing. The three screens
  // where a number of picks is a real decision are the shop, the reward grid and
  // a live round; everywhere else it is noise.
  const body = document.body.classList;
  const boardLive = !body.contains('map-active') && !body.contains('pick-active')
    && !body.contains('grid-screen')
    && typeof gridData !== 'undefined' && Array.isArray(gridData)
    && gridData.some(row => row && row.some(c => c));
  return { n, cap, min, onReward, onShop, live: !!(onReward || onShop || boardLive) };
}
function updateSelectionUI() {
  const { n, cap, min, live } = selTally();

  // Top bar: the limit, not the count.
  const el = document.getElementById('sel-display');
  if (el) {
    el.textContent = `${limits.selection.current}`;   // r691: no hand emoji
    el.classList.remove('sel-full');
  }
  const st = document.getElementById('sel-stat');
  if (st) st.classList.remove('sel-active');

  // Board margin: the live tally.
  playCountSync();
  if (typeof handGhostSync === 'function') handGhostSync();   // r897: the outlines in the hand preview
  const cEl = document.getElementById('sel-count');
  const vEl = document.getElementById('sel-count-val');
  if (!cEl || !vEl) return;
  cEl.classList.toggle('on', !!live);
  if (!live) return;
  vEl.textContent = `${n}/${cap}`;
  cEl.classList.toggle('below', n > 0 && n < min);
  cEl.classList.toggle('full',  n >= cap);
  placeSelCountConsole(cEl);
}
// r893 (owner): with Stock display on Numbers the count is ON the PLAY key, under its word
// (PLAY, CONFIRM, BUY), as "2/3"; with Squares the key carries squares instead
// (js/stock-bulbs.js). A span in the key's own markup, so the key's dot words draw it; the
// screens that rewrite the key (CONFIRM, BUY) drop it and an observer puts it back.
function playCountSync() {
  const play = document.getElementById('btn-play'); if (!play) return;
  const t = selTally();
  const want = t.live && !(typeof sbOn === 'function' && sbOn())
    && !document.body.classList.contains('gp-active') && !play.classList.contains('sq-confirm')
    && !play.querySelector('.kb-keep, .mapk-keep');
  let el = document.getElementById('play-count');
  if (!want) { if (el) el.remove(); return; }
  if (!el || el.parentElement !== play) { if (el) el.remove(); el = document.createElement('span'); el.id = 'play-count'; play.appendChild(el); }
  const txt = t.n + '/' + t.cap;
  if (el.textContent !== txt) el.textContent = txt;
  const cls = t.n > 0 && t.n < t.min ? 'below' : t.n >= t.cap ? 'full' : '';
  if (el.className !== cls) el.className = cls;
}
(function () {
  const go = () => { const play = document.getElementById('btn-play'); if (!play) return;
    new MutationObserver(() => { if (!document.getElementById('play-count')) playCountSync(); }).observe(play, { childList: true }); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
// r558: console mode's board box (r540) has no side gutter for the x/y readout,
// so with the stock bulbs off it sits on the hand preview tray's lower edge,
// where the bulbs would be. Placed from live rects in the slot's design px (the
// readout is a child of #grid-slot); every other look clears the inline box.
function placeSelCountConsole(cEl) {
  const stage = document.getElementById('stage');
  const on = typeof trayMachineOn === 'function' && trayMachineOn()
    && stage && stage.classList.contains('landscape')
    && !(typeof sbCfg !== 'undefined' && sbCfg.on);
  if (!on) {
    if (cEl.dataset.mc) { cEl.dataset.mc = ''; ['left', 'top', 'width', 'height', 'right', 'bottom'].forEach(k => cEl.style[k] = ''); }
    return;
  }
  // The strip itself, not #hand-preview-area: in landscape that wrapper is static and has no box (r480).
  const slot = document.getElementById('grid-slot'), hp = document.getElementById('selected-cards');
  if (!slot || !hp || !hp.offsetWidth) return;
  const s = slot.getBoundingClientRect(), h = hp.getBoundingClientRect();
  if (s.width < 10 || h.width < 10) return;
  const z = s.width / slot.offsetWidth;   // zoomed rect -> design px (CLAUDE.md: never mix the two)
  cEl.dataset.mc = '1';
  cEl.style.left   = ((h.left - s.left) / z) + 'px';
  cEl.style.width  = (h.width / z) + 'px';
  cEl.style.top    = ((h.bottom - s.top) / z - 16) + 'px';
  cEl.style.height = '14px';
  cEl.style.right = 'auto'; cEl.style.bottom = 'auto';
}

function updateCoinsUI() {
  document.getElementById('coins-display').textContent = creditsTxt(coins);
  if (typeof updateGridTopline === 'function') updateGridTopline();
  const scc = document.getElementById('sel-count-coins'); if (scc) scc.textContent = creditsTxt(coins);
  const cg = document.getElementById('ci-gold'); if (cg) cg.textContent = coins;
  if (typeof updateSurvivalShopBtn === 'function') updateSurvivalShopBtn();
  if (typeof survivalUpdateRerollBtn === 'function' && document.getElementById('survival-pick-overlay')?.classList.contains('show')) survivalUpdateRerollBtn();
  creditsTipFill();
}

// ── The credits chip's hover (r544) ──
// What the next payout would pay if the round ended now, read from the functions
// the payout pays with (js/interlude.js). Flow pays at level-up instead
// (flowLevelPayLines), so it shows interest and its over-the-goal line.
function creditsTipFill() {
  const tip = document.getElementById('ci-tip');
  if (!tip || !tip.classList.contains('show')) return;
  const flow = typeof survivalActive === 'function' && survivalActive();
  const withheld = !flow && skipNextPayout;
  const interest = (withheld || (!flow && interestFreezeRounds > 0)) ? 0
    : interestPayout(coins, flow ? 1 : payoutInterestMult());
  const bonus = flow ? flowOverGoalPay(Math.max(0, score - roundGoal), roundGoal)
    : withheld ? 0 : earlyFinishCredits(roundSeconds);
  document.getElementById('ci-interest').textContent = '+' + interest;
  document.getElementById('ci-bonus-name').textContent = flow ? 'Over the quota' : payoutEfficiencyName();
  document.getElementById('ci-bonus').textContent = '+' + bonus;
}
(function creditsTipBind() {
  const chip = document.getElementById('coin-info'), tip = document.getElementById('ci-tip');
  if (!chip || !tip) return;
  let tick = null;
  const show = on => {
    tip.classList.toggle('show', on);
    clearInterval(tick); tick = null;
    if (on) { creditsTipFill(); tick = setInterval(creditsTipFill, 250); }   // the clock moves the bonus
  };
  chip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(true); });
  chip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(false); });
  // Touch: a tap toggles it, a tap anywhere else closes it.
  chip.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') show(!tip.classList.contains('show')); });
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' && tip.classList.contains('show') && !chip.contains(e.target)) show(false);
  }, true);
})();

// Run-progress block (ACT n + node pips, or the boss sigil).
//
// There are TWO of these in the DOM and they carry the same content: #run-progress
// (the landscape box at the top-right) and #run-progress-pt (the portrait top-bar
// copy, which as of r160 replaces the old "Progress / ACT 1 · 0/5" text). Both
// carry `.rp-block`, so this fills whichever one the layout is showing and neither
// orientation needs its own update path.
//
// The BOSS SIGIL is set here rather than at the boss's own call sites, so it can
// never drift out of sync with the block it lives in: render() → updateScoreUI()
// → here repaints it, which matters because a boss round is exactly when the HUD
// is being rewritten constantly.
function updateRunProgressUI() {
  const bossOn = (typeof bossActive !== 'undefined') && bossActive;
  const actMode = (typeof isActMode === 'function') && isActMode();
  // r544: outside the quarter modes (Flow) the block reads LEVEL n; it lived in
  // the credits bar, which is gone. Poker Squares counts rounds instead.
  const lvlOn = !actMode && !bossOn && !(typeof squaresActive === 'function' && squaresActive());
  // r777 (owner): the quarter and the level are always on show. Flow's quarter is the review it is
  // working toward (one a quarter); Poker Squares has no quarters and shows the level alone.
  const flowQ = (typeof flowActive === 'function') && flowActive();
  const quarter = actMode ? actNumber
    : flowQ ? ((typeof survivalBossesBeaten === 'number' ? survivalBossesBeaten : 0) + 1) : 0;
  document.querySelectorAll('.rp-block').forEach(rp => {
    rp.classList.toggle('boss-sigil', bossOn);
    rp.classList.toggle('rp-lvl', lvlOn);
    rp.classList.toggle('rp-flowq', flowQ && !bossOn);
    rp.classList.toggle('rp-noq', !quarter);
    const lv = rp.querySelector('.rp-lv'); if (lv) lv.textContent = level;
    const ln = rp.querySelector('.rp-lnum'); if (ln) ln.innerHTML = 'LV<b>' + level + '</b>';
    const act = rp.querySelector('.rp-act');
    if (act) act.textContent = quarter ? ('Q' + quarter) : bossOn ? 'BOSS' : '';
    // r897 (owner): the quarter's department, in its colour (the Schedule only).
    const dp = (typeof mapDept === 'function') ? mapDept() : null;
    let de = rp.querySelector('.rp-dept');
    if (dp && !bossOn) {
      if (!de) { de = document.createElement('div'); de.className = 'rp-dept'; rp.appendChild(de); }
      if (de.textContent !== dp.name.toUpperCase()) de.textContent = dp.name.toUpperCase();
      de.style.color = dp.color || '';
      rp.title = 'Q' + quarter + ' · ' + dp.name;
    } else if (de) de.remove();
    rp.querySelectorAll('.rp-qpips span').forEach((s, i) => {
      s.classList.toggle('on', i < quarter - 1 || quarter > 4);
      s.classList.toggle('cur', i === quarter - 1);
    });
    rp.querySelectorAll('.rp-nodes span:not(.boss)').forEach((s, i) => {
      s.classList.toggle('on', i < nodeInAct);
      s.classList.toggle('cur', i === nodeInAct);
    });
  });
  // Portrait: the block takes the top-left slot whenever it has something to say
  // - an act-mode run, or ANY mode's boss round. Otherwise that slot stays the
  // legacy game timer.
  if (typeof bindBossPeek === 'function') bindBossPeek();
  const live = actMode || bossOn || flowQ;
  document.getElementById('run-progress-pt')?.classList.toggle('rp-live', live);
  document.getElementById('game-timer-stat')?.classList.toggle('rp-yielded', live);
}

let _knackCountShown = 0;
function updateKnackList() {
  if (typeof detailSync === 'function') detailSync();   // r749: Attention to Detail rebuilds BAL when gained or lost
  applyFreeRangeLimitOnce();   // r779: Jeitinho sets the swap limit to 2 the first time it's owned
  applyHeadCountOnce();   // r831: Head Count restores every Sleight's charges when taken
  applyTempoLimitOnce();   // Tempo sets the swap/discard limits to 2 the first time it's owned
  applyShortSuitOnce();    // Short Suit turns on Flush of 3 / Flush of 4 where they aren't already active
  if (typeof recomputeFocusDecayInterval === 'function') recomputeFocusDecayInterval();   // r708: Meditation (a Knack) works from the moment it is held
  const el = document.getElementById('knack-list');
  if (!el) return;
  // A newly GAINED Knack should land somewhere the player can see. In portrait
  // the Knacks row shares its box with the hand preview, so flip back to Knacks
  // when the count grows. Hooking the count here rather than the nine separate
  // acquiredKnacks.push sites means a future grant path gets this for free.
  // Update the tally BEFORE flipping the view: setPortraitPanelView re-runs this
  // function to re-measure the marquee, so a stale tally here recurses forever.
  if (typeof rkPrune === 'function') rkPrune();   // r698: an Editor choice leaves with its entity
  const _knackGrew = acquiredKnacks.length > _knackCountShown;
  _knackCountShown = acquiredKnacks.length;
  if (_knackGrew && typeof portraitShowKnacks === 'function') portraitShowKnacks();
  // r254: losing Advance Notice VOIDS the reveal, so the next quarter re-draws
  // its boss. Hooked here for the same reason the flip above is: this is the
  // one function every removal path already calls (sellKnack, the grid shop's
  // sell board, the Limit Break sacrifice, the event that takes a knack), and
  // four call sites would have been four chances to miss one. It also covers
  // selling it and buying it back, which should name a different boss.
  if (typeof forgetNextActBoss === 'function'
      && typeof hasKnack === 'function' && !hasKnack('advance_notice')) forgetNextActBoss();
  if (acquiredKnacks.length === 0) {
    el.innerHTML = '';   // empty → faint KNACKS watermark shows through (r95)
    return;
  }
  // Chips live in a marquee track so the row can slowly auto-scroll when it
  // overflows (no arrows / no scrollbar - r113).
  el.innerHTML = `<div class="chip-marquee">${acquiredKnacks.map((t, i) =>
    // r391: the chip draws the SAME diamond the pick screens draw (entity-tile.js),
    // so a Knack looks like one object whether offered or owned.
    `<div class="knack-chip kc-obj rar-${t.rarity || 'common'}${t.id === 'challenge_dial' ? (challengeDial < 0 ? ' kc-dial-down' : ' kc-dial-up') : ''}" data-knack-id="${t.id}" tabindex="0" role="button" aria-label="${t.name}"><div class="rwd-diamond"><span class="rwd-diamond-emoji">${emGlyph(t.emoji)}</span></div></div>`
  ).join('')}</div>`;
  const track = el.firstElementChild;
  // Landscape scrolls the row by hand (no scrollbar - css) since r237; the
  // marquee's duplicated chips would read as owning everything twice there.
  // Portrait keeps the marquee.
  const _stg = document.getElementById('stage');
  if (!(_stg && _stg.classList.contains('landscape'))) applyChipMarquee(el, track);
  // Wire interactions on every chip (originals + marquee clones)
  el.querySelectorAll('.knack-chip').forEach(chip => {
    const id = chip.dataset.knackId;
    chip.addEventListener('mouseenter', () => { cancelKnackHoverHide(); showKnackTooltip(chip, id); });
    chip.addEventListener('mouseleave', () => scheduleKnackHoverHide());
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      // r556: a second click on the same chip within the double-tap window turns a
      // knack that has something to turn (knackDoubleTap). The tooltip toggle
      // below still runs, so the bubble shows the new state at once.
      const now = performance.now();
      if (_knackTapId === id && now - _knackTapAt < 350) { _knackTapAt = 0; knackDoubleTap(id, chip); }
      else { _knackTapId = id; _knackTapAt = now; }
      const tt = document.getElementById('knack-tooltip');
      if (tt && tt.dataset.knackId === id && tt.classList.contains('show') && _knackTapAt) hideKnackTooltip();
      else showKnackTooltip(chip, id);
    });
  });
}
// Double-tap on a tray chip. Today only the Challenge Dial listens.
let _knackTapId = null, _knackTapAt = 0;
function knackDoubleTap(id, chip) {
  if (id !== 'challenge_dial' || typeof crDialFlip !== 'function') return;
  crDialFlip();
  updateKnackList();
  const fresh = document.querySelector(`.knack-chip[data-knack-id="${id}"]`);
  if (fresh) showKnackTooltip(fresh, id);
}

// Slow horizontal auto-scroll for an overflowing chip row (knacks / tricks).
// `list` clips; `track` holds the chips. If the track is wider than the list we
// duplicate its contents and animate translateX 0 → -50% for a seamless loop.
// Duration scales with width (~26px/s) so it always crawls. No scroll UI.
// Synchronous (forces one reflow) so the caller can wire listeners to the
// cloned chips right after this returns.
function applyChipMarquee(list, track) {
  if (!list || !track) return;
  track.classList.remove('scrolling');
  track.style.removeProperty('--marquee-dur');
  const listW = list.clientWidth;
  if (listW <= 0) return;                       // not laid out yet - leave static
  const oneSet = track.scrollWidth;
  if (oneSet <= listW + 2) return;              // fits - no scroll needed
  track.innerHTML += track.innerHTML;           // duplicate for a seamless loop
  const dur = Math.max(12, Math.round(oneSet / 26));
  track.style.setProperty('--marquee-dur', dur + 's');
  track.classList.add('scrolling');
}

// Back-compat alias - older call sites updateTrickList() still re-render the rack
function updateTrickList() { updateKnackList(); }

// Grace-delay hide so the pointer can travel from the chip to the tooltip's Sell button.
let _knackHoverTimer = null;
function cancelKnackHoverHide() { if (_knackHoverTimer) { clearTimeout(_knackHoverTimer); _knackHoverTimer = null; } }
function scheduleKnackHoverHide() { cancelKnackHoverHide(); _knackHoverTimer = setTimeout(hideKnackTooltip, 160); }

// A knack's description as the player should read it RIGHT NOW (r254).
//
// The mirror of trickLiveDesc, and it exists for the same reason: the pool's
// `desc` is what a knack does, and some knacks also have something to SAY. It
// is used by the HUD tooltip and by RECORDS Owned, both of which only ever
// draw a knack you hold - so "only after it is purchased" falls out of where
// this is called rather than needing a test. The shop tile reads the pool's
// plain desc and therefore never spoils the reveal.
function knackLiveDesc(k) {
  if (!k) return '';
  const base = k.desc || '';
  // r556: the dial's current direction.
  if (k.id === 'challenge_dial') {
    if (typeof challengeDial === 'undefined' || (typeof hasKnack === 'function' && !hasKnack('challenge_dial'))) return base;
    const pct = (typeof BAL !== 'undefined' && BAL.challenge_dial && BAL.challenge_dial.pct) || 25;
    return base + `<div class="kn-reveal"><span class="kn-reveal-q">NOW</span><b>${challengeDial < 0 ? `${pct}% fewer challenges` : `${pct}% more challenges`}</b><span>Double-tap the chip to turn it.</span></div>`;
  }
  // r914 Stretch Goal: what the next time costs, or that it cannot go off.
  if (k.id === 'growth_spurt') {
    if (typeof stretchGoalCost !== 'function' || (typeof hasKnack === 'function' && !hasKnack('growth_spurt'))) return base;
    const cost = stretchGoalCost();
    return base + `<div class="kn-reveal"><span class="kn-reveal-q">NEXT</span><b>Focus Limit −${cost}</b>${!stretchGoalCanPay() ? '<span>The Focus Limit cannot decrease that far.</span>' : stretchGoalUsed() ? '<span>Used this level.</span>' : ''}</div>`;
  }
  if (k.id !== 'advance_notice') return base;
  // Belt and braces: the dev panel can put a chip on screen for a knack the
  // run does not own, and an unowned Advance Notice must not reveal anything.
  if (typeof hasKnack === 'function' && !hasKnack('advance_notice')) return base;
  const p = (typeof peekNextActBoss === 'function') ? peekNextActBoss() : null;
  if (!p) {
    const last = (typeof isActMode === 'function' && isActMode() && typeof actNumber === 'number' && actNumber >= QUARTERS_PER_RUN && !(typeof endlessRun !== 'undefined' && endlessRun));
    return base + `<div class="kn-reveal kn-reveal-none">${last
      ? 'This is the last quarter. There is no next boss to name.'
      : 'This mode has no next quarter to look into.'}</div>`;
  }
  const q = (typeof actNumber === 'number') ? actNumber + 1 : 2;
  return base
    + `<div class="kn-reveal"><span class="kn-reveal-q">Q${q} BOSS</span>`
    + `<b>${p.name || ''}</b>`
    + (p.brief ? `<span>${p.brief}</span>` : '')
    + `</div>`;
}

function showKnackTooltip(chip, id) {
  const knack = KNACK_POOL.find(t => t.id === id);
  if (!knack) return;
  let tt = document.getElementById('knack-tooltip');
  if (!tt) return;
  const _sv = (typeof knackSellValue === 'function') ? knackSellValue() : 0;
  // The live part is built separately and appended: colorizeKeywords rewrites
  // prose and would chew through the reveal's own markup.
  const _live = knackLiveDesc(knack);
  const _reveal = _live.slice((knack.desc || '').length);
  tt.innerHTML = `
    <button class="tt-close" aria-label="Close">✕</button>${kwMoreHTML(knack.desc, '', knack.id)}
    <div class="knack-tooltip-name">${knack.emoji} ${knack.name}</div>${nameSayHTML(knack.name)}
    <div class="knack-tooltip-desc">${colorizeKeywords(knack.desc)}${_reveal}</div>
    ${kwDefsHTML(knack.desc)}${upDefsShell(knack.id)}
    <div class="knack-tooltip-actions"><button class="knack-tooltip-sell" id="knack-tooltip-sell-btn">Sell ${creditsTxt(_sv)}</button></div>
  `;
  // r288 - the + is the only way to the definitions, on every tooltip.
  tt.classList.remove('kw-open', 'up-open');
  tt.dataset.knackId = id;
  // Keep the bubble open while the pointer is over it (so Sell is clickable); wire once via props.
  tt.onmouseenter = cancelKnackHoverHide;
  tt.onmouseleave = scheduleKnackHoverHide;
  // Same confirm the Trick tray uses, through the same helper, so the two
  // cannot drift into asking differently (r278).
  tt.querySelector('#knack-tooltip-sell-btn')?.addEventListener('click', e => {
    e.stopPropagation();
    tipConfirmAction(tt.querySelector('.knack-tooltip-actions'), {
      question: `Sell for ${creditsTxt(_sv)}?`, confirmLabel: 'Sell',
      onYes: () => sellKnack(knack), onCancel: () => showKnackTooltip(chip, id),
    });
  });
  tt.querySelector('.tt-close')?.addEventListener('click', e => { e.stopPropagation(); hideKnackTooltip(); });
  wireKwMore(tt, tt, () => placeTipSmart(chip, tt, { gap: 8 }));
  // Opens into whichever side of the chip has the most room (was hardcoded to
  // above). One frame's wait so the bubble has been laid out and can be measured.
  tt.classList.add('show');
  requestAnimationFrame(() => placeTipSmart(chip, tt, { gap: 8 }));
}
function hideKnackTooltip() {
  const tt = document.getElementById('knack-tooltip');
  if (tt) { tt.classList.remove('show'); tt.dataset.knackId = ''; }
}
// Tap anywhere else dismisses tooltip
document.addEventListener('click', (e) => {
  if (!e.target.closest('.knack-chip') && !e.target.closest('#knack-tooltip')) hideKnackTooltip();
}, true);

// ══════════════════════════════════════════════
// HAND-TYPE LABEL (r198) - #hand-name, beside the hand preview
// ══════════════════════════════════════════════
// What you are about to play, named. The preview CARDS are deliberately inert
// until a hand is submitted (r99 - the preview is the scoring stage, not a live
// readout), but the NAME is the one thing you want before you commit, and with
// layered hands it is now the only place the second hand is visible at all.
//
// Two lines per layer, family over size ("RUN / 3"), because the desktop panel
// gives this a 6%-wide column. Portrait flattens the same markup onto one line
// with CSS - one renderer, no per-orientation branch.
let _handNameKey = null;   // last markup written, so render() does not thrash the DOM

// r234: the label is HELD for the length of a scoring dance.
//
// updateHandNameLabel runs from render(), and the dance calls render() several
// times (removeAndFall repaints, the board refills) with the selection already
// cleared - so the one moment the player most wants to know what they played,
// the label went blank. Holding it is the whole fix and it costs no space: the
// name is already sitting in the 44px column beside the preview, so it stays
// legible right through the tally, including the second component of a layered
// hand ("RUN 3 + FLUSH 3") which is the part that was surprising people.
//
// A hold is released by whichever path ends the dance - the normal tail and
// dncFinishAbort - never left to time out.
let _handNameHeld = false;
function holdHandNameLabel(on) { _handNameHeld = !!on; }

function handLabelHTML(runs) {
  return runs.map(({ n, k }) => {
    const l = HAND_LABEL[n];
    // A numeric size reads "OF N" (owner spec, r333): SET / OF 3, RUN / OF 4.
    // Word sizes (TWO / PAIR, FULL / HOUSE, HIGH / CARD) print as they are -
    // the break is always between whole words, never inside one. A repeated set
    // reads "2 SETS / OF 3" (r611, owner); any other repeat keeps its x2.
    const num = l && /^\d/.test(l.size);
    if (l && num && l.fam === 'SET' && k > 1) return `<span class="hn-l"><b>${k} SETS</b><i>OF ${l.size}</i></span>`;
    const x = k > 1 ? `<u>x${k}</u>` : '';
    const sz = l ? (num ? 'OF ' + l.size : l.size) : '';
    return l ? `<span class="hn-l"><b>${l.fam}</b>${sz || x ? `<i>${sz}${x}</i>` : ''}</span>`
             : `<span class="hn-l"><b>${n}</b>${x}</span>`;
  }).join('<span class="hn-plus">+</span>');
}

function updateHandNameLabel(result, force) {
  // A dance owns this label until it ends: only a dance stamping its own hand on at its
  // start (`force`) gets through. r695 (owner): the label names the hand being SCORED.
  // r401 let a live selection through, because then the next play cut the dance and the
  // label kept the previous hand's name; since the scoring queue (r661) every queued hand
  // stamps its own name when its turn comes, so a selection no longer needs to.
  if (_handNameHeld && !force) return;
  const el = document.getElementById('hand-name');
  if (!el) return;
  // handLayersFor is what calcScore pays for, so the label can never name a hand
  // the score did not count (or miss one it did).
  // r200: below the minimum selection the label states the requirement instead of
  // naming a hand. The player is looking right here to find out what they have,
  // so it is where "you cannot play this yet, and why" belongs.
  // r652: too many kickers prints the count where a hand name would go.
  if (result && result.over) {
    const html = `<span class="hn-l hn-need"><b>KICKERS</b><i>${result.over.n} / ${result.over.max === Infinity ? '∞' : result.over.max}</i></span>`;
    if (html !== _handNameKey || el.innerHTML !== html) { _handNameKey = html; el.innerHTML = html; }
    el.classList.remove('hn-layered');
    return;
  }
  if (result && result.short) {
    const html = `<span class="hn-l hn-need"><b>NEED</b><i>${result.short}</i></span>`;
    if (html !== _handNameKey || el.innerHTML !== html) { _handNameKey = html; el.innerHTML = html; }
    el.classList.remove('hn-layered');
    return;
  }
  let names = (result && result.hand)
    ? (result._qLayers || ((typeof handLayersFor === 'function') ? handLayersFor(result.hand, result.handCells) : [result.hand]))   // r661: a queued hand's layers were read when it was played
    : [];
  // Repeats are real (two Sets of 3), but printing SET 3 + SET 3 in a 44px column
  // is not - so a repeat collapses to a count: 2 SETS OF 3, RUN OF 3 x2.
  const runs = [];
  names.forEach(n => { const last = runs[runs.length - 1]; if (last && last.n === n) last.k++; else runs.push({ n, k: 1 }); });
  names = runs;
  let html = names.length ? handLabelHTML(names) : '';
  // r897: Free Association lets the taps come apart; say so where the hand name would go.
  const _loose = !html && !force && typeof freeAssocLoose === 'function' && typeof selected !== 'undefined' && freeAssocLoose(selected);
  if (_loose) html = `<span class="hn-l hn-need"><b>NOT</b><i>JOINED</i></span>`;
  // r897 (Letters): the word leads the label; before it is a word, the letters tapped so far.
  let _word = '';
  if (!_loose && typeof lettersOn === 'function' && lettersOn()) {
    _word = html ? lettersWordOf(result) : '';
    if (_word) html = `<span class="hn-l hn-word"><b>${_word}</b></span><span class="hn-plus">·</span>` + html;
    else if (!html && !force && typeof selected !== 'undefined' && selected.length) {
      const _s = lettersSoFar(selected);
      if (_s) html = `<span class="hn-l hn-need hn-spell"><b>${_s}</b>${lettersWordsReady() ? '' : '<i>LOADING</i>'}</span>`;
    }
  }
  // r254: the best hand DROPS some of the selection (r201's load-bearing rule).
  // Those cards are red on the board; here is the bill - N cards, minus their
  // pips - stated in the one place the player is already reading before commit.
  const _pen = (result && result.penaltyCells && result.penaltyCells.length) || 0;
  if (html && _pen > 0) {
    html += `<span class="hn-plus">−</span>`
          + `<span class="hn-l hn-drop"><b>DROP</b><i>${_pen} · −${result.penaltyPips || 0}</i></span>`;
  }
  // r326: the TAGALONGS, which only the knack permits. They are separate from
  // DROP on purpose - a dropped card is the hand refusing a passenger, a tagalong
  // is the hand carrying one because you paid to be allowed to. Both are red and
  // both are a bill; only this one also quotes the clock.
  //
  // Stating it here is the whole answer to "it kept saying RUN 3 x2 when the hand
  // wasn't even a run": the label was naming the components and saying nothing
  // about the two or three cards riding along beside them. Measured at Selection
  // Size 7 with Tagalong owned, 73% of hands were carrying at least one.
  // r385: renamed KICK. Red and priced while billed; a plain "+ KICK n" once
  // Tagalong makes them free, so the card is still named as riding along.
  const _tag = (result && result.tagalongCells && result.tagalongCells.length) || 0;
  if (html && _tag > 0) {
    const _ts = result.tagalongSeconds || 0, _tp = result.tagalongPips || 0;
    const _bill = (_tp > 0 ? ` · −${_tp}` : '') + (_ts > 0 ? ` · −${_ts}s` : '');
    html += _bill
      ? `<span class="hn-plus">−</span><span class="hn-l hn-drop"><b>KICK</b><i>${_tag}${_bill}</i></span>`
      : `<span class="hn-plus">+</span><span class="hn-l"><b>KICK</b><i>${_tag}</i></span>`;
  }
  // Also compare the live DOM: other screens (Dominoes) write this element
  // directly, and a cache hit would then leave their text standing.
  if (html === _handNameKey && el.innerHTML === html) return;
  _handNameKey = html;
  el.innerHTML = html;
  el.classList.toggle('hn-layered', names.length > 1 || !!_word);   // two or more components: step the type down
}

// ══════════════════════════════════════════════
// CARD INTERACTION - tap or swipe to select, double-tap to swap
// ══════════════════════════════════════════════

let swapPending = null;   // [r,c] of first card in pending swap
let lastTapCell = null;
let lastTapTime = 0;

/* r419: PIPS / MULT / FOCUS each sit in their own tray and the number is big, so a
   long figure (12,345 pips) would run past the tray in portrait. Whenever one of the
   three is rewritten, drop its size just enough that it fits. Reset to the
   stylesheet size first so it can also grow back. */
(function chipValFit() {
  const fit = (el, box, gutter) => {
    box = box || el.parentElement; if (!box) return;
    el.style.fontSize = '';
    const cs = getComputedStyle(box);
    const room = box.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - (gutter || 6);
    if (room <= 0) return;
    const w = Math.max(el.scrollWidth, el.offsetWidth);   // offsetWidth: #goal-display is an inline span
    if (w > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room / w).toFixed(1) + 'px';
  };
  // r544: SCORE and GOAL grew with their boxes, so a long figure is fitted to the
  // box too, clear of the tray's inner ring (18px).
  [['pips-val'], ['mult-val'], ['focus-val'], ['score-total-num', 'score-center', 18], ['goal-display', 'score-left', 18]].forEach(([id, boxId, gutter]) => {
    const el = document.getElementById(id); if (!el) return;
    const box = boxId ? document.getElementById(boxId) : null;
    new MutationObserver(() => fit(el, box, gutter)).observe(el, { childList: true, characterData: true, subtree: true });
    window.addEventListener('resize', () => fit(el, box, gutter));
  });
})();
