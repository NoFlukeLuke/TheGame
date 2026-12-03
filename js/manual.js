// ══════════════════════════════════════════════════════════════════════════
// THE EMPLOYEE MANUAL (r875, owner) - css/manual.css
// ══════════════════════════════════════════════════════════════════════════
// The main menu's EMPLOYEE MANUAL key (it replaced BUILDS). One amber console
// screen on the monitor glass, the run screen's material (css/run-select.css),
// offering three places:
//
//   HANDBOOK          js/info-hub.js: orientation, modes, protocols, terminology.
//   STRATEGIZE        js/builds.js: what you have encountered, what the rest
//                     needs, and the Builds tool.
//   COMPANY CALENDAR  the event files (js/event-files.js), drawn here.
//
// Each opens over the manual and its back key returns here (`manualShow`).
// A new place in the manual is one row in MANUAL_ITEMS.
//
// `mnType(el, text)` is the small typer the manual's screens and Personal
// Development (js/personal-dev.js) share: the game's text speed, one cursor.

const MANUAL_ITEMS = [
  { id: 'handbook', name: 'HANDBOOK',
    say: () => 'Review orientation tips and tricks and learn more about your new Obliviscore Terminal.',
    stat: () => { const n = (typeof INFO_TOPICS !== 'undefined') ? INFO_TOPICS.filter(t => !t.dev).length : 0; return n ? `${n} ENTRIES` : ''; },
    open: () => { manualHide(); openInfoHub(null, { fromManual: true }); } },
  { id: 'strategize', name: 'STRATEGIZE',
    say: () => { const L = t => entityLabel(t, true);
      return `Review the ${L('knack')}, ${L('trick')} and ${L('sleight')} you have encountered so far. Review the requirements for authorization of additional ones. Use the Builds tool to plan your future endeavors.`; },
    stat: () => { const c = manualFileCounts(); return `ENCOUNTERED ${c.open} / ${c.all} · UNAUTHORIZED ${c.locked}`; },
    open: () => { manualHide(); openBuilds({ fromManual: true }); } },
  { id: 'calendar', name: 'COMPANY CALENDAR',
    say: () => 'Review the events you have encountered and what each one does.',
    stat: () => { if (typeof eventFileIds !== 'function') return ''; const ids = eventFileIds(); return `ENCOUNTERED ${ids.filter(eventSeen).length} / ${ids.length}`; },
    open: () => calendarOpen() },
];

// Counts over the same list Strategize shows (js/builds.js bvBuildCatalogue).
function manualFileCounts() {
  const out = { all: 0, open: 0, missing: 0, locked: 0 };
  try {
    if (typeof syncDiscoveredFromOwned === 'function') syncDiscoveredFromOwned();
    bvBuildCatalogue();
    bvAll.forEach(x => { out.all++; if (x.state === 'open') out.open++; else if (x.state === 'missing') out.missing++; else out.locked++; });
  } catch (e) {}
  return out;
}

// ── the hub ─────────────────────────────────────────────────────────────────
// It lives beside #main-menu-overlay, so it is drawn on the same glass.
function manualOverlay() {
  let el = document.getElementById('manual-overlay');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'manual-overlay';
  el.className = 'menu-sub-overlay';
  const menu = document.getElementById('main-menu-overlay');
  if (menu && menu.parentElement) menu.parentElement.insertBefore(el, menu.nextSibling); else document.body.appendChild(el);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && el.classList.contains('show') && !document.getElementById('cal-overlay')) closeManual();
  });
  return el;
}
function manualRender() {
  const el = manualOverlay();
  el.innerHTML = `<div class="mn-inner"><div class="rs-screen mn-screen">
      <div class="rs-head">&gt; EMPLOYEE MANUAL<span class="rs-cur"></span></div>
      <div class="rs-body mn-body">${MANUAL_ITEMS.map(it => {
        let stat = ''; try { stat = it.stat() || ''; } catch (e) {}
        return `<button class="mn-item" data-id="${it.id}"><b>${it.name}</b><span>${it.say()}</span>${stat ? `<i>${stat}</i>` : ''}</button>`;
      }).join('')}</div>
      <div class="rs-keys"><button class="rs-key mn-back">BACK</button><div class="rs-sum">LETHE CORP · FOR INTERNAL USE</div></div>
    </div></div>`;
  el.querySelector('.mn-back').onclick = closeManual;
  el.querySelectorAll('.mn-item').forEach(b => b.onclick = () => { const it = MANUAL_ITEMS.find(x => x.id === b.dataset.id); if (it) it.open(); });
}
function manualShow() { manualRender(); manualOverlay().classList.add('show'); }
function manualHide() { document.getElementById('manual-overlay')?.classList.remove('show'); }
function openManual() {
  // A portrait phone leaves the office photo for its own layout, as the run screen does (r380).
  if (window.innerHeight > window.innerWidth && typeof officeCutToScreen === 'function') { try { officeCutToScreen(); } catch (e) {} }
  document.getElementById('main-menu-overlay')?.classList.remove('show');
  manualShow();
}
function closeManual() {
  manualHide();
  document.getElementById('main-menu-overlay')?.classList.add('show');
}

