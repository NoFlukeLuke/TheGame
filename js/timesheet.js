// ══ THE TIMESHEET AND A CLEAN QUARTER (r887, owner: Schedule chunk 6) ═════════
// Every booking on the Schedule opens a row: what was booked, how far over its
// quota a level finished, what the booking paid (credits, a limit, a reward's name)
// and whether it was CLEAN. A row closes at the next booking, so a level's payout and
// its pick are on its own row. Clocking in on the review prints the quarter's rows
// on the notice printer as a table, with PROCEED TO BOSS REVIEW under it.
//
// CLEAN (owner): a level cleared in TS_CLEAN_SECS or less of LIVE clock (the run
// stats row's seconds: a pause, a held clock or a rewind do not count against you);
// an event with no bad result, and not one that gave nothing because of a failure.
// Chosen, known costs never break it (a curse card you agreed to, a Trick you traded),
// and neither does skipping or leaving. Shops, reward boards, limit breaks and R&R
// have no clean column (NA). Every row with a column clean = a CLEAN QUARTER, which
// pays TS_BONUS_PICKS picks of three with no commons once the review is won.
//
// Event outcome sites call tsEv(kind):
//   'gain' - the visit got something (a heads, a winning pull, a matched pair)
//   'fail' - a try that got nothing (a tails, a losing pull, a stone); a later gain clears it
//   'bad'  - a result that costs you (a penalty pair, a curse bin, a wrong call)
//   'res', ok - a result that can still change (Static Bonus, Lucky Dice): the last one counts

const TS_CLEAN_SECS = 90;
const TS_BONUS_PICKS = 2;
const TS_OUT_MAX = 3;      // outcome pieces shown before "+N more"

// Run state (SAVE_VARS): the quarter's rows, the open row's index and its snapshot.
let mapSheet = null;
function tsReset() { mapSheet = { rows: [], open: -1, snap: null, bonus: false, printed: false }; }
function tsState() { if (!mapSheet || !Array.isArray(mapSheet.rows)) tsReset(); return mapSheet; }

// What you hold: credits, entities with their tiers, limits (run-stats' own reader).
function tsSnap() {
  let own = { e: {}, lim: {} };
  try { if (typeof rsOwned === 'function') own = rsOwned(); } catch (e) {}
  const luck = (typeof luckTotal === 'function') ? luckTotal() : 0;
  return { c: Math.round(Number(coins) || 0), luck, e: own.e, lim: own.lim };
}
function tsEntName(k, id) {
  if (k === 'trick') return (typeof trickNameOf === 'function') ? trickNameOf(id) : id;
  if (k === 'knack') return (typeof knackName === 'function') ? knackName(id) : id;
  const s = (typeof SLEIGHT_POOL !== 'undefined') && SLEIGHT_POOL.find(x => x.id === id);
  return s ? s.name : id;
}
function tsLimitName(id) {
  const d = (typeof LIMITS_DEF !== 'undefined') && LIMITS_DEF.find(x => x.id === id);
  return d ? d.label : id;
}
// The outcome in words: credits first, then what came in, what went up, what went out.
function tsOutcome(a, b) {
  const out = [];
  const dc = b.c - a.c;
  if (dc) out.push((dc > 0 ? '+' : '-') + creditsTxt(Math.abs(dc)));
  const dl = (b.luck || 0) - (a.luck || 0);
  if (dl) out.push(`Luck ${dl > 0 ? '+' : ''}${dl}`);
  for (const key in b.lim) if (a.lim[key] !== undefined && b.lim[key] !== a.lim[key]) {
    const d = b.lim[key] - a.lim[key];
    out.push(`${tsLimitName(key)} ${d > 0 ? '+' : ''}${Math.round(d * 100) / 100}`);
  }
  for (const key in b.e) {
    const o = b.e[key], p = a.e[key];
    if (!p || o.n > p.n) out.push(tsEntName(o.k, o.id));
    else if (o.v > p.v) out.push(`${tsEntName(o.k, o.id)} v${o.v + 1}`);
  }
  for (const key in a.e) if (!b.e[key] || b.e[key].n < a.e[key].n) out.push('-' + tsEntName(a.e[key].k, a.e[key].id));
  if (!out.length) return 'NA';
  return out.length > TS_OUT_MAX ? out.slice(0, TS_OUT_MAX).join(', ') + ` +${out.length - TS_OUT_MAX} more` : out.join(', ');
}

