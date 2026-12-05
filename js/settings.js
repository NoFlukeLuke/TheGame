// ══════════════════════════════════════════════
// SETTINGS (r155) - the player-facing options screen
// ══════════════════════════════════════════════
// Distinct from the DEV panel (which stays the developer/debug surface). Every
// option is one entry in SETTINGS_DEF, so adding a new one is a single line:
//   { id, label, hint, type: 'toggle'|'slider'|'select', default, apply(v) }
// Values persist in localStorage and are re-applied on load.

const SETTINGS_KEY = 'lethe.settings.v1';
let SETTINGS = {};

const SETTINGS_DEF = [
  // ── Help ── (r280) FIRST on purpose: a player who opens Settings looking for
  // an explanation should not have to scroll past the volume sliders to find one.
  // The handbook is js/info-hub.js; the tips are js/insights.js. `tips` is a
  // plain stored setting and NOTHING ELSE PERSISTS IT - insightsOn() reads this
  // row live. A module keeping its own copy of a settings-backed flag is the
  // r244 payout-pick trap: loadSettings applies every row's stored value OR its
  // default at boot, so a second store gets stamped back over on the next load.
  // r728: the difficulty tier is chosen on each mode's card in the carousel (js/menu.js), not here.
  { group: 'Help', id: 'handbook', type: 'action',
    label: 'Handbook', hint: 'How everything works, in more detail than the game stops to explain.',
    buttons: () => [{ label: 'Open the handbook', fn: 'openInfoHubFromSettings()', primary: true }] },
  // r471: everything the log saw, on the clipboard (js/bug-report.js).
  { group: 'Help', id: 'bugReport', type: 'action',
    label: 'Bug report', hint: 'Copies a record of what just happened in the game. Paste it into a message to the developer.',
    buttons: () => [{ label: 'Copy bug report', fn: 'settingsCopyBugReport(this)' }] },
  { group: 'Help', id: 'tips', label: 'Tips',
    hint: 'A one-line note the first time something new turns up. Each one shows once, ever, and never blocks play.',
    type: 'toggle', default: true },
  { group: 'Help', id: 'walkthrough', label: 'First-run walkthrough',
    hint: 'The first time you play a mode, it explains itself as you go. Each mode gets one.',
    type: 'toggle', default: true },
  { group: 'Help', id: 'walkthroughReset', type: 'action', label: '', hint: '',
    buttons: () => [{ label: 'Play the walkthroughs again',
                      fn: 'resetWalkthroughs(); renderSettings();',
                      disabled: (typeof modesStarted === 'undefined') || modesStarted.size === 0 }] },
  { group: 'Help', id: 'tipsReset', type: 'action', label: '', hint: '',
    buttons: () => {
      const n = (typeof insightsSeenCount === 'function') ? insightsSeenCount() : 0;
      return [{ label: n ? `Show all tips again (${n} seen)` : 'Show all tips again',
                fn: 'resetInsights(); renderSettings();', disabled: !n }];
    } },

  // ── Audio ──
  // Three volumes, not one: master scales both buses, and music/effects set the
  // balance between them. Every sound multiplies by sfxVolume(), music by
  // musicVolume(); both fold in `muted` so the toggle needs no separate wiring.
  { group: 'Audio', id: 'muted', label: 'Mute all sound', hint: 'Silences music and effects.',
    type: 'toggle', default: false },
  { group: 'Audio', id: 'volume', label: 'Master volume', hint: 'Scales everything below.',
    type: 'slider', min: 0, max: 100, step: 5, default: 100, unit: '%' },
  { group: 'Audio', id: 'musicVolume', label: 'Music', hint: 'Background tracks from assets/music/.',
    type: 'slider', min: 0, max: 100, step: 5, default: 60, unit: '%',
    apply: () => { if (typeof applyMusicVolume === 'function') applyMusicVolume(); } },
  { group: 'Audio', id: 'sfxVolumePct', label: 'Sound effects', hint: 'Cards, coins, scoring, bosses.',
    type: 'slider', min: 0, max: 100, step: 5, default: 100, unit: '%' },
  // r694: the clock ramp (js/music.js). Read there every tick; nothing to apply.
  // r824: the small speaker every track plays through (js/music.js, MUSIC_SPEAKER).
  { group: 'Audio', id: 'musicSpeaker', label: 'Music speaker',
    hint: 'Small speaker plays the music through a cheap cabinet speaker: thin bass, soft top. Off plays the recordings as they are.',
    type: 'select', default: 'on', options: [['on', 'Small speaker'], ['off', 'Off']],
    apply: () => { if (typeof musicSpeakerApply === 'function') musicSpeakerApply(); } },
  // r830: the level's end (js/music.js, MUSIC_EDGE). Read every tick; routing may be needed.
  { group: 'Audio', id: 'musicEdge', label: 'Music at the level\'s end',
    hint: () => `In the last ${(typeof MUSIC_EDGE !== 'undefined' ? MUSIC_EDGE.warbleFrom : 45)} seconds the music warbles like a worn tape, worse as the clock runs down. Ticks adds a clock ticking under it from ${(typeof MUSIC_EDGE !== 'undefined' ? MUSIC_EDGE.tickFrom : 30)} seconds, twice as fast in the last ${(typeof MUSIC_EDGE !== 'undefined' ? MUSIC_EDGE.fastFrom : 10)}.`,
    type: 'select', default: 'both', options: [['both', 'Warble and ticks'], ['warble', 'Warble'], ['off', 'Off']],
    apply: () => { if (typeof musicSpeakerApply === 'function') musicSpeakerApply(); } },
  { group: 'Audio', id: 'musicClock', label: 'Music follows the clock',
    hint: () => `In a run the track plays faster as the level clock runs down, up to ${(typeof MUSIC_CLOCK !== 'undefined' ? MUSIC_CLOCK.max : 1.65)}x at 0:00. Tempo keeps the key. Tape lets the pitch rise with it.`,
    type: 'select', default: 'tempo', options: [['off', 'Off'], ['tempo', 'Tempo'], ['tape', 'Tape']] },
  // r721: the payout's coin (js/coin-sounds.js). Read at every coin; a change plays it.
  { group: 'Audio', id: 'payoutCoin', label: 'Payout coin',
    hint: 'The coin you hear as the payout counts up.',
    type: 'select', default: (typeof PAYOUT_COIN_DEFAULT !== 'undefined') ? PAYOUT_COIN_DEFAULT : 'pack',
    options: (typeof payoutCoinOptions === 'function') ? payoutCoinOptions() : [['pack', 'Pack coin']],
    apply: () => { if (typeof sfxPayoutCoin === 'function' && navigator.userActivation && navigator.userActivation.isActive) sfxPayoutCoin(2, 3); } },
  // r781: the scoring sounds (js/score-sounds.js). Read at every trigger; a change plays the pair.
  { group: 'Audio', id: 'scoreSounds', label: 'Scoring sounds',
    hint: 'What a card and a Trick sound like when they trigger.',
    type: 'select', default: (typeof SCORE_SET_DEFAULT !== 'undefined') ? SCORE_SET_DEFAULT : 'pack',
    options: (typeof scoreSetOptions === 'function') ? scoreSetOptions() : [['pack', 'Sound pack']],
    apply: () => { if (typeof scoreSetDemo === 'function' && navigator.userActivation && navigator.userActivation.isActive) scoreSetDemo(); } },
  // Sound source (r186). Files beat packs beat classic - see the resolution order
  // in js/audio-assets.js. Both rows are read there rather than applied from here,
  // so there is no `apply` to keep in step.
  // OFF by default since r234. Files beat packs, and the six ids listed in
  // AUDIO_MANIFEST are the most frequent board sounds in the game, so leaving this
  // on meant a pack was never heard where it is heard most. The files are still
  // there and this switch still brings them back.
  { group: 'Audio', id: 'useSoundFiles', label: 'Use my sound files',
    hint: 'Play the files in assets/sfx/ where one is listed for a sound. Off means every sound is generated in code.',
    type: 'toggle', default: false },
  { group: 'Audio', id: 'sfxPack', label: 'Sound pack',
    hint: 'Which coded sounds to use - for every effect, and for anything a file does not cover.',
    type: 'select',
    default: (typeof SFX_PACK_DEFAULT !== 'undefined') ? SFX_PACK_DEFAULT : 'classic',
    options: (typeof SFX_PACK_LIST !== 'undefined')
      ? SFX_PACK_LIST.map(([id, name]) => [id, name])
      : [['classic', 'Classic']] },
  // The two boards live in their own pop-ups (js/audio-menu.js): a flat settings
  // list cannot hold 30 auditionable sounds without becoming the whole screen.
  { group: 'Audio', id: 'audioBoards', type: 'action', label: '', hint: '',
    buttons: () => [
      { label: 'Sound effects', fn: 'openSfxBoard()' },
      { label: 'Music playlist', fn: 'openPlaylist()' },
    ] },

  // ── Motion ──
  // NOTE: dncSpeed is `isGoalHand ? 1 : DANCE_CFG.norm`, so this deliberately does
  // not rush the goal-clearing finale - only ordinary scoring hands.
  // A slider rather than four presets (r197): now that every Trick pays out at its
  // own moment, a loaded tray has many more beats than a bare one, and how fast a
  // player wants to watch them is personal and changes as a run goes on. 1 is as
  // authored; 16 is "I know what these do, get on with it". Each beat also runs 5%
  // quicker than the last within a hand (DANCE_CFG.beatAccel), so the ramp handles
  // long hands on its own and this stays a preference rather than a chore.
  // r691 (owner): one speed for EVERYTHING that animates (the tally, the card looks, the
  // fly to the preview, the fall, a reward landing in its tray), and the default is slow so
  // a new player sees what happens. 2 is the default; what the old slider called 1 is 2 now,
  // so the scale is halved on the way in: DANCE_CFG.norm = v / 2, animSlow() = 2 / v.
  // r861 (owner): the row is the SCORING speed only (the tally, the chips, the fuse). Everything
  // else, the fly to the preview included (r862), runs at one fixed speed (animSpeedMult).
  { group: 'Motion', id: 'animSpeed', label: 'Scoring speed',
    hint: 'How fast a hand scores: triggers, chips and the total. Everything else, cards flying to the preview included, runs at one fixed speed. Higher is faster.',
    type: 'select', default: '2',
    options: [['0.5', '0.5x'], ['1', '1x'], ['2', '2x'], ['4', '4x'], ['6', '6x'], ['8', '8x']],
    apply: v => { const n = parseFloat(v); if (typeof DANCE_CFG !== 'undefined' && isFinite(n) && n > 0) DANCE_CFG.norm = n / 2; } },
  { group: 'Motion', id: 'reducedMotion', label: 'Reduced motion', hint: 'Cuts drifting, shaking and idle flourishes. Scoring still animates.',
    type: 'toggle', default: false,
    apply: v => document.body.classList.toggle('reduced-motion', !!v) },
  // r721 (owner): the screen that plays when a Trick is first taken, improved, or two
  // Tricks fuse (js/improve-anim.js iaOff reads this). On by default; r717 shipped it off as
  // `trickAnims`, so the id is new and a stored r717 false is not carried over.
  { group: 'Motion', id: 'trickScreens', label: 'Trick screens',
    hint: 'The screen that names a Trick the first time you take it, shows an upgrade, or fuses two Tricks. Off: they happen at once.',
    type: 'toggle', default: true },
  { group: 'Motion', id: 'noShake', label: 'No screen shake', hint: 'Disables impact shake on big scores and boss hits.',
    type: 'toggle', default: false,
    apply: v => document.body.classList.toggle('no-shake', !!v) },

  // ── Skip ── (r380) Owner: "add a setting in settings to skip transitions.
  // maybe have a whole tab for things you can skip. scoring animations,
  // transitions, payouts, think through other things like this that take time
  // without mechanical progression." Every row is read LIVE through skipOn(),
  // at the one place that thing starts, so none of them needs an apply.
  // Nothing here changes a number - a skipped animation lands exactly what the
  // full one would have.
  { group: 'Skip', id: 'skipTransitions', label: 'Screen transitions',
    hint: 'The beat and the card explosion between reward screens, the 3-2-1 back into a Flow level, and the channel flicker.',
    type: 'toggle', default: false },
  { group: 'Skip', id: 'skipScoring', label: 'Scoring animations',
    hint: 'Every hand tallies at skip speed. The same numbers land in the same order.',
    type: 'toggle', default: false },
  { group: 'Skip', id: 'skipFinale', label: 'Level-winning finale',
    hint: 'The hand that clears the quota skips its jitter and explosion, as if you pressed SKIP.',
    type: 'toggle', default: false },
  { group: 'Skip', id: 'skipPayout', label: 'Payout count-up',
    hint: 'The end-of-level credits land at once instead of counting up.',
    type: 'toggle', default: false },
  { group: 'Skip', id: 'skipRewardCount', label: 'Reward count-up',
    hint: 'Flow: the QUOTA CLEARED card that counts how many reward screens you earned. The count still shows as a toast.',
    type: 'toggle', default: false },
  { group: 'Skip', id: 'skipIntro', label: 'Opening camera move',
    hint: 'The slow push in on the office monitor when the game loads.',
    type: 'toggle', default: false },

  { group: 'Motion', id: 'payoutPick', label: 'Card pick after payout',
    hint: 'EXPERIMENTAL. After the payout the board comes back and you boost, copy or remove one card. Off by default.',
    type: 'toggle', default: false,
    apply: v => { if (typeof setPayoutPickEnabled === 'function') setPayoutPickEnabled(!!v); } },

  // ── Controls ── (r409)
  { group: 'Controls', id: 'controlMode', label: 'Playing a hand',
    hint: 'Tap and PLAY: tap cards to select them, then press PLAY. Drag to play: press on a card, drag across the others and let go to play them; to discard this way, tap DISCARD first, then drag. With a mouse, right-click and drag to discard instead, in either mode.',
    type: 'select', default: 'tap', options: [['tap','Tap and PLAY'], ['drag','Drag to play']],
    apply: v => { if (typeof setControlMode === 'function') setControlMode(v); } },
  { group: 'Controls', id: 'ctlDragGrace', label: 'After a drag',
    hint: 'Only with Drag to play. After you let go, the hand waits this long, then plays itself. Tap another card during the wait to add it. A hand you tap together never plays itself: press PLAY.',
    type: 'select', default: '0', options: [['0','Play at once'], ['500','Wait 0.5s'], ['1000','Wait 1s'], ['1500','Wait 1.5s']] },
  { group: 'Controls', id: 'ctlDragBack', label: 'Drag back to unselect',
    hint: 'While dragging, move back onto the card you just left to unselect the newest card. A T shape crosses one card twice, so drag the straight part, then tap the last card. With Drag to play, that tap only works if After a drag is set to a wait.',
    type: 'toggle', default: false },
  { group: 'Controls', id: 'ctlDoubleTapPlay', label: 'Double-tap to play',
    hint: 'Tap a selected card twice quickly to play your selection. Double-tapping a card that is not selected still picks it up to swap, as normal.',
    type: 'toggle', default: false },
  // r717 (owner): the Auto-play row is gone. A tapped hand waits for PLAY; a drag plays itself.
  { group: 'Controls', id: 'ctlWheelSwap', label: 'Wheel to swap',
    hint: 'Select two cards side by side, then turn the mouse wheel once over the board to swap them. Uses a swap, same as pressing SWAP.',
    type: 'toggle', default: true },
  { group: 'Controls', id: 'ctlConfirmDiscard', label: 'Confirm discards',
    hint: 'Every discard asks first. The cards stay selected and DISCARD flashes; discard again within 3 seconds to confirm.',
    type: 'toggle', default: false },
  { group: 'Controls', id: 'ctlIdleHint', label: 'Idle hint',
    hint: 'If you go 20 seconds without playing or selecting anything, a faint shine passes over cards that make a hand.',
    type: 'toggle', default: true },
  { group: 'Controls', id: 'ctlHaptics', label: 'Vibration',
    hint: 'Your phone buzzes lightly when you press a button, harder when a move is not allowed, and with Idle hint. Android phones only.',
    type: 'toggle', default: true },
  { group: 'Controls', id: 'ctlLeftHanded', label: 'Left-handed',
    hint: 'On a phone held upright, moves SWAP, DISCARD and PLAY to the left side of the board.',
    type: 'toggle', default: false,
    apply: v => { if (typeof ctlSetLeftHanded === 'function') ctlSetLeftHanded(v); } },
  // r801 (owner): a subsection of Controls. `sub` prints a small title above the first row that carries it.
  { group: 'Controls', sub: 'Protocol: Agentic', id: 'agenticWait', label: 'Wait before a short hand',
    hint: 'A hand it finds that is smaller than your Hand Limit waits 1.5 seconds before it plays. Click or tap anywhere in that time to cancel it. Off: every hand it finds plays at once.',
    type: 'toggle', default: true },
  { group: 'Keys', id: 'keysInfo', type: 'action', label: 'Rebinding',
    hint: 'Click a key, then press the new one. Backspace removes the key. If the new key was already used, the other action loses it.',
    buttons: () => [{ label: 'Restore keys', fn: 'keyBindsReset()' }] },
  ...KEY_ACTIONS.map(a => ({ group: 'Keys', id: 'key_' + a.id, label: a.label,
    hint: a.hint, type: 'keybind', default: a.def })),

  // ── Display ──
  { group: 'Display', id: 'bigText', label: 'Larger text', hint: 'Increases UI text size across panels and pop-ups.',
    type: 'toggle', default: false,
    apply: v => document.body.classList.toggle('big-text', !!v) },
  { group: 'Display', id: 'highContrast', label: 'High-contrast cards', hint: 'Stronger card borders and darker pips for legibility.',
    type: 'toggle', default: false,
    apply: v => document.body.classList.toggle('high-contrast', !!v) },
  // Which vocabulary the game speaks (js/labels.js). Entity NAMES never change -
  // "Cascade" is content, not vocabulary - but every keyword, stat label and
  // rarity word follows this. Descriptions are stored in the gamer wording and
  // translated on the way to the screen, so the toggle is live and needs no
  // second copy of anything.
  { group: 'Display', id: 'lexicon', label: 'Wording',
    hint: 'Gamer: pips, mult, score, quota, Tricks and Sleights. Corporate: work, skill, output, quota, Utilities and Vendors.',
    type: 'select', default: 'gamer', options: [['gamer','Gamer'], ['corporate','Corporate']],
    apply: v => { if (typeof setLexicon === 'function') setLexicon(v); } },
  // The room the cabinet sits in on the menu (js/camera.js + css/room.css).
  { group: 'Display', id: 'roomStyle', label: 'Office', hint: 'The room around the cabinet on the menu. Grimy is dimmer and dirtier; clean is the lit version.',
    type: 'select', default: 'grimy', options: [['grimy','Grimy'], ['clean','Clean']],
    apply: v => { if (typeof camSetRoomStyle === 'function') camSetRoomStyle(v); } },
  // r646 (owner): the turning board pattern (r409, `boardPattern`) is gone, with
  // its element and its stylesheet rules; `#hypno-screen` stays as the CRT's floor.
  // r805 (owner): the phone's trays are two stacked bars, the only layout (css/phone-trays.css);
  // the r486 Trick tray on a phone / Phone tray layout rows are gone.
  // r501: rows with `get` are views of a feature's own store (js/tray-pit.js,
  // js/stock-bulbs.js), not stored here, so the dev panel and Settings never disagree.
  { group: 'Display', id: 'consoleMode', label: 'Console mode',
    hint: 'The game is built into an 80s computer: cream housing, glass screens, a flip clock and engraved keys.',
    type: 'toggle', default: true,   // r644: console mode ships on
    get: () => typeof trayMachineOn === 'function' && trayMachineOn(),
    apply: v => { if (typeof trayPitSet === 'function') trayPitSet('on', v ? 3 : 1); } },
  // r759 (owner): one switch for the lit-square look: cards, score, clock, level and credits.
  { group: 'Display', id: 'ledMatrix', label: 'LED matrix',
    hint: 'Cards, the score, the clock, the level and credits are drawn in lit squares, like the keys.',
    type: 'toggle', default: false,
    get: () => typeof ledOn === 'function' && ledOn(),
    apply: v => { if (typeof setLedMatrix === 'function') setLedMatrix(v); } },
  { group: 'Display', id: 'ledCards', label: 'LED card background',
    hint: 'The card behind the lit squares, when LED matrix is on.',
    type: 'select', default: 'paper', options: [['paper', 'Off-white'], ['dark', 'Black']],
    get: () => (typeof pxArtCards !== 'undefined') ? pxArtCards : 'paper',
    apply: v => { if (typeof setPixelArtCards === 'function') setPixelArtCards(v); } },
  { group: 'Display', id: 'stockBulbs', label: 'Stock display',
    hint: 'How your stock of swaps and discards, your Hand Limit and your Trick Limit are shown. Squares: lit is free, hollow is used, faint is not unlocked yet.',
    type: 'select', default: 'numbers', options: [['numbers','Numbers'], ['bulbs','Squares']],
    get: () => (typeof sbCfg !== 'undefined' && sbCfg.on) ? 'bulbs' : 'numbers',
    apply: v => { if (typeof sbSet === 'function') sbSet('on', v === 'bulbs' ? 1 : 0); } },
  // r593: event text types out a character at a time (textTypeCps, below).
  { group: 'Display', id: 'textSpeed', label: 'Text speed',
    hint: 'How fast event text types out. Tap the screen to show it all at once.',
    type: 'select', default: 'normal', options: [['normal','Normal'], ['fast','Fast (2x)'], ['instant','Instant']] },
  { group: 'Display', id: 'printToasts', label: 'Printer notices',
    hint: 'Notices print on paper that drops from the top of the screen. Turn off for plain boxes.',
    type: 'toggle', default: true, apply: v => { printToastsOn = !!v; } },
  { group: 'Display', id: 'customCursor', label: 'Custom cursor',
    hint: 'A themed pointer instead of the system one. Turn off to use your normal cursor.',
    type: 'toggle', default: true,
    apply: v => document.documentElement.classList.toggle('os-cursor', !v) },
  // r699: one layer of scan lines over every screen (js/screen-door.js).
  { group: 'Display', id: 'screenDoor', label: 'Screen door',
    hint: 'Fine dark lines over every screen, like an old monitor. Turn off for a plain picture.',
    type: 'toggle', default: true,
    apply: v => document.documentElement.classList.toggle('sd-off', !v) },
  { group: 'Display', id: 'introReplay', type: 'action',
    label: 'Intro animation', hint: 'Watch the camera pull back to the desk and zoom in on the screen.',
    buttons: () => [{ label: 'Play intro', fn: 'camPlayIntro()' }] },

  // ── Run ── save / resume (see js/save.js). `action` rows are buttons, not a
  // stored preference, so they are skipped by loadSettings/resetSettings.
  // No label or hint: the group title says RUN and the buttons say the rest.
  // r761 (owner): the four goal scales to test. Views of the feature's own stores (js/flow-mode.js).
  { group: 'Run', id: 'flowGoalScale', label: 'Flow quota scale',
    hint: 'Which table of level quotas Flow asks. Takes effect from the next quota.',
    type: 'select', default: 'goldilocks',
    options: [['goldilocks', 'Goldilocks'], ['balatro', 'Balatro-like'], ['step', '1.5x then 1.25x'], ['taper', 'xN minus 0.1']],
    get: () => typeof flowGoalScale === 'function' ? flowGoalScale() : 'goldilocks',
    apply: v => { if (typeof setFlowGoalScale === 'function') setFlowGoalScale(v); } },
  { group: 'Run', id: 'mapGoalScale', label: 'Schedule quota scale',
    hint: 'The Schedule\'s own curve, or one of Flow\'s tables read by the tile\'s level. Takes effect at the next schedule.',
    type: 'select', default: 'curve',
    options: [['curve', 'Curve'], ['goldilocks', 'Goldilocks'], ['balatro', 'Balatro-like'], ['step', '1.5x then 1.25x'], ['taper', 'xN minus 0.1']],
    get: () => typeof mapGoalScale === 'function' ? mapGoalScale() : 'curve',
    apply: v => { if (typeof setMapGoalScale === 'function') setMapGoalScale(v); } },
  // r754 (owner): the reward rolls that read the run's state (rewardAdaptiveOn, js/luck.js).
  { group: 'Run', id: 'rewardAdaptive', label: 'Reward odds adapt to the run',
    hint: 'On: Tricks are offered more with a small tray, the shop needs credits, a Knack is owed before a boss, a dry spell makes a second reward likelier, and more. Off: every reward roll uses its flat table.',
    type: 'toggle', default: true },
  { group: 'Run', id: 'runSave', type: 'action', label: '', hint: '',
    buttons: () => {
      const has = (typeof hasSavedRun === 'function') && hasSavedRun();
      const inRun = (typeof runCheckpoint !== 'undefined') && !!runCheckpoint;
      const rows = [{ label: inRun ? `Save Run (Level ${runCheckpoint.meta.level})` : 'Save Run',
                      fn: 'settingsSaveRun()', primary: true, disabled: !inRun }];
      if (has) rows.push({ label: 'Resume', fn: 'settingsResumeRun()' },
                         { label: 'Delete', fn: 'settingsDeleteSave()' });
      return rows;
    } },
];

