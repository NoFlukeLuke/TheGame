// r885: two Knacks about rewards, and the one landing rule for card buffs.
//
// FULL STACK (common). An extra card buff reward every other level (Flow: a
// 'buffs' step on the level-up chain; the Schedule: a card pick before the
// schedule comes back, every other stop). Upgrades: v2 a buff you choose is 3x
// as common, v3 card buffs land 25% more often, v4 one more card in every buff
// selector, v5 a second buff 3x as common, v6 every card buff lands.
//
// OVERCHOICE (rare). Reward picks show one more option (four, laid 2 x 2).
// v2 a free options reroll a level, v3 a free reward type reroll a level, v4 a
// paid reroll costs nothing half the time, v5 a skip replaces the pick once,
// v6 two rewards from each pick.
//
// Readers elsewhere: flowrOpWeight, flowrSelMax, cardBuffLandChance,
// flowrMaybeStart, mapOpen / mapConfirm (Full Stack); pickOfferN in every
// offer builder, gridPickRender, gridPickConfirm, gridPickSkipNow, flowRrSpend,
// pickRerollSpend, flowRrSnapshot (Overchoice).

let fullStack = { n: 0, owed: 0, fav: [], picks: 0 };   // SAVE_VARS
function fullStackReset() { fullStack = { n: 0, owed: 0, fav: [], picks: 0 }; }
function fullStackOn() { return typeof hasKnack === 'function' && hasKnack('full_stack'); }
function _fsBal(k, d) { const b = (typeof BAL !== 'undefined' && BAL.full_stack) || {}; return (b[k] == null) ? d : b[k]; }
function fullStackFavMult(opId) { return (fullStackOn() && (fullStack.fav || []).includes(opId)) ? _fsBal('fav_mult', 3) : 1; }
function fullStackLandMult() { return fullStackOn() ? 1 + _fsBal('land_more', 0) : 1; }
function fullStackSure() { return fullStackOn() && _fsBal('sure', 0) > 0; }
function fullStackSelBonus() { return fullStackOn() ? _fsBal('sel', 0) : 0; }
// One level (Flow) or one stop (the Schedule) passed: true on every other one.
function fullStackDue() {
  if (!fullStackOn()) return false;
  fullStack.n = (fullStack.n || 0) + 1;
  return fullStack.n % Math.max(1, _fsBal('every', 2)) === 0;
}

// THE ONE LANDING ROLL for a card buff the player aims. Each card rolls on its
// own; at least one always lands. -> a Set of the indexes that take it.
function cardBuffLandRoll(n) {
  const p = (typeof cardBuffLandChance === 'function') ? cardBuffLandChance() : 0.6;
  const won = new Set();
  for (let i = 0; i < n; i++) if (Math.random() < p) won.add(i);
  if (!won.size && n > 0) won.add(Math.floor(Math.random() * n));
  return won;
}

// The card buff reward's rows: the buff ops and Fodder, never the event-only ones.
function fullStackOps() {
  return FLOWR_DECK_OPS.filter(o => (o.buff || o.fodder) && !EVENT_ONLY_OPS.has(o.id));
}

// ── The Schedule's card buff reward: one rolled buff, cards you choose ──────
function fullStackTakeOwed() {
  if (!fullStackOn() || !(fullStack.owed > 0)) return false;
  fullStack.owed--;
  return true;
}
function fullStackCardPick(done) {
  if (typeof boardScreenOpen !== 'function' || typeof evDeckPicker !== 'function') { done(); return; }
  const b = rollBuffs(1)[0];
  if (!b) { done(); return; }
  const max = FLOWR_BUFF_MAX + fullStackSelBonus();
  const wildOK = hasKnack('stand_in');
  const cards = everyDeckCard().filter(c => c && c.rank && !c._isSleight && !c._isStone && !c._temp && (wildOK || !isWildCard(c)));
  if (!cards.length) { done(); return; }
  const host = document.createElement('div'); host.className = 'crr-cardpick';
  const note = document.createElement('div'); note.className = 'bs-note';
  note.textContent = `Choose up to ${max} cards. Each may take ${b.label}.`;
  host.appendChild(note);
  let picker = null, ctl = null;
  const go = () => {
    const picks = picker ? picker.picks.slice() : [];
    if (!picks.length) { refuse('Choose a card first'); return; }
    const won = cardBuffLandRoll(picks.length);
    const said = picks.filter((_, i) => won.has(i)).map(c => { enhanceCardKey(cardId(c), Object.assign({}, b.e)); return cardLabel(c); });
    showMessage(`${b.op.icon} ${b.label} on ${said.join(', ')}`, '#5ad4c0');
    try { sfxRewardTaken?.(); } catch (e) {}
    ctl.close(); done();
  };
  ctl = boardScreenOpen({ head: '> CARD BUFF', html: host, cls: 'crr-cardpick-screen',
    keys: [{ label: 'SKIP', fn: () => { ctl.close(); done(); } }, { label: 'CONFIRM', primary: true, fn: go }] });
  if (!ctl) { done(); return; }
  picker = evDeckPicker(host, { cards, max, ordered: true });
  if (typeof knackNotice === 'function') knackNotice('full_stack', 'Full Stack: a card buff');
}

