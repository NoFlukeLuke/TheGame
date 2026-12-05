// ══════════════════════════════════════════════════════════════════════════
// PERSONAL DEVELOPMENT (r875, owner) - css/personal-dev.css, js/data/personal-dev.js
// ══════════════════════════════════════════════════════════════════════════
// The main menu's PERSONAL DEVELOPMENT key: where the meta progression is being
// built. Three skill trees (Positive Mental Attitude, Vitality, Human Relations) as columns, with a
// column of SHARED nodes between each pair. Thin amber lines join a node to
// what it needs; a node opens when ANY ONE of its `needs` is selected, so a
// shared node is a way into the tree beside it without that tree's first nodes.
//
// THIS IS A DRAFT (owner has not set nodes, costs or the currency): a selection
// costs nothing and changes nothing in a run. Each node shows the cost and the
// effect the r715 sheet proposes, and the foot totals the proposed cost. When
// the tree goes live, the effects are read through one function per effect and
// the cost is charged in pdConfirm; nothing else here needs to change.
//
//   tap a node        selects it (pending) if it is open; tap again to let it go
//   CONFIRM           commits the pending nodes. The FIRST time a node is ever
//                     confirmed its message is typed (PD_NODES[].msg); never
//                     again after a respec.
//   the book          beside any node whose message has been read: reads it again
//   RESPEC            two presses: clears every selection. Read messages stay read.
//
// Store `lethe.personalDev.v1` { own: [ids], seen: [ids] }. Pending picks are
// not stored: leaving the screen drops them.

const PD_KEY = 'lethe.personalDev.v1';
let pdOwn = new Set(), pdSeen = new Set(), pdPend = new Set();
let pdFocus = null, pdRespecArmed = 0, pdMsg = null;

function pdLoad() {
  try {
    const o = JSON.parse(localStorage.getItem(PD_KEY) || '{}');
    const live = new Set(PD_NODES.map(n => n.id));
    pdOwn = new Set((o.own || []).filter(id => live.has(id)));
    pdSeen = new Set((o.seen || []).filter(id => live.has(id)));
  } catch (e) { pdOwn = new Set(); pdSeen = new Set(); }
}
function pdSave() {
  try {
    if (!pdOwn.size && !pdSeen.size) localStorage.removeItem(PD_KEY);
    else localStorage.setItem(PD_KEY, JSON.stringify({ own: [...pdOwn], seen: [...pdSeen] }));
  } catch (e) {}
}
function pdNode(id) { return PD_NODES.find(n => n.id === id) || null; }
function pdHas(id) { return pdOwn.has(id) || pdPend.has(id); }
// Open = a root, or any one of what it needs is selected.
function pdNodeOpen(n) { return !n.needs.length || n.needs.some(pdHas); }
function pdState(n) { return pdOwn.has(n.id) ? 'own' : pdPend.has(n.id) ? 'pend' : pdNodeOpen(n) ? 'open' : 'locked'; }
// Is this node selected (confirmed) right now? The one read for a future effect.
function pdOwned(id) { return pdOwn.has(id); }
function pdCostOf(set) { return [...set].reduce((a, id) => a + ((pdNode(id) || {}).cost || 0), 0); }
function pdTreeName(n) {
  const t = PD_TREES.find(x => x.id === n.col) || {};
  return t.shared ? t.shared.map(id => PD_TREES.find(x => x.id === id).name).join(' + ') : t.name;
}
// A pending node whose way in was let go is let go too.
function pdPrune() {
  let again = true;
  while (again) {
    again = false;
    for (const id of [...pdPend]) { const n = pdNode(id); if (!n || !pdNodeOpen(n)) { pdPend.delete(id); again = true; } }
  }
}
function pdTap(id) {
  const n = pdNode(id); if (!n) return;
  pdFocus = id; pdRespecArmed = 0;
  const st = pdState(n);
  if (st === 'pend') { pdPend.delete(id); pdPrune(); if (typeof sfxKeyClick === 'function') { try { sfxKeyClick('up'); } catch (e) {} } }
  else if (st === 'open') pdPend.add(id);
  else if (st === 'locked' && typeof refuse === 'function') { try { refuse(); } catch (e) {} }
  pdRender();
}