// Characters a second that event text types at (0 = Instant). The one reader of
// the Text speed row.
const TEXT_TYPE_CPS = 160;
// r691: the one speed multiplier for every animation outside the tally (the tally reads
// DANCE_CFG.norm, set by the Scoring speed row). r861 (owner): one constant speed (the
// shipped default, ANIM_FIXED_SPEED), never read from the row: swaps, falls, discards, card looks, rewards
// landing, screen changes. 4 is what the game ran at before r691.
const ANIM_FIXED_SPEED = 2;
function animSpeedMult() { return ANIM_FIXED_SPEED / 4; }
function animSlow() { return 1 / animSpeedMult(); }
function textTypeCps() {
  const v = (typeof SETTINGS !== 'undefined' && SETTINGS && SETTINGS.textSpeed) || 'normal';
  return v === 'instant' ? 0 : v === 'fast' ? TEXT_TYPE_CPS * 2 : TEXT_TYPE_CPS;
}

// Effects volume used by the audio engine (0 when muted). Master x effects.
// Every playTone / playNoise / sample multiplies its gain by this, so it is the
// single choke point for both the mute toggle and the two sliders.
function sfxVolume() {
  if (SETTINGS.muted) return 0;
  const master = (typeof SETTINGS.volume === 'number' ? SETTINGS.volume : 100) / 100;
  const sfx = (typeof SETTINGS.sfxVolumePct === 'number' ? SETTINGS.sfxVolumePct : 100) / 100;
  // ...and the per-sound trim for whichever sound is being built right now
  // (js/audio-mixer.js). Folding it in HERE is what makes one table of gains
  // reach every voice - playTone, playNoise, the packs, samples and the two
  // hand-built sounds - without touching any of them.
  const trim = (typeof sfxIdGain === 'function') ? sfxIdGain() : 1;
  return master * sfx * trim;
}

