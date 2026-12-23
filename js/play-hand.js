function generateHandFocus(hand, handCells, vultureSec) {
  {
    // Focus is generated from exactly two terms: hand COMPLEXITY (HAND_FOCUS, what
    // the hand is worth) and SPEED (how fast you played it after the last hand).
    // The r180 focus-rate entities scale those two terms rather than adding flat
    // Focus on top, so they multiply every other Focus source in the run instead of
    // stacking beside it. focusRateMods() reads the whole loadout in one place.
    const _fr = focusRateMods();
    // r571: an autoplayed hand (Overdrive, Autopilot) makes no Focus of its own.
    // r869 (owner): a Spot Checked hand makes no Focus of its own, and does not restart the speed bonus's clock.
    const _spotF = !!(spotCheckHand && spotCheckLeft > 0 && hand === spotCheckHand);
    spotCheckThisHand = _spotF;
    const _auto = _spotF || (typeof autoplayNoFocus === 'function' && autoplayNoFocus());
    // r748: Precision adds to the table and takes Focus off hands shorter than the
    // Hand Size (handFocusValue, js/protocols.js). A negative figure is not scaled.
    const _hf0 = (typeof handFocusValue === 'function') ? handFocusValue(hand, handLenNoKickers(handCells)) : (HAND_FOCUS[hand] || 0);
    const handFocus = _auto ? 0 : (_hf0 > 0 ? Math.round(_hf0 * _fr.complexity) : _hf0);
    const now = Date.now();
    const secondsSinceLast = lastHandTime > 0 ? (now - lastHandTime) / 1000 : Infinity;
    // window > 1 DILATES the speed curve: the clock is read as if less time had
    // passed, so you get the same speed bonus with twice as long to play.
    // r234: Pair / Flush of 3 / Flush of 4 earn HALF the speed bonus. The halving
    // is applied AFTER the rate mods and before the floor, so an Overclock or a
    // Flywheel still doubles what is left rather than being cancelled by it.
    const _halfSpeed = FOCUS_HALF_SPEED_HANDS.has(hand) ? 0.5 : 1;
    // r739: an improved All Hands' hands make half, then all, of their hand Focus; never the speed bonus.
    const _sweepF = (typeof sweepRunning === 'function' && sweepRunning()) ? ((BAL.all_hands && BAL.all_hands.focus) || 0) : 1;
    // r789 (owner): the round's first hand has no hand before it to be fast after, so it
    // earns no speed bonus (it used to read as played at 0 seconds: the full bonus).
    const _firstOfRound = firstHandThisRound || lastHandTime <= 0;
    const speedBonus = (_firstOfRound || _auto || _sweepF < 1 || (typeof sweepRunning === 'function' && sweepRunning()) || (typeof agenticPlaying === 'function' && agenticPlaying())) ? 0 : Math.floor(speedBonusFromTime(secondsSinceLast / _fr.window) * _fr.speed * _halfSpeed);
    let totalFocus = Math.round(handFocus * Math.min(1, _sweepF)) + speedBonus;
    // Rhythm: +Focus per hand (BAL.rhythm.focus)
    totalFocus += BAL.rhythm.focus * trickFires('rhythm');
    // Kaleidoscope no longer pays flat Focus here (r343): four or more suits in a
    // hand now applies the Focus multiplier a second time - see focusExtraApplies
    // in js/scoring.js, where both fMult sites read it.
    // Run focus tricks: Torrent (+1/card), Rogue Wave (+4/card if played in sequence)
    // REPLAY-WEIGHTED (r370, owner's rule): every per-card payer below counts a card
    // once per time it SCORES, so a card that replays twice pays three times.
    // _lastRetrigByCell is this hand's: captureRoundContrib ran the real calcScore
    // just before this, and nothing re-scores in between.
    const _rp = (r, c, x) => (_lastRetrigByCell && _lastRetrigByCell[cellKey([r, c, x])]) || 1;   // r732: a pulled cell's own key
    const _rsum = (pred) => handCells.reduce((n, cl) => n + (!pred || pred(cellCard(cl), cl[0], cl[1]) ? _rp(cl[0], cl[1], cl[2]) : 0), 0);
    const _isRunHand = ['Run of 3','Run of 4','Straight','Straight Flush'].includes(hand);
    if (_isRunHand) totalFocus += _rsum() * BAL.river_run.focus_per_card * trickFires('river_run');
    // Rogue Wave asks for its fire count only once the predicate holds (r296 - a
    // count asked for is a prime spent). hasTrick() still short-circuits
    // canBeOrderedRun, which is what the r203 note was really protecting: it reads
    // gridData, which is empty between screens, and calling it unconditionally
    // throws there (caught in a browser run).
    if (_isRunHand && hasTrick('correct_run') && canBeOrderedRun(handCells) && trickPickOne(0, handCells) === 2)
      totalFocus += BAL.correct_run.focus * trickFires('correct_run');
    // Resonance (r624): any hand with a pair in it (Pair, Two Pair, Full House, a
    // pair layered under anything) that holds a 2 or a 4 adds Focus per card.
    if (hasTrick('high_pair') && handCells.some(cl => cellCard(cl) && rkHas('high_pair', cellCard(cl).rank))) {
      const _hpComps = (typeof handComponentsFor === 'function' && handComponentsFor(handCells)?.components) || [];
      const _hpPair = ['Pair', 'Two Pair', 'Full House'].includes(hand) || _hpComps.some(c => ['Pair', 'Two Pair', 'Full House'].includes(c.name));
      if (_hpPair) totalFocus += _rsum() * BAL.high_pair.focus_per_card * trickFires('high_pair');
    }
    // Gnomes: each rank-5-and-below card scored adds its rank in Focus (Ace = 1)
    {
      // r625: ranks at or under BAL.before_the_tide.max_rank (improvements raise it); Ace is 1.
      const _rvOf = rk => { const v = rk === 'A' ? 1 : (RANK_ORDER[rk] || 0); return v >= 1 && v <= BAL.before_the_tide.max_rank ? v : 0; };
      const _btl = handCells.reduce((s, cl) => s + _rvOf(cellCard(cl)?.rank) * _rp(cl[0], cl[1], cl[2]), 0);
      if (_btl) totalFocus += _btl * trickFires('before_the_tide');
    }
    // Lucky Sevens: +3 Focus per 7 scored
    { const _sv = _rsum(cd => rkHas('lucky_sevens', cd?.rank)); if (_sv) totalFocus += _sv * BAL.lucky_sevens.focus * trickFires('lucky_sevens'); }
    // Threepeat: hand pip-sum divisible by 3 → one of rewind / mult / Focus
    { const _ps = handCells.reduce((s, cl) => s + (cellCard(cl) ? cardPips(cellCard(cl).rank) : 0), 0); if (_ps % 3 === 0 && hasTrick('ninesong') && ninesongPays(2, handCells)) totalFocus += BAL.ninesong.focus * trickFires('ninesong'); }
    // Wildfire (r897, owner): every 3rd hand of a same-hand streak adds Focus, one step more each time (3rd 5, 6th 10, 9th 15)
    if (hasTrick('wildfire') && lastHandType === hand && (streakCount + 1) % 3 === 0) totalFocus += TB('wildfire').focus * ((streakCount + 1) / 3) * trickFires('wildfire');
    // The Falcon: hands played while the clock is paused add +10 Focus
    if (clockPausedForHand()) totalFocus += BAL.frozen_moment.focus * trickFires('frozen_moment');
    // Hands of Blue: a 2×2 hand adds Focus. Crossroads: a + shaped hand adds Focus.
    if (isSquare(handCells)) totalFocus += BAL.shape_square.focus * trickFires('shape_square');
    if (isCross(handCells) && realHandOfSize(handCells, 5))  totalFocus += BAL.shape_cross.focus  * trickFires('shape_cross');
    if (hasTrick('serenity') && handCells.length > 1 && !handIsLine(handCells)) totalFocus += BAL.serenity.focus * trickFires('serenity');   // r651 fused
    // Study Hall (r205): every Nth card scored pays Focus. It used to need a marked
    // row/column AND a once-per-minute gate, which capped it at 3 fires a round for a
    // rare - the counter runs across the whole run instead, so a 5-card hand pays twice.
    // The counter is per CARD and independent of trickFires, so a rehearsed Study Hall
    // multiplies the payout rather than advancing the count faster.
    if (hasTrick('study_hall')) {
      const _prev = studyHallCards;
      // Replays count as additional cards scored (r346, owner's note): a 3-card hand
      // where each card replays twice counts 6. _lastHandRetrigs is this hand's -
      // calcScore ran before generateHandFocus.
      studyHallCards += handCells.length + Math.max(0, _lastHandRetrigs || 0);
      const _fires = Math.floor(studyHallCards / BAL.study_hall.every) - Math.floor(_prev / BAL.study_hall.every);
      if (_fires > 0) totalFocus += _fires * BAL.study_hall.focus * trickFires('study_hall');
    }
    // Groove / Overtime: tally cards scored from their marked line this round, then scale.
    if (hasTrick('groove')) {
      markCount_groove += _rsum((cd, r, c) => cellHasRowColBonus(r, c, 'groove'));
      const _gvf = Math.floor(markCount_groove / 2);
      if (_gvf > 0) totalFocus += _gvf * BAL.groove.focus_per_2 * trickFires('groove');
    }
    if (hasTrick('overtime')) {
      markCount_overtime += _rsum((cd, r, c) => cellHasRowColBonus(r, c, 'overtime'));
    }
    // 3rd Down: 3-card hands (or Pairs via Three's a Crowd) add Focus
    if (counts3CardHand(hand, handCells)) totalFocus += BAL.third_down.focus * trickFires('third_down');
    // Acorns: grant the trick's accumulated whole-number Focus (grows +0.05 per scored card, post-hand)
    { const _acf = Math.floor(bonusFocus_acorns); if (_acf > 0) totalFocus += _acf * trickFires('acorns'); }
    // Plan Ahead: every 3rd hand of the round adds Focus = average hands per round so far
    if ((handsPlayedRound + 1) % BAL.plan_ahead.every === 0) {
      totalFocus += BAL.plan_ahead.times * Math.max(1, Math.round((handsPlayedGame + 1) / Math.max(1, level))) * trickFires('plan_ahead');
    }
    // ── 4-card-hand family ──
    if (handCells.length === 4) {
      // Four Horse-man: random bonus - Focus/pause halves (pips/mult handled in calcScore)
      {
        const _fhf = trickFires('four_horseman');
        if (_fhf) {
          // One roll, paid once per firing - re-rolling per firing would turn a
          // duplicate into a different Trick (four chances at the good half).
          const _fhp = fourHorsemanPicks(handCells);   // r625: two picks at the 5th improvement
          if (_fhp.includes(2)) totalFocus += BAL.four_horseman.focus * _fhf;
          if (_fhp.includes(3)) pauseRound(BAL.four_horseman.pause * _fhf, 'four_horseman', 'trick');
        }
      }
      // Wait Four It: permanently buff the 4th card (scoring order) with +2s pause when
      // scored. Time buffs do not stack (r342): an already-buffed card is skipped, and
      // the skip runs BEFORE trickFires so a prime is never spent on a no-op.
      if (hasTrick('wait_four_it')) {
        const _p = scoringOrderCells(handCells)[3];
        const _cd = _p && gridData[_p[0]]?.[_p[1]];
        if (_cd && !cardTimeBuffed(_cd)) _cd._vulturePause = yokeGain('time', BAL.wait_four_it.pause * trickFires('wait_four_it'));
      }
    }
    // ── 5-card-hand family ── "a 5-card hand" is a real 5-card hand (r339)
    if (realHandOfSize(handCells, 5)) {
      totalFocus += _rsum() * BAL.five_stack.focus_per_card * trickFires('five_stack'); // +Focus/card (pips+mult handled in calcScore)
      pauseRound(BAL.five_second.pause_seconds * trickFires('five_second'), 'five_second', 'trick');                       // Five Second Rule → pause 5s
      // no face cards → +1 Focus Limit, this Trick's gains capped at +15 for the run.
      // The under-cap test runs BEFORE trickFires so a prime is never spent on a gain
      // that cannot land (r296's "ask only when about to pay").
      if (hasTrick('little_guys') && (focusCapGains['little_guys'] || 0) < BAL.little_guys.cap
          && !handCells.some(cl => rankIsFace(cellCard(cl)?.rank))) {
        const _lgf = gainFocusCap('little_guys', BAL.little_guys.cap_gain * trickFires('little_guys'), BAL.little_guys.cap);
        if (_lgf > 0) showMessage('the little guys! +' + _lgf + ' Focus Limit', '#a25cd8');
      }
    }
    if (totalFocus > 0) addFocus(totalFocus);
    else if (totalFocus < 0) removeFocus(-totalFocus);   // r748: only Precision's short hands go below 0
    // Quick Draw: hands played within BAL.quick_draw.window_ms of the previous add +1 Focus Limit (max +10)
    if (lastHandTime > 0 && secondsSinceLast * 1000 < BAL.quick_draw.window_ms
        && hasTrick('quick_draw') && (focusCapGains['quick_draw'] || 0) < BAL.quick_draw.cap) {
      const _qd = gainFocusCap('quick_draw', BAL.quick_draw.cap_gain * trickFires('quick_draw'), BAL.quick_draw.cap);
      if (_qd > 0) {
        // r708 owner: the raise costs a quarter of your Focus (like Expanse, nothing at the max).
        const _qdCut = Math.floor(focusNodes * BAL.quick_draw.focus_cut);
        if (_qdCut > 0) setTimeout(() => removeFocus(_qdCut), 300);
        showMessage('Quick Draw! +' + _qd + ' Focus Limit' + (_qdCut > 0 ? ', -' + _qdCut + ' Focus' : ''), '#a25cd8');
      }
    }
    // Collapsing Columns (Full House) / Richter (Four of a Kind): +10 Focus (was a
    // threshold advance; owner's sheet prices both as a flat grant)
    if (hand === 'Full House') { const _f = trickFires('full_house_streak'); if (_f > 0) addFocus(BAL.full_house_streak.focus * _f, 'full_house_streak'); }
    if (hand === 'Four of a Kind') { const _f = trickFires('richter'); if (_f > 0) addFocus(BAL.richter.focus * _f, 'richter'); }
    // Double Dutch: 3 pair-hands within 30s → +16 Focus (a non-pair hand breaks the streak)
    if (hasTrick('two_pair_mult')) {
      if (['Pair','Two Pair','Three of a Kind','Four of a Kind','Full House'].includes(hand)) {
        const _ddNow = Date.now();
        _ddPairTimes.push(_ddNow);
        _ddPairTimes = _ddPairTimes.filter(t => _ddNow - t <= BAL.two_pair_mult.window_ms);
        if (_ddPairTimes.length >= BAL.two_pair_mult.need_count) { const _ddf = BAL.two_pair_mult.focus * trickFires('two_pair_mult'); addFocus(_ddf, 'two_pair_mult'); _ddPairTimes = []; noteMessage(trickNameOf('two_pair_mult') + ' +' + _ddf + ' Focus', '#5aa9e6'); }
      } else { _ddPairTimes = []; }
    }
    // (Ripple's 30s cooldown is gone, r344: each adjacent-rank card rolls its own
    // deterministic 50% inside calcScore - nothing to consume here.)
    // One Twain (High Water, r708 owner): every Set pauses the clock 1s per Set played this
    // round, THIS one included - setsPlayedRound is bumped later in playHand, so +1 here.
    if (isSetHand(hand)) pauseRound(TB('high_water').pause_per_set * (setsPlayedRound + 1) * trickFires('high_water'), 'high_water', 'trick');
    // Dam Holding…: every Run pauses the clock a flat few seconds
    if (_isRunHand) pauseRound(TB('dam_holding').pause * trickFires('dam_holding'), 'dam_holding', 'trick');
    // Sundial knack: a hand where every card shares a column pauses the clock
    if (hasKnack('sundial') && handCells.length > 0 && handCells.every(([, hc]) => hc === handCells[0][1])) pauseRound(BAL.sundial.seconds, 'sundial', 'knack');
    // Metronome knack: playing this round's target hand type pauses the clock
    if (hasKnack('metronome') && hand === metronomeHandType) pauseRound(BAL.metronome.seconds, 'metronome', 'knack');
    // Double Jeopardy: each secretly marked cell pays 15s the first time a hand
    // scores from it, then is spent. Two cells in one hand pay twice.
    if (hasTrick('double_jeopardy') && doubleJeopardyCells.length) {
      const _djHits = doubleJeopardyCells.filter(m => handCells.some(([r, c]) => r === m.r && c === m.c));
      if (_djHits.length) {
        doubleJeopardyCells = doubleJeopardyCells.filter(m => !_djHits.includes(m));
        pauseRound(BAL.double_jeopardy.pause_seconds * _djHits.length * trickFires('double_jeopardy'), 'double_jeopardy', 'trick');
        // r625: from the 3rd improvement a hit also primes a random other Trick.
        if (BAL.double_jeopardy.prime_random) { const _djP = trickTray.filter(t => t.id !== 'double_jeopardy'); if (_djP.length) primeTrick(_djP[Math.floor(Math.random() * _djP.length)], _djHits.length, { src: 'double_jeopardy' }); }
      }
    }
    // Vulture buff: scored cards carrying the permanent "+Ns pause" buff pause the clock, counting
    // retriggers (each (re)trigger fires the buff). Not gated on hasTrick - the buff lives on the card.
    if (vultureSec) pauseRound(vultureSec);
    console.log('[FOCUS] hand=' + hand + ' base=' + handFocus + ' speedBonus=' + speedBonus + ' total=' + totalFocus + ' t=' + secondsSinceLast.toFixed(2) + 's');
  }

  // All Hands: if this hand + the previous cover a full row or column, +5 Focus and +5 credits
  if (hasTrick('clean_sweep')) {
    const _csCur = handCells.map(([r,c]) => r + '-' + c);
    const _csWin = new Set([..._csCur, ..._cleanSweepPrev]);
    let _csSwept = false;
    for (let r = 0; r < gridRows && !_csSwept; r++) { let _full = true; for (let c = 0; c < gridCols; c++) { if (!_csWin.has(r+'-'+c)) { _full = false; break; } } if (_full) _csSwept = true; }
    for (let c = 0; c < gridCols && !_csSwept; c++) { let _full = true; for (let r = 0; r < gridRows; r++) { if (!_csWin.has(r+'-'+c)) { _full = false; break; } } if (_full) _csSwept = true; }
    if (_csSwept) {
      // r346: flat +5 Focus and +5 credits (was a Focus threshold advance)
      const _csf = trickFires('clean_sweep');
      if (_csf > 0) {
        addFocus(BAL.clean_sweep.focus * _csf, 'clean_sweep');
        grantEntityCoins(BAL.clean_sweep.credits * _csf, 'trick', 'clean_sweep');
        noteMessage(`All Hands! +${BAL.clean_sweep.focus * _csf} Focus, +${BAL.clean_sweep.credits * _csf} credits`, '#5aa9e6');
      }
      _cleanSweepPrev = [];
    } else {
      _cleanSweepPrev = _csCur;
    }
  }

  // Head Start: +5 Focus on the round's first hand, one less each hand after, floored
  // at 0. handsPlayedRound is bumped AFTER scoring (see the Escalation note), so during
  // hand k it reads k-1 - the first hand sees 0 and pays the full amount. The amount
  // check runs before trickFires so a prime is never spent on a zero grant.
  if (hasTrick('first_play')) {
    const _fpAmt = Math.max(0, BAL.first_play.focus - handsPlayedRound);
    if (_fpAmt > 0) addFocus(_fpAmt * trickFires('first_play'), 'first_play');
  }
}

