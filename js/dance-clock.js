// ══════════════════════════════════════════════
// DANCE CLOCK (r197) - the scoring dance's own pausable, accelerating clock
// ══════════════════════════════════════════════
// The dance was a chain of bare setTimeouts, and a setTimeout can neither be
// paused nor re-timed once it is armed. Two wanted behaviours both come down to
// that one fact, so they share one file:
//
// 1. PAUSE. Opening the pause menu - or RECORDS, which pauses too - stopped the
//    round clock and hid the board while the dance carried on running behind the
//    overlay, and finished there. The player came back to a score that had moved
//    with nothing left on screen to explain it.
// 2. ACCELERATION. Every tick the dance pays out (a card's pips, a Trick's pips
//    or mult, a Sleight firing) speeds the REST of the dance up by
//    DNC_ACCEL_STEP, compounding. A two-card Pair plays at its normal pace; a
//    five-card hand through a full tray winds itself into a blur.
//
// THE PAUSE PREDICATE IS `isPaused`, DELIBERATELY NOT `gameTimerPaused`. The
// goal-hand dance sets gameTimerPaused ITSELF to freeze the round clock while it
// plays (js/score-dance.js) - keying off that would deadlock the very dance that
// set it.

function dancePaused() { return typeof isPaused !== 'undefined' && !!isPaused; }

// ── The pausable wait ───────────────────────────────────────────────────────
// Polls a real-time accumulator and only spends it while unpaused, so a wait
// can never resolve early: `left` is decremented by MEASURED elapsed time, never
// by the sleep it asked for. When the remainder is under DNC_TICK the last sleep
// is exactly the remainder, so an unpaused wait keeps setTimeout's precision.
const DNC_TICK = 60;   // ms between checks while a wait is running or held
let _dncWaits = new Set();

function dncWait(ms, signal) {
  return new Promise((res, rej) => {
    if (signal?.aborted) return rej(new DOMException('aborted'));
    let left = Math.max(0, ms), last = performance.now(), id = 0;
    const rec = { stop: () => { clearTimeout(id); _dncWaits.delete(rec); } };
    const onAbort = () => { rec.stop(); rej(new DOMException('aborted')); };
    const step = () => {
      const now = performance.now();
      if (!dancePaused()) left -= (now - last);
      last = now;
      if (left <= 0) {
        rec.stop();
        signal?.removeEventListener('abort', onAbort);
        res();
        return;
      }
      id = setTimeout(step, dancePaused() ? DNC_TICK : Math.max(8, Math.min(left, DNC_TICK)));
    };
    _dncWaits.add(rec);
    signal?.addEventListener('abort', onAbort, { once: true });
    id = setTimeout(step, Math.max(8, Math.min(left, DNC_TICK)));
  });
}

// A pausable setTimeout for the dance's fire-and-forget work (removing a spent
// particle, clearing a pop class). Returns a handle with .cancel().
function dncTimeout(fn, ms) {
  let live = true;
  dncWait(ms).then(() => { if (live) fn(); }).catch(() => {});
  return { cancel: () => { live = false; } };
}

// ── Animation registry ──────────────────────────────────────────────────────
// Every WAAPI animation the dance starts is registered here so a pause can hold
// it at the frame it is on. A plain `el.animate()` would keep flying behind the
// pause overlay and land on a board the player cannot see.
let _dncAnims = [];

function dncAnimate(el, frames, opts) {
  if (!el) return null;
  const a = el.animate(frames, opts);
  _dncAnims.push(a);
  if (dancePaused()) { try { a.pause(); } catch (e) {} }
  // Drop finished animations rather than growing the list for a whole run.
  a.finished?.then(() => { const i = _dncAnims.indexOf(a); if (i >= 0) _dncAnims.splice(i, 1); }).catch(() => {});
  return a;
}

function dncClearAnims() { _dncAnims = []; }

// Called from pauseGame / resumeGame (js/game-control.js). The CSS class is what
// holds the class-driven keyframes - jitter, pop, pulse, flash - which are not
// WAAPI animations and so are not in the registry.
// r826: the dance's own clock, in ms, stopped while the game is paused. The landing
// queue (js/score-dance.js) times chips against it.
let _dncPausedMs = 0, _dncPauseAt = 0;
function dncClock() { const n = performance.now(); return n - _dncPausedMs - (_dncPauseAt ? n - _dncPauseAt : 0); }
function dncSetPaused(on) {
  if (on) { if (!_dncPauseAt) _dncPauseAt = performance.now(); }
  else if (_dncPauseAt) { _dncPausedMs += performance.now() - _dncPauseAt; _dncPauseAt = 0; }
  document.body.classList.toggle('dance-paused', !!on);
  _dncAnims.forEach(a => { try { on ? a.pause() : a.play(); } catch (e) {} });
}

