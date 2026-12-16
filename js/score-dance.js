// ── 80s-electronic explosion SFX (synthesized, no asset) - fires as the board blasts apart. ──
function sfxWinExplode(){
  try{
    const actx = getAudioCtx(); if(!actx) return;
    const t = actx.currentTime;
    // Volume/mute: this one builds its own graph rather than going through
    // playTone, so it has to fold in sfxVolume() itself or the mute toggle and
    // the Sound-effects slider would not touch it (they did not, before r179).
    // 0.55, not 0.8: this stacks two detuned saws, a sub and a noise burst into one
    // gain, and measured across the whole catalog it was the only sound that
    // clipped - peak 1.18 against a median of 0.13. At 0.55 it peaks near 0.81 and
    // is still comfortably the loudest thing in the game, which is the intent.
    const master = actx.createGain(); master.gain.value = 0.55 * sfxVolume();
    if (master.gain.value <= 0) return;
    master.connect(sfxOut(actx));
    // Detuned saw "zap" sweeping down - the analog-synth stab.
    [0,7].forEach(detune=>{
      const o=actx.createOscillator(); o.type='sawtooth'; o.detune.value=detune;
      o.frequency.setValueAtTime(880,t); o.frequency.exponentialRampToValueAtTime(70,t+0.42);
      const g=actx.createGain(); g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(0.45,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+0.5);
      const f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.setValueAtTime(3200,t);
      f.frequency.exponentialRampToValueAtTime(400,t+0.45); f.Q.value=8;
      o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t+0.55);
    });
    // White-noise crash through a sweeping bandpass - the blast body.
    const dur=0.5; const buf=actx.createBuffer(1, actx.sampleRate*dur, actx.sampleRate);
    const d=buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(fxRandom()*2-1)*(1-i/d.length);
    const n=actx.createBufferSource(); n.buffer=buf;
    const nf=actx.createBiquadFilter(); nf.type='bandpass'; nf.frequency.setValueAtTime(2000,t);
    nf.frequency.exponentialRampToValueAtTime(300,t+0.4); nf.Q.value=1.2;
    const ng=actx.createGain(); ng.gain.setValueAtTime(0.45,t); ng.gain.exponentialRampToValueAtTime(0.0001,t+0.42);
    n.connect(nf); nf.connect(ng); ng.connect(master); n.start(t); n.stop(t+dur);
    // Sub thump for weight.
    const s=actx.createOscillator(); s.type='sine'; s.frequency.setValueAtTime(120,t);
    s.frequency.exponentialRampToValueAtTime(45,t+0.3);
    const sg=actx.createGain(); sg.gain.setValueAtTime(0.55,t); sg.gain.exponentialRampToValueAtTime(0.0001,t+0.34);
    s.connect(sg); sg.connect(master); s.start(t); s.stop(t+0.38);
  }catch(e){}
}

// (The win finale visuals now live inline at the top of the goal-hand branch in
//  playPreviewDance - jitter → gentle explode → winners fly to preview - so they
//  play BEFORE the tally. sfxWinExplode above is the 80s blast they fire.)

// ── New preview-window scoring dance (dev toggle; owner-locked settings) ──
const DANCE_CFG = {
  actA:{cls:'dnc-pulse',dur:420,mag:1.0}, actB:{cls:'dnc-flash',dur:420,mag:0.4},
  trig:{cls:'dnc-pop',dur:260,mag:0.7}, jitInit:0.10, jitGrow:0.18,
  tickRest:600, pFlight:550, scoreClimb:1250, ff:15, pScale:2.6,
  // A PRIME IS THE SECOND THUMP OF A HEARTBEAT (r296). An ordinary payout waits
  // its turn - a full flight and then tickRest - but a primed Trick firing again
  // is the SAME Trick paying twice, so it lands right behind the beat in front of
  // it and several of them keep that quick pace until the last one has fired.
  // Both are ms/scale at 1x and both ride dncPace() like everything else.
  primeRest:130, primeFlight:0.45, primeMinFlight:240,
  // The plate's size multiplier, on top of PARTICLE_CFG.size. 1.15 is the owner's
  // "+15%". pScale above is the OLD bare-text scale and is now unused by the
  // plate shapes - it still drives the no-plate fallback.
  pScaleMul:1.15,
  // r610 (owner): desktop (landscape) plates are bigger, phone (portrait) plates a
  // little smaller, on top of pScaleMul. Read by ptOrientScale().
  pScaleLand:1.25, pScalePort:0.9,
  // Base tally speed multiplier for ordinary hands. 1 = full speed (ordinary
  // hands are NOT globally sped up - only a hand interrupted by a NEW hand
  // fast-forwards, via danceInterruptMode below). Kept as a hook the win finale's
  // fast-forward button can raise. `ff` (15×) is the separate "illegible" speed.
  // Overwritten at load by Settings > Motion > Scoring speed (default 2x). The 1
  // here is only the value before settings apply; it is not the shipped default.
  norm:1,
};
// ══════════════════════════════════════════════
// SCORE PARTICLE (r221) - tuned in particle-preview.html
// ══════════════════════════════════════════════
// A particle used to be bare serif text with a drop shadow, which had to compete
// with a board of cream playing cards and a lit HUD behind it. It is a small
// DIAMOND PLATE now, coloured by the chip it is flying into and lettered in
// white: the colour says what is changing before the number is even read, and an
// opaque plate is legible over anything.
//
// Open particle-preview.html, tune, press Dump, and paste the block it prints
// over this one. `colors` are keyed by the particle kind (see evKind).
const PARTICLE_CFG = {
  shape: 'diamond',          // diamond | square | circle | pill | none
  // r805 (owner): on theme with the console. The plate is BLACK like the cards, its
  // outline and its number in the chip's colour (pips blue, mult red), the number in
  // the score's font (css/dance.css). Smaller than before (40 -> 30), and it starts
  // smaller still (ptFrames / ptHoldFrames open at .35).
  size: 30,                  // px, the plate
  font: 24,                  // px, the label
  dots: true, dotInk: .78,   // r897: the label as lit squares; dotInk = the squares' 7 rows over the label's font size
  round: 0, borderW: 2, borderLight: 0, glow: 10,
  plate: '#0a0a0d',          // the fill; the kind's colour is the outline and the ink
  ink: '#ffffff',
  // ── The flight itself (r233). These used to be dumped by the preview and read
  // by nobody: dncFly hardcoded its own keyframes, so a tuning session in
  // particle-preview.html could not reach the game. They are live now.
  flightMs: 1440,            // ms at 1x pace
  pop: 1.05,                 // scale at the launch pop (r805: barely past its size; it opens at .35)
  arc: 0,                    // px of lob; 0 is a straight line
  spin: 30,                  // peak rotation, reached at the HALFWAY point
  spinEnd: -5,               // where it settles by the landing
  landFade: 100,             // % faded out on arrival
  fadeMs: 60,                // the fade takes only the last 60ms (never more than a quarter of the flight)
  // ── Per-kind overrides. The plate's job is to say WHAT changed before the
  // number is read, so a currency that would be mistaken for another one gets
  // its own shape or its own ink rather than one more shade of the same family.
  shapes: { credits: 'circle' },      // coins are round, because coins are round
  inks:   { time: '#f4f4f4' },        // r805: every plate is black; the clock's outline and ink are white
  // ── Ghost trail. A rewind is the one payout that means "this already happened,
  // and it is happening again", so it is the one that gets an after-image: N
  // copies of the plate lagging behind the real one, each fainter than the last.
  trails:    { rewind: 4 },
  trailLag:  0.06,           // share of the flight each successive copy lags by
  trailFade: 0.42,           // opacity of the FIRST ghost; the rest fall off from it
  // ── Blip growth. A long tally is a crescendo: past the first `growStart`
  // particles every further one is `growStep`% bigger than the one before it, so
  // a hand firing forty payouts ends much louder than it started. Compounding,
  // capped at `growMax`. Tunable in the dev panel under Animation.
  // r304 halved `growStep` 5 -> 2.5 (owner's call: the plates were getting too
  // big). The CEILING is untouched - what changed is how fast a hand climbs to
  // it, which is what a realistic hand actually feels: at 40 payouts the last
  // plate was 1.05^35 = x5.5 (clamped to the x3 ceiling) and is now 1.025^35 =
  // x2.37, i.e. under the cap and still visibly building.
  // r610 (owner): 15% less growth, 2.5 -> 2.125 (40 payouts: x2.09).
  growStart: 5, growStep: 2.125, growMax: 3,
  colors: {
    pipAdd:  '#4f8df5',      // pips are blue, the PIPS chip's own colour (r805: outline and ink on black)
    pipMul:  '#8fb8ff',      // a multiply is the same hue, lighter
    multAdd: '#e8404c',      // mult is red, the MULT chip's colour
    multMul: '#ff8a7a',
    focus:   '#8a4fd0',
    credits: '#c9a84c',
    time:    '#ffffff',
  },
};
// Per-kind shape / ink / trail, each falling back to the global value.
function ptShape(kind){ const C=PARTICLE_CFG; return (C.shapes && C.shapes[kind]) || C.shape || 'diamond'; }
function ptInk(kind){   const C=PARTICLE_CFG; return (C.inks   && C.inks[kind])   || C.ink   || '#ffffff'; }
function ptTrail(kind){ const C=PARTICLE_CFG; return (C.trails && C.trails[kind]) || 0; }
// Lighten a hex toward white. The border is the plate's own hue brightened, not
// a separate colour, so the diamond reads as one object rather than as an
// outline around a fill.
function _ptLighten(hex, pct){
  const n = parseInt(String(hex).slice(1), 16);
  if (!isFinite(n)) return hex;
  const t = (pct || 0) / 100, m = v => Math.round(v + (255 - v) * t);
  return `rgb(${m(n>>16)},${m((n>>8)&255)},${m(n&255)})`;
}


// How a still-animating hand hands off when the next hand is submitted (dev-tunable, feel comparison):
//   'cut'     - the old dance vanishes instantly, new one starts (original behaviour)
//   'ff'      - briefly rush the old hand's score up to its final, then start the new one
//   'resolve' - snap the old hand's score to final with one quick pop, then start the new one
// All three cut the old dance's grid/logic immediately (grid-safe); they differ only in the brief visual handoff.
// Default 'ff': when a NEW hand is submitted while the previous hand is still
// resolving, the OLD (superseded) hand's score rushes up to its final ("fast
// forward"), then the new hand starts. Only the interrupted hand speeds up -
// hands played on their own resolve at full speed. The outgoing hand's total now
// lands on ALL paths, including 'cut' and the spam valve (see playPreviewDance).
let danceInterruptMode = (function(){ try { return localStorage.getItem('danceInterrupt') || 'ff'; } catch(e){ return 'ff'; } })();
function setDanceInterruptMode(m){ if(!['cut','ff','resolve'].includes(m)) m='ff'; danceInterruptMode=m; try { localStorage.setItem('danceInterrupt', m); } catch(e){} }
let _lastDanceStart = 0; // for the spam valve: rapid re-interrupts skip the flourish
function _scoreDisplayed(){ const el=document.getElementById('score-total-num'); if(!el) return 0; return scoreTxtParse(el.textContent); }   // r839: reads 640t / 6.4e20 too
// ── RAPID-FIRE HANDOFF (r173) ───────────────────────────────────────────────
// Submitting a hand while another is dancing used to cut the old one and quietly
// snap a number onto the score. What the player saw was the score sitting still
// through a burst and then jumping at the end.
//
// The rule now: the outgoing hand ALWAYS finishes visibly, and the deeper the
// burst gets the more brutally that finish is compressed - but the last beat,
// the fused PMF chip flying into the SCORE, never gets skipped.
//
//   burst depth 1  ('rush')  the outgoing hand hurries to its end: fuse, fly,
//                            and the score counts up behind the incoming cards.
//   burst depth 2+ ('snap')  no ceremony left - fuse and fly at ~3x, score set
//                            on landing. The INCOMING hand also drops its fly-in
//                            and its card beats (see skipBeats) and goes straight
//                            to its own fuse-and-fly, so a five-hand burst reads
//                            as five chips hitting the score instead of one.
//
// The grid and the deck are still cut immediately in every case - that has always
// been the safety property here and it is untouched. This is visual only.
let dncChain = 0;              // how many hands deep the current burst is
let dncCutAt = -1e9;           // when cancelDance() last cut a LIVE dance (see js/score-anims.js)
const DNC_CUT_WINDOW = 60;     // ms: a cut this recent means THIS dance is the replacement
// ms between hand SUBMISSIONS that still counts as one burst. Longer than a
// skipped dance's tail (so the tail alone cannot keep a burst alive) and shorter
// than any deliberate play (so choosing a hand always gets the full tally).
const DNC_BURST_WINDOW = 1400;
let _dncLastHandAt = -1e9;    // when the player last submitted a hand
let _dncOutHandScore = 0;      // the currently-dancing hand's own score, for the handoff

async function danceHandoffToScore(tier, outHandScore, fromVal, toVal, sig) {
  const scoreEl = document.getElementById('score-total-num');
  const land = () => { if (scoreEl) scoreEl.textContent = scoreTxt(toVal); };
  const speed = tier === 'snap' ? 3.2 : 1.6;
  // Fuse the chips onto the outgoing hand's score, then throw them at the total.
  let flew = false;
  if (typeof pmfMergeIn === 'function' && outHandScore > 0) {
    const merged = await pmfMergeIn(outHandScore, { speed, signal: sig });
    if (merged && typeof pmfFlyToScore === 'function') flew = await pmfFlyToScore({ speed });
    if (typeof pmfSplitOut === 'function') await pmfSplitOut({ speed: speed * 2 });
  }
  if (sig && sig.aborted) { land(); return; }     // land it even when cut again
  if (!flew || tier === 'snap') { land(); return; }
  // The chip landed on the total - run the number up to meet it.
  const dur = 300, start = performance.now();
  await new Promise(res => {
    let done = false;
    const finish = () => { if (done) return; done = true; land(); res(); };
    const bail   = () => { if (done) return; done = true; land(); res(); };
    const guard  = setTimeout(finish, dur + 400);   // rAF is dead in a background tab
    sig && sig.addEventListener('abort', () => { clearTimeout(guard); bail(); }, { once: true });
    (function tk(now){
      if (done) return;
      if (sig && sig.aborted) { clearTimeout(guard); bail(); return; }
      const t = Math.max(0, Math.min(((now||performance.now()) - start)/dur, 1)), e = 1 - Math.pow(1-t, 3);
      if (scoreEl) scoreEl.textContent = scoreTxt(fromVal + (toVal-fromVal)*e);
      if (typeof sfxScoreTick === 'function' && fxRandom() < 0.4) sfxScoreTick();
      if (t < 1) requestAnimationFrame(tk); else { clearTimeout(guard); finish(); }
    })(performance.now());
  });
}

// The one scoring dance. The pre-r89 in-place dance that used to sit behind a
// dev toggle here was removed in r412; playPreviewDance is the whole thing.
async function playScoreDance(result, toRemove, isGoalHand = false) {
  return playPreviewDance(result, toRemove, isGoalHand);
}

function handleDanceAbort(isGoalHand) {
  danceAbortController = null;
  // A LINES round's progress lands now if the climb never finished it.
  if (typeof roundQuotaClimb === 'function') roundQuotaClimb(1);
  // The dance is over, so a takeover screen that opened during it (the mid-dance
  // pick) gets its deferred HUD swap now - BEFORE the goal branch below, so an
  // interlude/prize grid opened from here is never itself deferred. (r310)
  dncGoalLive = false;
  if (typeof applyPendingGridHud === 'function') applyPendingGridHud();
  // dncChain is still not reset here, but the reason has changed: it is derived
  // from the gap between hand SUBMISSIONS now, so an abort with no successor
  // really does self-correct (the next hand is slow, the count restarts), and an
  // abort WITH a successor keeps the depth it earned.
  // An interrupted hand must never leave the PMF row fused - the next hand
  // writes its numbers into chips the player would not be able to see.
  if (typeof pmfResetNow === 'function') pmfResetNow();
  // Same rule for the held hand-type label (r234): this is the hook every abort
  // path already reaches, so releasing here means no abandoned dance can leave
  // the label frozen on a hand that is long gone.
  if (typeof holdHandNameLabel === 'function') holdHandNameLabel(false);
  // Hand the portrait strip back to whichever half the player had chosen.
  if (typeof portraitDanceEnd === 'function') portraitDanceEnd();
  if (stopwatchActive) endStopwatch(); // release the Stopwatch freeze if the dance was cut short
  if (typeof scoreRiseSnap === 'function') scoreRiseSnap();   // r696: the odometer lands on the total too
  dncShowScore = null;   // r670: a cut dance lands the whole total
  updateScoreUI();
  const pipsValEl = document.getElementById('pips-val');
  const multValEl = document.getElementById('mult-val');
  if (pipsValEl) pipsValEl.textContent = '0';
  if (multValEl) multValEl.textContent = '0';
  const focusValEl = document.getElementById('focus-val');
  if (focusValEl) { const fm = focusMultiplier(); focusValEl.textContent = (fm === 1) ? '×1' : '×' + fm.toFixed(1); }
  if (isGoalHand) {
    score += heldBackScore;
    heldBackScore = 0;
    suppressScoreDisplay = false;
    if (pendingLevelUps > 0) sfxMultiGoal(pendingLevelUps);
    // The round IS won on this path too, and the banner + cleared-clock state
    // only ever fired from the climb's goal-cross tick - which an aborted dance
    // never reaches. Fire it here so a cut-short goal hand still gets QUOTA
    // CLEARED (and a boss win its name: bossWinPending is still set, so
    // flashRoundEnd picks up the kicker before bossSettleWin consumes it).
    if (typeof flashRoundEnd === 'function') flashRoundEnd();
    // A pending boss win settles even on an abort - endBoss clears the timers
    // and opens the prize grid itself, so nothing else here should run.
    if (typeof bossSettleWin === 'function' && bossSettleWin()) { return; }
    // Survival drives its own goal transition (pick → deal); the interlude/payout +
    // its round-freeze must NOT run on abort, or they'd clobber the freshly dealt board.
    if (!challengeActive && !survivalActive()) {
      clearInterval(roundInterval);
      roundInterval = null;
      gameTimerPaused = true;
      frozenRoundSeconds = roundSeconds;
      sfxVictory();
      const ctx = getAudioCtx();
      sfxDuckGain = sfxDuckGain || ctx.createGain();
      sfxDuckGain.gain.setValueAtTime(0.4, ctx.currentTime);
      if (!sfxDuckGain.connected) { sfxDuckGain.connect(ctx.destination); sfxDuckGain.connected = true; }
      setTimeout(() => startInterlude(), 400);
    }
  }
}