// ══════════════════════════════════════════════
// PLAY HAND
// ══════════════════════════════════════════════
function playHand() {
  if (typeof runIsOver === 'function' && runIsOver()) return;   // r817: the run is over
  // On grid-takeover screens the Play button is repurposed: BUY (shop) / CONFIRM (reward).
  if (typeof shopGridActive !== 'undefined' && shopGridActive) { shopGridBuySelection(); return; }
  if (rewardOnGrid) { confirmRewardPath(); return; }
  // Match-3: the board plays its own matches (match3Resolve). Manual play is off.
  if (match3Active()) { dbgEvent('info', 'play ignored (match-3 auto-plays)'); return; }
  if (roundEnded) { dbgEvent('warn', 'play ignored (level ended)'); return; }
  // r773: while a cascade runs (Overdrive, Autopilot, All Hands: js/cascade.js) only the cascade plays; PLAY (button, key, drag) is off.
  if (typeof cascadeRunning === 'function' && cascadeRunning() && !cascadePlaying()) { dbgEvent('info', 'play ignored (cascade)'); return; }
  if (typeof logisticsRunning === 'function' && logisticsRunning()) return;   // r647
  // r472: Flow's boss wipe (flowTriggerBoss -> bossApproachWipe -> triggerBoss) is
  // ~1s of live board. A hand clearing the goal there opened the reward chain on
  // top of the boss and soft-locked it.
  if (typeof flowBossFighting !== 'undefined' && flowBossFighting && !bossActive) { dbgEvent('warn', 'play ignored (boss arriving)'); return; }
  if (typeof bossJumpRunning === 'function' && bossJumpRunning()) { dbgEvent('info', 'play ignored (skipping to the boss)'); return; }   // r606
  // r652 / r661 (owner): a hand picked out of falling cards plays NOW; every card falls on
  // its own (js/card-fall.js) and the dance flies each one from where it is drawn.
  if (animating) { pendingAction = 'play'; dbgEvent('info', 'play queued (animating)'); scheduleQueuedRetry(); return; }
  // r200: the minimum selection is a rule, not just a disabled button - keyboard
  // and queued-action paths reach here without going past the button's state.
  // r726: a Pestilence card in the selection is not part of the hand (js/horsemen.js). It is
  // pulled out here, so nothing below sees it, and handed back once the hand commits: its
  // spread clock resets and it stays on the grid. With no hand it goes back into the selection.
  if (typeof sleightOnlyRefusePlay === 'function' && sleightOnlyRefusePlay(selected)) return;   // r739: Theta is Discard only
  const _pestSel = selected.filter(([r, c]) => gridData[r]?.[c]?._curseCard === 'pest');
  if (_pestSel.length) selected = selected.filter(([r, c]) => gridData[r]?.[c]?._curseCard !== 'pest');
  if (typeof handMinSelection === 'function' && selected.length < handMinSelection()) {
    // Roll Call (r278) pulls every card of its rank into the hand, so a selection
    // that is short on its own can still be legal. The count is asked for BEFORE
    // the guard decides, because "if the card is selected alone, that can ignore
    // the minimum if there are enough cards on the board" is the whole point of
    // the state. rollCallPullCells is pure, so asking twice costs nothing.
    const _rcN = (typeof rollCallPullCount === 'function') ? rollCallPullCount(selected) : 0;
    if (selected.length + _rcN < handMinSelection()) {
      if (_pestSel.length) selected = [...selected, ..._pestSel];
      dbgEvent('warn', 'play: below minimum selection', { selected: selected.length, min: handMinSelection() });
      return;
    }
  }
  cancelAutoSubmit();
  dragGrace = false;
  console.log('[PLAY] entry', { score, goal: roundGoal, goalReachedThisRound, bonusWindowActive, animating, hasDance: !!danceAbortController });
  let result = findBestHand(selected);
  // Roll Call (r278, js/card-states.js): every card of its rank on the board
  // joins the hand. It runs BEFORE the no-hand bail, unlike the Ringer below,
  // because it can MAKE the hand rather than merely improve one - a lone Roll
  // Call 7 with three other 7s on the board is a Four of a Kind that
  // findBestHand, which only ever builds connected subsets, could never find.
  // r572: a sweep's hands are fixed; Roll Call and the Ringer could pull a card another hand holds.
  const _sweeping = typeof sweepPlaying === 'function' && sweepPlaying();   // one of All Hands's planned hands
  const _rollCall = (!_sweeping && typeof rollCallAugment === 'function') ? rollCallAugment(result, selected) : null;
  if (_rollCall) { result = _rollCall.result; selected = [...selected, ..._rollCall.cells]; }
  // r805 (owner): Whiteout. One more card touching the selection that makes a BETTER hand
  // (or a hand where there was none) is played with it. After Roll Call, like the Ringer not before the bail.
  if (!_sweeping && typeof whiteoutAugment === 'function') { const _wo = whiteoutAugment(result, selected); if (_wo) { result = _wo.result; selected = [...selected, _wo.cell]; } }
  if (!result) { if (_pestSel.length) selected = [...selected, ..._pestSel]; dbgEvent('warn', 'play: no valid hand', { selected: selected.length, animating, falling, roundEnded, dance: !!danceAbortController, swapPending: !!swapPending, swiping: isSwiping }); console.log('[PLAY] no result, exiting'); return; }
  // Abort any prior in-flight score dance ONLY now that we have a real hand to play.
  // (A spurious double-fire of Play on a now-empty selection must NOT cancel the
  //  in-progress dance - that was the "cards wiggle but never score" bug.)
  // r661 (owner): a hand played while another is still tallying JOINS THE SCORING QUEUE
  // (js/score-dance.js) instead of cutting it. Five hands at most; the sixth is refused
  // here, before anything is scored.
  const _queueIt = !!danceAbortController;
  if (_queueIt && typeof dncQueueFull === 'function' && dncQueueFull()) { refuse('Five hands scoring. Wait.'); dbgEvent('warn', 'play refused: scoring queue full'); return; }
  if (!_queueIt) {
    cancelDance();
    // r659: a dance cut mid-fly still owes the board its cards; they leave now (js/score-dance.js).
    if (typeof dncLeaveBoard === 'function') dncLeaveBoard();
  }

  // The Marker: a marked card is discarded instead of played, and takes every other
  // marked card in the same hand with it. Checked here - after we know there is a
  // real hand, before anything is scored or mutated - so a fizzled hand leaves no
  // trace in the contributions, the hand log or handsPlayedRound.
  if (typeof bossMarkerIntercept === 'function' && bossMarkerIntercept([...selected])) return;

  // The Ringer (js/sleights-runtime.js): pull in one more card off the board when
  // that makes a better hand. Runs HERE rather than inside findBestHand, which
  // also feeds the live preview and the auto-submit - augmenting there would
  // promise a card before the player had committed to the hand. It runs AFTER the
  // Marker intercept on purpose: a hand that is about to fizzle must not spend a
  // Ringer charge. The added cell joins `selected` so it is removed with the rest,
  // and joins handCells so the dance flies it into the preview.
  const _ringer = (!_sweeping && typeof ringerAugment === 'function') ? ringerAugment(result, selected) : null;
  if (_ringer) {
    result = _ringer.result;
    selected = [...selected, ...(_ringer.cells || [_ringer.cell])];   // r739: an improved Ringer may pull two
  }

  const playedCells = [...selected]; // capture before any path clears selection (for on_play sleights)
  // r635: the hand ends every running pause (js/discard.js); it still scores as played in it.
  if (typeof endPausesForPlay === 'function') endPausesForPlay();
  if (_pestSel.length && typeof pestPlayed === 'function') pestPlayed(_pestSel);   // r726: held off, stays on the grid
  const { hand, handCells, penaltyCells, penaltyPips } = result;
  _playedCardN = handCells.length;   // r913: what Giving 110% compares with the Hand Limit
  // Kickers (r326, renamed r385): cards inside the hand that no component claims.
  // Every hand may carry one; Tagalong allows more and makes them free. Unless
  // free (or scoring, under Pip In) their pips come off the score, and unless
  // free their pip value is charged to the clock below, after the hand scores.
  //
  // RECOMPUTED HERE rather than read off `result`, because the Ringer and Roll
  // Call both SPREAD the result they were handed while replacing handCells - so
  // the fields findBestHand wrote describe the hand before the augment. Asking
  // handTagalongCells once, after the hand is final, is the only place that
  // cannot be stale (handComponentsFor is cached, so it costs nothing).
  const _tagCells = (typeof handTagalongCells === 'function') ? handTagalongCells(handCells) : [];
  // r385: kickerPipBill is 0 under Tagalong (free) and under Pip In (they score).
  const _tagPips  = (typeof kickerPipBill === 'function') ? kickerPipBill(_tagCells) : 0;
  // THE CELLS THAT SCORE (r385). Without Pip In a kicker scores nothing, so every
  // per-card payout after the score - card credits, time and Focus, the per-card
  // Focus payers, scaling buffs, card states, the Hallmark -
  // reads this rather than handCells. With Pip In a kicker is in it.
  const _scoredCells = (_tagCells.length && !(typeof kickersScore === 'function' && kickersScore()))
    ? handCells.filter(([r, c]) => !_tagCells.some(([tr, tc]) => tr === r && tc === c)) : handCells;
  // Charged Card (r571): the first card of this hand takes its buff before scoring.
  if (typeof chargedCardApply === 'function') chargedCardApply(handCells);
  // Snapshot contribution breakdown now, from pristine pre-mutation state.
  // Folded into the round tally at the commit points below (goal / normal).
  const _contribSnapshot = captureRoundContrib(result);
  // Cuckoo: tally this hand's retriggers (captureRoundContrib just ran calcScore on the real hand).
  // The Cuckoo (r346): every OTHER hand pauses the clock 1s per 5 replays this round.
  // handsPlayedRound reads k-1 during hand k, so this fires on hands 2, 4, 6...
  // The amount check runs before trickFires (r296).
  if (hasTrick('cuckoo')) {
    retriggersThisRound += _lastHandRetrigs;
    if ((handsPlayedRound + 1) % BAL.cuckoo.hands_between === 0) {
      const _cukBase = Math.floor(retriggersThisRound / BAL.cuckoo.per_replays);
      if (_cukBase > 0) pauseRound(_cukBase * trickFires('cuckoo'), 'cuckoo', 'trick');
    }
  }
  // General replay tally for the Contributions view (all hands, not just Cuckoo).
  if (_lastHandRetrigs > 0) replaysThisRound += _lastHandRetrigs;
  // Rewound Echo knack: each card replay this hand has a chance to rewind 2 seconds.
  if (hasKnack('replay_rewind') && _lastHandRetrigs > 0) {
    let _rw = 0;
    // COUNTABLE: each replay rolls, and past 100% one replay can pay twice.
    for (let i = 0; i < _lastHandRetrigs; i++) _rw += luckRoll(BAL.replay_rewind.chance) * BAL.replay_rewind.seconds;
    if (_rw > 0) if (typeof entityPing === 'function') entityPing('knack', 'replay_rewind');
    if (_rw > 0) rewindTime(_rw, `🔂 ${knackName('replay_rewind')} - rewound ${_rw}s`);
  }
  // Vulture: retrigger-aware pause-seconds from buffed cards in this hand (same fresh snapshot).
  const _vultureSec = _lastHandVultureSeconds;

  // ── Focus applies to THIS hand (r95) ──
  // Generate the Focus this hand earns BEFORE locking in its score, so the Focus the hand
  // builds up is the multiplier that scores it (previously that Focus only helped the NEXT hand).
  // lastPreHandFocus = the multiplier the hand STARTED at (dance shows this first), then the
  // recompute below sets lastCalcFocus = the multiplier AFTER this hand's Focus (dance beats up to it).
  lastPreHandFocus = focusMultiplier();
  // r296: every non-scoring payout below asks trickFires(), which records the ask -
  // that record is what lets runHandPriming spend the primes of a Trick paying in
  // Focus, seconds or credits, which the contributions ledger cannot see.
  if (typeof trickSuspPeek === 'function') trickSuspPeek(hand, handCells);   // r869: Suspension counts would-be triggers
  if (typeof resetTrickFires === 'function') resetTrickFires();
  // r785: the hand's forced triggers are known BEFORE Focus is made, so a forced Focus Trick whose
  // own condition is met counts the trigger (trickFires reads handForcedIds). calcScore is read-only
  // and its force rolls are deterministic, so this speculative pass names the same Tricks the banked one will.
  if (typeof calcNeedsTimeline === 'function' && calcNeedsTimeline()) {
    const _pl = {}, _svPFM = lastPreFocusMult;
    try { calcScore(hand, handCells, [], _pl); } catch (e) {}
    lastPreFocusMult = _svPFM;
    handForcedIds = (_pl.forcedIds || []).slice();
    if (handForcedIds.length) Promise.resolve().then(() => { handForcedIds = []; });
  }
  generateHandFocus(hand, _scoredCells, _vultureSec);
  // Re-score the winning hand now that Focus reflects this hand's own gains.
  // r399: the canonical score is taken WITH its ledger, and the dance and the
  // priming spend read that ledger rather than re-scoring. Both run AFTER the
  // bookkeeping below (streak counts, run streak, hands this round), so a re-score
  // there saw a streak one hand longer than the one this hand was scored at -
  // Kindling showed +12 on a streak of 2 that banked +8.
  const _bankContrib = [], _bankLedger = {};
  const finalScore = Math.max(0, calcScore(hand, handCells, _bankContrib, _bankLedger) - penaltyPips - _tagPips);
  result.finalScore = finalScore; // keep result in sync for the dance / downstream reads
  _ulLastHand = { score: finalScore, pips: _bankLedger.finalPips, mult: _bankLedger.finalMult };   // r706: max:handscore etc. (js/unlocks.js)
  result._bankContrib = _bankContrib;
  result._bankLedger = _bankLedger;
  handForcedIds = (_bankLedger.forcedIds || []).slice();   // r781: a forced Trick's other payouts count the trigger (trickFires)
  if (handForcedIds.length) Promise.resolve().then(() => { handForcedIds = []; });   // this hand's payouts only (they are all paid before playHand returns)
  // Hard Labour (r461): this hand's club scores, advanced in scalingCount after the
  // dance. It used to advance HERE, above the canonical score, so every hand was
  // scored five rungs (or however many clubs) further up the ladder than it had climbed.
  clubHitsPending = Math.max(0, _lastHandClubHits || 0);
  // r651: the scoring Tricks that paid this hand join the fired set (`_lastHandProcs` is this hand's calcScore, taken just above),
  // so MOST USED counts them and Separation Anxiety sees a fused Trick fire.
  if (typeof _lastHandProcs !== 'undefined' && typeof _trickFiredThisHand !== 'undefined') Object.keys(_lastHandProcs).forEach(id => { if (_lastHandProcs[id] > 0 && hasTrick(id)) _trickFiredThisHand.add(id); });
  // QRL (r484): say so when this hand ran into a quarter resource limit.
  if (_lastHandQrlReplayCut) qrlNotice('replay');
  if (_scoredCells.some(cl => qrlActiveKinds(cellCard(cl)))) qrlNotice('buff');
  // Snapshot this hand's replay counts NOW (a later calcScore elsewhere could overwrite the global).
  const _handRetrigByCell = { ..._lastRetrigByCell };
  // Card Market time cards: seconds carried by the individual cards in this hand.
  // Routed through rewindTime, never a raw `roundSeconds +=` - that is what keeps
  // the ceiling, the floater and the Kingfisher tally honest (see CLAUDE.md,
  // "Every rewind now goes through rewindTime()").
  if (typeof permTime !== 'undefined') {
    let _cardSecs = 0;
    _scoredCells.forEach(cl => {
      const _cd = cellCard(cl);
      if (_cd && _cd.rank && qrlBuffOn(_cd, 'time')) _cardSecs += (permTime[cardId(_cd)] || 0);
    });
    if (_cardSecs > 0) rewindTime(_cardSecs, `⏪ Your cards - rewound ${_cardSecs}s`);
  }
  // Card Market payday cards: credits carried by the individual cards in this
  // hand. REPLAY-WEIGHTED (unlike permTime): a card that scored three times pays
  // its credits three times - that is the owner's spec for the card state.
  if (typeof permCoins !== 'undefined') {
    let _cardCoins = 0;
    _scoredCells.forEach(cl => {
      const _cd = cellCard(cl);
      if (_cd && _cd.rank) {
        const per = qrlBuffOn(_cd, 'coins') ? (permCoins[cardId(_cd)] || 0) : 0;
        if (per) _cardCoins += per * (_handRetrigByCell[cellKey(cl)] || 1);
      }
    });
    if (_cardCoins > 0) { coins += _cardCoins; updateCoinsUI(); try { sfxCoin?.(); } catch (e) {} }
  }
  // Deck-edit Focus cards (r325): Focus carried by the individual cards in this
  // hand. Flat per scored card, like permTime - not replay-weighted.
  if (typeof permFocus !== 'undefined') {
    let _cardFocus = 0;
    _scoredCells.forEach(cl => {
      const _cd = cellCard(cl);
      if (_cd && _cd.rank && qrlBuffOn(_cd, 'focus')) _cardFocus += (permFocus[cardId(_cd)] || 0);
    });
    if (_cardFocus > 0 && typeof addFocus === 'function') addFocus(_cardFocus);
  }
  // r675: the rule Sleights. Once per scoring, so a card that replays pays again.
  if (typeof ruleEvenFocus === 'function') {
    const _rf = ruleEvenFocus(_scoredCells, _handRetrigByCell);
    if (_rf > 0 && typeof addFocus === 'function') addFocus(_rf, 'rule_evens', 'sleight');
    const _rs = ruleFaceSeconds(_scoredCells, _handRetrigByCell);
    if (_rs > 0) rewindTime(_rs, `⏪ Face cards - rewound ${_rs}s`, 'rule_faces', 'sleight');
    if (typeof ruleFacesSpend === 'function') ruleFacesSpend(_scoredCells);   // r859: a charge per face card played
    const _rc = typeof ruleEvenCredits === 'function' ? ruleEvenCredits(_scoredCells, _handRetrigByCell) : 0;   // r739
    if (_rc > 0) grantEntityCoins(_rc, 'sleight', 'rule_evens');
  }
  if (typeof orgChartSpend === 'function') orgChartSpend(_scoredCells);   // r841: Unionize, a charge a hand it replayed in
  // r739: Soul Mirror costs seconds when its rank scores (once a hand), and Whetstone sharpens on played cards beside it.
  if (typeof soulMirrorCharge === 'function') soulMirrorCharge(_scoredCells);
  if (typeof feedWhetstones === 'function') feedWhetstones(playedCells.filter(([r, c]) => !gridData[r]?.[c]?._isSleight || gridData[r][c].sleightId !== 'whetstone'));

  // Short Change (r483): a hand that used fewer cards than your Hand Limit pays
  // credits. It counts `playedCells` - everything this hand CONSUMED, which is
  // what "hand size" means and is the one array captured before any path clears
  // the selection - so the Ringer's and Roll Call's extra cards count too. Both
  // of those deliberately ignore the cap (r218), so a hand they push to or past
  // it does not pay, which is the rule reading as written rather than an
  // exception.
  //
  // It sits HERE, above all three dance sites, for r254's reason: the
  // boss-winning hand and the goal hand both return early further down, and
  // anything below those returns is bookkeeping only an ordinary hand gets.
  if (hasKnack('short_change') && typeof playedCells !== 'undefined') {
    const _scCap = (typeof limits !== 'undefined' && limits.selection) ? limits.selection.current : 0;
    if (_scCap > 0 && playedCells.length < _scCap) {
      const _scN = BAL.short_change.coins;
      coins += _scN;
      updateCoinsUI();
      if (typeof entityEffectFX === 'function') entityEffectFX('credits', _scN, { id: 'short_change', source: 'knack' });
      noteMessage(`${knackName('short_change')}: +${_scN} credit${_scN === 1 ? '' : 's'}`, 'var(--gold)');
    }
  }

  dbgEvent('ok', 'play ' + hand, { finalScore, cards: handCells.length });
  console.log('[PLAY] hand result', { hand, finalScore, scoreAfterAdd: score + finalScore });
  const scoreBeforeHand = score;
  score += finalScore;
  // r399: a shaped round (js/level-types.js) is credited from the same number. r839: before the
  // display, and the display can never stop the hand.
  if (typeof roundQuotaCredit === 'function') roundQuotaCredit(finalScore, handCells);
  try { if (typeof scoreRiseNote === 'function') scoreRiseNote(scoreBeforeHand); }   // r696: the SCORE box starts rolling toward the new total
  catch (e) { if (typeof dbgEvent === 'function') dbgEvent('error', 'scoreRiseNote: ' + (e && e.message)); }
  // Echo and Legacy both used to be applied here, at SCORE level. Both moved (r193):
  // Echo is now a per-card replay (js/scoring.js retrigger block) because its text is
  // "each card replays twice", and Legacy is now a ×mult so the MULT chip shows it.
  // Both flags are cleared below, after calcScore has read them.
  sleightNextHandDouble = false;
  sleightLegacyMult = false;
  // Reflect is once per round, and only calcScore knows whether it actually
  // replayed anything - so the lock is taken here, on the committed hand, never
  // inside calcScore (which findBestHand runs over every candidate).
  if (typeof reflectSpendForRound === 'function') reflectSpendForRound(handCells);
  // Rider (reward-grid penalty): the ridden Trick still works, it just bills you
  // for every proc. Billed HERE, off _lastHandProcs, because calcScore is run
  // over every candidate hand by findBestHand - charging inside it would empty
  // the clock on hover. A Trick that has left you carries the Rider away with it.
  if (riderTrickId) {
    if (!hasTrick(riderTrickId) && !(acquiredTricks || []).some(t => t.id === riderTrickId)) {
      riderTrickId = null;
    } else {
      const _procs = (_lastHandProcs || {})[riderTrickId] || 0;
      if (_procs > 0) {
        const _cost = _procs * BAL.rider.seconds_per_proc;
        roundSeconds = Math.max(1, roundSeconds - _cost);
        showTimeCost(`-${_cost}s`);
        updateClockUI();
      }
    }
  }
  // ── The passengers' time bill (r326) ──
  // Charged HERE, after the score has committed and beside the Rider's, so a hand
  // that wins the round still wins it however little clock is left - the same
  // ordering the Tollman's play surcharge relies on. interactTimeCostMult() is
  // folded in by tagalongSecondsFor, so a mode that does not bill the clock pays
  // nothing and Flow pays half.
  if (_tagCells.length) {
    const _tagSecs = (typeof tagalongSecondsFor === 'function') ? tagalongSecondsFor(_tagCells) : 0;
    if (_tagSecs > 0) {
      roundSeconds = Math.max(1, roundSeconds - _tagSecs);
      showTimeCost(`-${_tagSecs}s`);
      updateClockUI();
    }
    // Deliberately NO toast. At Selection Size 7 with the knack owned, 73% of
    // hands carry a passenger - one toast per hand is noise, and the bill has
    // already been stated twice before the commit: the card is red on the board
    // and the hand label prices it. showTimeCost's floater over the clock is the
    // game's existing vocabulary for "that just cost you seconds".
  }
  if (typeof trickSuspSettle === 'function') { trickSuspSettle(); trickExpireSettle(); }   // r869
  // Spot Check (reward-grid penalty): playing the flagged hand is what clears it.
  if (spotCheckHand && spotCheckLeft > 0 && hand === spotCheckHand) {
    spotCheckLeft--;
    if (spotCheckLeft <= 0) { spotCheckHand = null; showMessage('Spot Check cleared', 'var(--gold)'); }
    else noteMessage(`Spot Check: ${spotCheckLeft} more`, 'var(--cream-dim)');
  }
  if (sleightAmplifierMult) sleightAmplifierMult = 0;
  if (siphonMultX > 1) siphonMultX = 1;   // Siphon's ×3 is spent on this hand
  if (typeof focusKnacksAfterHand === 'function') focusKnacksAfterHand();   // r571: Double Down's count, Overdrive's x mult
  // Clock-mark Tricks: the pending pip/mult bonuses were already folded into finalScore - clear them now.
  pendingHandPips = 0; pendingHandMult = 0; pendingCardPips = 0;
  // Minute Hand's charge is spent here rather than inside calcScore because
  // calcScore is also called speculatively by findBestHand and the live preview.
  if (minuteHandCharges > 0 && hasTrick('minute_hand')) minuteHandCharges = 0;
  // Scaling card buffs: a card carrying permMultGrow / permPipsGrow raises its
  // own FLAT bonus now, so the growth shows on its next play (js/deck-grid.js).
  // (growCardScaling moved to scalingCount, after the dance - r370.)
  // Hallmark (r234): this round's marked card, if the hand scored it. After the
  // score commits, exactly like growCardScaling above and recordNaturalScale
  // below - a buff earned by a hand pays out on the NEXT one. Rolling it inside
  // calcScore would fire on every speculative re-score instead.
  // Card states (r278). Same slot and the same reason: a state's payout is
  // earned by this hand and lands on the next one, and anything rolled inside
  // calcScore would fire on every speculative re-score. The two states whose
  // payout HAS to change this hand (Callback's replays, Roll Call's pull) are
  // applied earlier and only spend their charge here, so there is one place a
  // charge is spent. Every played card is touched, not just the scored ones -
  // a penalty card was still committed and consumed.
  if (typeof cardStatesTouch === 'function') cardStatesTouch(playedCells.map(([r, c]) => gridData[r]?.[c]));
  if (typeof cardStatesOnUse === 'function') cardStatesOnUse(_scoredCells.map(cellCard), _scoredCells);
  if (typeof hallmarkResolve === 'function') hallmarkResolve(_scoredCells.map(cellCard));
  // Buried Treasure (r359): every scored diamond, replays included, rolls
  // (Luck / 2)% to multiply your credits by 1.1. The chance IS a share of Luck,
  // so it is not scaled by Luck a second time.
  if (hasTrick('buried_treasure') && coins > 0) {
    const _bt = BAL.buried_treasure, _p = Math.max(0, luckTotal() * _bt.luck_share / 100);
    let _hits = 0;
    _scoredCells.forEach(cl => {
      const cd = cellCard(cl);
      if (!cd || cd.suit !== '♦' || isWildCard(cd)) return;
      const reps = (_lastRetrigByCell && _lastRetrigByCell[cellKey(cl)]) || 1;
      for (let k = 0; k < reps; k++) if (Math.random() < _p) _hits++;
    });
    if (_hits) {
      if (typeof entityPing === 'function') entityPing('trick', 'buried_treasure');
      const _before = coins;
      let _after = coins; for (let k = 0; k < _hits; k++) _after = Math.max(_after + 1, Math.round(_after * _bt.credit_mult));
      if (trickFires('buried_treasure')) grantEntityCoins(_after - _before, 'trick', 'buried_treasure');
    }
  }
  // The Woodpecker's mark is never spent (r624, owner): a cell stays marked until the
  // next interval moves it, whatever scores from it.
  // Forced Trick fires are spent by the hand they paid for (js/force-trick.js).
  // Cleared here rather than in calcScore for the speculative-re-score reason
  // given there.
  if (typeof forcedTrickIds !== 'undefined' && forcedTrickIds.length) forcedTrickIds = [];
  // Natural Scaling: credit every hand type this play paid for - the primary and
  // any other family it layered (a same-suit run earns both). After the score is
  // committed, so the buff lands on the NEXT hand of that type, not this one.
  if (typeof recordNaturalScale === 'function') recordNaturalScale(hand, handCells);
  handsPlayed++;
  if (typeof stkCommit === 'function') stkCommit(handCells);   // r731 (Stacked): the pulled cards leave their stacks, scored
  // Record the hand for the SCORE-box hand log. Written here, not in the dance:
  // the dance is a presentation that can be interrupted or cut, whereas this is
  // the point the hand becomes a fact. handCells is read for card faces before
  // removeAndFall clears them.
  if (typeof logPlayedHand === 'function') logPlayedHand(hand, handCells, finalScore, { boss: bossActive });

  // Boss objective progress.
  // Snapshot boss state BEFORE checkBossObjective - a boss-winning hand calls endBoss(),
  // which flips bossActive to false; without this snapshot the normal goal-reach below
  // would then also fire, double-running the interlude (boss grid + payout + new grid).
  const _bossThisHand = bossActive;
  if (_bossThisHand) checkBossObjective(hand, finalScore);

  // Lucky Seven knack: every 7th hand grants +1 swap
  if (hasKnack('lucky_seven') && handsPlayed % BAL.lucky_seven.interval_hands === 0) {
    swaps = Math.min(99, swaps + BAL.lucky_seven.swaps);
    noteMessage('🎯 LUCKY SEVEN - +1 SWAP', '#c9a84c');
  }
  if (finalScore > highestHandScore) { highestHandScore = finalScore; highestHandName = hand; }
  // r634: which Tricks fired this hand (trickFires() records the ask), totalled
  // for the finale's MOST USED (js/finale.js). SAVE_VARS carries it.
  if (typeof _trickFiredThisHand !== 'undefined') _trickFiredThisHand.forEach(id => { trickFireTotals[id] = (trickFireTotals[id] || 0) + 1; });
  // The quarter keeps its own best, for the run report's per-quarter row.
  if (typeof recordQuarterBest === 'function') recordQuarterBest(hand, finalScore);
  if (hand === 'Full House' && hasTrick('full_house_streak')) fullHouseThisRound++;

  // Check challenge progress
  if (challengeActive) checkChallengeAfterHand(result, handCells);
  // Challenge round cards (js/challenge-round.js). Before the goal check below, so
  // the hand that solves the last card can also be the hand that ends the round.
  if (typeof crOnHand === 'function') crOnHand(hand, handCells, finalScore);

  // on_play sleights (Shortcut challenge-complete) fire when played
  fireSleightsOnPlay(playedCells, handCells, hand);
  if (typeof dexFireOnPlay === 'function') dexFireOnPlay(playedCells, handCells, hand);   // r741: Dexterous, the rest of the Sleights
  // Spectrum deck fixtures: count this hand against any fixture it scored beside.
  if (typeof fireAdjacentSleights === 'function') fireAdjacentSleights(handCells);

  updateCounters(hand, handCells);
  checkUnlocks();

  // The boss-winning hand takes the SAME exit as a goal hand (r237): freeze
  // input, stop the clock, and let the dance play the full finale. The dance
  // ends the boss via bossSettleWin() where it would start the interlude.
  // Sits HERE, below the shared post-score bookkeeping, not up beside
  // checkBossObjective (r254): the early return used to skip Lucky Seven,
  // highestHandScore, recordQuarterBest, on_play Sleights, updateCounters and
  // checkUnlocks for the boss-winning hand alone - visibly, the run report's
  // boss quarter printed no best hand. Pre-r237 all of it ran (endBoss was
  // synchronous and playHand carried on), so this restores that behaviour.
  if (_bossThisHand && typeof bossWinPending !== 'undefined' && bossWinPending && !goalReachedThisRound) {
    goalReachedThisRound = true;
    roundEnded = true;
    clearInterval(roundInterval); roundInterval = null;
    if (typeof scoreRiseHold === 'function') scoreRiseHold(scoreBeforeHand);   // r729: the winning hand waits for its own climb
    const toRemove = [...selected];
    selected = [];
    // Survival/Flow keep-board (r324): the goal hand's cells, so survivalDealNext
    // can remove exactly these rather than recycling the whole board.
    if (typeof svGoalCells !== 'undefined') svGoalCells = toRemove.map(rc => [...rc]);
    captureGoalHand(toRemove);   // r371: taken off the board at the round's end
    commitRoundContrib(_contribSnapshot);
    dncPlayOrQueue(result, toRemove, true /* goalHand */);
    runHandPriming(hand, handCells, result._bankContrib, result._bankLedger);
    scalingCount(hand, _scoredCells, _handRetrigByCell);
    climbAfterHand(_scoredCells);   // r398: after the dance took its ledger
    return;
  }

  // ── Check goal immediately after scoring ──
  // Suppressed during/just-after a boss: the boss objective system + post-boss reward
  // grid handle progression. (_bossThisHand catches the boss-winning hand, where endBoss
  // already set bossActive=false above.)
  if (!_bossThisHand && !bossActive && roundQuotaMet() && !goalReachedThisRound) {
    console.log('[GOAL] reached', { score, goal: roundGoal, finalScore });
    goalReachedThisRound = true;
    roundEnded = true; // freeze input immediately
    if (typeof scoreRiseHold === 'function') scoreRiseHold(scoreBeforeHand);   // r729: the winning hand waits for its own climb
    // Stop the round clock the instant the goal is met (unless a challenge is
    // still pending - that path keeps its own timer running). This freezes the
    // clock as a clear "goal reached" signal AND prevents a late timer tick from
    // firing the legacy level-up flow mid-dance - the double level-up / stray-
    // trick bug that surfaced when the clock hit 0 during the win animation.
    if (!challengeActive) { clearInterval(roundInterval); roundInterval = null; }
    const toRemove = [...selected];
    selected = [];
    // Survival/Flow keep-board (r324): see the boss-win site above.
    if (typeof svGoalCells !== 'undefined') svGoalCells = toRemove.map(rc => [...rc]);
    captureGoalHand(toRemove);   // r371: taken off the board at the round's end
    commitRoundContrib(_contribSnapshot); // goal-clearing hand counts toward the tally
    // Run the score animation; goal interlude fires at end of dance via isGoalHand path
    dncPlayOrQueue(result, toRemove, true /* goalHand */);
    runHandPriming(hand, handCells, result._bankContrib, result._bankLedger);
    scalingCount(hand, _scoredCells, _handRetrigByCell);
    climbAfterHand(_scoredCells);   // r398: after the dance took its ledger
    return;
  }

  // ── Goal already reached - input is frozen, this shouldn't fire ──
  if (goalReachedThisRound) {
    console.log('[POST-GOAL] hand attempted after goal - ignoring');
    score -= finalScore;
    handsPlayed--;
    if (typeof unlogLastHand === 'function') unlogLastHand();   // the hand is being unwound
    if (finalScore > highestHandScore) { highestHandScore -= finalScore; }
    if (hand === 'Full House' && hasTrick('full_house_streak')) fullHouseThisRound--;
    return;
  }

  // (Animating is guarded at the top of playHand now - a hand submitted mid-animation
  //  is queued and auto-executed once the animation settles, instead of silently failing.)

  // ── Focus for this hand was already generated above (generateHandFocus), so it could
  //    multiply THIS hand's score. Just reset the decay countdown now. ──
  resetFocusDecayTimer();

  // ── THE LAST THREE RAW `roundSeconds +=` SITES, converted (r183) ──────────
  // Deluge, Threepeat and Blood Diamonds were rewinds in everything but name.
  // Writing roundSeconds directly skipped ALL FOUR of the things rewindTime()
  // does: the ROUND_DURATION cap, the ⏪ floater, the rewoundSecondsRound /
  // rewindsThisRound tallies that The Kingfisher and the Time pop-up read, and
  // the boss guard (a boss runs its own clock, so adding to roundSeconds during
  // one did nothing you could see). They now go through the same door as every
  // other rewind, which is also what makes them count for Kingfisher.
  //
  // rewindTime() adds to rewoundSecondsRound itself, so these no longer touch
  // timeManipRound - doing both would double-count them in the payout's
  // "Time manipulation" row (scoring.js sums the two).
  // Deluge: Flushes rewind the clock
  // r859: v6 (any_size) takes a Flush of any size (a flush layer on the hand counts).
  if (hand === 'Flush' || (BAL.deluge.any_size && hasTrick('deluge') && handLayersFor(hand, handCells).some(n => /^Flush/.test(n)))) { const _dl = BAL.deluge.seconds * trickFires('deluge'); if (_dl > 0) rewindTime(_dl, `🌊 ${trickNameOf('deluge')} - rewound ${_dl}s`); }
  // Overtime (r182): a REWIND, and now routed through the real rewind path.
  // It used to add raw seconds straight onto roundSeconds, which meant it was a
  // rewind that the game did not know was a rewind - it never showed the ⏪
  // floater, never counted toward Kingfisher or the round's rewind tally, and
  // was not capped at the round length. rewindTime() does all four, and returns
  // 0 during a boss (bosses run their own clock), which is the correct no-op.
  {
    const _otf = Math.floor(markCount_overtime / 5);   // r859 (owner): per 5 cards (was 3)
    const _os = _otf > 0 ? _otf * BAL.overtime.seconds_per_5 * trickFires('overtime') : 0;
    if (_os > 0) rewindTime(_os, `⏱ Overtime - rewound ${_os}s`);
  }
  // Right Time: each card scored in its marked line pauses the clock (rewind conversion pending, task #10)
  // r922: a fused Trick's second line pauses its own seconds (pause2)
  { const _rtB = TB('right_time'), _rt = _scoredCells.reduce((n,[r,c]) => { const k = markedLineKind(r, c, 'right_time'); return k ? n + ((k === 'extra' && _rtB.pause2) ? _rtB.pause2 : _rtB.pause_seconds) * (_handRetrigByCell[r + '-' + c] || 1) : n; }, 0); if (_rt > 0) pauseRound(_rt * trickFires('right_time'), 'right_time', 'trick'); }
  // Threepeat: hand pip-sum divisible by 3 → rewind (r183)
  {
    const _ps = handCells.reduce((s, cl) => s + (cellCard(cl) ? cardPips(cellCard(cl).rank) : 0), 0);
    if (_ps % 3 === 0 && hasTrick('ninesong') && ninesongPays(0, handCells)) {
      const _ns = BAL.ninesong.seconds * trickFires('ninesong');
      if (_ns > 0) rewindTime(_ns, `🔁 Threepeat - rewound ${_ns}s`);
    }
    // r859 (owner, silent): a rewind-only outcome never comes twice in a row (js/scoring.js ninesongPick).
    if (_ps % 3 === 0 && hasTrick('ninesong')) ninesongLastRewind = ninesongPick(handCells) === 0;
  }
  // Blood Diamonds (r346): a hand of EXCLUSIVELY hearts and diamonds - every card one
  // of the two, at least one of each - grants +5 credits but COSTS 10 seconds. Wilds
  // have no suit, so a wild in the hand breaks "exclusively", which reads right.
  if (hasTrick('monochrome')) {
    const _bdc = handCells.map(cellCard).filter(Boolean);
    const _bdOk = _bdc.length > 0 && _bdc.every(c => c.suit === '♥' || c.suit === '♦')
      && _bdc.some(c => c.suit === '♥') && _bdc.some(c => c.suit === '♦');
    if (_bdOk) {
      const _bdf = trickFires('monochrome');
      if (_bdf > 0) {
        const _bdCoins = BAL.monochrome.coins * _bdf, _bdSecs = BAL.monochrome.seconds * _bdf;
        grantEntityCoins(_bdCoins, 'trick', 'monochrome');
        roundSeconds = Math.max(1, roundSeconds - _bdSecs); updateClockUI();
        showMessage(`💎 ${trickNameOf('monochrome')} - +${_bdCoins} credits, -${_bdSecs}s`, 'var(--gold)');
        if (typeof showTimeCost === 'function') showTimeCost(`-${_bdSecs}s`);
      }
    }
  }

  // ── Playing a hand is free by default (owner request, r50) - base cost is 0. ──
  // BUT a reward-grid "Hands +Ns" debuff sets playHandCostThisRound > 0; when it does,
  // that penalty is now live (owner: "make sure that debuff works"). No debuff → 0 → free.
  if (playHandCostThisRound > 0) {
    roundSeconds = Math.max(1, roundSeconds - playHandCostThisRound);
    if (typeof showTimeCost === 'function') showTimeCost(`-${playHandCostThisRound}s`);
    updateClockUI();
  }
  // Leech curse cards (r590, js/boss.js): each one touching the hand costs its seconds.
  if (typeof curseCardsTouching === 'function') {
    const _lc = curseCardsTouching(playedCells, 'leech') * CURSE_CARD_DEFS.leech.secs;
    if (_lc > 0) { roundSeconds = Math.max(1, roundSeconds - _lc); if (typeof showTimeCost === 'function') showTimeCost(`-${_lc}s`); updateClockUI(); }
  }

  // ── Boss bookkeeping, deliberately HERE ───────────────────────────────────
  // This is after `score += finalScore` and after checkBossObjective, which is the
  // same ordering The Tollman's time charge uses and for the same reason: a hand
  // you cannot afford still counts if it is the hand that wins the round.
  if (bossActive) {
    // The Grind: remember what was played, so the next one of these pays less.
    if (typeof bossGrindPush === 'function') bossGrindPush(hand);
    // The Inspector: the hand it asked for has been seen.
    if (typeof bossInspectHand !== 'undefined' && bossInspectHand && hand === bossInspectHand) bossInspectDone = true;
    // The Tax Man: credits per card. Run dry and the round is lost.
    const _fee = (typeof bossPlayFeeFor === 'function') ? bossPlayFeeFor(handCells.length) : 0;
    if (_fee > 0) {
      if (coins < _fee) {
        coins = 0; updateCoinsUI();
        showMessage('OUT OF CREDITS', 'var(--red)');
        if (typeof endBoss === 'function') { endBoss(false); return; }
      }
      coins -= _fee; updateCoinsUI();
      showMessage(`-${_fee} credits`, 'var(--red)');
    }
  }

  // Streak tracking
  const now = Date.now();
  if (typeof syncopationOnHand === 'function') syncopationOnHand(hand, lastHandType);   // r739: Syncopation, a Knack now
  if (hand === lastHandType) {
    streakCount++;
    // The Starling: every 2nd hand of an unbroken same-type streak grants +1 discard
    if (hasTrick('starling') && streakCount % 2 === 0) {
      discards = Math.min(99, discards + 1);
      noteMessage('📋 Type A - +1 discard', '#8fc98f');
    }
    // Re-arming progress for Combo Keeper
    if (!streakSaveArmed) {
      streakSaveProgress++;
      if (streakSaveProgress >= 2) { streakSaveArmed = true; streakSaveProgress = 0; }
    }
  } else {
    // Different hand type - would normally break the streak
    if (hasKnack('combo_keeper') && streakSaveArmed && lastHandType !== null) {
      // Save the streak: consume the save, leave streakCount + lastHandType intact
      streakSaveArmed = false;
      streakSaveProgress = 0;
    } else {
      streakCount = 1;
      lastHandType = hand;
      // Off-type hand without an active save resets re-arm progress too
      streakSaveProgress = 0;
    }
  }
  if (!spotCheckThisHand) lastHandTime = now;
  lastHandRoundSeconds = roundSeconds; // for The Heron, snapshotted AFTER this hand's own check above

  // Traveler: a hand that doesn't extend a same-type streak (streakCount stays at 1) counts;
  // every 3 such "no-streak" hands grants +1 swap. Feeds resource-hoarding Tricks (Hyperphagia).
  if ((hasTrick('mockingbird') || hasKnack('mockingbird')) && streakCount === 1) {   // a Knack since r708
    _altSwapCount++;
    if (_altSwapCount >= 4) { _altSwapCount = 0; swaps = Math.min(99, swaps + 1); discards = Math.min(99, discards + 1); noteMessage(`🧳 ${knackName('mockingbird')} - +1 swap, +1 discard`, '#8fbfd9'); }
  }

  // Hyperphagia (was Hoarder House): playing a hand rewinds the clock 1s per 2 unspent manipulate actions (swaps + discards).
  {
    const _mgf = Math.floor((swaps + discards) / BAL.magpie.actions_per_second);
    const _sec = _mgf > 0 ? _mgf * trickFires('magpie') : 0;
    if (_sec > 0) rewindTime(_sec, `🏚️ Hyperphagia - rewound ${_sec}s`);
  }

  // Clockmaker knack: a single hand scoring ≥30% of the round goal rewinds the clock.
  if (hasKnack('clockmaker') && roundGoal > 0 && finalScore >= roundGoal * BAL.clockmaker.goal_fraction) {
    rewindTime(BAL.clockmaker.seconds, `⏱️ Clockmaker - big hand, rewound ${BAL.clockmaker.seconds}s`);
  }

  // Déjà Vu knack: playing the same ranks in two hands in a row rewinds the clock.
  {
    const _ranks = handCells.map(cellCard).filter(cc => cc && cc.rank && !cc._isSleight).map(cc => cc.rank).sort();
    const _rankKey = _ranks.join(',');
    if (hasKnack('deja_vu') && lastHandRankKey !== null && _rankKey !== '' && _rankKey === lastHandRankKey) {
      rewindTime(BAL.deja_vu.seconds, `🔁 Déjà Vu - rewound ${BAL.deja_vu.seconds}s`);
    }
    lastHandRankKey = _rankKey;
  }

  // ── Accumulating Trick effects (post-hand) ──
  handsPlayedRound++;
  handsPlayedGame++;   // Plan Ahead: cumulative hand count (per game)
  handTypesRound.add(hand);
  if (['Run of 3','Run of 4','Straight','Straight Flush'].includes(hand)) { runsPlayedRound++; runStreak++; }
  else runStreak = 0; // Wave Amplification: a non-Run breaks the consecutive-Run streak
  // Set counters (Undue Influence / Shaky Foundation). Increment AFTER scoring so calcScore saw the pre-hand count.
  if (isSetHand(hand)) {
    setsPlayedRound++;
    // Undue Influence: a Set with a face card grants credits = Sets played this round (incl. this one)
    if (handCells.some(cl => rkHas('undue_influence', cellCard(cl)?.rank))) {
      const _uiFaces = BAL.undue_influence.faces ? handCells.filter(cl => rkHas('undue_influence', cellCard(cl)?.rank)).length : 0;   // r625: improved once, the face cards pay too
      const _ui = (setsPlayedRound + _uiFaces) * trickFires('undue_influence');
      if (_ui > 0) { grantEntityCoins(_ui, 'trick', 'undue_influence'); noteMessage('Undue Influence +' + _ui + ' credits', 'var(--gold)'); }
    }
  }
  // Priming is settled AFTER the dance is handed the hand - runHandPriming, below
  // the goal checks, called from all three dance sites (r294).
  // Compound / Acorns / Feng Shui moved to scalingCount, after the dance (r370).
  // Assembly Line (r646): this hand's line cards (replays included) join this round's count
  if (hasTrick('assembly_line')) asmLine.cur += _lastHandAssemblyEnd;
  // Ley Line moved to scalingCount, after the dance (r370).
  // Temporal Rift (r342): a card scored at a row×column effect intersection gains +3s
  // REWIND when scored (permTime - the r211 pipeline, paid through rewindTime). The
  // once-per-minute gate is gone with the owner's new text; "time buffs do not stack"
  // is now the limiter, so each intersection card can only ever take it once.
  // Temporal Rift (r625): force-triggers the 3rd Trick per intersecting card; armed in calcScore's force list.
  // (All Hands's Focus advance now fires in generateHandFocus, before scoring, so it helps this hand.)

  // ── Card curses: apply per-score effects and work them off ──
  // Each scored cursed card ticks its curse down; at 0 the curse lifts.
  result.handCells.forEach(cl => {
    const card = cellCard(cl);
    if (!card || !card.rank || card._isSleight || card._isStone) return;
    const k = cardId(card);
    const curse = cardCurses[k];
    if (!curse) return;
    if (curse.id === 'taxing') {
      roundSeconds = Math.max(1, roundSeconds - 3);
      updateClockUI();
      showTimeCost('-3s');
    }
    curse.left--;
    if (curse.left <= 0) {
      delete cardCurses[k];
      showMessage(`Curse lifted: ${card.rank}${card.suit}`, '#54af88');
      // Scavenger: farm lifted curses for coins + a discard next round
      if (hasKnack('scavenger')) {
        grantEntityCoins(BAL.scavenger.coins, 'knack', 'scavenger');
        nextRoundDiscardDelta += 1;
        showMessage(`Scavenger: +${BAL.scavenger.coins} coins, +1 discard next level`, 'var(--gold)');
      }
    }
  });

  // Bedrock: Four of a Kind permanently buffs its 4 cards
  if (hand === 'Four of a Kind' && hasTrick('rare_bloom')) {
    result.handCells.forEach(cl => { const card = cellCard(cl); if (!card || !card.rank) return; const k = cardId(card); permPips[k] = (permPips[k]||0) + yokeGain('pips', BAL.rare_bloom.perm_pips); });
    showMessage(trickNameOf('rare_bloom') + ': +' + BAL.rare_bloom.perm_pips + ' pips to those cards', '#e8c56b');
  }

  // First Fruits (r624): the first `hands` hands of a round (handsPlayedRound already
  // counts this hand here). Head Start's Focus fires in generateHandFocus, before scoring.
  if (hasTrick('first_fruits') && handsPlayedRound <= BAL.first_fruits.hands) {
    handCells.forEach(cl => {
      const k = cardId(cellCard(cl));
      permPips[k] = (permPips[k]||0) + yokeGain('pips', BAL.first_fruits.pips);
    });
  }
  if (firstHandThisRound) firstHandThisRound = false;

  // Heartwood - dead center card
  // r625: the 5th improvement adds a second, secret cell (heartwoodExtraCells, rolled each round).
  if (hasTrick('heartwood')) heartwoodCellsNow().forEach(([hr, hc]) => {
    if (!handCells.some(([r,c]) => r === hr && c === hc) || !gridData[hr]?.[hc]) return;
    const k = cardId(gridData[hr][hc]);
    permPips[k] = (permPips[k]||0) + yokeGain('pips', BAL.heartwood.pips);
    permMult[k] = (permMult[k]||0) + yokeGain('mult', BAL.heartwood.mult);
  });

  // ── Suit effects (applied per scoring card) ──
  const scoringCards = _scoredCells.map(cellCard);

  // Suits are neutral - suit effects come only from Tricks.
  // (♥ and ♣ Tricks handled in calcScore; ♦/♠ base effects removed with neutral suits)

  // Spade Flood Trick still needs allSpades flag (computed in calcScore via spade_flood)


  // ── Card value effects (after scoring) ──
  const scoringRanks = scoringCards.map(c => c.rank);

  // Ley Line redesigned (r77): now a permanent +mult at the intersection of two grid effects,
  // handled in the post-hand block below. The old self-marked pip-doubling is gone.


  // Penny Saved / Cloud Nine / Lucky Roll moved to scalingCount, after the dance (r370).

  // Fours perm moved to scalingCount, after the dance (r370).


  // King post-score: shift adjacent non-scored cards' ranks down
  const scoredSet = new Set(result.handCells.map(([r,c]) => `${r}-${c}`));
  if (hasTrick('kings_downgrade')) result.handCells.forEach(([r, c, _x]) => {
    const card = _x || gridData[r][c];
    const isKing  = card.rank === 'K' || card.rank2 === 'K';
    if (isKing) {
      getNeighbors(r, c).forEach(([nr, nc]) => {
        if (!scoredSet.has(`${nr}-${nc}`) && gridData[nr][nc]) {
          const adj = gridData[nr][nc];
          const curIdx = ACTIVE_RANKS.indexOf(adj.rank);
          if (curIdx === -1) return;
          const newIdx = curIdx === 0 ? ACTIVE_RANKS.length - 1 : curIdx - 1; // A wraps to K (2 wraps to A)
          gridData[nr][nc] = { ...adj, rank: ACTIVE_RANKS[newIdx] };
        }
      });
    }
  });
  // Royal Favour (r350): every scored card that sits beside a Queen goes up a
  // rank AFTER it scores - the change is stamped on its way into the pile
  // (recycleCard), so this hand, its preview and its dance all see the old rank.
  if (hasTrick('queens_upgrade')) result.handCells.forEach(([r, c, _x]) => {
    const card = _x || gridData[r][c];
    if (!card || !card.rank || isWildCard(card) || ACTIVE_RANKS.indexOf(card.rank) === -1) return;
    const byQueen = getNeighbors(r, c).some(([nr, nc]) => { const q = gridData[nr]?.[nc]; return q && (rkHas('queens_upgrade', q.rank) || rkHas('queens_upgrade', q.rank2)); });
    if (byQueen) queenUpgradePending.add(cardId(card));
  });

  // Ace Absorb: when an Ace scores, one random adjacent non-scored card is forgotten and its bonuses added to the Ace.
  // Monopoly (Spectrum) is the same effect on a 15 or a 20 - Spectrum has no Aces, so it gets its own trigger rank set.
  const _absorbCell = hasTrick('aces_absorb') && scoringRanks.some(rk => rkHas('aces_absorb', rk))
        ? result.handCells.find(cl => rkHas('aces_absorb', cellCard(cl).rank))
        : hasTrick('monopoly') && scoringRanks.some(rk => MONOPOLY_RANKS.includes(rk))
        ? result.handCells.find(cl => MONOPOLY_RANKS.includes(cellCard(cl).rank))
        : null;
  // Ace Absorb (r350) reaches any card off the hand, on a 50% (Luck-scaled)
  // roll; Monopoly keeps its adjacent-only, every-time rule.
  if (_absorbCell) {
    const _ace = hasTrick('aces_absorb') && rkHas('aces_absorb', gridData[_absorbCell[0]][_absorbCell[1]].rank);
    if (!_ace) absorbAdjacentInto(_absorbCell, scoredSet);
    else if (luckRoll(BAL.aces_absorb.chance) > 0 && trickFires('aces_absorb')) absorbAdjacentInto(_absorbCell, scoredSet, true);
  }

  // Clear trick card

  const toRemove = [...selected];
  selected = [];

  commitRoundContrib(_contribSnapshot); // committed (non-goal) hand counts toward the tally
  // Kick off the score dance - it handles updateScoreUI, removeAndFall, levelUp.
  // r772: the dance takes the cards off the board at once (r661), so the hand's own cards
  // are held for the work below. Before this, Inspirato, Prime Times and everything in
  // scalingCount read whatever cards had fallen into the hand's cells.
  const _fz = new Map();
  handCells.concat(_scoredCells).forEach(cl => { if (!cl[2]) { const cd = gridData[cl[0]] && gridData[cl[0]][cl[1]]; if (cd) _fz.set(cl[0] + '-' + cl[1], cd); } });
  dncPlayOrQueue(result, toRemove, false);
  cellCardFrozen = _fz;
  try {
    runHandPriming(hand, handCells, result._bankContrib, result._bankLedger);
    scalingCount(hand, _scoredCells, _handRetrigByCell);
    climbAfterHand(_scoredCells);   // r398
  } finally { cellCardFrozen = null; }
}

