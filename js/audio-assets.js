// ══════════════════════════════════════════════
// AUDIO ASSETS (r179) - your own files standing in for the coded sounds
// ══════════════════════════════════════════════
// Every sound in the game is a plain top-level `function sfxSomething()`. Top-level
// FUNCTION DECLARATIONS become properties of `window` (top-level `let`/`const` do
// NOT - see the note in js/save.js about the same fact). That is what makes this
// file possible: it can REPLACE window.sfxCoin with a wrapper, and all ~200 bare
// `sfxCoin()` call sites across the engine resolve through the wrapper with no
// edits at any of them.
//
// The wrapper resolves a sound in this order, and stops at the first hit:
//   1. switched off in Settings -> Sound effects            -> play nothing
//   2. sound files are ON and a decoded file exists for it  -> play the file
//   3. a sound PACK is selected and covers this id          -> play the pack's
//   4. otherwise                                            -> the classic coded one
//
// So classic is the floor that always answers. A file that 404s or will not decode
// falls back to the pack, and a pack that does not define an id falls back to
// classic - nothing ever goes silent by accident. See js/audio-packs.js.
//
// LOAD ORDER: this file must come after every file that DEFINES an sfx (audio.js,
// hud.js, match3.js, score-dance.js) and after settings.js (it reads sfxVolume).

