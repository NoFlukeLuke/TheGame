// ═════════════════════════════════════════════════════════════════════════════
// HAND GHOSTS (r897, owner) - the hand preview shows how many cards you may play.
//
// One faint outline per card of the Hand Limit, where played cards land in the preview.
// The first n light up as n cards are selected. Desktop: the outlines sit under the cards
// while a hand scores, so a 3-card hand at a limit of 5 leaves two outlines to its right.
// Phone: a played hand is centred and squeezed to fit, so the outlines show at rest only.
// An optional faint fraction ("2/5") can be printed too.
//
// look: 'outline' (default) | 'both' | 'frac' | 'off'   (lethe.handGhost.v1, stored only
// off the default; index.html?ghost=<look> sets it for one page load). Dev -> Aesthetics
// has no row yet: this is here for the owner to choose from.
// ═════════════════════════════════════════════════════════════════════════════
const HG_KEY = 'lethe.handGhost.v1';
const HG_LOOKS = ['outline', 'both', 'frac', 'off'];
let hgLook = (() => {
  try { const q = new URLSearchParams(location.search).get('ghost'); if (HG_LOOKS.includes(q)) return q; } catch (e) {}
  try { const v = localStorage.getItem(HG_KEY); if (HG_LOOKS.includes(v)) return v; } catch (e) {}
  return 'outline';
})();
function setHandGhost(v) {
  if (!HG_LOOKS.includes(v)) return;
  hgLook = v;
  try { v === 'outline' ? localStorage.removeItem(HG_KEY) : localStorage.setItem(HG_KEY, v); } catch (e) {}
  handGhostSync();
}
// Where the dance puts its cards, in the host's design px (measured from a live dance and
// kept; these are the console look's figures until one has run).
const HG_GEOM = { land: { x: 8.7, y: 17, w: 50, h: 66, step: 54.05 }, port: { y: 5.5, w: 52, h: 68, step: 56, mid: .345 } };
function hgNote() {   // called by the dance once its row is laid out
  const land = !!document.getElementById('stage')?.classList.contains('landscape');
  if (!land) return;
  const host = document.getElementById('selected-cards'), o = host && host.querySelectorAll('.dnc-outer');
  if (!o || !o.length || !host.offsetWidth) return;
  const s = host.getBoundingClientRect(), z = s.width / host.offsetWidth, a = o[0].getBoundingClientRect();
  const g = HG_GEOM.land;
  g.x = (a.left - s.left) / z; g.y = (a.top - s.top) / z; g.w = a.width / z; g.h = a.height / z;
  if (o[1]) g.step = (o[1].getBoundingClientRect().left - a.left) / z;
}
function handGhostSync() {
  const stage = document.getElementById('stage'); if (!stage) return;
  const land = stage.classList.contains('landscape');
  const host = document.getElementById(land ? 'selected-cards' : 'hand-preview-area');
  let el = document.getElementById('hp-ghosts');
  const t = typeof selTally === 'function' ? selTally() : null;
  const dancing = !!document.querySelector('#selected-cards.dnc-active');
  const held = typeof dealerHand !== 'undefined' && dealerHand;
  const show = hgLook !== 'off' && host && host.offsetWidth > 20 && host.offsetHeight > 20 && t && t.live && !t.onReward && !t.onShop
    && !(typeof runIsOver === 'function' && runIsOver()) && !held && !document.getElementById('preview-queue')
    && !(typeof squaresActive === 'function' && squaresActive()) && !(dancing && !land);
  if (!show) { if (el) el.remove(); return; }
  if (!el || el.parentElement !== host) { if (el) el.remove(); el = document.createElement('div'); el.id = 'hp-ghosts'; host.insertBefore(el, host.firstChild); }
  const N = Math.max(1, t.cap), n = dancing ? 0 : Math.min(t.n, N), W = host.clientWidth;
  let x0, y, w, h, step;
  if (land) { const g = HG_GEOM.land; ({ y, w, h } = g); x0 = g.x; step = N > 1 ? Math.min(g.step, (W - 2 * g.x - w) / (N - 1)) : 0; }
  else {
    const g = HG_GEOM.port; h = Math.min(g.h, host.clientHeight - 8); w = h * g.w / g.h; y = Math.max(2, (host.clientHeight - h) / 2 - 3);
    const room = W * g.mid * 2 - 12; step = N > 1 ? Math.min(g.step * w / g.w, (room - w) / (N - 1)) : 0;
    x0 = W * g.mid - ((N - 1) * step + w) / 2;
  }
  const sig = [hgLook, land, N, n, W, host.clientHeight, x0.toFixed(1), step.toFixed(1), dancing].join('|');
  if (el._sig === sig) return;
  el._sig = sig;
  let html = '';
  if (hgLook !== 'frac') for (let i = 0; i < N; i++)
    html += `<i class="hg-o${i < n ? ' on' : ''}" style="left:${(x0 + i * step).toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px"></i>`;
  if (hgLook !== 'outline' && !dancing) html += `<b class="hg-f${n >= N ? ' full' : ''}">${n || '·'}/${N}</b>`;
  el.innerHTML = html;
}
setInterval(() => { try { handGhostSync(); } catch (e) {} }, 400);