// ── Acceleration ────────────────────────────────────────────────────────────
// Compounding: every payout tick speeds the REST of the dance up by `accelStep`%,
// to at most `accelMax` times this dance's base pace.
// r772 (owner: "late game it gets sped up too much"): the step is 1% (was 2%) and
// the ceiling 2x (was 8x), and Focus lifts the tally to at most `focusMax` 1.5x
// (was 2x). Together the wind-up tops out at 3x where it reached 16x. The scoring
// queue and the preview's SPEED UP are the player's own doing and are untouched.
//
// TALLY_CFG also holds how a card's score chips leave it (js/score-dance.js):
//   hold   ms a chip sits at its source before it flies. r822 (owner: "twice as long"):
//          1200. The first TALLY_HOLD_CARVED (600) ms are carved out of the flight;
//          anything past that makes the chip's whole trip that much longer
//          (dncChipBase), so the travel itself is never shorter than it was.
//   curve  % of the flight's length the path bulges sideways at its midpoint
//          (0 = dead straight). Always the same side, so chips never weave.
// r826 (owner: "the beats can continue while the chip sits"):
//   beat   ms from one card or Trick firing to the next one firing. The tally no
//          longer waits for a chip to land before the next thing goes off, so with
//          beat under hold the next one fires while the last chip still sits.
//   fire   ms a fired card or Trick stays up before it drops back (never past the
//          next beat); firePop its size (% of the built jump), fireLight the
//          brightness flash (%), fireGlow the halo in the chip's colour (%, 0 = none).
//   gap    ms between one chip and the next in the same beat
//   order  'ltr' the card first, then Tricks left to right across the tray;
//          'rtl' right to left; 'emit' the order the score is worked out in
// r830 (owner: "wait until all the chips have landed before resolving"):
//   settle ms the PIPS / MULT / FOCUS numbers rest after the LAST chip is gone from the
//          screen, before they fuse. The tally also waits for every chip in the air.
// Dev -> HUD & Display -> Score tally pacing. Store lethe.tallyPace.v1, overrides only.
const TALLY_DEFAULT = { accelStep: 1, accelMax: 2, focusMax: 1.5, hold: 1200, gap: 140, order: 'ltr', curve: 6, beat: 600, fire: 450, firePop: 100, fireLight: 100, fireGlow: 0, settle: 250 };
const TALLY_HOLD_CARVED = 600;
const TALLY_CFG = Object.assign({}, TALLY_DEFAULT);
(function () { try {
  const o = JSON.parse(localStorage.getItem('lethe.tallyPace.v1') || 'null'); if (!o) return;
  Object.keys(TALLY_DEFAULT).forEach(k => { if (typeof o[k] === typeof TALLY_DEFAULT[k]) TALLY_CFG[k] = o[k]; });
} catch (e) {} })();
function tallyCfgSet(k, v) {
  if (!(k in TALLY_DEFAULT)) return;
  TALLY_CFG[k] = (typeof TALLY_DEFAULT[k] === 'number') ? +v : String(v);
  try {
    const o = {}; Object.keys(TALLY_DEFAULT).forEach(x => { if (TALLY_CFG[x] !== TALLY_DEFAULT[x]) o[x] = TALLY_CFG[x]; });
    if (Object.keys(o).length) localStorage.setItem('lethe.tallyPace.v1', JSON.stringify(o)); else localStorage.removeItem('lethe.tallyPace.v1');
  } catch (e) {}
}
function tallyCfgReset() { Object.assign(TALLY_CFG, TALLY_DEFAULT); try { localStorage.removeItem('lethe.tallyPace.v1'); } catch (e) {} }
let dncAccel = 1;

// r491: Focus speeds the tally up too, read ONCE per hand (caFocusPace, js/card-anims.js:
// x`tally2` at Focus x2, linear from x1) so a hand never changes speed mid-tally.
let dncFocusPace = 1;
function dncResetAccel() { dncAccel = 1; dncFocusPace = Math.min(TALLY_CFG.focusMax, typeof caFocusPace === 'function' ? caFocusPace('tally2') : 1); }
function dncBumpAccel(n = 1) {
  if (!(n > 0)) return;
  dncAccel = Math.min(TALLY_CFG.accelMax, dncAccel * Math.pow(1 + TALLY_CFG.accelStep / 100, n));
}
// The live pace: this dance's base speed times everything it has paid out so far.
// Every duration in the dance divides by THIS, never by dncSpeed directly.
// r661: hands waiting in the scoring queue double the pace each (dncQueuePace, js/score-dance.js).
// r691 (owner): Focus and the queue do NOT stack: whichever lifts the pace more is the lift.
// The preview's SPEED UP (dncUserBoost, js/score-dance.js) doubles it on top.
function dncBoost() { return Math.max(dncFocusPace || 1, typeof dncQueuePace === 'function' ? dncQueuePace() : 1); }
function dncPace() { return (typeof dncSpeed === 'number' ? dncSpeed : 1) * dncAccel * dncBoost() * (typeof dncUserBoost === 'function' ? dncUserBoost() : 1); }
// The pace without Focus: for lengths that already carry Focus (the card fly, cardFlyMs).
function dncPaceNoFocus() { return dncPace() / (dncFocusPace || 1); }
// r862 (owner): the cards' fly to the preview ignores Settings -> Scoring speed (dncSpeed);
// the queue, the per-payout wind-up and SPEED UP still lift it.
function dncFlyPace() { return dncPaceNoFocus() / ((typeof dncSpeed === 'number' && dncSpeed > 0) ? dncSpeed : 1); }