// ══════════════════════════════════════════════
// PREVIEW-WINDOW SCORING DANCE (opt-in via dev toggle)
// Grid cards keep their normal pop-then-discard; the slow, detailed Balatro
// escalation runs in the dedicated hand-preview slot (#selected-cards). Cards score (Activation), per-hand tricks
// charge (Jitter) as cards trigger them (Trigger) then RELEASE (Activation).
// Reuses the same goal / settle / abort tail as playScoreDance.
// ══════════════════════════════════════════════
let dncFF = false;
// r310: true while a GOAL hand's dance is in flight. Read by enterGridScreenHud
// (js/shop-grid-preview.js), which defers the location/score-chip swap while it
// is set so the tally stays visible under a mid-dance pick screen. Cleared at
// the dance's normal completion and in handleDanceAbort (the shared abort
// tail), and dncRequestFF applies the pending swap on a skip.
let dncGoalLive = false;
// ── FAST FORWARD (r280) ─────────────────────────────────────────────────────
// The goal hand's animation is the longest thing in the game - a two-second
// jitter, the blast, the fly-in, and then the whole tally - and a player on
// their tenth run has already seen it. `#dnc-ff` is mounted into the hand
// preview for the GOAL HAND ONLY and skips the rest of it. (Since the owner's
// SPEED UP / SKIP pass every hand has it; see dncButtonPress below.)
//
// **IT IS NOT AN ABORT, and that is the whole design.** cancelDance() cuts the
// presentation and leaves handleDanceAbort to pick up the pieces, which for a
// goal hand means the interlude is reached by a different route with the score
// snapped on from outside. This is the SAME dance played at DANCE_CFG.ff: the
// same events in the same order, landing the same numbers, handing off from the
// same line. Nothing downstream can tell the difference.
//
// Two registries, because a speed multiplier alone is not enough - it cannot
// reach a WAAPI animation or a setTimeout that has already been armed:
//   dncFFWaiters - an `await` that should return NOW (raced against its timer)
//   dncFFCuts    - an animation or timer already in flight, to be cut short NOW
// Both are emptied per dance by dncResetFF, so nothing leaks into the next hand.
let dncFFWaiters = [];
let dncFFCuts = [];
function dncResetFF(){ dncFF = false; dncFFWaiters = []; dncFFCuts = []; dncUserPace = 1; dncSkipReq = false; dncBeatsDone = false; }
// ── SPEED UP, then SKIP (owner) ──────────────────────────────────────────────
// Every hand's preview carries the button. The first press doubles this hand's
// pace (dncUserPace, read by dncPace). The second press SKIPS: while the card
// beats are still to come it cuts them, and the hand blasts (js/score-blast.js,
// the look a hand in front of a waiting winner plays); a fly-in or a winner's
// jitter still running is landed at once first. After the beats, or with the
// blast off, it is the old fast forward (dncRequestFF).
// r734 (owner): a press holds for the whole burst. dncCarry (1 SPEED UP, 2 SKIP) is
// what every later hand of the burst starts with: the hands waiting in the queue, the
// ones played into it meanwhile, the winning hand at the round's end. It goes when a
// dance ends with nothing waiting (dncCarryEnd) or the queue is dropped (dncQueueClear).
let dncUserPace = 1, dncSkipReq = false, dncBeatsDone = false, dncCarry = 0;
function dncUserBoost(){ return dncUserPace; }
function dncCarryEnd(){ dncCarry = 0; }
// Run by each dance just after its key is mounted: it starts where the burst is.
function dncCarryApply(){
  if(!dncCarry) return;
  const btn = document.getElementById('dnc-ff');
  dncUserPace = 2;
  if(btn){ btn.classList.add('ff-fast'); btn.innerHTML = skipKeyHTML('SKIP', true); btn.title = 'Skip the rest of this hand'; }
  if(dncCarry < 2) return;
  if(typeof blastOn === 'function' && blastOn()){ dncSkipReq = true; if(btn) btn.classList.add('ff-on'); }
  else dncRequestFF();
}
function dncButtonPress(){
  const btn = document.getElementById('dnc-ff');
  if(dncUserPace === 1 && !dncFF && !dncSkipReq){
    dncUserPace = 2; dncCarry = Math.max(dncCarry, 1);
    if(btn){ btn.classList.add('ff-fast'); btn.innerHTML = skipKeyHTML('SKIP', true); btn.title = 'Skip the rest of this hand'; }
    return;
  }
  dncCarry = 2;
  if(dncBeatsDone || !(typeof blastOn === 'function' && blastOn())){ dncRequestFF(); return; }
  if(dncSkipReq) return;
  dncSkipReq = true;
  if(btn) btn.classList.add('ff-on');
  // Land what is in the air (a fly-in, the winners' trip) without the fast forward's speed.
  const cuts = dncFFCuts; dncFFCuts = [];
  cuts.forEach(fn => { try{ fn(); }catch(e){} });
  const waits = dncFFWaiters; dncFFWaiters = [];
  waits.forEach(res => { try{ res(); }catch(e){} });
}
function dncFFSignal(){ return dncFF ? Promise.resolve() : new Promise(res => dncFFWaiters.push(res)); }
// Registering AFTER the button has been pressed runs the cut immediately - that
// is what makes the finale's steps safe to write in order without each one
// having to test dncFF for itself.
function dncFFRegister(fn){ if(dncFF){ try{ fn(); }catch(e){} return; } dncFFCuts.push(fn); }
function dncRequestFF(){
  if(dncFF) return;
  dncFF = true;
  const btn = document.getElementById('dnc-ff'); if(btn) btn.classList.add('ff-on');
  const cuts = dncFFCuts; dncFFCuts = [];
  cuts.forEach(fn => { try{ fn(); }catch(e){} });
  const waits = dncFFWaiters; dncFFWaiters = [];
  waits.forEach(res => { try{ res(); }catch(e){} });
  // A skipped hand is not being watched: bring up any takeover HUD that was
  // waiting for the tally (the mid-dance pick's location swap, r310).
  if (typeof applyPendingGridHud === 'function') applyPendingGridHud();
}
// The button is an absolutely-positioned child of #selected-cards, so it is not
// a row of the dance stage and cannot push the cards around; #selected-cards is
// a positioned element in both orientations (absolute in landscape, relative in
// portrait), so one rule anchors it in both. It is disposed of with everything
// else by the settle's `stage.innerHTML = ''`.
// r721: on a phone the hand name is centred UNDER the cards, so the key goes on the
// preview's screen (#hand-preview-area) in its free top-left corner (the Knacks toggle
// holds the top right; css/screen-skip.css), and the stage clear removes it from there
// too. Landscape keeps it on the stage, at the right end of the hand-name band.
function dncMountFF(stage){
  if(!stage || document.getElementById('dnc-ff')) return;
  const b = document.createElement('button');
  b.id = 'dnc-ff'; b.type = 'button'; b.className = 'scr-skip'; b.title = 'Score this hand twice as fast';
  b.innerHTML = skipKeyHTML('SPEED UP');
  if(dncFF) b.classList.add('ff-on');
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); dncButtonPress(); });
  const st = document.getElementById('stage'), area = document.getElementById('hand-preview-area');
  (st && !st.classList.contains('landscape') && area && area.offsetWidth ? area : stage).appendChild(b);
}

// ── The goal finale's blast: OUT AND BACK (r280) ────────────────────────────
// The surrounding cards used to fly outward, fade to nothing, and have their DOM
// removed along with the winners. Two things followed from that, and both were
// wrong: the board was EMPTY under the whole tally, and the round-end fall was
// invisible - showLevelUpScreen_fallOnly looks each card up by [data-card-id]
// and skips what it cannot find, so on a goal hand it only ever did the deck
// accounting and never animated a thing.
//
// The cards come home now. The board the round was played on is still under the
// tally, and the fall just before the payout is a real fall again.
//
// The OUT leg is the r150 explosion unchanged - same distance, spin, scale and
// easing - and the return is pickUnexplode's (js/payout-pick.js), which was
// already written as the reverse of exactly this blast. Cards nearest the centre
// leave first and land first, so the board empties outward and fills inward.
const WIN_BLAST_CFG = {
  dist:    200,    // px out along the ray from the board's centre
  distVar: 140,    // extra random distance on top
  spin:    160,    // max degrees at the apex, either way
  scale:   0.82,   // how small it gets at the apex
  fade:    0.10,   // opacity at the apex - deliberately NOT 0, or it pops back in
  // THE TRIP IS TIMED OFF THE TALLY IT PLAYS UNDER (r291). The owner's spec is
  // that the cards take about half as long to come home as the hand takes to
  // score. Both figures below are ms AT 1x and are divided by the pace at the
  // call site, so the whole trip tracks Settings > Motion > Scoring speed.
  // Fitted from measured goal-hand tallies (see the table in CLAUDE.md):
  // tally at 1x is about 6990ms for a 2-card hand and 989ms more per card, so
  // half of it is 2500 + 495 per card.
  dur:     2500,   // ms at 1x: the fixed part of the trip
  perCard:  495,   // ms at 1x: ...plus this for every card in the hand
  outAt:   0.42,   // fraction of dur spent travelling out
  holdAt:  0.50,   // fraction at which the return starts
  stagger: 18,     // ms between cards at 1x, nearest the centre first
  outEase:  'cubic-bezier(.25,.6,.35,1)',
  backEase: 'cubic-bezier(.2,.75,.3,1)',
};
// The live out-and-back animations, so an abort or a fast forward can put every
// card straight back on its cell.
//
// **They are CANCELLED, never left to fill.** The last keyframe IS the resting
// state, so cancelling once the trip is over is seamless - and an animation
// still filling would pin `transform` AND `opacity`, which are the two
// properties the round-end fall then wants to animate itself.
let dncBlast = [];
function dncSettleBlast(){
  dncBlast.forEach(({anim, el}) => {
    try{ anim.cancel(); }catch(e){}
    if(el){ el.style.zIndex=''; el.style.animation=''; }
  });
  dncBlast = [];
}
// Per-dance base speed multiplier (1 = full). Set to DANCE_CFG.norm for ordinary
// hands and 1 for the goal-winning hand at the top of playPreviewDance. Composes
// with dncFF (the illegible-fast button), which overrides it when active.
let dncSpeed = 1;
function dncApply(el, m){ if(!el) return; el.classList.remove('dnc-pulse','dnc-flash','dnc-pop');
  el.style.setProperty('--dnc-mag', m.mag); el.style.setProperty('--dnc-dur', m.dur+'ms');
  void el.offsetWidth; el.classList.add(m.cls); }
function dncActivate(el){ dncApply(el.parentElement, DANCE_CFG.actA); dncApply(el, DANCE_CFG.actB); }
function dncTrigger(chip, n){ dncApply(chip.parentElement, DANCE_CFG.trig);
  const j = DANCE_CFG.jitInit + DANCE_CFG.jitGrow * Math.pow(Math.max(0, n-1), 1.8);
  chip.style.setProperty('--dnc-jit', j.toFixed(2));
  if(!chip.classList.contains('dnc-jitter')) chip.classList.add('dnc-jitter'); }
function dncStopJitter(chip){ chip.classList.remove('dnc-jitter'); chip.style.removeProperty('--dnc-jit');
  if(chip.parentElement) chip.parentElement.classList.remove('dnc-pulse','dnc-flash','dnc-pop'); }
function dncTick(el){ if(!el) return; el.style.animation='none'; void el.offsetWidth; el.style.animation='val-tick 0.18s ease'; }
// `durOverride` pins the flight time. Every particle launched together in one beat
// MUST share a duration: dncBumpAccel below shortens each successive flight, so a
// beat fired in one go had its particles LAND IN REVERSE ORDER - and since a
// particle applies its number on landing, that reverses the arithmetic. On a card
// carrying a x3 and a x2 it finished on 466 pips instead of 416.
// `kind` picks the plate colour out of PARTICLE_CFG.colors; `color` stays the
// legacy text colour and is used only by the no-plate shape.
// ══════════════════════════════════════════════
// ONE PARTICLE, ONE FLIGHT (r233)
// ══════════════════════════════════════════════
// The plate builder and the flight keyframes are shared by the scoring dance and
// by the entity payout FX (js/payout-fx.js), so a coin thrown at the credits chip
// is visibly the same object as a pip thrown at the PIPS chip, and one tuning pass
// in particle-preview.html reaches both.

// The base flight length. PARTICLE_CFG.flightMs is the tuned value; DANCE_CFG.pFlight
// is the pre-r233 constant, kept only as the fallback. Read through here by the
// particle AND by the beat's own wait, or a beat banks its subtotal before its
// particles have landed.
function ptBaseFlight(){ return PARTICLE_CFG.flightMs || DANCE_CFG.pFlight; }
// r822: a dance chip's whole trip at 1x: the flight, plus whatever TALLY_CFG.hold asks
// past the 600ms the flight already gives up (TALLY_HOLD_CARVED, js/dance-clock.js).
// Every dance site that pins a chip's duration reads this, so a number never lands
// ahead of its chip. A prime's shortest trip grows in the same ratio.
function dncChipBase(){ return ptBaseFlight() + Math.max(0, TALLY_CFG.hold - TALLY_HOLD_CARVED); }
function dncPrimeMin(){ return DANCE_CFG.primeMinFlight * dncChipBase() / ptBaseFlight(); }


// ── Blip growth ────────────────────────────────────────────────────────────
// Past the first `growStart` particles of a hand, every further one is `growStep`%
// bigger than the one before it, compounding to a `growMax` ceiling - so a hand
// firing forty payouts ENDS much louder than it started. Reset per hand by
// dncResetBlips (called from playPreviewDance), exactly as dncResetAccel is for
// pace: each hand winds up from its own base size.
let dncBlipN = 0;
function dncResetBlips(){ dncBlipN = 0; if(typeof ssReset === 'function') ssReset(); }
function dncBlipScale(){
  const C = PARTICLE_CFG;
  const start = (C.growStart === undefined) ? 5 : C.growStart;
  const step  = ((C.growStep === undefined) ? 5 : C.growStep) / 100;
  const max   = (C.growMax === undefined) ? 3 : C.growMax;
  // 1-INDEXED: `n` is "this is blip number n of the hand", so `growStart` 5 means
  // blips 1-5 are base size and blip 6 is the first one bigger. Counting from 0
  // here gives six base-size blips, which is not what "after the first 5" means.
  const n = ++dncBlipN;
  return Math.min(max, Math.pow(1 + step, Math.max(0, n - start)));
}

// Build one plate. TWO nested elements, deliberately: the OUTER is what the flight
// animates, so the diamond's own 45deg rotation has to live on an inner box or the
// flight's transform would overwrite it every frame. The label counter-rotates.
// `icon` ('rewind' | 'pause') puts a small mark above the number, drawn in the
// plate's ink (r552, owner): a rewind plate and a pause plate are both the white
// clock plate, and the mark is what says which one it is.
const PT_ICONS = {
  rewind: '<svg class="pt-ico" viewBox="0 0 20 12" aria-hidden="true"><path d="M10 0L0 6l10 6zM20 0L10 6l10 6z"/></svg>',
  pause:  '<svg class="pt-ico" viewBox="0 0 20 12" aria-hidden="true"><path d="M3.5 0h5v12h-5zM11.5 0h5v12h-5z"/></svg>',
};
function ptOrientScale(){
  const st = document.getElementById('stage');
  return (st && st.classList.contains('landscape')) ? DANCE_CFG.pScaleLand : DANCE_CFG.pScalePort;
}
// r919 (owner): the number always sits cleanly INSIDE its chip. Given the label, the chip's
// shape and its side in device px, ptFitDots picks the dot face (7 rows, or the 5-row small
// print for a long label) and the biggest pitch at which the label's box is inside the plate's
// border: a diamond holds a box whose width + height is under its diagonal, a circle one whose
// diagonal is under its diameter, a square one narrower than its side. Never bigger than
// `maxP` (the size a short label had before). `ico` = a mark rides above the number.
function ptFitDots(label, shape, side, maxP, ico){
  const t = String(label).toUpperCase(), k = PARTICLE_CFG.dotInk || .78;
  const fits = (w, h) => shape === 'diamond' ? w + h <= side * Math.SQRT2
                       : shape === 'circle' ? w * w + h * h <= side * side
                       : (shape === 'square') ? (w <= side && h <= side) : true;
  let best = null;
  [7, 5].forEach(kind => {
    if([...t].some(ch => ch !== ' ' && !kdGlyph(kind, ch))) return;     // this face cannot spell it
    const cols = kdLineDots(kind, t);
    // with a mark above: the mark is .9em x .54em plus a .06em gap, an em being rows / dotInk
    // the INK is a gap short of the canvas on its right and lower edge (kdTextCanvas)
    const g = p => p >= 3 ? 1 : p >= 2 ? .5 : 0;
    const W = p => ico ? Math.max(cols * p - g(p), .9 * kind * p / k) : cols * p - g(p), H = p => (ico ? kind * p * (1 + .6 / k) : kind * p) - g(p);
    let p = Math.max(1, Math.round(maxP * (kind === 7 ? 1 : 1.2)));
    while(p > 1 && !fits(W(p), H(p))) p--;
    const c = { kind, p, h: kind * p, ok: fits(W(p), H(p)), w: W(p), H: H(p) };
    if(!best || (c.ok && !best.ok) || (c.ok === best.ok && c.h > best.h * 1.3)) best = c;
  });
  return best;
}
function ptPlateEl(kind, label, scale, color, icon){
  const C = PARTICLE_CFG, col = (C.colors && C.colors[kind]) || color || '#d4a857', bg = C.plate || col;
  const zs = DANCE_CFG.pScaleMul * ptOrientScale() * scale;
  if (label && typeof chipText === 'function') label = chipText(label);   // r919: no decimals, letters from 1k (js/labels.js)
  const el = document.createElement('div');
  const shape = ptShape(kind), ico = !!(icon && PT_ICONS[icon]);
  el.className = 'dnc-particle pt-' + shape;
  el.innerHTML = '<span class="pt-box"><span class="pt-lab"></span></span>';
  const lab = el.querySelector('.pt-lab');
  // r897 (owner): the chip's number is lit squares, the compact dot face (js/key-dots.js),
  // sized from the label's font; the text stays for a browser with no canvas.
  // r919: and never bigger than fits inside the plate (ptFitDots).
  const ink = C.plate ? ((C.inks && C.inks[kind]) || col) : ptInk(kind);
  const dpr = window.devicePixelRatio || 1;
  const inner = Math.max(4, C.size * zs - 2 * C.borderW) * dpr;      // the plate inside its border, device px
  let fontPx = C.font * zs, dots = null;
  if (label && C.dots !== false && typeof kdTextCanvas === 'function' && (typeof dotCfg === 'undefined' || dotCfg.chips)) {
    const maxP = Math.max(2, Math.round(C.font * zs * dpr * C.dotInk / 7));
    const f = (shape === 'pill' || shape === 'none') ? { kind: 7, p: maxP, ok: true, h: 7 * maxP } : ptFitDots(label, shape, inner, maxP, ico);
    if (f) {
      dots = kdTextCanvas(label, f.kind, f.p, ink); dots.className = 'pt-dots';
      fontPx = f.h / dpr / C.dotInk;                                     // the mark above the number scales with it
      // a label too long for even one device px a dot is scaled down as a picture
      if (!f.ok) { const sc = shape === 'diamond' ? inner * Math.SQRT2 / (f.w + f.H) : inner / Math.hypot(f.w, f.H);
        dots.style.width = (dots.width / dpr * sc) + 'px'; dots.style.height = (dots.height / dpr * sc) + 'px'; fontPx *= sc; }
    }
  } else if (label && shape !== 'pill' && shape !== 'none') {
    // plain text (dot chips off): about .6em a character and 1em tall, same rule
    const n = Math.max(1, [...String(label)].length), lim = shape === 'diamond' ? inner * Math.SQRT2 / dpr : inner / dpr;
    fontPx = Math.min(fontPx, shape === 'diamond' ? lim / (.6 * n + (ico ? 1.6 : 1)) : lim / Math.hypot(.6 * n, ico ? 1.6 : 1));
  }
  const txt = () => dots || document.createTextNode(label);
  if (icon && PT_ICONS[icon]) { lab.classList.add('pt-has-ico'); lab.innerHTML = PT_ICONS[icon]; if (label) lab.appendChild(txt()); }
  else if (dots) lab.appendChild(dots); else lab.textContent = label;
  el.style.color = color || bg;               // only read by the no-plate shape
  el.style.setProperty('--dnc-pscale', DANCE_CFG.pScale);
  el.style.setProperty('--pt-size', (C.size * zs) + 'px');
  el.style.setProperty('--pt-font', fontPx + 'px');
  el.style.setProperty('--pt-round', C.round + 'px');
  el.style.setProperty('--pt-bw', C.borderW + 'px');
  el.style.setProperty('--pt-bg', bg);
  el.style.setProperty('--pt-bc', C.plate ? col : _ptLighten(bg, C.borderLight));
  el.style.setProperty('--pt-ink', C.plate ? ((C.inks && C.inks[kind]) || col) : ptInk(kind));
  el.style.setProperty('--pt-glow', C.glow + 'px');
  return el;
}

