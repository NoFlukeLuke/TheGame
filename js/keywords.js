// ══════════════════════════════════════════════════════════════════════════
// MECHANIC KEYWORDS - one registry for colour + plain-English definition.
//
// Every keyword that appears in entity text gets a colour (matching the UI where
// there is one to match: pips = the blue PIPS chip, mult = the red MULT chip,
// focus = the purple FOCUS chip) and a short definition.
//
// DEFINITIONS ARE NEVER SHOWN UNASKED (r288). A tooltip colours the words inline
// and carries a + in its corner; the definitions open only when that is pressed.
// Showing them all by default meant a one-line Trick arrived under a rail of six
// cards explaining pips, mult, score, time, play and round - which buries the one
// sentence the player opened the tooltip to read.
//
// `basic: true` is the second half of that: a word so plain that defining it is
// noise even when the rail IS open. It still gets its colour, it just never gets
// a card. See keywordDefsIn below.
//
// `broad: true` (r626) is a third, separate flag for the BUILDS browser: a word
// so common across the catalogue that it is no axis to group or filter by
// (hand: 101 of 286 records; score 65; round 53; time 50; play 34; grid 30).
// It keeps its colour and its basic/defined status; js/builds.js skips it.
//
// The term list was built by scanning every desc in TRICK_POOL / KNACK_POOL /
// SLEIGHT_POOL, not guessed - see the frequency counts in the r143 commit.
// Order matters: multi-word terms are matched before single words, so
// "selection size" wins over "size", and "x pips" wins over "pips".
// ══════════════════════════════════════════════════════════════════════════

