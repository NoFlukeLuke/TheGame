// ── STOCK OPTIONS (r866, owner; event id `gamble`, frozen) ──────────────────
//
// Three cards. Two hold an entity (a Trick, a Sleight or a Knack, drawn the way
// the pick of three draws them), one holds nothing. The event opens on two
// blocks and says nothing else: PICK BLIND, or PAY FOR AN ADVANTAGE (the price,
// or all you have).
//
//   blind - three cards face down, tap one, ONLY that one turns over.
//   paid  - the three are shown face up. SHUFFLE turns them over and trades
//           their places, slowly then faster, for MONTE.totalMs. The command
//           line above them blinks, then types MAKE YOUR CHOICE. Tap one.
//
// THE SHUFFLE IS HONEST. A card element keeps its prize for the whole event and
// really ends where it is drawn, so following a card works. Which cards trade
// places is presentation, so it rolls on fxRandom; what the cards hold and the
// order they are laid out in are outcome and roll on Math.random.
//
// A face-down card has NO face in the DOM (monteFace): a tile left under a
// turned card would still answer the entity tooltip.
//
// Replaces r590's Gamble (three doors with a guaranteed legendary Trick, or a
// Trick staked on a coin flip).

const MONTE = {
  firstMs: 640,     // the first trade of places
  lastMs: 150,      // the last ones
  totalMs: 5400,    // the whole shuffle, on the clock (owner: no more than 6 seconds)
  flipMs: 420,      // a card turning over (css/event-monte.css carries the same figure)
  lift: 0.16,       // how far a card swings out of the row as it passes, x its height
};
function montePrice() { return Math.max(0, Math.min(priceOf(BAL.gamble.price), coins)); }

// Two entities at the ordinary odds. What you hold is left out (Old Tricks
// included: a copy-or-upgrade screen has no place under a turned card).
function monteOffers() {
  const pools = guidedPickPools();
  pools.event = [];
  if (typeof trickTrayFull === 'function' && trickTrayFull()) pools.trick = [];
  const held = (t, d) => typeof ownedHeld === 'function' && ownedHeld(t, d.id);
  ['trick', 'sleight', 'knack'].forEach(t => { pools[t] = (pools[t] || []).filter(d => !held(t, d)); });
  const out = [];
  for (let i = 0; i < 2; i++) {
    const type = guidedPickType(pools);
    if (!type) break;
    const tierOf = type === 'trick' ? (e => e.tier || 'common') : (e => e.rarity || 'common');
    const d = pickEntityByRarity(pools[type], tierOf);
    if (!d) break;
    pools[type] = pools[type].filter(x => x.id !== d.id);
    const o = guidedPickOffer(type, d);
    if (o) { o.id = d.id; o.def = d; o.type = type; out.push(o); }
  }
  return out;
}
// A Trick's name is hidden until it is taken (js/discovery.js), so it is read late.
function monteName(o) { return (o.type === 'trick' && typeof shownEntityName === 'function') ? shownEntityName(o.def, 'trick') : o.label; }
function monteConfirm(label, on, shown) {
  const b = document.getElementById('event-confirm');
  if (!b) return;
  b.style.display = shown === false ? 'none' : '';
  b.textContent = label; b.disabled = !on;
}

function renderGamble() {
  const s = eventState, body = evBodyEl();
  const M = s.mo = { phase: 'choose', pick: null, offers: monteOffers(), cards: [] };
  if (!M.offers.length) {
    body.innerHTML = evEmptyHTML('Nothing left to offer.');
    M.phase = 'done'; evSkipShown(false); monteConfirm('DONE', true);
    return;
  }
  M.scene = document.createElement('div'); M.scene.className = 'evt-scene mo-choose'; body.appendChild(M.scene);
  const price = montePrice(), full = priceOf(BAL.gamble.price);
  const opt = (k, title, cost) => {
    const el = document.createElement('div'); el.className = 'event-choice mo-opt';
    el.innerHTML = `<div class="mo-opt-t">${title}</div>` + (cost ? `<div class="mo-opt-c">${cost}</div>` : '');
    el.addEventListener('click', () => {
      if (M.phase !== 'choose') return;
      M.scene.querySelectorAll('.mo-opt').forEach(e => e.classList.remove('selected'));
      el.classList.add('selected'); M.pick = k;
      monteConfirm(k === 'pay' ? `PAY · ${creditsTxt(montePrice())}` : 'PICK BLIND', true);
    });
    M.scene.appendChild(el);
  };
  opt('blind', 'PICK BLIND');
  opt('pay', 'PAY FOR AN ADVANTAGE', price < full ? `${creditsTxt(price)} · ALL YOU HAVE` : creditsTxt(price));
  monteConfirm('CHOOSE', false);
}