// ONE VALUE, TWO STORES - the r244 payout-pick trap in a new shape. The wording
// lives in SETTINGS_KEY here AND in 'lethe.lexicon' over in js/labels.js, and
// this file loads second, so THIS is the copy that wins: applyAllSettings calls
// setLexicon, which writes labels.js's key from ours. Flipping the two defaults
// to 'gamer' therefore moves nobody who has already played - their stored
// 'corporate' beats both - so the old default has to be cleared out once.
//
// It clears a stored 'corporate' ONLY. A player who deliberately picks corporate
// after this runs keeps it, because the flag is already set by then.
//
// v3 (r409): v2 cleared the value IN MEMORY and never wrote it back, so it held
// for exactly one load and the stored 'corporate' returned on the next. It
// returns true now and loadSettings writes the result back. The key moved on so
// it runs once more for everyone v2 failed.
const LEXICON_MIGRATION_KEY = 'lethe.lexicon.migrated.v3';
function migrateLexiconDefault(saved) {
  try {
    if (localStorage.getItem(LEXICON_MIGRATION_KEY)) return false;
    localStorage.setItem(LEXICON_MIGRATION_KEY, '1');
    if (saved.lexicon !== 'corporate') return false;
    delete saved.lexicon;                        // fall through to the new default
    localStorage.removeItem('lethe.lexicon');    // and labels.js's early read with it
    return true;
  } catch (e) { return false; }
}