// ── Priming, settled (Inspirato / Prime Times) ────────────────────────────────
//
// CALLED AFTER playScoreDance, FROM ALL THREE OF ITS SITES, and both halves of
// that sentence are a fix (r294).
//
//   AFTER the dance, because playPreviewDance DERIVES ITS OWN LEDGER by
//   re-running calcScore (js/score-dance.js), and it does so synchronously on
//   the call - there is no await between its entry and that line. This block sat
//   ABOVE the dance, so it decremented the prime and the dance then re-scored a
//   tray that had already paid up. The dance therefore animated ONE PRIME FEWER
//   than the hand was scored with, every time: with a single prime - the ordinary
//   case - it animated NONE, which is the owner's "I didn't notice the prime
//   making the trick animate twice". Measured on a +1 Kindred: the hand really
//   scored 476 (34 x 14) while the dance's own ledger read mult 14 -> 8 and
//   carried 0 prime events. The SCORE total was never wrong - playHand banks the
//   real figure - but the MULT chip climbed to a number the hand had not been
//   scored with.
//
//   FROM ALL THREE SITES, because the goal-hand and boss-win paths RETURN right
//   after starting the dance, well above where this used to sit - so the hand
//   that ends a round was the one hand in the game that never spent its prime.
//   Measured: an ordinary hand took a +2 Trick to +1, the goal hand left it at
//   +2. That is the owner's "I've ended levels with a +2 still on some tricks",
//   and it is the same shape as r254's find, where the boss-winning hand was
//   skipping every line of shared bookkeeping below its early return.
//
// The board is still intact here: removeAndFall runs later, inside the dance, so
// the recompute below still reads the cards the hand was made of.
// ── Scaling counters, settled (r370) ──────────────────────────────────────────
//
// Every counter that makes a Trick or a card permanently bigger lives here, and
// two rules put it here:
//
//   AFTER playScoreDance. The dance re-runs calcScore synchronously to build its
//   own ledger (r295), and all of these feed calcScore - bumped above the dance,
//   the animation played a bigger hand than the one that was banked.
//
//   FROM ALL THREE DANCE SITES, beside runHandPriming. The goal hand and the
//   boss-winning hand return early, and these used to sit below those returns,
//   so the hand that ended a round grew nothing at all.
//
// REPLAY-WEIGHTED throughout (owner's rule): a card that scores three times
// counts three, for every counter. `reps` is playHand's snapshot of the real
// scoring pass ('r-c' -> times scored). Compound and Feng Shui count HANDS and
// Fours Perm is a hand condition, so those three are not weighted.
// Cloud Nine (r539): taking it adds its own 9s to the deck and starts its mult
// from zero; it lives on the deck's 9s, and when the last one is gone the Trick
// goes too, mult and all. A spent scaler (scored while it is held; r870: a discard
// no longer spends it) is destroyed on its way off the board (discardToPlayed).
function cloudNinePickup() {
  bonusMult_nines = 0; cloudNineDone = false;
  const suits = (typeof ACTIVE_SUITS !== 'undefined' && ACTIVE_SUITS.length) ? ACTIVE_SUITS : SUITS;
  const n = BAL.nines_mult.added || 0;
  const _r = rkSet('nines_mult')[0];
  for (let i = 0; i < n; i++) copyCardToDeck({ rank: _r, suit: suits[i % suits.length] });
  if (n) showMessage(`Cloud Nine: ${n} ${rkPl(_r)} added to your deck`, 'var(--gold)');
}
// r870: the ranks that scale it now, rank -> mult a scoring adds. The 9 is its main rank
// (rkSet: the Editor can change it); 3s and 6s join from v2 / v4 (cloudNinePlan, js/improve.js).
function cloudNineScalers() {
  const B = TB('nines_mult'), m = {};
  if (B.mult_per_3 > 0) m['3'] = B.mult_per_3;
  if (B.mult_per_6 > 0) m['6'] = B.mult_per_6;
  const r = rkSet('nines_mult')[0];
  if (r) m[r] = Math.max(m[r] || 0, B.mult_per_nine || 0);
  return m;
}
// r870: destroy a scaler that scored. Since r661 an ordinary hand's cards have already left the
// board for a pile when the after-score work runs (only a goal hand's stay for its finale), so
// the old mark landed on a card that was already recycled and every scored 9 came back. A card
// still on the board (or held for the finale) is marked and goes as it leaves (discardToPlayed);
// one already in a pile is taken out by its id. Returns true when it was removed here.
function cloudNineSpend(card) {
  if (gridData.some(row => row && row.includes(card))) { card._nineSpent = true; return false; }
  const id = cardId(card);
  for (const pile of [playedPile, drawPile]) {
    const i = (pile || []).findIndex(c => c && !c._isSleight && cardId(c) === id);
    if (i >= 0) { pile.splice(i, 1); expectedDeckTotal--; return true; }
  }
  card._nineSpent = true;   // held elsewhere (the goal hand): destroyed when it reaches a pile
  return false;
}
// r873 (owner): To the Clouds at its last version stops scaling for good once it has doubled, the
// To The Nines half too. A plain To The Nines is never stopped.
function toTheNinesOpen() { return !(cloudNineDone && typeof fusedActingFor === 'function' && fusedActingFor('nines_mult')); }
function cloudNineScaler(card) { return !!card && !card._isSleight && !isWildCard(card) && cloudNineScalers()[card.rank] > 0; }
// r870: an upgrade's cards (CLOUD_NINE_UP_ADDS, random suits). Called by IMPROVE_HOOKS with
// the tier just reached.
function cloudNineUpgrade(tier) {
  const adds = (typeof CLOUD_NINE_UP_ADDS !== 'undefined' && CLOUD_NINE_UP_ADDS[tier]) || null;
  if (adds && hasTrick('nines_mult')) {   // To the Clouds too (acts)
    const suits = (typeof ACTIVE_SUITS !== 'undefined' && ACTIVE_SUITS.length) ? ACTIVE_SUITS : SUITS;
    const main = rkSet('nines_mult')[0], said = [];
    ['3', '6', '9'].forEach(k => {
      const n = adds[k] || 0, r = k === '9' ? main : k;
      if (!n || !r) return;
      for (let i = 0; i < n; i++) copyCardToDeck({ rank: r, suit: suits[Math.floor(Math.random() * suits.length)] });
      said.push(`${n} ${rkPl(r)}`);
    });
    if (said.length) showMessage(`Cloud Nine: ${rkJoin(said, 'and')} added to your deck`, 'var(--gold)');
  }
}
// Heartwood's cells this round: the centre, plus the secret extra cell(s) at the 5th improvement (r625).
function heartwoodCellsNow() {
  const out = [[Math.floor(gridRows / 2), Math.floor(gridCols / 2)]];
  (heartwoodExtraCells || []).forEach(m => out.push([m.r, m.c]));
  return out;
}
function heartwoodRollExtraCells() {
  heartwoodExtraCells = [];
  if (!hasTrick('heartwood') || (BAL.heartwood.cells || 1) < 2) return;
  const cr = Math.floor(gridRows / 2), cc = Math.floor(gridCols / 2), all = [];
  for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) if (r !== cr || c !== cc) all.push({ r, c });
  for (let i = 1; i < BAL.heartwood.cells && all.length; i++) heartwoodExtraCells.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
}
function cloudNineCheck() {
  if (!hasTrick('nines_mult') || cloudNineDone) return;
  const live = c => c && !c._nineSpent && !c._temp && cloudNineScaler(c);
  if (everyDeckCard().some(live) || (goalHandHeld || []).some(live)) return;
  // r708: To the Clouds stands in for Cloud Nine and goes the same way (its 9s are gone too).
  const id = fusedActingFor('nines_mult') || 'nines_mult';
  const gone = trickTray.find(t => t.id === id);
  // r870: at its last version it stays: the mult it earned doubles, once, and it stops scaling.
  if (TB('nines_mult').double) {
    cloudNineDone = true;
    bonusMult_nines *= 2;
    if (id !== 'nines_mult') bonusMult_tens *= 2;   // r873: To the Clouds doubles its whole bonus, and neither half scales again (toTheNinesOpen)
    showMessage(`${gone ? gone.name : 'Cloud Nine'}: no scalers left. Its mult doubled to +${bonusMult_nines + (id !== 'nines_mult' ? bonusMult_tens : 0)}`, 'var(--gold)');
    if (typeof renderTrickTray === 'function') renderTrickTray();
    return;
  }
  const i = trickTray.findIndex(t => t.id === id);
  if (i >= 0) trickTray.splice(i, 1);
  const a = acquiredTricks.findIndex(t => t.id === id);
  if (a >= 0) acquiredTricks.splice(a, 1);
  bonusMult_nines = 0;
  if (id !== 'nines_mult') bonusMult_tens = 0;
  const _what = Object.keys(cloudNineScalers()).length > 1 ? 'scalers' : rkPl(rkSet('nines_mult')[0]);
  showMessage(`${gone ? gone.name : 'Cloud Nine'} is gone: no ${_what} left in your deck`, 'var(--cream-dim)');
  if (typeof renderTrickTray === 'function') renderTrickTray();
}