// ── The catalog: one row per sound the player can audition or switch off ──
// `fn`   - the global function this row owns
// `args` - what to pass when previewing it (the live game passes its own)
// `id`   - the manifest key, and the localStorage key for the on/off switch
const SFX_CATALOG = [
  // Board
  { id: 'card_select',   fn: 'sfxCardSelect',      group: 'Board',   label: 'Card select' },
  { id: 'card_pop',      fn: 'sfxCardPop',         group: 'Board',   label: 'Card pop',        args: ['♥'] },
  { id: 'flip_shuffle',  fn: 'sfxFlipShuffle',     group: 'Board',   label: 'Cards fly to preview',
    note: 'The riffle that plays as a hand leaves the board.' },
  { id: 'no_swaps',      fn: 'sfxNoSwaps',         group: 'Board',   label: 'Action refused' },
  { id: 'key_click',     fn: 'sfxKeyClick',        group: 'Board',   label: 'Button press', args: ['down'] },
  { id: 'type_tick',     fn: 'sfxTypeTick',        group: 'Board',   label: 'Text blip', args: [0] },
  { id: 'key_release',   fn: 'sfxKeyClick',        group: 'Board',   label: 'Button release', args: ['up'], variantOf: 'key_click' },
  { id: 'print_line',    fn: 'sfxPrintLine',       group: 'Board',   label: 'Notice printing', args: [240] },
  { id: 'print_feed',    fn: 'sfxPrintFeed',       group: 'Board',   label: 'Notice paper feed' },
  { id: 'card_discard',  fn: 'sfxCardDiscard',     group: 'Board',   label: 'Cards discarded' },
  { id: 'card_discard_forced', fn: 'sfxCardDiscard', group: 'Board', label: 'Discard forced on you', args: [true], variantOf: 'card_discard',
    note: 'The Marker boss taking a marked card out of a hand you played.' },

  // Scoring
  { id: 'particle_pip',  fn: 'sfxParticleStep',    group: 'Scoring', label: 'Pip particle',    args: ['pip'] },
  { id: 'particle_mult', fn: 'sfxParticleStep',    group: 'Scoring', label: 'Mult particle',   args: ['mult'], variantOf: 'particle_pip' },
  { id: 'score_tick',    fn: 'sfxScoreTick',       group: 'Scoring', label: 'Score climb tick' },
  // r781 (js/score-sounds.js): the sound of a card or a Trick triggering, in the pair chosen in Settings.
  { id: 'score_card',    fn: 'sfxScoreCard',       group: 'Scoring', label: 'Card triggers' },
  { id: 'score_trick',   fn: 'sfxScoreTrick',      group: 'Scoring', label: 'Trick triggers' },
  { id: 'entity_ping',   fn: 'sfxEntityPing',      group: 'Scoring', label: 'Knack or chance Trick goes off' },
  { id: 'focus_beat',    fn: 'sfxFocusBeat',       group: 'Scoring', label: 'Focus beat' },
  { id: 'pips_combine',  fn: 'sfxPipsCombine',     group: 'Scoring', label: 'Pips go into mult',
    note: 'r804: the PIPS number landing in the MULT tray. Focus landing there is focus_again.' },
  { id: 'focus_again',   fn: 'sfxFocusAgain',      group: 'Scoring', label: 'Focus applies again', args: [1],
    note: 'r571: the multiplier applying a second (third...) time: the beat a tone up per application.' },
  { id: 'overdrive_hit', fn: 'sfxOverdriveHit',    group: 'Scoring', label: 'Overdrive hand',     args: [1],
    note: 'r571: one per hand Overdrive plays, the root a tone up per hand. r773: the hit of every cascade hand (Overdrive, Autopilot, All Hands).' },
  { id: 'cascade_pick',  fn: 'sfxCascadePick',     group: 'Scoring', label: 'Cascade card picked', args: [0],
    note: 'r773 (js/cascade.js): a card picked by Overdrive, Autopilot or All Hands: the card tap and a note a step up per card.' },
  { id: 'cascade_start', fn: 'sfxCascadeStart',    group: 'Scoring', label: 'Cascade starts',
    note: 'r773: the banner that names the cascade before its first hand.' },
  { id: 'hand_scored',   fn: 'sfxHandScored',      group: 'Scoring', label: 'Hand scored',     args: [600] },
  { id: 'bonus_hand',    fn: 'sfxBonusHand',       group: 'Scoring', label: 'Bonus hand ping' },
  { id: 'win_explode',   fn: 'sfxWinExplode',      group: 'Scoring', label: 'Quota blast' },
  { id: 'multi_goal',    fn: 'sfxMultiGoal',       group: 'Scoring', label: 'Multi-goal dings', args: [2] },

  // Focus meter
  { id: 'focus_pop',     fn: 'sfxFocusNodePop',    group: 'Focus',   label: 'Focus node pops' },
  { id: 'focus_drop',    fn: 'sfxFocusNodeDrop',   group: 'Focus',   label: 'Focus node falls' },

  // Round flow
  { id: 'round_start',   fn: 'sfxRoundStart',      group: 'Round',   label: 'Round starts' },
  { id: 'countdown',     fn: 'sfxCountdown321',    group: 'Round',   label: 'Countdown 3-2-1' },
  { id: 'success',       fn: 'sfxSuccess',         group: 'Round',   label: 'Success chime' },
  { id: 'victory',       fn: 'sfxVictory',         group: 'Round',   label: 'Victory fanfare' },
  { id: 'boss_fanfare',  fn: 'sfxBossFanfare',     group: 'Round',   label: 'Boss passed (Flow)' },
  { id: 'level_up',      fn: 'sfxLevelUp',         group: 'Round',   label: 'Level up' },
  // ONE ROW, NOT A PAIR. A variantOf row is matched on args[0] and then looked
  // up in the pack BY ITS OWN ID - so a `reward_count_up` row would have sent
  // exactly the bumps at that step number to the CLASSIC sound in every pack
  // while the rest played the pack's. The step is a parameter of one sound, the
  // way heartbeat's gain is, not a second sound.
  { id: 'reward_count',  fn: 'sfxRewardCount',     group: 'Round',   label: 'Reward counter', args: [2],
    note: 'The QUOTA CLEARED x N card that holds the tally when a level-up pays more than one reward. Climbs a tone per extra reward.' },
  { id: 'heartbeat',     fn: 'sfxHeartbeat',       group: 'Round',   label: 'Heartbeat (boss approach)' },

  // Economy
  { id: 'coin',          fn: 'sfxCoin',            group: 'Economy', label: 'Coin' },
  { id: 'dice_throw',    fn: 'sfxDiceThrow',       group: 'Economy', label: 'Dice throw' },
  { id: 'coin_flick',    fn: 'sfxCoinFlick',       group: 'Economy', label: 'Coin flip: the flick' },
  { id: 'coin_hit',      fn: 'sfxCoinHit',         group: 'Economy', label: 'Coin flip: a hit on the table', args: [0.9] },
  { id: 'coin_settle',   fn: 'sfxCoinSettle',      group: 'Economy', label: 'Coin flip: rattles to rest' },
  { id: 'slot_tick',     fn: 'sfxSlotTick',        group: 'Economy', label: 'Slot reel: a symbol passes', args: [0.6] },
  { id: 'slot_stop',     fn: 'sfxSlotStop',        group: 'Economy', label: 'Slot reel: stops', args: [1] },
  { id: 'payout_coin',   fn: 'sfxPayoutCoin',      group: 'Economy', label: 'Payout coin', args: [3, 6],
    note: 'The payout count-up. Settings -> Audio -> Payout coin picks which (js/coin-sounds.js).' },
  { id: 'sale',          fn: 'sfxSale',            group: 'Economy', label: 'Sale: cha-ching' },
  { id: 'shop_open',     fn: 'sfxShopOpen',        group: 'Economy', label: 'Shop opens' },
  { id: 'reward_good',   fn: 'sfxRewardGood',      group: 'Economy', label: 'Reward - good' },
  { id: 'reward_bad',    fn: 'sfxRewardBad',       group: 'Economy', label: 'Reward - bad' },
  { id: 'reward_reveal', fn: 'sfxRewardReveal',    group: 'Economy', label: 'Reward - reveal' },
  { id: 'reward_select', fn: 'sfxRewardSelect',    group: 'Economy', label: 'Reward - tile picked' },
  { id: 'reward_taken',  fn: 'sfxRewardTaken',     group: 'Economy', label: 'Reward - taken', note: 'A pick is confirmed and the board leaves.' },

  // Challenges
  { id: 'chal_appear',   fn: 'sfxChallengeAppear', group: 'Challenge', label: 'Challenge appears' },
  { id: 'chal_win',      fn: 'sfxChallengeWin',    group: 'Challenge', label: 'Challenge won' },
  { id: 'chal_fail',     fn: 'sfxChallengeFail',   group: 'Challenge', label: 'Challenge failed' },
  { id: 'chal_warn',     fn: 'sfxChallengeWarn',   group: 'Challenge', label: 'Challenge cell pulses', note: 'A cell starts to pulse; a challenge card is coming.' },
  { id: 'chal_land',     fn: 'sfxChallengeLand',   group: 'Challenge', label: 'Challenge card drops in' },
  { id: 'chal_slap',     fn: 'sfxChallengeSlap',   group: 'Challenge', label: 'Challenge: hand counted' },
  { id: 'chal_tap',      fn: 'sfxChallengeTap',    group: 'Challenge', label: 'Challenge: touching hand' },
  { id: 'chal_thud',     fn: 'sfxChallengeThud',   group: 'Challenge', label: 'Challenge: fall or hit' },
  { id: 'chal_solve',    fn: 'sfxChallengeSolve',  group: 'Challenge', label: 'Challenge card solved' },
  { id: 'chal_expire',   fn: 'sfxChallengeExpire', group: 'Challenge', label: 'Challenge card failed' },
  { id: 'chal_pen_fire', fn: 'sfxChallengePenaltyFire', group: 'Challenge', label: 'Challenge penalty leaves the card' },
  { id: 'chal_penalty',  fn: 'sfxChallengePenalty', group: 'Challenge', label: 'Challenge penalty lands', note: 'One per cost (seconds, credits, reward), each lower than the last.' },
  { id: 'chal_tick',     fn: 'sfxChallengeTick',   group: 'Challenge', label: 'Challenge: last seconds' },
  { id: 'chal_clear',    fn: 'sfxChallengeClear',  group: 'Challenge', label: 'Challenge tier cleared' },
  { id: 'chal_raise',    fn: 'sfxChallengeRaise',  group: 'Challenge', label: 'Challenge raised a tier' },
  { id: 'chal_dodge',    fn: 'sfxChallengeDodge',  group: 'Challenge', label: 'Challenge refused', note: 'The marked card was discarded before the challenge card landed.' },

  { id: 'quota_open',    fn: 'sfxQuotaOpen',       group: 'Level types', label: 'Line Quotas: round opens' },
  { id: 'quota_sweep',   fn: 'sfxQuotaSweep',      group: 'Level types', label: 'Line Quotas: a line draws on' },
  { id: 'quota_line',    fn: 'sfxQuotaLine',       group: 'Level types', label: 'Line Quotas: a line filled' },
  { id: 'quota_all',     fn: 'sfxQuotaAll',        group: 'Level types', label: 'Line Quotas: every line filled' },

  // Time
  // These three were NOT in the catalog before r234, which meant they could not
  // be switched off, could not be auditioned, had no mixer bus and could never be
  // covered by a pack: they played the classic version in every pack, forever.
  { id: 'clock_tick',    fn: 'sfxClockTick',       group: 'Time',    label: 'Clock tick',
    note: 'Once per heartbeat wave for a whole round, so it sits at the very bottom of the mix.' },
  { id: 'tick_tock',     fn: 'sfxTickTock',        group: 'Time',    label: 'Clock frozen' },
  { id: 'rewind',        fn: 'sfxRewind',          group: 'Time',    label: 'Time rewound' },
  { id: 'boss_jump',     fn: 'sfxBossJump',        group: 'Time',    label: 'Skip to the boss', args: [2.4] },

  // Match-3
  { id: 'm3_match',      fn: 'sfxMatch3Match',     group: 'Match-3', label: 'Match found',  args: [1] },
  { id: 'm3_pop',        fn: 'sfxMatch3Pop',       group: 'Match-3', label: 'Match pops',   args: [1] },
  { id: 'm3_combo',      fn: 'sfxMatch3Combo',     group: 'Match-3', label: 'Cascade combo', args: [3] },
];