// ── v2 / v5: choose a buff to be more common ────────────────────────────────
let _fsChooseTimer = null;
function fullStackChooseSoon() {
  if (_fsChooseTimer || !(fullStack.picks > 0)) return;
  _fsChooseTimer = setInterval(() => {
    if (!(fullStack.picks > 0) || !fullStackOn()) { clearInterval(_fsChooseTimer); _fsChooseTimer = null; return; }
    if (typeof improveAnimRunning === 'function' && improveAnimRunning()) return;
    if (typeof boardScreenOpenNow === 'function' && boardScreenOpenNow()) return;
    if (typeof gridPickState !== 'undefined' && gridPickState && gridPickState.leaving) return;
    if (typeof animating !== 'undefined' && animating) return;
    clearInterval(_fsChooseTimer); _fsChooseTimer = null;
    fullStackChoose();
  }, 300);
}
function fullStackChoose() {
  const ops = fullStackOps(), tot = ops.reduce((t, o) => t + flowrOpWeight(o), 0) || 1;
  const open = ops.filter(o => !(fullStack.fav || []).includes(o.id));
  if (!open.length || typeof boardScreenOpen !== 'function') { fullStack.picks = 0; return; }
  const held = (typeof gameTimerPaused !== 'undefined') && !gameTimerPaused;
  if (held) gameTimerPaused = true;
  const body = document.createElement('div'); body.className = 'fs-choose';
  const note = document.createElement('div'); note.className = 'bs-note';
  note.textContent = `Choose a card buff to be ${_fsBal('fav_mult', 3)}x as common.`;
  body.appendChild(note);
  const grid = document.createElement('div'); grid.className = 'bs-lines';
  let ctl = null;
  ops.forEach(o => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'bs-line';
    const taken = !open.includes(o);
    b.disabled = taken;
    const pct = Math.round(flowrOpWeight(o) / tot * 100);
    b.innerHTML = `<b>${bsEsc(o.name.toUpperCase())}</b><small>${pct}% now${taken ? ' · chosen' : ''}</small>`;
    if (!taken) b.addEventListener('click', () => {
      fullStack.fav = (fullStack.fav || []).concat(o.id);
      fullStack.picks = Math.max(0, fullStack.picks - 1);
      showMessage(`Full Stack: ${o.name} is ${_fsBal('fav_mult', 3)}x as common`, '#5ad4c0');
      if (ctl) ctl.close(true);
      if (held) gameTimerPaused = false;
      fullStackChooseSoon();
    });
    grid.appendChild(b);
  });
  body.appendChild(grid);
  ctl = boardScreenOpen({ head: '> FULL STACK', html: body, keys: [] });
  if (!ctl) { if (held) gameTimerPaused = false; }
}
// IMPROVE_HOOKS: the 1st and 4th upgrade each owe one choice.
function fullStackUpgrade(tier) {
  if (tier === 1 || tier === 4) { fullStack.picks = (fullStack.picks || 0) + 1; fullStackChooseSoon(); }
}

// ── Overchoice ──────────────────────────────────────────────────────────────
function overchoiceOn() { return typeof hasKnack === 'function' && hasKnack('overchoice'); }
function _ocBal(k, d) { const b = (typeof BAL !== 'undefined' && BAL.overchoice) || {}; return (b[k] == null) ? d : b[k]; }
// How many options a reward pick shows. Every offer builder reads this.
function pickOfferN() { return 3 + (overchoiceOn() ? _ocBal('more', 1) : 0); }
function overchoiceFree(k) { return overchoiceOn() ? _ocBal(k === 'type' ? 'free_type' : 'free_opt', 0) : 0; }
// A paid reroll: true = it costs nothing this time.
function overchoiceRefund() {
  if (!overchoiceOn() || !(_ocBal('refund', 0) > 0)) return false;
  if (Math.random() >= _ocBal('refund', 0)) return false;
  if (typeof knackNotice === 'function') knackNotice('overchoice', 'Overchoice: reroll refunded');
  return true;
}
// SKIP, the first time on a screen: new options of the same type instead.
function overchoiceReskip(st) {
  if (!overchoiceOn() || !(_ocBal('reskip', 0) > 0) || !st || st.ocSkipped || st.ocTook) return false;
  const rr = (st.actions || []).find(a => a && a.reroll && a._roll);
  if (!rr) return false;
  st.ocSkipped = true;
  rr._roll();
  if (typeof knackNotice === 'function') knackNotice('overchoice', 'Overchoice: a new pick');
  return true;
}
function overchoiceTakes() { return overchoiceOn() ? Math.max(1, _ocBal('take', 1)) : 1; }
