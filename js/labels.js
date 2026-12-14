// ══════════════════════════════════════════════════════════════════════════
// LEXICON (r197 tiers, r198 the two-vocabulary toggle)
//
// The ONE place a code id becomes a word the player reads. See TERMINOLOGY.md.
//
// TWO VOCABULARIES, one switch (Settings -> Display -> Wording):
//   corporate - WORK / SKILL / OUTPUT / QUOTA, Utilities / Vendors / Certs,
//               Lite / Standard / Plus / Deluxe
//   gamer     - PIPS / MULT / SCORE / QUOTA, Tricks / Sleights / Knacks,
//               Common / Rare / Epic / Legendary
//
// The rule that makes all of this cheap: CODE IDS ARE FROZEN. 'epic' stays
// 'epic' in the data pools forever - saves round-trip it and CSS classes are
// built from it. Only the strings in this file change.
//
// NEVER print an id. `tier.toUpperCase()` is how the old vocabulary ended up
// hard-coded across eight screens; every one of them now calls tierLabel().
//
// ENTITY NAMES ARE NOT IN HERE. "Cascade" is content, not vocabulary, and does
// not change with the toggle.
// ══════════════════════════════════════════════════════════════════════════

// Tier ids, low to high. `mythic` was merged into `legendary` in r197 and is no
// longer a valid tier - see TERMINOLOGY.md for the measurement behind that.
const TIER_IDS = ['common', 'rare', 'epic', 'legendary'];

// A tier id that is no longer valid maps onto the one that absorbed it, so an
// old save or a stale data entry still resolves instead of blanking the tile.
const TIER_ALIASES = { mythic: 'legendary' };

const LEXICONS = {
  corporate: {
    label: 'Corporate',
    // HUD labels and headings. Keys are the frozen concept ids.
    terms: {
      pips: 'WORK', mult: 'SKILL', focus: 'FOCUS',
      score: 'OUTPUT', goal: 'QUOTA', credits: 'CREDITS',
    },
    // Category words.
    entities: {
      trick:   { one: 'Utility', many: 'Utilities' },
      inseparable: { one: 'Merger', many: 'Mergers' },
      sleight: { one: 'Vendor',  many: 'Vendors'   },
      knack:   { one: 'Cert',    many: 'Certs'     },
      card:    { one: 'Doc',     many: 'Docs'      },
    },
    // Each entity type grades on its own ladder. They share the colour spine
    // (mint / cyan / purple / magenta) so the ordering is learned once.
    // Certs use two tiers deliberately - the knack pool is 24 common / 24 rare -
    // so epic and legendary fold onto the top word rather than inventing rungs.
    tiers: {
      trick:   { common:'Lite', rare:'Standard',   epic:'Plus',  legendary:'Deluxe'    },
      sleight: { common:'Trial', rare:'Contract', epic:'Retainer', legendary:'Partner' },
      knack:   { common:'Basic', rare:'Advanced',  epic:'Advanced', legendary:'Advanced' },
      _generic:{ common:'Lite', rare:'Standard',   epic:'Plus',  legendary:'Deluxe'    },
    },
    // Word swaps applied to stored prose at DISPLAY time - see lexProse().
    // Only NOUNS that are unambiguous. 'score' is deliberately absent: it is a
    // verb throughout the descriptions ("Runs score +10 pips per card"), and
    // swapping it gives "Runs output +10 work per card".
    prose: [['pips', 'work'], ['pip', 'work'], ['mult', 'skill']],
  },

  gamer: {
    label: 'Gamer',
    terms: {
      pips: 'PIPS', mult: 'MULT', focus: 'FOCUS',
      score: 'SCORE', goal: 'QUOTA', credits: 'COINS',
    },
    entities: {
      trick:   { one: 'Trick',   many: 'Tricks'   },
      inseparable: { one: 'Inseparable', many: 'Inseparables' },
      sleight: { one: 'Sleight', many: 'Sleights' },
      knack:   { one: 'Knack',   many: 'Knacks'   },
      card:    { one: 'Card',    many: 'Cards'    },
    },
    tiers: {
      trick:   { common:'Common', rare:'Rare', epic:'Epic', legendary:'Legendary' },
      sleight: { common:'Common', rare:'Rare', epic:'Epic', legendary:'Legendary' },
      knack:   { common:'Common', rare:'Rare', epic:'Rare', legendary:'Rare'      },
      _generic:{ common:'Common', rare:'Rare', epic:'Epic', legendary:'Legendary' },
    },
    // Stored prose IS the gamer vocabulary, so this side is the identity
    // transform and costs nothing. That is the whole reason descriptions need
    // no data edits and no second copy.
    prose: [],
  },
};

