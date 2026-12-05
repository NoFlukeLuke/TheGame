// ══════════════════════════════════════════════════════════════════════════
// PERSONAL DEVELOPMENT EDITOR (r882, owner) - personal-dev-editor.html only.
// NOT loaded by index.html. The owner's workbench for js/data/personal-dev.js:
// drag nodes between cells, park them in the tray, edit name / cost / effect /
// source / message / colour, link what a node needs, rename the trees.
//
//   drag a node          to any cell (an occupied cell swaps) or to the tray
//   tap a node           selects it; its fields open in the panel
//   tap an empty cell    moves the selected node there
//   LINK                 then tap nodes: toggles them in the selected node's needs
//   AUTO LINK            rebuilds every need from the layout (pdeAutoLink), keeping cross links
//   COPY                 the whole file tail (PD_TREES .. PD_PARKED) as text
//   PASTE                reads that text back (another device, or an older copy)
//
// pdeExport(state) writes the block js/data/personal-dev.js ends with, byte for
// byte: tools/pd-export.js rewrites the file with it, so an untouched editor
// copies out exactly what ships. Work is kept in this browser
// (lethe.pdEditor.v1) until RESET.
// ══════════════════════════════════════════════════════════════════════════

const PDE_KEY = 'lethe.pdEditor.v1';
// The five warm screen colours (the event palette's warm end, js/event-grid-lab.js).
// [name, ink, bright, dim]. 'amber' is the default and is not written to the file.
const PD_EDIT_COLORS = [
  ['amber', '#ffb02e', '#ffd98a', '#9a6f2a'],
  ['gold',  '#ffe066', '#fff3b0', '#9a8a2e'],
  ['cream', '#fff1d8', '#ffffff', '#a39880'],
  ['coral', '#ff7656', '#ffb09c', '#9a4632'],
  ['rose',  '#ff8fb8', '#ffc4da', '#9a4f6c'],
];