function scalingCount(hand, handCells, reps) {
  // r706: the unlock counters read the hand here, once, board intact (js/unlocks.js).
  if (typeof unlockNoteHand === 'function') { try { unlockNoteHand(hand, handCells, reps); } catch (e) { console.error('[UNLOCK]', e); } }
  if (typeof curioNoteHand === 'function') curioNoteHand(handCells);   // r777
  if (typeof agenticAfterHand === 'function') { try { agenticAfterHand(); } catch (e) { console.error('[AGENTIC]', e); } }   // r802: the chain, Employee of the Month's streak
  const _n = (r, c, x) => (reps && reps[cellKey([r, c, x])]) || 1;
  const _cells = handCells.map(cl => ({ r: cl[0], c: cl[1], card: cellCard(cl), n: _n(cl[0], cl[1], cl[2]) }))
    .filter(x => x.card);
  // Scaling card buffs (permPipsGrow / permMultGrow): grow once per time scored.
  if (typeof growCardScaling === 'function') growCardScaling(_cells.map(x => x.card), _cells.map(x => x.n));
  // Crowns and Crescents (r709, js/suit-packs.js): their rolls, once per scoring.
  if (typeof suitPackOnScore === 'function') { try { suitPackOnScore(_cells); } catch (e) { console.error('[SUIT PACK]', e); } }
  // Small Change, Time and a Half (r722, js/money.js): credits per card, once per scoring where replays count.
  if (typeof moneyOnHand === 'function') { try { moneyOnHand(_cells); } catch (e) { console.error('[MONEY]', e); } }
  // r739 (js/sleight-roles.js): the Recycler's named hand, and Perpetual Motion's roll per replay.
  try {
    if (typeof recyclerOnHand === 'function') {
      const _cmp = (typeof handComponentsFor === 'function') ? handComponentsFor(handCells) : null;
      recyclerOnHand([hand, ...((_cmp && _cmp.components) || []).map(cp => cp.name)], handCells);
    }
    if (typeof perpetualMotionRoll === 'function') perpetualMotionRoll(_cells.reduce((s, x) => s + Math.max(0, (x.n || 1) - 1), 0));
  } catch (e) { console.error('[SLEIGHT TRIAGE]', e); }
  // Suggestive (r646, owner): each card scored in its marked line has `chance` (its second
  // line: chance2) of PRIMING the Trick in the tray slot of that line's number, once per
  // replay. Primes are spent here, not in calcScore (read-only), so this is a real roll.
  if (hasTrick('suggestive')) {
    for (const x of _cells) markedLinesAt(x.r, x.c, 'suggestive').forEach(b => {
      const t = lineSlotTrick(b, 'suggestive'); if (!t) return;
      const ch = (b._extra || b._fixed) ? BAL.suggestive.chance2 : BAL.suggestive.chance;
      let n = 0; for (let k = 0; k < x.n; k++) n += luckRoll(ch);
      if (n > 0 && primeTrick(t, n, { src: 'suggestive' })) { if (typeof entityPing === 'function') entityPing('trick', 'suggestive'); }
      if (n > 0) noteMessage(`+ ${trickNameOf('suggestive')} primed ${t.name}`, '#cf8cff');
    });
  }
  // Separation Anxiety (r651 knack): a fused Trick that fired this hand has `chance` of priming the Tricks beside it.
  if (hasKnack('separation_anxiety')) trickTray.forEach((t, i) => {
    if (!t || !t.fused || !_trickFiredThisHand.has(t.id)) return;
    const n = luckRoll(BAL.separation_anxiety.chance); if (!n) return;
    [trickTray[i - 1], trickTray[i + 1]].forEach(nb => { if (nb) primeTrick(nb, n, { src: 'separation_anxiety' }); });
    knackNotice('separation_anxiety', `${knackName('separation_anxiety')} primed beside ${t.name}`);
  });
  // Coin and the Sword (r646): the credits half. credit_chance per card in its line, once per
  // replay, of credits equal to the hand size (the mult half is rolled in calcScore).
  if (hasTrick('coin_sword')) {
    let paid = 0;
    for (const x of _cells) { const k = markedLineKind(x.r, x.c, 'coin_sword'); if (!k) continue;
      const ch = k === 'main' ? BAL.coin_sword.credit_chance : BAL_BASE.coin_sword.credit_chance;
      for (let i = 0; i < x.n; i++) if (luckRoll(ch) > 0) paid += handCells.length; }
    if (paid > 0) if (typeof entityPing === 'function') entityPing('trick', 'coin_sword');
    if (paid > 0) { coins += paid; noteMessage(`¢ Coin and the Sword +${paid} credits`, '#d4a017'); if (typeof updateCoinsUI === 'function') updateCoinsUI(); }
  }
  // Relentless (r367): spades scored since you took it. Counts only while owned.
  if (hasTrick('relentless')) {
    for (const x of _cells) {
      const card = x.card;
      if (card._isSleight || card._isStone || isWildCard(card)) continue;
      const hits = x.n * ((card.suit === '♠') + (card.suit2 === '♠'));   // r392: a double spade counts twice
      spadesRelentless += hits;
      // r844 (owner): a level's first spade adds mult_per_spade, each one after it `step` less, never under `floor`.
      for (let i = 0; i < hits; i++) {
        if (relentlessLv !== level) { relentlessLv = level; relentlessLvN = 0; }
        relentlessBonus += relentlessStepNow();
        relentlessLvN++;
      }
    }
    relentlessBonus = Math.round(relentlessBonus * 100) / 100;
  }
  // Hard Labour: the round ladder climbs by this hand's club scores (incl. replays).
  if (hasTrick('club_double')) clubsScoredRound += clubHitsPending;
  clubHitsPending = 0;
  // Giving 110% (r913): a hand with fewer cards than the Hand Limit costs it `drop`, for good.
  if (hasTrick('full_effort') && _playedCardN > 0 && _playedCardN < limits.selection.current && fullEffortX() > TB('full_effort').floor) {
    fullEffortShort++;
    if (typeof entityPing === 'function') entityPing('trick', 'full_effort');
    noteMessage(`${trickNameOf('full_effort')} x${fullEffortX().toFixed(2)} mult`, 'var(--red)');
  }
  // Compound: +0.1 mult per hand played.
  if (hasTrick('compound_mult')) bonusMult_compound = Math.round((bonusMult_compound + BAL.compound_mult.mult_per_hand) * 10) / 10;
  // Acorns: each card scored grows the stored Focus by 0.05 (per game).
  if (hasTrick('acorns')) bonusFocus_acorns += _cells.reduce((t, x) => t + x.n, 0) * BAL.acorns.focus_per_card;
  // Feng Shui: grow its permanent pips when the hand scored on a marked line.
  if (hasTrick('feng_shui') && handCells.some(([r,c]) => rowColBonuses.some(b => (b.axis === 'row' && b.index === r) || (b.axis === 'col' && b.index === c)))) bonusPips_fengshui += BAL.feng_shui.pips_per_hand;
  // Ley Line: a card scored where a row effect and a column effect cross gains permanent +mult.
  if (hasTrick('rowcol_perm_double')) {
    let _ln = 0;
    _cells.forEach(x => {
      if (isEffectIntersection(x.r, x.c) && x.card.rank) { const _lk = cardId(x.card); permMult[_lk] = (permMult[_lk] || 0) + yokeGain('mult', BAL.rowcol_perm_double.perm_mult * x.n); _ln += x.n; }
    });
    if (_ln) showMessage(trickNameOf('rowcol_perm_double') + ': +' + (BAL.rowcol_perm_double.perm_mult * _ln) + ' mult', '#a25cd8');
  }
  // Penny Saved: 5s scored also count.
  if (hasTrick('fives_discard')) {
    const _f = _cells.reduce((t, x) => t + (rkHas('fives_discard', x.card.rank) ? x.n : 0), 0);
    bonusMult_fives += _f * BAL.fives_discard.pips_per_five;
  }
  // r873: counted BEFORE Cloud Nine's block below, so the hand that scores the last scaler still
  // pays To the Clouds' To The Nines half before the two are doubled and stopped.
  // To The Nines (was Perfect Ten; r708 owner): each 9 played adds mult, once per time it scores.
  if (hasTrick('tens_mult') && toTheNinesOpen()) {
    const _tn = _cells.reduce((t, x) => t + (rkHas('tens_mult', x.card.rank) && !x.card._isSleight && !isWildCard(x.card) ? x.n : 0), 0);
    bonusMult_tens += _tn * TB('tens_mult').mult_per_milestone;
  }
  // Cloud Nine (r539, owner's rework): each 9 scored adds to the Trick's mult (per
  // time scored, replays too) and is marked spent. The card is still on the board
  // here (the fall runs inside the dance); it is destroyed when it leaves, in
  // discardToPlayed (the old code removed a same-suit 9 from the PILES, which is
  // never the scored card, so the "forgotten" 9 always came back).
  // r870: 3s and 6s scale it too from v2 / v4, each at its own figure (cloudNineScalers);
  // once it has doubled and stopped (cloudNineDone) nothing scales it and nothing is destroyed.
  if (hasTrick('nines_mult') && !cloudNineDone) {
    const _sc = cloudNineScalers();
    let _gone = 0;
    _cells.forEach(({ card, n }) => {
      if (!card || !(_sc[card.rank] > 0) || card._isSleight || isWildCard(card)) return;
      bonusMult_nines += _sc[card.rank] * n;
      if (cloudNineSpend(card)) _gone++;
    });
    if (_gone) { updateDeckHud(); cloudNineCheck(); }
  }
  // Fours perm: a 4-card hand permanently gives its 4th card +4 pips.
  if (hasTrick('fours_perm') && handCells.length === 4) {
    const _fc = cellCard(handCells[3]);
    if (_fc) { const k = cardId(_fc); permPips[k] = (permPips[k] || 0) + yokeGain('pips', BAL.fours_perm.pips); }
  }
  // Lucky Roll (sixes_perm): every Nth card scored rolls permanent pips onto it.
  _cells.forEach(({ card, n }) => {
    for (let i = 0; i < n; i++) {
      cardsScoredTotal++;
      if (!hasTrick('sixes_perm')) continue;
      const _d6 = TB('sixes_perm');   // r880: Natural 20 (D6 + 2d20) stands in for it, and also rolls on every 20th card
      [[_d6.interval, _d6.roll_min, _d6.roll_max], [_d6.interval2, _d6.roll2_min, _d6.roll2_max]].forEach(([every, lo, hi]) => {
        if (!(every > 0) || cardsScoredTotal % every !== 0) return;
        const roll = Math.floor(Math.random() * (hi - lo + 1)) + lo;
        const k = cardId(card);
        const _d6p = Math.random() < 0.5;   // r625: pips or mult, a coin flip
        if (_d6p) permPips[k] = (permPips[k] || 0) + yokeGain('pips', roll);
        else permMult[k] = (permMult[k] || 0) + yokeGain('mult', roll);
        if (typeof diceD6Fx === 'function') diceD6Fx(roll, _d6p ? 'pips' : 'mult');   // r743: the die you watch land
      });
    }
  });
  qrlSeed++;   // QRL: the next hand picks its working buffs afresh (after every read of this hand's pick)
}