// ── the screen ──────────────────────────────────────────────────────────────
const PD_BOOK = '<svg viewBox="0 0 9 8" width="18" height="16" shape-rendering="crispEdges" fill="currentColor"><path d="M0 0h4v1H1v5h3v1H0zM5 0h4v7H5V6h3V1H5zM4 1h1v6H4zM2 2h1v1H2zM6 2h1v1H6zM2 4h1v1H2zM6 4h1v1H6z"/></svg>';
function pdOverlay() {
  let el = document.getElementById('pd-overlay');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'pd-overlay';
  document.body.appendChild(el);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !el.classList.contains('show')) return;
    if (pdMsg) pdMsgNext(); else closePersonalDev();
  });
  window.addEventListener('resize', () => { if (el.classList.contains('show')) pdDrawLines(); });
  return el;
}
function openPersonalDev() {
  pdLoad();
  pdPend = new Set(); pdFocus = null; pdRespecArmed = 0; pdMsg = null;
  const el = pdOverlay();
  el.classList.add('show');
  pdRender();
}
function closePersonalDev() {
  pdPend = new Set(); pdMsg = null;
  document.getElementById('pd-overlay')?.classList.remove('show');
}

function pdRender() {
  const el = pdOverlay();
  const heads = PD_TREES.map(t => `<div class="pd-th ${t.shared ? 'pd-th-s' : ''}" style="grid-column:${t.col}">${t.shared ? 'SHARED' : t.name}</div>`).join('');
  const cells = PD_NODES.map(n => {
    const t = PD_TREES.find(x => x.id === n.col), st = pdState(n);
    return `<div class="pd-cell" style="grid-column:${t.col};grid-row:${n.row + 2}">
        <button class="pd-node st-${st} ${t.shared ? 'pd-shared' : ''} ${n.name.length > 18 ? 'pd-long' : ''} ${n.color ? 'pd-c-' + n.color : ''} ${pdFocus === n.id ? 'pd-focus' : ''}" data-id="${n.id}"><span>${n.name}</span><i>${n.cost ? n.cost : 'FREE'}</i></button>
        ${pdSeen.has(n.id) ? `<button class="pd-book" data-id="${n.id}" title="Read its message again">${PD_BOOK}</button>` : ''}
      </div>`;
  }).join('');
  const pendCost = pdCostOf(pdPend), ownCost = pdCostOf(pdOwn);
  const held = (typeof tokensLeft === 'function') ? tokensLeft() : 0;
  const all = PD_NODES.reduce((a, n) => a + n.cost, 0);
  el.innerHTML = `<div class="rs-screen pd-screen">
      <div class="pd-head"><div class="rs-head">&gt; PERSONAL DEVELOPMENT<span class="rs-cur"></span></div>
        <div class="pd-draft">PREVIEW. Selections cost nothing and change nothing in a run yet.</div></div>
      <div class="pd-body"><div class="pd-tree" id="pd-tree"><svg class="pd-lines" id="pd-lines"></svg>${heads}${cells}</div></div>
      <div class="pd-info" id="pd-info">${pdInfoHTML()}</div>
      ${pdValueHTML()}
      <div class="rs-keys pd-keys">
        <button class="rs-key pd-back">BACK</button>
        <button class="rs-key pd-respec ${pdOwn.size || pdPend.size ? '' : 'rs-off'} ${pdRespecArmed ? 'pd-armed' : ''}">${pdRespecArmed ? 'CLEAR IT ALL?' : 'RESPEC'}</button>
        <div class="rs-sum">PROPOSED COST ${ownCost}${pendCost ? ' + ' + pendCost : ''} OF ${all} TOKENS · YOU HOLD ${held}</div>
        <button class="rs-key rs-go pd-confirm ${pdPend.size ? '' : 'rs-off'}">CONFIRM${pdPend.size ? ' ' + pdPend.size : ''}</button>
      </div>
      <div class="pd-msg" id="pd-msg" style="display:none"></div>
    </div>`;
  el.querySelector('.pd-back').onclick = closePersonalDev;
  el.querySelector('.pd-confirm').onclick = pdConfirm;
  el.querySelector('.pd-respec').onclick = pdRespec;
  el.querySelectorAll('.pd-node').forEach(b => b.onclick = () => pdTap(b.dataset.id));
  el.querySelectorAll('.pd-book').forEach(b => b.onclick = e => { e.stopPropagation(); pdReadMsg([b.dataset.id]); });
  pdDrawLines();
  // The fonts and the layout can settle a frame later; draw the lines again then.
  requestAnimationFrame(pdDrawLines);
}
// INDIVIDUAL VALUE (r881, owner): the company's figure for you. One square a node,
// lit once confirmed, half lit while pending; the percent is the confirmed share.
// Beside it, the win tokens earned so far out of all there are to earn (today's
// rule, js/unlocks.js: TOKENS_PER_MODE a mode).
function pdTokenCounts() {
  try {
    const t = tokenStore();
    return { earned: Object.values(t.earned).reduce((a, b) => a + b, 0), total: Object.keys(TOKEN_MODES).length * TOKENS_PER_MODE };
  } catch (e) { return { earned: 0, total: 0 }; }
}
function pdValueHTML() {
  const N = PD_NODES.length, pct = Math.round(100 * pdOwn.size / N), tk = pdTokenCounts();
  const cells = PD_NODES.slice().sort((a, b) => (pdOwn.has(b.id) - pdOwn.has(a.id)) || (pdPend.has(b.id) - pdPend.has(a.id)))
    .map(n => `<i class="${pdOwn.has(n.id) ? 'on' : pdPend.has(n.id) ? 'pend' : ''}"></i>`).join('');
  return `<div class="pd-value"><span class="pd-v-l">INDIVIDUAL VALUE <b>${pct}%</b></span><div class="pd-v-bar">${cells}</div>
      <span class="pd-v-r">NODES <b>${pdOwn.size}</b> / ${N} · TOKENS EARNED <b>${tk.earned}</b> / ${tk.total}</span></div>`;
}
function pdInfoHTML() {
  const n = pdFocus && pdNode(pdFocus);
  if (!n) return `<div class="pd-i-none">Select a node to read it. A node opens when any one node above it, joined by a line, is selected.</div>`;
  const st = pdState(n);
  const word = { own: 'SELECTED', pend: 'PENDING. Press CONFIRM.', open: 'AVAILABLE', locked: 'LOCKED' }[st];
  const needs = n.needs.map(id => (pdNode(id) || {}).name).filter(Boolean);
  const does = (typeof lexProse === 'function') ? lexProse(n.does) : n.does;
  return `<div class="pd-i-top"><b>${n.name}</b><span>${pdTreeName(n)}</span><span>${n.cost ? `PROPOSED COST ${n.cost} TOKEN${n.cost === 1 ? '' : 'S'}` : 'FREE'}</span><em class="pd-i-${st}">${word}</em></div>
    <div class="pd-i-does">${does}</div>
    <div class="pd-i-req">${needs.length ? `REQUIRES ${needs.join(' or ')}` : 'REQUIRES nothing'}${n.ref ? ` · AFTER ${n.ref}` : ''}</div>`;
}

