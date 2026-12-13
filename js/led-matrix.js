// ══════════════════════════════════════════════
// LED MATRIX (r759, owner) - Settings -> Display -> LED matrix
// ══════════════════════════════════════════════
// One switch: the cards (js/pixel-art.js pxArtFaceHTML) and the readouts (score,
// goal, PIPS / MULT / FOCUS, the clock, the level / quarter, credits) are drawn the
// way the keys' words are (js/key-dots.js): letters on the 5x7 grid, each lit square
// on its own with a gap and a dark edge, glowing in the readout's colour.
// A readout keeps its text in the DOM, laid out but hidden (`.led-host`, visibility),
// and a canvas (`.led-c`) laid over it draws it: read back with a Range, so the squares
// sit where the text did and every writer of these readouts keeps writing them as before.
// The canvas is the readout's SIBLING, never its child: a child would be counted in the
// readout's scrollWidth, and the HUD's fitters (chipValFit) shrank the text to nothing.
// The rolling SCORE (js/score-rise.js) is read from its roll while it owns the box.
// Store `lethe.ledMatrix.v1` holds 'on' only. r834: the scoring numbers are LED on a desktop whatever the switch says.
const LED_KEY = 'lethe.ledMatrix.v1';
let ledMatrixOn = (() => { try { return localStorage.getItem(LED_KEY) === 'on'; } catch (e) { return false; } })();
function ledOn() { return ledMatrixOn; }
// The readouts it draws. `ink` is the colour when the host's own is transparent
// (console mode hides the clock's text under its flip clock).
const LED_TARGETS = [
  { sel: '#score-total-num', score: 1 }, { sel: '#goal-display', score: 1 },
  { sel: '#pips-val', score: 1 }, { sel: '#mult-val', score: 1 }, { sel: '#focus-val', score: 1 },
  { sel: '#clock', ink: '#ffb02e' },
  { sel: '.rp-act' }, { sel: '.rp-lv' }, { sel: '.rp-lnum' }, { sel: '#level-display' },
  { sel: '.ci-main' },
];
const LED_CFG = { ink: .72, gap: 1, minP: 2, glow: .9, fit: .94 };   // ink: the glyph's rows over the text's line height
const _led = new Map();      // host -> state
let _ledRaf = 0;
// r893: a scoring number is fitted to the SCREEN it sits on, not to its own hidden text
// (the quota's box hugs its text, so 152,450 drew smaller than 1,000,000).
const LED_BOXES = '#score-center, #score-left, .score-subbox';
function ledIsHost(el) { return _led.has(el); }
// The one pitch (device px a square) for a readout: the glyph's 7 rows fill LED_CFG.ink of
// the text's height, never wider than its screen. Read by ledDraw and by the squares that
// fly onto a readout (js/pmf-merge.js, js/pixel-flow.js), so they land on the drawn ones.
// The HUD's fitter (chipValFit, js/hud.js) shrinks a long number's hidden text to fit; the
// squares are fitted to the screen themselves, so on a screen they start from the height the
// text had before it was shrunk (kept per readout, per zoom).
const _ledBaseH = new WeakMap();
let LED_ROWS = (typeof dotCfg !== 'undefined') ? dotCfg.face : 7;   // r897: the scoring numbers' face, Righteous on nine rows (setDotType, js/key-dots.js)
// r897 (owner: "every single number with a different font size"): numbers that sit side by
// side share ONE square size. SCORE and QUOTA are a group, PIPS / MULT / FOCUS another: the
// group's pitch is the biggest at which every number in it fits its own screen, from the
// tallest text height in the group, so the whole row steps down together and back.
const LED_GROUPS = [['score-total-num', 'goal-display'], ['pips-val', 'mult-val', 'focus-val']];
function ledGroupOf(el) { const g = el.id && LED_GROUPS.find(g => g.includes(el.id)); return g ? g.map(id => document.getElementById(id)).filter(m => m && _led.has(m) && m.offsetWidth) : null; }
function ledCols(text) { let cols = 0; const g = [...text].map(ch => ch === ' ' ? null : kdGlyph(LED_ROWS, ch)); g.forEach((x, i) => { cols += (x ? x.w : kdSpace(LED_ROWS)) + (i < g.length - 1 ? 1 : 0); }); return cols; }
// A readout's text height before the HUD's fitter shrank it (kept per readout, per zoom).
function ledBaseH(el, th, dpr) {
  if (!el.closest(LED_BOXES)) return th;
  const key = ledZoom(el).toFixed(4) + '|' + dpr, b = _ledBaseH.get(el);
  if (!el.style.fontSize) { _ledBaseH.set(el, { key, h: th }); return th; }
  return (b && b.key === key) ? Math.max(th, b.h) : th;
}
// The widest pitch at which `cols` squares fit this readout's screen.
function ledRoom(el, tr, dpr) {
  const box = el.closest(LED_BOXES), par = box || el.parentElement, hr = el.getBoundingClientRect();
  const fits = (par ? par.getBoundingClientRect().width : hr.width) * dpr * LED_CFG.fit;
  return { fits, room: box ? fits : Math.min(Math.max(hr.width, tr.width) * dpr, fits) };
}
let _ledMemo = null;   // per frame: a group's pitch, worked out once
function ledPitch(el, cols, tr, dpr) {
  const grp = ledGroupOf(el);
  const one = (m, c, r) => { const th = ledBaseH(m, r.height, dpr), R = ledRoom(m, r, dpr); return { th, c, R }; };
  const mine = one(el, cols, tr);
  let all = [mine];
  if (grp && grp.length > 1 && (typeof dotCfg === 'undefined' || dotCfg.group)) {
    const key = grp.map(m => m.id).join();
    const mates = (_ledMemo && _ledMemo.get(key)) || grp.map(m => ({ el: m, v: one(m, ledCols(ledText(_led.get(m)).toUpperCase()), ledTextRect(m)) }));
    if (_ledMemo) _ledMemo.set(key, mates);
    all = mates.map(x => x.el === el ? mine : x.v);
  }
  const th = Math.max(...all.map(x => x.th));
  let P = Math.floor(th * dpr * LED_CFG.ink / LED_ROWS);
  all.forEach(x => { if (x.c && x.c * P > x.R.room) P = Math.floor(x.R.room / x.c); });
  const tight = all.some(x => x.c * LED_CFG.minP > x.R.fits);
  return Math.max(tight ? 1 : LED_CFG.minP, P);
}
// The cabinet's zoom. Not a small box's rect over its offsetWidth: offsetWidth is a whole
// number, so that ratio is up to 1% off, the canvas was drawn a pixel wide or narrow and
// its squares came out uneven.
function ledZoom(el) {
  if (el.currentCSSZoom > 0) return el.currentCSSZoom;
  const s = document.getElementById('stage');
  return s && s.offsetWidth ? s.getBoundingClientRect().width / s.offsetWidth : 1;
}