function tsRowKind(t) { return (t.kind === 'level' || t.kind === 'challenge') ? 'level' : t.kind; }
function tsWord(t) {
  if (t.kind === 'event') return t.eventName || 'Event';
  const f = (typeof mapTileFace === 'function') ? mapTileFace(t) : null;
  const meta = (typeof MAP_KIND_META !== 'undefined') && MAP_KIND_META[mapTileMetaKey(t)];
  return (meta && meta.name) || (f && (f.full || f.name)) || t.kind;
}

// ── The row's life ──
function tsClose() {
  const S = tsState();
  if (S.open < 0 || !S.snap) { S.open = -1; S.snap = null; return; }
  const r = S.rows[S.open];
  if (r && r.out == null) r.out = tsOutcome(S.snap, tsSnap());
  if (r && r.kind === 'event') r.clean = tsEventClean(r.ev);
  S.open = -1; S.snap = null;
}
function tsOpen(t) {
  const S = tsState();
  tsClose();
  S.rows.push({ tid: t.id, word: tsWord(t), kind: tsRowKind(t), over: null, secs: null, out: null,
                clean: (t.kind === 'level' || t.kind === 'challenge' || t.kind === 'event') ? false : null,
                ev: t.kind === 'event' ? { bad: 0, fail: 0, gain: 0, res: null } : null });
  S.open = S.rows.length - 1;
  S.snap = tsSnap();
}
// Leaving a slot early: its own row, the perk as the outcome.
function tsSkip(said) {
  const S = tsState();
  tsClose();
  S.rows.push({ tid: null, word: 'R&R', kind: 'skip', over: null, secs: null,
                out: String(said || 'NA').replace(/<[^>]*>/g, ''), clean: null, ev: null });
}

// A cleared level (mapAfterLevel, before its reward): how far over, how long.
function tsLevelDone(t) {
  const S = tsState();
  const r = S.rows[S.open];
  if (!r || r.kind !== 'level' || (t && r.tid !== t.id)) return;
  const rows = (typeof runStats !== 'undefined' && runStats && runStats.rows) || [];
  let row = null;
  for (let i = rows.length - 1; i >= 0; i--) if (!rows[i].boss && rows[i].lv === level) { row = rows[i]; break; }
  const goal = (row && row.goal) || roundGoal, sc = (row && row.score) || score;
  r.over = goal > 0 ? Math.max(0, Math.floor((sc - goal) / goal * 100)) : null;
  r.secs = row ? (row.clearSecs != null ? row.clearSecs : Math.round(row.secs * 10) / 10) : null;
  r.clean = r.secs != null && r.secs <= TS_CLEAN_SECS;
}

// ── Events ──
function tsEv(kind, ok) {
  const S = mapSheet;
  if (!S || S.open < 0 || !(typeof mapActive === 'function' && mapActive())) return;
  const r = S.rows[S.open];
  if (!r || r.kind !== 'event' || !r.ev) return;
  if (kind === 'res') r.ev.res = !!ok;
  else if (r.ev[kind] != null) r.ev[kind]++;
}
function tsEventClean(ev) {
  if (!ev) return true;
  if (ev.bad) return false;
  if (ev.res === false) return false;
  if (ev.fail && !ev.gain && ev.res !== true) return false;
  return true;
}

// ── What the Schedule shows ──
function tsRowFor(t) { const S = mapSheet; return S && S.rows ? S.rows.find(r => r.tid === t.id) : null; }
function tsOverTxt(r) { return r.over == null ? 'NA' : `+${r.over}%`; }
function tsCleanTxt(r) { return r.clean == null ? 'NA' : r.clean ? '✓' : '✗'; }
// A done line keeps its result in place: "+38% ✓" on a level, "✓" / "✗" on an event.
function tsTileTag(t) {
  const r = t && t.visited ? tsRowFor(t) : null;
  if (!r) return '';
  if (r.kind === 'level' && r.over != null) return `<span class="mt-stake mt-ts ${r.clean ? 'ts-ok' : 'ts-no'}">${tsOverTxt(r)} ${tsCleanTxt(r)}</span>`;
  if (r.kind === 'event' && r.out != null) return `<span class="mt-stake mt-ts ${r.clean ? 'ts-ok' : 'ts-no'}">${tsCleanTxt(r)}</span>`;
  return '';
}
function tsQuarterClean() {
  const rows = tsState().rows.filter(r => r.clean != null);
  return rows.length > 0 && rows.every(r => r.clean);
}