function runHandPriming(hand, handCells, bankedContrib, bankedLedger) {
  // Primes are spent by the Trick going off (r781): its pips or mult are in the
  // contributions, or it paid something else (the fire record, js/scoring.js), or it was
  // forced. A Trick that did not go off keeps them. The quarter limits how many go off
  // at once (primeExtraFor), so a Trick holding more keeps the rest for its next hand.
  // r785: a forced Trick that did not go off at its own site is paid its listed Focus, seconds,
  // credits or stock here, before its primes are spent (js/trick-fx/core.js).
  if (bankedLedger && bankedLedger.forcedIds && bankedLedger.forcedIds.length && typeof fxForcedSettle === 'function')
    fxForcedSettle(bankedLedger.forcedIds, id => typeof trickFiredThisHand === 'function' && trickFiredThisHand(id), { cells: handCells, hand });
  if (trickTray.some(t => t._primed > 0)) {
    let _pc = bankedContrib;
    if (!_pc) { const _savedPFM = lastPreFocusMult; _pc = []; calcScore(hand, handCells, _pc); lastPreFocusMult = _savedPFM; }
    const _ids = new Set(_pc.map(e => e.id));
    const _forced = new Set((bankedLedger && bankedLedger.forcedIds) || []);
    trickTray.forEach(t => {
      if (!(t._primed > 0)) return;
      if (!(_ids.has(t.id) || _forced.has(t.id) || (typeof trickFiredThisHand === 'function' && trickFiredThisHand(t.id)))) return;
      if ((t._primed || 0) + (t._rank || 0) > qrlLimit()) qrlNotice('prime');
      t._primed -= primeSpendFor(t);
      if (!(t._primed > 0)) { t._primed = 0; t._primeSrc = []; }
    });
  }
  // r854: a Mentor card primes each Trick it triggered (js/fall-sleights.js).
  if (typeof mentorPrime === 'function') mentorPrime(handCells, bankedLedger);
  // Inspirato: a scored Ace primes the first and last tray Tricks
  // r625: `primes` per hit, and rolled extra ranks (on the Trick, _heartRanks) count as Aces.
  if (hasTrick('wild_heart') && trickTray.length) {
    const _whT = ownedTrickObj('wild_heart'), _whRanks = [...rkSet('wild_heart'), ...((_whT && _whT._heartRanks) || [])];
    if (handCells.some(cl => _whRanks.includes(cellCard(cl)?.rank))) {
      primeTrick(trickTray[0], BAL.wild_heart.primes, { src: 'wild_heart' });
      const _last = trickTray[trickTray.length - 1];
      if (_last !== trickTray[0]) primeTrick(_last, BAL.wild_heart.primes, { src: 'wild_heart' });
    }
  }
  // Prime Times (r349): a hand that scores a prime rank primes your leftmost
  // Trick (itself excluded - priming Prime Times would do nothing).
  if (hasTrick('prime_times') && handCells.some(cl => ['A','2','3','5','7'].includes(cellCard(cl)?.rank))) {
    const _tt = trickTray.find(t => t.id !== 'prime_times' && !(t.acts && t.acts.includes('prime_times')));   // r651: nor the fused OmegaPrime
    if (_tt) primeTrick(_tt, 1, { src: 'prime_times' });
  }
  if (typeof renderTrickTray === 'function') renderTrickTray();
}