// r834 (owner): on a desktop (landscape) the scoring numbers (score, goal, PIPS / MULT / FOCUS)
// are always drawn this way; the switch adds the cards, the clock, the level and the credits.
function ledLandscape() { const s = document.getElementById('stage'); return !!(s && s.classList.contains('landscape')); }
function ledWants(t) { return ledMatrixOn || (!!t.score && ledLandscape()); }
function ledDrop(el) { const st = _led.get(el); if (!st) return; st.mo && st.mo.disconnect(); st.c.remove(); el.classList.remove('led-host'); _led.delete(el); }

function setLedMatrix(on) {
  ledMatrixOn = !!on;
  try { ledMatrixOn ? localStorage.setItem(LED_KEY, 'on') : localStorage.removeItem(LED_KEY); } catch (e) {}
  ledApply();
}
function ledApply() {
  document.documentElement.classList.toggle('led-on', ledMatrixOn);
  ledScan();
  if (typeof pxArtApply === 'function') pxArtApply();   // the card background class, and a re-render so the cards take or lose their faces
}

// Find the hosts (screens come and go: the corner block, the phone's top bar).
function ledScan() {
  LED_TARGETS.forEach(t => document.querySelectorAll(t.sel).forEach(el => {
    if (!ledWants(t)) { ledDrop(el); return; }
    if (_led.has(el)) { ledMount(_led.get(el)); return; }
    const c = document.createElement('canvas'); c.className = 'led-c'; c.setAttribute('aria-hidden', 'true');
    el.classList.add('led-host');
    const st = { el, c, x: c.getContext('2d'), t, sig: '' };
    st.mo = new MutationObserver(ledQueue);
    st.mo.observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] });
    _led.set(el, st); ledMount(st);
  }));
  _led.forEach((st, el) => { if (!el.isConnected) { st.mo.disconnect(); st.c.remove(); _led.delete(el); } });
  ledQueue();
}
// The canvas sits beside its readout, in a positioned parent.
function ledMount(st) {
  const p = st.el.parentElement; if (!p) return false;
  if (st.c.parentElement !== p || st.c.previousElementSibling !== st.el) { st.el.after(st.c); st.sig = ''; }
  if (getComputedStyle(p).position === 'static') p.classList.add('led-parent');
  return true;
}
function ledQueue() { if (!_ledRaf) _ledRaf = requestAnimationFrame(ledFrame); }
function ledFrame() {
  _ledRaf = 0;
  _ledMemo = new Map();
  try { _led.forEach(st => ledDraw(st)); } finally { _ledMemo = null; }
  // the rolling score moves by transform, which no observer sees: follow it while it rolls
  if (typeof rise !== 'undefined' && rise.owns) ledQueue();
}