// ── the file block ──────────────────────────────────────────────────────────
function pdeQ(s) {
  s = String(s == null ? '' : s);
  return s.includes("'") ? JSON.stringify(s) : "'" + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n') + "'";
}
function pdeNodeLine(n, parked) {
  const p = [`id: ${pdeQ(n.id)}`];
  if (parked) p.push(`tree: ${n.tree ? pdeQ(n.tree) : 'null'}`);
  else p.push(`col: ${pdeQ(n.col)}`, `row: ${n.row}`);
  p.push(`name: ${pdeQ(n.name)}`, `cost: ${+n.cost || 0}`, `needs: [${(n.needs || []).map(pdeQ).join(', ')}]`);
  p.push(`does: ${n.does === 'No effect decided yet.' || !n.does ? 'PD_NO_EFFECT' : pdeQ(n.does)}`);
  if (n.color && n.color !== 'amber') p.push(`color: ${pdeQ(n.color)}`);
  if (n.ref) p.push(`ref: ${pdeQ(n.ref)}`);
  if (n.msg) p.push(`msg: ${pdeQ(n.msg)}`);
  return `  { ${p.join(', ')} },`;
}
function pdeExport(S) {
  const tn = id => (S.trees.find(t => t.id === id) || {}).name || id;
  let o = 'const PD_TREES = [\n';
  S.trees.forEach(t => { o += `  { id: ${pdeQ(t.id)}, name: ${pdeQ(t.name)}, col: ${t.col}${t.shared ? `, shared: [${t.shared.map(pdeQ).join(', ')}]` : ''} },\n`; });
  o += '];\n\n';
  o += 'const PD_MSG_DEFAULT = name => `Noted on your file: ${name}. Lethe Corp thanks you for your continued development.`;\n';
  o += "const PD_NO_EFFECT = 'No effect decided yet.';\n\n";
  o += 'const PD_NODES = [\n';
  S.trees.forEach((t, i) => {
    const ns = S.nodes.filter(n => n.col === t.id).sort((a, b) => a.row - b.row);
    o += `${i ? '\n' : ''}  // ── ${t.shared ? 'shared: ' + t.shared.map(tn).join(' and ') : t.name} ──\n`;
    ns.forEach(n => { o += pdeNodeLine(n) + '\n'; });
  });
  o += '];\n\n';
  o += '// Parked: written for the owner to place (personal-dev-editor.html). The game never reads it.\n';
  o += 'const PD_PARKED = [\n';
  S.nodes.filter(n => !n.col).forEach(n => { o += pdeNodeLine(n, true) + '\n'; });
  o += '];\n';
  return o;
}
function pdeFromFile(trees, nodes, parked) {
  return {
    trees: trees.map(t => ({ ...t, shared: t.shared ? t.shared.slice() : undefined })),
    nodes: nodes.map(n => ({ ...n, needs: (n.needs || []).slice() }))
      .concat((parked || []).map(n => ({ ...n, col: null, row: 0, needs: (n.needs || []).slice() }))),
    rows: 0,
  };
}
function pdeImport(text) {
  const r = new Function(text + '\n;return { t: PD_TREES, n: PD_NODES, p: (typeof PD_PARKED !== "undefined") ? PD_PARKED : [] };')();
  return pdeFromFile(r.t, r.n, r.p);
}
// ── AUTO LINK (r883, owner's rule) ──────────────────────────────────────────
// What a node needs follows from where it sits: a tree node needs the node above
// it in its column, or a shared node beside its tree in the row above or its own
// row; a shared node needs the tree nodes either side of it in the row above (its
// own row on the top row). A tree's top node needs nothing. A need two or more rows
// away is a CROSS LINK someone drew by hand and is kept.
function pdeAutoLink(S) {
  const tc = id => (S.trees.find(t => t.id === id) || {}).col;
  const on = S.nodes.filter(n => n.col), by = id => S.nodes.find(n => n.id === id);
  const at = (c, r) => on.find(n => tc(n.col) === c && n.row === r);
  on.forEach(n => {
    const t = S.trees.find(x => x.id === n.col), c = t.col, far = (n.needs || []).filter(id => { const m = by(id); return m && m.col && n.row - m.row >= 2; });
    const near = [];
    if (t.shared) [c - 1, c + 1].forEach(k => { const m = at(k, n.row ? n.row - 1 : 0); if (m) near.push(m.id); });
    else if (n.row > 0) {
      const up = on.filter(m => m.col === n.col && m.row < n.row).sort((a, b) => b.row - a.row)[0];
      if (up) near.push(up.id);
      [c - 1, c + 1].forEach(k => { const tt = S.trees.find(x => x.col === k); if (!tt || !tt.shared) return; [n.row - 1, n.row].forEach(r => { const m = at(k, r); if (m) near.push(m.id); }); });
    }
    n.needs = [...new Set([...near, ...far.filter(id => !near.includes(id))])];
  });
  return S;
}
if (typeof module !== 'undefined') module.exports = { pdeExport, pdeFromFile, pdeImport, pdeAutoLink };