// Thin amber lines from each node up to what it needs. Drawn in the tree's own
// layout px: a rect is zoomed and offsetWidth is not, so divide by their ratio.
function pdDrawLines() {
  const tree = document.getElementById('pd-tree'), svg = document.getElementById('pd-lines');
  if (!tree || !svg || !tree.offsetWidth) return;
  const R = tree.getBoundingClientRect(), k = R.width / tree.offsetWidth || 1;
  const box = id => { const b = tree.querySelector(`.pd-node[data-id="${id}"]`); if (!b) return null; const r = b.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - R.left) / k, top: (r.top - R.top) / k, bot: (r.bottom - R.top) / k }; };
  let out = '';
  PD_NODES.forEach(n => n.needs.forEach(m => {
    const a = box(m), b = box(n.id); if (!a || !b) return;
    const cls = (pdOwn.has(m) && pdOwn.has(n.id)) ? 'on' : (pdHas(m) && pdHas(n.id)) ? 'pend' : '';
    out += `<line class="${cls}" x1="${a.x.toFixed(1)}" y1="${a.bot.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.top.toFixed(1)}"/>`;
  }));
  svg.setAttribute('viewBox', `0 0 ${tree.offsetWidth} ${tree.offsetHeight}`);
  svg.setAttribute('width', tree.offsetWidth); svg.setAttribute('height', tree.offsetHeight);
  svg.innerHTML = out;
}