// The host's words: the roll's figure while it owns the score, else the text.
function ledText(st) {
  const el = st.el;
  if (el.id === 'score-total-num' && typeof rise !== 'undefined' && rise.owns) return Math.floor(rise.cur).toLocaleString();
  return (el.textContent || '').replace(/\s+/g, ' ').trim();
}
// Where the text sits (viewport px): the Range over its text, clipped to the host's
// line when the text is taller than the box (the odometer's wheels).
function ledTextRect(el) {
  const r = document.createRange(); r.selectNodeContents(el);
  const rs = [...r.getClientRects()].filter(x => x.width > 0 && x.height > 0);
  const hr = el.getBoundingClientRect();
  if (!rs.length) return hr;
  let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity;
  rs.forEach(x => { L = Math.min(L, x.left); T = Math.min(T, x.top); R = Math.max(R, x.right); B = Math.max(B, x.bottom); });
  if (el.classList.contains('odo')) { T = hr.top; B = hr.bottom; }
  return { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T };
}
function ledInk(st) {
  const col = getComputedStyle(st.el).color;
  const m = col.match(/rgba?\(([^)]+)\)/);
  const a = m ? (m[1].split(',')[3] != null ? parseFloat(m[1].split(',')[3]) : 1) : 1;
  return a < .05 ? (st.t.ink || '#e8e4d8') : col;
}