function loadSettings() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch (e) { saved = {}; }
  // A MIGRATION THAT IS NOT WRITTEN BACK IS UNDONE BY THE NEXT LOAD (r409). A
  // migration edits `saved`, the copy in memory, and sets its flag so it never
  // runs again - so unless the edited copy goes back to storage, the next load
  // reads the old value with the flag already set, and the old value wins for
  // good. That is what kept the whole-screen pattern on (r397's migration) and
  // what undid r293's switch to gamer wording. It writes back `saved`, not
  // SETTINGS, so it stores exactly what the player had minus what was migrated,
  // and freezes no defaults in the process.
  if (migrateLexiconDefault(saved)) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(saved)); } catch (e) {}
  }
  SETTINGS = {};
  SETTINGS_DEF.forEach(d => {
    if (d.type === 'action' || d.get) return;
    let v = (saved[d.id] !== undefined) ? saved[d.id] : d.default;
    // A SELECT whose stored value is no longer one of its options falls back to
    // the default. Without this, r234 replacing the sound packs would leave an
    // existing player pointing at a pack that does not exist, with the dropdown
    // showing nothing and no way to tell what they were hearing.
    if (d.type === 'select' && Array.isArray(d.options) && !d.options.some(o => o[0] === v)) v = d.default;
    SETTINGS[d.id] = v;
  });
  applyAllSettings();
}

