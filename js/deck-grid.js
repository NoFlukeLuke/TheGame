const BOSS_WINDOW_DURATION = 180; // 3 minutes to survive
const BOSS_BLOCKED_CELLS_MIN = 3;
const BOSS_BLOCKED_CELLS_MAX = 5;

let bossActive    = false;
// The boss runs on the ONE round clock since r205 (roundSeconds / roundInterval);
// there is no separate boss countdown or boss interval any more. See triggerBoss.
let blockedCells  = new Set(); // keys like "r-c"
let bossNumber    = 0;

// ── Node-based progression (Normal Mode) ──
// Each quarter = 5 normal events + 1 forced boss = 6 nodes; QUARTERS_PER_RUN of them.
let actNumber         = 1;     // current quarter (1..QUARTERS_PER_RUN, js/quarter.js)
let nodeInAct         = 0;     // events completed in current act (0–4 normal; at 5 → boss)
let forceBossNextRound = false; // triggers boss after next round deal animation

// Permanent pip bonuses per card key "rank-suit"
let permPips = {};   // { "A-♠": 3, ... }
let permMult = {};   // { "A-♠": 1, ... }
let permXPips  = {}; // { "A-♠": 2, ... } multiplies that card's pip contribution (default 1)
let permXMult  = {}; // { "A-♠": 2, ... } multiplies total mult per scored card of this key (default 1)
let permRetrig = {}; // { "A-♠": 1, ... } extra times this card scores its pips (default 0)
// r567 FODDER (owner): a card that is free to move. Swapping or discarding it costs
// no time and no stock; it still counts as a swap or a discard for every Trick
// and Knack. permFodder holds the permanent kind (deck editor op, SAVE_VARS);
// `_fodderTemp` on the card object is Turnover's kind, and dies with the object
// when the card leaves the board (recycleCard keeps only DURABLE_CARD_FIELDS).
let permFodder = {};
function cardIsFodder(card) {
  if (!card || !card.rank || card._isSleight || card._isStone || card._isTrick) return false;
  return !!(card._fodderTemp || permFodder[cardId(card)]);
}
// r841 (owner): Fodder reaches its neighbours. A cell swaps and discards free when
// its card is Fodder or a card orthogonally beside it is.
function cellIsFodder(r, c) {
  if (!gridData[r]?.[c]) return false;
  return cardIsFodder(gridData[r][c]) || [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].some(([a, b]) => cardIsFodder(gridData[a]?.[b]));
}
// Seconds this card puts BACK on the clock when it scores (the Card Market's time
// card, r211). It is a rewind, not a pause: it goes through rewindTime() like
// every other clock gain, so it respects rewindCeiling() and shows the ⏪ floater.
let permTime   = {}; // { "<card id>": 4, ... } seconds rewound per scored copy
// r859 (owner): A REWIND BUFF IS 2s AT MOST, AND ONE SOURCE BUFFS A CARD ONCE.
// Every rewind-buff grant goes through permTimeGain: the grant is cut to REWIND_BUFF_MAX
// (after Yoked's doubling), and a source that already gave this card a rewind buff gives
// it nothing. An entity names itself as the source (withBuffSource); everything that is
// not an entity (the deck editor, the Balance Sheet, the shop, events) counts as one
// source, 'other'. Buffs from different sources still stack.
const REWIND_BUFF_MAX = 2;
let permTimeSrc = {};   // { "<card id>": ['charged_card', 'other'], ... }
let buffSourceNow = null;
function withBuffSource(src, fn) { const was = buffSourceNow; buffSourceNow = src; try { return fn(); } finally { buffSourceNow = was; } }
function permTimeGain(key, v, src) {
  if (key == null || !(v > 0)) return 0;
  const s = src || buffSourceNow || 'other';
  const had = permTimeSrc[key] || (permTimeSrc[key] = []);
  if (had.includes(s)) return 0;
  const g = Math.min(REWIND_BUFF_MAX, v);
  had.push(s);
  permTime[key] = (permTime[key] || 0) + g;
  return g;
}
// ONE CARD, ONE TIME BUFF (r342, owner's rule). Every site that grants a card a
// time buff - the Vulture's pause, Wait Four It's pause, Temporal Rift's rewind -
// asks this first and skips a card already carrying one, in either currency.
function cardTimeBuffed(card) {
  if (!card || !card.rank) return true;   // not an ordinary card - never buffable
  if (card._vulturePause) return true;
  const k = cardId(card);
  return !!(k != null && permTime[k]);
}
// Credits this card pays when it scores (the Card Market's payday card, r278).
// Replay-weighted: a card that scores three times pays three times.
let permCoins  = {}; // { "<card id>": 2, ... } credits paid per score
let permFocus  = {}; // { "<card id>": 1, ... } Focus granted per score (r325, the deck-edit buff)
// ── FLAT vs SCALING card buffs (r209) ────────────────────────────────────────
// permPips / permMult above are FLAT: the card scores that bonus, the same
// amount, every single time it is played. The wording "permanently gains +1
// mult" was used for them everywhere, which reads as growth and is why a player
// could hold a blessed card for a whole run waiting for a number that was never
// going to move.
// permPipsGrow / permMultGrow are the SCALING kind: they are not scored at all,
// they are how much the FLAT bonus goes up each time the card is played. So a
// card with permMultGrow 1 is worth +1 mult after its first play, +2 after its
// second, and so on. Grown in growCardScaling() after the score commits.
// The two are separate stores rather than one field with a flag, because a card
// can legitimately carry both (a flat blessing AND a scaling one), and because
// every existing read of permMult keeps working untouched.
let permPipsGrow = {}; // { cardId: 2 } - flat pips this card gains per play
let permMultGrow = {}; // { cardId: 1 } - flat mult this card gains per play

// Called once per scored card, after the hand's score is committed (play-hand.js),
// for the same reason recordNaturalScale is: a scaling buff earned by this hand
// must pay out on the NEXT one, or the first play would already be the second.
function growCardScaling(cards, counts) {
  if (!cards || !cards.length) return;
  const seen = new Set();
  cards.forEach((card, i) => {
    if (!card || !card.rank) return;
    const k = cardId(card);
    if (seen.has(k)) return;          // one entry per physical card...
    seen.add(k);
    const n = (counts && counts[i]) || 1;   // ...grown once per time it SCORED (r370)
    const gp = qrlBuffOn(card, 'pips') ? (permPipsGrow[k] || 0) : 0, gm = qrlBuffOn(card, 'mult') ? (permMultGrow[k] || 0) : 0;   // QRL (r484)
    if (gp) permPips[k] = (permPips[k] || 0) + gp * n;
    if (gm) permMult[k] = (permMult[k] || 0) + gm * n;
  });
}

// ── HOW A CARD BUFF IS WORDED (r294) ─────────────────────────────────────────
//
// ONE vocabulary, for the buff you HOLD (cardBuffLines) and for the buff you are
// being OFFERED (buffOfferLine). Five sites offered card buffs in five phrasings
// for two ideas, and two of the five differed by a single verb. The Forge put
//
//     A\u2665 gains another +4 pips each time it is played
//     7\u2660 scores +30 pips every time it is played
//
// side by side and asked the player to choose between them: same length, same
// shape, same closing clause, and the only thing saying one number GROWS and the
// other does not is gains/scores. Owner: "it's kind of confusing that the only
// differentiation is gains +5 mult each time it's scored vs scores."
//
// So the two ideas are told apart by the WORD, never by the verb:
//
//   FLAT     the word BUFF, and NO "each time it is played" at all. Every buff
//            in the game pays when the card is played - saying so on the flat
//            one is exactly what made the two read alike, and it is the clause
//            that has to mean something on the scaling one.
//   SCALING  the word SCALES, and it KEEPS "each time it's played", because that
//            clause IS the difference: the number itself climbs.
//
// A held buff drops the clause from the flat side entirely and is just the
// number, which is what a stat line wants: "+30 pips" reads as a fact about the
// card, and "Scales +4 pips each time it's played" beside it cannot be mistaken
// for one.
// `card` (the object) is needed for a pause buff, which lives on the card (`_vulturePause`).
function cardBuffLines(k, card) {
  const lines = [];
  const pp = permPips[k] || 0, pm = permMult[k] || 0;
  const gp = permPipsGrow[k] || 0, gm = permMultGrow[k] || 0;
  const xp = permXPips[k] || 1, xm = permXMult[k] || 1, re = permRetrig[k] || 0;
  if (gp) lines.push(`Scales +${gp} pips each time it's played`);
  if (gm) lines.push(`Scales +${gm} mult each time it's played`);
  if (pp) lines.push(`+${pp} pips`);
  if (pm) lines.push(`+${pm} mult`);
  if (xp > 1) lines.push(`\u00d7${xp} pips`);
  if (xm > 1) lines.push(`\u00d7${xm} mult`);
  if (re) lines.push(`+${re} replay`);
  // r551: time buffs say which kind they are (they were missing from every list).
  const pt = permTime[k] || 0;
  if (pt) lines.push(`Rewinds the clock ${pt}s when scored`);
  if (card && card._vulturePause) lines.push(`Pauses the clock for ${card._vulturePause}s when scored`);
  const pf = (typeof permFocus !== 'undefined' && permFocus[k]) || 0;
  if (pf) lines.push(`+${pf} Focus when played`);
  const pc = (typeof permCoins !== 'undefined' && permCoins[k]) || 0;   // r392: the coin card
  if (pc) lines.push(`+${pc} credits when played`);
  if (permFodder[k]) lines.push('Fodder: swap or discard it, or a card beside it, free');
  else if (card && card._fodderTemp) lines.push('Fodder until it leaves the board: swap or discard it, or a card beside it, free');
  // These go straight into a tooltip's innerHTML and into the shop's card list,
  // neither of which runs the prose lexicon - so a card's grid tooltip said
  // "pips" while the tile that granted the buff said "work" (r198's rule, r294's
  // pass). lexProse is idempotent (no corporate word is a gamer key), so a
  // caller that highlights afterwards is unaffected.
  return (typeof lexProse === 'function') ? lines.map(lexProse) : lines;
}