const KEYWORD_DEFS = [
  // ── scoring core ──
  { key:'xmult',     cls:'kw-xmult',   terms:['xmult','×mult','x mult','xskill','×skill','x skill'],
    name:'×Mult',    def:'Multiplies your Mult itself, instead of adding to it. Applied after all + Mult.' },
  { key:'xpips',     cls:'kw-xpips',   terms:['xpips','×pips','x pips','xwork','×work','x work'],
    name:'×Pips',    def:'Multiplies the hand’s total Pips, instead of adding to them.' },
  { key:'pips',      cls:'kw-pips',    terms:['pips','pip','work'],
    name:'Pips',     def:'The base points a hand is worth. Final score = Pips × Mult.' },
  { key:'mult',      cls:'kw-mult',    terms:['mult','skill'],
    name:'Mult',     def:'The multiplier applied to Pips. Final score = Pips × Mult.' },
  { key:'focus',     cls:'kw-focus',   terms:['focus'],
    name:'Focus',    def:'The meter beside the grid. It builds as you play and adds a score multiplier; it decays if you stall.' },
  { key:'speed_bonus', cls:'kw-focus', terms:['speed bonus'],
    name:'Speed bonus', def:'Extra Focus for playing a hand quickly after the previous one. It is largest the moment a hand lands and fades over the next few seconds. Pair, Flush of 3 and Flush of 4 earn only half of it.' },
  { key:'score',     cls:'kw-score',   terms:['score'], broad:true, basic:true,
    name:'Score',    def:'Your points this level. Reach the level\'s quota to move on.' },
  { key:'goal',      cls:'kw-score',   terms:['quota','quotas'],
    name:'Quota',     def:'The score you must reach before the clock runs out to finish the level.' },

  // ── economy / resources ──
  { key:'credits',   cls:'kw-credits', terms:['credits','credit','gold'],
    name:'Credits',  def:'The shop currency. Earned from levels, rewards and selling.' },
  { key:'time',      cls:'kw-time',    terms:['seconds','second','time','clock'], broad:true, basic:true,   // r626: 'clock' (46 descriptions) coloured like 'seconds'
    name:'Time',     def:'The level clock. It runs down while you play; at zero the level ends.' },
  { key:'pause',     cls:'kw-pause',   terms:['pause','paused','pauses'],   // r550: its own colour, not the clock's
    name:'Pause',    get def() { return (typeof pauseEndsOnPlay === 'undefined' || pauseEndsOnPlay) ? 'Stops the level clock for a number of seconds. Playing a hand ends every pause; that hand still counts as played while paused.' : 'Freezes the level clock for a moment - you act for free while it is held.'; } },
  { key:'rewind',    cls:'kw-rewind',  terms:['rewind','rewinds','rewound'],
    name:'Rewind',   def:'Moves the clock backward, re-entering time you already spent.' },

  // ── actions ──
  { key:'swap',      cls:'kw-swap',    terms:['swaps','swap','swapped','swapping'],
    name:'Swap',     def:'Trade two adjacent cards’ positions. Each one spends a swap from your stock.',
    live:() => `Stock: ${typeof swaps !== 'undefined' ? swaps : 0}. Swap Limit: ${limits.swaps.current}.` },
  { key:'discard',   cls:'kw-discard', terms:['discards','discard','discarded','discarding'],
    name:'Discard',  def:'Throw selected cards away and draw replacements. Each one spends a discard from your stock.',
    live:() => `Stock: ${typeof discards !== 'undefined' ? discards : 0}. Discard Limit: ${limits.discards.current}.` },
  { key:'play',      cls:'kw-play',    terms:['played','plays','play'], broad:true, basic:true,
    name:'Play',     def:'Submitting a selected hand to score it.' },
  { key:'sell',      cls:'kw-sell',    terms:['sell','sold','sells'],
    name:'Sell',     def:'Trade an owned Trick or Knack back for credits - always less than it cost.' },
  { key:'buy',       cls:'kw-buy',     terms:['buy','bought','buys','purchase'],
    name:'Buy',      def:'Spend credits in the shop. Buying several at once earns a bundle discount.' },
  { key:'draw',      cls:'kw-play',    terms:['draw','draws','drawn'],
    name:'Draw',     def:'Pull a new card from the deck onto the grid.' },
  // r841 (owner): a card condition.
  { key:'eager', cls:'kw-play', terms:['eager'], name:'Eager', def:'Always in the opening deal of a level.' },
  { key:'pinned', cls:'kw-play', terms:['pinned'], name:'Pinned', def:'Played, it stays in its cell.' },
  { key:'mentor', cls:'kw-play', terms:['mentor'], name:'Mentor', def:'Each time it triggers a Trick, it primes that Trick.' },
  { key:'dragging',  cls:'kw-play',    terms:['dragging'],
    name:'Dragging', def:'Never in the opening deal of a level.' },
  // r781 (owner): priming and forced triggers, said once, here.
  { key:'prime',     cls:'kw-replay',  terms:['permaprimed','permaprime','primed','primes','to prime','prime a','prime the','prime your'],
    name:'Prime',    def:'The next time a primed Trick triggers, it triggers again, once for each prime. Then those primes are gone.' },
  { key:'force',     cls:'kw-replay',  terms:['force-triggers','force-trigger','force triggers','force trigger'],
    name:'Force trigger', def:'The Trick triggers once whether or not its condition is met. That sets off its primes.' },
  { key:'retrigger', cls:'kw-replay',  terms:['retrigger','retriggers','replay','replays','replayed'],
    name:'Retrigger',def:'Fire an effect a second time. Retriggered scoring counts fully again.' },

  // ── hand shapes ──
  { key:'run',       cls:'kw-hand',    terms:['runs','run'], basic:true,
    name:'Run',      def:'Cards in consecutive rank order, e.g. 5-6-7. Ace counts high or low.',
    lt:'A word with no repeated letter, e.g. PLAN.' },
  { key:'set',       cls:'kw-hand',    terms:['sets','set'], basic:true,
    name:'Set',      def:'Cards sharing the same rank, e.g. three 8s.',
    lt:'A word with a repeated letter, e.g. TREE.' },
  { key:'flush',     cls:'kw-hand',    terms:['flush'], basic:true,
    name:'Flush',    def:'Cards all of the same suit.',
    lt:'A word whose letters are all one colour. Every letter scores twice.' },
  { key:'pair',      cls:'kw-hand',    terms:['pair'], basic:true,
    name:'Pair',     def:'Two cards of the same rank.' },
  { key:'straight',  cls:'kw-hand',    terms:['straight'], basic:true,
    name:'Straight', def:'Five cards in consecutive rank order.',
    lt:'A five-letter word with no repeated letter.' },
  { key:'streak',    cls:'kw-streak',  terms:['streak','streaks'],
    name:'Streak',   def:'Playing the same hand type repeatedly. Streaks build bonuses and break when you switch.' },
  { key:'hand',      cls:'kw-hand',    terms:['hands','hand'], broad:true, basic:true,
    name:'Hand',     def:'The set of connected cards you select and play together.' },

  // ── board ──
  { key:'selection', cls:'kw-limit',   terms:['hand limit','selection size'],
    name:'Hand Limit', def:'The most cards you can select at once, on the board, the Balance Sheet and in the shop.' },
  { key:'adjacent',  cls:'kw-board',   terms:['adjacent','adjacency','orthogonally'],
    name:'Adjacent', def:'Sharing an edge on the grid - up, down, left or right (not diagonal).' },
  { key:'row',       cls:'kw-board',   terms:['rows','row'], basic:true,
    name:'Row',      def:'A horizontal line of grid cells.' },
  { key:'column',    cls:'kw-board',   terms:['columns','column'], basic:true,
    name:'Column',   def:'A vertical line of grid cells.' },
  { key:'corner',    cls:'kw-board',   terms:['corners','corner'], basic:true,
    name:'Corner',   def:'One of the four cells at the extremes of the grid.' },
  { key:'grid',      cls:'kw-board',   terms:['grid','board'], broad:true, basic:true,
    name:'Grid',     def:'The playing field of cards. Its size is upgradeable.' },
  { key:'deck',      cls:'kw-board',   terms:['deck'], basic:true,
    name:'Deck',     def:'Every card you own. Scored cards return to it and are reshuffled each level.' },
  { key:'suit',      cls:'kw-board',   terms:['suits','suit'], basic:true,
    name:'Suit',     def:'♠ ♥ ♦ ♣. Suits are neutral by default - effects come from entities.' },
  { key:'rank',      cls:'kw-board',   terms:['ranks','rank'], basic:true,
    name:'Rank',     def:'A card’s number or letter, A through K.' },
  { key:'wild',      cls:'kw-wild',    terms:['wild','wildcard'],
    name:'Wild',     def:'Stands in for any rank and/or suit when a hand is detected.',
    lt:'A blank. Stands for any letter. Scores no pips and fires no Tricks.' },

  // ── entities ──
  { key:'trick',     cls:'kw-trick',   terms:['tricks','trick'],
    name:'Trick',    def:'A scoring buff kept in your side tray. You can hold as many as your Trick Limit.' },
  { key:'sleight',   cls:'kw-sleight', terms:['sleights','sleight'],
    name:'Sleight',  def:'A special card that lives in your deck and fires on a condition. Has limited charges.' },
  { key:'knack',     cls:'kw-knack',   terms:['knacks','knack'],
    name:'Knack',    def:'A permanent rule-changer. Always on once owned, never takes a slot on the grid.' },
  { key:'limit',     cls:'kw-limit',   terms:['limits','limit'],
    name:'Limit',    def:'A number that holds for the run: Hand, Row, Column, Swap, Discard, Time, Trick and Focus Limit, and Luck. Raising one is a Limit Break.' },
  { key:'limitbreak', cls:'kw-limit',  terms:['limit breaks','limit break'],
    name:'Limit Break', def:'Any raise of a limit.' },
  { key:'stock',     cls:'kw-limit',   terms:['stock'],
    name:'Stock',    def:'The swaps and discards you have left this level. Each level starts with stock equal to the Swap Limit and the Discard Limit.',
    live:() => `Now: ${typeof swaps !== 'undefined' ? swaps : 0} swaps, ${typeof discards !== 'undefined' ? discards : 0} discards.` },
  { key:'curse',     cls:'kw-bad',     terms:['curse','cursed'],
    name:'Curse',    def:'A penalty attached to a card in your deck until it is cleansed.' },
  { key:'stone',     cls:'kw-bad',     terms:['stone','stones'],
    name:'Stone',    def:'An inert blocker that occupies a grid cell and cannot be played.' },
  { key:'boss',      cls:'kw-bad',     terms:['boss','bosses'],
    name:'Boss',     def:'The level that ends each Act, with a modifier that changes the rules.' },
  // r814: "round" is "level" in every player-facing line; one keyword.
  { key:'level',     cls:'kw-round',   terms:['level','levels'], broad:true,
    name:'Level',    get def() { return (typeof flowActive === 'function' && flowActive())
      ? 'One quota to clear. In Flow the clock runs across the whole quarter, not a level.'
      : 'One quota to clear against the clock. Quotas grow level by level.'; },
    live:() => `You are on level ${level}.` },
  { key:'reward',    cls:'kw-reward',  terms:['reward','rewards'],
    name:'Reward',   def:'The pick-a-tile grid between levels. Skipping the whole grid pays credits instead.' },
  { key:'shop',      cls:'kw-buy',     terms:['shop','mart'],
    name:'Shop',     def:'The LETHE Mart, where credits become Tricks, Sleights, Knacks and Limit upgrades.' },

  // ── rarity (r197) ──
  // One row per tier ID, carrying the words from BOTH ladders (Utilities and
  // Vendors grade differently - see TERMINOLOGY.md). 'plus', 'standard', 'staff'
  // and 'temp' are deliberately NOT terms: they are ordinary English that turns
  // up in descriptions ("plus 5 pips"), and highlighting those as rarities would
  // be worse than not highlighting the tier at all. Those tiers are read from
  // the tile colour instead.
  { key:'common',    cls:'kw-r-common',    terms:['lite'],
    name:'Lite / Temp',          def:'The most frequent rarity (58% of shop rolls).' },
  { key:'rare',      cls:'kw-r-rare',      terms:['contractor'],
    name:'Standard / Contractor', def:'Uncommon rarity (28% of shop rolls).' },
  { key:'epic',      cls:'kw-r-epic',      terms:[],
    name:'Plus / Staff',          def:'Scarce rarity (11% of shop rolls).' },
  { key:'legendary', cls:'kw-r-legendary', terms:['deluxe','executive'],
    name:'Deluxe / Executive',    def:'The scarcest rarity (3% of shop rolls).' },
];