function saveSettings() {
  const o = {}; SETTINGS_DEF.forEach(d => { if (!d.get && d.id in SETTINGS) o[d.id] = SETTINGS[d.id]; });
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(o)); } catch (e) {}
}

function applyAllSettings() {
  SETTINGS_DEF.forEach(d => { if (d.apply && !d.get) { try { d.apply(SETTINGS[d.id]); } catch (e) {} } });
}

function setSetting(id, value) {
  const def = SETTINGS_DEF.find(d => d.id === id);
  if (!def) return;
  SETTINGS[id] = value;
  if (def.apply) { try { def.apply(value); } catch (e) {} }
  saveSettings();
  renderSettings();
}

// ── UI ──
function settingsOverlay() {
  let el = document.getElementById('settings-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'settings-overlay';
    el.innerHTML = `<div id="settings-panel">
        <div id="settings-head">
          <div class="set-brand"><span class="rec-dot"></span>SETTINGS</div>
          <button id="set-close" onclick="closeSettings()">✕</button>
        </div>
        <div id="settings-body"></div>
        <div id="settings-foot">
          <button class="set-reset" onclick="resetSettings()">Restore defaults</button>
        </div>
      </div>`;
    document.body.appendChild(el);
  }
  return el;
}

let settingsFromMenu = false;
function openSettings(fromMenu = false) {
  settingsFromMenu = fromMenu;
  if (fromMenu) document.getElementById('main-menu-overlay')?.classList.remove('show');
  const el = settingsOverlay();   // must exist BEFORE renderSettings looks up #settings-body
  renderSettings();
  el.classList.add('show');
}

