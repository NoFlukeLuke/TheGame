// ══════════════════════════════════════════════
// PROTOCOLS (r748, owner; r749 Limitless, Hyperfocus, the locks): the same run, a different rule set.
//
// Flow and the Schedule are the two ways a run progresses. A PROTOCOL is laid
// over either one: PLAY on the Flow or Schedule card opens the protocol screen
// (protoOpen), and the run's ACTIVE_MODE is the base mode with the protocol's
// flag added (protocolMode). The id stays the base's ('flow' / 'map'), so the
// walkthrough seeds, the deck switch, Records and every id-keyed store still
// read the mode it runs on; `ACTIVE_MODE.protocol` names the protocol.
//
//   standard   the base mode as it is
//   dexterous  Sleights are playing cards (js/dexterous.js reads `dexterous`)
//   precision  no rush: a flat, weaker speed bonus, bigger hands make Focus,
//              smaller ones lose it, more stock, a wider board, longer clocks
//   capacity   Past Capacity (r776): 73 cards, Crowns and Crescents, no wilds, Short Suit
//
// DIFFICULTY IS PER PROTOCOL, shared by Flow and the Schedule (owner: a win on
// either counts for both). difficultyModeId maps a Flow or Schedule run to its
// protocol's key. A won run also unlocks the protocol's Knack (PROTO_KNACKS),
// which every other run can then be offered.
// A protocol other than Standard has no walkthrough and does not mark its base
// mode as started, so the base's first Standard run still teaches it.
// ══════════════════════════════════════════════