// ── confirm, respec, messages ───────────────────────────────────────────────
function pdConfirm() {
  if (!pdPend.size) { if (typeof refuse === 'function') { try { refuse(); } catch (e) {} } return; }
  // Top row first, so the messages read in the order the tree is climbed.
  const fresh = [...pdPend].map(pdNode).sort((a, b) => a.row - b.row).map(n => n.id);
  fresh.forEach(id => pdOwn.add(id));
  pdPend = new Set(); pdRespecArmed = 0;
  const unread = fresh.filter(id => !pdSeen.has(id));   // the first confirmation only, never after a respec
  pdSave();
  pdFocus = fresh[fresh.length - 1] || pdFocus;
  if (typeof sfxRewardTaken === 'function') { try { sfxRewardTaken(); } catch (e) {} }
  pdRender();
  if (unread.length) pdReadMsg(unread);
}
function pdRespecBlocked() { try { return typeof hasSavedRun === 'function' && hasSavedRun(); } catch (e) { return false; } }
function pdRespec() {
  if (!pdOwn.size && !pdPend.size) { if (typeof refuse === 'function') { try { refuse(); } catch (e) {} } return; }
  // r883 (owner): a respec is free, but not while a run is saved.
  if (pdRespecBlocked()) {
    if (typeof refuse === 'function') { try { refuse(); } catch (e) {} }
    const el = document.getElementById('pd-info'); if (el) el.textContent = 'A run is saved. Finish or abandon it to respec.';
    return;
  }
  if (!pdRespecArmed) {
    pdRespecArmed = Date.now();
    const at = pdRespecArmed;
    setTimeout(() => { if (pdRespecArmed === at) { pdRespecArmed = 0; if (document.getElementById('pd-overlay')?.classList.contains('show') && !pdMsg) pdRender(); } }, 4000);
    pdRender();
    return;
  }
  pdOwn = new Set(); pdPend = new Set(); pdRespecArmed = 0;
  pdSave();
  pdRender();
}
// Type each node's message in turn. Marked read as it is shown.
function pdReadMsg(ids) {
  pdMsg = { ids: ids.slice(), at: 0, typer: null };
  pdMsgShow();
}
function pdMsgShow() {
  const box = document.getElementById('pd-msg'); if (!box || !pdMsg) return;
  const n = pdNode(pdMsg.ids[pdMsg.at]); if (!n) { pdMsgEnd(); return; }
  const first = !pdSeen.has(n.id);
  if (first) { pdSeen.add(n.id); pdSave(); }
  const last = pdMsg.at >= pdMsg.ids.length - 1;
  box.style.display = '';
  box.innerHTML = `<div class="pd-msg-box"><div class="pd-msg-h">&gt; ${n.name.toUpperCase()}${pdMsg.ids.length > 1 ? ` <i>${pdMsg.at + 1} / ${pdMsg.ids.length}</i>` : ''}</div>
      <div class="pd-msg-t" id="pd-msg-t"></div>
      <div class="pd-msg-k"><button class="rs-key rs-go" id="pd-msg-next">${last ? 'CLOSE' : 'NEXT'}</button></div></div>`;
  pdMsg.typer = mnType(box.querySelector('#pd-msg-t'), n.msg || PD_MSG_DEFAULT(n.name));
  box.querySelector('#pd-msg-next').onclick = e => { e.stopPropagation(); pdMsgNext(); };
  box.querySelector('.pd-msg-box').onclick = () => { if (pdMsg && pdMsg.typer) pdMsg.typer.finish(); };
}
function pdMsgNext() {
  if (!pdMsg) return;
  if (pdMsg.typer) pdMsg.typer.finish();
  pdMsg.at++;
  if (pdMsg.at >= pdMsg.ids.length) pdMsgEnd(); else pdMsgShow();
}
function pdMsgEnd() {
  pdMsg = null;
  pdRender();   // the books of the messages just read appear
}