function closeSettings() {
  settingsOverlay().classList.remove('show');
  if (settingsFromMenu) {
    settingsFromMenu = false;
    document.getElementById('main-menu-overlay')?.classList.add('show');
  }
}

function resetSettings() {
  SETTINGS_DEF.forEach(d => { if (d.type !== 'action' && !d.get) SETTINGS[d.id] = d.default; });
  applyAllSettings();
  SETTINGS_DEF.forEach(d => { if (d.get && d.apply) { try { d.apply(d.default); } catch (e) {} } });
  saveSettings();
  renderSettings();
}

// ONE READ for every Skip row (r380). `key` is the row id without its prefix:
// skipOn('transitions') reads skipTransitions. Read live, so flipping a switch
// changes the very next thing it covers.
function skipOn(key) {
  if (typeof SETTINGS === 'undefined' || !SETTINGS) return false;
  return !!SETTINGS['skip' + key.charAt(0).toUpperCase() + key.slice(1)];
}

// SETTINGS HAS TABS (r380). It had grown to one long scroll of six groups, and
// the owner asked for "a whole tab" for the Skip rows. The tab is remembered per
// viewer; a stored tab that no longer exists falls back to the first.
const SETTINGS_TAB_KEY = 'lethe.settingsTab';
let settingsTab = null;
try { settingsTab = localStorage.getItem(SETTINGS_TAB_KEY); } catch (e) {}
function setSettingsTab(name) {
  settingsTab = name;
  try { localStorage.setItem(SETTINGS_TAB_KEY, name); } catch (e) {}
  renderSettings();
  const body = document.getElementById('settings-body'); if (body) body.scrollTop = 0;
}