// The keyframes. `spin` is the PEAK and is hit at the HALFWAY point, then the plate
// settles back to `spinEnd` on the way down - a flick of the wrist rather than a
// constant tumble.
function ptFrames(dx, dy, scale){
  const C = PARTICLE_CFG, B = 'translate(-50%,-50%)';
  const pop = ((C.pop === undefined) ? 1.2 : C.pop) * scale;
  const arc = C.arc || 0, mid = C.spin || 0;
  const end = (C.spinEnd === undefined) ? 0 : C.spinEnd;
  return [
    { transform:`${B} scale(${.35*scale}) rotate(0deg)` },
    { transform:`${B} translate(${dx*.12}px,${dy*.12 - arc*.5}px) scale(${pop}) rotate(${mid*.5}deg)`, offset:.22 },
    { transform:`${B} translate(${dx*.5}px,${dy*.5 - arc}px) scale(${scale}) rotate(${mid}deg)`, offset:.5 },
    { transform:`${B} translate(${dx}px,${dy}px) scale(${.8*scale}) rotate(${end}deg)` },
  ];
}
// r772 (owner): a score chip appears AT its source, pops, sits there for `hold` ms,
// then flies. The timing is linear and each stretch carries its own easing, or one
// ease over the whole flight would smear the hold into a slow drift.
// r822 (owner: "serpentine... instead of relatively straight or on a slight curve"):
// the flight is ONE gentle curve. r805 pushed each chip sideways at its midpoint,
// every other chip the other way, through a single middle keyframe: a chip going
// straight up went 54px right and came back (measured), and a stream of them wove
// left and right. Now the path is a quadratic curve sampled in small steps, bulging
// `curve` (a share of its length, TALLY_CFG.curve) to the SAME side for every chip,
// with one ease over the whole trip (off slowly, in slowly).
function ptHoldFrames(dx, dy, scale, hold, dur, curve){
  const C = PARTICLE_CFG, B = 'translate(-50%,-50%)';
  const pop = ((C.pop === undefined) ? 1.2 : C.pop) * scale;
  const mid = C.spin || 0;
  const end = (C.spinEnd === undefined) ? 0 : C.spinEnd;
  const h = Math.max(.05, Math.min(.85, hold / dur)), pIn = Math.min(h * .4, 90 / dur);
  // The control point: the midpoint pushed across the line of flight (a quadratic
  // passes half way to its control point, so twice the bulge), plus the lob.
  const k = (curve || 0) * 2, cx = dx * .5 - dy * k, cy = dy * .5 + dx * k - (C.arc || 0) * 2;
  const s0 = (pop + scale) / 2, lerp = (a, b, t) => a + (b - a) * t, N = 12;
  const kf = [
    { transform:`${B} scale(${.35*scale}) rotate(0deg)`, easing:'ease-out' },
    { transform:`${B} scale(${pop}) rotate(0deg)`, offset:pIn, easing:'ease-in-out' },
    { transform:`${B} scale(${s0}) rotate(0deg)`, offset:h },
  ];
  for(let i = 1; i <= N; i++){
    const u = i / N, e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
    const x = 2 * (1 - e) * e * cx + e * e * dx, y = 2 * (1 - e) * e * cy + e * e * dy;
    const sc = e < .5 ? lerp(s0, scale, e * 2) : lerp(scale, .8 * scale, (e - .5) * 2);
    const rot = e < .5 ? mid * e * 2 : lerp(mid, end, (e - .5) * 2);
    kf.push({ transform:`${B} translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`, offset: i === N ? 1 : +(h + (1 - h) * u).toFixed(4) });
  }
  return kf;
}
// The fade has its OWN linear clock (r531). Inside the flight's keyframes it rode the
// flight's ease-out, which spends most of the real time on the last stretch of the
// path, so a fade meant for the very end covered three quarters of the flight
// (measured: 74% of frames under 98% opacity) and the white number took the colour
// of whatever was behind it. Now the plate is solid from its first frame and fades
// in the last `fadeMs`.
function ptFadeFrames(dur){
  const C = PARTICLE_CFG;
  const fade = (C.landFade === undefined) ? 100 : C.landFade;
  const ms = Math.min((C.fadeMs === undefined) ? 60 : C.fadeMs, dur * .25);
  return [ { opacity:1 }, { opacity:1, offset: 1 - ms/dur }, { opacity: 1 - fade/100 } ];
}

// Throw a plate (and its ghosts) from rect `a` to rect `b`.
// `opts.animate` / `opts.timeout` let the dance hand in its own pausable versions;
// the payout FX, which runs outside a dance, takes the plain ones.
function ptLaunch(a, b, kind, label, color, dur, opts){
  const o = opts || {}, C = PARTICLE_CFG;
  const anim  = o.animate || ((el, kf, t) => el.animate(kf, t));
  const later = o.timeout || ((fn, ms) => setTimeout(fn, ms));
  const scale = (o.scale === undefined) ? 1 : o.scale;
  const x = a.left + a.width/2,  y = a.top + a.height/2;
  const dx = (b.left + b.width/2) - x, dy = (b.top + b.height/2) - y;
  const held = o.hold > 0;
  const frames = held ? ptHoldFrames(dx, dy, scale, o.hold, dur, o.curve) : ptFrames(dx, dy, scale), fades = ptFadeFrames(dur);
  const tw = { duration: dur, easing: held ? 'linear' : 'cubic-bezier(.3,.7,.4,1)', fill:'forwards' };
  const fw = { duration: dur, easing:'linear', fill:'forwards' };
  // GHOSTS. A rewind is the one payout that means "this already happened, and it
  // is happening again", so it is the one that gets an after-image. Appended
  // FURTHEST-BACK FIRST: these are body-level siblings at one z-index, so DOM
  // order is paint order and the real plate has to go in last to sit on top.
  const trail = (o.trail === undefined) ? ptTrail(kind) : o.trail;
  const lag  = (C.trailLag  === undefined) ? .06 : C.trailLag;
  const fade = (C.trailFade === undefined) ? .42 : C.trailFade;
  for(let i = trail; i >= 1; i--){
    const g = ptPlateEl(kind, label, scale, color, o.icon);
    g.style.left = x+'px'; g.style.top = y+'px';
    // Opacity carries the fall-off, not the colour: a white plate cannot be
    // lightened any further, and time particles are white plates.
    g.querySelector('.pt-box').style.opacity = (fade * (1 - (i-1)/trail)).toFixed(3);
    document.body.appendChild(g);
    // fill 'both': a copy waiting out its delay holds its first frame. With 'forwards'
    // it sat full size and unplaced beside the launch point until it set off.
    anim(g, frames, Object.assign({}, tw, { delay: dur * lag * i, fill: 'both' }));
    anim(g, fades, Object.assign({}, fw, { delay: dur * lag * i, fill: 'both' }));
    later(()=>g.remove(), dur * (1 + lag*i) + 60);
  }
  const el = ptPlateEl(kind, label, scale, color, o.icon);
  el.style.left = x+'px'; el.style.top = y+'px';
  document.body.appendChild(el);
  anim(el, frames, tw);
  anim(el, fades, fw);
  // r853 (owner): a chip bound for PIPS or MULT ends as squares flowing onto the figure.
  if(o.pixTo && typeof pxfPlate === 'function'){   // r863: Reduce Motion keeps the squares (the plain chip moves as much)
    const tail = (dur - (o.hold || 0)) * PXF_CFG.tail;
    if(tail >= PXF_CFG.minTail) later(()=>pxfPlate(el, o.pixTo, tail), dur - tail);
  }
  later(()=>el.remove(), dur + 60);
  return el;
}

// ── Where a chip appears, and when it lands (r805, owner) ───────────────────
// _ptLive is every chip in flight: where it sits, where it is going, when it set off,
// its hold and its length, so a new chip can keep clear of them (never covering one
// by more than half) and land at its own moment (ptStagger). Estimates only: the
// flight's easing is not replayed, a chip is taken as still through its hold and then
// moving straight to its box.
const PT_SPACE = { tries: 12, cover: .5, landGap: 260, maxShift: 420, many: 6 };
let _ptLive = [];
function ptLiveNote(a, b, size, hold, dur){
  const now = performance.now();
  _ptLive = _ptLive.filter(p => now < p.t0 + p.dur + 40);
  _ptLive.push({ x: a.left + a.width/2, y: a.top + a.height/2, dx: (b.left + b.width/2) - (a.left + a.width/2), dy: (b.top + b.height/2) - (a.top + a.height/2), size, t0: now, hold, dur });
}
function ptLiveAt(p, now){
  const t = now - p.t0; if(t <= p.hold) return [p.x, p.y];
  const k = Math.min(1, (t - p.hold) / Math.max(1, p.dur - p.hold));
  return [p.x + p.dx * k, p.y + p.dy * k];
}
// How much of a chip of `size` at (x, y) a live chip covers, 0..1 (square boxes).
function ptCover(x, y, size, now){
  let worst = 0;
  _ptLive.forEach(p => {
    const [px, py] = ptLiveAt(p, now), s = (size + p.size) / 2;
    const ox = Math.max(0, s - Math.abs(px - x)), oy = Math.max(0, s - Math.abs(py - y));
    const m = Math.min(size, p.size);   // against the smaller of the two: a small chip inside a big one IS covered
    worst = Math.max(worst, (ox * oy) / (m * m));
  });
  return worst;
}
// A spot near the middle of rect `a`, up to `rad` off it, clear of the live chips.
// With more than PT_SPACE.many chips out the rule is let go (there is no clear spot).
function ptSpawnSpot(a, size, rad){
  const now = performance.now(), cx = a.left + a.width/2, cy = a.top + a.height/2;
  const live = _ptLive.filter(p => now < p.t0 + p.dur).length;
  let best = null;
  for(let i = 0; i < PT_SPACE.tries; i++){
    const ang = fxRandom() * Math.PI * 2, r = i === 0 ? rad * .4 : rad * (.5 + fxRandom() * .5);
    const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
    const c = live > PT_SPACE.many ? 0 : ptCover(x, y, size, now);
    if(!best || c < best.c) best = { x, y, c };
    if(c <= (live > PT_SPACE.many ? 1 : PT_SPACE.cover) && i >= 1) break;
  }
  return { left: best.x - a.width/2, top: best.y - a.height/2, width: a.width, height: a.height };
}
// Push this chip's landing back until it is PT_SPACE.landGap clear of every other landing.
function ptStagger(dur){
  const now = performance.now();
  let land = now + dur, shift = 0;
  for(let guard = 0; guard < 12; guard++){
    const hit = _ptLive.find(p => Math.abs((p.t0 + p.dur) - land) < PT_SPACE.landGap);
    if(!hit) break;
    const d = (hit.t0 + hit.dur + PT_SPACE.landGap) - land;
    if(shift + d > PT_SPACE.maxShift) break;
    shift += d; land += d;
  }
  return shift;
}

function dncFly(srcEl, boxEl, label, color, onLand, durOverride, kind, o){
  let a=srcEl?srcEl.getBoundingClientRect():null; const b=boxEl.getBoundingClientRect();
  // BELT AND BRACES FOR THE (0,0) LAUNCH (r304). danceEntityEl now refuses a dead
  // anchor and fireEvent re-resolves at fire time, but THE FALLBACK ANCHOR CAN BE
  // DEAD TOO, and measurement says it routinely is: the goal hand's last card
  // beats land while the interlude is opening, and in portrait that collapses the
  // hand-preview half of the shared strip to 0x0 - so the preview CARD the plate
  // flies from is still in the document and still measures {0,0,0,0}. Every
  // particle in the game passes through here, so this is the one place that can
  // make "flew in from the top-left corner of the screen" impossible.
  //   no origin  -> pop the plate AT its destination rather than across the display
  //   no destination either (the PIPS/MULT chips are display:none on every
  //     grid-takeover screen) -> draw nothing at all. There is nothing on screen
  //     left for it to mean, and a plate in the corner is worse than no plate.
  // THE ARITHMETIC IS UNTOUCHED EITHER WAY: the accel still bumps and the promise
  // still resolves after `dur`, because r220's rule is that replaying the timeline
  // has to reproduce calcScore exactly - what may vary is only what is drawn.
  const liveB = b.width > 0 && b.height > 0;
  if(!a || !a.width || !a.height) a = b;
  const base = dncChipBase();
  let dur = durOverride || (dncFF ? Math.max(60, ptBaseFlight()/DANCE_CFG.ff) : Math.max(60, base/dncPace()));
  // The blip counter advances whether or not a plate is drawn, so a skipped one
  // does not shrink the next visible plate back down the growth curve.
  const _blip = dncBlipScale();
  // r772: the chip sits at its source first (TALLY_CFG.hold, the same share of any flight).
  let _hold = dncFF ? 0 : dur * Math.min(.85, TALLY_CFG.hold / base);
  // r805 (owner): a chip appears NEAR THE MIDDLE of what spawned it, a little off centre
  // (a prime's ring further out, r781), at a spot that covers no chip already out by more
  // than half; and no two chips land at the same moment (ptStagger pushes a landing back).
  if(a !== b && !dncFF){
    // The footprint of a diamond is its box turned 45 degrees: 1.45x the plate.
    const sz = PARTICLE_CFG.size * DANCE_CFG.pScaleMul * ptOrientScale() * _blip * 1.45;
    a = ptSpawnSpot(a, sz, o && o.scatter > 0 ? Math.max(a.width, a.height) * (.42 + fxRandom() * .22) : Math.max(sz * .9, Math.min(a.width, a.height) * .5));
    // r826: the dance times every landing itself (the landing queue) and hands the wait in
    // as `extra`; anything else still spaces its own landings (ptStagger).
    const shift = (o && o.extra != null) ? Math.max(0, o.extra) : ptStagger(dur);
    dur += shift; _hold += shift;
    ptLiveNote(a, b, sz, _hold, dur);
  }
  // r853: the figure a PIPS or MULT chip's squares flow onto (none under fast forward).
  const _pixTo = (!dncFF && boxEl.querySelector) ? boxEl.querySelector('#pips-val, #mult-val') : null;
  if(liveB) ptLaunch(a, b, kind, label, color, dur,
    { scale: _blip, animate: dncAnimate, timeout: dncTimeout, hold: _hold, curve: TALLY_CFG.curve / 100, pixTo: _pixTo });
  // This particle IS a payout tick - a card's pips, a Trick's pips or mult, a
  // Sleight firing. Bump AFTER dur is read so the speed-up lands on what is
  // still to come, not on the flight that earned it.
  dncBumpAccel();
  return new Promise(res=>dncTimeout(()=>{ if(onLand) onLand(); res(); }, dur));
}
function dncFinishAbort(stage, isGoalHand, myGen){
  // If a newer dance has taken over (myGen behind the global), this dance was superseded:
  // do NOT touch the shared stage/score UI - the successor owns it now.
  if(myGen!==undefined && myGen!==dncGen) return;
  dncCarryEnd();   // r734: a cut dance ends the burst
  if(typeof holdHandNameLabel==='function') holdHandNameLabel(false);
  if(stage){ stage.classList.remove('dnc-active'); dncStageClear(stage); } dncCleanupReal(); dncSettleBlast(); dncRestoreHiddenGridEls(); handleDanceAbort(isGoalHand); }
// Display name for a contribution entity, by source (Trick / Sleight / Knack).
function contribLabel(source, id){
  const pool = source==='sleight' ? (typeof SLEIGHT_POOL!=='undefined' && SLEIGHT_POOL)
             : source==='knack'   ? (typeof KNACK_POOL!=='undefined'   && KNACK_POOL)
             :                       (typeof TRICK_POOL!=='undefined'   && TRICK_POOL);
  const def = pool && pool.find(x=>x.id===id);
  return (def && def.name) || id;
}

// ── Charge/release on the REAL on-screen entity element (tray chip / grid card / knack) ──
let dncRealEls = [];
// Grid cards hidden while their fly-to-preview clone is airborne; restored if the dance aborts pre-removal.
let dncHiddenGridEls = [];
function dncRestoreHiddenGridEls(){ dncHiddenGridEls.forEach(el=>{ if(el && el.isConnected){ el.style.opacity=''; el.style.pointerEvents=''; } }); dncHiddenGridEls=[]; }
// r659 (owner): the cards a dance still OWES the board. A hand is scored and
// committed before its dance flies the cards to the preview; the cards only left
// gridData at the dance's own removeAndFall, after the fly. A hand played during
// that fly cut the dance before it got there, so the first hand's cards came back
// onto the board, scored and unremoved (cancelDance's "they were never removed").
// playPreviewDance records what it owes here; the dance pays it at its removal
// sites, and playHand pays it for a dance it cuts (dncLeaveBoard with no gen).
// The cards are checked by id, so a stale note (a round end, a new run) pays nothing.
let dncPendingRemove = null;
function dncLeaveBoard(gen){
  const p = dncPendingRemove;
  if(!p || (gen !== undefined && p.gen !== gen)) return false;
  dncPendingRemove = null;
  const cells = p.cells.filter(([r,c],i)=>{ const k = gridData[r] && gridData[r][c]; return k && k._id === p.ids[i]; });
  if(!cells.length) return false;
  removeAndFall(cells,'play');
  return true;
}
function dncGlow(el, strong){ if(!el) return;
  el.animate([{boxShadow:'0 0 0 0 rgba(245,192,66,0)'},
    {boxShadow:`0 0 ${strong?14:8}px ${strong?4:2}px rgba(245,192,66,${strong?0.7:0.5})`, offset:.4},
    {boxShadow:'0 0 0 0 rgba(245,192,66,0)'}], {duration: strong?360:200, easing:'ease-in-out'}); }
// AN ANCHOR IS ONLY AN ANCHOR IF IT HAS A REAL RECT (r304). The same rule
// js/payout-fx.js and tutEl() already follow, and the one this file was missing:
// a detached or hidden element measures {0,0,0,0}, and dncFly takes the CENTRE of
// that rect, so the particle launches from the top-left CORNER OF THE SCREEN
// rather than from the thing that paid it. Returning null here instead sends the
// caller to its fallback anchor (the card that triggered it, or the chip it flies
// into), which is always somewhere the player is already looking.
function dncUsable(el){
  if(!el || !el.isConnected) return null;
  const b = el.getBoundingClientRect();
  return (b.width > 0 && b.height > 0) ? el : null;
}
// The board element a hand card flies from: its grid card, or (r732, Stacked) the
// peek of a card pulled from under one (js/stack-mode.js, stkFlyEl).
function dncGridCardEl(gridEl, card){
  if(!card) return null;
  const el = gridEl && gridEl.querySelector(`[data-card-id="${card._id}"]`);
  if(el) return el;
  return (typeof stkFlyEl === 'function') ? stkFlyEl(card) : null;
}
function danceEntityEl(source, id){
  if(source==='trick'){
    const chip=dncUsable(document.querySelector(`.trick-tray-chip[data-trick-id="${CSS.escape(id)}"]`));
    if(chip) return chip;
  } else if(source==='knack'){
    const k=dncUsable(document.querySelector(`.knack-chip[data-knack-id="${CSS.escape(id)}"]`)); if(k) return k;
  } else if(source==='sleight'){
    for(let r=0;r<gridRows;r++)for(let c=0;c<gridCols;c++){ const cell=gridData[r]?.[c];
      if(cell?._isSleight && cell.sleightId===id) return dncUsable(document.querySelector(`#grid [data-card-id="${cell._id}"]`)); }
  }
  return null;
}
// Charge = intensifying jitter (transform) + a light glow (box-shadow, WAAPI → composes).
function dncChargeReal(el, n){ if(!el) return;
  const j = DANCE_CFG.jitInit + DANCE_CFG.jitGrow * Math.pow(Math.max(0,n-1),1.8);
  el.style.setProperty('--dnc-jit', j.toFixed(2));
  if(!el.classList.contains('dnc-jitter')) el.classList.add('dnc-jitter');
  dncGlow(el, false); }