function ledDraw(st) {
  const el = st.el, c = st.c, x = st.x;
  if (!el.isConnected || typeof kdGlyph !== 'function') return;
  if (!ledMount(st)) return;
  const p = el.parentElement, pr = p.getBoundingClientRect();
  const hr = el.getBoundingClientRect();
  // a readout that is not on show: an empty canvas (never the 300 x 150 a new canvas starts at, which lay unseen over its screen)
  if (!hr.width || !el.offsetWidth) { st.sig = ''; if (c.width || c.height) c.width = c.height = 0; return; }
  const text = ledText(st).toUpperCase();
  const tr = ledTextRect(el);
  const z = ledZoom(el), dpr = window.devicePixelRatio || 1;
  const ink = ledInk(st);
  const glyphs = [...text].map(ch => ch === ' ' ? null : kdGlyph(LED_ROWS, ch));
  const sp = kdSpace(LED_ROWS);
  let cols = 0; glyphs.forEach((g, i) => { cols += (g ? g.w : sp) + (i < glyphs.length - 1 ? 1 : 0); });
  const P = ledPitch(el, cols, tr, dpr);
  const sig = [text, P, Math.round(pr.width), Math.round(hr.left - pr.left), Math.round(hr.top - pr.top), Math.round(hr.width), Math.round(hr.height),
    Math.round(tr.left), Math.round(tr.width), Math.round(tr.height), ink, dpr,
    Math.round(pr.left * dpr * 10) % 10, Math.round(pr.top * dpr * 10) % 10].join('|');   // r905: where the parent sits between device px (a screen that shifted a fraction re-places its canvas)
  if (sig === st.sig) return;
  st.sig = sig;
  const pad = Math.ceil(P * 2);   // room for the glow
  const W = cols * P + pad * 2, H = LED_ROWS * P + pad * 2;
  // centred on where the text was drawn, placed in the parent's padding box
  const wide = tr.width > pr.width;   // text wider than its screen: centre on the screen
  const css = v => (v / dpr / z) + 'px';
  c.width = Math.max(1, Math.round(W)); c.height = Math.max(1, Math.round(H));
  c.style.width = css(W); c.style.height = css(H);
  // whole device px ON THE DISPLAY (the parent itself sits at a fraction), so the squares stay sharp
  const place = (ox, oy) => {
    const cx = (wide ? pr.width / 2 : tr.left + tr.width / 2 - ox) * dpr, cy = (tr.top + tr.height / 2 - oy) * dpr;
    const left = Math.round(ox * dpr + cx - W / 2) - ox * dpr, top = Math.round(oy * dpr + cy - H / 2) - oy * dpr;
    c.style.left = css(left); c.style.top = css(top);
    return { x: ox + left / dpr, y: oy + top / dpr };
  };
  // r905: where the padding box starts is MEASURED, once per place the parent sits: a border is
  // drawn in whole device px, so the parent's edge plus its border width was up to a pixel
  // off and the canvas sat between pixels (soft, uneven squares).
  const okey = [pr.left, pr.top, pr.width, z, dpr].join();
  const o = (st.org && st.org.key === okey) ? st.org : { key: okey, x: 0, y: 0, fresh: true };
  const ox0 = pr.left + p.clientLeft * z, oy0 = pr.top + p.clientTop * z;
  const want = place(ox0 + o.x, oy0 + o.y);
  if (o.fresh) {
    const cr = c.getBoundingClientRect(), ex = cr.left - want.x, ey = cr.top - want.y;
    o.fresh = false; o.x += ex; o.y += ey; st.org = o;
    if (Math.abs(ex * dpr) > .04 || Math.abs(ey * dpr) > .04) place(ox0 + o.x, oy0 + o.y);
  }
  c.style.setProperty('--led-ink', ink);
  x.clearRect(0, 0, c.width, c.height);
  const gap = P >= 3 ? LED_CFG.gap : P >= 2 ? 0.5 : 0, D = P - gap;
  let gx = pad;
  glyphs.forEach(g => {
    if (g) g.rows.forEach((row, ry) => row.forEach((on, rx) => {
      if (!on) return;
      const px = gx + rx * P, py = pad + ry * P;
      x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(px - .5, py - .5, D + 1, D + 1);
      x.fillStyle = ink; x.fillRect(px, py, D, D);
      x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(px, py, D, D);
    }));
    gx += ((g ? g.w : sp) + 1) * P;
  });
}

window.addEventListener('resize', () => { _led.forEach(st => st.sig = ''); ledQueue(); });
setInterval(ledScan, 700);
if (document.body) ledApply(); else document.addEventListener('DOMContentLoaded', ledApply);