function renderSettings() {
  const body = document.getElementById('settings-body');
  if (!body) return;
  const groups = [];
  SETTINGS_DEF.forEach(d => {
    let g = groups.find(x => x.name === d.group);
    if (!g) groups.push(g = { name: d.group, items: [] });
    g.items.push(d);
  });
  if (!groups.some(g => g.name === settingsTab)) settingsTab = groups[0] && groups[0].name;
  const tabs = `<div class="set-tabs">` + groups.map(g =>
      `<button class="set-tab${g.name === settingsTab ? ' on' : ''}" onclick="setSettingsTab('${g.name}')">${g.name}</button>`
    ).join('') + `</div>`;
  body.innerHTML = tabs + groups.filter(g => g.name === settingsTab).map(g => `
    <div class="set-group-title">${g.name}</div>
    ${g.items.map((d, i) => ((d.sub && (!i || g.items[i - 1].sub !== d.sub)) ? `<div class="set-sub-title">${d.sub}</div>` : '') + settingsRowHTML(d)).join('')}
  `).join('') + `<div id="settings-run-msg"></div>`;
}

// label/hint may be functions so a row can reflect live state (the Run row
// reports what is currently saved).
function _setText(x) { try { return (typeof x === 'function') ? x() : (x || ''); } catch (e) { return ''; } }