function sfxCatalogEntry(id) { return SFX_CATALOG.find(s => s.id === id); }

// The mixer is a separate file; if it ever fails to load, sounds still play -
// they just all land on the destination at full trim, which is exactly the
// pre-r191 behaviour.
if (typeof sfxWithMixId !== 'function') { window.sfxWithMixId = (id, fn) => fn(); }
if (typeof sfxOut !== 'function') { window.sfxOut = (ctx) => (ctx || getAudioCtx()).destination; }

// ══ Preferences (per-sound on/off, per-track on/off, shuffle) ══
// Kept apart from SETTINGS so the settings screen stays a flat list of rows and
// this can be an open-ended map of ids.
const AUDIO_PREFS_KEY = 'lethe.audio.v1';
let AUDIO_PREFS = { sfxOff: {}, trackOff: {}, shuffle: false, musicOn: true };

function loadAudioPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(AUDIO_PREFS_KEY) || '{}') || {};
    AUDIO_PREFS = Object.assign({ sfxOff: {}, trackOff: {}, shuffle: false, musicOn: true }, raw);
    AUDIO_PREFS.sfxOff = AUDIO_PREFS.sfxOff || {};
    AUDIO_PREFS.trackOff = AUDIO_PREFS.trackOff || {};
  } catch (e) { /* storage.js already guarantees this cannot throw, but be safe */ }
}
function saveAudioPrefs() {
  try { localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(AUDIO_PREFS)); } catch (e) {}
}
loadAudioPrefs();