// ── FIRING (r822, r826; owner: "each of the cards and tricks need an animation when they fire") ──
// The old looks were never switched off: a card swelled 12% for 0.42s and a Trick 21%
// for 0.26s, as they had since r197. What changed is the chip. Since r772 / r805 it
// pops up ON the thing that fired, at the same instant, so the short swell under it
// was lost. Now whatever fires JUMPS (bigger, brighter), stays up for TALLY_CFG.fire
// ms and drops back, always before the next beat (dncFireMs). r826 (owner): it no
// longer stays up for as long as its chip sits, and the halo in the chip's colour is
// off unless TALLY_CFG.fireGlow turns it on. WAAPI on the standalone scale /
// translate properties, so it composes with whatever transform the element carries;
// nothing is left on the element after. A re-fire starts from the drawn pose.
const DNC_FIRE = {
  card: { snap: 1.17, held: 1.08, lift: 7, bright: 1.3 },    // lift is % of its own height
  ent:  { snap: 1.3,  held: 1.12, lift: 0, bright: 1.45 },
  inMs: 90, settleMs: 130, outMs: 180, quick: 200,
};
// How long a fired thing stays up, at the live pace: TALLY_CFG.fire, and never past the next beat.
function dncFireMs(){ return dncFF ? 0 : Math.max(120, Math.min(TALLY_CFG.fire, TALLY_CFG.beat - 60)) / dncPace(); }
function dncFire(el, ms, color, isCard){
  if(!el || !el.isConnected || typeof el.animate !== 'function') return;
  const F = isCard ? DNC_FIRE.card : DNC_FIRE.ent, col = color || '#f5c042';
  const kp = Math.max(0, TALLY_CFG.firePop) / 100, kl = Math.max(0, TALLY_CFG.fireLight) / 100, kg = Math.max(0, Math.min(1, TALLY_CFG.fireGlow / 100));
  const still = !!(typeof SETTINGS === 'object' && SETTINGS && SETTINGS.reducedMotion);
  const now = performance.now(), was = el._dncFire, live = !!(was && now < was.until - 30);
  const hex = a => Math.round(255 * a * kg).toString(16).padStart(2, '0');
  const glow = (blur, spread, a) => kg > 0 ? `0 0 ${blur}px ${spread}px ${col}${hex(a)}` : null;
  const pose = (s, l, b, g) => { const o = { filter: `brightness(${(1 + (b - 1) * kl).toFixed(3)})` };
    if(!still){ o.scale = (1 + (s - 1) * kp).toFixed(3); o.translate = `0 ${(-l * kp).toFixed(2)}%`; }
    if(kg > 0) o.boxShadow = g || `0 0 0 0 ${col}00`; return o; };
  // Start from where it is drawn now, so a re-fire never snaps back to rest first.
  let from = pose(1, 0, 1, null);
  if(live){ const cs = getComputedStyle(el); from = { filter: cs.filter === 'none' ? 'brightness(1)' : cs.filter };
    if(!still){ from.scale = cs.scale === 'none' ? '1' : cs.scale; from.translate = cs.translate === 'none' ? '0 0' : cs.translate; }
    if(kg > 0) from.boxShadow = cs.boxShadow === 'none' ? `0 0 0 0 ${col}00` : cs.boxShadow; }
  if(was) was.anims.forEach(a => { try{ a.cancel(); }catch(e){} });
  const rest = pose(1, 0, 1, null), snap = pose(F.snap, F.lift * 1.3, F.bright, glow(16, 5, .8)), held = pose(F.held, F.lift, 1 + (F.bright - 1) * .45, glow(9, 2, .6));
  const T = Math.max(0, ms || 0);
  let kf, total;
  if(T < 160){ total = DNC_FIRE.quick; kf = [from, Object.assign({ offset: .35 }, snap), rest]; }
  else {
    total = T;
    const out = Math.min(DNC_FIRE.outMs, T * .4), tIn = Math.min(DNC_FIRE.inMs, T * .25), tSet = Math.min(T - out, tIn + DNC_FIRE.settleMs);
    kf = [Object.assign({ easing: 'cubic-bezier(.2,.9,.3,1)' }, from), Object.assign({ offset: tIn / total, easing: 'ease-in-out' }, snap)];
    if(tSet > tIn && tSet < T - out) kf.push(Object.assign({ offset: tSet / total }, held));
    kf.push(Object.assign({ offset: (T - out) / total, easing: 'ease-in' }, held), rest);
  }
  const a = (typeof dncAnimate === 'function' ? dncAnimate : (e, k, o) => e.animate(k, o))(el, kf, { duration: total, easing: 'linear' });
  el._dncFire = { anims: a ? [a] : [], until: now + total };
}
// Release = stop jitter, then FIRE. With no length given (the payout's plates) it is the quick jump.
function dncReleaseReal(el, ms, color){ if(!el) return;
  el.classList.remove('dnc-jitter', 'dnc-pop'); el.style.removeProperty('--dnc-jit');
  dncFire(el, ms, color, false); }
function dncCleanupReal(){ dncRealEls.forEach(el=>{ if(!el) return;
  el.classList.remove('dnc-jitter','dnc-pop','dnc-pulse','dnc-flash'); el.style.removeProperty('--dnc-jit'); }); dncRealEls=[]; }
// THE FLYING COPY (r503). One rule keeps the copy honest: everything that marks a
// card (buffs, curses, charges, states, rarity edge) is drawn INSIDE the card
// element, by renderCardAppearance, as a child or a class. So a deep clone carries
// every mark there is, and the preview slot (built by the same function) lands on
// an identical card. A mark drawn as a separate layer on #grid would not fly; put
// new marks in renderCardAppearance. This strips only what belongs to the board
// moment, not the card: selection and hint states, the order badge, the animation
// lab's own overlays and idle classes, and inline styles (cell position, gaze tilt).
const CARD_FLY_STRIP = /^(selected|hand-|swap-pending|unreachable|score-pop|dnc-|ca-|flowr-|tray-|sqp-|sq-|m3-|stk-)/;
function cardFlyClone(gEl){
  const c = gEl.cloneNode(true);
  [...c.classList].forEach(k => { if (CARD_FLY_STRIP.test(k)) c.classList.remove(k); });
  c.removeAttribute('data-card-id');
  c.querySelectorAll('.sel-num, [class^="ca-"]').forEach(n => n.remove());
  return c;
}
// Fly a clone of a selected grid card into its preview slot, then reveal the slot's dnc-card.
// r661: `delay` (ms) holds the launch: the copy is made and the original hidden NOW (so the
// board can let the card go at once), the flight starts later.
function flyGridCardToSlot(gEl, slotEl, dur, idx, lookId, delay, opts){
  delay = Math.max(0, delay || 0);
  if(!slotEl) return;
  // r694: a card flying to a queued hand's strip (opts.queue) flies BEHIND the cards in
  // front of it (its own masked layer, dnqFlyLayer), darkens to its strip's dim on the
  // way, and lands without the pop: it is already the card the strip shows.
  const strip = opts && opts.queue ? slotEl.closest('.dnq-strip') : null;
  const reveal=()=>{ slotEl.style.opacity='';
    if(strip){ dnqSettleSlot(slotEl, t); return; }
    /* r746 (owner): no pop on landing; the copy already arrived at the slot's box */ };
  const s = gEl && gEl.getBoundingClientRect();
  const t = slotEl.getBoundingClientRect();
  // dur 0 = there is no flight to watch, just put the card in its slot. That is
  // what a fast forward asks for, and it is the same path a zero-size anchor
  // already took.
  if(!dur || !s || !s.width || !t.width){ reveal(); return; }
  const clone = cardFlyClone(gEl);
  const _zTop = slotEl.closest && slotEl.closest('#ca-lab') ? 5001 : 250;   // the card animation lab sits above the game
  // The copy lives on body, outside #cabinet's zoom, but its text and marks are
  // sized in design px. So it is drawn at the board's own zoom (z): design-px box,
  // and every length (position, flight, size) divided by z. Without this the card
  // flew at full size with its text at 1/z (half size on a desktop).
  const ow = gEl.offsetWidth || s.width, oh = gEl.offsetHeight || s.height, z = s.width / ow || 1;
  clone.style.cssText = `position:fixed;margin:0;z-index:${_zTop};pointer-events:none;transition:none;zoom:${z};left:${s.left/z}px;top:${s.top/z}px;width:${ow}px;height:${oh}px;transform-origin:center center;`;
  const host = strip ? dnqFlyLayer(strip) : document.body;
  host.appendChild(clone);
  gEl.style.opacity='0'; gEl.style.pointerEvents='none'; dncHiddenGridEls.push(gEl); // hide the original while its clone flies (restored on abort); r659: untappable too, it is already scored
  const dx=((t.left+t.width/2)-(s.left+s.width/2))/z, dy=((t.top+t.height/2)-(s.top+s.height/2))/z;
  // A Sleight stands up in the preview (.dnc-turn, css/dance.css): it turns a
  // quarter and grows as it flies, landing on its slot card's own rotate and scale.
  const side = slotEl.classList.contains('dnc-turn');
  const sc=t.width/s.width;
  // r437: the flight's shape is the chosen look (dev -> Card Animations, js/card-anims.js).
  // Every look keeps this duration, because the dance times its beats to it.
  const look = cardFlyLook(dx, dy, sc, idx||0, oh, lookId);
  // r644 (owner): the copy lands at the slot's EXACT box. Every look scales by
  // one number (width to width), but the board's cells (the fixed box, r586)
  // and the preview's cards are different shapes: a 73 x 85 board card scaled
  // to the slot's 42 wide landed 49 tall against a 55 slot, and the real card
  // then popped in bigger. The y scale is eased in with the x scale's progress
  // toward sc, so the card leaves its cell at its own shape and arrives at the
  // slot's. A Sleight that stands up (side) keeps the uniform scale.
  const ky = (!side && s.height && t.height) ? (t.height / s.height) / (sc || 1) : 1;
  if (isFinite(ky) && ky > 0 && Math.abs(ky - 1) > 0.005) {
    const prog = v => (Math.abs(sc - 1) < 1e-3) ? (Math.abs(v - 1) < 1e-3 ? 0 : 1) : Math.max(0, Math.min(1, (v - 1) / (sc - 1)));
    look.frames = look.frames.map(f => Object.assign({}, f, { transform: String(f.transform).replace(/scale\(([-\d.e]+)\)/g, (m, v) => `scale(${v}, ${(+v) * (1 + (ky - 1) * prog(+v))})`) }));
  }
  // The turn goes on the END of each frame's transform, after the flight's
  // translate, so the path is not turned with the card (a standalone rotate would be).
  const _tEl = side && slotEl.firstElementChild, _ts = _tEl && getComputedStyle(_tEl);
  if (_ts) {
    const rot = parseFloat(_ts.rotate) || 0, k = parseFloat(_ts.scale) || 1, n = look.frames.length;
    look.frames = look.frames.map((f, i) => { const o = f.offset ?? (n > 1 ? i / (n - 1) : 1);
      return Object.assign({}, f, { transform: `${f.transform} rotate(${rot * o}deg) scale(${1 + (k - 1) * o})` }); });
  }
  // A queued card stays opaque and takes its strip's darkening over the back half of the flight.
  if (strip) {
    const b = strip._dnqB || DNQ_DIM[1], n = look.frames.length;
    look.frames = look.frames.map((f, i) => { const o = f.offset ?? (n > 1 ? i / (n - 1) : 1), u = Math.max(0, Math.min(1, (o - .4) / .6));
      return Object.assign({}, f, { opacity: 1, filter: `brightness(${(1 - (1 - b) * u * u * (3 - 2 * u)).toFixed(3)})` }); });
  }
  const ghosts = [];
  for (let g = 1; g <= (look.ghosts||0); g++) {
    const gh = clone.cloneNode(true); gh.style.zIndex = _zTop - 1; gh.style.opacity = 0;
    host.insertBefore(gh, clone); ghosts.push(gh);
    gh.animate(look.frames.map(f => Object.assign({}, f, { opacity: (f.opacity ?? 1) * (0.42 / g) })),
      { duration: dur, delay: delay + g * 34, easing: look.easing, fill: 'both' });
  }
  const done=()=>{ if(clone.parentNode) clone.remove(); ghosts.forEach(g=>g.remove()); reveal(); };
  const anim=clone.animate(look.frames, {duration:dur, delay, easing:look.easing, fill:'both'});
  anim.onfinish=done; setTimeout(done, delay+dur+140);
  // A clone already in the air cannot be reached by a speed multiplier, so it
  // registers its own cut: land it where it was going and reveal the slot.
  if(typeof dncFFRegister==='function') dncFFRegister(()=>{ try{ anim.finish(); }catch(e){} done(); });
}

// ── r661 (owner): THE SCORING QUEUE ────────────────────────────────────────
// A hand played while another is still tallying no longer cuts it. It joins a
// queue: its cards fly from the board into a dimmed strip BEHIND the preview
// (one strip per waiting hand, each staggered further back) and then leave the
// board, and the hand that is tallying runs twice as fast for every hand
// waiting (dncPace reads dncQueuePace: x2, x4, x8, x16). Five hands in all; a
// sixth play is refused (playHand). When a tally ends its successor's strip
// comes forward into the preview and plays out in full. A goal hand queues the
// same way but keeps its cards on the board (they leave in the round-end fall,
// as always) and plays its finale from there once its turn comes.
// What a queued hand needs later is captured when it is played (result._q):
// its card objects by cell (the cells hold other cards by then), the score it
// made and the Focus it was scored with (the globals have moved on).
const DNC_QUEUE_MAX = 4;   // waiting, behind the one scoring
let dncQueue = [];
// r670 (owner): THE SCORE BOX WAITS FOR THE TALLY. A hand is banked into `score`
// the moment it is played, but the box shows it only when its dance climbs to
// it: from a dance's start to its landing the dance owns the number
// (dncShowScore follows its climb), and a hand still waiting in the queue is
// not counted at all. updateScoreUI reads dncScoreShown(), so nothing that
// repaints the HUD mid-tally (the hand in front landing, Flow's pick opening
// under the goal hand) shows a total early. null = show `score`.
let dncShowScore = null;
function dncScoreShown(){ return dncShowScore == null ? score : dncShowScore; }
function dncScoreHoldOff(){ dncShowScore = null; }
// r691 (owner): half the lift it was (x2 a waiting hand): 1.5, 2.5, 4.5, 8.5. Never stacked with Focus (dncBoost).
// r773: a cascade (js/cascade.js) may queue deeper than a player's five hands; the pace stops climbing at the fifth.
function dncQueuePace(){ return 1 + (Math.pow(2, Math.min(dncQueue.length, DNC_QUEUE_MAX)) - 1) / 2; }
function dncQueueFull(){ return !!danceAbortController && dncQueue.length >= ((typeof cascadeRunning === 'function' && cascadeRunning()) ? cascadeQueueMax() : DNC_QUEUE_MAX); }
// r695: the host covers the preview and is clipped to the tray's screen (nothing queued
// shows outside the tray); its one child, the anchor, sits on the live hand's first card
// and holds the strips.
function dncQueueHost(){
  let h = document.getElementById('dnc-queue');
  if(!h){ h = document.createElement('div'); h.id = 'dnc-queue'; h.innerHTML = '<div class="dnq-anchor"></div>'; }
  const sc = document.getElementById('selected-cards');
  if(sc && h.parentElement !== sc) sc.appendChild(h);
  return h;
}
const dnqAnchorEl = () => dncQueueHost().firstElementChild;
// The preview is cleared at a dance's start and end; the queue's strips are the
// one thing in it that must survive that.
function dncStageClear(stage){ if(!stage) return; [...stage.children].forEach(ch => { if(ch.id !== 'dnc-queue' && ch.id !== 'hp-ghosts') ch.remove(); });
  const ff = document.getElementById('dnc-ff'); if(ff) ff.remove(); }   // r721: the key may live on the phone's screen