const PROTOCOL_BASES = ['flow', 'map'];
const PROTOCOLS = [
  { id: 'standard',  name: 'Standard',  accent: '#6fd0ff', short: 'No changes.',
    say: { flow: 'Flow as it is.', map: 'The Schedule as it is.' } },
  { id: 'dexterous', name: 'Dexterous', accent: '#c07aee', flag: 'dexterous', short: 'Sleights are playing cards.',
    say: { any: 'Every Sleight is dealt a rank and a suit. Sleights count as cards in a hand and do their thing when played. They are four times as common in rewards. Two start in the deck.' } },
  { id: 'precision', name: 'Precision', accent: '#e8c36a', flag: 'precision', short: 'A flat speed bonus. Longer hands make more Focus.',
    say: { flow: () => precisionSay('flow'), map: () => precisionSay('map') } },
  { id: 'limitless', name: 'Limitless', accent: '#ff7a5c', flag: 'limitless', short: 'Every limit at its max. Fewer rewards.',
    say: { flow: () => limitlessSay('flow'), map: () => limitlessSay('map') } },
  { id: 'hyperfocus', name: 'Hyperfocus', accent: '#cf8cff', flag: 'hyperfocus', short: 'Focus you make is doubled. It fades 3x as fast.',
    say: { any: () => `Every Focus you make is doubled. Focus fades ${HYPERFOCUS.decay} times as fast. The Focus Limit is the usual one.` } },
  // r776 (owner): Past Capacity, an overfull deck. Open from the start (`open`: not in
  // the unlock chain). `mode` is laid over the base mode: no wilds, the extra cards
  // (modeExtraCards, js/data/cards.js) and Short Suit at the start (startKnacks).
  { id: 'capacity', name: 'Past Capacity', accent: '#d9a84a', flag: 'capacity', open: true, need: capacityEarned, short: 'An overfull deck: Crowns and Crescents, no wilds.',
    say: { any: 'No wild cards. Eight Crowns (three Jacks, three Queens, two Kings) and thirteen Crescents (Ace to King) on top of the 52: 73 cards. Start with Short Suit, so Flush of 3 and Flush of 4 score.' },
    mode: { wilds: 0, startKnacks: ['short_suit'],
      extraCards: [['J', '♛'], ['J', '♛'], ['J', '♛'], ['Q', '♛'], ['Q', '♛'], ['Q', '♛'], ['K', '♛'], ['K', '♛'],
        ...['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].map(r => [r, '☾'])] } },
  // r783 (owner): Undersight. Open once undersightEarned (js/qrl.js); the screen says only LOCKED.
  { id: 'undersight', name: 'Undersight', accent: '#ff6a52', flag: 'undersight', open: true, need: () => undersightEarned(), short: 'No QRLs. Card buffs are twice as strong.',
    say: { any: () => `Start with ${knackName('undersight')} and ${knackName('yoked')}. Card rewards and card events are ${UNDERSIGHT_PROTO.cards} times as common.` },
    mode: { startKnacks: ['undersight', 'yoked'] } },
  // r792 (owner): Turbo, a shorter run. Open from the start.
  { id: 'turbo', name: 'Turbo', accent: '#7cf0a0', flag: 'turbo', open: true, short: 'A shorter run. More rewards in Flow.',
    say: { flow: () => turboSay('flow'), map: () => turboSay('map') } },
  // r799 (owner): Crunch, the Schedule on one clock (js/crunch-mode.js reads the flag).
  // `bases` limits a protocol to the modes listed: the Schedule only.
  { id: 'crunch', name: 'Crunch', accent: '#e8734a', flag: 'crunch', open: true, bases: ['map'], short: 'One clock for the whole quarter.',
    say: { map: () => crunchSay() } },
  // r801 (owner): AGENTIC, js/agentic.js. Hands in a straight line play themselves.
  { id: 'agentic', name: 'Agentic', accent: '#5ad1c6', flag: 'agentic', open: true, short: 'Hands in a straight line play themselves.',
    say: { any: () => agenticSay() } },
  // r897 (owner): LETTERS, js/letters.js. Letter tiles and words instead of cards and poker hands.
  { id: 'letters', name: 'Letters', accent: '#f0d58a', flag: 'letters', open: true, short: 'Letter tiles. Hands are words.',
    say: { any: () => lettersSay() }, mode: { wilds: LETTER_BLANKS } },
  // r875 (owner): Stacked, listed under both modes for convenience. `launch` rows
  // play a mode of their own (MODES.stacks, Classic's progression) whichever base
  // is chosen. The id is the mode's, so its difficulty key is the mode's too.
  { id: 'stacks', name: 'Stacked', accent: '#9fb4ff', open: true, launch: 'stacks', short: 'The whole deck on the board, in stacks. Its own rules.',
    say: { any: () => `${MODES.stacks.desc} It plays by its own rules, not this mode's.` } },
];
// The protocols a mode offers (a row with `bases` is offered only there).
function protocolsFor(base) { return PROTOCOLS.filter(p => !p.bases || p.bases.includes(base)); }
function protocolFits(id, base) { const p = PROTOCOLS.find(x => x.id === id); return !!p && (!p.bases || p.bases.includes(base)); }
function crunchSay() {
  const f = n => formatTime(n), c = CRUNCH_TILE_COST;
  return `One clock for the quarter: ${f(CRUNCH_ACT_SECONDS)}. It does not refill between levels. A shop or a reward costs ${c.shop}s, an event or a raise ${c.event}s. Clearing a level in under ${f(CRUNCH_PAR_SECONDS)} pays credits. The boss meeting is fought on what is left. A new quarter adds ${f(Math.round(CRUNCH_ACT_SECONDS * CRUNCH_CARRY_FRACTION))}, up to ${f(CRUNCH_ACT_SECONDS)}.`;
}
// r749 (owner): each protocol opens with a won run of the one before it, in this
// order. A win in Flow or the Schedule counts for both (protoWon). An `open`
// protocol is outside the chain. r777: a row's `need` is a hidden condition of its
// own; the screen says only LOCKED.
const PROTOCOL_ORDER = PROTOCOLS.filter(p => !p.open).map(p => p.id);
function protocolDef(id) { return PROTOCOLS.find(p => p.id === id) || PROTOCOLS[0]; }
function protocolSay(id, base) {
  const s = protocolDef(id).say; const v = s[base] || s.any || '';
  return typeof v === 'function' ? v() : v;
}

// The live run's protocol ('standard' outside Flow and the Schedule).
function activeProtocol() { return (typeof ACTIVE_MODE !== 'undefined' && ACTIVE_MODE && ACTIVE_MODE.protocol) || 'standard'; }

// The mode a run of `baseId` under protocol `protoId` plays. Standard is the
// MODES entry itself; any other is a copy with the protocol's flag.
function protocolMode(baseId, protoId) {
  const base = MODES[baseId] || MODES.flow;
  const p = protocolDef(protoId);
  if (p.launch && MODES[p.launch]) return MODES[p.launch];
  if (p.id === 'standard' || (p.bases && !p.bases.includes(base.id))) return base;
  const m = { ...base, protocol: p.id, name: `${base.name} · ${p.name}`, noWalkthrough: true };
  if (p.flag) m[p.flag] = true;
  if (p.mode) Object.assign(m, p.mode);
  return m;
}

// A saved run or a New Run note names its mode and protocol. A pre-r748 save of
// the Dexterous MODE ('dexterous') is Flow under the Dexterous protocol.
function protocolRestore(modeId, protoId) {
  if (modeId === 'dexterous') return protocolMode('flow', 'dexterous');
  if (protoId && PROTOCOL_BASES.includes(modeId)) return protocolMode(modeId, protoId);
  return MODES[modeId] || MODES.normal;
}

// ── Locks (r749): a protocol opens with a won run of the protocol before it ──
const PROTO_WIN_KEY = 'lethe.protocolWins.v1';
function _protoWinSet() { try { const a = JSON.parse(localStorage.getItem(PROTO_WIN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } }
// Won once, in Flow or the Schedule. A difficulty tier past the first also says
// so (a win before r749 opened tier 2 of its protocol).
function protoWon(id) { return _protoWinSet().has(id) || difficultyMax(protoKey(id)) >= 2; }
function protoBefore(id) { const i = PROTOCOL_ORDER.indexOf(id); return i > 0 ? PROTOCOL_ORDER[i - 1] : null; }
function protoUnlocked(id) {
  const p = protocolDef(id);
  if (p.need && !p.need()) return false;
  const b = protoBefore(id); return !b || protoWon(b);
}
// r777 (owner): Past Capacity opens after 100 Flush of 3s played, ever (the
// unlock counters, js/unlocks.js). Never printed: the screen says LOCKED.
const CAPACITY_FLUSH3_NEED = 100;
function capacityEarned() {
  const s = (typeof unlockStore !== 'undefined' && unlockStore && unlockStore.s) || {};
  return (s['h:Flush of 3'] || 0) >= CAPACITY_FLUSH3_NEED;
}
// Dev: every protocol open.
function protoUnlockAll() { try { localStorage.setItem(PROTO_WIN_KEY, JSON.stringify(PROTOCOL_ORDER)); } catch (e) {} }

// The last protocol chosen for each base ({ flow: 'precision' }), overrides only.
const PROTO_PICK_KEY = 'lethe.protocol.v1';
function _protoPicks() { try { return JSON.parse(localStorage.getItem(PROTO_PICK_KEY) || '{}') || {}; } catch (e) { return {}; } }
function protoLastPick(base) { const id = _protoPicks()[base]; return protocolFits(id, base) && protoUnlocked(id) ? id : 'standard'; }
function protoSavePick(base, id) {
  const all = _protoPicks();
  if (id === 'standard') delete all[base]; else all[base] = id;
  try { Object.keys(all).length ? localStorage.setItem(PROTO_PICK_KEY, JSON.stringify(all)) : localStorage.removeItem(PROTO_PICK_KEY); } catch (e) {}
}

// ── The protocol screen (the picker overlay, like Stacked's start screen) ──
let _protoBase = 'flow', _protoSel = 'standard';
function protoOpen(baseId) {
  if (typeof runSelectOpen === 'function') { runSelectOpen(baseId); return; }   // r783: one console screen (js/run-select.js)
  _protoBase = PROTOCOL_BASES.includes(baseId) ? baseId : 'flow';
  _protoSel = protoLastPick(_protoBase);
  document.getElementById('mode-select-overlay')?.classList.remove('show');
  document.getElementById('main-menu-overlay')?.classList.remove('show');
  const ov = document.getElementById('picker-overlay');
  if (!ov) { protoStart(_protoBase, _protoSel); return; }
  ov.classList.add('show'); ov.classList.add('pk-proto');
  const title = document.getElementById('picker-title'), sub = document.getElementById('picker-sub');
  if (title) title.textContent = modeDisplayName(_protoBase);
  if (sub) sub.textContent = 'Choose a protocol';
  document.getElementById('picker-rail').innerHTML = `<button class="pk-rail-step on"><span class="pk-rail-n">1</span><span class="pk-rail-l">PROTOCOL</span></button>`;
  protoPaint();
}
function protoKey(id) { return 'proto:' + id; }
function protoPaint() {
  const body = document.getElementById('picker-body'), foot = document.getElementById('picker-foot');
  if (!body || !foot) return;
  const base = _protoBase, sel = protocolDef(_protoSel), selOpen = protoUnlocked(sel.id);
  body.innerHTML = `<div class="pk-q">Which protocol?</div>` +
    `<div class="pk-opts">` + protocolsFor(_protoBase).map(p => {
      const lv = difficultySetting(protoKey(p.id)), open = protoUnlocked(p.id);
      return `<button class="pk-opt${p.id === sel.id ? ' on' : ''}${open ? '' : ' pk-locked'}" data-opt="${p.id}" style="--pa:${p.accent}">` +
        `<div class="pk-opt-head"><span class="pk-opt-name">${p.name}</span><span class="pk-opt-tag">${open ? difficultyDollars(lv) : '\u{1F512}'}</span></div>` +
        `<div class="pk-opt-desc">${p.short}</div></button>`;
    }).join('') + `</div>` +
    `<div class="pk-proto-rules" style="--pa:${sel.accent}">${protocolSay(sel.id, base)}</div>` +
    (selOpen
      ? `<div class="pk-proto-diff" style="--mode-accent:${sel.accent}">${modeDiffHTML(protoKey(sel.id), base)}</div>` +
        `<div class="pk-note pk-proto-note">Difficulty belongs to the protocol: a win in Flow or the Schedule unlocks the next tier for both.${protoKnackLine(sel.id)}</div>`
      : `<div class="pk-note pk-proto-note pk-proto-lock">\u{1F512} ${protoBefore(sel.id) && !sel.need ? `Win a run of ${protocolDef(protoBefore(sel.id)).name}, in Flow or the Schedule, to unlock ${sel.name}.` : 'Locked.'}</div>`);
  body.querySelectorAll('.pk-opt').forEach(b => { b.onclick = () => { _protoSel = b.dataset.opt; if (protoUnlocked(_protoSel)) protoSavePick(base, _protoSel); protoPaint(); }; });
  const dv = body.querySelector('.pk-proto-diff');
  if (dv) {
    modeDiffBind(dv, protoKey(sel.id), base);
    // The chosen protocol's $ tag follows the tier keys.
    dv.addEventListener('click', () => { const tg = body.querySelector(`.pk-opt[data-opt="${sel.id}"] .pk-opt-tag`); if (tg) tg.textContent = difficultyDollars(difficultySetting(protoKey(sel.id))); });
  }
  foot.innerHTML = `<button class="pk-btn pk-back">CANCEL</button><div class="pk-sum">${modeDisplayName(base)} · ${sel.name}</div><button class="pk-btn pk-next go${selOpen ? '' : ' pk-off'}">START RUN</button>`;
  foot.querySelector('.pk-back').onclick = () => { protoClose(); document.getElementById('mode-select-overlay')?.classList.add('show'); };
  foot.querySelector('.pk-next').onclick = () => {
    if (!selOpen) { if (typeof refuse === 'function') { try { refuse(); } catch (e) {} } return; }
    protoClose(); protoStart(base, sel.id);
  };
}
function protoKnackLine(id) {
  // r802: a protocol may unlock a Trick instead (a TRICK_UNLOCKS row on `pwin:<protocol>`).
  const tid = protoTrickFor(id);
  if (tid) return trickLocked(tid) ? ' Win a run to unlock its Trick.' : ((typeof isDiscovered === 'function' && isDiscovered(tid)) ? ` Its Trick, ${trickNameOf(tid)}, is unlocked.` : ' Its Trick is unlocked.');
  const k = PROTO_KNACKS.find(x => x.protocol === id);
  if (!k) return '';
  const row = KNACK_POOL.find(x => x.id === k.id);
  return protoKnackUnlocked(k.id) ? ` Its Knack, ${row ? row.name : k.id}, is unlocked.` : ' Win a run to unlock its Knack.';
}
function protoTrickFor(id) { return (typeof TRICK_UNLOCKS !== 'undefined' && Object.keys(TRICK_UNLOCKS).find(t => TRICK_UNLOCKS[t] && TRICK_UNLOCKS[t].s === 'pwin:' + id)) || null; }
function protoClose() {
  const ov = document.getElementById('picker-overlay');
  if (ov) { ov.classList.remove('show'); ov.classList.remove('pk-proto'); }
  const title = document.getElementById('picker-title'); if (title) title.textContent = 'BUILD A MODE';
}
function protoStart(baseId, protoId, seed) {
  ACTIVE_MODE = protocolMode(baseId, protoId);
  if (seed !== undefined && typeof setPendingRunSeed === 'function') setPendingRunSeed(seed || null);
  if (protocolDef(protoId).launch === 'stacks' && typeof stkOpenStart === 'function') { stkOpenStart(); return; }   // r875: its clock question first
  document.getElementById('main-menu-overlay')?.classList.remove('show');
  document.getElementById('mode-select-overlay')?.classList.remove('show');
  startGame();
}

// ══════════════════════════════════════════════
// PRECISION
// ══════════════════════════════════════════════
const PRECISION = {
  speedStrength: 0.5,  // the speed bonus is half as strong...
  speedFlat: 10,       // ...the same from 0 to 10 seconds after the last hand...
  speedFade: 20,       // ...then fades to nothing over the next 20 seconds
  focusAdd: 2,         // every hand but a Pair makes 2 more Focus
  sizeStep: 2,         // -2 Focus for every card a hand is short of the Hand Size
  lossCap: 5,          // r749: a hand loses 5 Focus at most
  swaps: 2, discards: 2, cols: 1,
  flowSeconds: 120,    // Flow: every quarter's clock is 2 minutes longer
  mapSeconds: 60,      // the Schedule: every round is 1 minute longer
};
function precisionOn() { return !!ACTIVE_MODE && ACTIVE_MODE.precision === true; }
// The flat speed bonus: Precision itself, or its Knack.
function precisionSpeedOn() { return precisionOn() || (typeof hasKnack === 'function' && hasKnack('measure_twice')); }
// `formula0` is the ordinary formula's bonus at 0 seconds (speedBonusFromTime passes it).
function precisionSpeedBonus(t, formula0) {
  if (t === Infinity || !(t >= 0)) t = 0;
  const top = formula0 * PRECISION.speedStrength;
  if (t <= PRECISION.speedFlat) return top;
  return Math.max(0, top * (1 - (t - PRECISION.speedFlat) / PRECISION.speedFade));
}
// A hand's own Focus (HAND_FOCUS) under Precision: +2 unless it is a Pair, and -2
// for every card the hand is short of the Hand Size. `n` is the hand's length
// without kickers (a Pair with a kicker is a 2-card hand). Outside Precision the
// table's figure.
function handFocusValue(hand, n) {
  let f = HAND_FOCUS[hand] || 0;
  if (!precisionOn() || hand === 'High Card') return f;
  if (hand !== 'Pair') f += PRECISION.focusAdd;
  if (n == null) n = (typeof HAND_CARD_COUNT !== 'undefined' && HAND_CARD_COUNT[hand]) || 0;
  const size = (typeof limits !== 'undefined' && limits.selection) ? limits.selection.current : 3;
  return Math.max(-PRECISION.lossCap, f - PRECISION.sizeStep * Math.max(0, size - n));
}
// The scored cells' length without kickers.
function handLenNoKickers(cells) {
  if (!cells || !cells.length) return 0;
  let k = 0;
  try { k = (typeof handTagalongCells === 'function') ? (handTagalongCells(cells) || []).length : 0; } catch (e) { k = 0; }
  return Math.max(0, cells.length - k);
}
// Seconds added to every round (the Schedule) or every Flow quarter.
function precisionClockBonus() {
  if (!precisionOn()) return 0;
  return (typeof flowActive === 'function' && flowActive()) ? PRECISION.flowSeconds : PRECISION.mapSeconds;
}
function precisionSay(base) {
  const clock = base === 'flow' ? `Every quarter's clock is ${PRECISION.flowSeconds / 60} minutes longer.` : `Every level is ${PRECISION.mapSeconds / 60} minute longer.`;
  return `The speed bonus is half as strong but the same for the first ${PRECISION.speedFlat} seconds, then fades slowly. Every hand but a Pair makes ${PRECISION.focusAdd} more Focus, and loses ${PRECISION.sizeStep} for every card it is short of your Hand Limit, ${PRECISION.lossCap} at most. Start with ${knackName('meditation')}, ${knackName('attention_to_detail')}, +${PRECISION.swaps} swaps, +${PRECISION.discards} discards and +${PRECISION.cols} column. ${clock}`;
}

// ── Run start (startGame) ──
// Limits: after the rows are rebuilt, before swaps / discards / the board are read.
function protocolLimitsSetup() {
  if (typeof limits === 'undefined') return;
  if (typeof lettersLimitsSetup === 'function') lettersLimitsSetup();   // r897: a 5 x 5 board
  // Limitless: every limit at its max. The base stays, so Flow's Focus cap reads the raise.
  if (limitlessOn()) { LIMITS_DEF.forEach(d => { const l = limits[d.id]; if (l && l.max > l.current) l.current = l.max; }); return; }
  if (!precisionOn()) return;
  const add = (id, n) => { const l = limits[id]; if (!l) return; l.current += n; l.base += n; if (l.max < l.current) l.max = l.current; };
  add('swaps', PRECISION.swaps); add('discards', PRECISION.discards); add('grid_cols', PRECISION.cols);
}
// Loadout: after acquiredKnacks is reset.
function protocolRunSetup() {
  curioLastRank = null; curioLevel = 0;   // r777
  if (typeof limitlessFlowFrom !== 'undefined') limitlessFlowFrom = Infinity;
  if (!precisionOn()) return;
  ['meditation', 'attention_to_detail'].forEach(id => {
    const k = KNACK_POOL.find(x => x.id === id);
    if (k && !hasKnack(id)) acquiredKnacks.push({ ...k });
  });
  if (typeof updateKnackList === 'function') updateKnackList();
  if (typeof recomputeFocusDecayInterval === 'function') recomputeFocusDecayInterval();
}

// ══════════════════════════════════════════════
// ATTENTION TO DETAIL (r749): Precision's starting Knack. Tricks that pay for a
// card's rank, suit, buffs, wildness or position (their tags: scope `card` and
// one of DETAIL_WHEN, or `line`) pay 50% more: every flat bonus x1.5, every
// x bonus's part above x1 x1.5. Applied in applyEntityTiers after the tiers
// (detailApply), so BAL stays the one number and descriptions read it.
// ══════════════════════════════════════════════
const DETAIL_MULT = 1.5;
const DETAIL_WHEN = new Set(['rank', 'suit', 'position', 'buffed', 'wild', 'line']);
// Counts and limits, not payouts: never scaled.
const DETAIL_SKIP = new Set(['swaps', 'discards', 'extra_replays', 'retrigger_count', 'cap_gain', 'focus_cap',
  'max_seconds', 'cap_bonus', 'chance_per', 'cells', 'lines', 'base', 'max']);
let _detailIds = null, _detailLast = false, _detailBusy = false;
function detailOn() { return typeof hasKnack === 'function' && hasKnack('attention_to_detail'); }
function detailQualifies(id) {
  if (!_detailIds) {
    _detailIds = new Set();
    (typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : []).forEach(t => {
      const tg = t && t.tags; if (!tg || !tg.includes('card')) return;
      if (tg.some(x => DETAIL_WHEN.has(x))) _detailIds.add(t.id);
    });
  }
  return _detailIds.has(id);
}
function detailBoosted(id) { return detailOn() && detailQualifies(id); }
function detailApply() {
  if (!detailOn() || typeof BAL === 'undefined') return;
  const r2 = v => Math.round(v * 100) / 100;
  Object.keys(BAL).forEach(id => {
    if (!detailQualifies(id) || !BAL[id]) return;
    const row = BAL[id];
    for (const k in row) {
      const v = row[k];
      if (typeof v !== 'number' || DETAIL_SKIP.has(k) || /chance/.test(k)) continue;
      if (IMPROVE_MUL.has(k)) { if (v > 1) row[k] = r2(1 + (v - 1) * DETAIL_MULT); }
      else if (IMPROVE_ADD.has(k)) row[k] = (Number.isInteger(v) && Math.abs(v) >= 2) ? Math.round(v * DETAIL_MULT) : r2(v * DETAIL_MULT);   // whole bonuses stay whole
    }
  });
}
// The Knack gained or lost: BAL is rebuilt (updateKnackList calls this).
function detailSync() {
  if (_detailBusy) return;
  const on = detailOn();
  if (on === _detailLast) return;
  _detailLast = on; _detailBusy = true;
  try { if (typeof applyEntityTiers === 'function') applyEntityTiers(); } finally { _detailBusy = false; }
}

// ══════════════════════════════════════════════
// LIMITLESS (r749): every limit at its max, fewer rewards, a harder back half.
//   Flow       one reward a level-up; every pick shows 2 options
//   Schedule   picks show 2 options; an audit pays one card fewer; the Balance
//              Sheet and the Benefits Package have holes among their rewards
//              (1 or 2 in every 4); goals doubled from Q3
//   Flow       goals doubled once 2 bosses are beaten, bosses 3 and 4 too (r750)
// ══════════════════════════════════════════════
const LIMITLESS = { options: 2, backMult: 2 };
let limitlessFlowFrom = Infinity;   // Flow: the level the back half began at (SAVE_VARS)
let _limBossGoal = false;           // set while Flow's boss goal is computed
function limitlessOn() { return !!ACTIVE_MODE && ACTIVE_MODE.limitless === true; }
function limitlessSay(base) {
  return base === 'flow'
    ? `Every limit starts at its max. One reward a level-up, and every pick shows ${LIMITLESS.options} options. After the second boss, quotas are doubled.`
    : `Every limit starts at its max. Every pick shows ${LIMITLESS.options} options, an audit pays one card fewer, and the ${gridName('reward', { bare: true })} and ${gridName('prize', { bare: true })} have holes among their rewards. From Q3, quotas are doubled.`;
}
// Every pick of three is a pick of two (openGridPick, gridPickRefresh). A forced
// penalty pick keeps its three.
function protoTrimOffers(offers) {
  const n = LIMITLESS.options + (typeof pickOfferN === 'function' ? pickOfferN() - 3 : 0);   // r885: Overchoice adds its one
  if (!limitlessOn() || !Array.isArray(offers) || offers.length <= n) return offers;
  if (offers.some(o => o && (o.type === 'penalty' || o.rarity === 'penalty'))) return offers;
  return offers.slice(0, n);
}
// Back-half goals are `backMult` (2) times what they would be. The Schedule's back
// half is Q3 on; Flow's is after the second boss (its level goals from the level
// it was beaten at; bosses 3 and 4, read from the boss table's levels).
function limitlessGoalMult(lv, scale) {
  if (!limitlessOn() || !(scale > 1)) return 1;
  let from = Infinity;
  if (typeof mapActive === 'function' && mapActive() && typeof mapQuarterLen === 'function') from = 2 * mapQuarterLen();
  else if (typeof flowActive === 'function' && flowActive()) {
    if (_limBossGoal) from = (typeof survivalBossesBeaten === 'number' && survivalBossesBeaten >= 2) ? FLOW_BOSS_GOAL_LEVELS[1] : Infinity;
    else from = limitlessFlowFrom;
  }
  // r750 (owner): a flat x2 on the back half's goals (r749 doubled the growth rate, which compounded).
  return lv > from ? LIMITLESS.backMult : 1;
}
// Flow: the back half starts when the second boss falls (survivalBossBookkeeping).
function limitlessOnBoss() {
  if (limitlessOn() && typeof survivalBossesBeaten === 'number' && survivalBossesBeaten === 2 && limitlessFlowFrom === Infinity) limitlessFlowFrom = level;
}
// Holes in the reward tiles: of every 4 reward tiles (in a random order), 1 or 2
// are holes, never a guaranteed tile or the destination; a last group of 2 or 3
// takes 1. A hole is not drawn as a reward and cannot be picked (rewardHidden).
function limitlessHoles(cells) {
  if (!limitlessOn() || !(typeof mapActive === 'function' && mapActive())) return;
  if (!(rewardGridMode === 'normal' || rewardGridMode === 'prize')) return;
  const pool = [];
  cells.forEach((row, r) => row.forEach((cell, c) => { if (cell && cell.kind === 'buff' && !(cell.payload && cell.payload._guaranteed)) pool.push(cell); }));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  for (let g = 0; g < pool.length; g += 4) {
    const grp = pool.slice(g, g + 4);
    const n = grp.length === 4 ? (Math.random() < 0.5 ? 1 : 2) : grp.length >= 2 ? 1 : 0;
    for (let k = 0; k < n; k++) grp[k].hole = true;
  }
}
// An audit (a challenge round) pays one card fewer: the first card that would pay
// pays nothing (crrPayCard). Returns true when this card is the one.
function limitlessSkipCardPay(q) {
  if (!limitlessOn() || !q || q.src !== 'seq' || typeof crRound === 'undefined' || !crRound) return false;
  if (crRound._limSkip) return false;
  crRound._limSkip = true;
  return true;
}

// ══════════════════════════════════════════════
// HYPERFOCUS (r749): every Focus made is doubled (addFocus); Focus fades 3x as
// fast (focusDecayIntervalNow). The caps are the usual ones.
// ══════════════════════════════════════════════
const HYPERFOCUS = { gain: 2, decay: 3 };
function hyperfocusOn() { return !!ACTIVE_MODE && ACTIVE_MODE.hyperfocus === true; }

// ══════════════════════════════════════════════
// TURBO (r792, owner): a shorter run.
//   Flow       the quarter's clock starts half as long (flowSessionSeconds); a
//              review keeps its own 2:00 (FLOW_BOSS_WINDOW); every reward step,
//              boss chains included, is followed by a copy of its kind with fresh
//              offers (turboDoubleQueue, js/flow-rewards.js)
//   Schedule   one booking a slot (mapSlotCap), so a booking is one level; a
//              review unlocks at TURBO.reviewNeed bookings in its two lanes
// ══════════════════════════════════════════════
const TURBO = { clock: 0.5, reviewNeed: 3 };
function turboOn() { return !!ACTIVE_MODE && ACTIVE_MODE.turbo === true; }
function turboSay(base) {
  if (base === 'flow') {
    const t = Math.round(FLOW_SESSION_SECONDS * TURBO.clock), b = Math.round(t * FLOW_BOSS_SHARE);
    return `Each quarter's clock starts at ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}. The boss meeting is its last ${Math.floor(b / 60)}:${String(b % 60).padStart(2, '0')}. Every reward comes twice: each reward screen is followed by another of the same kind.`;
  }
  return `Book one obligation in each time slot, not two. A boss meeting unlocks at ${TURBO.reviewNeed} bookings in its two lanes.`;
}
// Every step of a chain twice in a row, its rarity floor with it. A forced
// penalty step is not a reward and is never doubled.
function turboDoubleQueue(queue, floors) {
  // r801: a COPY. flowrMaybeStart empties its own list before refilling it from this one, so handing the
  // same list back left every Flow level-up outside Turbo with no reward at all (r792 to r800).
  if (!turboOn()) return { queue: queue.slice(), floors };
  const q = [], f = [];
  queue.forEach((k, i) => {
    const fl = floors ? floors[i] : null;
    q.push(k); f.push(fl);
    if (k !== 'penalty') { q.push(k); f.push(fl); }
  });
  return { queue: q, floors: floors ? f : null };
}

// ══════════════════════════════════════════════
// UNDERSIGHT (r783, owner): no QRLs (the Undersight Knack, held from the start)
// and Overachiever (card buffs gained are doubled). Card rewards and the events
// that buff cards are UNDERSIGHT_PROTO.cards times as common: Flow's chain
// (cards, deck), the Balance Sheet's card-buff tiles, the shop's card shelves,
// and every event draw (evWeightedPick, js/events-core.js).
// ══════════════════════════════════════════════
const UNDERSIGHT_PROTO = { cards: 3 };
const UNDERSIGHT_EVENTS = new Set(['forge', 'bench', 'the_floor', 'rewire', 'state_change', 'market', 'plinko', 'pairs', 'confluence', 'spin_class']);
function undersightOn() { return !!ACTIVE_MODE && ACTIVE_MODE.undersight === true; }
function cardOfferMult() { return undersightOn() ? UNDERSIGHT_PROTO.cards : 1; }
function eventOfferWeight(id) { return (undersightOn() && UNDERSIGHT_EVENTS.has(id)) ? UNDERSIGHT_PROTO.cards : 1; }
// The Knack is never offered before it is earned, nor inside its own protocol.
function undersightBanned() { return !undersightEarned() || undersightOn(); }

// ══════════════════════════════════════════════
// PROTOCOL KNACKS: winning a run of a protocol unlocks its Knack for every run
// ══════════════════════════════════════════════
// Never offered while locked, nor in its own protocol (it would change nothing).
const PROTO_KNACKS = [
  { id: 'ambidextrous',  protocol: 'dexterous' },
  { id: 'measure_twice', protocol: 'precision' },
  { id: 'growth_mindset', protocol: 'limitless' },   // r750
  { id: 'adhd', protocol: 'hyperfocus', ownRun: true },   // r789; r790: also offered inside Hyperfocus
  { id: 'curio',          protocol: 'capacity' },    // r777
];
// ── CURIO (r777, owner): Past Capacity's Knack. At the start of each round a card
// of the last rank you scored joins your deck, in a random suit, with a random
// buff (the deck editor's rows, rollBuffs). The rank is the last scoring card of
// the last hand (scoring order, no wilds, Sleights or stones; curioNoteHand from
// scalingCount). Once a level (curioLevel), shuffled into the draw pile.
let curioLastRank = null, curioLevel = 0;
function curioNoteHand(cells) {
  for (let i = (cells || []).length - 1; i >= 0; i--) {
    const c = typeof cellCard === 'function' ? cellCard(cells[i]) : null;
    if (!c || !c.rank || c._isSleight || c._isStone || (typeof isWildCard === 'function' && isWildCard(c))) continue;
    curioLastRank = c.rank; return;
  }
}
function curioRoundStart() {
  if (typeof hasKnack !== 'function' || !hasKnack('curio') || !curioLastRank) return;
  if (curioLevel === level) return;
  curioLevel = level;
  const suits = (typeof ACTIVE_SUITS !== 'undefined' && ACTIVE_SUITS.length) ? ACTIVE_SUITS : SUITS;
  const card = stampId({ rank: curioLastRank, suit: suits[Math.floor(Math.random() * suits.length)] });
  const b = (typeof rollBuffs === 'function') ? rollBuffs(1, {})[0] : null;
  if (b) enhanceCardKey(cardId(card), b.e);
  drawPile.splice(Math.floor(Math.random() * (drawPile.length + 1)), 0, card);
  expectedDeckTotal++;
  if (typeof updateDeckHud === 'function') updateDeckHud();
  knackNotice('curio', `${knackName('curio')}: ${card.rank}${card.suit}${b ? ' ' + b.label : ''} joins your deck`);
  // r786 (owner): where it would have been dealt. The board is already dealt here,
  // so it lands on the board with the board's share of the deck (a random ordinary
  // card there goes into the draw pile in its place), else it stays in the pile.
  const spots = curioBoardSpots();
  const onBoard = spots.length && Math.random() < spots.length / (spots.length + drawPile.length);
  curioWhenStill(() => curioPlace(card, onBoard));
}
// The cells a Curio card may take: an ordinary card, not selected, not Stacked.
function curioBoardSpots() {
  if (typeof stackedActive === 'function' && stackedActive()) return [];
  const out = [];
  for (let r = 0; r < (gridData || []).length; r++) for (let c = 0; c < (gridData[r] || []).length; c++) {
    const cd = gridData[r][c];
    if (!cd || cd._isSleight || cd._isStone || cd._isChallenge || cd._temp || cd.cr) continue;
    if ((selected || []).some(([sr, sc]) => sr === r && sc === c)) continue;
    out.push([r, c]);
  }
  return out;
}
// Waits for a still board (the deal, a fall), at most 4s.
function curioWhenStill(fn, t0) {
  t0 = t0 || performance.now();
  const busy = (typeof dealPhase !== 'undefined' && dealPhase) || (typeof falling !== 'undefined' && falling)
    || (typeof animating !== 'undefined' && animating) || !!document.querySelector('#grid .temp-anim');
  if (busy && performance.now() - t0 < 4000) { setTimeout(() => curioWhenStill(fn, t0), 120); return; }
  setTimeout(fn, 120);
}
function curioPlace(card, onBoard) {
  if (typeof hasKnack !== 'function' || !hasKnack('curio')) return;
  let target = null;
  if (onBoard && drawPile.includes(card)) {
    const spots = curioBoardSpots();
    if (spots.length) {
      const [r, c] = spots[Math.floor(Math.random() * spots.length)];
      drawPile.splice(drawPile.indexOf(card), 1);
      const old = gridData[r][c];
      drawPile.splice(Math.floor(Math.random() * (drawPile.length + 1)), 0, old);
      gridData[r][c] = card;
      if (typeof render === 'function') render();
      target = document.querySelector(`#grid [data-card-id="${cardId(card)}"]`);
      if (target) target.style.visibility = 'hidden';
    }
  }
  curioFly(card, target);
}
// The Knack pulses, then the card flies out of it: onto its cell, or into RECORDS.
function curioFly(card, cell) {
  const reveal = () => { if (cell) cell.style.visibility = ''; };
  const chip = document.querySelector('.knack-chip[data-knack-id="curio"]');
  const grid = document.getElementById('grid');
  const rec = document.getElementById('btn-records');
  const vis = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; };
  const src = vis(chip) || vis(grid), gr = vis(grid);
  const dst = cell ? vis(cell) : vis(rec);
  if (!src || !gr || !dst || !grid.offsetWidth || document.body.classList.contains('reduced-motion')) { reveal(); return; }
  if (chip && chip.animate) chip.animate([{ scale: '1' }, { scale: '1.3', filter: 'brightness(2.2)', offset: .35 }, { scale: '1' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
  const z = gr.width / grid.offsetWidth || 1;   // the board's zoom: the copy's px are design px (r503)
  const w = (typeof CARD_VIS_W === 'number' && CARD_VIS_W) || CARD_W, h = (typeof CARD_VIS_H === 'number' && CARD_VIS_H) || CARD_H;
  const { className, innerHTML } = renderCardAppearance(card, -1, -1);
  const f = document.createElement('div');
  f.className = className + ' curio-fly'; f.innerHTML = innerHTML;
  const cx = (dst.left + dst.width / 2) / z, cy = (dst.top + dst.height / 2) / z;
  f.style.cssText = `position:fixed;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;zoom:${z};margin:0;z-index:400;pointer-events:none;opacity:0;`;
  document.body.appendChild(f);
  const dx = (src.left + src.width / 2) / z - cx, dy = (src.top + src.height / 2) / z - cy;
  const end = cell ? 1 : Math.max(.2, Math.min(1, dst.height / z / h * 1.1));   // into the button, at its height
  const ms = 820 * (typeof animSlow === 'function' ? animSlow() : 1);
  const a = f.animate([
    { translate: `${dx}px ${dy}px`, scale: .25, rotate: '-8deg', opacity: 0, filter: 'brightness(2)' },
    { translate: `${dx}px ${dy}px`, scale: .45, rotate: '-8deg', opacity: 1, filter: 'brightness(1.8)', offset: .12 },
    { translate: `${dx * .45}px ${dy * .45 - 40}px`, scale: cell ? 1.12 : (end + 1) / 2, rotate: '4deg', opacity: 1, filter: 'brightness(1.3)', offset: .55 },
    { translate: '0 0', scale: end, rotate: '0deg', opacity: cell ? 1 : .2, filter: 'brightness(1)' }],
    { duration: ms, delay: 260, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'both' });
  let done = false;
  const land = () => {
    if (done) return; done = true; f.remove(); reveal();
    const el = cell ? document.querySelector(`#grid [data-card-id="${cardId(card)}"]`) : rec;
    try { if (el) el.animate([{ scale: '1.12', filter: 'brightness(1.6)' }, { scale: '1', filter: 'none' }], { duration: 260, easing: 'ease-out' }); } catch (e) {}
  };
  a.onfinish = land; setTimeout(land, ms + 400);
}
// Insatiable (r750; named r823, id growth_mindset): limit rewards twice as common in every
// reward roll (Flow's chain, the pick of three, the Balance Sheet, the shop's shelf).
// The owner's other idea, a second random limit on every limit raise, is Knock-On.
// r789: ADHD (Hyperfocus's unlock Knack): the grace Focus holds at a whole multiplier
// (FOCUS_HOLD_TICKS decay ticks, js/focus.js) lasts ADHD_HOLD_MULT times as long.
const ADHD_HOLD_MULT = 3;
function focusHoldTicks() {
  return FOCUS_HOLD_TICKS * ((typeof hasKnack === 'function' && hasKnack('adhd')) ? ADHD_HOLD_MULT : 1);
}
function limitOfferMult() { return (typeof hasKnack === 'function' && hasKnack('growth_mindset')) ? 2 : 1; }
const PROTO_KNACK_KEY = 'lethe.protocolKnacks.v1';
function _protoKnackSet() { try { const a = JSON.parse(localStorage.getItem(PROTO_KNACK_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } }
function protoKnackUnlocked(id) { return _protoKnackSet().has(id); }
function protoKnackLocked(id) { return PROTO_KNACKS.some(k => k.id === id) && !protoKnackUnlocked(id); }
function protoKnackBanned(id) {
  const k = PROTO_KNACKS.find(x => x.id === id);
  if (!k) return false;
  return !protoKnackUnlocked(id) || (!k.ownRun && activeProtocol() === k.protocol);
}
// onGameWin: a won run of a protocol unlocks its Knack (tours and test drives never count).
function protocolOnWin() {
  if (typeof unlockPaused === 'function' && unlockPaused()) return;
  if (typeof ACTIVE_MODE !== 'undefined' && ACTIVE_MODE && PROTOCOL_BASES.includes(ACTIVE_MODE.id)) {
    const won = _protoWinSet(), id = activeProtocol(), wasOpen = PROTOCOLS.filter(p => protoUnlocked(p.id)).map(p => p.id);
    if (!won.has(id)) { won.add(id); try { localStorage.setItem(PROTO_WIN_KEY, JSON.stringify([...won])); } catch (e) {} }
    PROTOCOLS.forEach(p => { if (!wasOpen.includes(p.id) && protoUnlocked(p.id)) showMessage(`UNLOCKED: ${p.name} protocol`, 'var(--gold)', { svgIcon: 'unlock', icon: '\u{1F513}' }); });
  }
  const k = PROTO_KNACKS.find(x => x.protocol === activeProtocol());
  if (!k || protoKnackUnlocked(k.id)) return;
  const set = _protoKnackSet(); set.add(k.id);
  try { localStorage.setItem(PROTO_KNACK_KEY, JSON.stringify([...set])); } catch (e) {}
  const row = KNACK_POOL.find(x => x.id === k.id);
  showMessage(`UNLOCKED: ${row ? row.name : k.id} · Knack`, 'var(--gold)', { svgIcon: 'unlock', icon: '🔓' });
}
// Dev: unlock both.
function protoKnacksUnlockAll() { try { localStorage.setItem(PROTO_KNACK_KEY, JSON.stringify(PROTO_KNACKS.map(k => k.id))); } catch (e) {} }

// Ambidextrous: Sleights are cards (the Dexterous rules), twice as common in rewards.
function ambidextrousOn() { return typeof hasKnack === 'function' && hasKnack('ambidextrous'); }