function confirmGamble() {
  const s = eventState, M = s.mo;
  if (!M || M.phase === 'done') { closeEvent(); return; }
  if (M.phase === 'study') { monteShuffle(); return; }
  if (M.phase !== 'choose' || !M.pick) return;
  if (M.pick === 'pay') { coins -= montePrice(); updateCoinsUI?.(); }
  M.mode = M.pick; M.phase = 'swap';
  evSkipShown(false); monteConfirm('', false, false);
  evSceneSwap(M.scene, sc => monteBuild(sc)).then(sc => { if (eventState !== s) return; M.scene = sc; monteStart(); });
}

// The table: the command line, the three cards, and the lines under them that
// say what an entity is.
function monteBuild(sc) {
  const M = eventState.mo;
  sc.classList.add('mo-table');
  M.cmd = document.createElement('div'); M.cmd.className = 'mo-cmd';
  M.cmd.innerHTML = '<span class="mo-pr">&gt;</span> <span class="mo-cmd-t"><i class="bs-cur"></i></span>';
  M.cmdT = M.cmd.querySelector('.mo-cmd-t');
  M.row = document.createElement('div'); M.row.className = 'mo-row';
  M.info = document.createElement('div'); M.info.className = 'mo-info';
  const prizes = M.offers.map(o => ({ o }));
  while (prizes.length < 3) prizes.push({ o: null });
  evShuffle(prizes).forEach((pz, i) => {
    const el = document.createElement('div'); el.className = 'mo-card';
    el.innerHTML = '<div class="mo-in"><div class="mo-f mo-back"></div><div class="mo-f mo-front"></div></div>';
    const c = { el, pz, home: i, front: el.querySelector('.mo-front') };
    el.addEventListener('click', () => montePick(c));
    M.cards.push(c); M.row.appendChild(el);
  });
  sc.appendChild(M.cmd); sc.appendChild(M.row); sc.appendChild(M.info);
}
// Draw a card's face, or take it away again.
function monteFace(c, on) {
  const o = c.pz.o;
  c.front.className = 'mo-f mo-front' + (on ? (o ? ' rar-' + (o.rarity || 'common') : ' mo-empty') : '');
  if (!on) { c.front.innerHTML = ''; return; }
  c.front.innerHTML = o
    ? `<div class="mo-tile">${entityTileHTML({ entity: o.entity, emoji: o.emoji, label: o.label, id: o.id }, o.rarity || 'common', { tip: false })}</div><div class="mo-name">${monteName(o)}</div>`
    : '<div class="mo-none"></div><div class="mo-name">NOTHING</div>';
}
// The lines under the cards. `won` is the card that was turned: its entity is
// lit and the rest dim (a blind pick lists only what it turned).
function monteLegend(won) {
  const M = eventState.mo;
  M.info.innerHTML = '';
  const list = (M.mode === 'pay') ? M.offers : (won && won.pz.o ? [won.pz.o] : []);
  list.forEach(o => {
    const d = document.createElement('div');
    d.className = 'mo-leg rar-' + (o.rarity || 'common') + (won ? (won.pz.o === o ? ' won' : ' lost') : '');
    d.innerHTML = `<div class="mo-leg-h"><b>${monteName(o)}</b><i>${tierLabel(o.type, o.rarity)} ${entityLabel(o.type)}</i></div>`
      + `<div class="mo-leg-d">${colorizeKeywords(o.desc || '')}</div>`;
    M.info.appendChild(d);
  });
}
// The command line. '' leaves the bare prompt and its blinking cursor.
function monteSay(text) {
  const M = eventState.mo;
  if (M.ctl && M.ctl.finishTyping) M.ctl.finishTyping();
  M.ctl = null;
  if (!text || typeof bsType !== 'function') { M.cmdT.innerHTML = (text || '') + '<i class="bs-cur"></i>'; return; }
  M.cmdT.textContent = text;
  M.ctl = { typeSound: true };
  bsType(M.cmdT, M.ctl);
}
function monteStart() {
  const M = eventState.mo;
  if (M.mode === 'pay') {
    M.cards.forEach(c => { monteFace(c, true); c.el.classList.add('up'); });
    monteLegend(null);
    M.phase = 'study'; monteConfirm('SHUFFLE', true);
    return;
  }
  monteReady();
}
function monteReady() {
  const M = eventState.mo;
  M.phase = 'pick'; M.row.classList.add('mo-live');
  monteSay('MAKE YOUR CHOICE');
}