// ── the typer ───────────────────────────────────────────────────────────────
// Types `text` into `el` at the game's text speed. Returns { done, finish }.
function mnType(el, text) {
  const cps = (typeof textTypeCps === 'function') ? textTypeCps() : 160;
  const cur = '<i class="rs-cur"></i>';
  let k = 0, t = 0, end = null;
  const done = new Promise(res => { end = res; });
  const finish = () => { clearTimeout(t); k = text.length; el.innerHTML = mnEsc(text) + cur; end(); };
  const step = () => {
    if (!el.isConnected) { end(); return; }
    if (k >= text.length || cps <= 0) return finish();
    k++;
    el.innerHTML = mnEsc(text.slice(0, k)) + cur;
    t = setTimeout(step, text[k - 1] === ' ' ? 0 : 1000 / cps);
  };
  step();
  return { done, finish };
}
function mnEsc(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }

// ── the Company Calendar ────────────────────────────────────────────────────
// The event files (r795 / r797): one visit opens an event's file (its name and
// what it does); EVENT_KNOW_NEED visits reveal it on the Schedule. Encountered
// events first, most visited first. A body-level screen, so it also opens over
// Strategize (its CALENDAR key).
function calendarOpen() {
  if (typeof eventFileIds !== 'function') return;
  calendarClose();
  const ids = eventFileIds().slice().sort((a, b) => (eventSeen(b) - eventSeen(a)) || eventVisitCount(b) - eventVisitCount(a) || EVENT_META[a].name.localeCompare(EVENT_META[b].name));
  const seen = ids.filter(eventSeen), unseen = ids.filter(id => !eventSeen(id));
  const known = eventsKnownCount(), earned = rewardsMemberEarned();
  const pips = id => `<div class="cal-pips">${Array.from({ length: EVENT_KNOW_NEED }, (_, i) => `<i class="${i < eventVisitCount(id) ? 'on' : ''}"></i>`).join('')}</div>`;
  const kw = s => (typeof highlightKeywords === 'function') ? highlightKeywords(s) : mnEsc(s);
  const rec = id => {
    const n = eventVisitCount(id), left = EVENT_KNOW_NEED - n;
    return `<div class="cal-ev ${left > 0 ? '' : 'shown'}"><b>${EVENT_META[id].name}</b><p>${kw(eventDoes(id))}</p>
      <div class="cal-foot">${left > 0 ? pips(id) : ''}<span>${left > 0 ? `Visit ${left} more time${left === 1 ? '' : 's'} to reveal it on the Schedule.` : 'Revealed on the Schedule.'}</span><em>VISITS ${n}</em></div></div>`;
  };
  const el = document.createElement('div');
  el.id = 'cal-overlay';
  el.innerHTML = `<div class="rs-screen cal-panel">
      <div class="cal-head"><div class="rs-head">&gt; COMPANY CALENDAR<span class="rs-cur"></span></div><button class="rs-key cal-back">BACK</button></div>
      <div class="cal-sum"><span>ENCOUNTERED <b>${seen.length}</b> / ${ids.length}</span><span>REVEALED ON THE SCHEDULE <b>${known}</b></span>
        <span class="${earned ? 'cal-earned' : ''}">${earned ? `${knackName('rewards_member')} authorized` : `${Math.min(known, REWARDS_MEMBER_NEED)} / ${REWARDS_MEMBER_NEED} revealed authorizes a ${entityLabel('knack', false)}`}</span></div>
      <div class="cal-body">
        <div class="cal-note">Visiting an event opens its file. ${EVENT_KNOW_NEED} visits reveal it on the Schedule.</div>
        ${seen.length ? `<div class="cal-group">&gt; ENCOUNTERED</div><div class="cal-list">${seen.map(rec).join('')}</div>` : `<div class="cal-none">No event encountered yet.</div>`}
        ${unseen.length ? `<div class="cal-group">&gt; NOT YET ENCOUNTERED <i>${unseen.length}</i></div><div class="cal-list cal-unseen">${unseen.map(() => `<div class="cal-ev cal-q"><b>????</b></div>`).join('')}</div>` : ''}
      </div></div>`;
  document.body.appendChild(el);
  el.querySelector('.cal-back').onclick = calendarClose;
  el.addEventListener('mousedown', e => { if (e.target === el) calendarClose(); });
  document.addEventListener('keydown', calendarKey, true);
}
// Escape closes the calendar and nothing under it (the manual, Strategize): capture phase, and it stops there.
function calendarKey(e) { if (e.key === 'Escape' && document.getElementById('cal-overlay')) { e.stopImmediatePropagation(); calendarClose(); } }
function calendarClose() { document.getElementById('cal-overlay')?.remove(); document.removeEventListener('keydown', calendarKey, true); }
