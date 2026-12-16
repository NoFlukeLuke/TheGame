function flashScore(amount) {
  const el = document.getElementById('score-flash');
  el.textContent = `+${amount.toLocaleString()}`;
  el.className = '';
  void el.offsetWidth;
  el.className = 'flash';
}

function triggerMiniCardWave() {
  const cards = document.querySelectorAll('#selected-cards .mini-card');
  cards.forEach((card, i) => {
    setTimeout(() => {
      card.classList.remove('wave');
      void card.offsetWidth; // reflow to restart animation
      card.classList.add('wave');
    }, i * 60);
  });
}

// Small floating label for suit effects
let suitEffectTimeout = null;
function showSuitEffect(text, color) {
  // Reuse score-flash but offset slightly and chain
  const isSpade = color === 'var(--suit-spades)' || color === '#000' || color === '#000000';
  const shadow = isSpade
    ? '0 0 2px rgba(240,230,200,0.95), 0 0 1px rgba(240,230,200,1)'
    : '0 0 12px rgba(255,255,255,0.3)';
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;top:46%;left:50%;transform:translate(-50%,-50%);
    font-family:var(--f-ui);font-size:22px;font-weight:700;color:${color};
    text-shadow:${shadow};pointer-events:none;z-index:499;opacity:0;`;
  el.textContent = text;
  document.body.appendChild(el);
  el.animate([
    { opacity:0, transform:'translate(-50%,-50%) scale(0.8)' },
    { opacity:1, transform:'translate(-50%,-60%) scale(1.05)', offset:0.2 },
    { opacity:0, transform:'translate(-50%,-80%) scale(1)' }
  ], { duration:800, easing:'ease-out', fill:'forwards' }).finished.then(() => el.remove());
}

// ══════════════════════════════════════════════
// TIMERS
// ══════════════════════════════════════════════
function startRoundTimer(opts) {
  if (typeof runIsOver === 'function' && runIsOver()) return;   // r817: the run is over
  const _resume = !!(opts && opts.resume);   // r814: closing the pause menu keeps the level's start
  if (roundInterval) clearInterval(roundInterval);
  if (typeof flowrMaybeRunPendingDual === 'function' && flowrMaybeRunPendingDual()) return;
  if (!_resume && typeof rewindCapMark === 'function') rewindCapMark();
  if (!_resume && typeof levelSuspSync === 'function') levelSuspSync();   // r872: a suspension that has run out ends   // r859: a new level marks the rewind cap
  // The last round's winning hand goes back into the deck now that the new
  // board is dealt (r371, js/deck-grid.js) - above the checkpoint, so a save
  // never captures it held.
  if (typeof releaseGoalHand === 'function') releaseGoalHand();
  // A live clock again: drop the goal-clear lock the previous round left on it,
  // and any banner still fading (js/goal-clear.js). Every round start funnels
  // through here, so this is the single release point.
  if (typeof clearClockCleared === 'function') clearClockCleared();
  if (typeof hideGoalBanner === 'function') hideGoalBanner();
  // r399: a shaped round (js/level-types.js) says what it is as it goes live.
  if (typeof roundQuotaAnnounce === 'function') { roundQuotaAnnounce(); roundQuotaPaint(); }
  if (typeof crOnRoundStart === 'function') crOnRoundStart();   // a challenge round's first card
  if (typeof curioRoundStart === 'function') curioRoundStart(); // r777: Curio adds its card
  if (typeof fullStackChooseSoon === 'function') fullStackChooseSoon();   // r885: a Full Stack choice still owed (a resumed run)
  if (typeof investmentRoundStart === 'function') investmentRoundStart(); // r805: an invested Trick rolls to improve
  if (typeof chgRoundStart === 'function') chgRoundStart();     // r676: Temp and Floater change (once a level, before the save point)
  if (typeof stkScheduleCheck === 'function') stkScheduleCheck(1500);   // r730: a Stacked board dealt with no hand on it ends at once
  if (typeof sfxSetMuffle === 'function') sfxSetMuffle(false);
  startClockTick();                 // the clock's 10s tick runs with the round (js/clock-tick.js)
  cdStartTicker();                  // cooldown / disable rings (js/cooldown.js)
  // A Spectrum fixture queued to leave by the GOAL hand never drained - that
  // hand's finale explodes the board instead of calling removeAndFall - and the
  // interlude has since discarded the whole board anyway. Drop the stale entry
  // rather than carry it into a round whose board it is not on. (js/spectrum.js)
  if (typeof spectrumClearFixtureExits === 'function') spectrumClearFixtureExits();
  insightsRoundReset();             // tips: start the sweep, reset the per-round cap (js/insights.js)
  syncDiscoveredFromOwned();        // log anything new for the Builds archive
  // The clock GAINED time, so it has been refilled and the level-up marks on it
  // describe a run of the clock that is over (js/clock-track.js). Read before
  // roundStartSeconds is overwritten, which is the only reason this sits here.
  // r771: NOT reset here any more. "The clock gained time" was also true after any rewind that
  // carried the clock past the level's start, or a level-start time bonus, and wiped every line of
  // the session. The refills reset them themselves (flowNextRoundSeconds, crunchBeginQuarter).
  if (!_resume) roundStartSeconds = roundSeconds; // mark the start of the countdown ("how far into the level" reads it)
  if (typeof rsRoundStart === 'function') rsRoundStart();   // r755: the round's stats row (js/run-stats.js), above the save point
  if (typeof crunchNewRound === 'function') crunchNewRound();  // one write-off per round
  // Suspension resolves HERE, not in triggerLevelUp: it needs roundStartSeconds to
  // know where the round's halfway mark is, and this is the one call site every
  // round start funnels through (the same reason the save checkpoint lives here).
  if (typeof resolveEntityLockout === 'function') resolveEntityLockout();
  // Save point. Every round start funnels through here, so this is where a run
  // snapshot is taken; Settings → SAVE RUN just writes the latest one out. See
  // js/save.js for why the save point is a round boundary and not "right now".
  // Save point. Every round start funnels through here (see js/save.js). A boss
  // round is deliberately NOT a save point: forceBossNextRound has already been
  // consumed by the time triggerBoss runs, so a checkpoint taken here would resume
  // into an ordinary round with the boss gone. The previous round's checkpoint stands.
  if (!bossActive && typeof captureRunCheckpoint === 'function') captureRunCheckpoint();
  // Mini-boss challenge rounds (r239): the round's handicap arms exactly when
  // its clock starts - which also covers a resumed round, since resume lands
  // here too. AFTER the checkpoint, so a save never captures half-armed effects.
  if (typeof miniBossMaybeStart === 'function') miniBossMaybeStart();
  roundInterval = setInterval(() => {
    if (pipeTimerPaused) return;
    if (gameTimerPaused) return; // global pause covers menus/shop/events
    if (quotaIntroHold) return;  // the Line Quotas explainer card is up (js/level-types.js)
    if (typeof improveAnimRunning === 'function' && improveAnimRunning()) return;   // r671: an improvement screen covers the board
    if (match3NoTimer()) return; // Zen / infinite dev mode: the clock never runs down
    if (typeof flowCapTick === 'function' && flowCapTick()) return;   // r900: Flow's level cap sends the run to its review (js/flow-mode.js)
    // One clock, one tick (r205). Under Time Dilation (the_metronome) bossClockStep() returns the
    // live Focus multiplier instead of 1, with a fractional carry so x1.4 really
    // costs 1.4s/s rather than rounding away.
    roundSeconds -= (bossActive && typeof bossClockStep === 'function') ? bossClockStep() : 1;
    if (roundSeconds < 0) roundSeconds = 0;
    if (typeof crTick === 'function') crTick();   // challenge cards' own clocks + Flow's spawner
    if (typeof goalNetTick === 'function') goalNetTick();   // r839: a met goal always ends the level (js/level-types.js)
    // Slow Burn sleights accrue on-grid time → +1 max Focus per minute (see onGridSleightCapBonus)
    for (let _r = 0; _r < gridRows; _r++) for (let _c = 0; _c < gridCols; _c++) {
      const _cd = gridData[_r]?.[_c];
      if (_cd && _cd._isSleight && _cd.sleightId === 'slow_burn') _cd._slowBurnSecs = (_cd._slowBurnSecs || 0) + 1;
    }
    if (typeof sleightTriageTick === 'function') sleightTriageTick();   // r739: Theta's bank, Fight the Power's curse sweep, landing marks
    if (survivalActive()) survivalTickBossClock(); // 5-minute boss cadence (live play time)
    // Tempo knack: every N seconds hand back 1 resource, alternating swap → discard → swap.
    // The alternation always advances, even when that stock is already full, so the rhythm
    // stays predictable instead of stalling on a capped resource.
    if (hasKnack('tempo')) {
      if (++tempoElapsed >= BAL.tempo.interval_seconds) {
        tempoElapsed = 0;
        // Refill up to the CURRENT limit, not a hardcoded 2 - so raising the swap/discard
        // limit (shop, events, other knacks) also raises where Tempo's drip tops out.
        if (tempoNextIsSwap) { if (swaps    < limits.swaps.current)    { swaps++;    noteMessage('⏲️ Tempo - +1 swap',    'var(--gold)'); } }
        else                 { if (discards < limits.discards.current) { discards++; noteMessage('⏲️ Tempo - +1 discard', 'var(--gold)'); } }
        tempoNextIsSwap = !tempoNextIsSwap;
        if (!animating && !falling) render();
      }
    }
    handleClockMarks(roundSeconds); // clock-mark Tricks (Tick-Tock, Quarter Chime, Minute/Second Hand, Hourglass)
    // Crunch: a round with no swaps, no discards and no hand on the board cannot
    // be finished, and letting its clock run out would end the RUN. It is closed
    // out instead. The cheap tests are inside crunchCheckStuck, so the board scan
    // only runs on the rare tick where both stocks are actually empty.
    if (typeof crunchCheckStuck === 'function') crunchCheckStuck();
    const _elapsedRound = roundStartSeconds - roundSeconds;   // the LEVEL (Hallmark, the Woodpecker)
    const _elapsedClock = clockElapsed();                      // r814: the quarter in Flow (Understudy, Stacked)
    // Understudy: every N seconds of round time, prime one random Trick in the
    // tray. Priming is the mechanic the Rehearsal event already built on - a
    // primed Trick fires one extra time in calcScore - so this knack needed no
    // per-Trick code, and the primed tile shows its charge through the same
    // cooldown widget (js/cooldown.js).
    if (hasKnack('understudy') && _elapsedClock >= understudyNextMark) {
      understudyNextMark += BAL.understudy.interval_seconds;
      const _pool = (trickTray || []).filter(t => !(typeof isTrickDisabledByBoss === 'function' && isTrickDisabledByBoss(t.id)));
      if (_pool.length) {
        const _t = _pool[Math.floor(Math.random() * _pool.length)];
        if (primeTrick(_t, 1, { src: 'understudy' })) knackNotice('understudy', `${knackName('understudy')}: ${_t.name} primed`);
        renderTrickTray?.();
      }
    }
    if (typeof hallmarkTick === 'function') hallmarkTick(_elapsedRound);
    if (typeof stackedTick === 'function') stackedTick(_elapsedClock);   // r685: Stacked (js/stacked.js)
    // Card states (r278): ages every card on the board and fires whatever fuse
    // came due. Hung off the ROUND tick rather than a clock of its own, so it
    // stops with the round, with the pause menu and with RECORDS for free.
    if (typeof cardStatesTick === 'function') cardStatesTick();
    if (typeof reshuffleTick === 'function') reshuffleTick();   // r869: a hole for 10s deals the Reshuffle card
    if (typeof anvilTick === 'function') anvilTick();   // r722: anvils drop a row every 15s (js/anvil.js)
    if (typeof horsemenTick === 'function') horsemenTick();   // r723: Death, Famine, Pestilence (js/horsemen.js)
    if (typeof reflectTimeoutTick === 'function') reflectTimeoutTick();
    if (typeof fightPowerTick === 'function') fightPowerTick();
    if (typeof sleightLifeTick === 'function') sleightLifeTick();
    if (typeof autopilotTick === 'function') autopilotTick();
    if (typeof ruleSleightsScan === 'function') ruleSleightsScan();   // r675: a rule Sleight that landed without a render
    if (typeof tradeInTick === 'function') tradeInTick();           // r897: Trade In leaves after its trades
    if (typeof ruleFacesTick === 'function') ruleFacesTick();   // r859: In Your Face leaves after its seconds or charges
    if (typeof moneySleightsScan === 'function') moneySleightsScan(); // r722
    if (typeof focusKnacksTick === 'function') focusKnacksTick();
    // (The Cuckoo moved off the round tick in r346: it fires on every other HAND
    // now, in playHand, at 1s per 5 replays this round.)
    // The Woodpecker (r348, a cell since r614): every interval a new random cell is
    // marked, replacing any mark still standing. Only a cell holding a card that can
    // score is picked; a tick with none (mid-fall, a blocked board) does not spend
    // the block - it tries again on the next tick.
    if (hasTrick('woodpecker')) {
      const _blk = Math.floor(_elapsedRound / BAL.woodpecker.interval_seconds);
      if (_blk !== woodpeckerActiveBlock && !animating && !falling) {
        const _pool = [];
        hallmarkCandidates().forEach(cd => { for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++)
          if (gridData[r]?.[c] === cd && `${r}-${c}` !== woodpeckerCell) _pool.push(`${r}-${c}`); });
        if (_pool.length) {
          woodpeckerActiveBlock = _blk;
          woodpeckerCell = _pool[Math.floor(Math.random() * _pool.length)];
          render(); // show the highlight + trigger the peck animation
        }
      }
    }
    updateClockUI();
    // ── Boss round: the parts of the tick that only a boss has ──────────────
    if (bossActive) {
      // Repaints the tray only when the switched-off set changes - covers the
      // Voidwright's halftime flip AND the Censor's suspensions expiring, neither
      // of which has an event of its own.
      if (typeof bossSyncTrickTrayState === 'function') bossSyncTrickTrayState();
      // The Quota's deadlines are moments on the clock, not intervals - the
      // Metronome can eat several seconds in one tick, so they are tested as
      // "the clock has passed this" rather than fired at it.
      if (typeof bossQuotaTick === 'function') bossQuotaTick();
      // The Bookkeeper absorbs anything a Trick handed back into the shared pool.
      if (typeof bossPoolSync === 'function') bossPoolSync();
      if (bossPhase === 1 && roundSeconds <= Math.floor(bossWindowDuration / 2)) {
        bossPhase = 2;
        updateBossObjectiveUI();
        showMessage(currentBoss?.modifiers?.includes('trick_pool_split')
          ? 'SECOND HALF - different Tricks off' : 'PHASE 2', 'var(--red)');
      }
    }
    // Dread before a boss that arrives with no screen in front of it (Flow).
    // Self-gating: a no-op in every mode whose boss is announced by the reward
    // grid / payout / pick that precedes it.
    if (typeof tickBossApproach === 'function') tickBossApproach();
    // A mode with no round clock lets the countdown RUN - every entity that reads
    // "how far into the round are we" (The Swift, Sediment, the Cuckoo, the
    // Woodpecker, First Wind, the clock marks) measures it as
    // roundStartSeconds - roundSeconds, so freezing the tick would silently kill
    // all of them, which is what Zen does. Only the end-of-round is suppressed.
    // A BOSS window always ends the round: that clock is the boss.
    //
    // FLOW IS THE ONE "no round clock" MODE WHOSE ZERO STILL MEANS SOMETHING:
    // the session clock at 0:00 summons the inspection, and that trigger lives
    // in onRoundEnd's flow branch. modeHasNoRoundClock() is true for Flow
    // (r234), so gating on roundClockEndsRound() alone suppressed that call too
    // and the boss was unreachable - the clock sat at 0:00 with BOSS INCOMING
    // painted over a round that never ended, whether or not the goal was then
    // cleared. Flow gets its own clause rather than a change to
    // roundClockEndsRound(), because the tutorial reads that predicate for its
    // clocked/noclock tag and Flow is deliberately `noclock` there.
    // r872: Flow's review starts at its mark on the quarter's one clock (clockDeadline).
    if (typeof flowActive === 'function' && flowActive() && !bossActive) {
      if (roundSeconds <= clockDeadline()) onRoundEnd();
    } else if (roundSeconds <= 0) {
      if (roundClockEndsRound()) onRoundEnd();
    }
  }, 1000);
  // Start focus decay alongside the round timer (pauses internally during overlays)
  startFocusDecay();
  // Match-3: a freshly dealt board settles silently (no free opening cascade),
  // then the cascade engine takes over. Resuming mid-round only re-resolves.
  if (match3Active()) {
    if (match3PendingSettle) { match3PendingSettle = false; match3SettleBoard(); render(); }
    match3ApplyZenResources();
    setTimeout(() => match3Resolve(), 300);
  }
}

function startTimers() {
  // One clock either way (r205) - startBossTimer arms the boss's scheduled effects
  // and then calls startRoundTimer itself.
  if (bossActive) startBossTimer();
  else startRoundTimer();
}

// DEAD as of r151 - kept only so nothing referencing them throws. These were a
// SECOND, flat interact charge that ran alongside the BAL._resources one, so a
// 1-card discard cost 3+3=6s and the 3rd swap of a round cost 4+10=14s while the
// UI quoted 3s and 4s. Interact costs now come from BAL._resources ALONE
// (discard 3s per card, swap 8s flat, play free). Do not charge these again.
// ── The two clock chokepoints (r234) ────────────────────────────────────────
// "Does the round end when the clock reaches zero?" A boss window always does -
// that clock IS the boss. Otherwise a mode may say no (Flow's session clock, or a
// picker-built run that answered "no limit").
function roundClockEndsRound() {
  if (bossActive) return true;
  if (typeof modeHasNoRoundClock === 'function' && modeHasNoRoundClock()) return false;
  return true;
}

// "Do swaps and discards bill the clock?" ONE answer, read by the two sites that
// actually charge (js/input.js, js/discard.js) and by the Time pop-up that quotes
// them, so the quote can never drift from the charge the way it did before r151.
//
// FLOW BILLS ITS CLOCK AGAIN (r326, owner's call). r234 exempted it on the
// reasoning that its clock is the countdown to the inspection, so interacting
// could summon the boss early - true, and the owner's answer is that summoning it
// early is exactly what a cost should feel like there. Flow was the one mode
// where touching the board was free, which made its swaps and discards pure
// upside in a mode whose only pressure is Focus decay.
//
// A mode that really has no clock to bill still answers false: a picker-built run
// that chose "no time limit" is forced to `timeCost: 'no'` (js/picker-mode.js),
// and there is nothing there for a second to come off.
function interactTimeCostsOn() {
  if (typeof ACTIVE_MODE !== 'undefined' && ACTIVE_MODE && ACTIVE_MODE.timeIsCurrency === false) return false;
  return true;
}

// FLOW PAYS LESS PER TOUCH, because its clock is asked to cover much more. A
// Classic 3:00 clock buys ONE round; Flow's 5:00 covers every level-up until the
// inspection (flowNextRoundSeconds only refills at run start and after a boss),
// so the same 8s swap is several times dearer there. Half price is the owner's
// "maybe make them cost a little less".
//
// This is the ONE multiplier, and it returns 0 when costs are off - so a caller
// that multiplies by it needs no second test, and the quote in the Time pop-up
// reads the same number the charge does.
const FLOW_INTERACT_TIME_MULT = 1;   // r728: was 0.5
function interactTimeCostMult() {
  // The Flow deck editor's swaps and discards are free of the CLOCK (r395) -
  // that screen sits between rounds, so it spends the round's leftover STOCK
  // and not the session clock the inspection is counting down to. Asked here
  // because this is the one number the two charge sites and the Time pop-up all
  // read, so the quote and the charge cannot drift (r326).
  if (typeof deckEditFreeInteract === 'function' && deckEditFreeInteract()) return 0;
  if (!interactTimeCostsOn()) return 0;
  // r728 (owner): Flow pays the full price now; FLOW_INTERACT_TIME_MULT (r326's half rate) is 1.
  if (typeof flowActive === 'function' && flowActive()) return FLOW_INTERACT_TIME_MULT;
  return 1;
}

function updateClockUI() {
  const secs = Math.max(roundSeconds, 0);
  const m = Math.floor(secs/60);
  const s = secs%60;
  const clockEl = document.getElementById('clock');
  const barEl = document.getElementById('clock-bar');
  clockEl.textContent = `${m}:${s.toString().padStart(2,'0')}`;
  const _dur = currentRoundDuration();
  // FLOW INVERTS THE BAR (r376). Everywhere else this clock is a ROUND's and
  // draining is what it means: the bar is the time you have left. In Flow it is
  // a SESSION clock counting down to the inspection, and nothing on screen said
  // so - the bar drained exactly like a round's and the round never ended. It
  // FILLS toward the skull at the right-hand end instead, so the readout reads
  // as an approach. The digits are unchanged: "how long until the review" is the
  // same number as "how much time is left". During the boss itself the window IS
  // a round clock again, so the drain comes back.
  // clockTrackFills() (js/clock-track.js) is the ONE answer to "is this bar
  // filling or draining" - every decoration drawn on the track places itself
  // through it too, so the hatching can never end up on the wrong half.
  const _fillsUp = (typeof clockTrackFills === 'function')
    ? clockTrackFills()
    : ((typeof flowActive === 'function' && flowActive())
       && !(typeof bossActive !== 'undefined' && bossActive));
  const _fill = _fillsUp ? (1 - secs/_dur) : (secs/_dur);
  barEl.style.width = (_fill*100)+'%';
  const vf = document.getElementById('vclock-fill'); if (vf) vf.style.width = (_fill*100)+'%';
  // The 30s bands, the Trick windows and the level-up marks (js/clock-track.js).
  if (typeof renderClockTrack === 'function') renderClockTrack();
  clockEl.classList.toggle('clock-paused', pipeTimerPaused);
  if ((typeof clockToGo === 'function' ? clockToGo() : secs) <= 10) { clockEl.classList.add('urgent'); barEl.classList.add('urgent'); }
  else { clockEl.classList.remove('urgent'); barEl.classList.remove('urgent'); }
}

function stopTimers() {
  clearInterval(roundInterval);
  roundInterval = null;
  stopFocusDecay();
  stopClockTick();
  cdStopTicker();                   // and strip every cooldown badge (js/cooldown.js)
  // The board is about to be taken away or replaced; never leave it holding a
  // freeze tilt or a mirror stack behind an overlay (js/clock-fx.js).
  if (typeof resetClockFx === 'function') resetClockFx();
}

// ══════════════════════════════════════════════
// ROUND END
// ══════════════════════════════════════════════
function onRoundEnd() {
  // Since r205 the boss runs on this same clock, so reaching zero during a boss is
  // the boss window expiring - the boss's own loss path, not a missed round goal.
  if (bossActive) { endBoss(false); return; }
  // A challenge round that met its goal but not its cards is cleared and failed
  // (js/challenge-round.js); it ends the round itself.
  if (typeof crOnClockOut === 'function' && crOnClockOut()) return;
  // Flow: the clock is a 5-minute SESSION clock, not a round clock. Reaching zero
  // summons the boss on the board as it stands - there is no round to fail here, and
  // no goal to have missed. (During the boss itself the boss timer owns the clock, so
  // this can only be the session clock.)
  if (typeof flowActive === 'function' && flowActive() && !bossActive) {
    if (roundInterval) { clearInterval(roundInterval); roundInterval = null; }
    flowTriggerBoss();
    return;
  }
  if (challengeActive) {
    // Timer expired with challenge incomplete
    if (hasTrick('resilience') && !resilienceUsed) {
      resilienceUsed = true;
      roundSeconds = Math.max(10, ROUND_DURATION - roundPenaltySeconds);
      updateClockUI();
      showMessage('SECOND CHANCE - FINISH THE CHALLENGE!', '#c9a84c');
      startRoundTimer();
      return;
    }
    resolveChallenge(false);
    if (typeof runOverSet === 'function') runOverSet(true);   // r817
    setTimeout(() => onGameEnd(true), 2300);
    return;
  }
  // Normal mode: once the goal is reached, the score-dance → interlude owns the
  // whole round transition. Ignore a stray/late timer tick so the legacy
  // level-up flow (showLevelUpScreen / trick pick) can never fire on top of it.
  if ((isActMode() || match3Active()) && goalReachedThisRound) return;
  _onRoundEndCore();
}

function _onRoundEndCore() {
  // goalReachedThisRound means the goal hand was already played even if the dance is still running
  if (roundQuotaMet() || goalReachedThisRound) {
    cancelDance();
    suppressScoreDisplay = false;
    if (heldBackScore > 0) { score += heldBackScore; heldBackScore = 0; }
    triggerLevelUp();
    return;
  }
  if (hasTrick('resilience') && !resilienceUsed) {
    resilienceUsed = true;
    roundSeconds = Math.max(10, ROUND_DURATION - roundPenaltySeconds);
    updateClockUI();
    flashScore(0);
    showMessage('SECOND CHANCE', '#c9a84c');
    return;
  }
  if (hasKnack('safety_net') && !safetyNetUsed) {
    safetyNetUsed = true;
    roundSeconds = 30;
    updateClockUI();
    flashScore(0);
    showMessage('🪢 Safety Net - 30s extension!', 'var(--gold)');
    startRoundTimer();
    return;
  }
  onGameEnd(true);
}

// ══════════════════════════════════════════════
// TOASTS (r197)
// ══════════════════════════════════════════════
// 275 call sites shared ONE element and one 0.9s animation, in a serif the game
// uses nowhere else, with no plate behind it - so two messages in the same second
// clobbered each other, and a single one was gone before it could be read against
// a board of playing cards. Now each message is its own element in a stack, with
// the house type, a solid plate and a readable dwell.
//
// Everything still enters through showMessage(text, color), so no call site
// changed. `opts` is for the new callers that want an icon or a longer hold.
const TOAST_MAX = 4;             // more than this on screen at once is noise
const TOAST_MS  = 2200;          // long enough to read a short line, twice
let _toastLayer = null;

function toastLayer() {
  if (_toastLayer && _toastLayer.isConnected) return _toastLayer;
  _toastLayer = document.getElementById('toast-layer');
  if (!_toastLayer) {
    _toastLayer = document.createElement('div');
    _toastLayer.id = 'toast-layer';
    // OUTSIDE #cabinet, like every other fixed-position layer in this game: the
    // cabinet applies CSS `zoom`, which would scale a fixed element's coordinates.
    document.body.appendChild(_toastLayer);
  }
  return _toastLayer;
}

// ══ A REFUSED MOVE ALWAYS MAKES A NOISE (r378) ═══════════════════════════════
// Owner: *"do we play a sound for trying to discard or swap when you can't? Or
// when you try and buy a trick and can't, basically any time a move is
// disallowed, there should be a uh uh sound. Not harsh but obvious."*
//
// There WAS such a sound - `no_swaps`, catalogued as "Action refused" and
// covered by all four packs - and it reached about six of the forty-odd places
// the game turns a move down. Everywhere else the refusal was a red toast in
// silence, which on a board you are looking at reads as the tap not landing at
// all rather than as the game saying no.
//
// `refuse(text)` is the one way that is said, so a refusal cannot be added
// without its sound the way thirty of them were. It is deliberately NOT part of
// showMessage: plenty of red messages report something that HAPPENED (a card
// corrupted, a score lost to a boss) and are not the player being turned down.
//
// A MISS IS NOT A REFUSAL. A roll that passed you over is an outcome and gets
// sfxRewardBad; this is for a move the game would not let you make.
function refuse(text, opts) {
  try { sfxNoSwaps?.(); } catch (e) {}
  if (typeof ctlHaptic === 'function') ctlHaptic('refuse');
  if (typeof gridRefuseShake === 'function') gridRefuseShake();
  if (text) showMessage(text, (opts && opts.color) || 'var(--red)', opts);
}

// Something the player just did and can already see (a pick, a purchase, a
// sale, a resource the HUD already shows). It prints nothing; it is kept as a
// short log so the line is still there for anyone who wants to read it back.
// NOTICES.md lists every notice and which of the two it goes through.
const noticeLog = [];
function noteMessage(text) {
  if (!text) return;
  noticeLog.push(String(text)); if (noticeLog.length > 60) noticeLog.shift();
  if (typeof ptHistoryPush === 'function') ptHistoryPush(text, null, true);   // r627: the notice drawer lists it, dim
}

function showMessage(text, color, opts) {
  if (!text) return;
  const o = opts || {};
  // Printer notices (r432, js/print-toast.js) unless switched off in Settings.
  if (typeof printToastsOn !== 'undefined' && printToastsOn && !o.plain) return printToast(text, color, o);
  const layer = toastLayer();
  // Repeat suppression: the same line fired twice in a row bumps a counter on the
  // toast already up rather than stacking a duplicate under it.
  const last = layer.lastElementChild;
  if (last && last.dataset.msg === String(text) && !last.classList.contains('toast-out')) {
    const n = (parseInt(last.dataset.n || '1', 10) || 1) + 1;
    last.dataset.n = n;
    const badge = last.querySelector('.toast-x');
    if (badge) { badge.textContent = 'x' + n; badge.hidden = false; }
    else { const b = document.createElement('span'); b.className = 'toast-x'; b.textContent = 'x' + n; last.appendChild(b); }
    last.classList.remove('toast-bump'); void last.offsetWidth; last.classList.add('toast-bump');
    clearTimeout(last._toastTimer);
    last._toastTimer = setTimeout(() => dismissToast(last), o.ms || TOAST_MS);
    return last;
  }

  const el = document.createElement('div');
  el.className = 'toast' + (o.kind ? ' toast-' + o.kind : '');
  el.dataset.msg = String(text);
  if (color) el.style.setProperty('--toast-ink', color);
  if (o.icon) { const i = document.createElement('span'); i.className = 'toast-ico'; i.textContent = o.icon; el.appendChild(i); }
  const label = document.createElement('span');
  label.className = 'toast-text'; label.textContent = text;
  el.appendChild(label);
  const badge = document.createElement('span'); badge.className = 'toast-x'; badge.hidden = true; el.appendChild(badge);
  layer.appendChild(el);

  // Trim the overflow. This counts children to decide when to stop, so the
  // dismissal it calls HAS to remove the node synchronously - see dismissToast.
  // The extra guard is belt and braces: if a child ever refuses to leave, stop
  // rather than spin. A `while` over a count nothing decrements is a hard hang,
  // and this one froze the whole page the moment a 5th toast arrived.
  while (layer.children.length > TOAST_MAX) {
    const victim = layer.firstElementChild;
    dismissToast(victim, true);
    if (layer.firstElementChild === victim) { victim.remove(); break; }
  }
  el._toastTimer = setTimeout(() => dismissToast(el), o.ms || TOAST_MS);
  return el;
}

// `now` means GONE NOW, not "fade faster". The overflow trim in showMessage
// counts layer.children to decide when to stop, so a dismissal that only
// scheduled the removal left the count unchanged and the loop spinning - and a
// toast already wearing .toast-out returned at the top without removing anything,
// which made the spin permanent. Both are handled here rather than at the call
// site so any future caller of dismissToast(el, true) gets the same guarantee.
function dismissToast(el, now) {
  if (!el) return;
  if (el.classList.contains('toast-out')) {
    if (now && el.parentNode) el.remove();
    return;
  }
  clearTimeout(el._toastTimer);
  el.classList.add('toast-out');
  if (now) { if (el.parentNode) el.remove(); return; }
  setTimeout(() => { if (el.parentNode) el.remove(); }, 260);
}

// ══════════════════════════════════════════════
// BOSS SYSTEM
// ══════════════════════════════════════════════
// ══════════════════════════════════════════════
// BOSS SYSTEM (v2)
// ══════════════════════════════════════════════

// Boss preset definitions. Each preset has:
//   id, name, flavor (subtitle)
//   objective: { type: 'score', target } | { type: 'hand', handName, count }
//   modifiers: array of modifier ids (see applyBossModifiers)
//   params: optional tuning (voidPattern, stoneInjectCount, swapsDelta, lockedHand, etc.)