function sfxIsOn(id) { return !AUDIO_PREFS.sfxOff[id]; }

// ── Which of the three sources answers for an id ──
// Both read SETTINGS (js/settings.js) so the choice persists with every other
// player option rather than in a second store.
function sfxUseFiles() { return SETTINGS.useSoundFiles !== false; }
// An id that names no live pack falls back to the default rather than to
// 'classic'. A save from before r234 holds 'classic', 'onebit' or 'slot', none of
// which exist now, and silently handing such a player the thin coded set is the
// one outcome the pack replacement was meant to prevent.
function sfxPackId() {
  const fallback = (typeof SFX_PACK_DEFAULT !== 'undefined') ? SFX_PACK_DEFAULT : 'classic';
  const id = SETTINGS.sfxPack || fallback;
  return (typeof SFX_PACKS !== 'undefined' && SFX_PACKS[id]) ? id : fallback;
}

function sfxPackImpl(id) {
  const p = (typeof SFX_PACKS !== 'undefined') && SFX_PACKS[sfxPackId()];
  return (p && typeof p[id] === 'function') ? p[id] : null;
}

// What this id will actually play right now: 'file' | a pack id | 'classic'.
// The sound board badges every row with it.
function sfxSourceFor(id) {
  if (sfxUseFiles() && sfxFileFor(id)) return 'file';
  return sfxPackImpl(id) ? sfxPackId() : 'classic';
}
function setSfxOn(id, on) {
  if (on) delete AUDIO_PREFS.sfxOff[id]; else AUDIO_PREFS.sfxOff[id] = true;
  saveAudioPrefs();
}

// ══ Sample loading ══
// Decoded once, cached by path. `null` = tried and failed (never retried, and the
// coded sound takes over permanently for that id).
const _sfxBuffers = {};      // path -> AudioBuffer | null | Promise
const _sfxWarned = {};

function sfxFileFor(id) {
  const m = (typeof AUDIO_MANIFEST !== 'undefined' && AUDIO_MANIFEST.sfx) || {};
  return m[id] || null;
}

function loadSfxBuffer(path) {
  if (path in _sfxBuffers) return _sfxBuffers[path];
  const p = fetch(path)
    .then(r => { if (!r.ok) throw new Error(r.status + ' ' + path); return r.arrayBuffer(); })
    .then(buf => getAudioCtx().decodeAudioData(buf))
    .then(decoded => { _sfxBuffers[path] = decoded; return decoded; })
    .catch(err => {
      _sfxBuffers[path] = null;
      if (!_sfxWarned[path]) { _sfxWarned[path] = true; console.warn('[audio] could not load', path, '- using the coded sound instead.', err.message); }
      return null;
    });
  _sfxBuffers[path] = p;
  return p;
}