// The strips live INSIDE the preview (z -1: over its glass, under its rows), anchored on
// the live hand's first card, each waiting hand further up and right, smaller and
// darker, the next hand on top. r695 (owner): never outside the tray. The host is
// clipped to the screen's inner box (the preview itself on a desktop, the strip around it
// on a phone), and the step up shrinks with the queue's depth so the deepest strip still
// starts inside it (11px a hand at most).
// r694 (owner): a waiting hand is DARKENED, not faded (DNQ_DIM, brightness by depth): the
// cards stay opaque, so a strip hides the strips behind it as a stack of cards does. A new
// strip is placed without a transition (its cards' flights aim at where it will stay);
// after that every change glides, the host too (css/dance.css), so nothing jumps.
const DNQ_DIM = [1, .5, .38, .3, .24];   // index = depth (0 = the hand in front)
const dnqDim = k => DNQ_DIM[Math.min(k, DNQ_DIM.length - 1)];
// The live hand's first card, from layout offsets (a card's pop or fall is a transform
// and moves nothing here). Falls back to the drawn rect.
function dnqAnchor(sc){
  const o = sc.querySelector('.dnc-row.hand .dnc-outer'), tr = o && o.parentElement;
  if(!o || !tr) return null;
  if(o.offsetParent === tr && tr.offsetParent === sc) return [tr.offsetLeft + o.offsetLeft, tr.offsetTop + o.offsetTop];
  const sr = sc.getBoundingClientRect(), z = sr.width / (sc.offsetWidth || 1) || 1, ar = o.getBoundingClientRect();
  return [(ar.left - sr.left) / z - sc.clientLeft, (ar.top - sr.top) / z - sc.clientTop];
}
function dncQueueLayout(){
  const h = dncQueueHost(), an = h.firstElementChild;
  const strips = [...an.children];
  if(!strips.length){ h.style.display = 'none'; return; }
  const sc = h.parentElement; if(!sc) return;
  const a = dnqAnchor(sc);
  if(a){ an.style.left = a[0] + 'px'; an.style.top = a[1] + 'px'; }
  else if(h.style.display !== 'block'){ an.style.left = '8px'; an.style.top = '10px'; }
  h.style.display = 'block';
  // The clip, in the host's own box (the preview's padding box): the screen's inner edges.
  const sr = sc.getBoundingClientRect(), z = sr.width / (sc.offsetWidth || 1) || 1;
  const scr = dnqScreen() || sc, cr = scr.getBoundingClientRect(), cs = getComputedStyle(scr);
  const px = v => parseFloat(v) || 0;
  const ox = sr.left + sc.clientLeft * z, oy = sr.top + sc.clientTop * z;
  const T = (cr.top + px(cs.borderTopWidth) * z - oy) / z, L = (cr.left + px(cs.borderLeftWidth) * z - ox) / z;
  const R = (ox + sc.clientWidth * z - (cr.right - px(cs.borderRightWidth) * z)) / z;
  const B = (oy + sc.clientHeight * z - (cr.bottom - px(cs.borderBottomWidth) * z)) / z;
  h.style.clipPath = `inset(${T.toFixed(1)}px ${R.toFixed(1)}px ${B.toFixed(1)}px ${L.toFixed(1)}px)`;
  const dy = Math.max(2, Math.min(11, ((parseFloat(an.style.top) || 0) - T - 2) / strips.length));
  const fresh = [];
  strips.forEach((s, i) => { const k = i + 1;
    if(s._dnqNew){ s._dnqNew = false; s.style.transition = 'none'; fresh.push(s); }
    s._dnqB = dnqDim(k);
    s.style.zIndex = String(10 - k);
    s.style.transform = `translate(${9 * k}px, ${(-dy * k).toFixed(1)}px) scale(${Math.max(.7, 1 - .05 * k)})`;
    s.style.filter = `brightness(${s._dnqB})`; });
  if(fresh.length){ void h.offsetWidth; fresh.forEach(s => { s.style.transition = ''; }); }
}
window.addEventListener('resize', () => dncQueueLayout());
// ── r694 (owner): A QUEUED HAND FLIES IN BEHIND ─────────────────────────────
// Its copies fly in a body-level layer of their own (one per waiting hand) whose mask
// cuts out every card in front of it: the hand that is scoring and the strips of the
// hands queued before it. In console mode the mask starts from the housing's
// (mcScreenMaskParts, js/machine-skin.js), so the copies are under the housing too.
// The holes are cut again every frame while anything flies (the cards in front pop,
// and fall when their hand is done). Holes never overlap (two crossing holes would
// cancel each other out) and every hole is kept inside the preview's screen, so
// cutting it (mask-composite exclude) can never open the housing.
let _dnqFlyN = 0, _dnqFlyRaf = 0;
function dnqScreen(){
  const land = document.getElementById('stage')?.classList.contains('landscape');
  return (!land && document.getElementById('hand-preview-area')) || document.getElementById('selected-cards');
}
function dnqFlyLayer(strip){
  if(strip._dnqLayer && strip._dnqLayer.isConnected) return strip._dnqLayer;
  const l = document.createElement('div'); l.className = 'dnq-fly';
  l.id = 'dnq-fly-' + (++_dnqFlyN);   // an id: the console skin's flier watch leaves it where it is
  l._strip = strip; strip._dnqLayer = l;
  // A later hand is further back: its layer goes under the earlier ones.
  document.body.insertBefore(l, document.querySelector('body > .dnq-fly'));
  dnqFlyMask(l);
  if(!_dnqFlyRaf) _dnqFlyRaf = requestAnimationFrame(dnqFlyTick);
  return l;
}
function dnqHoles(strip){
  const sc = document.getElementById('selected-cards'); if(!sc) return [];
  const els = [...sc.querySelectorAll('.dnc-row.hand .dnc-outer')];
  const host = strip && strip.parentElement;
  if(host) for(const st of host.children){ if(st === strip) break; els.push(...st.querySelectorAll('.dnq-slot')); }
  const scr = dnqScreen(), cr = scr && scr.getBoundingClientRect(); if(!cr) return [];
  const z = sc.getBoundingClientRect().width / (sc.offsetWidth || 1) || 1;
  const rs = [];
  els.forEach(el => { const cs = getComputedStyle(el);
    if(cs.visibility === 'hidden' || +cs.opacity < .05) return;
    const card = el.firstElementChild || el;   // the slot is taller than its card
    const r = card.getBoundingClientRect();
    // A tilted card's rect is its bounding box, bigger than the card: the hole is the card
    // itself, unturned, at its drawn size and centre (scale and turn read off the box: a
    // w x h card turned t at scale s has a box s(w cos t + h sin t) by s(w sin t + h cos t)).
    let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    const w = card.offsetWidth * z, h = card.offsetHeight * z, d = w * w - h * h;
    if(Math.abs(d) > 4){ const a = (r.width * w - r.height * h) / d, c = (r.height * w - r.width * h) / d, k = Math.hypot(a, c);
      if(a > 0 && c > -.02 && isFinite(k)){ const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        x0 = cx - w * k / 2; x1 = cx + w * k / 2; y0 = cy - h * k / 2; y1 = cy + h * k / 2; } }
    const q = v => Math.round(v * 2) / 2;
    const l = q(Math.max(x0, cr.left)), t = q(Math.max(y0, cr.top)), rr = q(Math.min(x1, cr.right)), b = q(Math.min(y1, cr.bottom));
    if(rr - l >= 1 && b - t >= 1) rs.push({ l, t, r: rr, b }); });
  // Overlapping holes (a fanned phone hand, a card mid-pop) are cut into pieces that do not
  // overlap, the same area: two crossing holes would cancel out where they cross.
  const hit = (a, c) => a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b;
  if(!rs.some((a, i) => rs.some((c, j) => j > i && hit(a, c)))) return rs;
  const xs = [...new Set(rs.flatMap(a => [a.l, a.r]))].sort((m, n) => m - n);
  const ys = [...new Set(rs.flatMap(a => [a.t, a.b]))].sort((m, n) => m - n);
  const out = [];
  for(let j = 0; j < ys.length - 1; j++){ const t = ys[j], b = ys[j + 1], my = (t + b) / 2; let run = null;
    for(let i = 0; i < xs.length - 1; i++){ const l = xs[i], r = xs[i + 1], mx = (l + r) / 2;
      if(rs.some(a => mx > a.l && mx < a.r && my > a.t && my < a.b)){ if(run && run.r === l) run.r = r; else out.push(run = { l, t, r, b }); }
      else run = null; } }
  return out;
}
function dnqFlyMask(l){
  const base = (typeof mcOn === 'function' && mcOn() && typeof mcScreenMaskParts === 'function')
    ? mcScreenMaskParts() : { layers: ['linear-gradient(#000, #000)'], sizes: ['100% 100%'], pos: ['0 0'] };
  const L = [], S = [], P = [], C = [], W = [];
  dnqHoles(l._strip).forEach(h => { L.push('linear-gradient(#000, #000)'); C.push('exclude'); W.push('xor');
    S.push(`${(h.r - h.l).toFixed(1)}px ${(h.b - h.t).toFixed(1)}px`); P.push(`${h.l.toFixed(1)}px ${h.t.toFixed(1)}px`); });
  base.layers.forEach((x, i) => { L.push(x); S.push(base.sizes[i]); P.push(base.pos[i]); C.push('add'); W.push('source-over'); });
  const key = S.join() + P.join();
  if(key === l._key) return;
  l._key = key;
  const st = l.style;
  st.webkitMaskImage = st.maskImage = L.join(', ');
  st.webkitMaskSize = st.maskSize = S.join(', ');
  st.webkitMaskPosition = st.maskPosition = P.join(', ');
  st.webkitMaskComposite = W.join(', '); st.maskComposite = C.join(', ');
}
function dnqFlyTick(){
  _dnqFlyRaf = 0;
  const ls = [...document.querySelectorAll('body > .dnq-fly')];
  ls.forEach(l => { if(!l.childElementCount){ if(l._strip) l._strip._dnqLayer = null; l.remove(); } else dnqFlyMask(l); });
  if(ls.some(l => l.isConnected)) _dnqFlyRaf = requestAnimationFrame(dnqFlyTick);
}
// A copy lands where its slot was when it took off. If the strip has moved since (a hand
// in front came forward), the card glides the rest of the way instead of jumping.
function dnqSettleSlot(slot, t){
  const n = slot.getBoundingClientRect(); if(!t || !t.width || !n.width) return;
  const k = n.width / (slot.offsetWidth || n.width) || 1;
  const dx = (t.left + t.width / 2 - n.left - n.width / 2) / k, dy = (t.top + t.height / 2 - n.top - n.height / 2) / k, sc = t.width / n.width;
  if(Math.abs(dx) < .5 && Math.abs(dy) < .5 && Math.abs(sc - 1) < .01) return;
  slot.animate([{ translate: `${dx}px ${dy}px`, scale: String(sc) }, { translate: '0 0', scale: '1' }], { duration: 180, easing: 'ease-out' });
}
// ── r694 (owner): A SCORED HAND FALLS OUT OF THE BOTTOM OF THE TRAY ─────────
// Left to right, a little apart, each with its own small tilt, accelerating, clipped at
// the screen's lower edge (its row's clip, so the queued strips poking above the tray
// are untouched). Resolves true once every card is out (false: none to drop, reduced
// motion), and leaves the row hidden in place: the next dance's dncStageClear removes
// it in the same frame it builds its own row, so the preview never collapses between.
async function dncFallOut(stage){
  const row = stage && stage.querySelector('.dnc-row.hand'); if(!row) return false;
  if(document.body.classList.contains('reduced-motion')) return false;
  const outs = [...row.querySelectorAll('.dnc-outer')].filter(o => { const cs = getComputedStyle(o); return cs.visibility !== 'hidden' && +cs.opacity > .05; });
  const scr = dnqScreen(); if(!outs.length || !scr) return false;
  const items = row.querySelector('.dnc-items') || row;
  const ir = items.getBoundingClientRect(), z = ir.width / (items.offsetWidth || 1) || 1;
  const sb = scr.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(scr).borderBottomWidth) || 0) * z;   // the inner edge
  items.style.overflow = 'visible';
  items.style.clipPath = `inset(-400px -12px ${-Math.max(0, (sb - ir.bottom) / z).toFixed(1)}px -12px)`;
  const pace = dncFF ? DANCE_CFG.ff : dncPace();
  const dur = Math.max(170, 380 / pace), stag = Math.max(18, 55 / pace);
  await Promise.all(outs.map((o, i) => { const r = o.getBoundingClientRect(), k = r.width / (o.offsetWidth || 1) || 1;
    const dy = (sb - r.top) / k + 4, dx = (fxRandom() - .5) * 10, rot = (fxRandom() - .5) * 16;
    const a = dncAnimate(o, [{ translate: '0 0', rotate: '0deg' }, { translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, rotate: `${rot.toFixed(1)}deg` }],
      { duration: dur, delay: i * stag, easing: 'cubic-bezier(.5,0,.9,.45)', fill: 'forwards' });
    return a ? a.finished.catch(() => {}) : null; }));
  row.style.visibility = 'hidden';
  return true;
}
function dncQueueStrip(entry){
  const strip = document.createElement('div'); strip.className = 'dnq-strip';
  (entry.shown || entry.toRemove).forEach(cl => { const [r, c] = cl; const card = entry.result._q.cards[cellKey(cl)]; if(!card) return;
    const slot = document.createElement('div'); slot.className = 'dnc-outer dnq-slot' + (card._isSleight && !(typeof dexCardFace === 'function' && dexCardFace(card)) ? ' dnc-turn' : '');
    const d = document.createElement('div');
    const { className, innerHTML } = renderCardAppearance(card, r, c, { revealFog: true });
    d.className = className + ' preview-card'; d.innerHTML = innerHTML;
    slot.appendChild(d); slot.style.opacity = '0';   // shown when its card lands (flyGridCardToSlot's reveal)
    strip.appendChild(slot); });
  strip._dnqNew = true;   // placed where it stays before any card aims at it (dncQueueLayout)
  dnqAnchorEl().appendChild(strip);
  return strip;
}
// A dance cut from outside a play (round end, boss, new run) drops the queue:
// every queued hand's score is already banked, so the total just lands.
// r670 (owner): THE WINNING HAND DOES NOT WAIT ITS TURN. Played while hands are
// tallying, its cards stay on the board and shake in gold (you have won) while
// every hand in front of it plays out at the skip speed (dncRequestFF, and again
// as each queued hand starts); then its finale goes on from the blast, the
// winners' shake standing in for the surrounding cards' (at least
// GOAL_JUMP_MIN_MS of it, so a queue that empties at once still reads).
const GOAL_JUMP_MIN_MS = 1000;
const GOAL_SHAKE_KF = [
  { transform:'translate(0,0) rotate(0)' },
  { transform:'translate(1.3px,-1.1px) rotate(0.8deg)' },
  { transform:'translate(-1.1px,1.3px) rotate(-0.9deg)' },
  { transform:'translate(1.1px,1px) rotate(0.6deg)' },
  { transform:'translate(-1.3px,-0.9px) rotate(-0.7deg)' },
  { transform:'translate(0,0) rotate(0)' },
];
const GOAL_GLOW_KF = [{ boxShadow:'0 0 0 0 rgba(245,192,66,0)' }, { boxShadow:'0 0 16px 5px rgba(245,192,66,0.6)' }];
let dncGoalJumpState = null;   // { t0, els, shakes, glows }
function dncGoalWaiting(){ return dncQueue.some(e => e.goal && !e.dead); }
function dncGoalJump(entry){
  const ids = new Set(entry.result._q.ids.filter(v => v != null));
  const els = [...(document.getElementById('grid')?.querySelectorAll('[data-card-id]') || [])].filter(el => ids.has(+el.getAttribute('data-card-id')));
  const glows = els.map(el => { el.style.zIndex = '20'; return el.animate(GOAL_GLOW_KF, { duration: 300, fill: 'forwards' }); });
  const shakes = els.map(el => el.animate(GOAL_SHAKE_KF, { duration: 150, iterations: Infinity, easing: 'linear' }));
  dncGoalJumpState = { t0: performance.now(), els, shakes, glows };
  dbgEvent('info', 'winning hand played over the queue: ' + (dncQueue.length - 1) + ' in front, ' + (typeof blastOn === 'function' && blastOn() ? 'blasting them' : 'skipping them'));
  if(!(typeof blastOn === 'function' && blastOn())) dncRequestFF();   // the hand on screen plays out at the skip speed (r691: or blasts, js/score-blast.js)
}
// Stops the shake; `keepGlow` leaves the winners lit for the finale's fly.
function dncGoalJumpStop(keepGlow){
  const g = dncGoalJumpState; dncGoalJumpState = null; if(!g) return null;
  g.shakes.forEach(a => { try{ a.cancel(); }catch(e){} });
  if(!keepGlow){ g.glows.forEach(a => { try{ a.cancel(); }catch(e){} }); g.els.forEach(el => { el.style.zIndex = ''; }); }
  return g;
}
function dncQueueClear(){
  dncGoalJumpStop(); dncCarryEnd();
  if(!dncQueue.length) return;
  dbgEvent('info', 'scoring queue dropped (' + dncQueue.length + ')');
  dncQueue.forEach(e => { e.dead = true; const q = e.result._q; if(q && q.strip){ q.strip.remove(); q.strip = null; } });
  dncQueue = []; dncQueueLayout();
  if(typeof updateScoreUI === 'function') updateScoreUI();
}
function dncQueueNext(){
  const e = dncQueue.shift(); if(!e) return false;
  // r694: where its cards are drawn now, before the new row moves anything: they come forward from here.
  const q = e.result._q;
  if(q && q.strip){ q.from = [...q.strip.querySelectorAll('.dnq-slot')].map(sl => sl.getBoundingClientRect()); q.fromB = q.strip._dnqB || DNQ_DIM[1]; }
  dncQueueLayout();
  playPreviewDance(e.result, e.toRemove, e.goal);
  return true;
}
// The one call playHand makes: dance now, or wait in the queue.
function dncPlayOrQueue(result, toRemove, isGoalHand){
  if(!danceAbortController){ playPreviewDance(result, toRemove, !!isGoalHand); return; }
  const ids = toRemove.map(([r,c]) => gridData[r]?.[c]?._id ?? null);
  // r732: the cards shown are the hand's cells (a pulled cell carries its card), keyed by cellKey.
  const shown = (result.handCells && result.handCells.length >= toRemove.length ? result.handCells : toRemove).map(cl => [...cl]);
  const cards = {}; shown.forEach(cl => { const k = cellCard(cl); if(k) cards[cellKey(cl)] = k; });
  result._q = { cards, ids, scoreAfter: score, preFocus: lastPreHandFocus, focus: lastCalcFocus, focusExtra: lastCalcFocusExtra || 0, strip: null, ready: null };
  // The hand's name layers are read from the board NOW (updateHandNameLabel): its cells hold other cards by the time it dances.
  if(typeof handLayersFor === 'function') { try { result._qLayers = handLayersFor(result.hand, result.handCells); } catch(e){ result._qLayers = [result.hand]; } }
  const entry = { result, toRemove: toRemove.map(rc => [...rc]), shown, goal: !!isGoalHand, dead: false };
  dncQueue.push(entry);
  dbgEvent('info', 'hand queued (' + dncQueue.length + ' waiting, tally x' + dncQueuePace() + ')');
  if(isGoalHand){ dncGoalJump(entry); return; }   // its cards stay on the board for the finale
  result._q.strip = dncQueueStrip(entry);
  dncQueueLayout();
  const gridEl = document.getElementById('grid');
  const slots = [...result._q.strip.querySelectorAll('.dnq-slot')];
  const FLY = (typeof cardFlyMs === 'function' ? cardFlyMs(400) : 400);
  const cells = entry.toRemove;
  // The whole hand lifts off at once and leaves gridData at once: nothing can
  // pick the cards a second time while their copies are in the air, and the
  // columns fall under the flight (every card falls on its own, js/card-fall.js).
  shown.forEach((cl, i) => { const card = cards[cellKey(cl)]; if(!card || !slots[i]) return;
    const gEl = dncGridCardEl(gridEl, card);
    flyGridCardToSlot(gEl, slots[i], FLY, i, undefined, 0, { queue: true });
    // The hidden original is this hand's, not the live dance's: it is not put
    // back if that dance is cut (dncRestoreHiddenGridEls).
    if(gEl){ const k = dncHiddenGridEls.indexOf(gEl); if(k >= 0) dncHiddenGridEls.splice(k, 1); }
  });
  if(typeof sfxCardPop === 'function'){ const c0 = cards[cellKey(shown[0])]; if(c0) sfxCardPop(cardColorSuit(c0)); }
  const live = cells.filter(([r,c], i) => gridData[r]?.[c] && gridData[r][c]._id === ids[i]);
  if(live.length) removeAndFall(live, 'play');
  result._q.ready = wait(FLY + 60);   // the strip's dance waits for the copies to land
}