// ── the page ────────────────────────────────────────────────────────────────
if (typeof document !== 'undefined' && document.getElementById('pde')) (function () {
  const SHIPPED = () => pdeFromFile(PD_TREES, PD_NODES, typeof PD_PARKED !== 'undefined' ? PD_PARKED : []);
  const SHIP_IDS = new Set(SHIPPED().nodes.map(n => n.id));
  let S, sel = null, linking = false, hist = [], drag = null;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const node = id => S.nodes.find(n => n.id === id) || null;
  const at = (col, row) => S.nodes.find(n => n.col === col && n.row === row) || null;
  const rows = () => Math.max(10, S.rows || 0, ...S.nodes.filter(n => n.col).map(n => n.row + 1));

  function load() {
    try { const o = JSON.parse(localStorage.getItem(PDE_KEY) || 'null'); if (o && o.trees && o.nodes) return o; } catch (e) {}
    return SHIPPED();
  }
  function save() { try { localStorage.setItem(PDE_KEY, JSON.stringify(S)); } catch (e) {} }
  function snap() { const j = JSON.stringify(S); if (hist[hist.length - 1] !== j) { hist.push(j); if (hist.length > 80) hist.shift(); } }
  function undo() {
    const now = JSON.stringify(S);
    while (hist.length && hist[hist.length - 1] === now) hist.pop();
    if (!hist.length) return say('Nothing to undo.');
    S = JSON.parse(hist.pop()); if (!node(sel)) sel = null; commit();
  }
  function commit() { save(); render(); }
  function say(t) { const e = $('pde-say'); e.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { e.textContent = ''; }, 3500); }

  function slug(name, own) {
    let b = String(name).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'node', id = b, i = 2;
    while (S.nodes.some(n => n.id === id && n.id !== own)) id = b + '_' + i++;
    return id;
  }
  // A node not in the shipped file takes its id from its name; a shipped id is frozen.
  function rename(n, name) {
    n.name = name;
    if (SHIP_IDS.has(n.id)) return;
    const id = slug(name, n.id), old = n.id;
    if (id === old) return;
    S.nodes.forEach(m => { m.needs = m.needs.map(x => x === old ? id : x); });
    n.id = id; if (sel === old) sel = id;
  }
  // Reachable = a root, or any one need that is itself reachable and placed.
  function reach() {
    const ok = new Set(); let again = true;
    while (again) { again = false; S.nodes.forEach(n => { if (n.col && !ok.has(n.id) && (!n.needs.length || n.needs.some(x => ok.has(x)))) { ok.add(n.id); again = true; } }); }
    return ok;
  }
  function colourVars(c) { const r = PD_EDIT_COLORS.find(x => x[0] === c); return r && c !== 'amber' ? `--am:${r[1]};--am-hi:${r[2]};--am-dim:${r[3]};` : ''; }

  function nodeHTML(n, ok) {
    const cls = ['pde-node', sel === n.id ? 'sel' : '', n.col && (S.trees.find(t => t.id === n.col) || {}).shared ? 'shared' : '',
      n.name.length > 18 ? 'long' : '', n.col && !ok.has(n.id) ? 'cut' : '',
      linking && sel && sel !== n.id && node(sel).needs.includes(n.id) ? 'need' : '', SHIP_IDS.has(n.id) ? '' : 'new'].join(' ');
    return `<button class="${cls}" data-id="${esc(n.id)}" style="${colourVars(n.color)}"><span>${esc(n.name)}</span><i>${n.cost ? n.cost : 'FREE'}</i></button>`;
  }
  function render() {
    const R = rows(), ok = reach();
    let g = '<svg id="pde-lines"></svg>';
    S.trees.forEach(t => {
      g += `<div class="pde-th ${t.shared ? 'sh' : ''}" style="grid-column:${t.col}">${t.shared ? 'SHARED' : `<input data-tree="${t.id}" value="${esc(t.name)}" spellcheck="false">`}</div>`;
      for (let r = 0; r < R; r++) {
        const n = at(t.id, r);
        g += `<div class="pde-cell" data-col="${t.id}" data-row="${r}" style="grid-column:${t.col};grid-row:${r + 2}">${n ? nodeHTML(n, ok) : ''}</div>`;
      }
    });
    $('pde-grid').innerHTML = g;
    const parked = S.nodes.filter(n => !n.col);
    $('pde-tray').innerHTML = `<div class="pde-tray-h">PARKED ${parked.length} · drag onto the tree, or select one and tap an empty cell</div>` + parked.map(n => nodeHTML(n, ok)).join('');
    const placed = S.nodes.filter(n => n.col), cost = a => a.reduce((s, n) => s + (+n.cost || 0), 0);
    const cut = placed.filter(n => !ok.has(n.id)).length;
    $('pde-stats').innerHTML = `NODES <b>${placed.length}</b> · COST <b>${cost(placed)}</b> · ` +
      S.trees.map(t => { const a = placed.filter(n => n.col === t.id); return `${t.shared ? 'shared' : esc(t.name)} <b>${a.length}</b>/${cost(a)}`; }).join(' · ') +
      (cut ? ` · <em>${cut} CANNOT BE REACHED</em>` : '');
    $('pde-link').classList.toggle('on', linking);
    $('pde-grid').classList.toggle('linking', linking);
    panel(); lines(); requestAnimationFrame(lines);
  }
  function lines() {
    const g = $('pde-grid'), svg = $('pde-lines'); if (!svg) return;
    const G = g.getBoundingClientRect();
    const box = id => { const b = g.querySelector(`.pde-node[data-id="${CSS.escape(id)}"]`); if (!b) return null; const r = b.getBoundingClientRect();
      return { x: r.left + r.width / 2 - G.left, top: r.top - G.top, bot: r.bottom - G.top }; };
    let o = '';
    S.nodes.forEach(n => { if (n.col) n.needs.forEach(m => {
      const a = box(m), b = box(n.id), p = node(m); if (!a || !b) return;
      const bad = p.row >= n.row;
      o += `<line class="${bad ? 'bad' : ''} ${sel === n.id || sel === m ? 'hi' : ''}" x1="${a.x.toFixed(1)}" y1="${(bad ? a.top : a.bot).toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${(bad ? b.bot : b.top).toFixed(1)}"/>`;
    }); });
    svg.setAttribute('width', g.scrollWidth); svg.setAttribute('height', g.scrollHeight);
    svg.innerHTML = o;
  }
  function panel() {
    const n = node(sel), p = $('pde-panel');
    if (!n) { p.innerHTML = `<div class="pde-none">Select a node to edit it.<br><br>Drag a node to any cell. Dropping on a node swaps the two. Drag to the tray to park it.<br><br>Tree names at the top can be typed over.<br><br>Lines run from a node up to what it needs. Any ONE need opens it. A red line points the wrong way (the need is not above). A struck node cannot be reached from a first node.</div>`; return; }
    const tree = n.col ? S.trees.find(t => t.id === n.col) : null;
    p.innerHTML = `
      <div class="pde-p-h">${n.col ? esc(tree.shared ? 'shared' : tree.name) + ' · row ' + (n.row + 1) : 'PARKED'} <span>${esc(n.id)}${SHIP_IDS.has(n.id) ? '' : ' (new)'}</span></div>
      <label>NAME<input id="f-name" value="${esc(n.name)}" spellcheck="false"></label>
      <div class="pde-row"><label class="sm">COST<span class="pde-step"><button data-d="-1">-</button><input id="f-cost" type="number" min="0" value="${+n.cost || 0}"><button data-d="1">+</button></span></label>
        <label>COLOUR<span class="pde-sw">${PD_EDIT_COLORS.map(c => `<button data-c="${c[0]}" class="${(n.color || 'amber') === c[0] ? 'on' : ''}" style="background:${c[1]}" title="${c[0]}"></button>`).join('')}</span></label></div>
      <label>WHAT IT DOES<textarea id="f-does" rows="3">${esc(n.does)}</textarea></label>
      <label>NAMED AFTER<input id="f-ref" value="${esc(n.ref || '')}"></label>
      <label>MESSAGE (typed the first time it is confirmed)<textarea id="f-msg" rows="5" placeholder="Empty: the stand-in line is typed.">${esc(n.msg || '')}</textarea></label>
      <div class="pde-needs"><div>NEEDS ANY ONE OF</div>${n.needs.map(id => `<button class="pde-chip" data-need="${esc(id)}">${esc((node(id) || { name: id + ' ?' }).name)} ×</button>`).join('') || '<i>nothing: a first node</i>'}
        <div class="pde-hint">${linking ? 'LINKING: tap nodes on the tree to add or remove them. Press LINK again to stop.' : 'Press LINK, then tap the nodes it needs.'}</div></div>
      <div class="pde-row"><button id="f-park">${n.col ? 'PARK' : 'PARKED'}</button><button id="f-dup">DUPLICATE</button><button id="f-del" class="danger">DELETE</button></div>`;
    const bind = (id, fn) => { const e = $(id); e.onfocus = snap; e.oninput = () => { fn(e.value); save(); renderNoPanel(); }; };
    bind('f-name', v => rename(n, v)); bind('f-cost', v => { n.cost = Math.max(0, parseInt(v, 10) || 0); });
    bind('f-does', v => { n.does = v; }); bind('f-ref', v => { n.ref = v; }); bind('f-msg', v => { n.msg = v; });
    p.querySelectorAll('.pde-step button').forEach(b => b.onclick = () => { snap(); n.cost = Math.max(0, (+n.cost || 0) + +b.dataset.d); commit(); });
    p.querySelectorAll('.pde-sw button').forEach(b => b.onclick = () => { snap(); n.color = b.dataset.c; if (n.color === 'amber') delete n.color; commit(); });
    p.querySelectorAll('.pde-chip').forEach(b => b.onclick = () => { snap(); n.needs = n.needs.filter(x => x !== b.dataset.need); commit(); });
    $('f-park').onclick = () => { if (!n.col) return; snap(); n.col = null; n.row = 0; commit(); };
    $('f-dup').onclick = () => { snap(); const c = { ...n, needs: n.needs.slice(), col: null, row: 0, name: n.name + ' 2' }; c.id = slug(c.name); S.nodes.push(c); sel = c.id; commit(); };
    $('f-del').onclick = () => { snap(); S.nodes = S.nodes.filter(x => x !== n); S.nodes.forEach(m => { m.needs = m.needs.filter(x => x !== n.id); }); sel = null; linking = false; commit(); };
  }
  // Redraw the tree and tray without touching the panel (a field is being typed in).
  function renderNoPanel() { const real = $('pde-panel'), hold = document.createElement('div'); real.id = ''; hold.id = 'pde-panel'; hold.style.display = 'none'; document.body.appendChild(hold);
    try { render(); } finally { hold.remove(); real.id = 'pde-panel'; const h = real.querySelector('.pde-p-h span'), n = node(sel); if (h && n) h.textContent = n.id + (SHIP_IDS.has(n.id) ? '' : ' (new)'); } }

  function place(n, col, row) {
    const there = at(col, row); if (there === n) return;
    snap();
    if (there) { there.col = n.col; there.row = n.row; }   // swap (a parked mover parks the other)
    n.col = col; n.row = row; commit();
  }
  function tapNode(id) {
    if (linking && sel && id !== sel) {
      const n = node(sel); snap();
      n.needs = n.needs.includes(id) ? n.needs.filter(x => x !== id) : n.needs.concat(id);
      return commit();
    }
    sel = sel === id && !linking ? null : id; if (!sel) linking = false; render();
  }

  // Pointer drag: a node follows the pointer after 6px; a shorter press is a tap.
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.pde-node'); if (!b) return;
    drag = { id: b.dataset.id, x: e.clientX, y: e.clientY, el: b, ghost: null };
    try { b.setPointerCapture(e.pointerId); } catch (x) {}
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      const r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true);
      g.classList.add('ghost'); g.style.width = r.width + 'px'; document.body.appendChild(g);
      drag.ghost = g; drag.el.classList.add('lifted');
    }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    // Near the top or bottom of the tree's pane, the pane scrolls under the drag.
    const L = document.querySelector('.pde-left'), lr = L.getBoundingClientRect();
    if (e.clientY < lr.top + 36) L.scrollTop -= 14; else if (e.clientY > lr.bottom - 36) L.scrollTop += 14;
    document.querySelectorAll('.pde-over').forEach(x => x.classList.remove('pde-over'));
    const u = under(e); if (u) u.classList.add('pde-over');
  });
  function under(e) {
    if (drag.ghost) drag.ghost.style.display = 'none';
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (drag.ghost) drag.ghost.style.display = '';
    return el && (el.closest('.pde-cell') || el.closest('#pde-tray'));
  }
  document.addEventListener('pointerup', e => {
    if (!drag) return;
    const d = drag; drag = null;
    document.querySelectorAll('.pde-over').forEach(x => x.classList.remove('pde-over'));
    if (!d.ghost) return tapNode(d.id);
    d.ghost.style.display = 'none';
    const el = document.elementFromPoint(e.clientX, e.clientY), u = el && (el.closest('.pde-cell') || el.closest('#pde-tray'));
    d.ghost.remove(); d.el.classList.remove('lifted');
    const n = node(d.id); if (!n || !u) return;
    sel = n.id;
    if (u.id === 'pde-tray') { if (n.col) { snap(); n.col = null; n.row = 0; } return commit(); }
    place(n, u.dataset.col, +u.dataset.row); render();
  });
  document.addEventListener('pointercancel', () => { if (drag && drag.ghost) drag.ghost.remove(); drag = null; render(); });

  $('pde-grid').addEventListener('click', e => {
    const c = e.target.closest('.pde-cell');
    if (c && !e.target.closest('.pde-node') && sel && !linking) place(node(sel), c.dataset.col, +c.dataset.row);
  });
  $('pde-grid').addEventListener('focusin', e => { if (e.target.dataset.tree) snap(); });
  $('pde-grid').addEventListener('input', e => {
    const id = e.target.dataset.tree; if (!id) return;
    S.trees.find(t => t.id === id).name = e.target.value.toUpperCase(); save();
  });
  $('pde-grid').addEventListener('change', e => { if (e.target.dataset.tree) render(); });

  $('pde-undo').onclick = undo;
  $('pde-link').onclick = () => { if (!sel) return say('Select a node first.'); linking = !linking; render(); };
  $('pde-auto').onclick = () => { snap(); pdeAutoLink(S); linking = false; commit(); say('Linked by position. Cross links kept.'); };
  $('pde-add').onclick = () => { snap(); const n = { id: '', col: null, row: 0, name: 'New Node', cost: 1, needs: [], does: 'No effect decided yet.' }; n.id = slug(n.name); S.nodes.push(n); sel = n.id; commit(); const f = $('f-name'); if (f) { f.focus(); f.select(); } };
  $('pde-row').onclick = () => { snap(); S.rows = rows() + 1; commit(); };
  $('pde-rowcut').onclick = () => { const R = rows(); if (R <= 1 || S.nodes.some(n => n.col && n.row === R - 1)) return say('The last row is not empty.'); snap(); S.rows = R - 1; commit(); if (rows() === R) say('Ten rows is the least.'); };
  $('pde-reset').onclick = () => { if (!confirm('Throw away every edit in this browser and go back to what the game ships?')) return; snap(); S = SHIPPED(); sel = null; linking = false; commit(); };
  $('pde-copy').onclick = () => {
    const t = pdeExport(S), box = $('pde-out'); box.value = t; $('pde-outwrap').classList.add('show');
    const done = () => say('Copied. Paste it to Claude.');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => { box.select(); say('Select all and copy the box below.'); });
    else { box.select(); try { document.execCommand('copy'); done(); } catch (e) { say('Select all and copy the box below.'); } }
  };
  $('pde-paste').onclick = () => { $('pde-outwrap').classList.add('show'); $('pde-out').value = ''; $('pde-out').focus(); say('Paste a copied block into the box, then press LOAD.'); };
  $('pde-loadtxt').onclick = () => { try { const o = pdeImport($('pde-out').value); snap(); S = o; sel = null; linking = false; commit(); say('Loaded.'); } catch (e) { say('That text did not read: ' + e.message); } };
  $('pde-outclose').onclick = () => $('pde-outwrap').classList.remove('show');
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
    if (e.key === 'Escape') { linking = false; sel = null; render(); }
  });
  window.addEventListener('resize', lines);
  window.pdeState = () => S; window.pdeSet = o => { S = o; commit(); };

  S = load(); render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lines);
})();