// ══════════════════════════════════════════════
// SCORE DANCE
// ══════════════════════════════════════════════
let danceAbortController = null;
let dncGen = 0; // bumped when a new preview-dance starts; a superseded dance bails without touching shared UI

// Ace Absorb / Monopoly: the card at `cell` swallows one random adjacent card
// that wasn't part of the hand - the neighbour's permanent bonuses plus its pip
// value transfer over, and every copy of it is erased from the deck.
const MONOPOLY_RANKS = ['15', '20'];
function absorbAdjacentInto(cell, scoredSet, anywhere) {
  const [ar, ac] = cell;
  const eater = gridData[ar]?.[ac];
  if (!eater) return;
  const _pool = [];
  if (anywhere) { for (let r = 0; r < gridRows; r++) for (let c = 0; c < gridCols; c++) _pool.push([r, c]); }
  const eligibleNeighbors = (anywhere ? _pool : getNeighbors(ar, ac)).filter(([nr,nc]) => {
    const t = gridData[nr]?.[nc];
    return !scoredSet.has(`${nr}-${nc}`) && t && t.rank && !t._isSleight && !t._isStone && !t._isTrick && !isCellBlocked(nr, nc);
  });
  if (!eligibleNeighbors.length) return;
  const [tr, tc] = eligibleNeighbors[Math.floor(Math.random() * eligibleNeighbors.length)];
  const target = gridData[tr][tc];
  const tk = cardId(target);
  const ak = cardId(eater);
  // Transfer perm bonuses to the eater
  permPips[ak] = (permPips[ak] || 0) + (permPips[tk] || 0) + cardPips(target.rank);
  permMult[ak] = (permMult[ak] || 0) + (permMult[tk] || 0);
  delete permPips[tk]; delete permMult[tk];
  // Forget THAT card (r350: by identity - matching on the face erased every
  // duplicate of it too, the r192 bug). It is on the board, so it is in no pile.
  if (!isTempCard(target)) expectedDeckTotal--;
  // Replace on grid with new drawn card
  gridData[tr][tc] = drawCard() || null;
}