// ── which one is live ───────────────────────────────────────────────────────
// GAMER IS THE RESTING STATE, AND THAT IS A STORY DECISION, NOT A PREFERENCE.
// The Obliviscore already did its job: the work words were relabelled long
// before the run starts, and the corporate vocabulary is what COMES BACK as the
// machine fails. So corporate is no longer a default anything can fall back to -
// it is a state the game has to be moved INTO. See "The two vocabularies" in
// CLAUDE.md.
//
// Read through js/storage.js's shim, so a browser that throws on localStorage
// still gets a working default rather than aborting this file.
// r688 (owner): the credits mark is L¢, Lethe Corp credits. Every price, wallet and
// payout prints it from here, in front of the number: L¢12.
const CREDIT_SYM = 'L¢';
function creditsTxt(n) { return CREDIT_SYM + n; }
// r806 (owner): a figure too big for its box reads in letters from 100,000 up: 100k,
// 346k, 1.2m, 12m, 3.2b. Under that it reads as `small` says (the caller's own style).
// r841 / r842 (owner): letters up the short scale to decillion. k thousand, m million,
// b billion, t trillion, then Qa quadrillion (1e15), Qi quintillion, Sx sextillion,
// Sp septillion, Oc octillion, No nonillion, Dc decillion (1e33). Past decillion, powers of
// ten (1e36, 2.3e40). The LED font prints them upper case (QA, DC...). One table: FMT_BIG_UNITS.
const FMT_BIG_UNITS = ['k', 'm', 'b', 't', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
// r919 (owner): a number on a SCORE CHIP. No decimal places, and letters from 1,000 up with
// no decimals either (1k, 12k, 346k, 2m). Two cases keep a decimal because the whole number
// would say something false: a multiplier under x10 that is not whole (x1.25 would read x1),
// and an amount under 1 (+0.3 would read +0). chipText runs every number in a chip's label
// through it and is called by the one chip builder (ptPlateEl), so no caller formats its own.
function chipNum(n, mul) {
  n = +n || 0;
  const a = Math.abs(n), sg = n < 0 ? '-' : '';
  if (a >= 999.5) {
    let i = 0, v = a / 1000;
    while (v >= 999.5 && i < 40) { v /= 1000; i++; }
    if (i < FMT_BIG_UNITS.length) return sg + Math.round(v) + FMT_BIG_UNITS[i];
    return sg + '1e' + Math.round(Math.log10(a));
  }
  if (mul && a < 10 && a % 1) return sg + Math.round(a * 100) / 100;
  if (a > 0 && a < 1) return sg + Math.round(a * 10) / 10;
  return sg + Math.round(a);
}
function chipText(label) {
  const s = String(label == null ? '' : label), mul = /^\s*[×x]/i.test(s);
  return s.replace(/\d[\d,]*(?:\.\d+)?/g, m => chipNum(parseFloat(m.replace(/,/g, '')), mul));
}
function fmtBig(n, small, sig) {
  n = +n || 0;
  const a = Math.abs(n), sg = n < 0 ? '-' : '';
  if (a < 1e5) return small ? small(n) : String(Math.round(n));
  let i = Math.floor(Math.log10(a) / 3) - 1;   // 0 = k
  // sig 3 (r907, SCORE and QUOTA): three figures, 1.25m / 12.5m / 125m
  const fmt = v => sig === 3 ? (v < 10 ? Math.round(v * 100) / 100 : v < 100 ? Math.round(v * 10) / 10 : Math.round(v))
    : v < 10 ? (Math.round(v * 10) / 10) : Math.round(v);
  let v = fmt(a / Math.pow(1000, i + 1));
  if (v >= 1000) { i++; v = fmt(a / Math.pow(1000, i + 1)); }   // 999.6k reads 1m, not 1000k
  if (i < FMT_BIG_UNITS.length) return sg + v + FMT_BIG_UNITS[i];
  const e = Math.floor(Math.log10(a)); let m = Math.round(a / Math.pow(10, e) * 10) / 10, x = e;
  if (m >= 10) { m = 1; x++; }
  return sg + m + 'e' + x;
}

// r839 (owner: past a trillion SCORE and GOAL broke): the one way SCORE and GOAL print a
// number. Under a trillion every digit with separators (as before); from a trillion up
// fmtBig's short form (1.2t, 640t, 6.4Sx...), the same form PIPS / MULT / the fused
// chip show, so a hand's number does not change shape when it lands in SCORE.
// r907 (owner): letters from a MILLION, to three figures (1.25m, 12.5m, 125m), so the top row
// of the display stops shrinking as scores grow. Under a million every digit, as before.
const SCORE_SHORT_FROM = 1e6;
function scoreTxt(n) { n = +n || 0; return Math.abs(n) >= SCORE_SHORT_FROM ? fmtBig(n, null, 3) : Math.round(n).toLocaleString(); }
// Read a number back from any of those forms ('12,345', '640t', '6.4e20').
function scoreTxtParse(s) {
  s = String(s || '').replace(/[^0-9.a-zA-Z-]/g, '');
  const m = s.match(/^(-?[0-9.]+)(?:[eE](-?\d+)|([a-zA-Z]+))?$/); if (!m) return 0;
  const v = parseFloat(m[1]); if (isNaN(v)) return 0;
  if (m[2] != null) return Math.min(Number.MAX_VALUE, v * Math.pow(10, +m[2]));
  if (!m[3]) return v;
  const i = FMT_BIG_UNITS.findIndex(u => u.toLowerCase() === m[3].toLowerCase());
  return Math.min(Number.MAX_VALUE, i < 0 ? v : v * Math.pow(1000, i + 1));
}

// r721: the inside of a screen's skip key (css/screen-skip.css): pixel triangles drawn as
// rects (a ▶ glyph turns into an emoji on a phone), a bar after them for a skip.
function skipKeyHTML(label, bar) {
  const tri = x => `<rect x="${x}" y="0" width="1" height="7"/><rect x="${x + 1}" y="1" width="1" height="5"/><rect x="${x + 2}" y="2" width="1" height="3"/><rect x="${x + 3}" y="3" width="1" height="1"/>`;
  const w = bar ? 10 : 8;
  return `<svg class="ss-gl" viewBox="0 0 ${w} 7" width="${w}" height="7" shape-rendering="crispEdges" aria-hidden="true">${tri(0)}${tri(4)}${bar ? '<rect x="9" y="0" width="1" height="7"/>' : ''}</svg><span class="ss-lab">${label}</span>`;
}

// r707 (owner): the two path-pick grids have names. Every player-facing mention
// prints from here. DISPLAY STRINGS ONLY: the code ids (`rewardGridMode` 'normal' /
// 'prize', openRewardGrid / openPrizeGrid, the reward-* CSS classes, store keys, the
// handbook and tip ids 'reward_grid' / 'prize_grid') stay frozen. Not part of the
// Wording switch: like COMPANY STORE these are structural corporate labels, the same
// in both vocabularies.
//   reward - the buff / debuff checkerboard after a round (rewardGridMode 'normal')
//   prize  - the all-buff grid after a review or a won challenge round ('prize')
// `noun` is what a sentence puts after the name (a bare adjective would need
// "grid"); a name that is already a noun ("the Balance Sheet") has none.
// r708 (owner): the reward grid is the Balance Sheet (r707's Cost-Benefit).
const GRID_NAMES = {
  reward: { name: 'Balance Sheet',    noun: ''     },
  prize:  { name: 'Benefits Package', noun: ''     },
};
// gridName('reward')                 'Balance Sheet'       (in a sentence)
// gridName('reward', { bare: true }) 'Balance Sheet'       (a title, the HUD; differs only with a noun)
// opts.plural adds an s, opts.caps upper-cases it, opts.a puts 'a' / 'an' in front
// ('A' / 'An' to start a sentence: { a: 'A' }).
function gridName(kind, opts) {
  const o = opts || {}, g = GRID_NAMES[kind] || GRID_NAMES.reward;
  let s = (o.bare || !g.noun) ? g.name : g.name + ' ' + g.noun;
  if (o.plural) s += 's';
  if (o.a) { const art = /^[aeiou]/i.test(s) ? 'an' : 'a'; s = (o.a === 'A' ? art[0].toUpperCase() + art.slice(1) : art) + ' ' + s; }
  return o.caps ? s.toUpperCase() : s;
}

let activeLexicon = 'gamer';
try { const v = localStorage.getItem('lethe.lexicon'); if (LEXICONS[v]) activeLexicon = v; } catch (e) {}

function lexicon() { return LEXICONS[activeLexicon] || LEXICONS.gamer; }

function setLexicon(id) {
  if (!LEXICONS[id]) return activeLexicon;
  activeLexicon = id;
  try { localStorage.setItem('lethe.lexicon', id); } catch (e) {}
  applyLexiconToDOM();
  return activeLexicon;
}

// ── the lookups ─────────────────────────────────────────────────────────────
function tierId(raw) {
  const t = String(raw || '').toLowerCase();
  if (TIER_ALIASES[t]) return TIER_ALIASES[t];
  return TIER_IDS.includes(t) ? t : 'common';
}

// The word for a tier, e.g. tierLabel('trick','epic') -> 'Plus' | 'Epic'.
function tierLabel(type, raw) {
  const t = lexicon().tiers;
  return (t[type] || t._generic)[tierId(raw)];
}

// The single letter stamped on a tile corner. Derived from the LABEL, not from
// the id - 'common' would otherwise stamp C where the player reads "Lite".
function tierInitial(type, raw) { return tierLabel(type, raw).charAt(0).toUpperCase(); }

// The category word. entityLabel('sleight') -> 'Vendor'; plural -> 'Vendors'.
function entityLabel(type, plural) {
  const e = lexicon().entities[type];
  if (!e) return type;
  return plural ? e.many : e.one;
}

// A HUD label / heading, e.g. lexTerm('pips') -> 'WORK' | 'PIPS'.
function lexTerm(key) { return lexicon().terms[key] || String(key).toUpperCase(); }

// ── prose ───────────────────────────────────────────────────────────────────
// Descriptions are STORED in the gamer vocabulary and translated on the way to
// the screen. That is what lets 300-odd mentions of "pips" and "mult" follow the
// toggle with no data edits, no second copy of every description, and no risk of
// the two drifting apart.
const _LEX_PROSE_CACHE = {};
function _lexProseRules() {
  const id = activeLexicon;
  if (_LEX_PROSE_CACHE[id]) return _LEX_PROSE_CACHE[id];
  // Longest first, so 'pips' is consumed before 'pip' can match its stem.
  const rules = lexicon().prose.slice().sort((a, b) => b[0].length - a[0].length)
    .map(([from, to]) => [new RegExp('(?<![\\w-])' + from + '(?![\\w-])', 'gi'), to]);
  return (_LEX_PROSE_CACHE[id] = rules);
}

// Match the case of what was written: PIPS -> WORK, Pips -> Work, pips -> work.
function _matchCase(src, out) {
  if (src === src.toUpperCase() && src !== src.toLowerCase()) return out.toUpperCase();
  if (src[0] === src[0].toUpperCase()) return out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

function lexProse(text) {
  if (text == null) return '';
  let s = String(text);
  for (const [re, to] of _lexProseRules()) s = s.replace(re, m => _matchCase(m, to));
  return s;
}

// A label that may be a plain string OR a function of the live vocabulary.
// Section/tab tables hold a mix - 'EVENTS' never changes, 'TRICKS' does - so
// every consumer resolves through here rather than testing the type inline.
function resolveLabel(v) { return typeof v === 'function' ? v() : v; }

// ── static labels in index.html ─────────────────────────────────────────────
// Anything marked `data-lex="pips"` has its text rewritten on load and whenever
// the toggle flips, so the HUD chips need no per-site update code.
function applyLexiconToDOM() {
  document.querySelectorAll('[data-lex]').forEach(el => {
    el.textContent = lexTerm(el.getAttribute('data-lex'));
  });
  document.querySelectorAll('[data-lex-entity]').forEach(el => {
    const [type, n] = el.getAttribute('data-lex-entity').split(':');
    el.textContent = entityLabel(type, n === 'many').toUpperCase();
  });
  if (typeof renderTrickTray === 'function' && document.getElementById('trick-tray-list')) {
    try { renderTrickTray(); } catch (e) {}
  }
}

// ── r767: how to say a name in another script (owner, r714: the name in its own script,
// the English pronunciation in the tooltip). Keyed by the DISPLAY name, so it shows only
// while that name does (never under UNDISCOVERED) and follows a v6 name. A new name in
// another script adds a row here.
const NAME_SAY = {
  '关系':  'GWAHN-shee',          // Chinese guānxi: connections (Ripple)
  '加油':  'jyah-YOH',            // Chinese jiāyóu: go for it, "add oil" (Wildfire)
  '根回し': 'neh-mah-WAH-shee',    // Japanese nemawashi: lobbying before the meeting (Suggestive)
  '生きがい': 'ee-kee-GAI',        // Japanese ikigai: a reason to get up in the morning (Wellspring)
  '看板':  'KAHN-bahn',           // Japanese kanban: the card on the board (Card Counter)
  '改善':  'KAI-zen',             // Japanese kaizen: continuous improvement (Life Lessons)
  'जुगाड़': 'joo-GAAR',            // Hindi jugaad: a clever fix with what is to hand (Jury-Rig)
  'ध्यान': 'DHYAHN',              // Hindi dhyaan: meditation, focus (Meditation)
};
function nameSay(name) { return (name && NAME_SAY[String(name).trim()]) || ''; }
function nameSayHTML(name, cls) { const s = nameSay(name); return s ? `<div class="${cls || 'name-say'}">say: ${s}</div>` : ''; }