// r772: the order score chips leave in. Adds commute, so a run of adds between two
// multiplies may be played in any order without changing a number; a multiply is
// never moved. Within such a run: whatever has no tray tile (the card itself) first,
// then tiles by their place on screen, left to right ('ltr') or right to left
// ('rtl'). 'emit' leaves the order the score was worked out in.
function dncOrderAdds(list, elOf, evOf){
  const mode = TALLY_CFG.order;
  if(mode !== 'ltr' && mode !== 'rtl') return list;
  const isAdd = x => { const e = evOf(x); return e && (e.op === 'pip+' || e.op === 'mult+') && !e.prime; };
  const key = x => { const el = elOf(x); if(!el) return -Infinity;
    const r = el.getBoundingClientRect(); if(!r.width) return Infinity;
    const cx = r.left + r.width / 2; return mode === 'rtl' ? -cx : cx; };
  for(let i = 0; i < list.length;){
    if(!isAdd(list[i])){ i++; continue; }
    let j = i; while(j < list.length && isAdd(list[j])) j++;
    if(j - i > 1){
      // Compared, not subtracted: -Infinity - -Infinity is NaN. Ties keep their own order.
      const run = list.slice(i, j).map((x, n) => ({ x, n, k: key(x) })).sort((a, b) => (a.k === b.k ? a.n - b.n : a.k < b.k ? -1 : 1));
      for(let n = 0; n < run.length; n++) list[i + n] = run[n].x;
    }
    i = j;
  }
  return list;
}
async function playPreviewDance(result, toRemove, isGoalHand = false){
  // "Did this hand interrupt another?" - true if a dance is still live, OR if one
  // was cut microseconds ago by the caller (playHand does exactly that).
  // Was this hand played ON TOP of another? Two separate questions, and the code
  // used to conflate them:
  //   - is a dance still on screen        -> we owe the outgoing hand a handoff
  //   - is the player BURSTING            -> how much of this hand we may skip
  // Burst depth used to be derived from the first, which is why a hand could
  // "fast-play" for no visible reason. A skipped dance is SHORT but still has a
  // tail (merge, throw, climb, settle), so the next hand almost always arrived
  // while danceAbortController was non-null and inherited the depth - once you
  // entered skip mode you stayed in it. And cancelDance() stamps dncCutAt for
  // cuts with no successor at all (round end, a boss firing, startGame), so a
  // hand played just after one of those inherited a burst it never earned.
  // Depth now comes from how fast hands are actually being SUBMITTED.
  const outgoing = !!danceAbortController || (performance.now() - dncCutAt) < DNC_CUT_WINDOW;
  const sinceLastHand = performance.now() - _dncLastHandAt;
  _dncLastHandAt = performance.now();
  const preDisplay = _scoreDisplayed();             // score number shown right now (mid-climb)
  _lastDanceStart = performance.now();
  // How deep into a burst are we? Only a hand submitted inside DNC_BURST_WINDOW of
  // the previous one continues the burst; anything slower starts a fresh count, so
  // the depth self-heals the moment the player stops hammering.
  dncChain = (sinceLastHand < DNC_BURST_WINDOW) ? dncChain + 1 : 0;
  const chain = dncChain;
  // Third hand of a burst and beyond: no fly-in, no card beats. Straight to the
  // fuse and the throw. A goal hand always plays in full - it ends the round.
  // r661: a play no longer cuts the dance in front of it (the scoring queue), so a burst skips
  // no beats; every hand plays out, faster. Overdrive keeps its own fast hands (r571).
  const skipBeats = (typeof overdriveFastHand === 'function' && overdriveFastHand()) && !isGoalHand;
  const outHandScore = _dncOutHandScore;            // the hand we are cutting short
  _dncOutHandScore = result.finalScore || 0;
  dncCutAt = -1e9;                                  // consumed - one handoff per cut
  cancelDance();
  const ctrl = new AbortController(); danceAbortController = ctrl; const sig = ctrl.signal;
  const myGen = ++dncGen; // this dance's generation; if it's superseded, its abort handler stays silent
  // r659: what this dance owes the board (paid at its removal sites, or by the play that cuts it)
  // r661: a hand from the scoring queue carries its own cards, score and Focus (result._q,
  // captured when it was played: the cells hold other cards by now and the globals moved on).
  const _q = result._q || null;
  const cardOf = cl => cl[2] || (_q && _q.cards[cellKey(cl)]) || gridData[cl[0]]?.[cl[1]];   // r732: a pulled cell carries its card
  if(_q && isGoalHand){   // its cells may have shifted under the falls since it was played
    const _byId = id => { if(id == null) return null; for(let r=0;r<gridRows;r++) for(let c=0;c<gridCols;c++) if(gridData[r]?.[c]?._id === id) return [r,c]; return null; };
    toRemove = toRemove.map((rc, i) => _byId(_q.ids[i]) || rc);
    if(typeof svGoalCells !== 'undefined' && svGoalCells) svGoalCells = toRemove.map(rc => [...rc]);
  }
  dncPendingRemove = (isGoalHand || _q) ? null : { gen: myGen, cells: toRemove.map(([r,c])=>[r,c]), ids: toRemove.map(([r,c])=>(gridData[r] && gridData[r][c]) ? gridData[r][c]._id : null) };
  dncGoalLive = isGoalHand;   // holds the grid-screen HUD swap back while the tally plays (r310)
  dncResetFF(); dncSettleBlast(); resetParticleStep();
  // Portrait shares one strip between Knacks and the hand preview, and this dance
  // draws into the preview - so make sure the preview is the visible half before
  // any card flies at it. No-op in landscape. (see js/portrait-panel.js)
  if (typeof portraitDanceBegin === 'function') portraitDanceBegin();
  // Ordinary hands fast-forward to a legible ~3× by default; the goal hand plays full.
  // The Scoring speed setting applies to the goal hand too (r220). It was pinned at
  // 1x there on the grounds that the finale should play in full - but the setting is
  // a 0.5x-16x slider now, and a player who has set 8x has said what they want to
  // watch. Having the one hand that ends the round ignore them reads as a stall,
  // not as ceremony.
  dncSpeed = DANCE_CFG.norm || 1;
  dncResetAccel();          // each hand winds itself up from its own base pace
  dncResetBlips();          // ...and from its own base particle size
  dncClearAnims();
  const aborted = () => sig.aborted;
  const dwait = ms => dncWait(dncFF ? Math.max(6, ms/DANCE_CFG.ff) : Math.max(6, ms/dncPace()));
  // ── Interrupt handoff: resolve the just-cut previous hand's score (visual only, grid untouched). ──
  // The outgoing hand's total ALWAYS lands here, one way or another. Previously this only ran for
  // the non-default 'ff'/'resolve' modes and was skipped by the spam valve, so on rapid chaining the
  // score display sat on a stale mid-climb number until the *next* completed dance reached its own
  // score climb (which happens only after the fly-in + the whole card-beat phase - seconds later).
  // That was the "score doesn't update until a hand finishes animating" bug.
  //
  // The handoff now runs CONCURRENTLY with this hand's fly-in rather than blocking before it: the
  // incoming cards float into the preview while the outgoing hand's score rushes up behind them,
  // and the new hand's own beats don't start until that count-up has landed (awaited below).
  let handoffPromise = null;
  if(outgoing){
    const endpoint = Math.max(0, score - (result.finalScore||0)); // the outgoing hand's final total
    handoffPromise = danceHandoffToScore(chain >= 2 ? 'snap' : 'rush', outHandScore, preDisplay, endpoint, sig);
  }

  const { hand, handCells, finalScore } = result;
  const preHandFocus = _q ? _q.preFocus : lastPreHandFocus;   // FOCUS multiplier when this hand STARTED scoring
  const targetFocus = _q ? _q.focus : lastCalcFocus;       // FOCUS multiplier AFTER this hand's Focus (what actually scored it)
  const targetFocusExtra = _q ? _q.focusExtra : (lastCalcFocusExtra || 0); // extra applications (Phoenix / Kaleidoscope, r343) - captured NOW, the global is overwritten by speculative calcScores
  // r708 (owner): the FOCUS chip shows ONE application's multiplier; each extra application
  // is a staggered copy of it in the tray, spent one by one onto the MULT tray at the fuse.
  const focusApplies = 1 + targetFocusExtra;
  const focusOne = focusApplies > 1 ? Math.round(Math.pow(targetFocus, 1 / focusApplies) * 1000) / 1000 : targetFocus;
  const _fmtFocus = f => '×' + (f % 1 === 0 ? f : f.toFixed(2).replace(/0$/, ''));
  // Seed the FOCUS box to the hand's starting multiplier immediately (before the fly-in), so the
  // box reads the pre-hand value throughout the card phase and only beats up to targetFocus later.
  { const _fEl = document.getElementById('focus-val'); if(_fEl) _fEl.textContent = _fmtFocus(preHandFocus); }
  const scoreAfter = _q ? _q.scoreAfter : score, scoreBefore = scoreAfter - finalScore;
  // r696: while the rising score owns the box (js/score-rise.js) the dance leaves it alone.
  const _riseOwns = () => typeof scoreRiseOwns === 'function' && scoreRiseOwns();
  if(!_riseOwns()) dncShowScore = scoreBefore;   // r670: the box shows this hand only as the climb reaches it
  const levelScale = levelPipScale();
  const base = HAND_BASE[hand] || { pips:0, mult:1 };
  const basePips = Math.round(handBasePips(hand) * levelScale), baseMult = handBaseMult(hand, handCells.length);

  // Grid feedback for the goal hand is the WIN FINALE below (jitter → explode →
  // fly), which runs before the tally. Normal hands fly into the preview further down.
  const gridEl = document.getElementById('grid');

  // ── The scoring TIMELINE (r197) ──
  // calcScore hands back an ORDERED list of everything that happened and when, so
  // the dance no longer has to guess which Trick belonged to which card. Replaying
  // it against a running pip/mult pair reproduces the real total exactly (verified
  // over 10,000 scored hands), which is what lets a Trick pay out at its own moment
  // instead of being banked into an end-of-hand lump.
  // r399: playHand banks the ledger it scored with; re-scoring here ran after the
  // streak/run/hand counters had already advanced and animated the wrong hand.
  let contrib, _ledger;
  if (result && result._bankLedger && result._bankContrib) { contrib = result._bankContrib; _ledger = result._bankLedger; }
  else { const savedPFM = lastPreFocusMult; contrib=[]; _ledger={}; calcScore(hand, handCells, contrib, _ledger); lastPreFocusMult = savedPFM; }
  const timeline = _ledger.timeline || [];
  const fmtM = m => (m%1===0)?m:m.toFixed(1);
  // Cells in SCORING order (the timeline's card indices point here). Since r553
  // scoring order IS selection order; the helper stays so the two never drift.
  const scoreCells = (typeof scoringOrderCells === 'function') ? scoringOrderCells(handCells) : handCells.slice();
  const repsByCard = (_ledger.cards||[]).map(c=>c.reps||1);
  // r234: THE PREVIEW IS LAID OUT IN SCORING ORDER, not selection order.
  //
  // It used to be built from handCells (the order you tapped) while the tally
  // walked scoreCells (row-major, reading order), so the beats hopped about the
  // strip and a hand read as scoring in no order at all. Laying the strip out in
  // scoring order makes the tally run left to right, and it answers BOTH halves
  // of the ask for free: scoringOrderCells returns selection order when the
  // Selection Scoring knack is owned, so on that loadout the strip is in the
  // order the cards were picked - which is exactly the order they then score in.
  //
  // With the two lists in step, a timeline card index IS its slot index.
  const previewCells = scoreCells;
  const slotOf = si => si;

  // Walk the timeline into STEPS: one per card (replayed `reps` times) and one per
  // hand-level event. This is the running order of the whole tally.
  const steps = [];
  for(let i=0;i<timeline.length;){
    const ev = timeline[i];
    if(ev.card >= 0){ const ci=ev.card, start=i;
      while(i<timeline.length && timeline[i].card===ci) i++;
      steps.push({ kind:'card', card:ci, slot:slotOf(ci), reps:repsByCard[ci]||1, events:timeline.slice(start,i) });
    } else { steps.push({ kind:'hand', event:ev, prime: !!ev.prime }); i++; }
  }
  // Every entity that will fire. Nothing is charged here - an entity stays
  // perfectly still until its own event lands.
  //
  // THE SNAPSHOT IS A CACHE, NOT THE ANSWER (r304). It used to be resolved once
  // here and read straight out at fire time, and a tray chip does not survive the
  // hand: `renderTrickTray()` rebuilds `#trick-tray-list`'s children wholesale and
  // is called DURING a hand by the cooldown/prime bookkeeping in play-hand.js and
  // scoring.js, by boss-effects, by card-states and by hallmark. The element
  // cached up here is then detached, `getBoundingClientRect()` reads {0,0,0,0},
  // and every Trick particle for the rest of that hand flew from the TOP-LEFT
  // CORNER OF THE SCREEN - measured, both orientations, from the first entity
  // payout of the hand onward. It is far more obvious in portrait, where the tray
  // is at the bottom of the screen, which is why it reads as a mobile bug.
  //
  // Chasing the call sites would not fix it - the tray is entitled to repaint
  // mid-hand. So `dncEntEl` re-queries whenever what it holds is no longer usable,
  // and that also puts the charge/pop back on the live chip, which had been
  // styling a detached node for just as long.
  const elById = {};
  const entityEls = [];
  const dncEntEl = ev => {
    if(!ev || ev.id === '_card') return null;
    const cached = dncUsable(elById[ev.id]);
    if(cached) return cached;
    const el = danceEntityEl(ev.source, ev.id);
    elById[ev.id] = el || null;
    // Cleanup (dncRealEls / the jitter sweep below) has to know about the element
    // that actually got the class, not the one that was here when the hand began.
    if(el && !entityEls.includes(el)){ entityEls.push(el); dncRealEls.push(el); }
    return el;
  };
  timeline.forEach(ev => {
    if(ev.id === '_card') return;
    if(elById[ev.id] !== undefined) return;
    const el = danceEntityEl(ev.source, ev.id);
    elById[ev.id] = el || null;
    if(el) entityEls.push(el);
  });

  // ── Stage: render ONLY the played cards into the dedicated hand-preview slot. ──
  // Tricks/Knacks animate on their REAL tray/rack elements (not copies), so the slot
  // keeps its normal size and never covers the UI below it, and the physical trick
  // rack is what actually rattles/releases.
  // Freeze the hand-type label for the length of the tally (r234). render() runs
  // several times below with the selection already cleared, and each one would
  // otherwise blank it.
  // Stamp THIS hand's name on first: a hand submitted while the previous tally was still
  // running inherits that tally's hold, and with it the previous hand's label (r401).
  if(typeof updateHandNameLabel==='function') updateHandNameLabel(result, true);
  if(typeof holdHandNameLabel==='function') holdHandNameLabel(true);
  const stage=document.getElementById('selected-cards'); stage.classList.add('dnc-active'); dncStageClear(stage);   // r661: the queue's strips stay
  const mkRow=(label,extra)=>{ const row=document.createElement('div'); row.className='dnc-row'+(extra?(' '+extra):'');
    const l=document.createElement('div'); l.className='dnc-lab'; l.textContent=label;
    const items=document.createElement('div'); items.className='dnc-items';
    row.appendChild(l); row.appendChild(items); stage.appendChild(row); return items; };
  const handItems=mkRow('','hand');   // no caption (r333) - the hand-name chip beside the cards is the label now
  const handTrack=document.createElement('div'); handTrack.className='dnc-track'; handItems.appendChild(handTrack);
  // Reuse the SAME grid-accurate markup the hand preview uses (renderCardAppearance), so cards
  // don't visually change when the dance starts (and the fly-in clone lands as an identical card).
  // Wrapped in .dnc-outer for the two-layer activation animation; sized by #selected-cards'
  // --card-w/--card-h; appended into the .dnc-track so large hands can scroll sideways as they score.
  const cardEls=previewCells.map(cl=>{ const [r,c]=cl; const card=cardOf(cl);
    const outer=document.createElement('div'); outer.className='dnc-outer'+(card._isSleight && !(typeof dexCardFace === 'function' && dexCardFace(card))?' dnc-turn':'');   // r741: a Dexterous Sleight is a card; r503: a Sleight stands up (css/dance.css)
    const d=document.createElement('div');
    const { className, innerHTML } = renderCardAppearance(card, r, c, { revealFog: true });
    d.className=className+' preview-card'; d.innerHTML=innerHTML;
    outer.appendChild(d); handTrack.appendChild(outer); return d; });
  // Portrait sizes its preview cards to the strip, and overlaps them if the hand
  // is too wide to fit. Must run BEFORE the fly-in - flyGridCardToSlot measures
  // each slot's rect to land the clone on it.
  if (typeof fitPortraitPreviewCards === 'function') fitPortraitPreviewCards();
  dncQueueLayout();   // r661: the queue's strips anchor on this hand's first card
  if (typeof hgNote === 'function') { hgNote(); handGhostSync(); }   // r897: the Hand Limit's outlines sit under this row
  dncRealEls = entityEls.slice();
  // Every hand gets SPEED UP / SKIP in the preview, live from its first frame (owner;
  // r280 gave the goal hand alone a SKIP).
  dncMountFF(stage);
  dncCarryApply();   // r734: SPEED UP / SKIP pressed earlier in this burst holds for this hand too
  // Settings -> Skip (r380). The SAME dance at the skip speed - dncRequestFF is
  // the goal hand's own SKIP, which lands the same numbers in the same order.
  if (typeof skipOn === 'function' && (skipOn('scoring') || (isGoalHand && skipOn('finale')))) dncRequestFF();
  if (!isGoalHand && dncGoalWaiting() && !(typeof blastOn === 'function' && blastOn())) dncRequestFF();   // r670: a winning hand is waiting behind this one (r691: it blasts instead)

  if(isGoalHand){
    // ── WIN FINALE (runs BEFORE the tally) ──
    // The cards AROUND the winning hand jitter for ~2s, then explode gently
    // outward while the winning cards fly up into the preview slots. The score
    // number stays at its pre-hand value - the tally below does the counting.
    const winIds = new Set((_q ? _q.ids : handCells.map(([r,c]) => gridData[r]?.[c]?._id)).filter(v=>v!=null));
    const gridCards = [...(gridEl?.querySelectorAll('[data-card-id]')||[])];
    const winEls=[], loseEls=[];
    gridCards.forEach(el => { (winIds.has(+el.getAttribute('data-card-id')) ? winEls : loseEls).push(el); });
    gridCards.forEach(el => { el.classList.remove('score-pop-h','score-pop-d','score-pop-c','score-pop-s'); el.style.animation='none'; });
    // Keep the preview EMPTY during the jitter/explosion - the dnc-cards only
    // appear when the winners physically fly in (step 3 reveals each slot).
    cardEls.forEach(d=>{ const o=d.parentElement; if(o) o.style.opacity='0'; });
    // r670: played over the scoring queue, the winners have been shaking since the play (dncGoalJump).
    const jumped = dncGoalJumpState;
    // Winners: a gentle gold glow marks them while the rest jitter.
    winEls.forEach(el => { if(jumped && jumped.els.includes(el)) return; el.style.zIndex='20'; el.animate(GOAL_GLOW_KF, {duration:400, fill:'forwards'}); });
    if(jumped){
      // They keep shaking to GOAL_JUMP_MIN_MS, then the finale goes on from the blast.
      const left = GOAL_JUMP_MIN_MS - (performance.now() - jumped.t0);
      if(left > 0) await Promise.race([wait(left), dncFFSignal()]);
      dncGoalJumpStop(true);
      if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    } else {
      // 1) Surrounding cards jitter for ~2s.
      const jitters = loseEls.map(el => el.animate(GOAL_SHAKE_KF, {duration:150, iterations:14, easing:'linear'})); // ~2.1s
      await Promise.race([wait(2000), dncFFSignal()]);
      if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
      jitters.forEach(a=>{ try{ a.cancel(); }catch(e){} });
    }
    // 2) Surrounding cards BLAST OUT AND COME BACK (r280 - see WIN_BLAST_CFG).
    //    Out along the ray from the board's centre, a beat at the apex, then
    //    home to the cell they left. Nearest the centre goes first and lands
    //    first, so the board empties outward and fills back inward.
    //    A fast forward taken during the jitter skips the blast outright rather
    //    than starting one and cancelling it a frame later.
    if(!dncFF && !dncSkipReq){
      sfxWinExplode();
      const C = WIN_BLAST_CFG;
      // dncPace() IS the Scoring speed setting at this point, which is why the
      // trip can track the slider without reading it: the accel only bumps on
      // payout ticks (dncBumpAccel has ONE call site, in the particle launcher)
      // and every one of those is in the tally, which has not started yet.
      // The stagger scales with it too - left flat it would dominate the trip
      // at high speeds instead of merely sequencing it.
      const bPace = dncPace() || 1;
      const bStag = C.stagger / bPace;
      let   bDur  = (C.dur + C.perCard * handCells.length) / bPace;
      // SURVIVAL AND FLOW OPEN THE PICK THE MOMENT THE FLY-IN LANDS (r385), and
      // the pick takes #grid over - so a card still on its way home is wiped off
      // the board mid-flight. Owner: "the cards start their return post explosion
      // but they get cut off by the options coming into view. speed up the return
      // so it can finish before the options come up." The whole trip, stagger
      // included, is squeezed inside the fly-in's own wait (the await below).
      if(survivalActive() && (!(typeof bossWinPending!=='undefined' && bossWinPending)
          || (typeof flowBossWinTakesChain==='function' && flowBossWinTakesChain()))){
        const flyWait = 140 + previewCells.length*100 + 460 + 220;   // GF_LEAD + n*GF_STEP + GF_DUR + 220
        const fit = flyWait - 60 - Math.max(0, loseEls.length-1) * bStag;
        bDur = Math.max(420, Math.min(bDur, fit));
      }
      const gr = gridEl.getBoundingClientRect(); const cx=gr.left+gr.width/2, cy=gr.top+gr.height/2;
      dncBlast = loseEls.map(el => {
        const r=el.getBoundingClientRect(); let ax=(r.left+r.width/2)-cx, ay=(r.top+r.height/2)-cy;
        const len=Math.hypot(ax,ay)||1;
        return { el, ax:ax/len, ay:ay/len, d:len };
      }).sort((a,b)=>a.d-b.d).map((row,i) => {
        const dist=C.dist+fxRandom()*C.distVar, rot=(fxRandom()*2-1)*C.spin;
        const out=`translate(${row.ax*dist}px,${row.ay*dist}px) rotate(${rot}deg) scale(${C.scale})`;
        const home='translate(0,0) rotate(0) scale(1)';
        row.el.style.zIndex='30';
        return { el: row.el, anim: row.el.animate([
          { transform:home, opacity:1,      offset:0,        easing:C.outEase },
          { transform:out,  opacity:C.fade, offset:C.outAt,  easing:'linear' },
          { transform:out,  opacity:C.fade, offset:C.holdAt, easing:C.backEase },
          { transform:home, opacity:1,      offset:1 },
        ], { duration:bDur, delay:i*bStag, fill:'both' }) };
      });
      // The blast outlives the await below at ordinary speeds (the tally starts
      // while the last cards are still coming home, which is the intent), so the
      // release is hung off the animations themselves rather than off the step.
      // A cancelled animation REJECTS `finished`, hence the catch - that is the
      // fast-forward path arriving here.
      const _blast = dncBlast;
      Promise.all(_blast.map(b => b.anim.finished.catch(()=>{}))).then(()=>{ if(dncBlast===_blast) dncSettleBlast(); });
      dncFFRegister(dncSettleBlast);
    }
    // 3) As the blast happens, the winning cards fly up into the preview slots
    //    (reveals each slot's dnc-card, same handoff normal hands use).
    const GF_LEAD=140, GF_STEP=100, GF_DUR=(typeof cardFlyMs==='function' ? cardFlyMs(460) : 460);   // r468: the fly look may take longer
    const flyQueue=[];
    previewCells.forEach((cl,i)=>{ const card=cardOf(cl); if(!card) return;
      const gEl=dncGridCardEl(gridEl, card);
      const slot=cardEls[i].parentElement;
      const go = dur => { if(aborted()) return; flyGridCardToSlot(gEl, slot, dur, i); };
      if(dncFF || dncSkipReq){ go(0); return; }         // already skipping: straight into the slot
      const entry={ go };
      entry.t=setTimeout(()=>{ const k=flyQueue.indexOf(entry); if(k>=0) flyQueue.splice(k,1); go(GF_DUR); }, GF_LEAD + i*GF_STEP);
      flyQueue.push(entry);
    });
    // A fast forward flushes whatever has not left the board yet; a clone already
    // in the air is cut short by flyGridCardToSlot's own registered cut.
    dncFFRegister(()=>{ flyQueue.splice(0).forEach(e=>{ clearTimeout(e.t); e.go(0); }); });
    await Promise.race([wait(GF_LEAD + previewCells.length*GF_STEP + GF_DUR + 220), dncFFSignal()]);
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    // Only the WINNERS leave the board - they are in the preview now. The rest of
    // the board stays exactly where it is, under the tally, and goes out in the
    // round-end fall (showLevelUpScreen_fallOnly), which is also where the deck
    // accounting for every card - winners included - still happens.
    //
    // That is why clearLineMarkers() is NOT called here any more: the marked
    // row/column lines belong to a board that has not left yet. The fall drops
    // them at the same moment it drops the cards.
    winEls.forEach(el => el.remove()); dncHiddenGridEls=[];
    // `animation:'none'` was written inline on every card above to kill a
    // lingering score-pop. dncSettleBlast takes it back off the cards it
    // animated, but a fast forward taken during the jitter means there was no
    // blast to settle - so the cards that stay on the board get it cleared here
    // too, or their own CSS animations are dead for the rest of the round.
    loseEls.forEach(el => { el.style.animation=''; });
    // Survival: open the pick-of-three NOW (right of the preview), so the score
    // count-up below runs alongside it - the player can watch the tally or start
    // picking a bonus. (In survival the deck accounting happens in survivalDealNext.)
    // (Not on a boss win - that hand ends in the PRIZE grid via bossSettleWin,
    // and a pick opened here would fight it for the screen.)
    // FLOW's boss win (r409) takes this same beat: the boss settles here and its
    // reward chain (celebration -> count -> prize grid first) plays where a goal
    // clear's would, so the order of the animation is the ordinary one.
    const _flowBossChain = typeof flowBossWinTakesChain==='function' && flowBossWinTakesChain();
    if(survivalActive() && (_flowBossChain || !(typeof bossWinPending!=='undefined' && bossWinPending))){
      if(_flowBossChain) bossSettleWinFlow();
      else survivalShowPick();
      // THE TALLY WAITS FOR THE CHAIN'S COUNTER (r376). Owner: "the cards
      // should explode out and fly to the preview, then BEFORE they start to
      // dance, the level up thing appears and quite loudly does its animation.
      // Then the card preview can resume once the options start appearing."
      // flowrIntroWait() is null unless a multi-reward chain is arming, so the
      // ordinary pick-of-three path awaits nothing and is byte-identical.
      if(typeof flowrIntroWait==='function'){
        const _intro = flowrIntroWait();
        if(_intro){
          await Promise.race([_intro, dncFFSignal()]);
          if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
        }
      }
    }
  } else if(skipBeats){
    // ── Third hand of a burst: no fly-in. The cards leave the board immediately
    //    and the preview keeps whatever it already shows; the only thing this
    //    hand still owes the player is its fuse and its throw at the score. ──
    cardEls.forEach(d=>{ const o=d.parentElement; if(o) o.style.opacity=''; });
    if(typeof sfxFlipShuffle==='function') sfxFlipShuffle();
    dncLeaveBoard(myGen); dncHiddenGridEls=[];
  } else if(_q && _q.strip){
    // ── r661: the hand waited in the queue. Its cards are in the darkened strip behind the
    //    preview; they come forward into their slots (the strip is gone from then on). ──
    // r694 (owner): the SAME cards come forward: the row's cards take over from the strip's
    // in one frame, where the strip drew them (dncQueueNext measured that before this row
    // moved anything) and as dark, then slide the little way to their slots as the
    // darkening goes. Never faded out and back in.
    cardEls.forEach(d=>{ const o=d.parentElement; if(o) o.style.opacity='0'; });
    if(_q.ready) await Promise.race([_q.ready, wait(2500), dncFFSignal()]);
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    const MOVE = Math.max(180, 380/dncPace());
    const stripSlots = [..._q.strip.querySelectorAll('.dnq-slot')];
    const froms = (_q.from && _q.from.length === stripSlots.length) ? _q.from : stripSlots.map(sl => sl.getBoundingClientRect());
    const b0 = _q.fromB || _q.strip._dnqB || DNQ_DIM[1];
    cardEls.forEach((d,i)=>{ const o=d.parentElement; if(!o) return; o.style.opacity='';
      const from = froms[i], to = o.getBoundingClientRect();
      if(!from || !from.width || !to.width) return;
      const z = to.width / (o.offsetWidth || to.width) || 1;
      const dx=(from.left+from.width/2-to.left-to.width/2)/z, dy=(from.top+from.height/2-to.top-to.height/2)/z, sc=from.width/to.width;
      dncAnimate(o, [{ translate:`${dx}px ${dy}px`, scale:String(sc), filter:`brightness(${b0})` }, { translate:'0 0', scale:'1', filter:'brightness(1)' }], { duration: MOVE, easing:'cubic-bezier(.3,.7,.4,1)' });
    });
    _q.strip.remove(); _q.strip=null; dncQueueLayout();
    await wait(MOVE); if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    if(typeof sfxFlipShuffle==='function') sfxFlipShuffle();
  } else {
    // ── Normal hand: the selected grid cards physically fly into their preview slots. ──
    const FLY_STAGGER=95/(dncFlyPace()*(dncFocusPace||1)), FLY_DUR=(typeof cardFlyMs==='function' ? cardFlyMs(400) : 400)/dncFlyPace();   // r862: not the Scoring speed setting   // r491: cardFlyMs already holds Focus   // r468: the fly look may take longer
    cardEls.forEach(d=>{ const o=d.parentElement; if(o) o.style.opacity='0'; });
    // r661: every copy is made now and the board lets the cards go NOW (they are out of
    // gridData before the first copy lands; the columns fall under the flight). The
    // flights themselves still leave one after another.
    previewCells.forEach((cl,i)=>{ const card=cardOf(cl); if(!card) return;
      const gEl=dncGridCardEl(gridEl, card);
      const slot=cardEls[i].parentElement;
      flyGridCardToSlot(gEl, slot, FLY_DUR, i, undefined, i*FLY_STAGGER);
      setTimeout(()=>{ if(!aborted() && typeof sfxCardPop==='function') sfxCardPop(cardColorSuit(card)); }, i*FLY_STAGGER);
    });
    dncLeaveBoard(myGen); dncHiddenGridEls=[];
    // A skip lands the copies at once (their registered cut), so the wait goes with it.
    await Promise.race([wait(previewCells.length*FLY_STAGGER + FLY_DUR), dncFFSignal()]);
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    if(typeof sfxFlipShuffle==='function') sfxFlipShuffle();
  }

  // The outgoing hand's score count-up ran alongside the fly-in above; make sure it has
  // fully landed before this hand starts adding its own beats on top.
  if(handoffPromise){
    await handoffPromise;
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
  }

  // ── Score boxes ──
  const pipsEl=document.getElementById('pips-val'), multEl=document.getElementById('mult-val'),
        focusEl=document.getElementById('focus-val'), scoreEl=document.getElementById('score-total-num');
  const pipsBox=document.getElementById('pips-box'), multBox=document.getElementById('mult-box');
  // Seed from the LEDGER, not from the local basePips/baseMult: those are the
  // primary hand's ladder alone, while the ledger's base also folds in Amplifier
  // and any layered hand's base - neither of which goes through the ledger as an
  // event, because both are part of what the hand is worth before anything fires.
  let rp = (typeof _ledger.basePips === 'number') ? _ledger.basePips : basePips;
  let rm = (typeof _ledger.baseMult === 'number') ? _ledger.baseMult : baseMult;
  if(pipsEl) pipsEl.textContent=fmtBig(rp); if(multEl) multEl.textContent=fmtBig(rm, v => (v%1===0)?String(v):v.toFixed(1));   // r806: letters from 100k
  if(focusEl) focusEl.textContent=_fmtFocus(preHandFocus);   // FOCUS starts at the hand's pre-scoring multiplier
  // Did this hand's own Focus change the multiplier? Answered here so the beat
  // below and the settle further down agree on it.
  const focusActive = (targetFocus > 1 || targetFocus !== preHandFocus);
  await dwait(DANCE_CFG.tickRest); if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }

  // ── FOCUS FIRST (r221) ──
  // The Focus this hand earned - its complexity, how fast it was played, and any
  // Trick that hands out Focus - is generated in `playHand` BEFORE scoring, and it
  // multiplies THIS hand. The dance said the opposite: the chip sat at the
  // pre-hand value through the whole tally and only climbed at the very end,
  // which reads as "that multiplier applies to the NEXT hand". It is the same
  // number either way; only when the player is told it changed.
  //
  // So the chip settles on the multiplier this hand is actually being scored with
  // before a single card scores, and the rest of the tally runs underneath a
  // FOCUS box that is already telling the truth.
  if(typeof pmfFocusCopiesClear==='function') pmfFocusCopiesClear();
  if(focusActive){
    if(focusEl) focusEl.textContent=_fmtFocus(focusOne);
    const fb=document.getElementById('focus-box'); if(fb){ fb.classList.remove('focus-beat'); void fb.offsetWidth; fb.classList.add('focus-beat'); }
    if(typeof updateFocusMultReadout==='function') updateFocusMultReadout(true);
    if(typeof sfxFocusBeat==='function') sfxFocusBeat();
    // The multiplier applied AGAIN (Phoenix / Kaleidoscope, r343): a second, quicker
    // thump right behind the first - the prime's heartbeat idea - with the focus
    // sound doubled, one per extra application.
    // r571 (owner): each extra application is a BIGGER beat with its own rising
    // sound (sfxFocusAgain(k), a tone up per application), on the box and the bar.
    for (let _fk = 0; _fk < targetFocusExtra; _fk++) {
      await dwait(240); if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
      const fb2=document.getElementById('focus-box'); if(fb2){ fb2.classList.remove('focus-beat','focus-beat-big'); void fb2.offsetWidth; fb2.classList.add('focus-beat-big'); }
      const fw2=document.getElementById('focus-meter-wrap'); if(fw2){ fw2.classList.remove('beat-big'); void fw2.offsetWidth; fw2.classList.add('beat-big'); }
      if(typeof pmfFocusCopyAdd==='function') pmfFocusCopyAdd(_fk + 1);   // r708: one copy per extra application
      if(typeof sfxFocusAgain==='function') sfxFocusAgain(_fk + 1); else if(typeof sfxFocusBeat==='function') sfxFocusBeat();
    }
    await dwait(DANCE_CFG.tickRest); if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
  }

  // ── THE TALLY - one ordered walk of the timeline ──
  // Every entity is STILL until its own event fires. There is no charge-up phase
  // and no end-of-hand lump: a Trick that triggers off the third card pops when
  // the third card pops, and a whole-hand Trick pops on its own afterwards. The
  // running chips apply each event with its real scope and rounding, so what the
  // player watches IS the arithmetic rather than an illustration of it.
  //
  // Large hands overflow the clipped viewport: as each card scores, slide the track
  // left so the current card stays in view and the hidden cards get revealed.
  const needScroll = handTrack.scrollWidth > handItems.clientWidth + 2;
  const maxScroll  = Math.max(0, handTrack.scrollWidth - handItems.clientWidth);

  // THE REST AFTER A STEP IS DECIDED BY THE STEP THAT FOLLOWS IT (r296), because
  // the walk is written "fire, then rest" - so the only way to land a prime right
  // behind the beat in front of it is to cut the rest that beat was about to take.
  // Consecutive primes each shorten the gap before them, and the first ordinary
  // step after the run takes a full tickRest, which is the pace resuming.
  // r781: each further prime of one Trick plays twice as fast as the one before it (buh, b-buh, b-b-buh).
  const primeK = st => Math.max(1, (st && st.event && st.event.primeN) || 1);
  const restAfter = si => (steps[si+1] && steps[si+1].prime) ? Math.max(18, DANCE_CFG.primeRest / Math.pow(2, primeK(steps[si+1]) - 1)) : TALLY_CFG.beat;
  // ── THE LANDING QUEUE (r826, owner: "the beats can continue while the chip sits") ──
  // The walk used to wait for every chip of a step to land before the next step fired,
  // so a longer sit made every beat longer. Now a step fires, rests TALLY_CFG.beat and
  // the next one fires, while the chips already out are still sitting or in the air.
  // A chip applies its number when it lands, and the arithmetic is order-sensitive (a
  // x2 ahead of a +9 is a different score), so every landing in the hand goes through
  // ONE queue and is applied strictly in the order it was launched: landSched gives a
  // chip launched now its landing time (never before the one ahead of it, and
  // PT_SPACE.landGap after it while that costs under maxShift), landPush files what to
  // do then, and one pump walks the queue. A card's subtotal is banked by a queue entry
  // of its own, behind the card's last chip.
  const _lq = []; let _lqT = 0, _lqBusy = false;
  const landSched = d => {
    const now = dncClock(); let L = now + d;
    if(dncFF){ _lqT = Math.max(_lqT, L); return { L, extra: 0 }; }
    const gapL = PT_SPACE.landGap / Math.max(1, dncPace());
    if(L < _lqT + gapL) L = (_lqT + gapL - (now + d) <= PT_SPACE.maxShift) ? _lqT + gapL : Math.max(L, _lqT + 30);
    _lqT = L; return { L, extra: L - (now + d) };
  };
  const landPump = async () => {
    _lqBusy = true;
    try {
      while(_lq.length){
        if(aborted()){ _lq.length = 0; break; }
        const w = dncFF ? 0 : _lq[0].L - dncClock();
        if(w > 4) await dncWait(Math.min(w, 200)); else _lq.shift().fn();
      }
    } catch(e) { _lq.length = 0; } finally { _lqBusy = false; }
  };
  const landPush = (L, fn) => { _lq.push({ L, fn }); if(!_lqBusy) landPump(); };
  // A prime's own flight is shortened to match. dncFly computes its own duration
  // when handed none, so an override has to divide by the pace itself.
  const primeFlight = () => Math.max(60, (dncFF ? ptBaseFlight() / DANCE_CFG.ff : dncChipBase() / dncPace()) * DANCE_CFG.primeFlight);

  const _rnd = (v,how) => how==='int' ? Math.round(v) : how==='dp1' ? Math.round(v*10)/10 : v;
  const showPips = extra => { if(pipsEl) pipsEl.textContent = fmtBig(Math.round(rp + (extra||0))); dncTick(pipsEl); };
  const showMult = () => { if(multEl) multEl.textContent = fmtBig(rm, fmtM); dncTick(multEl); };   // r806: letters from 100k
  // A x lands on the chip it multiplies, so it is read as an operation on that
  // number rather than as one more addend. Pips fly gold, mult violet, a multiply
  // in the hotter shade of its own colour.
  // Legacy text colours - used only by PARTICLE_CFG.shape 'none'. The plate
  // shapes colour themselves from PARTICLE_CFG.colors via evKind below.
  const COL = { pipAdd:'#d4a857', pipMul:'#ff9d3c', multAdd:'#b07dea', multMul:'#ff6bd6', card:'#5a8fe0' };
  // Which colour family this event belongs to. A card's own pips are pips.
  const evKind = ev => ev.op==='pip+' ? 'pipAdd' : ev.op==='pip*' ? 'pipMul'
                     : ev.op==='mult+' ? 'multAdd' : 'multMul';
  const evLabel = ev => ev.op==='pip+'||ev.op==='mult+' ? '+'+(ev.op==='pip+'?Math.round(ev.value):fmtM(ev.value))
                                                        : '\u00d7'+(Math.round(ev.value*100)/100);   // r649: two decimals (x1.25 read x1.3)
  const evColor = ev => ev.op==='pip+' ? (ev.id==='_card'?COL.card:COL.pipAdd)
                      : ev.op==='pip*' ? COL.pipMul : ev.op==='mult+' ? COL.multAdd : COL.multMul;

  // Fire ONE event: pop whatever produced it, throw the particle, apply the number.
  //
  // `subRef` is the CURRENT CARD'S own pip subtotal, and inside a card's beat every
  // pip op - add and multiply alike - lands on it, exactly as calcScore builds `cp`
  // per card and only then does `totalPips += cp`. That is what gives a card-scoped
  // x pips (Humble Roots, a card enhancement, a curse, the Blight) something of its
  // own to multiply. Routing the adds straight to the hand total instead left the
  // subtotal at zero, so the multiply multiplied nothing: measured at 171 pips on a
  // hand worth 228. Mult has no per-card subtotal - calcScore accumulates per-card
  // mult into the hand mult additively - so mult ops always land on `rm`.
  // `defer` returns the apply-the-number function instead of wiring it to this
  // particle's own landing, so a whole beat can launch together and still apply
  // its values in emission order (see the beat loop below).
  // `plate` (r738): false = no plate of its own (it rides another plate's label); a string = that label.
  const fireEvent = (ev, fallbackEl, subRef, awaitIt, inBeat, dur, defer, plate, fo) => {
    const el = dncEntEl(ev);
    const src = el || fallbackEl;
    const box = (ev.op==='pip+'||ev.op==='pip*') ? pipsBox : multBox;
    const land = () => {
      if(ev.op==='pip+'){ if(inBeat) subRef.v += ev.value; else rp += ev.value; showPips(subRef.v); }
      // A card's x pips (r461) multiplies the whole running total: bank the beat so far, then multiply.
      else if(ev.op==='pip*' && ev.scope==='total'){ rp = _rnd((rp + subRef.v)*ev.value, ev.rnd); subRef.v = 0; showPips(0); }
      else if(ev.op==='pip*'){ if(inBeat) subRef.v = _rnd(subRef.v*ev.value, ev.rnd); else rp = _rnd(rp*ev.value, ev.rnd); showPips(subRef.v); }
      else if(ev.op==='mult+'){ rm += ev.value; showMult(); }
      else { rm = _rnd(rm*ev.value, ev.rnd); showMult(); }
      // r661: at x4 and up (two or more hands waiting) a beat plays ONE payout sound, not one per plate.
      // r670: likewise a hand played out at the skip speed in front of a winning hand.
      // r781 (owner): the SOUND is the trigger's (below); a landing is a soft tick.
      if(typeof sfxScoreTick==='function' && !((dncQueue.length >= 2 || dncFF) && subRef._tick)){ subRef._tick = true; sfxScoreTick(); }
    };
    if(plate === false) return defer ? land : null;
    // The trigger's sound, as the chip appears: the card's, or the Trick's; a prime and a forced
    // trigger have their own (js/score-sounds.js). A rushed beat plays one, not one per chip.
    if(!((dncQueue.length >= 2 || dncFF) && subRef._sfx)){ subRef._sfx = true;
      const so = { prime: ev.prime ? (ev.primeN || 1) : 0, forced: !!ev.forced, id: ev.id, dull: !!(fo && fo.dull) && !el };
      if(el){ if(typeof sfxScoreTrick==='function') sfxScoreTrick(so); } else if(typeof sfxScoreCard==='function') sfxScoreCard(so); }
    const p = dncFly(src, box, typeof plate === 'string' ? plate : evLabel(ev), evColor(ev), defer ? null : land, dur, evKind(ev), { scatter: ev.prime ? (ev.primeN || 1) : 0, extra: fo ? fo.extra : undefined });
    // r822 / r826: what fired jumps. A Trick, Knack or Sleight as its own chip appears; a card
    // as its beat opens (below), or here for a whole-hand chip that leaves a card.
    { const fc = (PARTICLE_CFG.colors && PARTICLE_CFG.colors[evKind(ev)]) || evColor(ev);
      if(el) dncReleaseReal(el, dncFireMs(), fc);
      else if(!inBeat){ const outer = fallbackEl && fallbackEl.closest && fallbackEl.closest('.dnc-outer'); if(outer) dncFire(outer, dncFireMs(), fc, true); } }
    return defer ? land : (awaitIt ? p : null);
  };

  // `!skipBeats` short-circuits the walk rather than wrapping it in a block - same
  // effect, and it cannot desync the aborts inside it.
  // r670: a hand in front of a waiting winner (dncGoalJump) skips the rest of its beats:
  // the chips land on their totals below, then it fuses, throws and climbs at the skip speed.
  // r691: a deep queue (four hands in the system) cuts the beats the same way; the cut hand blasts.
  // The preview's SKIP (dncSkipReq) cuts them on any hand, the winning hand included.
  const flushed = () => dncSkipReq || (!isGoalHand && (!!dncGoalJumpState || (typeof blastQueueDeep === 'function' && blastQueueDeep())));
  let beatsCut = false;
  // r772: whole-hand adds play in the same order as a card's (dncOrderAdds). Card steps
  // and primes stay where they are.
  // r781: a prime stays with the trigger it repeats while the adds are put in order.
  { const folded = [];
    steps.forEach(st => {
      if(st.kind === 'hand' && st.prime){ let h = null;
        for(let k = folded.length - 1; k >= 0 && folded[k].kind === 'hand'; k--) if(folded[k].event.id === st.event.id && folded[k].event.op === st.event.op){ h = folded[k]; break; }
        if(h){ (h._primes = h._primes || []).push(st); return; } }
      folded.push(st); });
    dncOrderAdds(folded, st => st.kind === 'hand' ? dncEntEl(st.event) : null, st => st.kind === 'hand' && !st.prime ? st.event : null);
    steps.length = 0; folded.forEach(st => { steps.push(st); if(st._primes) steps.push(...st._primes); }); }
  for(let si=0; !skipBeats && si<steps.length; si++){
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    if(flushed()){ beatsCut = true; break; }
    const step = steps[si];

    if(step.kind === 'hand'){
      // A whole-hand entity: nothing on the board caused it, so it flies from its
      // own tray tile (or from the chip it feeds, if it has no tile).
      const ev = step.event;
      const anchor = (ev.from >= 0 && cardEls[slotOf(ev.from)]) ? cardEls[slotOf(ev.from)]
                   : ((ev.op==='pip+'||ev.op==='pip*') ? pipsBox : multBox);
      { const d = step.prime ? Math.max(Math.min(primeFlight(), dncPrimeMin()), primeFlight() / Math.pow(2, primeK(step) - 1))
                             : Math.max(60, dncFF ? ptBaseFlight() / DANCE_CFG.ff : dncChipBase() / dncPace());
        const S = landSched(d), fn = fireEvent(ev, anchor, { v:0 }, false, false, d, true, undefined, { extra: S.extra });
        landPush(S.L, () => { if(fn) fn(); }); }
      await dwait(restAfter(si));
      continue;
    }

    // ── A card's beat. Runs once per replay; a replay re-pops the card and
    //    re-fires everything it triggers, which is what a replay IS. ──
    const slot = step.slot >= 0 ? step.slot : 0;
    const cardEl = cardEls[slot] || cardEls[0];
    if(needScroll && cardEl){
      const scrollTo = Math.min(cardEl.parentElement.offsetLeft, maxScroll);
      if(scrollTo>0 || handTrack.style.transform){ handTrack.style.transform = `translateX(${-scrollTo}px)`; await dwait(200); }
      if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    }
    for(let rep=0; rep<step.reps; rep++){
      if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
      if(flushed()){ beatsCut = true; break; }
      // r822 / r826: the card fires as its beat opens (dncFire). A card with no chip of its
      // own (a wild) still jumps here.
      if(cardEl && cardEl.parentElement) dncFire(cardEl.parentElement, dncFireMs(), (PARTICLE_CFG.colors && PARTICLE_CFG.colors.pipAdd) || '#5a8fe0', true);
      const subRef = { v:0 };
      // The card's own pips lead, then everything it triggered, in order. The
      // leading pip is awaited so the beat reads as "card, then its consequences";
      // the rest overlap, or a heavily-buffed card would take half a minute.
      // Every particle in this beat is launched together (they overlap in the air,
      // or a heavily-buffed card would take half a minute) but the beat does not
      // END until all of them have LANDED. That is not cosmetic: a particle applies
      // its number in its landing callback, so banking the card's subtotal - or
      // letting the next step's x mult run - while one is still in flight applies
      // the two out of order. Measured before this await: a x2 landing ahead of a
      // +9 finished the hand on 13 mult instead of 26.
      // ALL AT ONCE (r221). A card and everything it triggered are one event, so
      // they leave together and land together - no stagger.
      //
      // The ordering trap this has to dodge: a particle used to apply its number
      // in its OWN landing callback, and launching a beat together could not keep
      // those in order two different ways - dncFly bumps the accel per particle,
      // so each successive flight is shorter and they land in REVERSE; and even
      // pinned to one duration they race, because dncWait polls on a 60ms tick
      // rather than firing in registration order. Measured on a card carrying a
      // x3 and a x2: 466 pips reversed, 512 racing, 416 correct.
      //
      // So the values are decoupled from the particles: every particle in the
      // beat is launched with ONE shared duration and NO landing callback
      // (`defer`), and a single timer applies all of them, in emission order, at
      // the moment they arrive. Simultaneous on screen, strictly ordered in the
      // arithmetic.
      const beatDur = dncFF ? Math.max(60, ptBaseFlight()/DANCE_CFG.ff)
                            : Math.max(60, dncChipBase()/dncPace());
      // `once` events pay per CARD, not per scoring iteration (the per-card payer
      // table in calcScore - Get Even and friends read `cells.length`, not a
      // replay-weighted count). So a replayed card re-pops and re-fires
      // everything else, but not those, or the chip drifts above the real total.
      // `vals` (Hard Labour, r461): an event worth a different amount on each replay.
      // `replay` (Chorus, r637) is the reverse of `once`: replays only, never rep 0.
      const beatEvents = tlBeatEvents(step.events, rep);   // js/scoring.js: the one rule for which events a replay plays
      // ONE PLATE PER CHIP FROM THE CARD (r738). Everything a card adds that has no tray
      // tile of its own (the card's pips, a +pips buff, double scaling's +1, a mult buff)
      // flies from the card on the same frames, so the plates sat exactly on top of each
      // other and the last one drawn (often "+1") hid the card's real figure. Adds from
      // the card now share one plate reading their sum, up to the next multiply on that
      // chip. The values still apply one by one, in emission order.
      const plan = [], open = {};
      beatEvents.forEach(ev => {
        const chip = (ev.op==='pip+'||ev.op==='pip*') ? 'p' : 'm';
        // r781: a prime rides behind the trigger it repeats (same Trick, same chip).
        if(ev.prime){ let h = null; for(let k = plan.length - 1; k >= 0; k--) if(!plan[k].ride && plan[k].ev.id === ev.id && plan[k].ev.op === ev.op){ h = plan[k]; break; }
          if(h){ (h.primes = h.primes || []).push(ev); return; } }
        if(!(ev.op==='pip+'||ev.op==='mult+')){ open[chip] = null; plan.push({ ev }); return; }
        const fromCard = !dncEntEl(ev);
        if(fromCard && open[chip]){ open[chip].sum += ev.value; plan.push({ ev, ride: true }); return; }
        const g = { ev, sum: ev.value, chip, own: fromCard }; if(fromCard) open[chip] = g; plan.push(g);
      });
      // ONE AFTER ANOTHER (r772, owner; r221's "all at once" is superseded). The card's own
      // plate leaves first, then each Trick's, TALLY_CFG.gap apart, in the order
      // dncOrderAdds gives (left to right across the tray by default). A plate applies its
      // number as it lands. One loop walks every launch and landing in time order, so the
      // arithmetic stays strictly ordered whatever the timers do. A skip launches together.
      dncOrderAdds(plan, g => g.ride || !dncEntEl(g.ev) ? null : dncEntEl(g.ev), g => g.ev);
      const vis = []; let head = {};
      plan.forEach(g => {
        const chip = (g.ev.op==='pip+'||g.ev.op==='pip*') ? 'p' : 'm';
        if(g.ride && head[chip]){ head[chip].rides.push(g); return; }
        g.rides = []; vis.push(g); if(g.own) head[chip] = g; else if(g.sum === undefined) head[chip] = null;
      });
      // The running order: each trigger, then its primes, each prime twice as fast as the
      // one before it (its gap and its flight both halve). A number never lands before the
      // one in front of it, whatever its chip's speed.
      const seq = [];
      vis.forEach(g => { seq.push({ g, k: 0 }); (g.primes || []).forEach((pe, n) => seq.push({ g: { ev: pe, rides: [] }, k: pe.primeN || (n + 1) })); });
      const gap = (dncFF || seq.length < 2) ? 0 : TALLY_CFG.gap / dncPace();
      const _wild = typeof WILD_RANK !== 'undefined' && ((_ledger.cards || [])[step.card] || {}).rank === WILD_RANK;
      // r826: launch each chip in turn; its landing goes on the hand's one landing queue.
      let _cut = false;
      for(let i = 0; i < seq.length; i++){
        const q = seq[i], sp = Math.pow(2, q.k), g = q.g;
        if(i > 0 && gap > 0){ await dncWait(Math.max(18, gap / sp)); }
        if(aborted()){ _cut = true; break; }
        const d = q.k ? Math.max(Math.min(beatDur, dncPrimeMin()), beatDur / sp) : beatDur;   // a prime's flight halves each time, down to a floor it can still be seen at
        const S = landSched(d);
        const fns = [fireEvent(g.ev, cardEl, subRef, false, true, d, true,
            (g.sum !== undefined && g.sum !== g.ev.value) ? '+' + (g.chip === 'p' ? Math.round(g.sum) : fmtM(g.sum)) : undefined, { dull: _wild, extra: S.extra })]
          .concat(g.rides.map(r => fireEvent(r.ev, cardEl, subRef, false, true, d, true, false)));
        landPush(S.L, () => fns.forEach(fn => { if(fn) fn(); }));
      }
      if(_cut || aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
      // The card's pips join the hand total once its own beat has resolved, so a
      // card-scoped multiply has something of its own to multiply: a queue entry behind
      // the card's last chip.
      landPush(_lqT, () => { rp += subRef.v; showPips(0); });
      // Only the LAST rep's rest is the gap before the next step - the earlier
      // ones separate a card from its own replay and always run at full pace.
      await dwait(rep === step.reps - 1 ? restAfter(si) : TALLY_CFG.beat);
    }
  }
  if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
  // r826: every step has fired; wait for the chips still out to land (a SKIP here cuts them).
  if(beatsCut) _lq.length = 0;
  while(_lqBusy || _lq.length){
    await dncWait(40);
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    if(!beatsCut && flushed()){ beatsCut = true; _lq.length = 0; }
  }
  // r830 (owner): the numbers resolve only once every chip is off the screen. The queue
  // above empties the moment the last chip's number lands, while that chip is still drawn
  // (it is removed 60ms later, a rewind's trailing copies later still), so wait for every
  // plate to go (at most 2.5s of dance time), then rest TALLY_CFG.settle.
  if(!beatsCut && !dncFF && !skipBeats){
    const _t0 = dncClock();
    while(document.querySelector('.dnc-particle') && dncClock() - _t0 < 2500){
      await dncWait(30);
      if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
      if(flushed()){ beatsCut = true; break; }
    }
    if(!beatsCut && TALLY_CFG.settle > 0){
      await dwait(TALLY_CFG.settle);
      if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    }
  }
  dncBeatsDone = true;   // from here the preview's SKIP is the fast forward

  // Nothing should still be jittering - entities pop and settle now rather than
  // rattling through the hand - but clear it defensively in case a dance was cut
  // mid-beat and rebound.
  entityEls.forEach(el=>{ if(el){ el.classList.remove('dnc-jitter'); el.style.removeProperty('--dnc-jit'); } });

  // ── Reconcile ──
  // Against the LEDGER's captured totals, not the live lastCalcPips/lastCalcMult.
  // Those are globals that EVERY calcScore call overwrites, and plenty run during
  // a dance: removeAndFall repaints the board, render() calls findBestHand, and
  // findBestHand scores candidate hands. So the old reconcile could snap the chips
  // to some other hand's numbers - measured at 228 pips on a hand worth 226.
  const _finalPips = (typeof _ledger.finalPips === 'number') ? _ledger.finalPips : lastCalcPips;
  const _finalMult = (typeof _ledger.finalMult === 'number') ? _ledger.finalMult : lastCalcMult;
  // r691 (owner): a hand whose beats were cut by a waiting winner or a deep queue BLASTS
  // instead of fast-forwarding (js/score-blast.js): its cards shake, the look's beats land
  // the chips on their totals, the cards blow out of the preview. Then the fuse as usual.
  if(beatsCut && !dncFF && typeof scoreBlast==='function' && scoreBlast.on()){
    // r694: the FOCUS chip goes too (the reels look spins it as a third beat). It already
    // reads targetFocus (FOCUS FIRST, above), so it spins from the pre-hand value back to it.
    await scoreBlast({ cards: cardEls, pips: { el: pipsEl, box: pipsBox, from: rp, to: _finalPips }, mult: { el: multEl, box: multBox, from: rm, to: _finalMult },
      focus: { el: focusEl, box: document.getElementById('focus-box'), from: preHandFocus, to: focusOne }, pace: dncPace(), signal: sig });
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
  }
  // The walk above applies the same operations in the same order as calcScore, so
  // this should be a no-op. It is kept as a safety net - and as an alarm: if the
  // timeline ever stops describing the real arithmetic, a beat is silently lying
  // to the player, and the only visible symptom is a snap at this line.
  if(typeof devMode !== 'undefined' && devMode && !skipBeats && !beatsCut){
    const _dp = Math.abs(rp - _finalPips), _dm = Math.abs(rm - _finalMult);
    if(_dp > 0.5 || _dm > 0.05) console.warn('[DANCE] timeline drift - pips', rp, 'vs', _finalPips, '| mult', rm, 'vs', _finalMult,
      '| seeded', _ledger.basePips, 'x', _ledger.baseMult, '|', timeline.map(e=>`${e.card>=0?'c'+e.card:'H'} ${e.id} ${e.op} ${e.value}`).join(' , '));
  }
  rp = _finalPips; rm = _finalMult;
  // r839: the same short form as the walk (fmtBig); the raw digits overflowed the box past 100k.
  if(pipsEl) pipsEl.textContent = fmtBig(Math.round(_finalPips));
  if(multEl) multEl.textContent = fmtBig(Math.round(_finalMult*10)/10, fmtM);

  // ── PMF merge ── all three chips have landed on their totals, so they stop
  // being three numbers and become one: this hand's score. Jitter, fuse, then
  // let the SCORE climb below run against the fused chip. (js/pmf-merge.js)
  if(typeof pmfMergeIn==='function'){
    const _mspeed = skipBeats ? 3.2 : (dncFF ? DANCE_CFG.ff : dncPace());
    // r912 (owner): a hand resolving fast fuses in ONE step: SPEED UP or SKIP pressed, a
    // fast forward, beats cut (the blast), or another hand waiting in the scoring queue.
    const _mone = skipBeats || beatsCut || dncFF || dncUserPace > 1 || dncQueue.length > 0;
    await pmfMergeIn(finalScore, { speed: _mspeed, signal: sig, pips: _finalPips, mult: _finalMult, focus: focusOne, focusN: focusApplies, one: _mone });   // r592: the two-step fuse reads the chips' totals; r708: Focus applies focusN times onto MULT
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
    // ── THE THROW ── the fused chip flies into the SCORE. This beat is never
    // skipped, at any burst depth: it is the one moment that says "this hand
    // made that number, and it went there".
    if(typeof pmfFlyToScore==='function') await pmfFlyToScore({ speed: _mspeed });
    if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
  }

  // ── SCORE climb ──
  // r729: the rising score held at the total before the winning hand; its climb takes the box now.
  if(isGoalHand && typeof scoreRiseYield==='function') scoreRiseYield(scoreBefore);
  if(scoreEl && !_riseOwns()) scoreEl.textContent=scoreTxt(scoreBefore);
  const climb = skipBeats ? 140
              : (dncFF ? Math.max(120, DANCE_CFG.scoreClimb/DANCE_CFG.ff) : Math.max(120, DANCE_CFG.scoreClimb/dncPace()));
  let goalFlashed=false;
  await new Promise(res=>{ const st=performance.now();
    function tk(now){ if(aborted()){ res(); return; }
      // A frame's timestamp can be a little EARLIER than `st` (it is the frame's start),
      // and a negative tt made the cubic dip the number below the old score.
      const tt=Math.max(0,Math.min((now-st)/climb,1)), e=1-Math.pow(1-tt,3);
      const cur=Math.round(scoreBefore+(scoreAfter-scoreBefore)*e);
      if(!_riseOwns()){ dncShowScore = cur; if(scoreEl) scoreEl.textContent=scoreTxt(cur); }
      if(typeof roundQuotaClimb==='function') roundQuotaClimb(e);   // LINES fill with the tally (js/level-types.js)
      if(isGoalHand && !goalFlashed && (roundQuota ? tt>=1 : cur>=roundGoal)){ goalFlashed=true; if(typeof flashRoundEnd==='function') flashRoundEnd(); }
      if(typeof sfxScoreTick==='function' && fxRandom()<0.35) sfxScoreTick();
      if(tt<1) requestAnimationFrame(tk); else res(); }
    requestAnimationFrame(tk); });
  if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }

  // ── PMF split ── the hand is banked; hand the row back as three chips.
  if(typeof pmfSplitOut==='function') await pmfSplitOut({ speed: dncFF ? DANCE_CFG.ff : dncPace() });
  if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }

  // ── Settle (same tail as playScoreDance) ──
  dncCleanupReal();
  // r694 (owner): the hand's cards fall out of the bottom of the tray (not the goal hand's:
  // its round is over and the screen changes). The goal hand clears at once, as before.
  if(isGoalHand){ stage.classList.remove('dnc-active'); dncStageClear(stage); }
  if(scoreEl && !_riseOwns()) scoreEl.textContent=scoreTxt(scoreAfter);
  const scoreBoxEl=document.getElementById('score-mid');
  if(scoreBoxEl){ scoreBoxEl.classList.remove('box-popping'); void scoreBoxEl.offsetWidth; scoreBoxEl.classList.add('box-popping'); }
  const _fell = !isGoalHand && await dncFallOut(stage);
  if(!_fell) await wait(300/(dncFF ? DANCE_CFG.ff : dncPace()));
  if(aborted()){ dncFinishAbort(stage,isGoalHand,myGen); return; }
  // A hand waiting keeps the preview live (its strips stay where they are, over the glass);
  // the next dance's own clear takes this row away in the frame it builds its own. It also
  // keeps the label held (r695): the next dance stamps its own name, with nothing between.
  const _waiting = !isGoalHand && dncQueue.some(e => !e.dead);
  if(!_waiting){ stage.classList.remove('dnc-active'); dncStageClear(stage); }
  if(!_waiting && typeof holdHandNameLabel==='function') holdHandNameLabel(false);

  danceAbortController = null;
  dncChain = 0; _dncOutHandScore = 0;   // the burst has landed
  // Normal completion (the abort paths go through handleDanceAbort) - give the
  // portrait strip back to whichever half the player had chosen.
  if (typeof portraitDanceEnd === 'function' && !dncQueue.length) portraitDanceEnd();   // r661: a queued hand keeps the strip
  if(pipsEl) pipsEl.textContent='0'; if(multEl) multEl.textContent='0';
  if(isGoalHand){ if(score>highestHandScore) highestHandScore=score; if(pendingLevelUps>0) sfxMultiGoal(pendingLevelUps); }
  if(_riseOwns()){ if(typeof scoreRiseRelease === 'function') scoreRiseRelease(); }   // r696: the roll hands the box back once it lands
  else dncShowScore = dncQueue.length ? scoreAfter : null;   // r670: a hand still queued is not shown yet
  updateScoreUI();
  // The tally has landed on the real score, so the deferred takeover HUD (the
  // mid-dance pick's location swap) may come up now - and it MUST be released
  // before the handoff below, so an interlude or prize grid opened from here
  // gets its own swap applied rather than deferred. (r310)
  dncGoalLive = false;
  if (typeof applyPendingGridHud === 'function') applyPendingGridHud();

  if(isGoalHand){
    if(challengeActive){ showMessage('QUOTA MET - COMPLETE THE CHALLENGE','#c9a84c'); }
    else {
      // The win finale (jitter → explode → fly) already played BEFORE this
      // tally, up front in the isGoalHand branch. Here we just settle audio and
      // hand off to the interlude.
      clearInterval(roundInterval); roundInterval=null; gameTimerPaused=true; frozenRoundSeconds=roundSeconds;
      sfxVictory(); const ctx=getAudioCtx();
      if(sfxDuckGain){ sfxDuckGain.gain.setValueAtTime(0.4, ctx.currentTime); }
      else { sfxDuckGain=ctx.createGain(); sfxDuckGain.gain.setValueAtTime(0.4, ctx.currentTime); sfxDuckGain.connect(ctx.destination); }
      // A pending boss win takes the handoff first (endBoss opens the prize
      // grid itself); Survival opened its pick during the fly (above); everyone
      // else hands off to the standard interlude/payout.
      if(typeof bossSettleWin==='function' && bossSettleWin()){ /* endBoss routed it */ }
      else if(!survivalActive()) startInterlude();
    }
  }
  // r661: the next hand in the scoring queue takes the preview now.
  if(isGoalHand || !dncQueueNext()) dncCarryEnd();   // r734: the burst is over
}

// ══════════════════════════════════════════════
// DISCARD
// ══════════════════════════════════════════════