// ── WHITEOUT (r805, owner; Knack `whiteout`) ─────────────────────────────────
// The hand the selection makes, or would make with ONE more card touching it. Every
// ordinary, selectable, unblocked neighbour of the selection is tried (through the
// real findBestHand, so the kicker rules and the Selection Size hold); the one whose
// hand scores most beats the selection's own, or makes a hand where there was none.
// Returns { result, cell } or null. Nothing is spent here: playHand goes on with the
// larger selection as if it had been picked.
function whiteoutAugment(result, cells) {
  if (typeof hasKnack !== 'function' || !hasKnack('whiteout')) return null;
  if (!cells || cells.length < 1) return null;
  const cap = (typeof limits !== 'undefined' && limits.selection) ? limits.selection.current : Infinity;
  const live = cells.filter(([r, c]) => gridData[r]?.[c] && gridData[r][c]._curseCard !== 'pest');
  if (live.length >= cap) return null;
  const have = new Set(cells.map(([r, c]) => `${r}-${c}`));
  const base = result ? result.finalScore : -1;
  let best = null;
  const royals = (typeof royalReachCells === 'function') ? royalReachCells() : [];
  live.forEach(([r, c]) => (typeof reachNeighbors === 'function' ? reachNeighbors(r, c, royals) : getNeighbors(r, c)).forEach(([nr, nc]) => {
    const k = `${nr}-${nc}`; if (have.has(k)) return; have.add(k);
    const cd = gridData[nr]?.[nc];
    if (!cd || cd._isStone || cd._isSleight || cd._curseCard) return;
    if (typeof isCellBlocked === 'function' && isCellBlocked(nr, nc)) return;
    if (typeof cardCan === 'function' && !cardCan(cd, 'select')) return;
    let res = null;
    try { res = findBestHand([...cells, [nr, nc]]); } catch (e) { res = null; }
    if (!res || !(res.finalScore > base)) return;
    if (!best || res.finalScore > best.result.finalScore) best = { result: res, cell: [nr, nc] };
  }));
  if (!best) return null;
  if (typeof knackNotice === 'function') knackNotice('whiteout', `Whiteout: ${cellCard ? ((cellCard(best.cell) || {}).rank || '') : ''}${(gridData[best.cell[0]][best.cell[1]] || {}).suit || ''} played too`);
  return best;
}