// ── The printout ──
let _tsSheet = null;
function tsSheetUp() { return !!_tsSheet; }
function tsEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
// Called when the review is booked. `go` runs on PROCEED TO BOSS REVIEW (or PLAY).
function tsPrint(go) {
  const S = tsState();
  tsClose();
  const clean = tsQuarterClean();
  S.bonus = clean; S.printed = true;
  if (typeof ptLayer !== 'function') { go(); return; }
  const layer = ptLayer();
  if (typeof _ptSlip !== 'undefined' && _ptSlip) ptPull(_ptSlip);
  const q = (typeof actNumber === 'number') ? actNumber : 1;
  const dept = (typeof mapDept === 'function' && mapDept()) ? ' · ' + mapDept().name.toUpperCase() : '';
  const el = document.createElement('div');
  el.className = 'pt-slip pt-sheet pt-empty' + (layer.offsetWidth < 520 ? ' ts-narrow' : '');
  const cell = (cls, v) => `<span class="ts-c ${cls}">${tsEsc(v)}</span>`;
  const rowHTML = r => `<div class="ts-row${r.clean === false ? ' ts-bad' : ''}">${cell('ts-b', r.word)}${cell('ts-o', tsOverTxt(r))}${cell('ts-p', r.out == null ? 'NA' : r.out)}${cell('ts-k', tsCleanTxt(r))}</div>`;
  el.innerHTML = `<div class="pt-paper"><div class="ts-head">TIMESHEET · Q${q}${tsEsc(dept)}</div>`
    + `<div class="ts-table"><div class="ts-row ts-th">${cell('ts-b', 'BOOKING')}${cell('ts-o', '% OVER QUOTA')}${cell('ts-p', 'OUTCOME')}${cell('ts-k', 'CLEAN')}</div>`
    + S.rows.map(rowHTML).join('') + `</div>`
    + `<div class="ts-foot ${clean ? 'ts-clean' : 'ts-dirty'}">${clean ? 'CLEAN QUARTER' : 'NOT A CLEAN QUARTER'}</div>`
    + (clean ? `<div class="ts-note">Collect your bonus after your boss meeting.</div>` : '')
    + `<button class="ts-go">PROCEED TO BOSS MEETING</button></div>`;
  layer.appendChild(el);
  el.firstChild.style.maxHeight = Math.max(160, layer.offsetHeight - 16) + 'px';
  el.addEventListener('pointerdown', e => e.stopPropagation());
  _tsSheet = { el, go };
  el.querySelector('.ts-go').addEventListener('click', e => { e.stopPropagation(); tsProceed(); });
  // Printed a line at a time, like any slip: the head, then each row, then the foot.
  const parts = [...el.querySelectorAll('.ts-head, .ts-row, .ts-foot, .ts-note, .ts-go')];
  parts.forEach(p => p.classList.add('ts-wait'));
  el.classList.remove('pt-empty');
  const quick = (typeof reducedMotion === 'function' && reducedMotion()) || document.body.classList.contains('reduced-motion');
  let i = 0;
  const next = () => {
    if (!_tsSheet || _tsSheet.el !== el) return;
    const p = parts[i++];
    if (!p) return;
    p.classList.remove('ts-wait');
    if (!quick) { try { sfxPrintLine?.(140); } catch (e) {} setTimeout(() => { try { sfxPrintFeed?.(); } catch (e) {} next(); }, 150); }
    else next();
  };
  next();
}
function tsProceed() {
  const s = _tsSheet;
  if (!s) return;
  _tsSheet = null;
  try { sfxPrintFeed?.(); } catch (e) {}
  s.el.style.setProperty('--pt-pull', ((typeof PT_CFG !== 'undefined' && PT_CFG.pullMs) || 280) + 'ms');
  s.el.classList.add('pt-pulled');
  setTimeout(() => s.el.remove(), 400);
  s.go();
}

// ── The bonus: after the review is won, before the quarter turns ──
function tsBonusRun(next) {
  const S = mapSheet;
  if (!S || !S.bonus || typeof guidedOpenPickThree !== 'function') { next(); return; }
  S.bonus = false;
  let left = TS_BONUS_PICKS;
  showMessage(`Clean quarter bonus: ${TS_BONUS_PICKS} picks, no commons`, 'var(--gold)');
  const one = () => {
    if (left-- <= 0) { guidedPickNoCommon = false; next(); return; }
    guidedPickNoCommon = true;
    guidedOpenPickThree(() => { guidedPickNoCommon = false; one(); });
  };
  one();
}

tsReset();