// One flat, pre-sorted alternation. Longest terms first so multi-word and
// x-prefixed keywords win over their shorter substrings.
const _KW_TERMS = KEYWORD_DEFS
  .flatMap(d => d.terms.map(t => ({ t, d })))
  .sort((a, b) => b.t.length - a.t.length);

function _kwEscape(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
const _KW_RE = new RegExp('(?<![\\w-])(' + _KW_TERMS.map(x => _kwEscape(x.t)).join('|') + ')(?![\\w-])', 'gi');
const _KW_BY_TERM = {};
_KW_TERMS.forEach(x => { _KW_BY_TERM[x.t.toLowerCase()] = x.d; });

// Wrap every mechanic keyword in its colour class. Safe on plain text only -
// callers must not pass HTML they care about, since this does not parse tags.
function highlightKeywords(text) {
  if (text == null) return '';
  // Translate to the live vocabulary FIRST, then colour (r198). Descriptions are
  // stored in the gamer wording, so in gamer mode this is a no-op; in corporate
  // it turns "+10 pips" into "+10 work" on the way to the screen. The keyword
  // table carries both vocabularies' terms, so highlighting survives the swap.
  const src = (typeof lexProse === 'function') ? lexProse(text) : String(text);
  return src.replace(_KW_RE, (m) => {
    const d = _KW_BY_TERM[m.toLowerCase()];
    return d ? `<span class="kw ${d.cls}">${m}</span>` : m;
  });
}

// The distinct keywords present in a piece of text, in first-appearance order -
// this is what the tooltip turns into definition boxes.
function keywordsIn(text) {
  if (text == null) return [];
  const seen = new Set(), out = [];
  ((typeof lexProse === 'function') ? lexProse(text) : String(text)).replace(_KW_RE, (m) => {
    const d = _KW_BY_TERM[m.toLowerCase()];
    if (d && !seen.has(d.key)) { seen.add(d.key); out.push(d); }
    return m;
  });
  return out;
}

// The keywords in a piece of text that are WORTH DEFINING - `keywordsIn` minus
// every row flagged `basic` (r288). This is what a tooltip's rail is built from.
//
// It is deliberately NOT the same call as `keywordsIn`: that one answers "which
// mechanics does this text mention", which is a different question and is what
// js/builds.js groups and filters entities by. Grouping the Builds browser by
// "run" is useful; explaining the word "run" to someone holding a poker hand is
// not, and one function cannot mean both.
function keywordDefsIn(text) {
  return keywordsIn(text).filter(d => !d.basic);
}

// ── THE + (r288) ────────────────────────────────────────────────────────────
// Shared markup and wiring, so the three tooltips that show descriptions cannot
// drift into asking differently. A host gets:
//   kwMoreHTML()        the chip, for the tooltip's corner
//   kwDefsHTML(text)    the cards, collapsed until the chip is pressed
//   wireKwMore(root)    one listener, toggling `.kw-open` on the root
// The chip prints + when closed and - when open, and says how many definitions
// are behind it - a + over nothing is a control that does nothing.
// r859 (owner): with an entity id, the + has an ↑ beside it that opens the entity's
// upgrade ladder (upLadderHTML). Both sit in one `.tip-chips` box.
function kwMoreHTML(text, cls = '', id = null) {
  const n = keywordDefsIn(text).length;
  const up = upMoreHTML(id);
  if (!n && !up) return '';
  const kw = n ? `<button class="kw-more ${cls}" aria-label="Show what the highlighted words mean">`
       + `<span class="kw-more-sign">+</span><span class="kw-more-n">${n}</span></button>` : '';
  return `<span class="tip-chips">${up}${kw}</span>`;
}

// ── THE UPGRADE LADDER (r859, owner) ─────────────────────────────────────────
// The ↑ opens a list of what each version does. A version reads once it has been
// reached in a run (improveTierSeen, the Builds rule), or is the one held now; the
// FIRST upgrade (v2) always reads, so a player can tell whether upgrading is worth it.
// Built only when opened: each row applies the tier for a moment and restores it.
function upLadderId(id) {
  if (!id || typeof IMPROVE_PLAN === 'undefined') return null;
  return (IMPROVE_PLAN[id] || (typeof improveStepsFor === 'function' && improveStepsFor(id))) ? id : null;
}
function upMoreHTML(id) {
  if (!upLadderId(id)) return '';
  return `<button class="up-more" data-up-id="${String(id).replace(/"/g, '')}" aria-label="Show its upgrades"><span class="up-more-sign">\u2191</span></button>`;
}
function upDefsShell(id) { return upLadderId(id) ? `<div class="up-defs"></div>` : ''; }
function upLadderHTML(id) {
  const row = () => [typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : [], typeof KNACK_POOL !== 'undefined' ? KNACK_POOL : [],
                     typeof SLEIGHT_POOL !== 'undefined' ? SLEIGHT_POOL : []].map(p => p.find(e => e.id === id)).find(Boolean);
  const had = Object.prototype.hasOwnProperty.call(entityTier, id), was = entityTierOf(id);
  const reveal = typeof devRevealAll !== 'undefined' && devRevealAll;
  const lex = t => (typeof lexProse === 'function') ? lexProse(t) : String(t == null ? '' : t);
  const out = [];
  try {
    const top = improveMaxTier(id);   // r908: a Trick's ladder ends at v5
    for (let t = 0; t <= top; t++) {
      const open = t <= 1 || t <= was || reveal || (typeof improveTierSeen === 'function' && improveTierSeen(id, t));
      if (!open) { out.push(`<div class="up-row up-dim"><b>v${t + 1}</b><span>Not reached yet.</span></div>`); continue; }
      entityTier[id] = t; applyEntityTiers();
      const d = (row() || {}).desc || '';
      const nm = (t === top && typeof V6_NAMES !== 'undefined' && V6_NAMES[id]) ? `<i>${V6_NAMES[id]}.</i> ` : '';
      out.push(`<div class="up-row${t === was ? ' up-now' : ''}"><b>v${t + 1}</b><span>${nm}${highlightKeywords(lex(d))}</span></div>`);
    }
  } finally {
    if (had) entityTier[id] = was; else delete entityTier[id];
    applyEntityTiers();
  }
  return `<div class="up-head">UPGRADES</div>` + out.join('');
}
// A row may carry `live()` - a sentence read off the run as the card is drawn,
// so Swap and Discard state the cap you ACTUALLY have and Level says which one
// you are on. It is a second field rather than a function `def` because `def` is
// the stored, translatable sentence that the Builds browser and any future
// handbook read; only the tooltip wants the live half.
//
// A LIVE READ MAY NEVER BREAK A TOOLTIP, the same rule js/insights.js puts on
// its predicates: it is caught and dropped, so a card missing its live line is
// the worst that can happen.
function kwLiveText(d) {
  if (typeof d.live !== 'function') return '';
  try { return d.live() || ''; } catch (e) { return ''; }
}
// r897: a row's `lt` is what the word means in a Letters run (js/letters.js).
function kwDefBase(d) { return (d.lt && typeof lettersOn === 'function' && lettersOn()) ? d.lt : d.def; }
function kwDefText(d) {
  const extra = kwLiveText(d);
  return kwDefBase(d) + (extra ? ' ' + extra : '');
}
function kwDefsHTML(text) {
  const defs = keywordDefsIn(text);
  if (!defs.length) return '';
  const lex = t => (typeof lexProse === 'function') ? lexProse(t) : String(t == null ? '' : t);
  return `<div class="kw-defs">` + defs.map(d => {
    const live = kwLiveText(d);
    return `<div class="kw-def"><b class="kw ${d.cls}">${lex(d.name)}</b><span>${lex(kwDefBase(d))}`
         + (live ? `<i class="kw-live">${lex(live)}</i>` : '')
         + `</span></div>`;
  }).join('') + `</div>`;
}
// `root` is the element that carries `.kw-open`; `host` is where the chip lives
// (the same element unless the chip and the rail sit in different boxes, which
// is the entity tooltip's case - its rail is a sibling of the card).
function wireKwMore(root, host = root, onToggle) {
  const btn = (host || root)?.querySelector('.kw-more');
  const up = (host || root)?.querySelector('.up-more');
  const kwSign = (open) => { const sg = btn && btn.querySelector('.kw-more-sign'); if (sg) sg.textContent = open ? '−' : '+'; };
  if (btn) {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = root.classList.toggle('kw-open');
      kwSign(open);
      if (open) root.classList.remove('up-open');   // r859: one rail at a time
      if (typeof onToggle === 'function') onToggle(open);
    });
    // The entity tooltip is pointer-events:none in hover mode and the chip is the
    // one part that is not (see css/tooltip.css), so a pointerdown on it would
    // otherwise reach the backdrop/board underneath.
    btn.addEventListener('pointerdown', e => e.stopPropagation());
  }
  if (up) {
    up.addEventListener('click', e => {
      e.stopPropagation();
      const open = root.classList.toggle('up-open');
      if (open) {
        root.classList.remove('kw-open'); kwSign(false);
        const box = root.querySelector('.up-defs');
        if (box) { try { box.innerHTML = upLadderHTML(up.dataset.upId); } catch (err) { box.innerHTML = ''; } }
      }
      if (typeof onToggle === 'function') onToggle(open);
    });
    up.addEventListener('pointerdown', e => e.stopPropagation());
  }
}