// ── A card's buffs are CORNER BANDS (r299) ───────────────────────────────────
// Owner: "Can we implement the same corner marking system the tricks have ...
// Like a diagonal line for every 5 pips or 5 mult, or 5 seconds if pause or
// rewind or for each 1 focus or 1 replay."
//
// The mark is r274's: diagonal bands across a corner, one per unit, each a
// coloured band with a bright centre line, drawn as background gradient stops
// whose every length is a PERCENTAGE of the gradient's own axis - so it is the
// same picture on a 40px card and a 119px one with no JS measurement, exactly as
// the Trick disc's tier bands are. Rendered by `.card-bands` (css/style.css).
//
// IT LIVES HERE, BESIDE cardBuffLines, because that is the documented one place
// a card's buffs are put into words (r209/r294) and this is the same question
// asked in pictures. A second table of "what can a card carry" is how the two
// would drift, which is what happened to the thing this replaces: the old
// `buffBandHTML` tally covered pips, mult and The Vulture's pause and nothing
// else, so a card carrying +4s of rewind or +1 replay looked unbuffed.
//
// THE TWO 8px `+Np` / `+Nm` TEXT LABELS ARE GONE WITH IT. A 57px card cannot
// carry four numbers, the disc carries bands and no number for the same reason,
// and the exact figures are one long-press away in cardBuffLines - which the
// grid tooltip, the RECORDS deck matrix and the reward tiles all already read.
//
// ONE ELEMENT PER CORNER, AND THE CORNER IS THE GRADIENT'S ANGLE. A 45deg
// gradient puts stop 0% at the bottom-left corner, 135deg at the top-left,
// 225deg at the top-right, 315deg at the bottom-right; the stop list is
// identical for all four, which is what keeps the four corners one object rather
// than four hand-placed decorations. An explicit angle rather than `to top
// right` because a card is 0.76 aspect, and a corner-to-corner gradient on a
// tall box runs at 37 degrees - the bands have to be at 45 to read as the folded
// corner the Trick disc's do.
//
// A corner is a FAMILY OF RESOURCES and the band colour says which member, so
// two families can share one corner and be told apart. Nothing shares one today;
// it is what a fifth family would do, because there are four corners.
//
// THERE IS NO PER-CARD FOCUS STORE, so the fifth family the owner named has
// nothing to read - a card cannot grant Focus when it scores today. Adding one is
// a row in this table plus the store and the site that pays it.
const CARD_BAND_FAMILIES = [
  // r831 (owner): pips and mult show a band per 10, rounded down (29 is two, 30 three), and the
  // whole corner in the colour at `solidAt` (50) and up.
  { id: 'pips',   corner: 'tl', per: 10, solidAt: 50, color: '#3a6fca', lite: '#a9c8f7', dark: '#16305c', of: (k, card) => permPips[k] || 0 },
  { id: 'mult',   corner: 'tr', per: 10, solidAt: 50, color: '#c0392b', lite: '#f2ada4', dark: '#5c1a13', of: (k, card) => permMult[k] || 0 },
  // Seconds, one corner, two marks (r551, owner: the card must say which kind).
  // REWIND (permTime: Card Market, Time Buff, Temporal Rift) keeps r299's black:
  // the payout vocabulary makes time WHITE (PARTICLE_CFG.colors.time) and r296
  // proved near-white cannot mark a cream card, so the band inverts it the way
  // r233 inverted the clock plate - black on cream, white on Spectrum's
  // near-black card. Its `dark` is its own colour: there is no third ink.
  // PAUSE (`_vulturePause`: The Vulture, Wait Four It) is green, the pause
  // keyword's hue darkened to sit on cream. A card holds one time buff
  // (cardTimeBuffed), so the two never share the corner.
  { id: 'rewind', corner: 'bl', per: 5, color: '#141210', lite: '#ffffff', dark: '#141210', of: (k, card) => permTime[k] || 0 },
  { id: 'pause',  corner: 'bl', per: 5, color: '#5f8f12', lite: '#d6f59a', dark: '#2d4708', of: (k, card) => card._vulturePause || 0 },
  // Replays have no colour in the payout vocabulary and Echo Location's #e0ddd0
  // is near-white, so green: the only high-contrast hue no other payout family
  // has taken, and the same one the scaling arrow uses for the neighbouring idea.
  { id: 'replay', corner: 'br', per: 1, color: '#2e9c68', lite: '#b6ecd1', dark: '#0f3d27', of: (k, card) => permRetrig[k] || 0 },
];
const CARD_BAND_ANGLE = { tl: 135, tr: 225, br: 315, bl: 45 };
// The disc's own numbers are start 13 / pitch 5 / thick 3 and it stops at five
// bands. A CARD IS NOT THE DISC and they do not transfer: the disc's bands sit
// under a foil label that ghosts them, while a card's face is bare cream with a
// big centred rank on it, and a card has FOUR corners doing this at once where
// the disc has one. Measured on a 119x158 card, six bands fill a wedge of
// 113x113 at the disc's numbers - most of the face, four times over - 77x77 at
// start 9, and 66x66 here. START IS THE ONLY ONE OF THE FOUR THAT MOVES THE
// WHOLE MARK; pitch and thickness only change how the bands sit within it.
// The card's corner is rounded (5 design px), which eats the first r(sqrt2-1) =
// 2.1 design px along the diagonal, so 5% (4.7 design px) is about as close in
// as the first band can go and still be drawn whole.
const CARD_BAND_START = 5;    // % of the axis to the first band's near edge
const CARD_BAND_PITCH = 3.4;  // % from one band's near edge to the next
const CARD_BAND_FULL  = 2;    // % a band is thick
// THE BANDS ARE THE SAME THICKNESS AND THEY NOW LOOK IT (r302). The owner asked
// why some read thicker than others; r300 measured the cause as sub-pixel phase
// - a 2% band on a 119x158 card is 3.91px drawn at 45 degrees, where the pixel
// grid steps 1.41px along the diagonal, so neither the thickness (2.77 steps)
// nor the pitch (4.7 steps) is a whole number of pixels and consecutive bands
// land differently against it. That is true and it was only half the story: the
// PALE CENTRE LINE was what turned a sub-pixel difference into a visible one.
// A band with a light middle is really two thin dark edges, and a thin edge is
// exactly what the phase pushes around. Dropping it (the owner's "just the flat
// color") fixes both. Measured across a row at 1px, five bands on one card:
//
//   r300  light centre   peak 263-281 (1.07x)   area 1030-1044
//   r302  flat colour    peak 321-324 (1.01x)   area 1605-1610
//
// so the flat band is a fifth more ink and its bands are three times closer to
// each other. A soft edge ramp was tried on top of it and REJECTED by the same
// measurement: it left the spread where it was (1.10x against 1.11x along the
// diagonal) and cost 20% of the ink, because the flat colour had already done
// the whole job.
// THE OUTERMOST MARK MAY NOT REACH THE RANK OR THE SUIT (owner's spec). A 45
// degree band at p% of the axis lies on the line u + v = (p/100)(W+H), where u
// and v are the distances from that corner - so "how close does a glyph come to
// this corner" is one number, min(u+v) over the glyph's box, and it is a share
// of (W+H) at any card size. Measured in a real browser over the rank, the suit
// and Spectrum's big value: Classic 29.0% at 1440x820 and 29.5% in portrait,
// SPECTRUM 27.3% - the colour deck's centred two-digit value is the tightest in
// the game, so it is what the budget is set against.
// The card's own BORDER spends a little of it: the band gradient is painted on
// the .card-bands box, which is the card's PADDING box, so its origin sits one
// border in and its axis is shorter. Measured in card coordinates the outermost
// band lands at 25.1% rather than 24% for that reason, which still clears the
// 26.8% floor with about 4.5px to spare on a desktop card and 2.5px in portrait.
const CARD_BAND_LIMIT = 24;   // % of the axis the outermost mark may reach
// DERIVED, never typed, so a retune of the three numbers above cannot put a
// band over a glyph: how many slots fit inside the budget.
const CARD_BAND_MAX = Math.max(1, Math.floor((CARD_BAND_LIMIT - CARD_BAND_START - CARD_BAND_FULL) / CARD_BAND_PITCH + 1e-9) + 1);
// Past the cap the series ends in a '+' instead of another band (owner's spec:
// "if there's that many buffs just put a '+' ... where the last line would go").
// It replaces r299's double-thick outermost band, which said the same thing by
// being fatter.
//
// IT IS UPRIGHT, NOT TURNED (r305). The owner's first spec said 45 degrees, to
// sit square with the bands - and a '+' turned 45 degrees is an x, which is what
// it read as. Owner: "make the + not rotated, it reads as an x currently."
//
// IT COSTS THREE SLOTS, AND THAT IS FORCED BY THE BUDGET, not chosen. A mark
// centred on a slot reaches out along the diagonal either side of it, so it is
// only ever as wide as the room around the slot it stands in - and in the FINAL
// slot that room is 1% of the axis, 3.8px on a desktop card, which is not a '+',
// it is a speck (measured, and it looked like one). Moved back one slot it has
// the outer 4.4% to grow into, and dropping the band that would have sat beside
// it opens the inner side too. So THREE bands are drawn and the '+' stands for
// the rest, reaching exactly where a sixth band's far edge would have - the same
// footprint either way.
const CARD_BAND_PLUS_SLOT  = Math.max(1, CARD_BAND_MAX - 2);       // the slot it is centred on
const CARD_BAND_PLUS_BANDS = Math.max(0, CARD_BAND_PLUS_SLOT - 1); // bands drawn beside it
const CARD_BAND_PLUS_MID   = CARD_BAND_START + CARD_BAND_PLUS_SLOT * CARD_BAND_PITCH + CARD_BAND_FULL / 2;
const CARD_BAND_PLUS_AT    = CARD_BAND_PLUS_MID / 200;
const CARD_BAND_PLUS_HALF  = Math.max(0.5, Math.min(
  CARD_BAND_LIMIT - CARD_BAND_PLUS_MID,                                                  // out to the budget
  CARD_BAND_PLUS_MID - (CARD_BAND_START + (CARD_BAND_PLUS_BANDS - 1) * CARD_BAND_PITCH + CARD_BAND_FULL)));