// Warm the cache for everything listed, so the first play is not a download.
// Called on the first user gesture (which is also when the AudioContext unlocks).
let _sfxPrewarmed = false;
function prewarmSfxSamples() {
  if (_sfxPrewarmed) return;
  _sfxPrewarmed = true;
  const m = (typeof AUDIO_MANIFEST !== 'undefined' && AUDIO_MANIFEST.sfx) || {};
  Object.keys(m).forEach(id => loadSfxBuffer(m[id]));
}

// Play a decoded buffer through the same duck bus the coded sounds use, so
// heartbeat ducking and master volume behave identically either way.
function playSfxBuffer(buf, gain = 1) {
  const g = gain * sfxVolume();
  if (!buf || g <= 0) return;
  const ctx = getAudioCtx();
  const src = ctx.createBufferSource();
  const env = ctx.createGain();
  env.gain.value = g;
  src.buffer = buf;
  src.connect(env);
  env.connect(sfxOut(ctx));
  src.start();
}

// True if this id has a usable file RIGHT NOW (decoded and cached). A listed file
// that has not finished decoding yet plays the coded sound for that one call -
// which is why prewarm exists.
function sfxSampleReady(id) {
  const path = sfxFileFor(id);
  if (!path) return null;
  const b = _sfxBuffers[path];
  if (b && typeof b.duration === 'number') return b;
  if (!(path in _sfxBuffers)) loadSfxBuffer(path);
  return null;
}

// ══ The override install ══
// One wrapper per catalog row. `variantOf` rows (the pip/mult particle pair share
// one function) do not get their own wrapper - the base row's wrapper reads the
// argument and picks the right id.
function installSfxOverrides() {
  const byFn = {};
  SFX_CATALOG.forEach(e => { (byFn[e.fn] = byFn[e.fn] || []).push(e); });

  Object.keys(byFn).forEach(fnName => {
    const orig = window[fnName];
    if (typeof orig !== 'function') { console.warn('[audio] no such sound function:', fnName); return; }
    const rows = byFn[fnName];
    window[fnName] = function (...args) {
      // Which catalog row is this call? With one row it is that row; with several
      // (the particle pair) the first argument selects it.
      let row = rows[0];
      if (rows.length > 1) {
        const hit = rows.find(r => r.args && String(r.args[0]) === String(args[0]));
        if (hit) row = hit;
      }
      if (!sfxIsOn(row.id)) return;
      // Voice limits first: a call the mixer refuses never reaches the graph at
      // all, so a refused sound costs nothing (js/audio-mixer.js).
      if (typeof sfxMixAllow === 'function' && !sfxMixAllow(row.id)) return;
      // Everything below runs with row.id as the current sound, which is what
      // puts its voices on the right bus and applies its trim.
      return sfxWithMixId(row.id, () => {
        if (typeof sfxDuckFor === 'function') sfxDuckFor(row.id);
        if (typeof sfxMixHold === 'function') sfxMixHold(row.id);
        if (sfxUseFiles()) {
          const buf = sfxSampleReady(row.id);
          if (buf) return playSfxBuffer(buf);
        }
        const packFn = sfxPackImpl(row.id);
        if (packFn) { try { return packFn.apply(this, args); } catch (e) { /* fall through to classic */ } }
        return orig.apply(this, args);
      });
    };
    window[fnName]._coded = orig;   // the audition button needs the original
  });
}
installSfxOverrides();

// Audition one sound from the Settings board. Plays whatever is LIVE for that id
// so the board is a true preview, and ignores only the on/off switch - you are
// asking to hear it. Volume and mute still apply.
function sfxAudition(id) {
  const e = sfxCatalogEntry(id);
  if (!e) return;
  if (typeof sfxMixResetLimits === 'function') sfxMixResetLimits();
  return sfxWithMixId(id, () => _sfxAuditionInner(e, id));
}
function _sfxAuditionInner(e, id) {
  if (sfxUseFiles()) {
    const buf = sfxSampleReady(id);
    if (buf) { playSfxBuffer(buf); return; }
  }
  const packFn = sfxPackImpl(id);
  if (packFn) { try { packFn.apply(null, e.args || []); return; } catch (err) {} }
  const fn = window[e.fn];
  const coded = (fn && fn._coded) || fn;
  if (typeof coded === 'function') { try { coded.apply(null, e.args || []); } catch (err) {} }
}

// Is a file LISTED for this id (regardless of whether files are switched on)?
function sfxUsesFile(id) { return !!sfxFileFor(id); }