const monteWait = ms => new Promise(r => setTimeout(r, ms));
// The shuffle stops while the pause menu or Records is over it.
async function monteHeld() {
  const up = () => (typeof isPaused !== 'undefined' && isPaused) || !!document.getElementById('records-overlay')?.classList.contains('show');
  while (up()) await monteWait(120);
}
// Two cards trade slots `a` and `b`. One swings toward you and one away, so
// their paths never cross. `--mx` (the resting place) is written first and the
// animation plays over it, so nothing is left on the element afterwards.
function monteSwap(A, B, a, b, step, dur) {
  const lift = A.el.offsetHeight * MONTE.lift, near = fxRandom() < 0.5;
  const run = (c, from, to, isNear) => {
    const x0 = (from - c.home) * step, x1 = (to - c.home) * step, n = 6, frames = [];
    for (let k = 0; k <= n; k++) {
      const u = k / n, arc = Math.sin(Math.PI * u);
      frames.push({ translate: `${(x0 + (x1 - x0) * u).toFixed(1)}px ${((isNear ? 1 : -1) * lift * arc).toFixed(1)}px`,
                    scale: (1 + (isNear ? 0.06 : -0.06) * arc).toFixed(3) });
    }
    c.el.style.setProperty('--mx', x1.toFixed(1));
    c.el.style.zIndex = isNear ? 3 : 1;
    return c.el.animate(frames, { duration: dur, easing: 'ease-in-out' }).finished.catch(() => null);
  };
  _etSfx('sfxKeyClick', 'down');
  return Promise.all([run(A, a, b, near), run(B, b, a, !near)]);
}
async function monteShuffle() {
  const s = eventState, M = s.mo;
  if (!M || M.phase !== 'study') return;
  M.phase = 'shuffle'; monteConfirm('', false, false);
  const live = () => eventState === s && M.row.isConnected;
  for (const c of M.cards) { c.el.classList.remove('up'); _etSfx('sfxCardSelect'); await monteWait(90); }
  await monteWait(MONTE.flipMs);
  if (!live()) return;
  M.cards.forEach(c => monteFace(c, false));
  const step = M.cards[1].el.offsetLeft - M.cards[0].el.offsetLeft;
  const slot = [0, 1, 2], pairs = [[0, 1], [1, 2], [0, 2]];   // slot[i]: the card sitting in place i
  // Timed on the clock, not by adding the trades up: a slow frame rate would stretch it.
  let last = -1, held = 0;
  const t0 = performance.now(), spent = () => performance.now() - t0 - held;
  while (spent() < MONTE.totalMs) {
    const h0 = performance.now(); await monteHeld(); held += performance.now() - h0;
    if (!live()) return;
    // The pace climbs evenly from one trade every firstMs to one every lastMs.
    const u = Math.min(1, spent() / MONTE.totalMs), dur = 1 / (1 / MONTE.firstMs + (1 / MONTE.lastMs - 1 / MONTE.firstMs) * u);
    let p; do { p = Math.floor(fxRandom() * 3); } while (p === last);   // the same two again would undo the trade
    last = p;
    const [a, b] = pairs[p];
    await monteSwap(M.cards[slot[a]], M.cards[slot[b]], a, b, step, dur);
    [slot[a], slot[b]] = [slot[b], slot[a]];
  }
  if (!live()) return;
  M.cards.forEach(c => { c.el.style.zIndex = ''; });
  monteReady();
}

function montePick(c) {
  const s = eventState, M = s.mo;
  if (!M || M.phase !== 'pick') return;
  M.phase = 'reveal';
  M.row.classList.remove('mo-live'); M.row.classList.add('has-pick');
  monteSay('');
  monteFace(c, true);
  c.el.classList.add('up', 'mo-chosen');
  _etSfx('sfxCardSelect');
  setTimeout(() => {
    if (eventState !== s) return;
    const o = c.pz.o;
    if (typeof tsEv === 'function') tsEv(o ? 'gain' : 'fail');
    if (o) {
      // The entity flies to its tray from the tile on the card (js/tray-fx.js).
      const tile = c.front.querySelector('.reward-cell');
      if (tile && typeof trayLandFrom === 'function') trayLandFrom(tile, o.id);
      try { o.apply(); } catch (e) { console.error('[STOCK OPTIONS] apply failed', e); }
      const nm = c.front.querySelector('.mo-name'); if (nm) nm.textContent = monteName(o);
    }
    monteLegend(c);
    M.phase = 'done'; monteConfirm('DONE', true);
  }, MONTE.flipMs + 120);
}