// HOW FAR A '+' REACHES ALONG THE DIAGONAL DEPENDS ON WHETHER IT IS TURNED, so
// un-turning it is not just deleting a rotate. Its ink is two bars, `bar` thick
// as a share of its side S. Turned 45 degrees the far point is an arm's TIP, at
// S/sqrt(2) from the centre in the u+v metric. Upright the arms point at the
// card's edges instead and the far point is a bar's outer CORNER, at
// S * (0.5 + bar/2). So the same budget buys a different S, and the mark is
// sized from the reach rather than the reach being hoped for.
const CARD_BAND_PLUS_BAR  = 0.26;  // a bar's thickness, as a share of the side
const CARD_BAND_PLUS_REACH = 0.5 + CARD_BAND_PLUS_BAR / 2;
const CARD_BAND_PLUS_SIZE = CARD_BAND_PLUS_HALF / CARD_BAND_PLUS_REACH / 100;  // a share of the axis

// A COUNT IS ROUNDED TO NEAREST AND FLOORED AT ONE, never truncated. The rate is
// what the owner asked for - one band per 5 pips - but a floor would draw NOTHING
// for the +4 pips The Bench hands out, which reads as the buff not having landed,
// and a part-band drawn thin enough to mean "and a bit" comes out sub-pixel at
// the sizes this is drawn at. So any buff at all is at least one band.
// r831 (owner): ROUNDED DOWN now (29 pips is two bands, 30 three), still at least one.
function cardBandCount(v, per) {
  return v > 0 ? Math.max(1, Math.floor(v / per + 1e-9)) : 0;
}

// A BAND IS ONE FLAT COLOUR (r302, owner's call - the lighter centre line is
// gone). That centre line was doing a real job on Spectrum, where a black `time`
// band on the near-black card is invisible but for its white middle, so the job
// moved to the INK: a band that cannot be seen against the face it is drawn on
// is drawn in its family's pale or dark shade instead. Luminance is the simple
// linear 0.299/0.587/0.114, which is all this needs - the question is only
// whether two colours are far enough apart to tell one from the other.
const CARD_FACE_DEFAULT = '#f5efe0';  // --card-bg, the cream card face
const CARD_BAND_INK_MIN = 0.28;       // least luminance gap a band may sit at