function settingsRowHTML(d) {
  let v = SETTINGS[d.id];
  if (d.get) { try { v = d.get(); } catch (e) {} }
  let control = '';
  if (d.type === 'action') {
    let btns = [];
    try { btns = (typeof d.buttons === 'function') ? d.buttons() : (d.buttons || []); } catch (e) { btns = []; }
    control = `<span class="set-actions">` + btns.map(b =>
        `<button class="set-action-b${b.primary ? ' primary' : ''}" ${b.disabled ? 'disabled' : ''} onclick="${b.fn}">${b.label}</button>`
      ).join('') + `</span>`;
  } else if (d.type === 'toggle') {
    control = `<button class="set-switch${v ? ' on' : ''}" onclick="setSetting('${d.id}', ${!v})">
        <span class="set-knob"></span></button>`;
  } else if (d.type === 'slider') {
    control = `<span class="set-slider-wrap">
        <input type="range" min="${d.min}" max="${d.max}" step="${d.step}" value="${v}"
               oninput="setSettingLive('${d.id}', this.value)">
        <span class="set-slider-v">${v}${d.unit || ''}</span></span>`;
  } else if (d.type === 'keybind') {
    control = keyBindRowHTML(d);
  } else if (d.type === 'select') {
    control = `<span class="set-seg">` + d.options.map(([val, lbl]) =>
        `<button class="set-seg-b${String(v) === String(val) ? ' on' : ''}" onclick="setSetting('${d.id}', '${val}')">${lbl}</button>`
      ).join('') + `</span>`;
  }
  const lab = _setText(d.label), hint = _setText(d.hint);
  const text = (lab || hint)
    ? `<span class="set-row-text"><span class="set-label">${lab}</span><span class="set-hint">${hint}</span></span>`
    : '';
  return `<div class="set-row${d.type === 'action' ? ' set-row-action' : ''}${text ? '' : ' set-row-bare'}">
      ${text}${control}</div>`;
}

// Slider needs live feedback without re-rendering (which would drop focus).
function setSettingLive(id, raw) {
  const def = SETTINGS_DEF.find(d => d.id === id);
  if (!def) return;
  const value = Number(raw);
  SETTINGS[id] = value;
  if (def.apply) { try { def.apply(value); } catch (e) {} }
  const row = document.querySelector(`input[oninput*="'${id}'"]`)?.parentElement?.querySelector('.set-slider-v');
  if (row) row.textContent = value + (def.unit || '');
  saveSettings();
}

loadSettings();


// ── Run save / resume, surfaced in Settings (implementation in js/save.js) ──
function settingsRunMsg(text, ok) {
  const el = document.getElementById('settings-run-msg');
  if (el) { el.textContent = text || ''; el.style.color = ok === false ? 'var(--red)' : 'var(--gold)'; }
}

function settingsSaveRun() {
  if (typeof saveRunToStorage !== 'function') return;
  const r = saveRunToStorage();
  renderSettings();
  settingsRunMsg(r.msg, r.ok);
  if (typeof updateContinueBtn === 'function') updateContinueBtn();
}

function settingsDeleteSave() {
  if (typeof clearSavedRun !== 'function') return;
  clearSavedRun();
  renderSettings();
  settingsRunMsg('Save deleted.');
}

function settingsResumeRun() {
  if (typeof hasSavedRun !== 'function' || !hasSavedRun()) return;
  closeSettings();
  // continueSavedRun, not a bare resumeSavedRun: it hides the menus itself and
  // catches a restore that throws, handing back the menu instead of stranding
  // the player on a dead board (r470).
  continueSavedRun();
}