function cardBandLuma(hex) {
  const h = String(hex).replace('#', '');
  const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const v = parseInt(n, 16);
  if (!isFinite(v)) return 0.5;
  return (0.299 * ((v >> 16) & 255) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255;
}

// The face a band is drawn on. Only Spectrum moves it: the colour deck paints
// the whole card, and `cardColorSuit` is what says which colour that is (a white
// 9/10/11 keeps its slot's colour underneath, which is exactly the r165 split -
// what the player SEES comes from cardColorSuit, never card.suit).
function cardFaceColor(card) {
  if (typeof isColorSuit === 'function' && isColorSuit(card.suit)) {
    const c = (typeof cardColorSuit === 'function') ? cardColorSuit(card) : card.suit;
    if (typeof COLOR_HEX === 'object' && COLOR_HEX && COLOR_HEX[c]) return COLOR_HEX[c];
  }
  return CARD_FACE_DEFAULT;
}

// PREFER THE FAMILY'S OWN COLOUR and only reach for a shade when it cannot be
// seen, or every cream card in the game would be marked in navy and maroon
// instead of blue and red. Taking the BETTER of the two shades rather than a
// fixed one is what stops the swap making things worse: green against the yellow
// Spectrum card is a 0.24 gap, its pale shade only 0.15, its dark shade 0.52.
function cardBandInk(fam, faceL) {
  const gap = hex => Math.abs(cardBandLuma(hex) - faceL);
  if (gap(fam.color) >= CARD_BAND_INK_MIN) return fam.color;
  return gap(fam.lite) >= gap(fam.dark) ? fam.lite : fam.dark;
}

function cardBandPaint(bands, angle) {
  if (!bands.length) return '';
  const stops = [];
  bands.forEach((b, i) => {
    const s = CARD_BAND_START + i * CARD_BAND_PITCH, e = s + CARD_BAND_FULL;
    stops.push(`transparent ${s}%`, `${b.ink} ${s}%`, `${b.ink} ${e}%`, `transparent ${e}%`);
  });
  return `linear-gradient(${angle}deg, ${stops.join(',')})`;
}

// `inkOf(family)`, when given, chooses the ink instead (r600: the event screens
// draw the same bands in their own palette); the geometry is unchanged.
function cardBandsHTML(card, inkOf) {
  if (!card || !card.rank) return '';
  const k = cardId(card), faceL = cardBandLuma(cardFaceColor(card)), byCorner = {};
  CARD_BAND_FAMILIES.forEach(f => {
    const v = f.of(k, card) || 0;
    const n = cardBandCount(v, f.per);
    if (!n) return;
    const ink = inkOf ? inkOf(f) : cardBandInk(f, faceL);
    const slot = byCorner[f.corner] || (byCorner[f.corner] = { bands: [], ink });
    if (f.solidAt && v >= f.solidAt) { slot.solid = ink; return; }   // r831: the whole corner in the colour
    for (let i = 0; i < n; i++) slot.bands.push({ ink });
  });
  return Object.keys(byCorner).map(corner => {
    const slot = byCorner[corner];
    if (slot.solid) {   // r831: a solid wedge out to the bands' own budget, so it never reaches the rank or suit
      const a = CARD_BAND_ANGLE[corner], e = CARD_BAND_LIMIT;
      return `<div class="card-bands card-bsolid" style="--cb:linear-gradient(${a}deg, ${slot.solid} 0%, ${slot.solid} ${e}%, transparent ${e}%)"></div>`;
    }
    let list = slot.bands, plus = '';
    if (list.length > CARD_BAND_MAX) {
      list = list.slice(0, CARD_BAND_PLUS_BANDS);
      plus = `<i class="card-bplus" style="--cbp:${CARD_BAND_PLUS_AT};`
           + `--cbs:${CARD_BAND_PLUS_SIZE.toFixed(5)};--cbb:${(CARD_BAND_PLUS_BAR * 100).toFixed(2)}%;`
           + `--cbi:${slot.ink}"></i>`;
    }
    return `<div class="card-bands" style="--cb:${cardBandPaint(list, CARD_BAND_ANGLE[corner])}">${plus}</div>`;
  }).join('') + cardXMarksHTML(k);
}
// r393: a x pips / x mult card wears an x in its family's corner (top-left pips,
// top-right mult), drawn OVER the bands in a darker ink with a drop shadow.
function cardXMarksHTML(k) {
  const xp = (typeof permXPips !== 'undefined' && permXPips[k]) || 1;
  const xm = (typeof permXMult !== 'undefined' && permXMult[k]) || 1;
  let h = '';
  if (xp > 1) h += `<i class="card-xmark cx-tl" title="x${+xp.toFixed(2)} pips">\u00d7</i>`;
  if (xm > 1) h += `<i class="card-xmark cx-tr" title="x${+xm.toFixed(2)} mult">\u00d7</i>`;
  return h;
}

// ── DUAL IDENTITY (r392) ─────────────────────────────────────────────────────
// A card may carry a SECOND suit (suit2) and/or a SECOND rank (rank2) - the two
// rarest deck-editor effects (and the shop's old Combine). Both are plain card
// fields in DURABLE_CARD_FIELDS, so they survive the deck cycle and a save.
// Detection reads them directly (js/hand-detect.js); scoring reads them through
// the GHOST below: the identity the card's trick block is run a second time as.
// A dual-suit-only card's ghost has no rank, and a dual-rank-only card's ghost
// has no suit, so a second suit never re-fires a RANK Trick and vice versa.
function cardIsDual(c) {
  return !!(c && (c.rank2 || c.suit2) && !c._isSleight && !c._isStone && !c._isTrick
            && !(typeof isWildCard === 'function' && isWildCard(c)));
}
function cardGhostFor(c) {
  if (!cardIsDual(c)) return null;
  return { _id: c._id, rank: c.rank2 || '', suit: c.suit2 || '', _ghost: true };
}
// The face (r393): a second RANK splits the card on the TL->BR diagonal, the
// rank centred in the top-left region, rank2 in the bottom-right, and the line
// broken in the middle where the suit (or both suits) sits. A second SUIT alone
// keeps the ordinary layout with the two suits side by side.
function cardDualFaceHTML(card) {
  const suits = card.suit2
    ? `<div class="suit suit-pair"><span class="${suitClass(card.suit)}">${card.suit}</span><span class="${suitClass(card.suit2)}">${card.suit2}</span></div>`
    : `<div class="suit">${card.suit}</div>`;
  if (!card.rank2) return `<div class="rank">${card.rank}</div>${suits}`;
  return `<div class="dual-slash"></div><div class="rank dual-r1">${card.rank}</div>`
       + `<div class="rank dual-r2">${card.rank2}</div>${suits.replace('class="suit', 'class="suit dual-mid')}`;
}
// A card that SCORES CREDITS wears a gold coin behind its face (owner's spec);
// the rank and suit take a thin dark outline over it (.card-has-coin).
function cardCoinHTML(card) {
  if (!card || !card.rank || typeof permCoins === 'undefined') return '';
  const n = permCoins[cardId(card)] || 0;
  return n ? `<div class="card-coin" title="+${n} credits when scored"></div>` : '';
}

// The same vocabulary for an enhancement being OFFERED, from the `e` object
// enhanceCardKey takes - so an offer site states exactly what it is about to
// apply and the two cannot drift.
//
// FLAT and SCALING are kept in separate lists because they are two different
// sentences, not two items in one: an offer carrying both says both.
function buffBits(e) {
  e = e || {};
  const flat = [], scale = [];
  if (e.pips)     flat.push(`+${e.pips} pips`);
  if (e.mult)     flat.push(`+${e.mult} mult`);
  if (e.xpips)    flat.push(`\u00d7${e.xpips} pips`);
  if (e.xmult)    flat.push(`\u00d7${e.xmult} mult`);
  if (e.retrig)   flat.push(`+${e.retrig} replay`);
  if (e.time)     flat.push(`+${e.time}s rewind`);   // r550: say which kind of time
  if (e.coin)     flat.push(`+${e.coin} credits`);
  if (e.growPips) scale.push(`+${e.growPips} pips`);
  if (e.growMult) scale.push(`+${e.growMult} mult`);
  return { flat, scale };
}
function buffIsScaling(e) { return buffBits(e).scale.length > 0; }
// The short title an offer tile wears: the effect and nothing else, because the
// tile shows WHICH cards separately. "SCALES" carries the distinction here too.
//
// IT GOES THROUGH lexProse ITSELF. A description is translated on its way to the
// screen by colorizeKeywords / highlightKeywords (r198), and a NAME is not - so
// the Forge printed "+5 mult" as its title with "buff these three cards with +5
// skill" directly under it, the same figure in two vocabularies an inch apart.
// Doing it here rather than in makeChoiceEl keeps every other offer's name
// untouched, which matters: an entity name is content, not vocabulary.
function buffOfferName(e) {
  const b = buffBits(e);
  const parts = [];
  if (b.scale.length) parts.push('Scales ' + buffJoin(b.scale));
  if (b.flat.length)  parts.push(buffJoin(b.flat));
  const out = parts.join(' \u00b7 ');
  return (typeof lexProse === 'function') ? lexProse(out) : out;
}
// `subject` is the noun phrase the sentence is about - a card face ("7\u2660"),
// a list of them, or "these three cards" when the faces are drawn beside it.
// `plural` decides the agreement, because "7\u2660 scales" and "these cards
// scale" are the same sentence with two different verbs.
function buffOfferLine(e, subject, plural) {
  const b = buffBits(e);
  const out = [];
  if (b.flat.length)  out.push(`Buff ${subject} with ${buffJoin(b.flat)}.`);
  if (b.scale.length) out.push(`${buffCapFirst(subject)} ${plural ? 'scale' : 'scales'} `
    + `${buffJoin(b.scale)} each time ${plural ? "they're" : "it's"} played.`);
  const line = out.join(' ');
  return (typeof lexProse === 'function') ? lexProse(line) : line;
}
// "7\u2660" / "7\u2660 and 3\u2666" / "7\u2660, 3\u2666 and 9\u2663"
function buffJoin(list) {
  const a = (list || []).filter(Boolean);
  if (a.length <= 1) return a[0] || '';
  return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
}
const _BUFF_COUNT_WORDS = ['no', 'this', 'these two', 'these three', 'these four', 'these five'];
function cardCountPhrase(n) {
  return n === 1 ? 'this card' : `${_BUFF_COUNT_WORDS[n] || 'these ' + n} cards`;
}
function buffCapFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

// Every ordinary deck card that carries at least one permanent buff (r234).
//
// "Two random cards leave your deck" is only a COST if the cards are worth
// something, and on a 52-card deck a random pair almost never is - The Price was
// selling real power for nothing. The trades that take cards now take BUFFED
// cards, which is the only version of that cost a player can feel.
//
// Reads through cardBuffLines() rather than testing the seven perm* stores by
// hand, so a buff kind added later is counted here for free.
function buffedDeckCards() {
  return everyDeckCard().filter(c => cardBuffLines(cardId(c), c).length > 0);
}

// ── CARD CURSES (reward-grid debuffs) ──
// A curse afflicts one specific card identity (key "rank-suit", like permPips).
// Curses are worked off by SCORING the cursed card `liftAfter` times - playing
// through the curse is the cure - or removed instantly by a Cleanse tile.
// cardCurses = { "<card id>": { id:'leaden', left:3 }, ... }  (reset on newGame)
// Keyed per CARD, not per rank+suit: cursing one 9 of spades leaves any other alone.
let cardCurses = {};
const CURSE_DEFS = {
  leaden: { icon: '⚓', name: 'Leaden', liftAfter: 3, desc: 'Scores 0 pips. Lifts after scoring it 3 times.' },
  taxing: { icon: '🩸', name: 'Taxing', liftAfter: 4, desc: '-3s every time it scores. Lifts after scoring it 4 times.' },
  snared: { icon: '🕸️', name: 'Snared', liftAfter: 2, desc: "Can't be swapped or discarded. Lifts after scoring it 2 times." },
};
// Curse one random un-cursed card; returns {rank,suit,curse} or null.
function curseRandomCard(curseId) {
  const pool = everyDeckCard().filter(c => !cardCurses[cardId(c)]);
  if (!pool.length) return null;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const id = curseId || Object.keys(CURSE_DEFS)[Math.floor(Math.random() * Object.keys(CURSE_DEFS).length)];
  cardCurses[cardId(pick)] = { id, left: CURSE_DEFS[id].liftAfter };
  return { rank: pick.rank, suit: pick.suit, curse: id };
}
function cleanseRandomCurse() {
  const keys = Object.keys(cardCurses);
  if (!keys.length) return null;
  const k = keys[Math.floor(Math.random() * keys.length)];
  const id = cardCurses[k].id;
  delete cardCurses[k];
  // The key is a card id now, which is not something to show anyone - look the
  // card up so the message can name the face that was actually cleansed.
  const card = everyDeckCard().find(c => cardId(c) === k);
  return { key: k, curse: id, face: card ? `${card.rank}${card.suit}` : 'a card' };
}

// ── Scaling bonus accumulators ──
let bonusMult_fives   = 0;
let bonusMult_nines   = 0;
let cloudNineDone     = false;   // r870: Cloud Nine at its last version ran out of scalers: doubled, no longer scales
let risingTideMult    = 0;   // Rising Tide (r539): 1-3 mult per level passed while held
let middleManMult     = 0;   // Middle Man (r649): mult earned by credit changes while held
let bonusMult_tens    = 0;
let bonusMult_compound  = 0;   // Compound Trick: +0.1 per hand played
let spadesRelentless   = 0;   // Relentless Trick: spades scored since it was taken (r367)
// r844: Relentless's built-up x mult, and this level's spade count (each spade adds 0.01 less, floor 0.01).
let relentlessBonus = 0, relentlessLvN = 0, relentlessLv = 0;
let fullEffortShort = 0;   // r913 Giving 110%: hands played under the Hand Limit since it was taken
let _playedCardN = 0;      // r913: cards in the hand being played (kickers and pulled cards included), set in playHand
let bonusFocus_acorns   = 0;   // Acorns Trick: +0.05 Focus per scored card (per game); grants floor each hand
let handsPlayedGame     = 0;   // cumulative hands played this game (Plan Ahead average); reset on new game
let bonusMult_morebetter = 0;  // More Better Trick: +4 mult per reward grid where 3+ tiles were selected (per game)
let negativeTilesTakenRun = 0; // count of negative (debuff) reward tiles taken this run - Wild Side / Wait For Iiiit / Shady Stimulants
// New position-trick state
let bonusPips_fengshui  = 0;   // Feng Shui: permanent pips, grows when another position trick fires (per game)
let focusGenGame  = 0;   // total Focus generated this game (Wellspring); reset on new game
let focusGenRound = 0;   // total Focus generated this round (Feedback Loop); reset each round
// Assembly Line (r646): cards scored from its line(s) THIS round (.cur) and LAST round (.prev; null
// until a round ends with the Trick owned, when .cur stands in). In SAVE_VARS; asmLineRollover (js/scoring.js).
let asmLine = { prev: null, cur: 0 };
let _lastHandAssemblyEnd = 0;  // the last scored hand's line cards, replays included (calcScore -> playHand)
let studyHallCards      = 0;   // Study Hall: running count of cards scored this run; every 2nd one pays Focus
let markCount_groove    = 0;   // Groove: cards scored from its marked line this round
let markCount_overtime  = 0;   // Overtime: cards scored from its marked line this round
let _cleanSweepPrev     = [];  // Clean Sweep: cell keys scored in the previous hand (rolling 2-hand window)
let _perMinuteFired = {};      // once-per-minute gate: trick id -> round-minute index it last fired (Study Hall, Temporal Rift)
let handsPlayedRound    = 0;   // count of hands played this round
// Per-round contribution tally for the Payout > Contributions tab.
// roundContributions[label|kind] = { label, kind, amount, count }
let roundContributions  = {};
let roundHandsScored    = 0;
let runsPlayedRound     = 0;   // count of Runs scored this round (Tide Table)
let clubsScoredRound    = 0;   // clubs scored this round incl. replays (Hard Labour's doubling ladder, r346)
let clubHitsPending     = 0;   // this hand's club scores, banked at the score and added after the dance (r461)
let setsPlayedRound     = 0;   // count of Set hands scored this round (Undue Influence / Shaky Foundation)
let runStreak           = 0;   // consecutive Run hands ending at the last-played hand (Wave Amplification)
let _ddPairTimes        = [];  // timestamps of recent pair-hands (Double Dutch)
let _primeTimesCursor   = 0;   // Prime Times: cycles tray positions 1st→2nd→3rd→5th→7th
let handTypesRound      = new Set(); // distinct hand types played this round
let safetyNetUsed       = false; // safety_net knack: once per game
let cardsDiscardedTotal = 0;
let cardsDiscardedRound = 0;
let swapsUsedRound      = 0; // swap actions this round (the No Takebacks challenge)
let swapsUsedGame       = 0; // r651: swap actions this run (Landfill); in SAVE_VARS
let discardsUsedRound   = 0; // discard actions this round (Landfill)
let cardsScoredTotal  = 0;
let nineSecondsCounter = 0;
let trickFireTotals = {};   // r634: Trick id -> hands it fired in this run (js/finale.js)
let highestHandScore = 0;
let highestHandName  = null;
let gameStartTime    = 0;
let fullHouseThisRound = 0; // for House Rules

// ── Positional bonus state ──
// Each entry: { id, axis:'row'|'col', index:0-4, [intersectRow, intersectCol for ley line] }
let rowColBonuses = [];

// ══════════════════════════════════════════════
// DECK
// ══════════════════════════════════════════════
// ── Deck pools ──
// drawPile  = ordered draw stack; discards append to the back (so whole deck cycles before repeats)
// playedPile = scored cards held out, reshuffled into drawPile at round end
let drawPile   = [];
let playedPile = [];

// ── Deck audit (debug) ──
// Tracks the expected card count after intentional add/remove operations.
// HUD shows actual vs expected; mismatch = bug.
let expectedDeckTotal = 52;
// The deck audit is about the PERMANENT deck, so a temp card is not one of its
// cards - it was never drawn from a pile and will never return to one. Counting
// it would report a mismatch for as long as it sat on the board.
function gridCardCount() {
  let n = 0;
  for (let r = 0; r < (gridData?.length || 0); r++)
    for (let c = 0; c < (gridData[r]?.length || 0); c++) {
      const cd = gridData[r][c];
      if (cd && !cd._isTrick && !cd._isSleight && !cd._temp && cd.rank) n++;
    }
  // r730: Stacked's under-cards (js/stack-mode.js)
  if (typeof stkCells !== 'undefined') (stkCells || []).forEach(row => (row || []).forEach(list => (list || []).forEach(u => { if (u && !u._isSleight && !u._temp && u.rank) n++; })));
  return n;
}
// r400: a SLEIGHT is not part of the audited deck, on the board or in a pile.
// It used to be counted in the piles (bare .length) and NOT on the grid unless
// it happened to carry a cosmetic defaultRank - so the actual total moved by one
// every time one was dealt or scored, and Spectrum's four payout fixtures (r161)
// made a fresh run read 102/98 for the whole run. Excluded on every side, so
// expectedDeckTotal stays ranks x suits (+ wilds) and needs no fixture upkeep.
function pileCardCount(pile) {
  let n = 0;
  for (const c of (pile || [])) if (c && !c._isSleight) n++;
  return n;
}
function deckTotalActual() {
  return pileCardCount(drawPile) + pileCardCount(playedPile) + gridCardCount();
}
function updateDeckHud() {
  // The on-screen chip is gone (r456); the audit still logs a mismatch.
  const actual = deckTotalActual();
  if (actual !== expectedDeckTotal) {
    console.warn(`[DECK AUDIT] mismatch: actual=${actual}, expected=${expectedDeckTotal}, draw=${pileCardCount(drawPile)}, played=${pileCardCount(playedPile)}, grid=${gridCardCount()}`);
  }
}

let _enterFromGridTop = false; // when true, new cards enter from grid top, not screen top
let _cardIdCounter = 0;
function stampId(card) {
  if (card && !card._id) card._id = ++_cardIdCounter;
  return card;
}

// ── CARD IDENTITY (r192) ─────────────────────────────────────────────────────
// Every per-card thing - permanent pips/mult, the x-buffs, retriggers, curses,
// the play/swap/dealt counts - is keyed by cardId(card), which is that ONE card.
// It used to be keyed by cardKey(rank, suit), i.e. by card TYPE, which meant two
// cards sharing a rank and suit shared everything: the shop's Duplicate service
// hands you a second 7 of spades, and a buff on either landed on both.
//
// cardKey(rank, suit) still exists and still means the TYPE. Nothing per-card may
// use it; it is for enumerating the rank x suit grid (the RECORDS matrix) only.
function cardId(card) { return card ? String(stampId(card)._id) : ''; }

// What survives the discard -> reshuffle -> redraw cycle.
// A normal card is rebuilt from scratch every time it leaves the board, so
// ANYTHING not named here is destroyed on the way back into the deck. `_id` heads
// the list because without it a card has no identity to key anything by; the rest
// were already documented as living "on the card object so they track the
// individual card and survive deck cycling" and did not, because this rebuild
// dropped them.
const DURABLE_CARD_FIELDS = [
  '_id',
  // combined cards (the shop's Combine service)
  'combined', 'rank2', 'suit2',
  // Whetstone's banked mult and the Vulture's clock buff
  '_whetMult', '_vulturePause',
  // a Floater (r676, js/changing.js) stays one whatever it has become
  '_floater', '_floatSeen', '_floatLeft',
  '_suspId',   // r872: a suspended Sleight's own id (js/combos-aim.js)
  // r722: Nest Egg's grown sell value, the level a Loan Shark was taken at (js/money.js)
  '_eggValue', '_loanFrom',
  // Climb mode (r398): the rank the card started the run at, for the reset.
  '_climbBase',
  // A TEMP card (r278, js/card-states.js) exists for this level only. It is
  // named here so the flag survives this rebuild, which is what lets the two
  // pile functions below REFUSE it: a temp card that lost its flag on the way
  // into the draw pile would become a permanent member of the deck.
  '_temp',
];
// Every real, ordinary card in the run, wherever it is. This is the list to pick
// from whenever something targets "a card" - a curse, a blessing, a shop service.
// Picking a rank and a suit instead (the old way) could name a card that is not in
// the deck at all, and hit every copy of it if it was.
function everyDeckCard() {
  const out = [];
  // r707: the board's own rows (see allOwnedSleightCards).
  (gridData || []).forEach(row => (row || []).forEach(cd => {
    if (cd && !cd._isTrick && !cd._isSleight && !cd._isStone && cd.rank) out.push(cd);
  }));
  // r730: Stacked's under-cards are on the board too (js/stack-mode.js)
  if (typeof stkCells !== 'undefined') (stkCells || []).forEach(row => (row || []).forEach(list => (list || []).forEach(u => { if (u && !u._isSleight && !u._isStone && u.rank) out.push(u); })));
  // r576: a stone or junk card in a pile is not a card to buff, curse or copy.
  drawPile.forEach(cd => { if (cd && !cd._isSleight && !cd._isStone && cd.rank) out.push(cd); });
  playedPile.forEach(cd => { if (cd && !cd._isSleight && !cd._isStone && cd.rank) out.push(cd); });
  return out;
}
// A reward tile picks its victim when the grid is BUILT and applies it when the
// tile is taken, and a card can leave the run in between (Monopoly eats one, the
// Spectrum tuner rebuilds the deck). Re-resolve at apply time: the same card if it
// is still here, else any card of the same face, else nothing.
function resolveDeckCard(card) {
  if (!card) return null;
  const all = everyDeckCard();
  return all.find(c => c === card)
      || all.find(c => c.rank === card.rank && c.suit === card.suit)
      || null;
}

// The persisted copy of a normal card. Board and animation state is shed.
// Royal Favour (r350): cards that scored beside a Queen, keyed by cardId. Their
// rank goes up by one on the way back into the deck, which is what "after it
// scores" means - never mid-hand.
let queenUpgradePending = new Set();
function queenUpgradedRank(rank) {
  const i = ACTIVE_RANKS.indexOf(rank);
  if (i === -1) return rank;
  return ACTIVE_RANKS[i === ACTIVE_RANKS.length - 1 ? 1 : i + 1]; // K wraps to 2
}
function recycleCard(card) {
  const out = { rank: card.rank, suit: card.suit };
  if (card._id !== undefined && queenUpgradePending.has(cardId(card))) {
    queenUpgradePending.delete(cardId(card));
    out.rank = queenUpgradedRank(card.rank);
  }
  for (const f of DURABLE_CARD_FIELDS) if (card[f] !== undefined) out[f] = card[f];
  if (card._junk) { out._isStone = true; out._junk = true; if (card._curseCard) out._curseCard = card._curseCard; }   // r576: junk survives its trip through the deck (r590: and its curse)
  if (typeof climbRecycle === 'function') climbRecycle(card, out);   // r398
  return out;
}

function freshShuffledDeck() {
  // The six-suit mode builds a DESIGNED deck instead of the plain cross product:
  // six suits but only four of each rank, so the deck is ranks x copies and the
  // suit count no longer decides its size. See js/deck-design.js.
  // THE WILDS ARE ADDED AFTER THE MODEL DISPATCH, so every deck shape gets them
  // on the same terms - the plain cross product, the six-suit designed deck and
  // the weighted deck alike. wildCardCount() is the one place the number is
  // decided (and the one place a mode opts out), and it is added to
  // expectedDeckTotal at each of the three sites that write it.
  const _wilds = () => {
    const n = (typeof wildCardCount === 'function') ? wildCardCount() : 0;
    const out = [];
    for (let i = 0; i < n; i++) out.push(stampId({ rank: WILD_RANK, suit: WILD_SUIT }));
    return out;
  };
  const _extra = () => (typeof modeExtraCards === 'function' ? modeExtraCards() : []).map(([r, s]) => stampId({ rank: r, suit: s }));   // r775
  if (typeof lettersOn === 'function' && lettersOn()) return deckShuffle(lettersBuildDeck().concat(_wilds(), _extra()));   // r897: letter tiles
  if (typeof deckDesignActive === 'function' && deckDesignActive()) return deckShuffle(buildDesignedDeck().concat(_wilds(), _extra()));
  const d = [];
  for (const s of ACTIVE_SUITS) for (const r of ACTIVE_RANKS) d.push(stampId({ rank:r, suit:s }));
  return deckShuffle([...d, ..._wilds(), ..._extra()]);
}

function shuffle(arr) {
  for (let i = arr.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}

// Deck order runs on its OWN seeded stream (js/seed.js). shuffle() itself stays
// generic - it is also used to pick Trick options, shop rows and challenge
// columns, and binding it to the deck would let those advance the deck order.
// Only the real deck operations are wrapped, which is what lets a seed promise
// the same cards: an unrelated roll landing between two shuffles can no longer
// change what you draw.
// r897: a Letters run then spreads the vowels through the order (lettersStratify, js/letters.js).
function deckShuffle(arr) {
  return withSeededRng(() => (typeof lettersOn === 'function' && lettersOn()) ? lettersStratify(shuffle(arr)) : shuffle(arr), 'deck');
}

function drawCard() {
  // r647: a dormant Sleight (0 charges, kept by Green Station) is never drawn; it
  // waits in the pile for a charge.
  const _i = drawPile.findIndex(cd => !(typeof sleightDormant === 'function' && sleightDormant(cd)));
  if (_i < 0) return null; // exhausted
  let c = stampId(drawPile.splice(_i, 1)[0]);
  // Famine modifier: bias drawn rank toward low cards. On the deck's stream - it
  // substitutes a drawn card, so it is a deck operation.
  c = withSeededRng(() => maybeFamineDrawSwap(c), 'deck');
  // The Marker boss silently marks one card in every ten. drawCard is the single
  // point every card enters play through, so the count is exact and covers the
  // opening deal and every refill alike (js/boss-effects.js).
  if (typeof bossMarkerConsider === 'function') bossMarkerConsider(c);
  updateDeckHud();
  return c;
}

// Discard action - card goes to BACK of draw pile (re-enters only after every other card seen)
function discardToDrawPile(card) {
  if (!cardCan(card, 'discard')) return;
  // r730: Stacked deals nothing mid-round; a discard is out until the next deal.
  if (typeof stackedActive === 'function' && stackedActive() && !card._isSleight) { discardToPlayed(card); return; }
  // Sleights are consumed on discard (their on_discard effect is fired by the caller
  // with grid position); they are not returned to the draw pile.
  if (card._isSleight) { updateDeckHud(); return; }
  // A temp card evaporates rather than joining the deck (r278). This and
  // discardToPlayed below are the ONLY two ways a card enters a pile, so
  // refusing it in both is the whole of "it exists for this level only" - the
  // level-clear sweep runs discardToPlayed on every cell, which is what makes a
  // temp card disappear when the level ends without anything else sweeping.
  if (card._temp) { updateDeckHud(); return; }
  if (card._nineSpent) { expectedDeckTotal--; updateDeckHud(); cloudNineCheck(); return; }   // Cloud Nine (r539)
  drawPile.push(recycleCard(card)); updateDeckHud();
}

// Scored card - held out until round ends
function discardToPlayed(card) {
  // An INERT sleight (r341) refuses the player's swap/discard gestures, but being
  // played in a hand is its one way off the board - the pile bookkeeping must
  // accept it or the card is deleted from the run when the fall nulls its cell.
  // The cycled copy is a fixed field list, so _inert is dropped and it comes back
  // movable, with whatever charges it still held.
  if (!cardCan(card, 'discard') && !(card && card._isSleight && (card._inert || card.sleightId === 'reflect'))) return;
  // Retake (r647): a card it was played with goes back into the DRAW pile instead.
  const _pile = retakeTakes(card) ? retakePile : playedPile;
  // Sleights cycle back into the deck preserving identity & remaining charges
  // (unless fully consumed, in which case they're dropped; Green Station keeps
  // them, dormant, r647).
  if (card._isSleight) {
    if (card._temp) { updateDeckHud(); return; }   // r841: a temp copy of a Sleight (Franchised v6) is gone when it leaves
    if (card._usesLeft === 'infinite' || card._usesLeft > 0 || (typeof greenStationKeeps === 'function' && greenStationKeeps())) {
      // _faceRank/_faceSuit ride along so a Sleight keeps the same printed card
      // face across a deck cycle (this rebuild is a fixed field list - anything
      // not named here is silently dropped).
      // _faceMark and _playable ride along so a Sleight keeps its printed face -
      // and a tinkered one keeps the identity it was PAID for - across a deck
      // cycle (this rebuild is a fixed field list; anything not named is lost).
      // _adjPlays rides along too (r280): it is an 'adjacent' fixture's progress
      // toward its payout, and the board is discarded through here at the end of
      // EVERY round - so leaving it out silently reset a 1/2 fixture to 0/2 at
      // every round boundary, which is what made the Spectrum fixtures read as
      // firing at random. Measured before the fix: 1 in, undefined out.
      // _whetMult too (r371): Whetstone's banked mult is "permanent", and since
      // it now leaves the board every 90s it would otherwise reset on each lap.
      // _gridSecs (its board clock) is deliberately NOT carried - a fresh lap.
      // r739: a Floater whose own charges are spent leaves the deck as it goes.
      if (card._floater && typeof card._floatLeft === 'number' && card._floatLeft <= 0) { noteMessage(`${SLEIGHT_POOL.find(d => d.id === 'floater')?.name || 'Floater'} is spent`); updateDeckHud(); return; }
      _pile.push({ _isSleight: true, sleightId: card.sleightId, rank: card.rank, suit: card.suit, _id: card._id,
                   _usesLeft: card._usesLeft === 'infinite' ? 'infinite' : Math.max(0, card._usesLeft), _faceMark: card._faceMark, _playable: card._playable,
                   _adjPlays: card._adjPlays || 0, _whetMult: card._whetMult || 0, _drawFired: false,
                   _floater: card._floater || undefined, _floatSeen: card._floatSeen || undefined, _floatLeft: card._floatLeft ?? undefined,
                   _eggValue: card._eggValue || undefined, _loanFrom: card._loanFrom ?? undefined, _suspId: card._suspId || undefined });   // r722 (js/money.js)   // r676: a Floater stays one (js/changing.js)
      updateDeckHud();
    }
    return;
  }
  if (card._temp) { updateDeckHud(); return; }   // see discardToDrawPile (r278)
  if (card._nineSpent) { expectedDeckTotal--; updateDeckHud(); cloudNineCheck(); return; }   // Cloud Nine (r539)
  _pile.push(recycleCard(card)); updateDeckHud();
}

// ── Retake (r647, Sleight) ──────────────────────────────────────────────────
// The cards of a hand played with a Retake (the Retake too) are named here when
// it fires (fireSleightsOnPlay); discardToPlayed, the one door into the played
// pile, sends each of them to a random place in the DRAW pile instead.
let retakeCards = new Set();
function retakeTakes(card) { return !!card && retakeCards.size > 0 && retakeCards.delete(card); }
const retakePile = { push: rec => drawPile.splice(Math.floor(Math.random() * (drawPile.length + 1)), 0, rec) };

// A card's buffs onto another card (r647, the Photocopier): every per-card store
// keyed by cardId, plus the durable fields that ride on the card object. Curses
// and card states are not buffs and stay with the original.
const BUFF_STORES = () => [permPips, permMult, permPipsGrow, permMultGrow, permXPips, permXMult,
                           permRetrig, permTime, permCoins, permFocus, permFodder];
function copyCardBuffs(from, to) {
  const a = cardId(from), b = cardId(to);
  BUFF_STORES().forEach(st => { if (st[a] != null) st[b] = st[a]; });
  ['combined', 'rank2', 'suit2', '_vulturePause', '_whetMult'].forEach(f => { if (from[f] !== undefined) to[f] = from[f]; });
}

// ══════════════════════════════════════════════
// THE BOARD PERSISTS BETWEEN ROUNDS (r332)
// ══════════════════════════════════════════════
// Owner's call. A round used to end by discarding EVERY cell to playedPile and
// dealing a fresh boardful next round, so a card you had spent the run buffing
// was a card you might simply never see again. The board is now a position you
// keep: the same cards come back to the same cells, and only HOLES are filled -
// which is exactly what a grid-size upgrade creates, so a new row or column
// fills with fresh cards at the next round start and nothing else moves.
//
// **The rest of the deck cycle is unchanged.** A card that SCORES still leaves
// the board for playedPile and is replaced by a draw there and then; a card you
// DISCARD still goes to the back of drawPile; flushPlayedDeck() still runs at
// every level-up. So the pile the round generated is still reshuffled back in -
// the only thing that stopped being recycled is the board itself.
//
// Three modes are excluded because they own their board outright and never go
// through the round-end fall: match-3 cascades cards away, Dominoes builds a
// two-cell board of its own, and Poker Squares packs and clears a 5x5 per round.
// The round-winning hand (r371). A hand that SCORES leaves the board through
// removeAndFall('play'), but the goal hand and the boss-winning hand never go
// through it: their cards fly into the preview and gridData keeps holding them
// through the tally (The Pick photographs that board). Before r332 the round-end
// sweep discarded every cell, so nobody noticed; once the board persisted, those
// cards were dealt straight back in at the next round.
//
// So the two goal sites in playHand CAPTURE the hand's cards (objects, never
// cells - the r192 rule), the round-end paths LIFT them off the board by
// identity (liftGoalHand), and startRoundTimer RELEASES them into the played
// pile once the new board has been dealt. Held rather than discarded straight
// away because every level-up flushes the played pile into the draw pile just
// before the refill: discarded at once, a card of the winning hand could be
// dealt straight back into the hole it left. Held, it rejoins the deck at the
// NEXT flush, like any card scored in a round. A cell now holding a different
// card is left alone.
let goalHandCards = null;   // captured at the goal, still on the board
let goalHandHeld = [];      // lifted off the board, not yet back in the deck
function captureGoalHand(cells) {
  goalHandCards = (cells || []).map(([r, c]) => gridData[r]?.[c]).filter(Boolean);
  if (typeof touchUpOnClear === 'function') touchUpOnClear(cells);   // r677: a level is cleared (js/touch-up.js)
  if (typeof moneyOnClear === 'function') moneyOnClear();             // r722: Bonus Structure, Hedge Fund (js/money.js)
  if (typeof crLevelCleared === 'function') crLevelCleared();         // r865: a cleared challenge card is paid before the board goes
}
function liftGoalHand() {
  if (!goalHandCards || !goalHandCards.length) { goalHandCards = null; return 0; }
  const want = new Set(goalHandCards);
  goalHandCards = null;
  let n = 0;
  for (let r = 0; r < gridData.length; r++)
    for (let c = 0; c < (gridData[r] || []).length; c++) {
      const card = gridData[r][c];
      if (card && want.has(card)) { goalHandHeld.push(card); gridData[r][c] = null; n++; }
    }
  return n;
}
function releaseGoalHand() {
  if (!goalHandHeld.length) return;
  const held = goalHandHeld; goalHandHeld = [];
  held.forEach(card => discardToPlayed(card));
  updateDeckHud?.();
}

// r568 (owner): THE BOARD REDEALS BETWEEN ROUNDS. The r332 rule is inverted:
// every card leaves for playedPile at the round's end and the next round deals
// a full board. The KEEPER sleight (js/data/sleights.js) holds it while it is on
// the grid; its `_keepMode` (double-tap cycles it) decides what stays:
//   'both'     everything stays (the r332 board)
//   'cards'    the cards stay, every other Sleight leaves (the Keeper stays)
//   'sleights' the Sleights stay and settle to the bottom of their columns, the cards leave
// boardKeepsCard(card) is the one read at both round-end sweeps (js/interlude.js
// and Flow's survivalDealNext); boardPersists() stays the coarse answer.
function boardKeeper() {
  if (typeof gridData === 'undefined' || !Array.isArray(gridData)) return null;
  for (const row of gridData) for (const cd of (row || [])) if (cd && cd._isSleight && cd.sleightId === 'keeper') return cd;
  return null;
}
const KEEP_MODES = ['both', 'cards', 'sleights'];
// r739: what it may keep grows with its improvements (keeperModeOf); 'none' redeals as if it were not there.
function boardKeepMode() { const k = boardKeeper(); if (!k) return null; const m = typeof keeperModeOf === 'function' ? keeperModeOf(k) : (KEEP_MODES.includes(k._keepMode) ? k._keepMode : 'both'); return m === 'none' ? null : m; }
function boardKeepsCard(card) {
  if (!card) return false;
  if (card._isTrick) return true;
  const m = boardKeepMode();
  if (!m) return false;
  if (card._isSleight) return card.sleightId === 'keeper' || m !== 'cards';
  return m !== 'sleights';
}
function boardPersists() {
  if (typeof ACTIVE_MODE === 'undefined' || !ACTIVE_MODE) return false;
  if (ACTIVE_MODE.match3) return false;
  if (typeof squaresActive === 'function' && squaresActive()) return false;
  return !!boardKeepMode();
}
// With only the Sleights kept they settle to the bottom of their columns, so the
// new cards deal in above them. Voids are skipped like a fall does.
function boardSettleKept() {
  if (boardKeepMode() !== 'sleights') return;
  const voidAt = (r, c) => typeof isCellVoid === 'function' && isCellVoid(r, c);
  for (let c = 0; c < gridCols; c++) {
    const kept = [];
    for (let r = gridRows - 1; r >= 0; r--) { if (gridData[r][c] && !voidAt(r, c)) kept.push(gridData[r][c]); if (!voidAt(r, c)) gridData[r][c] = null; }
    let i = 0;
    for (let r = gridRows - 1; r >= 0 && i < kept.length; r--) { if (voidAt(r, c)) continue; gridData[r][c] = kept[i++]; }
  }
}

// Resize gridData to the live gridRows/gridCols, KEEPING every in-bounds cell.
// A cell that falls outside the new board (Short Staffed, or a grid limit given
// up at a Limit Break) has its card DISCARDED to playedPile rather than dropped:
// before the board persisted, the round-end fall had already banked every card
// and an out-of-bounds cell cost nothing. It is the only card in the game that
// would otherwise leave the run silently.
function conformGridToDims() {
  const out = [];
  for (let r = 0; r < gridRows; r++) {
    out[r] = [];
    for (let c = 0; c < gridCols; c++) out[r][c] = (gridData[r] && gridData[r][c] !== undefined) ? gridData[r][c] : null;
  }
  for (let r = 0; r < gridData.length; r++) {
    for (let c = 0; c < (gridData[r] || []).length; c++) {
      if (r < gridRows && c < gridCols) continue;
      const card = gridData[r][c];
      if (card && !card._isTrick) discardToPlayed(card);
    }
  }
  gridData = out;
}

// Fill only the EMPTY cells of the live board. This is the whole of "a new row
// or column fills with new cards when the round starts" - every other cell
// already holds the card it held last round.
// With too few cards left to fill every hole, the board settles first: every
// column packs down past its holes (voids skipped) and the cards that are left
// fill each column from the bottom, so the empty cells end up at the top.
function fillGridHoles() {
  if (typeof reshuffleClearIfStocked === 'function') reshuffleClearIfStocked();
  let holes = 0;
  for (let r = 0; r < gridRows; r++) {
    if (!gridData[r]) gridData[r] = [];
    for (let c = 0; c < gridCols; c++) if (!gridData[r][c]) holes++;
  }
  if (holes <= drawPile.length) {
    for (let r = 0; r < gridRows; r++)
      for (let c = 0; c < gridCols; c++) if (!gridData[r][c]) gridData[r][c] = drawCard() || null;
    return;
  }
  const _void = (r, c) => (typeof isCellVoid === 'function' && isCellVoid(r, c)) || (typeof cardFixedAt === 'function' && cardFixedAt(r, c));   // r723: a fixed card keeps its cell
  for (let c = 0; c < gridCols; c++) {
    const rows = [];
    for (let r = 0; r < gridRows; r++) if (!_void(r, c)) rows.push(r);
    const cards = rows.map(r => gridData[r][c]).filter(Boolean);
    rows.forEach(r => { gridData[r][c] = null; });
    cards.forEach((card, i) => { gridData[rows[rows.length - cards.length + i]][c] = card; });
    for (let i = rows.length - cards.length - 1; i >= 0; i--) {
      const card = drawCard();
      if (!card) break;
      gridData[rows[i]][c] = card;
    }
  }
}

// At round end: reshuffle played cards back into the draw pile (fresh order)
function flushPlayedDeck() {
  // Reset sleight on_draw flags so they can re-fire when next dealt
  [...drawPile, ...playedPile].forEach(c => { if (c?._isSleight) c._drawFired = false; });
  drawPile = deckShuffle([...drawPile, ...playedPile]);
  playedPile = [];
  updateDeckHud();
}

// ══════════════════════════════════════════════
// GRID INIT
// ══════════════════════════════════════════════
function initGridData() {
  const fullDeck = freshShuffledDeck();
  const cellCount = gridRows * gridCols;
  // First cellCount cards go on the grid, rest go to future deck
  gridData = [];
  for (let r = 0; r < gridRows; r++) {
    gridData[r] = [];
    for (let c = 0; c < gridCols; c++) {
      gridData[r][c] = fullDeck[r*gridCols+c];
    }
  }
  drawPile = fullDeck.slice(cellCount); // remaining cards become the round's draw stack
  playedPile = [];
  if (typeof dragDealSweep === 'function') dragDealSweep();   // r841: a Dragging card is never in the opening deal
}

// Deal a fresh 5×5 grid mid-game, drawing from existing deck pools
function dealGrid() {
  selected = [];
  // Clear existing card DOM elements so render starts fresh
  const gridEl = document.getElementById('grid');
  if (gridEl) gridEl.querySelectorAll('.card[data-card-id], .trick-card').forEach(el => el.remove());
  gridData = [];
  for (let r = 0; r < gridRows; r++) {
    gridData[r] = [];
    for (let c = 0; c < gridCols; c++) {
      gridData[r][c] = drawCard() || null;
    }
  }
}

// ══════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════
function cardPips(rank) {
  // NB: the old `parseInt(rank) || 10` turned Spectrum's 0 card into a 10 -
  // 0 is falsy. Check for a real number instead; classic ranks are unchanged.
  if (typeof lettersOn === 'function' && lettersOn() && lettersIsLetter(rank)) return lettersPips(rank);   // r897: Scrabble value x 2
  if (RANK_PIPS[rank] != null) return RANK_PIPS[rank];
  const n = parseInt(rank);
  return Number.isFinite(n) ? n : 10;
}

function cardKey(rank, suit) { return `${rank}-${suit}`; }

