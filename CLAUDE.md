# TheGame - Roguelike Poker

A browser-based HTML/JS roguelike poker game. **No build step, no framework, no dependencies.**
Open `index.html` in a browser and it runs.

- **Live site:** https://noflukeluke.github.io/TheGame/ (GitHub Pages, auto-deploys from `main`)
- **Owner:** non-technical developer. Explain changes plainly, avoid jargon dumps.
- **Voice:** plain and direct, in game text and in code. Say what a thing does and what it
  costs, in the fewest words that stay accurate. Never justify a design in player-facing text.
  **No em dashes anywhere**, prose or comments. A lone placeholder dash is a middot.
- **Platform:** desktop / landscape first (`#stage.landscape`). Portrait still runs and is
  kept working, but new layout work goes under `#stage.landscape` unless asked otherwise.
- **Wording:** gamer vocabulary is the resting state (PIPS / MULT / SCORE / QUOTA, Tricks /
  Sleights / Knacks). The corporate set is a setting the game is moved into. Structural labels
  (Q1-Q4, the Schedule's obligations, COMPANY STORE, QUOTA CLEARED) stay corporate on purpose.

## Where the history is

**`HISTORY.md` is the old CLAUDE.md** (11,000+ lines, r95 to r409): every pass, what it
measured, the traps it found. It is not loaded automatically. **Before touching a system,
grep HISTORY.md for its name** and read that section. Anything a later section marks
superseded is history, not current code. The other reference docs:

| file | what |
|---|---|
| `TERMINOLOGY.md` | what things are called. Code ids are frozen; only display strings change, and every tier/category word is spelled out in `js/labels.js` and nowhere else |
| `CARD_EFFECTS.md` | everything that can be true of one card: buffs, curses, boss states, card states |
| `EVENTS.md` | the event roster; its last section is what ships (31 live, r581). Event files and Rewards Member are r795, below |
| `OPEN_DECISIONS.md` | the balance-audit backlog, left for the owner |
| `BALANCE_PASS_9.24.md` | the 9.24 balance pass index |
| `TODO.md` | parked work |
| `SCHEDULE_IDEAS.md` | ten researched ideas for the Schedule (r655), none built |
| `DEPARTMENTS.md` | the Schedule's departments (chunk 1): decisions, focuses, every tile; draft |
| `UNLOCKS.md` | every Trick's unlock goal, the Licensing and lore events, the unique goals awaiting the owner's verdict (r706) |
| `CHALLENGE_REWARDS.md` | rule Sleights, a department a quarter, two-stage challenges and their rewards, a Trick and a Sleight that change every round, the challenge knacks; built r671-r685 |
| `RENAMES.md` | the corporate rename sweep (r711, r714): phrase bank, six languages, proposed names, the Inseparable synergy review, the id sweep plan, the owner's answers. `RENAMES.xlsx` is the review sheet; draft |
| `PD_COVERAGE.md` | r884: the Personal Development tree against ten groups of game systems, what each group lacks, the owner's to-do boxes; worked through one group at a time |
| `SELF_IMPROVEMENT.md` + `.xlsx` | the meta shop (r715): token tree, Morning Routine / Breakfast / Lunch picks, base nerfs; draft, the sheet is for the owner to fill in |
| `SCORING_REWORK.md` | moving Tricks from `hasTrick` checks inside calcScore to per-Trick behaviours walked in tray order (the Godot shape); the stages, the golden test, the owner's open calls (r720, in progress) |
| `MILESTONES.md` | how the sim bot plays and where it is weak, the r724 probes (pace, Tricks held, natural scaling's share, Schedule and Flow round by round), the forum research, and the owner's open questions on the goal curve, specialisation and 6-7 card hands |
| `FLOW_TIME_TRICKS.md` | what "the round" is in Flow, and every entity that reads the round clock, with a recommendation each (r722) |
| `POST_LAUNCH.md` | work deliberately parked until the itch build is out. Not a wish list: each item is a spec or a decided fix |
| `CLEANUP.md` | the dead-code audit and removal log |
| `CURSE_CARDS.md` | the four horsemen as built (r723), Pestilence's open call, the parked card conditions, the r722 survey |
| `DIFFICULTY.md` | the eight difficulty tiers (r728), what follows from them, and whether the ladder is spaced well |
| `TRICK_AUDIT.md` | r804: every Trick against its rarity's average by bonus type, the +25 base buff, recommended numbers for the Tricks and Knacks that buff cards (not applied) |
| `docs/archive/` | finished design docs, kept for reference |
| `tools/sim/README.md` | the Monte Carlo bot that plays whole runs headlessly; rerun after any deck or hand-value change |

## File layout

`index.html` is the skeleton: markup plus the ordered `<link>`/`<script>` tags. All `js/*.js`
files are **classic scripts sharing one global scope**. A `const`/`let`/`function` in one file is
visible to all the others. **Load order matters**: several files run set-up code at load, and
`js/bootstrap.js` runs last. `js/storage.js` loads **first** and nothing may go above it. A new
`.js` file goes in the right spot in `index.html`. `grep -rn "functionName" js/` finds anything.

- `css/style.css` is the main stylesheet (layout, cabinet shell, trays, cards). Other CSS files
  are per-system (`dance`, `boss`, `entity-fx`, `grid-pick`, `flow-rewards`, `squares`, ...).
- `js/data/` is **content, no logic**: `cards.js` (suits, ranks, `HAND_BASE`, wild card),
  `tricks.js`, `knacks.js`, `sleights.js`, `bosses.js`, `balance.js` (`BAL` tuning table +
  `DESC_TEMPLATES`), `audio-manifest.js`.
- Engine, roughly: `labels` · `menu` · `grid-metrics` · `limits` · `deck-grid` (deck, gridData,
  curses, card identity) · `hand-detect` · `scoring` (`calcScore`) · `render` · `hud` · `input` ·
  `play-hand` · `score-dance` (the tally animation) · `discard` · `card-fall` · `round-timers` ·
  `boss` / `boss-effects` · `reward-grid` · `limit-break` · `sleights-runtime` · `events-core` /
  `events*` · `interlude` / `level-up` · `shop-grid-preview` (the live shop) · `grid-pick` (the
  shared pick-of-three) · `records` · `settings` · `save` · `improve` (entity tiers) ·
  `card-states` · `flow-rewards` (Flow's reward chain + deck editor) · `map-mode` (the Schedule)
  · `guided-mode` · `survival` / `flow-mode` · `squares-mode` / `squares-patience` (Poker
  Squares; the 5x5 is the Patience run, the 3x3/4x4 dailies share the drag machine) · `tutorial` ·
  `insights` (tips) · `info-hub` (handbook) · `audio*` · `dev-panel` · `bootstrap`.
- `*-preview.html` pages are standalone tuners. A preview must dump a block byte-identical to
  the shipped config; a preview that disagrees with the game is worse than none.

## Workflow

- **Branch:** `main` is the source of truth and auto-deploys. Never commit to it directly.
  Develop on the branch this session was assigned.
- **Deploy:** push the branch, then fast-forward main: `git push origin HEAD && git push origin HEAD:main`.
- **A finished branch is not a deployed branch.** Before starting, check for unmerged work:
  `for b in $(git branch -r --format='%(refname:short)' | grep -v HEAD); do n=$(git rev-list --count origin/main..$b); [ "$n" != 0 ] && echo "$n  $b"; done`
- **Build stamp:** bump `BUILD` at the top of `js/menu.js` on every commit (`rN`, +1 per commit).
  Parallel sessions collide on the number; a duplicate `rN` across branches means one never landed.
- **Commit messages:** detailed. A fresh session re-orients from git history. End with the session URL.
- **Syntax check after editing** (loads every JS file in order, as the browser does):
  ```
  node -e "const fs=require('fs');const idx=fs.readFileSync('index.html','utf8');const srcs=[...idx.matchAll(/<script src=\"([^\"]+)\"><\/script>/g)].map(m=>m[1]);const code=srcs.map(s=>fs.readFileSync(s,'utf8')).join('\n');new Function(code);console.log('OK',srcs.length,'files');"
  ```
- **Verify in a real browser** (Playwright + the preinstalled Chromium) at 1440x820 and 420x900
  through the real tap path. A syntax check and a read of the code pass plenty of bugs that a
  screenshot or a measurement catches. State what was measured.
- **Dev panel** (🛠, bottom-right; also the main menu's Settings) is the debug surface. Tabs
  are `DEV_GROUPS` (r416): Bonuses, Events & Bosses, Change the game now, Hand Scoring, Focus,
  Probabilities, Wild Cards, HUD & Display, Flow and Schedule tabs (goal curve, deck
  switch and settings), Modes (all but Flow and Schedule), Tools. A section's `data-group` is space-separated and
  may sit on several tabs. Boss/event/mode lists are generated from the data tables. Owner's
  standing instruction: a tunable for visual work goes in **Aesthetics** (HUD & Display tab);
  a mode's tunable goes on that mode's tab.

## Core architecture

A grid of playing cards. Select orthogonally connected cards to form hands, score against a
per-round goal under a timer. Between rounds: payout, reward screens, shops, events, a boss
every 5 nodes, four quarters (`QUARTERS_PER_RUN`).

### Key globals
- `gridData[r][c]`: a card object, a special card, or `null`. `gridRows`/`gridCols` from `limits`.
- `drawPile` / `playedPile`. Scored cards go to `playedPile`, reshuffled into `drawPile` at
  level-up (`flushPlayedDeck`). **The board redeals between rounds** (r568; r332's persisting board
  is what the Keeper Sleight brings back, `boardKeepsCard`).
- `selected`, `score`, `coins`, `swaps`, `discards`, `roundSeconds`, `level`, `roundGoal`.
- `limits` / `LIMITS_DEF`: upgradeable caps. `makeLimitRow(def)` is the one row builder.
- `ACTIVE_MODE`: a `MODES` entry. Modes are **flags** (`survival`, `map`, `guided`, `numeric`,
  `timeIsCurrency`, `clock`...), never id checks. The Custom picker synthesises a mode from flags.
- `BAL`: tuning numbers, rewritten in place from `BAL_BASE` by `applyEntityTiers()`. Nothing
  else may write to `BAL`. `DESC_TEMPLATES` regenerate descriptions from it.

### Card identity: `cardId(card)`, never `cardKey(rank, suit)`
Every per-card thing (perm pips/mult, x-pips, x-mult, replays, time, coins, Focus, curses,
counts) keys off `cardId`, the physical card. `cardKey` is the TYPE and only the RECORDS deck
matrix may use it. `DURABLE_CARD_FIELDS` + `recycleCard()`: a card is rebuilt every time it
leaves the board, and **anything not in that list is destroyed**. Derive from the face where
you can (wild = `rank === WILD_RANK`, white = `isWhiteCard`) rather than storing a flag. Target
cards, never faces (`everyDeckCard`, `resolveDeckCard`). A new run-state variable goes in
`SAVE_VARS` or it does not survive a save.

### Layout: one fixed canvas, scaled
`#stage` is 747x420 landscape / 420x740 portrait, scaled by CSS `zoom: var(--stage-zoom)` on
`#cabinet`. Not fluid. Card size comes from `recomputeGridMetrics()` measuring the real
`#grid-slot` (`offsetWidth`/`offsetHeight`, immune to transforms). Landscape panels are
absolutely positioned as stage percentages; `syncSidebarsToGrid()` places the focus column
and clock from JS because the board moves.
- **Never mix `getBoundingClientRect()` with `offsetWidth`**: the first is zoomed, the second
  is not. Divide a rect delta by `rect.width / offsetWidth` to get design px.
- **Pop-ups placed in raw viewport px live OUTSIDE `#cabinet`** (`.time-popup`, tooltips, the
  goal banner, the quarter card, the dev panel, Records, Settings) and are capped to the viewport.
- **A transform on an ancestor of `#stage` re-anchors every `position:fixed` descendant** and
  makes a stacking context. `#camera` carries none at play. Animation drivers publish CSS
  custom properties (`--hb*`, `--frzr`, `--fx*`, `--grds`) rather than writing `el.style.transform`.
- A `fill: 'both'`/`forwards` WAAPI animation owns its property for good: cancel it on finish.
- `z-index` on a `position: static` element does nothing.

### Card types
- Normal `{ rank, suit, _id }`, plus optional `suit2` / `rank2` (dual cards; scored by a ghost pass).
- **Trick**: a scoring buff in the **tray** (`trickTray[]`, `hasTrick(id)`, hard cap, sell to
  make room). Not on the grid.
- **Sleight**: a deck card (`_isSleight`, `sleightId`, `_usesLeft`) with an `activation`
  (`wildcard`, `on_play`, `on_discard`, `on_swap`, `passive`, `double_tap`, `adjacent`...).
  Leaves the board through `discardSleightAfterUse` / `discardToPlayed` (which keeps charges);
  `discardToDrawPile` silently drops Sleights.
- **Knack**: not a card. `acquiredKnacks[]`, `hasKnack(id)`.
- **Stone** (shown as **War** since r723, see below), **Wild** (completes a set only, no pips, no Tricks), **Challenge** card (r444: a
  challenge round's card, `_isStone` + `_isChallenge`, falls and renders only; see below).
- `cardCan(card, action)` gates select/swap/discard/fall/render.

### Scoring: `calcScore(handName, cells)`
```
base pips x 1.1^(level-1) -> per-card loop -> x PIPS / x MULT block -> s = pips * mult -> x Focus
```
- **There is no x SCORE step.** Anything new is a x PIPS or a x MULT.
- **Per-card effects fire on the card** (`PER_CARD_PAYERS` table, `_cardMultSeq` for per-card
  x mult), replay-weighted. A card scored three times pays three times, for every counter.
- **`calcScore` is read-only.** It runs speculatively (`findBestHand`, the live preview).
  Charges (`minuteHandCharges`, primes, forced fires, `siphonMultX`) are read there and spent in
  `playHand`. Random rolls inside it are deterministic (`_detReplayRand`).
- **The timeline** (`ledger.timeline`) is an ordered list of events the dance replays. Replaying
  it must reproduce `calcScore` exactly; dev mode logs `[DANCE] timeline drift` otherwise. The
  dance plays the **banked** ledger from `playHand`, so anything bumped after the score (streaks,
  primes, scaling counters via `scalingCount`) runs AFTER `playScoreDance` at all three sites.
- Hands are **components** (`handComponentsFor`): a rank partition (sets/runs) plus a flush
  overlay (all-or-nothing on the whole selection). Cards in two components replay. Every card must
  be load-bearing; one spare **kicker** is allowed and billed (pips + seconds) unless Tagalong /
  Pip In. What you selected is what you play (no subset search when the whole selection is a hand).
- `handBasePips()` / `handBaseMult()` are the one chokepoint for a hand's value (scoring model,
  Natural Scaling, mode overrides). Never read `HAND_BASE[h].pips` directly.
- `trickFires(id)` = `1 + _primed + _rank + mirrors`, for non-pip/mult payouts. Ask it only when
  about to pay; it spends primes.

### Focus
`generateHandFocus` runs before scoring and multiplies the same hand. `focusRateMods()` reads
the loadout. `resetFocusMeter()` is the one reset (level-up, interlude, `triggerBoss`).
`onFocusMaxed()` fires on the edge into max.

### Clock
One clock, `roundSeconds`, in every mode including bosses (a boss round is an ordinary round with
a modifier; `bossWindowDuration` is its length). Flow's and Crunch's clocks span level-ups.
`rewindTime()` / `pauseRound()` are the only ways to add or freeze time (never raw
`roundSeconds +=`). `interactTimeCostMult()` is the one number for swap/discard time costs (0 /
0.5 Flow / 1), read by both charge sites and the Time pop-up. `currentRoundDuration()` for lengths.

### Boss system
`BOSS_PRESETS` (39), dealt from a bag (`nextBossPreset`, `bossPresetIsLive` skips no-ops).
`triggerBoss` -> briefing -> PROCEED -> `startBossTimer`. Effects are `bossSchedule(secs, fn)`
armed and started with the clock. `bossGoalMet()` is `score >= roundGoal`. `bossCardPipScale`
is the one place a boss changes a card's pips (read-only). `isCellBlocked` covers void,
quarantined and held cells. Briefs state the mechanic and stop.

### Between rounds
`playHand` goal -> dance -> `flashRoundEnd` -> `startInterlude` (payout) -> reward screens ->
`finishInterlude` -> `triggerLevelUp` (banks score, `level++`, goal via `goalForLevel(lv)`,
refill holes). `rolloverQuarter` is the single quarter-advance site. `rewardGridContext` picks the
continuation. Every reward pick goes through `openGridPick` (`js/grid-pick.js`): CONFIRM commits,
SKIP skips, PLAY/DISCARD mirror them. Reward chrome leaves through `rewardTransitionOut`.
- Flow's level-up pays ONE reward screen (r900; `js/flow-rewards.js`), +1 per challenge card
  finished and +1 for cleared Line Quotas. The kind is a flat weighted table, no repeats of PICK 3,
  the deck editor is a board takeover, panel and ladder stay one pinned size for the chain.
- Credits: interest and unused stock are capped at 10 (`BAL._resources`), Gross Pay lifts both.
  All payout figures and their printed labels come from one function each in `js/data/cards.js`.
- The Schedule (`js/map-mode.js`): 4 lanes x 4 slots read top to bottom (r655), any two a slot
  (r648), dead ends refused, every tile advances the curve. Boss quota fixed at map build.

### Offers and rarity
Four tiers: `common` `rare` `epic` `legendary` (ids frozen; `mythic` aliases to legendary).
**Every entity draw goes through `pickEntityByRarity`** (`js/luck.js`), which reads
`ENTITY_TIER_W` and Luck. A flat `pool[random]` opts out of both. Every offer path also calls
`survivalEntityBanned` (mode bans) and `offerBanned`. Colour means rarity; shape means type.
**Every weighted roll is listed in `PROB_TABLES` (`js/prob-tables.js`)** with a description and
a tuning note, edited in place from dev -> Probabilities; a new weighted roll goes there too.
`entityTileInner` / `entityTileHTML` (`js/entity-tile.js`) is the ONE way an entity is drawn.
`fitEntityName` shrinks names; words never break mid-word. `emGlyph` sizes emoji ink.

### Entity improvement (`js/improve.js`)
Tier 0-5 per owned entity, ladder `0 1 2 3 4 7` steps (r908: a Trick stops at tier 4, v5, and reads the last row there; see r908). Allowlist of parameter names only.
`applyBalDescriptions` + the once-only number substitution keep descriptions honest. The badge
prints tier + 1 (`v2.0` is the first improvement). Primes show as `+N` (violet pill).

### Priming
`primeTrick(t, n, opts)` is the one grant site. A prime replays a Trick's own ledger entry; all
stacks fire on the next firing and are then cleared; `_rank` is permanent. Forced fires
(`js/force-trick.js`) pay BAL's nominal value, capped at `force_cap_x` per axis.

## Rules that keep biting

- **One number, one place.** A quoted cost and a charged cost drift the moment they are computed
  twice (`interactTimeCostMult`, `unspentPayout`, `efficiencySecondsPerCoin`, `limitGain`,
  `minSelection`, `payoutCapsLifted`). Read, don't copy.
- **A stored value beats a default.** Changing a shipped default needs a storage key bump or a
  one-shot migration that WRITES BACK (`loadSettings` returns changed `saved`). Overrides-only
  stores (goal tuner, NS rates, clock bar) delete the key when set back to the default.
- **Guards on shared handlers must be checked against every screen that borrows them**
  (`onCardTap`, `#btn-play`, `#btn-discard`, `#swap-indicator`, `render()`'s `_takeover`).
  A screen that takes `#grid` over must clean its own children out; `render()` only reconciles
  `[data-card-id]` elements.
- **`render()` throws on a ragged `gridData`** (takeover screens resize `gridRows/gridCols`).
  Don't call it from between-screen code; `_devSafeRender` guards the dev panel.
- **One global scope, so one name per function.** A second top-level `function x` in a later file
  silently replaces the first everywhere (print-toast's `ptInk` blanked every score plate's ink for
  ~100 builds, r531). Before adding a top-level name, `grep -rn "function name" js/`.
- **Temporal dead zone:** reading a top-level `let`/`const` from another file before it is
  evaluated (or above its declaration in the same file) THROWS. `mult` does not exist inside
  `calcScore`'s card loop.
- **Deferred board work drains from `removeAndFall`'s tail** (fixture exits, Fresh Start).
  Never start a second `removeAndFall` on top of a live one.
- **Cosmetic randomness uses `fxRandom()`**, never `Math.random` (a seeded run replaces it).
- **`shuffled()` is scoped inside `_generateRewardContent`**; events use `evShuffle`.
- **Events:** register in four places in `js/events-core.js`; `EVENT_REQUIRES` gates offers and
  the renderers read it. No inline styles in event renderers; use `evLabel`/`evNote`/`evEmptyHTML`.
- **Line-marking Tricks** alternate axes (`positionAxisNext`), clamp against `limits`, and are
  reset per run (`resetPositionMarks`). The ring divides between colours; no wash on the card.
- **Audio:** every voice connects at `sfxOut`; buses, ducking and limits in `js/audio-mixer.js`.
  Packs cover ids by their own id (`variantOf` rows too). Measure new sounds against what they
  replace; `audioCtx` is declared in `js/challenge.js`.
- **Walkthrough and tips** state the mechanic and stop. Read numbers, never type them. A tip's
  `screen` defaults to `'board'`.
- **Match surrounding code style** (terse, inline helpers). Tag simplified mechanics `TBD`.

## Modes

The run screen offers Flow and the Schedule only (r783). **Every new mode is built as a PROTOCOL of
those two (js/protocols.js), never as its own card.** Off the run screen (dev panel -> Modes,
`MODE_HIDDEN_LIST`): Classic, Custom, Stacked, Poker Squares, Guided, Spectrum, Crunch, Match-3, Zen, Climb. Dominoes (r411), `tetris`/`autoplay` and the
20-minute game clock (r427), Six Suits and
Orientation (the other r416) and the Survival mode entry (r417) were removed; **Flow runs on the Survival engine** (`js/survival.js`,
`survivalActive()` is true for Flow), so that file and its flag stay. Every mode's first run is a seeded walkthrough (`tutorialArmForRun`, filtered
by mode FLAGS); later runs are ordinary.

**Decks (r416).** Six Suits and Orientation are no longer modes. Any mode on the ordinary deck
has a per-mode switch, normal or six-suit (`modeDeckChoice`, js/deck-design.js);
**`runSuitCount()` is what reads the suit count, never `ACTIVE_MODE.suitCount`**. The six-suit
deck is fixed at 60 cards. Wilds are per suit (`wildsPerSuit`, 1 = 4 or 6) and may optionally
complete runs (`wildsInRuns`, in `deckLadderKey`). RECORDS lists hands of 2-5 cards, and 6- or
7-card hands once Hand Size reaches them (`handTypeListed`).

## Cleanup backlog

`CLEANUP.md` is the audit of dead and legacy code (what it is, where it lives, how risky it is
to remove) and what has already gone. `docs/archive/` holds finished design docs and
`previews/archive/` dead mockups.

## r419 - Chip In is PIP IN

Owner's call: the knack is **Pip In** (display only; id `kick_in`). Every "Chip In"
above now reads Pip In. What it does is unchanged: a kicker costs nothing and scores
its pips and fires per-card Tricks, but the allowance is still ONE. Carrying more
than one is Tagalong's job (any number, free, scoring nothing); owning both gives
any number, free, all scoring.

## r421 - the Poker Squares 5x5 is PATIENCE

The old turn/polyomino 5x5 (SQ_SCHEDULE, SCORE ALL / SELECT SCORE, the between-round
trick+consumable picks) is replaced by a 2-grid patience run: single cards dealt 3 at a
time as 1-cell pieces on the r375 drag machine, best >=3-card SUBSET of each line scored
through the real `calcScore`, Focus generated from kindred placements / speed / line
ignition, a 30s deal clock and a 5:00 hard grid clock, pick-1-of-5 Trick popups with
tricks carrying across grids (tray-capped, DROP on the popup frees a slot). The 3x3/4x4
dailies are untouched. `sqPatActive()` is the one predicate; `js/squares-patience.js` +
`css/squares-patience.css`, seams in `js/squares-mode.js`. Full write-up: the r409/r410
patience-branch sections at the end of HISTORY.md.

## r422 - tray Tricks LIFT on hover / thumb
`js/tray-lift.js` draws a body-level fixed COPY of the pointed-at tray chip (bigger, raised, tilting toward the pointer) so it can paint past the clipping tray. The real chip only fades (`.tray-lifted`), so the portrait tilt/turns/scrub keep working on it. Full note in HISTORY.md.

## r423 - Dealer's Choice (`js/dealers-choice.js` + `css/dealers-choice.css`)
A rare `double_tap` Sleight (3 charges). Double-tap deals three held TEMP cards (ranks from the board, random suit, 75% buffed via `DEALER_BUFFS`), then the Sleight leaves the grid. Tap a card or Sleight (`dealerPlaceAt`): it is discarded (a Sleight cycles with its charges) and the top held card takes its cell - swap time and swap hooks, no stock. DISCARD (`dealerDiscardTop`, intercepted in `doDiscard`) throws the top card away - one card's discard time, no stock, not counted as a discard. While holding, taps place rather than select, drags do not swipe-select, a tap mid-fall is held until the board settles, and the stack closes when empty or on `roundEnded`. The stack is body-level: on a mouse the top card hangs from the cursor (its top-right corner just above-right of the pointer, a stiff sub-stepped spring) at 70% of a board card, the rest trail on looser springs with a lean, and all drift at rest; on touch it docks in the hand-preview tray, current card 1.2x, and follows a dragging finger.

## r430 - step 1 of the card-animation plan: cursor, tray words, knack rings

The owner approved a 9-step plan (cursor/labels -> printer toasts -> an Aesthetics
"Card animations" tab with a mock grid -> swap, fly-to-preview, discard, cut, buff,
boss, select/idle with THREE options each -> tray reactions + a line-count setting
up to 20 -> a perf pass). This is step 1.

- **Custom cursor (`css/cursor.css`).** Three cursor IMAGES (SVG data URIs, hotspot
  3,2): cream arrow, mint for clickables, grey with a red no-entry mark. Drawn by
  the browser, so they never lag; never replace them with a div that chases the
  mouse. **Every `cursor:` in css/, index.html and js/ reads
  `var(--cur-pointer|--cur-default|--cur-no, <fallback>)`** - write new ones the
  same way. Settings -> Display -> Custom cursor sets `html.os-cursor`, which
  hands all three back to the OS.
- **The trays carry no category words** (`css/tray-fx.css`): the landscape
  TRICKS/KNACKS watermarks, `#tray-title-word` and portrait's knack label are off.
- **The landscape knack strip takes the full 3-line `--tray-rings`.**
- The Survival/Flow pick's Peek tile reads PEEK / VIEW GRID.

## r433 - step 2: notices are PRINTED (`js/print-toast.js` + `css/print-toast.css`)
`showMessage` hands every notice to `printToast` unless Settings -> Display -> Printer notices
is off (`printToastsOn`; `opts.plain` also skips it). Tractor-feed paper comes down from the top
edge of `#stage` (the `#pt-layer` is body-level, laid over the stage rect in viewport px and
clipped to it; sizes are design px x the stage zoom). Notices within `PT_CFG.groupMs` share one
slip, newest line at the top; a later notice finishes the slip at once, tears it and starts a new
one. A finished slip hangs `holdPerLine` per line. The fall is a flutter model on rAF (swing,
leading edge dips, edge-on at the ends, fastest mid-swing), one transform per frame. Sounds
`sfxPrintLine` / `sfxPrintFeed` / `sfxPrintTear` are synthesised there and catalogued. Tune in
`toast-preview.html`, which loads the real file.

## r434 - printer notices: fixed width, printed before the feed, varied falls
Every slip is `PT_CFG.width` design px wide; a long notice wraps. A line is printed out of
sight first (`sfxPrintLine`), then fed down already written (`sfxPrintFeed`), so the slip
stays hidden (`.pt-empty`) until its first line arrives. Each falling slip rolls its own swing
period and width, drop speed, sideways drift and phase; `spinChance` of them spiral (turn right
round) instead of rocking, and the back of the sheet shows the ink faintly (`--pt-back`).
`PT_CFG.variety` 0 makes every fall the same.

## r435 - notices: black paper, pulled back up, and only the helpful ones print
No fall: a finished slip (or one interrupted by a new notice) is pulled back up into the top in
steps (`ptPull`, `PT_CFG.pullMs`). Paper is black with a dark green bar every other line; text is
the notice's own UI colour; plain px sizes like the old plate toast (`fontPx` 21 VT323, 340 wide).
Print sounds ride the `detail` bus at about half gain. **`noteMessage(text)`** (js/round-timers.js)
is the quiet sibling of `showMessage`: it prints nothing and keeps `noticeLog`. 116 call sites that
only echoed the player's own pick, purchase or a visible counter use it; **`NOTICES.md`** lists
every notice and the rule. New notices pick one of the two on purpose.

## r436 - step 3: the card animation lab (`js/card-anims.js` + `css/card-anims.css`)
Dev panel -> **Card Animations** opens a body-level lab: a mock board of real card faces
(`renderCardAppearance`), a mock preview tray, and one row per movement (`CARD_ANIM_KINDS`: swap,
fly, discard, cut, buff, boss, idle) with a look dropdown and a Preview button. Tapping cards picks
which ones a preview uses. A look is a runner in `CARD_ANIM_RUN[kind][id]`, `(ctx) => Promise`,
animating card elements with WAAPI on the standalone `translate`/`scale`/`rotate` properties (they
compose with the heartbeat's `transform`); the same runner is what the game calls once a step wires
it in through `cardAnimChoice(kind)`. Unbuilt looks are listed, disabled, with their step.
Choices persist overrides-only in `lethe.cardAnims.v1`. "Current" rows are stand-ins for today's look.

## r441 - Flow economy: split rerolls, no score carry-over, shop as a reward
- **Split rerolls** (`flowSplitRerolls()`, dev -> Flow, `lethe.flowEcon.v1`, default on): on every Flow pick, SWAP becomes REROLL REWARD TYPE and grows, DISCARD becomes REROLL OPTIONS and shrinks (`#stage.gp-split`, css/grid-pick.css). Free up to the swaps / discards the round ended with (`flowRrSnapshot`, taken at the goal clear and at the boss chain), then `PICK_REROLL_STEP` x paid this level-up. The tray loses its REROLL and CONFIRM tiles (`pickRerollAction` tiles carry `reroll:true` + `_roll`; the DISCARD reroll calls `_roll`) and gains QUEUE (spreads the tab stack, also on hover) and SKIP. A type reroll on the ordinary pick turns it into a one-step chain.
- **Score over the goal no longer carries** into the next round (Survival engine). Flow pays it, front-loaded (r546, `flowEcon.overSteps`). Flow also pays interest (`interestPayout`) at each level-up; unused stock pays only when split is off. `flowLevelPayLines` is the one source; the Round breakdown prints it under "Paid at level-up".
- **Shop is a reward kind** (`shop`, odds 10): a free visit; closing it (`flowrShopStep`) advances the chain. Odds (r448) pick3 25 / tricks 25 / shop 10 / cards 7 / deck 7 / sleights 8 / limits 8 / improve 4 / knacks 6; a full trick tray drops tricks to 18 and splits the 7 over cards/deck/limits/improve (`flowrOddsNow`); r476: before the first boss tricks get +5, added after that cap. **Superseded by r560:** Tricks' share comes from the tray, the shop needs credits. The chance of 2+ rewards BUILDS UP (r449, `flowrRollCount`, `flowrPrdMisses` in SAVE_VARS): the table chance plus `flowEcon.multiStep` (10, dev -> Flow) per single-reward level-up in a row, reset on a multi. Average rate 62% -> 66%.
- **Forced kinds:** no KNACKS reward before a boss puts one in the boss chain (`flowrKnacksSeen`, in SAVE_VARS). The Tricks-by-the-3rd-level-up rule went in r560.
- **A boss refills swaps and discards** in Survival/Flow (`triggerBoss`, before the modifiers).

## r443 - steps 4-5: swap and fly-to-preview looks (`js/card-anims.js`)
**Swap** runners are FLIP-shaped exactly as `doSwap` runs: data and DOM have already swapped, `a`
is the card picked first (`r1,c1`), animated from its old cell by `dx,dy` design px; `b` travels the
other way. `cardAnimSwap(a, b, dx, dy)` is the game's one call; looks: current (220ms slide),
Leapfrog (a arcs over, b ducks), Rubber band (stretch, snap past, wobble), Shove (a barges, b is
knocked into a's old cell). `cardSwapMs()` is the chosen look's length; the Pivot / Wanderer exits
and Match-3's resolve wait on it. **Fly** looks are keyframes for the clone `flyGridCardToSlot`
flies (`cardFlyLook(dx, dy, sc, i, h, id)`): current, Lean in, Comet (curved path + 3 trailing
ghosts), Pinball (pop up, drop, squash). Every fly look keeps the caller's duration because the
dance times its beats to it. The lab flies its own cards through the real `flyGridCardToSlot`.

## r444 - challenge rounds and the penalty grid (`js/challenge-round.js`, `css/challenge-round.css`)
A round with the FULL goal plus `CR_CARDS` (3) challenge cards, one at a time. A card arrives
by sending a random board card back to the deck and rising into its cell; it asks one thing
(touch it with N hands, score a named hand, N cards of a suit, an N-card hand, a big hand,
N hand types), harder per card. Solving pays `CR_CARD_CREDITS` and the next one arrives
(drained from `removeAndFall`'s tail, `crDrain`). **`roundQuotaMet()` returns false while a card
is unsolved (`crHoldsGoal`)**, so the round cannot end on the goal alone. All solved + goal:
the reward is the PRIZE grid (`crTakePrize`, read by the interlude and by `mapAfterLevel`).
Clock out with the goal met but a card unsolved (`crOnClockOut`): the round is cleared and the
interlude opens the **penalty grid** first (`crSettle` -> `openPenaltyGrid`): every cell a
penalty from the reward grid's own table, and the path must be exactly `limits.selection.current`
long (no skip, no Greedy Boi). Clock out without the goal is an ordinary lost round.
Where: a mode with the `challengeNode` flag (Classic: node 3 of each quarter, via
`crMaybeArmForNode`), and half the Schedule's challenge tiles are an **AUDIT** (`t.audit`,
`MAP_AUDIT_SHARE`) instead of a PRIORITY account, with `CR_MAP_BONUS_SECONDS` (60) on the clock
past the round cap (`crStartBonus`, read by the countdown refill). `crRound` / `crArmed` /
`crFlow` are plain data in SAVE_VARS. Dev (Level & screens): "Next Round: Challenge", "Open
Penalty Grid", "Flow: Challenge Card Now".
Same pass: the reward grids lost the Cut tile and the dual card op, and card-buff tiles are
halved (`REWARD_BUFF_CATS` blessed 6 -> 3, prize 10 -> 5).


## r446 - steps 6-7: discard, cut, buff, boss and select/idle looks (`js/card-anims.js`)
Every movement now has three built looks plus Current. **Exits** keep their end state (the element
is removed after): `cardAnimExit(kind, els, target)`. Discard runs inside `removeAndFall`'s
'discard' mode (Toss, Crumple, Sink; aimed at the DISCARD button, divided by the zoom); Cut runs in
the Flow deck editor's delete (Burn, Snip into two clipped halves, Deep fall). **Entrances** return
to rest: `cardAnimOn(kind, els)` (Current = nothing extra). Buff fires from `enhanceCardKey` on any
card drawn on #grid (Stamp, Charge, Flip); Boss fires from The Hold and The Recall (Shackle,
Static, Pressed). Overlays (`.ca-burn`, `.ca-chain`...) are children of the card, so a re-render
clears them. **Idle**: Ripple is driven from the end of `render()` (`cardAnimAfterRender` diffs
`selected`); Gaze puts `.ca-gazing` (perspective) on #grid and writes each card's `rotate` axis-angle
toward the pointer, or the phone's tilt; Attention is `body.ca-idle-attention` CSS.
`cardAnimApplyIdle()` re-applies on every idle choice change.

## r447 - step 8: tray reactions, up to 20 lines (`js/tray-fx.js`)
The ring stack in css/style.css is generated for 20 lines (dev -> Aesthetics -> Tray lines goes to
20) and every line's alpha carries `* (1 + var(--tray-boost, 0))`. `trayWatch` wraps
`renderTrickTray` / `updateKnackList` and diffs the OWNED ids (never the DOM, so the Sleight-queue
face swap is not a leave): a gained entity drops in large and blurred and the tray ripples inward
with a flare (`trayFxKick(el,'in')`); a lost one leaves a fixed copy sinking into the tray (rect read
before the render detaches it, zoom applied) and the lines pull back outward, dimmed. A mouse over
any tray lights the line nearest the pointer. Kicked and hovered trays are skipped by the ambient tick.

## r449 - step 9: the perf pass
Measured (software-rendered Chromium, so relative; a GPU makes all of these smaller): the tray
ripple was the one steady cost, every tray repainting a 60-shadow stack 30 times a second. Now
`trayFxTrimRings()` injects `#tray-rings-trim`, re-declaring `--tray-rings` under the ring rule's
own selector with only the chosen line count (3 lines = 9 shadows, not 60; the stylesheet's
20-line stack stays as the fallback). The ambient tick runs at 20fps, skips trays that are not
drawn, and only writes `--tray-ph` when its 2-decimal value changes. Attention dims with
`opacity` instead of `filter`. Frame p95 at 1440x820 with the ripple on: ~37-43ms -> ~30ms.
The card-animation looks are WAAPI on transform/opacity-class properties and cost nothing at rest;
Gaze writes one `rotate` per card per pointer frame. Phones held 60fps in every case measured.

## r451 - tray lines: spacing, cursor tilt, comet ripple (`js/tray-fx.js`)
The painted ring stack is baked per settings by `trayFxRingString` from `trayFxGeom(n)`: each line is
thick px + a 1px soft edge + a dark gap of `gap * (1 + grow%)^i` (Line spacing / Spacing growth sliders).
The pointer's glow (`--tray-hv` at line `--tray-hp`) and tilt (`--tray-tx/-ty`, -1..1 x the Cursor tilt
slider) are their own properties, so the ambient ripple keeps running under them: ease in, hold
`TRAY_HOVER_HOLD_MS` (500) after leaving, ease out. A tilted line slides by `w[i]` (0.6 of the gaps outside
it) and the dark gap after it slides with the next line, so gaps close on the leaning side and lines keep
their thickness. The clear-centre cap counts a line only if it clears the centre at full lean. Ripple is a
comet (sharp front, tail behind) over each tray's OWN line count, restarting at the border. Store is now
`lethe.trayFx.v2`, overrides only; v1 is carried over once with its old fade 50 dropped (default 70).

## r452 - dev panel: collapsible sections and docking
A dev tab with 3+ visible sections folds each under its title (start closed; `devSetupCollapse`, one delegated click). On HUD & Display the panel docks over the info column so the grid stays visible (`devApplyDock`); opening a section marked `data-affects-info` moves it over the grid. Portrait docks above the grid. Too small a box falls back to centred.

## r453 - challenge cards v2: Flow, fall cards, arrival and effects (`js/challenge-round.js`)
- **Each card carries its own state** on the board object (`card.cr`: kind, tier, `diff`,
  prog/seen, `src` 'seq'|'flow', `timeLeft`, `done`), so two can share a board and a save keeps
  them with gridData. `crCards()` lists them; `crQueue` holds ids leaving, drained by `crDrain`
  (never mid-fall, never while a round is over; `crOnRoundStart` drains a card the last hand solved).
- **Arrival:** `crBeginArrival(src, tier, idx)` picks a valid cell (`crSpotsFor`: a playable
  neighbour for every card, fall cards in fixed rows), pulses it (`.cr-tele`, `CR_TELE_MS` 3s in a
  challenge round, 5s in Flow), sinks the old card with the animation lab's Sink look, and drops the
  challenge card in from above (`crFxLand`).
- **Flow (owner spec):** `CR_FLOW_PER_CYCLE` (2) cards per boss cycle, planned off the session clock
  (`crFlowPlanCycle`: at least `CR_FLOW_TIME`+5s apart, none within `CR_FLOW_BOSS_GAP` (60s) of either
  end of a boss), `CR_FLOW_SPICE` 10% chance of a second card 15s later, at most two at once. Each
  card has `CR_FLOW_TIME` (60s) of its own, ticked from the round tick (`crTick`), so it pauses with
  the clock and survives level-ups. Solved: +credits, +seconds (`rewindTime`), +1 reward next level-up;
  timed out: the same taken away and one fewer reward (`crTakeFlowRewardDelta`, read by `flowrArm`,
  never below 1). Amounts by difficulty: `CR_DIFFICULTY[kind+tier]` -> `CR_FLOW_STAKES` (1: 5/10s,
  2: 8/15s, 3: 12/20s). **The owner will assign difficulties after play**; until then they follow tier.
  `flowTriggerBoss` clears Flow cards (`crFlowCancel`); `flowEndBoss` re-plans (`crFlowNewCycle`).
- **Fall cards** (tier 2, every mode): `colfall` spawns in the top row, locks discards in its column
  and is solved after falling `CR_FALL_NEEDED` (2) times; `rowhit` spawns in the bottom row, locks
  discards in its row and is solved after 2 cards fall onto it. `crBeforeFall`/`crAfterFall` bracket
  `removeAndFall`; `crDiscardLocked` refuses in `doDiscard`; `crPaintLocks` draws the hatched band
  from `render()`'s tail.
- **Achievable by construction:** named hands come from `achievableHandTypes()` filtered by
  `handIsActive`; sizes/suit counts/type counts are capped; "N in one hand" is set from the median of
  recent hand scores (`crRecent`), not the goal.
- **Looks and sounds per family** (`crFamily`: slap = hand asks, tap = touch, thud = fall cards):
  increment, solve (gold check, sparks), fail (grey, shake), leave. Face: difficulty pips (Flow) or
  1/3 (round), glyph, task, to-do boxes (`crBoxes`), Flow's draining timer (red in the last 10s, ticks
  in the last 5). Synthesised sounds `sfxChallengeWarn/Land/Slap/Tap/Thud/Solve/Expire/Tick`,
  catalogued under Challenge in `js/audio-assets.js`.

## r454 - only the big trays move; small trays are quiet; Larger text reaches tooltips
`TRAY_FX_MOVING` (Knacks, hand preview, Tricks) are the only trays the ripple / pulse touches. Every
other tray gets `--tray-loud` (trayFx.small, default 35%) on its lines and outer glow, and
`--tray-amp: 0`. The ripple is slower (`trayFx.speed`, 1.4s a line), speeds up a little as it goes in
(`u^1.25`), and has a softer front and longer tail (`TRAY_RIPPLE_FRONT` / `_TAIL`); the previous comet
(`--tray-pl` lines further in) is drawn too so its tail finishes fading as the next one starts.
Default line thickness is 1px. Score / goal / credits text is white (end of css/style.css).
`body.big-text` sets `--text-z` (1.15), multiplied into the tooltip CHILDREN's zoom
(css/menu-size.css), never the host the placement code positions.

## r455 - Flow's challenge warning is 10s and can be refused
In Flow the arrival warning MARKS A CARD (`t.cardId`) for `CR_TELE_MS.flow` (10s) of live play, counted
in `crTick` (so it waits out pauses and level-ups) and shown as a countdown on the pulse. `crTeleTrack`
(run from `crPaintLocks`, i.e. every render) keeps the pulse on that card if it falls or is swapped.
**Discarding the marked card refuses the challenge** (found back in `drawPile`: the warning drops,
`sfxChallengeDodge`, "Challenge refused"); a marked card that is played leaves the warning on its last
cell. The first two warnings of a run say so. The challenge round (Classic/Schedule) keeps its 3s
cell pulse and cannot be refused.


## r460 - every tooltip takes the same desktop size (css/menu-size.css)
`--tip-z` (declared on body: `--menu-z` x `--text-z`) zooms the CHILDREN of `#entity-tip` and of the
older tooltips (`#trick-tooltip`, `#knack-tooltip`, `#reward-tooltip`, `#challenge-tooltip`,
`.sleight-tooltip`, `#sleight-grid-tooltip`, `#card-enh-tooltip`, `#sq-tip`); each host's px
max-width and padding are multiplied by it. Hosts are never zoomed (placement writes viewport px).

## r461 - Hard Labour pays per club; a card's x pips multiplies the whole pip total
- **Hard Labour** pays its current rung (base x 2^n) on every club SCORE, on the club's beat, replays
  and a dual card's club ghost included. A timeline event can carry `vals` (one value per replay); the
  dance swaps `value` per rep. Rungs interleave as the dance plays them (real rep 0, ghost rep 0, real rep 1...).
- **The ladder now advances after the dance** (`clubHitsPending`, added in `scalingCount`). It used to
  advance above the canonical score, so every hand was scored as many rungs too high as it had clubs.
- **A card's x pips (`permXPips`) multiplies the WHOLE running pip total** (owner's call), last in the
  card's beat, once per replay. Its event has `scope: 'total'`; the dance banks the beat then multiplies.
  calcScore banks each cell per replay in `_bankCell` (card pips, then x pips, then its ghost) so the two agree.
  Per-card payer pips (Early Bird, Get Even...) are now added in the loop so a later x pips multiplies them.
  A muted or Leaden card's x pips does not fire. Straight Shot reads the card's pips x its own x pips.

## r463 - trays: no idle motion; the Pit look to compare (`js/tray-pit.js`)
Owner's rule: a tray moves for exactly three things: an entity lands (`trayFxKick 'in'`), leaves
(`'out'`), or triggers (`trayFxTrigger`, a 240ms +35% flare, hooked on the dance's `dncReleaseReal`
for chips inside `TRAY_FX_MOVING`). The ambient ripple/pulse, the hover glow and the cursor tilt are
gone (their stored settings are dropped on load); `--tray-ph` rests at `TRAY_PH_REST` (-9).
**Pit look** (dev -> Aesthetics -> Tray look; off by default, `lethe.trayPit.v1`, overrides only):
each tray gets an SVG painted to its own size (`trayPitSvg`, crisp edges, repainted only on resize /
class change): four mitred trapezoid walls of `steps` terraces narrowing by `persp`, one light from the
top left (top/left walls dark, bottom/right lit) or `light:'below'` (the colour rises from the floor),
`view` shows more of the far wall, the top lip shadows the floor. While on it replaces the ring stack
and the tray background (`#tray-pit-style`), and takes the three reactions over (`trayPitKick` /
`trayPitTrigger`, WAAPI brightness). Presets: shadow, quarry, glow.

## r464 - the pit is the default tray look, with a glowing ring
`TRAY_PIT_DEFAULT.on` is 1 (store `lethe.trayPit.v2`; v1 carried over once without its `on`, since r463
shipped it off). A 1px ring in the tray's full colour sits `ring`% (50) of the way from rim to floor,
following the walls' perspective, over a blurred copy of itself (`ringGlow`, 0 = no ring; filter `#rg`).

## r465 - challenge ladders; Flow's warning marks a cell (`js/challenge-round.js`)
- **Flow warning is a CELL** (owner): plays and falls do not move it; whatever card is there when
  the 10s count ends is replaced. Discarding the card IN that cell refuses the challenge
  (`crTeleOnDiscard`, from `removeAndFall`'s 'discard' mode). `crTeleTrack` only redraws the pulse.
- **Every challenge is a LADDER** of tiers `{ d, n }` (`crTypeDefs`, owner's table): touch 1/4 2/5
  3/8 · low hands (Pair, Run of 3, Three of a Kind) 1/3 2/5 3/7 · Straight 2/2 3/4 · Two Pair, Run of
  4 2/3 3/5 · Flush, Full House, Straight Flush 2/1 3/2 · Four of a Kind 3/1 · suit (one hand with 3
  of a named suit) single tier, d3 at Selection 3 else d2 · size (hands of 4+ cards) 1/2 3/5 · types
  2/3 3/5 · big hand 2/1.3x 3/1.8x of recent typical · fall cards 1/2 2/3 3/5. "Touching hand" is
  gone. Types are offered only when the board can make them.
- **Clear, raise, take:** reaching a tier BANKS it (`crAdvance`). With a higher tier the card glows
  (`.cr-cleared`, "MORE?"): tap takes the banked payout (`crCollect`), double-tap raises
  (`crTap` -> `crRaise`, no extra time, counts carry). Unanswered, it takes the payout after
  `CR_CLEAR_HOLD` (6) live seconds. A raise that fails loses everything banked and takes the raised
  tier's penalty (`crFail`). Payout/penalty = `CR_FLOW_STAKES[d]` (credits everywhere; seconds and
  a reward in Flow).
- **Challenge rounds use ladders too:** a card counts as done for the round the moment its first
  tier clears (`q.counted`), the next card comes after it is taken, and a raised round card holds
  the goal open (`crHoldsGoal`) until it banks or the clock runs out (then it no longer counts).
  Card N of a round rolls a type whose ladder starts at difficulty N.
- Face: one pip per tier (green/amber/red by difficulty; filled = banked, ringed = current),
  progress boxes (<= 5) or `n/of`, the timer in Flow. Sounds `sfxChallengeClear` / `sfxChallengeRaise`.


## r468 - the owner's card animation picks are the defaults
`CARD_ANIM_DEFAULT` (js/card-anims.js): swap Leapfrog, fly Pinball, discard Sink, cut Snip, buff
Stamp, boss Static, idle Watch. The store holds only choices that differ from these. Tuned to the
owner's notes: Leapfrog 10% slower, the jumper (always the first-picked card, `r1,c1`) larger at the
top of its arc, both cards snapping past and settling. Pinball takes `CARD_FLY_MUL` 1.2x; the dance
multiplies its flight by `cardFlyMs()` so its beats wait for the landing. **Sink** hides the card and
plays a stand-in copy (`caStandIn`: no card id, first child of the board so every card paints over
it) for `CA_SINK_MS` while the board only waits 200ms, so new cards fall in over it; it tips onto a
corner (3D tilt about the diagonal), spins at most 60 degrees and dims to 65%. **Snip** cuts with a
thin dark line (no glow; the stand-ins strip `flowr-*` and selection classes) and both halves sink
the same way. **Stamp** is 20% slower; its ring is fainter, travels to 1.9x and takes the buff's
colour (`caBuffColor(e)`, passed from `enhanceCardKey` via `cardAnimOn(kind, els, opts)`).
**Static** cycles the channel change's own noise frames (`ccNoise`) with scan lines and a rolling
bar, and splits the card red / blue. **Watch** (new) is Attention (10% less sway) plus Gaze: the
other cards turn toward the newest selected card (`selected`'s last entry), or the pointer when
nothing is selected. Closing the lab re-applies the idle look (a preview borrows the gaze).

## r471 - the Machine panel skin to compare (`css/skin-machine.css`)
Cassette futurism with a little CloverPit grit, under `html.skin-machine` (`.mc-cream` = beige housing).
Dev -> Aesthetics -> Tray look: `trayPit.on` 0 lines / 1 pit / 2 machine (charcoal) / 3 machine (cream);
`trayPitOn()` is >= 1 (the WAAPI reactions), `trayPitDrawn()` is the SVG pit, `trayMachineOn()` the skin.
`#stage` is the housing (grain SVG, grime, seams at 41.35% / 90.6%, corner screws); every tray is a dark
glass window with a 3px bezel and a backlit colour strip on its top edge, which lights (`.mc-lit`,
`trayMachineLamp`) on a trigger (140ms) and a land (420ms). Keys are matte keycaps. The bay bezel goes on
`#grid`, not `#grid-slot` (the slot also holds the Focus bar). Pit stays the default.
**r480 (owner):** windows are a thin RECESSED edge (inset shadow on top, 1px lit lip below; no raised
bezel), the colour band is gone (a trigger now glows the window from inside in its tray colour,
`--mc-in` on `.mc-lit`), and the CRT layer (scanlines, glare, edge falloff; `::after`, z 40,
`--mc-scan`) is ONLY on the displays: #grid and every window. Housing and keys carry no grain or
scanlines. **Never give `#hand-preview-area` the layer**: in landscape it is a static wrapper, so its
`::after` filled the whole stage.
## r473 - the event log and the bug report (`js/devlog.js`, `js/bug-report.js`)
`dbgEvent` keeps 600 lines; each carries a state stamp (`dbgCtx`: mode, level, quarter, clock,
score/goal, board shape, boss/approach/challenge/ended/paused/anim/fall/takeover), printed only
when it changes. Identical lines in a row fold into a count. Errors and promise rejections log a
trimmed stack, and each distinct one keeps its state and a board picture (`_dbgErrors`).
console.error/warn are logged. The buffer is mirrored into `lethe.bugLog.v1`, so the next page
load can still report it. `js/bug-report.js` (loads just before bootstrap) wraps the big moments
(`BR_TRACE`: bosses, challenge cards, round end, interlude, level-up, picks, swap, discard, falls,
time changes, saves) and every notice, and a 250ms watch logs board size/shape, card size and
#grid size/visibility changes; a board whose gridData does not match gridRows x gridCols is a WARN.
`dbgCardStr` names a cell (`UNDEF` = outside gridData, `·` = empty, CH:/SL:/STONE).
**Settings -> Help -> Copy bug report** (`bugReportText`): build, device, run, loadout, board,
errors, log, previous page load. Clipboard, then execCommand, then a selectable box. The first
uncaught error of a page load prints a notice pointing there. A new big moment worth tracing goes
in `BR_TRACE`.

## r473 - the shop on top of a pick; the boss wipe
The pick's capture listeners on PLAY / DISCARD / swap stand down while `shopGridActive`: BUY twice
under a pick's Shop tile used to skip the pick, and LEAVE then restored the pick's 4x6 onto the 4x4
board (cards shrank, `getReachable` read `undefined`, every render threw, the board vanished).
`getReachable` now skips a missing cell. `playHand` refuses during Flow's boss wipe
(`flowBossFighting && !bossActive`); a goal cleared there opened the reward chain over the boss.

## r474 - card animation speed, Focus speed-up, Watch rebuilt
- **Speed** (lab sliders, `lethe.cardAnimSpeed.v1`, overrides only): `caSpeedCfg.speed` (default
  0.6, so every look is ~1.67x as long as built) and `focus2` (default 1.5: at Focus x2 every look
  runs 1.5x as fast, linear from x1, Focus read from `focusMultiplier()`, capped at x4). `caSlow()`
  is the one length multiplier: caAnim / caKeep / caWait / caOverlay / caSinkInto scale through it,
  CSS overlay animations read `--ca-k` set on the overlay, and `cardSwapMs()` / `cardFlyMs()` include
  it so the game's waits match. The lab's "Preview at Focus" slider (`_caLabFocus`) is lab-only.
- **Watch**: no shrink or dim (own class `ca-idle-watch`). Nothing selected: cards look around
  slowly (`caGazeWander`, a timer, 2-5 degrees, `.ca-wander` 1.6s transition). A selection: every
  other card turns to the newest selected card (max `CA_GAZE_FIX_MAX` 9 degrees, `.ca-fixed`).
  The pointer is not used. **Gaze had been invisible**: 900px perspective turned a 9 degree lean
  into under 1% edge change; now 320px, and `caGazeFrame` re-adds `.ca-gazing` every frame. The
  gazing transition list repeats the card's own transitions so adding rotate keeps them.
- **Pinball** hops `h * .35` AWAY from the tray (opposite the flight vector) before flying.
- **Sink** stand-ins go before the first `.card`, not the first child: the board's background
  layer (the swirl) is a child of #grid and was painting over them. Fall 1300ms; `.sel-num` stripped.

## r475 - Autopilot, the reward title is on the panel, names never clip, an empty-UI preview

- **Autopilot** (legendary Sleight, `js/autopilot.js`, `BAL.autopilot`): -5 Focus when it lands (first round tick that sees it), a 30s countdown ring (`sleightLifeLeft` -> `autopilotLifeLeft`), then it plays the best hand on the board, waits for the dance and the fall, and repeats until the board has no hand, the round ends, or `max_hands` (0 = no cap). Hand k applies Focus k times (`focusExtraApplies` adds `autopilotFocusExtra()`, read only while that hand is in `playHand`). Then it discards itself and cycles. Taps are ignored while it runs (`onCardTap`). The board search (`autopilotBestHand`) walks connected shapes up to the Selection Size (5, or 4 on boards over 30 cells), allows one kicker at a 0.8 weight, shuffles its start cells (fxRandom) and retries when its 2,500-shape budget runs out before calling the board empty. Measured: ~11ms on 4x4, ~94ms on 7x7; at max Focus the score roughly doubles every hand (8 hands ~75k), so it is a round-ender.
- **The current reward step has no tab.** Its title is `.fbg-title`, text in a `--fbg-head` (15px) band at the top of `#flowr-bg`; the panel grows by that band and is centred half a band higher so the board inside does not move (0 on the deck edit). The queued tabs are behind the panel (`#flowr-stack` inserted before it at z-index 0), anchored by `bottom` to the panel's top edge with height 0, so the Queue tile / hover spread (`--fst-step` 14px) can only grow UP. The fading ghost carries the title as `.ffl-title`.
- **Names are refitted when the webfonts land** (`refitAllNames` on `document.fonts` loadingdone / ready). The fonts come from Google, so a name fitted in the fallback face and then drawn in Orbitron spilled off both edges and lost its first and last letters. `fitWrapIfClipped` measures the drawn glyphs against the name's parent and, if they still spill, returns the name onto a second line (`.fit-wrap`, owner's pick over shrinking it).
- **`index.html?blank`** hides every glyph (text, numbers, emoji) without moving the layout (`js/blank-ui.js`, `css/blank-ui.css`); `?blank&screen=board|pick|reward|shop` opens a screen. `empty-ui-preview.html` wraps it with screen buttons.

## r478 - challenge stakes push harder; seconds everywhere; the mini grid
- `CR_FLOW_STAKES` is credits 4 / 9 / 15 and seconds 10 / 16 / 24 for difficulty 1 / 2 / 3 (owner:
  reward pushing the ladder). Seconds are paid in every mode now, not only Flow (`crCollect` rewinds).
- The extra reward needs difficulty `CR_BONUS_D` (2) or higher. Flow: +1 reward next level-up (and a
  failed d2+ tier takes one away; a d1 fail does not). Elsewhere: a free **mini grid**
  (`crRound.minis`, also counted for a cleared card paid at the round's end), opened by `crSettle`
  after the penalty grid and before the ordinary rewards.
- **Mini grid** (`rewardGridMode 'mini'`, `openMiniGrid(done)`, js/reward-grid.js): always 3x3,
  ordinary buff/debuff checkerboard, no guaranteed tiles, no destination, 2 Tricks minimum, its own
  seeded stream, not counted in `rewardGridsSeen`, never red, HUD reads BONUS. Hands back to its
  caller like the penalty grid (a Limit Break tile still opens its screen first). Dev: Open Mini Grid.
- Fix: goal met and every card done with no hand to end the round (last card cleared by a fall) used
  to clock out through the legacy level-up and skip the interlude (prize grid lost); `crOnClockOut`
  now ends it through the interlude.

## r479 - Autopilot has 15 charges
`durability: 15`. Each hand it actually plays spends one (`handsPlayed` rose across the `playHand` call); at 0 the run stops even if the board still has hands, and `discardToPlayed` drops the spent card for good. With charges left it cycles back into the deck as before. The Focus multiplier count (hand k applies Focus k times) still restarts every time it engages.

## r482 - spot challenge cards: 25% of ordinary rounds (`js/challenge-round.js`)
An ordinary round in a node mode (`isActMode()`, not Survival/Flow, not a boss, not the walkthrough,
not a challenge round) has `CR_SPOT_CHANCE` (25%) of ONE challenge card, src `'spot'`. Rolled once per
level in `crOnRoundStart` (`crSpotRoll`; `crSpot.rolled` guards the resumes that also run
startRoundTimer), arriving at a random clock value that leaves its 60s clock plus 10s (`crSpotTick`).
It behaves like a Flow card (`crTimed(src)`: 10s refusable cell warning, 60s clock, ladder, stakes);
a d2+ take queues a mini grid (`crSpot.minis`), a fail takes credits and seconds only. At the round's
end `crSpotSettle` (first thing in `crSettle`) drops a pending warning, removes a card still on the
board (a banked tier is paid, an open one costs nothing) and opens the queued mini grids. `crSpot` is
in SAVE_VARS. Dev: "Classic: Challenge Card Now".

## r484 - Quarter resource limits (QRL, `js/qrl.js`)
Owner's rule: in quarter N a card has N buffs working, takes replays from N sources, and a Trick
holds primes from N sources. `qrlLimit()` is the one number (Infinity when off); it applies to
`actStructure` modes and Flow, where the quarter is `survivalBossesBeaten + 1` (capped 4).
**Flow is now 4 bosses** (`SURVIVAL_BOSS_COUNT`), one per quarter. Dev -> Change the game now has
the switch (`lethe.qrl.v1`, stored only when off).
- **Buffs:** kinds are pips (incl. scaling pips), mult (incl. scaling), x pips, x mult, replay,
  time, credits, Focus (`QRL_BUFF_KINDS`; penalties always apply). A card may HOLD more; when it
  scores, `qrlActiveKinds` picks `limit` at random, deterministic on `qrlSeed`, which advances at
  the end of `scalingCount` so the preview, the score and the payouts after it agree. Every read
  goes through `qrlBuffOn(card, kind)` (calcScore, playHand's time/credits/Focus, growCardScaling).
- **Pickers** grey a card that cannot take a NEW kind (`qrlCardFull`): Flow deck editor buff ops
  (`flowrPaintQrl`, `.qrl-full`), the Bench event's chips, Payout Pick's Boost. Hover/tap gives
  "Quarter resource limit (QRL) reached" + the rule. The only place QRL is explained.
  Grants that go past the limit anyway (random-target events: Wager, Bargain, Forge) are allowed
  and print "Clearance granted for early resource expansion" (`enhanceCardKey`).
- **Replays:** calcScore lists every source on a card (`_srcs`) and keeps the `limit` biggest; a
  cut source is zeroed so the ledger never bills it. Layered-hand replays are not a source.
- **Primes:** `primeTrick(t, n, { src })` refuses a new source past the limit (`t._primeSrc`,
  cleared with `_primed` when spent). Sources: wild_heart, prime_times, understudy, hallmark,
  muscle_memory. Mirror, Move as One, forced fires and `_rank` are not limited.
- **Printouts** (`qrlNotice`, once per round per kind): "Only N buff per card permitted in QN due
  to QRL", "Replays are limited to N source(s) in QN due to QRL", "Tricks are limited to N prime
  source(s) in QN due to QRL".
- Not covered: reward-grid buff tiles (their card is fixed by the tile), Heartwood and Absorb
  (write the maps directly, no clearance note), `_vulturePause` / Whetstone.
## r485 - the shop survives its opener closing
`shopGridSaved` records `owner` ('pick' / 'map' / null). `shopRestoreSize` puts the saved size back
unless that owner closed while the shop was up; then the board under the shop is the play board,
sized from `gridData` (or the limits if it is ragged), with a WARN in the log. The Survival/Flow
"opened from the pick" close branch no longer re-pauses the clock when the pick is gone (the next
round is already dealt); it renders and restarts the round timer only if none is running. Belt and
braces under r473's button guard: verified by closing the pick underneath an open shop.

## r486 - phone trays: zigzag Tricks, stacked bars (`js/tray-zigzag.js`, `css/tray-zigzag.css`)
Settings -> Display -> **Trick tray on a phone** (`trickTrayLayout`: zigzag default / tilt) and **Phone tray layout** (`phoneTrays`: side / stacked -> `body.pt-stacked`, two full-width bars at 65% height). `fanTrickTray` hands portrait to `zigzagTrickTray` when on AND the row does not fit flat (r492; a row that fits stays an ordinary row): tiles placed by left/top, alternate rows, upper row on top. Turns: slide left by `w - 2*step` (room reserved on the left), come forward toward the tray middle at x`scale`, slide back, hold, return; after the top row, the lower row drops clear, trades z, rises, and its tiles go. Stops while a hand scores, a Trick is lifted or its tooltip is open, paused, reduced motion. Knobs: dev -> HUD & Display -> Zigzag tray (`lethe.trayZigzag.v1`, overrides only). Side-by-side halves are exactly 50% each; phone preview cards are 15% smaller (`PORTRAIT_PREVIEW_CFG.cardScale`).

## r483 (machine-panel branch) - the panel, second pass (`css/skin-machine.css`, `js/machine-skin.js`)
r487: merged to main as a dev option (Tray look -> machine panel); the pit stays the default. Further tuning on the `machine-panel` branch.
- **Screens vs housing:** every non-housing part is a domed-glass screen in a recess: `::before` is the
  dome (glare, corner falloff), `::after` the tube (scan lines + a soft RGB grille, `mix-blend-mode:
  multiply`, so dark glass stays black). Housing and keys are grained and grimy (`--mc-grain`,
  `--mc-grain-lt`, `--mc-grime`), never scanlined.
- **Text** in #stage is VT323 (shipped in `fonts/`, OFL, as 'VT323 Local'), card faces excepted, with
  `font-size-adjust: .56`. Readout numbers take `#mc-crisp` (anti-aliasing thresholded away + a bloom).
  A live SVG mosaic was tried for "pixelate everything" and dropped: 60 -> 20 fps on the board, and its
  dilate erases dark strokes on light card faces.
- **Fliers under the housing:** a body-level `position:fixed; pointer-events:none` element with no id
  is moved into `#mc-fly` (`mcAdopt`), whose mask is opaque over the screens (`MC_SCREENS` rects) and
  `MC_FLY_GHOST` (16%) elsewhere, recomputed every frame while anything flies. #grid clips its overflow
  (`overflow-clip-margin: 6px`) so falling cards come out from under the housing.
- **Focus gauge** is a fixed screen: in the skin `focusFxLoop` shakes `#focus-active-segment` (62% wide)
  instead of `#focus-bar-outer`; `#focus-mult-readout` rides on the fill (`--focus-fill` on the wrap,
  set in `syncFocusMeterState`) inside 22px of head room.
- **Clock** is a flip clock (`#mc-flip`, built over `#clock`, whose text is hidden; a MutationObserver
  on #clock flips changed digits), always four digits, flat black with faint static, no urgent colour.
**r486 (machine-panel, owner):** SCORE / GOAL labels hidden (blank screens, numbers alike); the goal
screen IS the progress bar (`#score-progress-bar-wrap` stretched to `inset:0` under the number, same
width writes and colours, 55%). Fliers are fully hidden under the housing (`MC_FLY_GHOST` 0). Desktop
credits bar is level left, credits right. **Panel words** (`MC_WORDS`, js/machine-skin.js): DISCARD
reads DEFER, the SWAP and credits emoji go, the FOCUS chip drops its x. A word is never deleted: the
game's text is wrapped in `.mc-game` beside a `.mc-panel` twin and CSS shows one (`display: contents`
for the twin so it stays in its line run), because the reward step saves and restores the key's markup.
Keys are engraved: white enamel in the cut (dark lip above, lit lip below).

## r491 - the score tally speeds up with Focus
`dncPace()` (js/dance-clock.js) now also multiplies by `dncFocusPace`, read once per hand in
`dncResetAccel` from `caFocusPace('tally2')` (js/card-anims.js): `tally2` (default 1.5, lab slider
"Score tally at Focus x2", same store as the card speed) at Focus x2, linear from x1, Focus capped
at x4. The card fly already carries Focus through `cardFlyMs`, so the dance's flight divides by
`dncPaceNoFocus()` instead of counting it twice.

## r496 - a click PINS a tray Trick's tooltip (`js/tricks-ui.js`, `js/tray-lift.js`)
Hover still shows the bubble and the lift still leans toward the cursor. A click pins (`_trickPin`):
the bubble stays, hover on other Tricks leaves it alone, the lift freezes (`trayLiftFreeze`; mouse
only) and the marquee stops, so the pointer can cross the tray to Sell. Closed by clicking the Trick
again, the bubble's X, a click elsewhere, Escape, or the sale. A re-render hands the pin to the new
chip (`trickPinReanchor`, `trayLiftReanchor`). Every chip, marquee copies included, gets the click
(`attachTrickClick`); before this the copies had none. The board's tooltip-dismiss pointerdown in
`js/sleights-runtime.js` stands down for tray chips, or it unpinned before the click landed.

## r497 - card face, stock bulbs (`js/card-face.js`, `js/stock-bulbs.js`)
- **Card face** (dev -> Aesthetics -> Card face, `lethe.cardFace.v1`, overrides only; `html.cf-*`):
  `print` (default) draws rank in VT323 with speckled ink (SVG `#cf-dot`, noise thresholded
  into a mask) on rank and suit; `phosphor` makes each card a black glass screen, rank and suit
  glowing in the suit colour (`--pg`), scanlines; `classic` is the old Cinzel face.
- **Stock bulbs** (dev -> Aesthetics -> Stock bulbs, `lethe.stockBulbs.v1`, off by default, a
  preview for the owner): one pilot lamp per point of a limit's MAX in `#sb-layer` (child of
  #stage, placed in design px from live rects every 150ms, repainted only when state or layout
  changes, and at once from `updateSelectionUI`). Swaps / discards: a column between the board
  and the key, green left / red used / dim locked. Hand / Tricks: a row on the tray's rim or
  beneath it (`trick: 'rim'|'below'`), blue used / green free / dim locked; portrait hand row sits
  in `#sel-count`. A new unlocked bulb flickers, flashes, settles (`sbExtend`, 1.4s). The x/y
  readouts it replaces get `visibility: hidden`. Shown only while `#sel-count` is live and not
  on a reward grid or the shop.

## r499 - the board heartbeat is gone; the clock tick has its own timer
Owner: the grid heartbeat (r183, a swell falling down the board every 10s) is gratuitous next to the
Watch idle look. `js/heartbeat.js`, `heartbeat-preview.html` and the dev section are removed. The
clock's tick (`pulseClockWithWave`, js/clock-fx.js) now runs from `js/clock-tick.js`
(`startClockTick` / `stopClockTick`, every `CLOCK_TICK_SEC` 10s, started with the round timer and
stopped where the heartbeat was). Anything above that says a look "composes with the heartbeat's
transform" still holds for `--frzr` / `--grds`; the `--hb*` vars are unset (CLEANUP.md 1c).

## r500 - Line Quotas made loud (`js/level-types.js`, `css/level-types.css`)
- **Odds:** from level 3 a Flow level is Line Quotas at `LEVEL_TYPE_LINES_CHANCE` (15%) and Relay at
  `LEVEL_TYPE_RELAY_CHANCE` (12.5%), one roll, lines first (dev -> Probabilities, "Flow shaped level chance").
- **Reward floor:** a cleared Flow lines round pays at least `QUOTA_LINES_REWARDS` (3) reward screens
  (`quotaLinesRewardFloor()`, read in `flowrMaybeStart` before the level-up clears `roundQuota`).
- **Onset:** the first `QUOTA_INTRO_TIMES` (4) lines rounds open on an explainer card over the board
  (`#q-intro`, count in `lethe.lineQuotaIntro.v1`, not during the walkthrough) and the round tick holds
  (`quotaIntroHold`) until GOT IT; later rounds get a 1.9s banner. Then the lines draw on one at a time.
- **Colours:** each line has its own (`QUOTA_LINE_COLORS`, `l.hue`) on its band, pill and HUD meter. The
  goal bar becomes one meter per line (`roundQuotaPaintHud`, `.q-meters`).
- **Fill:** `l.shown` trails `l.prog` and catches up with the tally's climb (`roundQuotaClimb(e)` from the
  dance; `handleDanceAbort` and a 9s net call it with 1). A filled line flares and locks faded
  (`.q-flash`, `sfxQuotaLine`, pitch rises per line). **The hand that fills the last line plays its fill
  and finale at once** (650ms), because Flow's pick takes the board mid-dance, before the climb.
  Finale: every line flares gold (`.q-final`, `sfxQuotaAll`). Board bands and meters are kept and
  updated by `data-qi`, not rebuilt, so a flash survives the repaints.

## r501 - Console mode and Stock display in Settings; the beige case
Settings -> Display: **Console mode** (the machine panel in cream, `trayPit.on` 3; off = the pit) and
**Stock display** (Numbers / Bulbs, `sbCfg.on`). Both default off. A settings row with `get` is a VIEW
of its feature's own store: it is not loaded, stored or applied by settings.js (only on a click, and
on Restore defaults), so the dev panel and Settings never disagree. The cream case is an 80s computer
beige (`--mc-house` #ddd2b2); its grain and grime are warm brown and lighter on balance, because the
black specks covered about a quarter of the surface and turned the beige grey (measured centre colour
#9c947d -> #cec1a1). All machine grain is 20% fainter.

## r502 - bulbs on the keys and tray edges; Console mode readouts (owner)
- Tray bulbs (Tricks, hand preview) are centred on the tray's LOWER edge ('below' centres them under it).
- Swap / discard bulbs sit on the key itself, flush inside its right edge (`.sb-flush`: lens only,
  no ring; an unlit one is dark glass). A column taller than the key minus 4px each end splits in
  half, one column each side of the label (`.sb-split`, a 2-column grid, left fills first). The
  desktop SWAP key splits; DEFER and the phone's keys take one column.
- With bulbs on or in Console mode, SWAP reads top to bottom (`writing-mode: vertical-rl`,
  upright); with bulbs on the key counts are `display: none` so they hold no space.
- Console mode: key letters are thickened sideways (two +-0.45px copies in the text-shadow);
  PIPS / MULT / FOCUS values are phosphor blue / red / purple (#5cc8ff / #ff6a52 / #cf8cff).

## r503 - fly-to-preview: the copy keeps its text size and marks; Sleights stand up
- **The flying copy is drawn at the board's zoom** (`flyGridCardToSlot`, js/score-dance.js). It lives on
  body, outside `#cabinet`'s zoom, while card text is sized in design px, so its text flew at 1/zoom (half
  size on a desktop). Now the copy carries `zoom: z` (z = rect width / offsetWidth) and every length it
  is given (left/top, the look's dx/dy and h) is divided by z. Measured at 1440x820: rank height / card
  height was 0.05 in flight vs 0.22 on the board; now 0.24. All four fly looks land within 2px.
- **Marks fly because they are part of the card.** `cardFlyClone` deep-clones the board element and strips
  only board-moment state (`CARD_FLY_STRIP`: selection, hints, the order badge, lab overlays). Every mark
  (buffs, curses, charges, states, rarity) must be drawn inside `renderCardAppearance`'s markup or as a
  class on the card; a mark drawn as a separate layer on `#grid` will not fly or show in the preview.
- **A Sleight stands up in the preview** (`.dnc-turn`, css/dance.css): its landscape business card turns a
  quarter and grows by 75/57 to fill the portrait slot. The turn is appended to each fly frame's
  `transform` (a standalone `rotate` would turn the flight path too). Sleights also flow in the preview
  row now (`.trick-card` is absolute on the board and used to fall out of line).

## r504 - a failed challenge charges its penalty one burst at a time (`crFail`, js/challenge-round.js)
Owner: feel the loss. The failed card STAYS on the board (shake, `cr-lost`), then every `CR_FAIL_STEP`
(640ms) fires one burst (`crFxPenalty`): the card kicks red, a red payout plate 1.7x the usual size
(`efxFly(..., 'loss', CR_FAIL_PLATE)`, js/payout-fx.js, which now returns its flight length) flies to the
readout it costs (-Ns to the clock, -N to the credits, -1 reward to the level in Flow), and on landing the
cost is charged, the readout jolts red (`.cr-loss-hit`) and `sfxChallengePenalty(i)` hits, each one lower.
The card leaves after the last burst and the "Challenge failed" notice prints then (printed first, it hung
over the clock the seconds burst flies into). Flow's reward is taken at once (a level-up mid-burst must
see it). `crFailGen` (bumped by `crReset`) drops pending bursts on a new run; `crFailing` keeps
`crOnRoundStart` from removing a card mid-burst, and that function now also queues any finished card the
queue lost (a resumed save).

## r507 - Flow's boss reshuffles; a dry deck settles low
`flowTriggerBoss` runs `flushPlayedDeck()`: Flow's boss comes mid-level, so the level's played cards used
to stay out for the whole boss. There is still no mid-round reshuffle when the draw pile runs out (owner:
running dry is a reason to take more cards). With too few cards, `removeAndFall` draws a column's cards
first and stacks them on the survivors, so the empty cells are at the TOP (it used to place by draw
order, leaving a gap under a card that fell in, e.g. a discard with an empty deck coming straight back).
`fillGridHoles` does the same when the deck cannot fill every hole: columns pack down, then fill from
the bottom, left column first.

## r508 - Autopilot plays at most 5 hands per landing
`BAL.autopilot.max_hands` 0 -> 5 (description reads it). With its 15 charges that is three landings at most. Verified: 5 hands, charges 15 -> 10, stop with hands still on the board, back in the deck.

## r511 - Console mode: nothing rides over the housing; fliers keep the screen door
- **What leaked** (filmed at 0.15x through CDP `Animation.setPlaybackRate`): the body-level fliers
  were all adopted into `#mc-fly` and masked correctly. What showed over the housing was the
  SCREENS themselves: `box-pop` swelled `#score-center` 1.32x past its recess, `subbox-pop` /
  `pmfJitter` moved the PIPS / MULT boxes, the Focus readout's `focusReadoutPulse` (1.5x) and
  width spilled off the gauge, and falling cards showed 6px above the board (the clip margin).
  In the skin: those pops are a brightness flash on the glass (`mc-screen-flash`), the jitter is
  off, the readout is 10px with no pulse, and `#grid` takes `clip-path: inset(0 -6px -6px -6px)`
  (no margin on top, where new cards fall in). The "-4s" time flash by the clock still prints on
  the housing: it is a label, like the banners, not a moving screen.
- **Screen door on fliers:** `mcAdopt` tags a card clone `.mc-door` (lines over the whole face)
  and a Trick tile `.mc-door-t`; the lifted / pinned Trick (`#tray-lift`, not adopted: it has an
  id and is meant to rise) gets the same. A Trick's door is drawn on its `.reward-cell::after`
  with the floppy's own box and cut corner, so the see-through corner stays clear.
- **Key bulbs** sit inside the key's LEFT edge (split either side of the label when too tall).
  Console mode with numbers: SWAP 12px + count 14px fit; DEFER's count is on its own line.
- **Tally dip fixed (every look):** the score climbs in js/score-dance.js used `now - start` with a
  frame timestamp that can be earlier than `start`; negative progress through the cubic showed the
  score below its old value for a frame (-5, or -110,325 at slow playback). Clamped at 0.
- Phone: the hand bulbs sit centred on the bottom of the preview's box, or of the Knacks box that
  shares its half of the strip (`js/portrait-panel.js`) while Knacks show.

## r509/r510/r512 (this session) - preview tray size, pause on the board, printer pins, console lasers
- Landscape `#selected-cards.dnc-active` keeps the resting 20.7% height (it shrank 7px whenever cards flew in).
- **Pause menu sits on the board**: `placePauseMenu()` (js/game-control.js) lays `#pause-panel` over `#grid`'s rect and zooms its contents to fit; the overlay is clear but still blocks taps. It lives inside `#cabinet`, so the cabinet zoom is divided out.
- **Printer notices**: a line hangs `holdPerLine` x (1 + 0.5 x how much longer than `avgChars` 26 it is); a tap pulls the slip; the pin keeps it up, pinned slips stack from the top and new slips hang below (`ptRestack`).
- **Reward confetti** (r514): in console mode `flowrFxHousingMask` masks `#flowr-confetti` to the `MC_SCREENS` rects (`mask-clip: no-clip`, pieces leave the slot), so it shows only through screens and stays under the chip.
- **Reward lasers**: `flowrFxOrigin` reads the zoom off `#grid-slot` (the chip arrives at scale .82, which put the first burst off centre). In console mode `flowrLasers` builds one wheel per `MC_SCREENS` screen (`.flz-clip`, z -1 in an isolated host, so under the screen's contents), beams the length of the whole stage, the housing hiding the rest. `flowrLasersClear` removes them.

## r515 - Flow Trick rewards include commons; stacked phone preview
- `flowrTrickPool` no longer drops commons (owner: only the boss reward grid lifts the floor). Every
  Flow reward is the ordinary `ENTITY_TIER_W` roll; measured 4,000 Trick screens: 71 / 22 / 5.6 / 1.3%.
- Stacked bars (`body.pt-stacked`): preview cards are `stackedFill` (90%) of the bar's height and the
  hand name is a column on the right (`--pt-name-w` 30%), family over size (css/tray-zigzag.css).

## r517 - phone trays (owner)
On a phone the hand preview (`#selected-cards`) takes no pit / console screen of its own (it sat
inside `#hand-preview-area`'s); in console mode the glass layers go on `#hand-preview-area`. The
shop's multi-buy line is a printed notice on a phone (`shopHintMaybePrint`: first 5 visits, then
15%, `lethe.shopHint.v1`); landscape keeps the readout. The phone Trick tray is left-aligned
(flat row and zigzag).

## r518 - the Reshuffle card (`js/reshuffle-card.js`); fall challenges take an IMPACT
- Deck empty, played cards to shuffle back, fewer than `RESHUFFLE_BOARD_MAX` (18) cards on the
  board, none already there: `removeAndFall` deals a RESHUFFLE? card into a hole the deck
  could not fill (lowest hole of the emptiest column, after every deck card of that fall). A board
  object (`_isStone` + `_isReshuffle`, `_temp`): falls and renders only. Double-tap
  (`reshuffleTap`, from `onCardTap`): `flushPlayedDeck()`, leaves through `removeAndFall`
  'discard', which refills every hole. **r527 (owner):** the cost is `RESHUFFLE_CAP_CUT` (30) off
  Starting Time (`limits.round_time`, floored at its min), face "-30s": the live clock keeps its
  seconds, later rounds start shorter (Flow: the next session). Refused at the floor.
  `fillGridHoles` drops it once the deck has cards again.
- Fall challenge cards (`colfall` / `rowhit`) read IMPACT N×: the card falling OR a card landing on
  it counts, for both kinds, once per fall (`crAfterFall`). Placement and locked lines unchanged.

## r523 - pause menu NEW RUN; the Knock-On knack
- **New Run** (pause menu, `restartRun`, js/game-control.js): one confirm, then a reload like Home with a
  `lethe.newRun.v1` note in sessionStorage (mode id + picker answers). Bootstrap reads and clears it
  (`takeNewRunRequest`), keeps the main menu hidden and starts the same mode on `load` (`launchNewRun`).
- **Knock-On** (rare knack, `knock_on`): `incrementLimit` calls `knockOnLimit(id)`; any limit but Focus Cap
  going up raises one more random limit (weighted, not Focus Cap, not the same one), with a printed notice.
  The second raise does not knock on. A multi-step grant knocks on once (`incrementLimit(id, { noKnockOn })`).
  The Bargain-style event that writes `limits.swaps` directly calls `knockOnLimit('swaps')` itself.

## r525 - knacks grow after bosses; Flow boss goal; Swap Shop / Harvest paid twice
- **Swap Shop, Harvest, Curator** (`KNACK_BOSS_GROW`, js/limits.js): each boss beaten (`endBoss` success),
  each owned one has `KNACK_BOSS_GROW_PCT` (60%) to give 1 more (`knackBossGrowth`, in SAVE_VARS, reset
  in startGame), read by `computeRoundResources` and `trickCapacity`. Curator stays +1. One number in
  every mode (decided r558: Classic, Schedule and Flow all beat four bosses a run, so a per-mode table
  would buy nothing and the knack's sentence would have to change per mode).
- **Swap Shop / Harvest double count fixed:** `computeRoundResources` added them in baseSwaps/baseDiscards
  AND again under "round-start knack effects", so each paid +4 while saying +2.
- **Flow boss goal** (`flowBossGoalLevel`, js/flow-mode.js): boss N's goal is `goalForLevel(1 + 5N)`
  (`FLOW_BOSS_GOAL_LEVELS`), whatever level the run reached. The level-up after the boss resets it.
  (r687: levels 10 / 16 / 20 / 24.)

## r526 - Flow goals collapsed after Continue
`survivalEndlessFromLevel` is `Infinity` for a whole Flow run; JSON saved it as `null`, and on restore
`Math.min(lv, null)` is 0, so every goal after the first post-Continue level-up was the bottom of the
curve (700 at default tuning; the owner saw 1500). `_saveEncode` now writes non-finite numbers as
`{ __t: 'num' }` and `_saveDecode` reads them back; `applySavedState` repairs a pre-r526 null to Infinity.
Verified: Flow level 12, auto-save, reload, Continue, two level-ups: 13,100 and 16,350 (was 700, 700).

## r528 - challenge cards: level starts, the cell holds, hard hands are rarer (`js/challenge-round.js`)
- **Flow arrivals near a level's start** (owner): the session-clock plan is gone. Each Flow level
  (`crFlowLevelStart`, from `crOnRoundStart`, once per `level`) rolls `CR_FLOW_LEVEL_CHANCE` (50%)
  while the cycle has room (`crFlow.used` < `CR_FLOW_PER_CYCLE`, reset by `crFlowNewCycle`); a hit
  puts the warning up `CR_FLOW_LEVEL_DELAY` (3-8) live seconds in. Still never in the first minute of
  a cycle or once `crFlowMayRun` fails near the boss; the spice second card is unchanged.
- **A timed warning (Flow, spot) lands on its marked cell or not at all.** `crLand` used to fall back
  to a fresh spot whenever the cell stopped qualifying, and `crSpotsFor` refuses a SELECTED cell: lining
  the marked card up to discard it, or a Sleight falling into the cell, moved the card next door, or
  with no spot free dropped it silently. Now a selection on the cell is let go, a Sleight there cycles
  (`discardToPlayed`), and only a stone / challenge / Reshuffle card stops it. **Only the player's
  DISCARD refuses** (`crTeleOnDiscard` moved from `removeAndFall` to `doDiscard`; a Sleight leaving or a
  boss taking cards no longer counts).
- **Hand asks are weighted** (`crReqWeight`, `_crPickW` in `crRollReq`): `CR_HAND_W` (Two Pair / Run of 4
  0.8, Straight 0.6, Flush / Full House 0.5, Four of a Kind / Straight Flush 0.25, the rest 1), and a hand
  not played yet this run asks `CR_UNPLAYED_W` (0.6) as often once `CR_UNPLAYED_AFTER` (5) hands are in.
  `crHandPlays` (per-hand counts, bumped in `crOnHand`) is in SAVE_VARS.

## r529 - a Trick Slot or Curator tile makes room for a Trick in the same reward path
`rewardTrickRoom(keys)` (js/reward-grid.js) = free slots + `rewardTrickSlotGain` of each tile in the path
(a `_limitId: 'trick_slots'` limit tile, or a Curator knack tile, `_knackId`) - one per Trick tile.
A Limit Break tile and Knock-On never count. Selection refuses a Trick only when it will not fit AND no
slot tile is left on the grid (`rewardSlotTileLeft`), so either order works; `rewardPicksMet` (CONFIRM)
waits for room >= 0. On confirm, slot tiles land FIRST, apply on landing, and the Trick count flashes
gold (`pulseTrickSlotGain`, `.tray-slot-gain`) before the Trick lands. Also fixes two Trick tiles with one
free slot (the second used to be lost at apply).

## r530 - Flow rewards in the play board's box (owner's option 3)
- `gridSameBoxOn()` (js/grid-metrics.js): a takeover (`gp-active`) in Survival/Flow, not the shop, lays its
  grid in the last play board's exact outline (`_playGeom`, kept on every ordinary recompute): same
  pad and gap, cells stretched to fill (`gridSameBoxMetrics`, no card aspect). `gridSlotPin` pins
  `#grid-slot` at the play position in landscape (inline px, so gp-active / grid-screen / flowr-hold
  move nothing) and sets `body.gp-samebox`, which hides `#grid-topline` (the panel's title band and
  tabs use that room). The pin lasts the Flow chain; `flowrFinish` lets go. Portrait never moved.
- `fitEntityName` caps its width at the parent's content box and, for the shrink test, counts the
  trailing letter-spacing the browser wraps on ("Stimulants" 69.6 measured, 70 drawn, 69 box).

## r531 - score plates: white numbers, solid until the end (`js/score-dance.js`)
Two bugs made the plate numbers grey or off-colour. (1) `js/print-toast.js` (r433) defined its own
`ptInk`, which replaced the plate's, so `--pt-ink` got a kind name ('pipAdd') and the label fell back to
the legacy per-op text colour; it is `ptLineInk` now. (2) The fade lived in the flight's keyframes, so
the flight's ease-out stretched "fade at the very end" over 74% of real flight time and the plate went
see-through. The fade is its own linear animation now (`ptFadeFrames`): solid from the first frame,
gone in the last `PARTICLE_CFG.fadeMs` (60, at most a quarter of the flight). `particle-preview.html`
mirrors it (Fade ms knob). Time plates keep their black ink on white.

## r532 - the screen change: Flow rewards turn in (`js/screen-change.js`, `css/screen-change.css`)
Owner: the game is a piece of hardware, so the screen cannot just become another screen.
`screenChange(swap)` runs a first half, calls `swap()` when none of the screen shows, and runs the
second half. Flow's chain enters through it (`flowrArm`'s first `flowrShowStep`) and leaves through
it (`flowrFinish` -> `flowrFinishSwap`, guarded against a run quit mid-turn); steps inside the chain
do not. Looks (dev -> Aesthetics -> Screen change, `lethe.screenChange.v1`, overrides only, Preview
button): **turn** (default) revolves the right-hand side on a vertical axis like a wall panel:
`SC_RIGHT_LAND` / `SC_RIGHT_PORT` parts, each `perspective() rotateY()` about one shared origin, plus
`.sc-plate` (a stage-sized copy of #stage's background clipped to the panel) over `.sc-cavity`; edge-on
the parts take `.sc-hide`, the transforms are cancelled and the swap is laid out untransformed, then
the back comes round with an overshoot and a latch. **shutter**: two plates (housing texture in the
machine skin, `.sc-skin`) slide out of the screen's recess (`#grid` + `#flowr-bg`), meet, swap, part.
Sounds `sfxScreenTurn` / `sfxScreenLatch` (built on print-toast's `ptVoice`). Console mode only (r536). Off for skip-transitions
and reduced motion. Headless Chromium renders this at ~4fps; check it with CDP
`Animation.setPlaybackRate`.
`fitEntityName` also reads back what was drawn (`fitWordSplit`, `fitClipped`) and steps down while a
word sits on two lines or the glyphs spill, before `fitWrapIfClipped` (which breaks anywhere) can fire.

## r533 - rewind copies placed from their first frame
With `fill: 'forwards'` each rewind ghost copy sat full size and unplaced beside the launch point until
its delay ran out; copies now take `fill: 'both'`. (r533 also turned the copies off; r534 put them back.)
A card's time buff is a REWIND (`permTime`, paid through `rewindTime` in `playHand`); The Vulture and
Wait Four It put a PAUSE on a card (`_vulturePause`, paid through `pauseRound`). Both show as the same
time mark on the card and the same white plate.

## r534 - rewind copies are back; a pause clicks
- `PARTICLE_CFG.trails.rewind` is 4 again (owner: the trailing copies are intended).
- **Pause is CLICK CLICK** (`tick_tock`, every pack and classic): two equal dry clicks `PAUSE_CLICK_GAP`
  (85ms, js/audio.js) apart, no held note, about 0.1s (was 0.6 to 2s), peaks within ~1.5 dB of the old.
  Rewind keeps its wind-up. Vegas built both from the same reel detent; the click is now high and dry.
- **One sound per event:** `rewindTime` already plays `playRewindFX`, and `pauseRound`'s `beginClockFreeze`
  plays the click, so their plates pass `sfx: false` (the pause plate plays it only for an extension of a
  running pause). Measured: a new pause and a rewind each played their sound twice before.

## r540 - console mode: the board is one fixed box (`gridFillOn`, js/grid-metrics.js)
Owner: the board's outline is a fixed screen; cards change shape to fill it as rows and columns
change. In console mode, landscape, not Poker Squares: `#grid-slot` is the biggest box between the
Focus column and the keys, under the timer (css/skin-machine.css, `!important`, so it also beats the
reward states and `gridSlotPin`), and `gridFillMetrics` fills it exactly (no card aspect, fractional
CARD_W / CARD_H, gap from `gapForCardW`). Measured: 328 x 367 design px at every size from 4x4 to
7x7 (the normal look's 4x4 is 274 x 350); timer, Focus bar and keys never move. A Flow reward board
gives up the panel's 15px title band (`body.gp-fillhead`: #grid drops by half a band, `#flowr-bg`
centres on the box, `--fbg-pad` 0 in console mode), so band + board fill the box exactly.
`syncSidebarsToGrid` follows the box, not the board, while it is on. The shop fills the same box.
Open: the x/y selection readout (`#sel-count`) and the pick's MAX label lived in the board's side
margin, which is gone, so they now overlap the keys; queued reward tabs peek into the timer row.

## r539 - a queued discard keeps to its own cards (`runQueuedDiscard`, js/discard.js)
DISCARD pressed while cards fall is queued with the CARDS selected at the press (`pendingDiscardCards`).
Taps still select during a fall, so the old queue discarded the next hand. Cards picked since stay
selected through the discard's fall (`discardCarryRestore`, from removeAndFall). An auto-submit timer
that fires mid-fall now waits for the fall instead of being dropped.

## r541 - keys press, click and buzz; DISCARD latches; refusals shake (`js/key-press.js`, `css/key-press.css`)
- Every `button` (and `#swap-indicator`) takes `.key-dn` on pointerdown, held at least `KEY_MIN_DOWN_MS`
  (80) so a quick tap shows the travel, then springs back (`keySpring`, WAAPI on standalone `translate`).
  Buttons with their own pressed look (`KEY_OWN`) carry `.key-dn` in their `:is(:active, .key-dn)` rules;
  any new button with its own `:active` look goes in `KEY_OWN` and gets `.key-dn` the same way. Others drop
  2px. Keyboard shortcuts press their key (`keyTap`). Dev panel buttons are skipped.
- Sound `sfxKeyClick('down'|'up')` (catalog `key_click` / `key_release`, detail bus). Vibration
  `ctlHaptic('press')` 8ms, `'refuse'` 35ms (Settings -> Controls -> Vibration; Android only, iPhones ignore it).
- **DISCARD latch** (`.key-latch`, `discardLatchSync()`, also run from `render()`): held down with a small
  jitter while it waits: armed for the next drag, waiting for its confirm, or queued behind a fall.
- `refuse()` shakes the board: `gridRefuseShake` animates `--hbx` on #grid (registered `@property`), the x
  term of the composed card transform. Reduced motion pins it to 0.


## r542 - the ten most out-of-line Tricks, owner's survey (from the r533 steering test)
- **Wellspring** (Rare): +1 mult per **30** Focus made this run (was 10).
- **Lie Down** (Rare): **+5** mult per card on one-row hands (was +10; matches Stand-Up).
- **Old Growth**: effect unchanged (it counts a card's bonus pips and replays), **Legendary**.
- **Cloud Nine** (Epic), reworked: taking it adds `BAL.nines_mult.added` (9) 9s to the deck over
  `ACTIVE_SUITS` and zeroes its mult (`cloudNinePickup`, from `selectTrick`); each 9 scored adds
  +2 mult (`scalingCount`). A 9 scored or discarded while it is held is marked `_nineSpent` and is
  destroyed on its way off the board (`discardToPlayed` / `discardToDrawPile`, `expectedDeckTotal--`).
  When no live 9 is left on the board, in either pile or in `goalHandHeld`, the Trick leaves the
  tray and its mult goes (`cloudNineCheck`). The old "forget the 9" removed a same-suit 9 from the
  PILES while the scored card was still on the board, so it never removed the scored card.
- **Rainbow** (Rare): four-suit hands score **x1.25 mult per card** (per-card x mult in the card
  loop, like What are The Odds; was +16 pips +16 mult per card).
- **Rising Tide**: **Rare**; `risingTideMult` (SAVE_VARS) starts at 0 when taken and each level-up
  while held adds 1-3 (`BAL.rising_tide.mult_min/max`, level-up.js). Improvement raises both ends.
- **Stand Up** (Common, `column_rush`) duplicated Stand-Up (Rare): `retired: true`, filtered by
  `applyModeEntityFilter`, kept in `TRICK_POOL_ALL` so a saved run that owns it still works.
- **Quake**, **Balance**: effect unchanged, **Rare**.
- **Jackpot** (Legendary): **x1.5** pips per Jack on the grid (was x2; x16 with four Jacks).

## r543 - quarter modes hide LEVEL
Owner: the quarter/node block already shows progress toward the boss. `startGame` sets
`#stage.act-run` from `isActMode()` (Classic, Schedule, Climb and the hidden quarter modes);
css/style.css hides the portrait top bar's Level stat under it. Flow keeps its LEVEL
(r544: in the landscape corner block).

## r544 - desktop: no credits bar; the credits chip; no boss name banner
- **The landscape credits bar is gone.** Its band went to the score rows: SCORE / GOAL at
  2.78% +15.4 (30px / 21px figures), PIPS / MULT / FOCUS at 20.08% +14.7 (32px); knacks and
  everything below are unchanged. `chipValFit` (js/hud.js) now also fits SCORE and GOAL to their
  box with an 18px gutter, so an 8-digit figure shrinks rather than spills. Flow's reward banner
  (`#flowr-banner`) follows the PIPS row's new box.
- **Credits chip** = `#coin-info`, moved to the start of the bottom row (10.5%; RECORDS / PAUSE
  12.72% each; Poker Squares hides the chip and keeps the old two slots). Amount only. Hover
  (mouse) or tap (touch) shows `#ci-tip`, a stage-level bubble above it, refreshed every 250ms
  while open by `creditsTipFill`: Interest (`interestPayout` x `payoutInterestMult()`, 0 while
  frozen or withheld) and the Early Finish Bonus (`earlyFinishCredits(roundSeconds)`, the
  function the payout pays from with the frozen clock; Crunch's Under Par included). Flow pays at
  level-up, so its tip shows interest and Over the goal (`flowOverGoalPay`).
- **Efficiency is now Early Finish Bonus** on the payout (`payoutEfficiencyName`) and in the walkthrough.
- **LEVEL outside quarter modes** (Flow) is the top-right corner block (`.rp-lvl`, `.rp-lv`,
  `updateRunProgressUI`); Poker Squares keeps its plain skull there. `.ci-level` is removed.
- **The boss name banner (`#boss-banner`) is removed**: the briefing already names the boss.

## r545 - credits chip on the right; challenges one at a time; the warning waits for the board
- The credits chip is the RIGHT end of the bottom row (RECORDS, PAUSE, chip); `#ci-tip` aligns to its right edge.
- **One challenge at a time** (owner): the Flow "spice" second card is gone, and a Flow or spot
  arrival is skipped while any warning is up or any unfinished challenge card is on the board
  (`crAnyLive`; that level's roll is spent).
- **Timed warnings (Flow, spot) are 15s** (`CR_TELE_MS`, was 10s). The challenge round's 3s pulse is
  unchanged and still cannot be refused.
- **The warning only counts while the board takes taps** (`crTick` holds on `animating`, `falling`,
  `dealPhase`, `roundEnded`). Measured before: one 3-card hand took 2 of the 10 seconds while
  taps were blocked. (During the score tally itself the board does take taps, so that counts.)
- **A DISCARD pressed while the board animates is queued** with its cards (`pendingAction`
  'discard', `scheduleQueuedRetry`), like PLAY; it used to be dropped silently.
- `crTeleOnDiscard` ignores the Flow deck editor's discard (`roundEnded`): a deck edit at the
  marked cell's coordinates used to refuse the warning.
- Also why refusing failed before: with two cards up, a fall card could lock discards in the
  marked cell's line. Tested refusal (real clicks, Flow and Classic): at the warning's start, with
  1s showing, right after another discard, with Confirm discards on. Once the count reaches 0 the
  card lands and the cell's selection is let go (by design).

## r546 - Flow's over-the-goal pay is front-loaded; efficiency pays half
- **Flow** (owner: more credits so the shop matters): `flowOverGoalPay` reads `flowOverSteps()`, a
  step table in `flowEcon.overSteps` ("percent over:credits added"), default `10:5, 25:2, 50:1, 100:1,
  200:1`: 10% over pays 5, 25% pays 7, 50% 8, 100% 9, 200% and up 10 (r557: `10:5, 25:3, 50:2, 100:1,
  200:1`, so 5 / 8 / 10 / 11 / 12). Was 1 per 15%, uncapped (0 at
  10%, 1 at 25%, 6 at 100%). The breakdown note (`flowOverGoalNote`) and the credits chip read the same
  function. Dev -> Flow takes the table as text; `lethe.flowEcon.v1` stays overrides only (`overPct` is gone).
- **Efficiency** (`EFFICIENCY_SECONDS_PER_COIN`) 10 -> 20: Classic / Schedule's leftover-time line,
  Crunch's par line and non-Flow Survival pay half. Time and a Half makes it 10. Classic stays 3:00.

## r547 - level growth switch, the card ladder scoring model, dev panel search
- **Level growth** (dev -> Hand Scoring -> Level growth, key `levelGrowth`, stored only when off):
  `levelPipScale()` (js/focus-config.js) is the one reader of a hand's base pips x 1.1^(level-1)
  (calcScore, captureRoundContrib, the preview chips, the dance). Off = 1. Goals are untouched. Default on.
- **Card ladder** (`scoringModel 'card_ladder'`, dev -> Hand Scoring -> Where a hand's value comes
  from, and Custom -> Hand values): no base pips, base mult 0, and card n of the hand (scoring order,
  numbering only cards that score: a wild or a kicker takes no number) adds n mult every time it
  scores, on the card (`handCardLadder`, `_ladPos`, timeline id `_ladder`, source 'card'). Measured:
  three Kings 1+2+3 = 6 mult, 12 with every card replaying once, 9 with only the third. The preview's
  MULT is `handLadderTotal(cells)`; the round breakdown shows a "Card ladder" mult row
  (`_lastHandLadderMult`). `handBaseMult(h)` with no cells (hand ranking, Records) falls back to the
  table, so the partition still prefers the bigger hand. Real hands through PLAY: no timeline drift.
  A wild pays no ladder mult and takes no number (owner, r553), unless Stand-In stands it in for a
  card: then it is numbered, in calcScore and in `handLadderTotal`'s MULT readout alike (r602).
- **Dev panel search** (`#dev-search`, the title bar; `devSearch`): lists every section on every tab
  holding the typed phrase (spaces collapsed; if none does, every word anywhere), each headed by the
  tab(s) it lives on, the matching lines lit (`.dev-hit`). It renders every tab's generated rows first
  (`devRenderGroupContent`, split out of `devOpenGroup`; the card animation lab is not opened) and
  filters the Trick and Knack lists with the same text. Escape, BACK or opening a tab clears it
  (`devSearchReset`).
- tools/sim/trick-audit.js takes `--scoring card_ladder` and `--noLevelGrowth`.


## r548 - round-start seconds carry above Starting Time
`computeRoundResources` capped the round's seconds at Starting Time, and `show321Countdown` then wound the
clock to Starting Time and capped it again. So Time Bank, Clock Tower, +15s / +25s Round, Rain Check
(outside Flow), The Investment and Slow Start / Mystery -15s all did nothing, and a Custom 2:00 or 4:00
round became 3:00 from round 2 on. Both caps are gone (also in reward-grid's mid-round `finishTimer` and
`tickAltarEffects`); the countdown leaves the clock as computed. Crunch still takes its round-cap penalty
off the bank there. Measured round 2 starts (50s left, Time Bank + a +15s tile): Classic / Schedule
180 -> 225, Custom short 180 -> 165, Custom long 180 -> 285; plain 180, penalty 175, Crunch and Flow carry.

## r549 - Stopwatch is a pause (owner)
`startStopwatch` (js/discard.js) keeps its open-ended hold (until the next hand, 6s a charge) but now
follows every pause rule: The Rerun can miss it (nothing spent), Time Slip rewinds the seconds it holds
(`stopwatchSecsLeft`) and spends it, Long Pause makes a charge last 9s (`sleightTimedDrain(card, step)`),
and it bumps `pauseInstanceGame` / `pausesThisRound` / the Vulture's first pause, throws a pause plate and
clicks. Its text says pause, not freeze.

## r550 - one wording for time (owner)
A rewind reads "rewind(s) the clock Ns", a pause "pause(s) the clock for Ns", a card's time buff adds
"when scored" (label form "+4s rewind" / "+3s pause"), a round-start bonus "starts with +Ns". Notices:
"<Name> - rewound Ns" / "paused Ns". The time Tricks, Knacks and Sleights with BAL numbers now have
`DESC_TEMPLATES` (high_water, dam_holding, five_second, four_horseman, double_jeopardy, rain_check,
temporal_rift, vulture, wait_four_it, sundial, metronome, replay_rewind, syncopation, last_call, snooze), so an
improvement prints its number (Five Second Rule's two 5s had made it unrewritable). `flowrBuffDoes(b, v, plural)`
is the verb phrase for a buffed card ("score +3 mult" / "rewind the clock 3s when scored"). Keyword `pause` has
its own colour (`.kw-pause`, css/tooltip.css). The Time pop-up and Records say Starting Time, not Max Time.

## r551 - a card says which time buff it holds (owner)
`CARD_BAND_FAMILIES` splits r299's one `time` family into `rewind` (permTime, black, as before) and `pause`
(`_vulturePause`, green #5f8f12), both in the bottom-left corner (a card holds one time buff, `cardTimeBuffed`).
`cardBuffLines(k, card)` now lists "Rewinds the clock Ns when scored" / "Pauses the clock for Ns when scored"
(it listed neither), so the card tooltip, Records, the shop's card list and `buffedDeckCards` (The Price's
targets) see time buffs. Pass the card: a pause lives on the card object, not in a perm store.

## r552 - a time chip says rewind or pause; a pause flashes like a rewind (owner)
`ptPlateEl(kind, label, scale, color, icon)` puts a mark above the number in the plate's ink (`PT_ICONS`,
inline SVG: two left triangles = rewind, two bars = pause; `.pt-has-ico` / `.pt-ico` in css/dance.css).
`efxFly` passes it for `rewind` / `pause`, which drop the "+" (Stopwatch shows the mark alone); the ghosts
carry it too. `pauseRound` now does what `rewindTime` does: a floater by the clock (`showTimeCost(text,
color)`, green "⏸ Ns") and a quiet `noteMessage` ("⏸ <Name> - paused Ns", name from `timeSrcName`). Neither
prints a slip (NOTICES.md rule). Every pauseRound call from a Trick or Knack now passes its id, so the chip
flies from that tray tile. particle-preview.html mirrors the mark on its rewind demo.

## r553 - the card ladder is the game; level growth off; cards score in the order picked (owner)
- `scoringModel` defaults to `card_ladder` (`SCORING_MODEL_DEFAULT`, js/focus-config.js; key
  `lethe.scoringModel.v2`, stored only when different; the old `scoringModel` key is dropped on load).
  `startGame`'s fallback and the Custom picker default read the same constant.
- **Level growth is OFF** (`levelGrowthOn`, key `levelGrowth` stored only as `'on'`). Nothing scales
  base pips by level now; double scaling (r554) is what grows hands.
- **`scoringOrderCells` returns selection order.** The card ladder numbers cards in the order they
  were picked (first tap = card 1), so pick order is a decision. The dance's strip, Wait Four It's
  4th card and Pivot read the same function. The old 'selection_scoring' knack hook is gone.
- A wild takes no number and pays no ladder mult.

## r554 - double scaling: a hand FAMILY climbs the ladder and gains pips (`js/natural-scaling.js`)
`nsModel` 'double' (default; 'table' keeps the r282 per-hand rate table, `lethe.nsModel.v1` stored
only when chosen). `nsFamPlays` counts plays per family (set / run / flush; a same-suit run credits
both; in SAVE_VARS). Every `ns2.multEvery` (30) family plays the family is one step up the ladder:
card n pays n + step mult (`_ns2.step` rides the `_ladder` event; cards are numbered under every
model, `handCardLadder` is 0 outside the card ladder). Every `ns2.pipsEvery` (8) plays each card in
a hand of that family pays `ns2.pipsPer` (1) more pips, once per replay, before its x pips (timeline
`_nsPips`, source card). `nsHandGrowth(names)` takes the best family on each axis; the Drought zeroes
it. Knobs in `lethe.nsDouble.v1`, overrides only; dev -> Hand Scoring has the model radio, three
steppers and a 30 / 60 / 90-play projection (60 plays of one family = about x4 on a 3-card hand:
mult 6 -> 12, a 7.3-pip card -> 14.3). `handLadderTotal` adds k x step so the preview MULT quotes it;
`_lastHandNsPips` / `_lastHandNsMult` carry the share for the breakdown. `naturalScaleBonus` is 0
under double; `nsAnythingEarned()` is what the Drought and the scaling tip ask.
**Sim note** (tools/sim Classic, native curve, handTime 6, 24 runs): main 91.7% bot wins, r553
87.5%, r554 75%; wide spread at that sample size, and the bot never steers toward a family. The
survival sim is broken ("reading 'seed'") on main as well. (r683: fixed; those Classic figures were
taken with the sim's level-up bugs, see r683.)

## r555 - challenge cards: every ask has a TOUCHING tier; a hand that takes the whole selection asks less
`crTypeDefs`: every ask but the fall cards and "N hands touching" comes in two tiers. The base ladder
is the ask met anywhere; the touching tier (`q.touch`, `_crTouch`: each d + 1 capped at 3, repeats
dropped) counts only hands orthogonally touching the card (`crOnHand`), wears ✋ beside the glyph
(`.cr-touch`) and says so in the text. A hand that needs every selected card (`CR_HAND_SIZE` >=
Selection Size) gets the TIGHT ladder (low 2/3/5, mid 1 then 2 at d2-3, top one at d3), one with a
spare card the EASY one (low 3/5/7, mid 2/3/5, top 1/2). Three of a suit is never asked at Selection
3; at 4 it is d2/d3, at 5+ it starts at d1; hands of 4+ cards likewise. "N hands touching" is 3/5/7.
Two tiers of one ask weigh 0.6 each. Saved cards without `touch` are the anywhere tier.

## r556 - the Challenge Dial knack (`challenge_dial`, rare)
`challengeDial` (+1 / -1, SAVE_VARS, +1 on a new run; js/challenge-round.js). `crChanceMult()` is
1 +- `BAL.challenge_dial.pct` (25) / 100 while owned, multiplied into Flow's per-level roll and the
node modes' spot roll. A double-tap on its tray chip (`knackDoubleTap`, js/hud.js: a second click on
the same chip within 350ms) flips it (`crDialFlip`, prints the direction); the chip carries
`kc-dial-up` / `kc-dial-down` (a + or minus badge on the diamond) and the tooltip's live block reads
NOW. Banned where no challenge card is ever dealt (`crModeHasCards`: Flow or a node mode).

## r557 - stock bulbs on by default; Flow pays 5 a level clear and more over the goal (owner)
`SB_DEFAULT.on` 1 (the store holds only what differs; with bulbs on the landscape x/y readout is
hidden). `SURVIVAL_LEVEL_COINS` 3 -> 5. `FLOWE_DEF.overSteps` `10:5, 25:3, 50:2, 100:1, 200:1`.

## r558 - console mode: nothing prints on the housing (owner: r540's three leftovers)
On a reward or shop board the Focus gauge stays as a dark pane (fill at 22%) and the MAX note prints
inside its foot. The queued reward tabs are hidden in console landscape (no room above the fixed
box); the queue is text at the right end of the panel's title band (`.fbg-next`, "THEN PICK 3 ·
LIMITS", written by `flowrRenderStack`). With the bulbs off, `placeSelCountConsole` (js/hud.js, from
`updateSelectionUI`) lays the x/y readout on the hand preview screen's lower edge from live rects
in the slot's design px, light ink; every other look clears the inline box. Pit (the default) is
untouched. Decided this pass, no code: Prime Time keeps the universal `0 1 2 3 4 7` improvement
ladder (its 5th improvement is 3 steps like every entity); knack boss growth stays one number.

## r560 - Flow: Tricks' share comes from the tray; the shop needs credits (`js/flow-rewards.js`)
Owner's rule. **Tricks** are no longer a weight in the odds table (`FLOWR_DEF.trick`, dev -> Flow
"Tricks share"): the run's first reward chain opens on a Tricks screen `first` (90)% of the time, and
a miss rolls that slot from the other kinds and makes the NEXT chain's first slot Tricks
(`flowrFirstTrick` 'roll' / 'owed' / 'done', `flowrFirstTrickSlot`, in SAVE_VARS; the walkthrough's
plain pick is not a chain, so the first real chain rolls it). After that every slot is Tricks at
`base` (70) minus `step` (10) per Trick in the tray, never under `floor` (30): `flowrTrickShare()`
over `flowrTrickCount()`, which counts the tray less the Tricks taken from a PICK OF THREE
(`flowrPick3Tricks`, ids noted by `flowrNoteTrickTaken` from `survivalGrant` unless the live screen
is the chain's Tricks step, in SAVE_VARS). Selling a counted Trick raises the share again. The
table's other weights split what Tricks leave in their own ratios (`flowrOddsNow`); the dev panel's
TRICKS field is read-only. Within one chain a second Tricks screen is damped like any repeat, so the
measured per-screen share at an empty tray is ~57%. Gone: the r441 Tricks-by-the-3rd-level-up rule,
the r448 full-tray cap (a full tray already makes Tricks non-viable) and the r476 first-quarter +5.
**Shop** (`FLOWR_DEF.shop`): weight 0 until credits are over `min` (25); over `rich` (50) its weight
takes +`richBonus` (5). Both maps are overrides-only in `lethe.flowRewards.v2` like `odds`.
Measured (4,000 first-slot rolls): 90.4% Tricks, every miss paid Tricks on the next chain.

## r561 - renames (owner): Time Dilation, Hyperphagia
Display names only, ids frozen: boss `the_metronome` is **TIME DILATION** (it clashed with the Metronome
knack), Trick `magpie` is **Hyperphagia** (was Hoarder House, beside the Hoarder knack).
`syncOwnedEntityDescs` now copies the pool's `name` onto owned copies as well as `desc`, so a saved run
shows the current name.

## r562 - Overtime in every event mode (`js/overtime.js`, owner's design)
Offered once per run wherever events run and the round clock can end a round (`overtimeOfferable`, in
`EVENT_REQUIRES`). Taking it makes every round length the mode has `OVERTIME_LEN_MULT` (1.3) longer for
the run, boss rounds included: `currentRoundDuration` multiplies `modeRoundDuration()` (the old body), and
`triggerBoss` scales `bossWindowDuration` by `overtimeBossMult()`. **`startingTimeSeconds()`**
(js/level-up.js) is the one Starting Time figure (round start, the Time pop-up, Records). Then three of
`OVERTIME_COSTS` (8) are dealt, unseen until now; the tapped one is AVOIDED and the other two apply for good
(`overtimeRun.costs`, in SAVE_VARS). Each cost has one reader: quota `goalPenaltyMult` x1.15 (printed only as
"higher quotas"), play `extraPlayCostPerm` +5, discard `extraDiscardCostPerm` +2, fade
`focusDecayIntervalNow` / 1.5, leftover `efficiencySecondsPerCoin` x4, interest `interestCap()` x0.5,
boss_short the boss window x0.7 instead of x1.3, clock_miss 50% of `rewindTime` / `pauseRound` /
Stopwatch do nothing (`overtimeClockMisses`). **Skip** (`skipEvent` -> `skipOvertime`) silently sets
`overtimeRun.gift`: the next reward grid carries a guaranteed time Trick / Knack / Sleight
(`makeOvertimeGiftTile`), or the Schedule's pick shows one first (`guidedPickThreeOffers`).
`OVERTIME_GIFT_IDS` lists them by id. The Crunch-only +90s version in js/events.js is gone.

## r563 - 3-line Line Quotas: goals 80 / 90 / 100%
`QUOTA_LINE_EASE3` deals one of 80%, 90%, 100% of the per-line goal to each line of a 3-line round, at
random; 2-line rounds are unchanged. Each HUD meter's `flex-grow` is (its goal / the biggest)^3, so the
three read as about half, three quarters and full width.

## r564 - console mode: rewards named on the location screen; hand bulbs on PLAY; Peek fans the offers (owner)
- **The timer and its bar stay lit** on reward and shop boards (css/skin-machine.css); `#grid-topline`
  stays off the housing. The Focus gauge keeps r558's dimmed pane.
- **Hand size is a column of bulbs on the PLAY key** (`sbPlaces`, js/stock-bulbs.js, `keyCol('btn-play')`,
  flush like SWAP / DEFER), in both orientations, not while a grid screen holds the key (CONFIRM).
- **The reward queue is the LOCATION screen** (`flowrLocPaint`, js/flow-rewards.js, from
  `flowrRenderStack`; `body.flowr-loc`): it reads REWARD and holds one tile per step left, each in its
  step's colour, the current one on top at the left and the queued ones behind it, offset to the right
  so each shows a sliver with its name. Widths are fractions of the row (`sp`, `wp`), no measuring; a
  phone gets bare colour strips (`.loc-thin`). The board's panel loses its title band (`--fbg-head` 0),
  `.fbg-next` and the tab stack, so `gridFillMetrics` no longer reserves a band (r540's `gp-fillhead` is gone).
- **Peek** (`gridPeekFan`, js/grid-pick.js): replaces the Queue tile on chain screens (`flowrSplitTiles`;
  the pick-of-three keeps its own Peek, which `survivalTogglePeek` routes here). It hands the board back
  and fans the offers' objects small over the board's foot (`#gp-peek-fan`, no names); a tap on one, or
  any `gridPickRender`, brings the pick back. `flowrConsoleOn()` is the one test for all of this.

## r565 - console mode: gaps, clear-glass bulbs, the reward queue answers hover and tap (owner)
- **Gaps:** the fixed box is 43.05% wide (r540's 43.9%), 11 design px clear of the keys; in console
  mode the timer bar starts 1.4% after the readout (0.6 elsewhere) and stops 1% short of the box's
  right edge, clear of LEVEL (`syncSidebarsToGrid`).
- **Bulbs** (css/stock-bulbs.css, every look): no diffusion grid; a glare mark top-left. An unlit bulb
  on a key is clear glass (soft rim, light shade), so the key's colour shows through.
- **Reward queue:** on a mouse, hovering a queued tile on the location screen brings it to the front
  with its name; a tap (any pointer) or the **Queue** tile, back beside Peek, runs `flowrLocCycle`: each
  step left takes the front for `FLOWR_LOC_SHOW` (1500ms), `FLOWR_LOC_LOOPS` (2) times through,
  with "n/N" (`.loc-peek`); a second tap stops it. A phone lays the row out as flex (`.loc-flex`):
  the current tile as wide as its name, the queued ones sharing the rest, a name shown only where a
  tile is over 34px wide (container query).

## r566 - cleanup: the Terminal look, Jack Mult and Heart Double are gone; Climb is hidden
Owner's calls. `css/terminal-skin.css` + `js/terminal-skin.js` (the r471 prototype) are deleted with
their hooks in card-anims, card-fall, level-up, audio-assets and dev-panel. Jack Mult and Heart Double
(scored and described, in no pool) lost their BAL rows, templates and calcScore lines. Climb (the 1 to
15 deck) is in `MODE_HIDDEN_LIST` (dev -> Modes). Decks are the normal deck with wilds, six suits and
Spectrum; OPEN_DECISIONS 8 is closed.

## r567 - Fodder; Turnover hands it out (`js/deck-grid.js`, `js/card-states.js`)
**Fodder** is a card buff: swapping or discarding the card costs no stock and no seconds, and still
counts for every Trick and Knack. `permFodder` (by cardId, SAVE_VARS) is the permanent kind,
`card._fodderTemp` the temporary one (dies with `recycleCard`); **`cardIsFodder(card)` is the one
read** (doDiscard, doSwap, cardBuffLines). Mark: `.fodder-badge`, a recycle sign in the DISCARD key's
red, drawn inside `renderCardAppearance`. The deck editor has a Fodder op (up to 3 touching cards, no
roll, weight 8); card packs skip it. **Turnover** no longer discards anything: `cardStateTurnover`
marks every card idle for `BAL.turnover.idle_seconds` (45) as temporary Fodder (quiet notice). A card
that moved is not idle (`_cardLastPos`); selecting does not reset it.

## r568 - the board redeals; the Keeper holds it (`js/deck-grid.js`, `js/data/sleights.js`)
With no Keeper on the board every card leaves for `playedPile` at the round's end and the next round
deals a full board (the pre-r332 rule; Flow's `survivalRecycleBoard` likewise). **Keeper** (rare,
double_tap, infinite) keeps it: `_keepMode` on the board card is `'both'` (the r332 board), `'cards'`
(other Sleights leave) or `'sleights'` (cards leave, kept Sleights settle to the bottom of their
columns, `boardSettleKept`); a double-tap cycles it (`keeperCycle`), no charge, no round lock.
`boardKeeper()` / `boardKeepMode()` / `boardKeepsCard(card)`; `boardPersists()` is now "a Keeper is on
the board". The round-end sweep (`showLevelUpScreen_fallOnly`, `survivalDealNext`) asks per card.

## r569 - the Reserve: double-tap the Focus bar (`js/reserve.js`)
The Focus bar's double-tap is ONE gesture, hit-tested by rectangle at document level (the bar can sit
under `#grid-slot`'s box); `focusTapHandler()` gives it to the newest owned Focus knack (r571) or the
Reserve. `reserveOpen()` spends `BAL.reserve.open` (10) Focus for `BAL.reserve.cards` (3) fresh random
TEMP cards (`makeTempCard`), each `BAL.reserve.buff_chance` (75%) likely to carry one deck-editor buff
(`rollEditorBuff`: the editor's rows, weights and values). While cards are held a double-tap buys one
more for `BAL.reserve.more` (5); under the cost it refuses. The stack is Dealer's Choice's
(`dealerHand.mode 'reserve'`): cursor-follow on a mouse, docked in the preview tray on touch. Placing
sends the old card to the back of the draw pile and counts as nothing (no swap, no time, no hooks);
DISCARD throws the top card away for nothing. Not on a reward screen, the deck editor, the map, a pause
or the deal.

## r570 - the Card Counter's queue is on the hand preview (`js/queue-views.js`)
The button under the Focus bar is gone. With the knack, a double-tap on `#selected-cards` (rectangle
hit-test, like the bar) toggles `#preview-queue`: the next `gridCols x 2` draw-pile cards over the
preview's live box, left to right as they will fall, next card first and outlined, zoomed to one row.
Hidden while the board animates or falls (the tally lives there), on reward screens, the deck editor
and while a held stack is docked there (`previewQueueHidden()`).

## r571 - the Focus knacks (`js/focus-knacks.js`)
One family, one at a time: owning one replaces the Reserve on the bar's double-tap and bans the rest
from every offer (`focusKnackOfferBanned`, asked by `survivalEntityBanned`) until it is sold.
`FOCUS_TAP_KNACKS`: **Free Hand** (rare; 10 Focus: swaps and discards free of time and stock for 10
live seconds, `freeHandSecs`, treated like Fodder in doSwap / doDiscard), **Charged Card** (rare; 10
Focus: the first scoring card of the next hand takes a deck-editor buff, `chargedCardApply` in
playHand), **Shuffle Up** (common; 10 Focus: every ordinary unblocked card changes place and deals in
again), **Double Down** (epic; 10 Focus: Focus applies twice for the next 3 hands, `focusDoubleHands`
-> `focusExtraApplies`), **Overdrive** (epic; 5 Focus a hand: the board's best hand is selected loud
and played, again until Focus is short; hand k scores x(1 + 0.5k) mult, timeline event `overdrive`
after Siphon; every hand but the last scores fast via the dance's `skipBeats`; `sfxOverdriveHit(k)`
per hand; then a 45s cooldown). State in SAVE_VARS; `#focus-chip` on the bar reads what is live.
**Autoplayed hands make no Focus of their own** (`autoplayNoFocus()`: Overdrive, Autopilot, All
Hands zero the complexity and speed terms in `generateHandFocus`; Tricks and Knacks still pay).
**Loud selection** (`body.autoplay-loud`, `sfxCardSelectLoud`): Autopilot and Overdrive select with
the sound twice, the bigger hover and a beat before the play. **Focus applying again is a bigger
beat**: `focus-beat-big` on `#focus-box` and `#focus-meter-wrap` with `sfxFocusAgain(k)`, a tone up
per application, in the classic set and all four packs.

## r572 - All Hands (`js/sweep.js`, `css/sweep.css`)
Legendary double_tap Sleight, 2 charges, no cost (id `all_hands`; `clean_sweep` is a Trick). It reads
the board like a page: at each free card `sweepHands()` takes the best hand that card can anchor out of
the still-free cards (Autopilot's shape search with a fixed start, one kicker allowed, 12 hands at
most). Show phase: the cards are selected one by one, faster as it goes, a beat per hand
(`sfxOverdriveHit(i)`), picked hands keep a hued ring (`.sweep-locked`, repainted by `sweepPaint()`
from render's tail). Score phase: **each hand goes through the real `playHand` with `_sweepSilent`**
(no dance, no fall, no goal check; Tricks, families, counters, time, credits and the Focus multiplier
apply; Roll Call and the Ringer stand down; the score display is suppressed). Finale: one strip of
every card, clones fly in, one `removeAndFall('play')` takes them all (the Sleight too, with its
charges), per-hand plates fly at PIPS / MULT, the boxes climb to the sums, `pmfMergeIn` /
`pmfFlyToScore` / score climb / `pmfSplitOut`. Then, if `roundQuotaMet()`, `_sweepEndRound` takes
the dance's goal exit (`flashRoundEnd`, clock frozen, `bossSettleWin` / `survivalShowPick` /
`startInterlude`). Refused in a boss round and while the board is busy. Taps, PLAY and DISCARD are
off while it runs (`sweepRunning()`); `sweepReset` on a new run.

## r573 - the Pairs event (`js/events-pairs.js`, `css/pairs-event.css`)
Sixteen cards face down in a 4x4, eight pairs: 4 RANK pairs (two cards of one rank, random suits, two
deck-editor buffs each; a match is the rank alone; both join the deck with their buffs), 2 OP pairs (a
rarer deck op from `PAIRS_RARE_OPS`, applied to random deck cards: Stamp copies one twice, a dual op
gives two cards a second suit / neighbouring rank, a buff op lands one rolled value on two), 2 PENALTY
pairs A and B that match only like with like (A curses a random deck card, a board card only when the
piles are empty; B puts two stones in the draw pile, gone at the next boss). Two forms rolled first:
30% FREE (flip until a penalty pair matches, Leave between pairs), 70% THREE TRIES (Leave after any
completed pair). Never mid-pair (Leave disabled with one card up). **The penalty rule:** with a
penalty card turned first the second flip must be unseen or a known card of the same penalty; a known
safe card shakes and is refused. `_pairsFit` sizes the tiles to the room under the title and over the
sticky buttons (offsetTop chained to the panel) and `#event-overlay.ev-pairs` zooms the panel .8 so
four rows show unscrolled. Confirm is hidden; `renderEventShell` restores its display.

## r574 - score-merge-preview.html
Standalone (no game imports): a mock score panel and four ways PIPS x MULT x FOCUS become the score,
from three landed chips to the SCORE climbing: A Current (pmf-merge), B Two-step fuse (owner: pips and
mult combine, then that number and Focus), C Collide and press (Focus stamps the product, once per
application), D Working shown (the sum written out under the row). Plus the r571 multi-apply beat.
Timing knobs mirror `PMF_CFG`. The owner picks; the pick goes into `js/pmf-merge.js`.

## r576 - a bulb inside each stock bulb (owner)
Each `.sb-b` holds a `<b>` (made with it in `sbPaint`): a small glass round over a screw base,
painted between the lens (`::before`) and the glare (`::after`). Unlit it is a faint outline seen
through the clear glass; lit, the outline brightens and a hot filament glows in the round.

## r576-r581 - the events pass (EVENTS.md, "THE ROSTER AS BUILT")
- **Archived events** (`EVENT_ARCHIVED`, js/events-core.js) are never offered; every draw goes
  through `liveEventIds()` / `eligibleEventIds()`. A new event registers in EVENT_META, the
  renderer map, the handler map and (if it can be useless) EVENT_REQUIRES.
- **Event toys** (js/event-toys.js): `evCoin`, `evWheel`, `evDie`, `evPlinko`, `evStopper`. A toy
  is HANDED its result (rolled with Math.random first) and only shows it; cosmetic jitter is
  `fxRandom`. `evReveal(el)` scrolls a result into view inside the event panel.
- **Board screens after an event**: `evRunScreens(['pick3', 'limits', 'improve_random'...])`
  (js/events-flip.js) hides the panel and the veil, runs them, then closes the event.
- **Call It** is `rewardGridMode 'callit'` (`openCallItGrid(done)`): no destination, no
  guaranteed tiles, no mysteries, exactly Selection Size, no skip; confirm calls `callItAsk`.
- **Junk cards** (js/boss.js) and the **Lockbox** (js/lockbox.js, `lockboxStash` in SAVE_VARS,
  the held stack's 'lockbox' mode in js/dealers-choice.js).
- **Freed wilds**: `wildsUnbound` (run state) -> `wildsRunOn()` / `wildsFlushOn()`, both in
  `deckLadderKey`. **Stand-In**: `standInProxies` swaps a wild for a proxy card in calcScore's
  per-card loop. **Static Bonus**: `staticPips` / `staticMult` (declared in scoring.js) are
  added to the hand's base and to `ledger.basePips` / `baseMult`.
- **Event tour**: `index.html?events` (js/event-tour.js), verdicts in `lethe.eventTour.v1`.

## r583 - pixel icons on the entity tiles (`tools/icons/`, `js/data/icons.js`, `js/px-icons.js`)
Owner: the emoji go. Every glyph `emGlyph` (js/entity-tile.js) draws (Trick categories, Knacks,
Sleights, reward tiles; 133 of them) is a 16px, three-tone cell of `assets/icons/entities.png`,
pixelated by `tools/icons/build.js` from game-icons.net SVGs (CC BY 3.0; authors listed in
`assets/icons/CREDITS.md` and the handbook's Credits). `tools/icons/manifest.js` is the one
place that says which icon and colour a glyph gets; the three outputs are GENERATED, rerun the
tool. Keyed by emoji, so a glyph with no row keeps its emoji, and the emoji rides hidden inside
the icon span (`.px-ico > i`) so dev -> Aesthetics -> **Entity art** (`lethe.pxIcons.v1`, stored
only when off, `html.px-emoji`) flips back without a re-render. `--px-sheet` on `<html>` carries
the sheet url with a content hash. Not yet converted: the places that print `t.emoji` as text
(tooltip titles, Records lines, the event slot reels, the dev lists).

## r584 - knack diamond squared and dark; Sleights lose the logo plate (owner)
`.rwd-diamond` (css/style.css) has no rounding, no inlay ring (`::after` is gone) and a flat fill of the
rarity colour darkened (`color-mix(var(--rc) 38%, #0d0b08)`) with a 1.5px lighter edge; the owned chip
follows. The Sleight tile's and the board card's `::before` no longer paint the upper-left plate; the
icon is centred over the name band (tile padding `4% 0 38% 0`, board `12% 0 34% 0` to clear the corner
rank mark). `tools/icons/build.js --style multi` colours by depth (outline, body, a second hue in the
core) for a bigger grid (`--size 32 --margin 2`); previewed for the owner, not shipped.

## r585 - console Focus gauge: held on rewards, drains back; bulbs seen through glass (owner)
- **Readout on the top lit tick** (`focusPlaceReadout`, js/focus.js): `--focus-top` on `#focus-meter-wrap`
  is measured from the node's offsets (immune to the fill's jitter); with nothing lit it sits on the
  first tick. Ticks are 80% of the gauge (was 62%); head room is 30px so x2.0 at max fits.
- **Hold** (`focusHoldOn` / `focusHoldOff`, from `enterGridScreenHud` / `exitGridScreenHud`, machine skin
  only): a reward or shop board shows the fill where the round ended (`_focusHold`, read through
  `focusShownNodes()`), still (no jitter) and off-white (`.focus-held`), with its multiplier; MAX is one
  line in the head room. Back on the board the shown value drains to the live one over `FOCUS_DRAIN_MS`
  (900), waiting up to 4s for the level-up's reset to land.
- **Stock bulbs:** the r576 bulb shape is replaced by the top of a bulb under the cover: a round glass top
  in a dark socket ring with a short coil across it (grey and dark unlit; a hot core in the cover's
  colour lit), between the cover's tint (`::before`) and glare (`::after`).


## r586 - the fixed board box in every look (owner)
r540's console box is now the normal look's too. `gridFillOn()` no longer asks for the machine skin
(still landscape, not Poker Squares); `recomputeGridMetrics` sets `#stage.grid-fill` before it
measures, and css/style.css places `#grid-slot` from that class (46.85% / 11.11%, 43.05% x 87.4%,
`!important`), with `--fbg-pad` 0. Outside console mode the Flow panel keeps its 15px title band,
so `gridFillMetrics` brings r540's `body.gp-fillhead` back for it (the board drops half a band, the
panel centres on the box). Measured at 1440x820, pit and console alike: box 322 x 367 design px at
350,47 on play, a Tricks reward and the deck editor. Portrait is unchanged.
## r587 - Sleight icons keep 3px off the card's top; the board card's real renderer draws the icon
Owner: a buffer above the icon, and an icon too tall is cut off a pixel below the card's edge. The
Sleight tile's `.rwd-art` pads `max(3px, 4%)` on top and the board card's `.sleight-card-emoji`
`max(3px, 12%)`; both carry `clip-path: inset(1px 0 0 0)` (their box IS the card band). Measured:
tile icon 3.0 design px below the card top, board 6.7. The board Sleight's markup comes from
`sleightFaceHTML` in js/sleights-runtime.js (render.js and card-fall.js carry older copies);
it printed the raw emoji, so board Sleights never showed the pixel icon until now.

## r588 - the event layouts lab (`js/event-grid-lab.js`, `css/event-grid-lab.css`)
Owner: every event should live on the board. A look preview, nothing is granted: `index.html?evgrid`
(or dev -> Events & Bosses -> Event layouts) starts a Classic run, pauses it, and turns the board
into one of six sample events, one per shape (two options, three rungs then cards, pick an
entity, several steps, a gamble, buy several), with the real words, card faces and entity tiles.
Four layouts: **Marquee** (a merged prompt cell on top, options as cells; with room the prompt
is a left column), **Pages** (a screen per step, cells turn over between them), **Focus** (a
title strip and small cells; a tap opens one across the board), **Terminal** (the board is one
amber screen; the event types out, options are numbered lines). Three rooms: in the box, **zoom
in** (a transform on `#camera` until the box fills the screen's height, about +15% at 1440x820,
and the board widens to all that is in view; cleared at rest, camera.js rule 2), **slide off**
(every laid-out box outside the board slides out its nearer edge on the standalone `translate`,
the board takes the stage). "Only when the text won't fit" measures the step in the box first.
Cells are absolutely placed in cell units and keyed, so a redraw moves surviving cells (FLIP on
left/top/width/height) and turns new ones in. Text is `N px x var(--fit)`, fitted on a hidden
copy at the target size; the panel prints the smallest text as drawn on screen.

## r589 - event layouts lab, round two (owner: Terminal stays, Marquee was the best of the rest)
The lab now shows three crossings of Marquee and Terminal beside both originals (Pages, Focus and
zoom are gone; slide-off stays): **WALL** (Marquee's plan, every cell its own small amber screen,
picked = the screen lit solid), **READOUT** (one amber screen on the top half over a row of matte
keys with a lamp; touching or pointing at a key prints its full text on the screen, `eglHover` /
`egl.inspect`), **WIREFRAME** (one amber glass with Marquee drawn on it: the prompt in a double box,
each option a single box with its title on the top border). Every layout lays out on 12 half-cell
rows. Two screens follow the owner's designs in every layout and always keep the board's box:
**Card Market** is the board itself, `gridRows x gridCols` cards that all carry a buff (the real
odds of a second), bought by tapping (`shopgrid`); real faces wear their bands by writing the
offer's buffs to the stores for one render (`eglFaceBuffed`). **Deck Trim's cut** is the whole deck
in one column per suit, a rank to a row from the Ace down, wilds last, six rows in view
(`deckcols`, `eglDeckCols`, `EGL_DECK_ROWS`); it scrolls a row at a time from up / down arrows laid
over the Focus bar (`#egl-scroll`, hold to repeat), the mouse wheel or a drag (`--vr` on the view).
Text that does not fit overflows (`.egl-fit > * { flex-shrink: 0 }`, `justify-content: safe
center`) so the fit pass can see it. Prefs moved to `lethe.eventGridLab.v2`.

## r588-r590 numbering
Two sessions shipped r588 and r589 in parallel: the event layouts lab (the two sections
above) and the reward pick (the three below). The merge that joined them is r591.

## r588 - the reward pick is 3 rows (owner)
`GP_ROWS` 4 -> 3 and `GP_OPT_H` 3 -> 2 (js/grid-pick.js): every pick-of-three's rewards are 2 cells
tall, the action row is the last. Where the board is a fixed box (landscape, Flow on a phone) the
rows stretch to fill it, so rewards got shorter (desktop Flow 252 -> 223px) and the action row
taller (80 -> 109px). Where the board keeps the card shape (a phone outside Flow, Poker Squares)
the whole pick is a row shorter, so the art is capped by tile height (`#grid .gp-opt` is a size
container, `.gp-art` width `min(100%, (66.67cqh - 30px) * --gp-ar)`, css/grid-pick.css) and the
description keeps 2 lines (phone Classic tile 91 x 119, was 91 x 180 with 5 lines).

## r589 - the pick's action row is short (owner)
The pick's rows are not equal: `gpRows(r, h)` / `gpPickBox` (js/grid-pick.js) make the action row
`min(CARD_H, CARD_W x GP_ACT_TALL)` tall (`GP_ACT_TALL` 1.5) and the two reward rows share the rest.
`gpBox` (shared with the payout) is unchanged. Measured: desktop Flow rewards 99 x 262, action tiles
46 x 70 (r588: 223 / 109; before r588: 252 / 80); phone Flow 87 x 287 and 41 x 61; a phone outside
Flow is unchanged (its cell, 44 x 58, is already under 1.5x).

## r590 - a reward is two tiles in its rarity colour (owner)
Each pick-of-three choice is an ENTITY tile (`.gp-head`: tag, art, name; 60% of the choice) over a
DESCRIPTION tile (`.gp-body`), a board gap apart (`--gp-gap`, written by `gridPickRender`). `.gp-opt` is
only the frame (tap, tooltip, the picked lift) and paints nothing. Both tiles are the rarity colour way
darker (`--rc` from `.gp-opt.rar-*`, mixed into near black; css/grid-pick.css); picked = mint ring over
the tint. **An offer with no rarity of its own wears one from how often it is drawn**:
`rarityForShare(share)` (js/luck.js, `SHARE_RARITY`: 10%+ common, 6%+ rare, 2.5%+ epic, else
legendary), fed by `flowrOpRarity(op)` (share of the deck editor's `FLOWR_OP_WEIGHTS` draw; card packs
use their buff's op) and `limitRarity(d)` (share of `LIMITS_DEF` weights). Display only. Today: Pip /
Mult Buff and Suit Spread common; Focus, Time, Coin, Rank Pull, Cut, Fodder rare; Stamp, x buffs
(and event-only Replay) epic; Second Suit / Rank legendary. Limits common but Luck and Focus Cap rare,
Trick Slots epic. The art cap now reads `60cqh - 42px`. Measured: desktop Flow choice 99 x 262 =
154 + 6 + 102; phone Flow 169 / 112; phone Classic 70 / 46 (3-4 description lines, r588 had 2).

## r592 - the two-step score fuse (`js/pmf-merge.js`)
`pmfMergeIn(score, { speed, signal, pips, mult })` fuses in TWO STEPS when the chips' totals are
passed (the dance passes `_finalPips` / `_finalMult`, All Hands its sums; the interrupt handoff
passes none and keeps the one-step look): PIPS and MULT jitter and combine into one chip reading
pips x mult, then that chip and FOCUS jitter and combine into the score; the ghost flies to SCORE,
the row splits back out. Looks (dev -> Aesthetics -> Score merge, `lethe.pmfLook.v1` overrides
only, Preview button runs the beat on the live row): **auto** (hold in console mode, slide
elsewhere), **slide** (the chips move on WAAPI and MELT: a `.pmf-goo` layer behind them carries
blob copies through the SVG `#pmf-goo` filter, blur then alpha contrast, while the numbers
crossfade sharp on top; the fused chip is placed by JS, left / width), **hold** (nothing moves:
the values jitter, PIPS fades and MULT takes the product, MULT fades and FOCUS takes the score in
gold; the ghost is a body-level flier the housing masks), **one** (r157). `pmfFlyToScore` flies
from whatever the look fused on (`_pmfFlyFrom`). `score-merge-preview.html` loads the real file,
the real CSS and the game's score-panel markup; the pit's painted tray and the housing mask are
JS it does not load.

## r593 - event layouts lab, round three: WIREFRAME in the box (owner's pick)
- **Palette** (`EGL_PALETTE`, js/event-grid-lab.js): twelve phosphors with the amber's warmth, written
  onto #egl as `--wf-<name>`; the amber layouts' CSS reads only those. Keywords (`.kw-*`), rarity words
  (`.egl-rar`), suits (`.egl-s-*`: spades cream, hearts coral, diamonds gold, clubs sky, wilds rose) and
  buffs (`.egl-k-<buff key>`) each take the nearest one. Shown as swatches in the lab panel.
- **Entities** are drawn large with no description; the box label names them, so the tile's own name is
  hidden and the icon fills the label with a dark outline (a cream or white pixel icon vanished on the
  Trick's cream label). Pointing at one or tapping it opens the game's own tooltip (`data-et`,
  `showEntityTooltip`). Stacked strips (a phone) put the picture beside its rarity (`.egl-flat`).
- **Typing** (Settings -> Display -> **Text speed**: Normal / Fast (2x) / Instant; `textTypeCps()` in
  js/settings.js, 160 / 320 / 0 characters a second). An element marked by `eglTy(key)` types once
  (`egl.seen`); its untyped text stays laid out but hidden (`.egl-tu`), so the fit pass stays true. A
  live line (a running count) types once and then changes in place. A tap on the board finishes it.
- **One cursor** (`#egl-cur`, zero width, the block hangs off it): with the text while it types, then
  at the end of the prompt until a choice is made, then in the chosen box (CONFIRM on a card screen),
  then the outcome.
- **Card screens** lay out as a 6 x 6 board: words across the top row and a half, cards in the middle
  four columns at a playing card's shape (`EGL_CARD_RATIO` 0.714, `EGL_VIEW_ROWS` 4 rows in view), keys
  in the last half row. Measured at 1440x820: cards 39 x 55 design px, a 6 x 6 board's card. Text cards
  are sized from their own box (container units).
- **Transitions** (lab panel, `eglPrefs.tr`): CONSOLE (default; a command types at the foot, its output
  scrolls the old screen up and the new one in after it) and CUBE (the board turns like a cube), both
  run between two copies of the screens (`eglSnap`; open and close copy the game's own #grid). FLIP is
  r588's. Reduced motion takes FLIP; a room change (slide-off) moves the r588 way.

## r590-r596 - the event tour verdicts (EVENTS.md, "AFTER THE TOUR")
- **Owner's rule, game wide:** describe the mechanic and stop; never explain the consequence.
  One explainer per event screen (an empty flavor line is hidden).
- **Shared pieces:** `evDeckPicker` (js/event-picker.js, every card event picks from the whole
  deck by suit column), `evSlotMachine` (js/event-slot-machine.js, reels + lever), the physics
  `evCoin`, `evDoubleOrFlip`, `EVENT_SKIP` (priced skips), `evOverlayOut` / `evOverlayIn`
  (panel fades, Call It). **Curse cards** (js/boss.js): junk with a debuff (Leech, Smog), cannot
  be played, swapped or discarded, back into the deck after 120s; only Clean Slate removes them.
- Bought Card Market cards wait on the Focus bar (double-tap, ahead of the Reserve). Tricks
  tagged `positional` gate Tray Order. The Investment's boosts and half goal are now read
  (they did nothing before r593). Overtime's boss cost is Tough reviews (+25% boss goal).
- `sfxRewardTaken` (catalog `reward_taken`, every pack) plays when a reward is taken
  (`rewardTransitionOut` with `chosen` or `taken`). Printer notices within `PT_CFG.groupMs`
  (500) of the slip's LAST line join that slip.

## r598 - double scaling: every 15 plays, two ladder steps a grant (owner)
`NS2_DEFAULT` is `multEvery` 15, `pipsEvery` 15, `pipsPer` 1 and a new `multStep` 2: every 15 plays of
a family its cards pay 2 more mult each (card n pays n + 2 per grant) and, separately, 1 more pip each.
`nsFamStep` is rungs x `multStep`; dev -> Hand Scoring has the fourth stepper and the projection now
reads at 15 / 30 / 60 / 90 plays. The store is overrides only, so r554's numbers are gone unless typed.
A same-suit run still credits both families and takes the BEST family's step and pips, not the sum;
each card in it already scores twice (run and flush), so the ladder pays per component.

## r592-r593 numbering, again
The reward pick branch's r592 (no names) and r593 (floppy art), below, ran in parallel with
main's r592-r598 above. The merge that joined them is r599.

## r592 (pick branch) - no names on Tricks, Sleights or Knacks; big icons (owner)
`entityTileInner` (js/entity-tile.js), the live shop's `buildShopTileInner` (js/shop.js) and the board
Sleight card (`sleightFaceHTML`, plus the aim copies in js/render.js / js/card-fall.js) draw no
`.rwd-name` / `.sleight-card-name`. The name is in the tooltip, or printed beside the object by a
screen with room (the pick's `.gp-name`, an event's `.ec-name`). Plain, debuff and card-face tiles keep
their names. Icons (css/style.css): the floppy's label runs 41% to 93% of the disc and the icon fills
it (`--disc` on the tile = the disc's width, 42% of it); the business card's icon is centred, 56% of
the card's width (`--card`), still 3px clear of the top and clipped at it (r587); the knack diamond is
64% of the frame's shorter side (`.reward-cell.entity-knack` is a size container) and its icon 60% of
the diamond (`.rwd-diamond` is an inline-size container; the tray chips use the same rule); the board
Sleight's icon is 0.36 x the cell height, centred. **A reward-grid Trick shows its own icon**
(`buildRewardTileInner`, from `p._trick`); only a tile with no Trick behind it keeps the mystery ✦.
Measured at 1440x820: tray floppy icon 30 design px (frame 72 x 68), board Sleight icon 28.5 in a
68 x 79 cell, pick floppy 82 art box; 420x900 tray 14-16, board 15. No name element on any of them.

## r593 (pick branch) - the owner's floppy art (`js/floppy-art.js`, `assets/art/floppy/`)
A PNG in `assets/art/floppy/` replaces the CSS-drawn Trick disc: `common.png` / `rare.png` / `epic.png` /
`legendary.png`, and `floppy.png` for a rarity with none. Nothing lists the uploads, so the five files are
requested once at load (`floppyArtProbe`); each found sets `--fa-<rarity>` (absolute url, like
`--px-sheet`) and `html.fa-<rarity>`. css/style.css then paints the disc's `::before` as
`var(--bands), var(--fa) center / contain` (no notch clip, no painted edge): same 20:19 box, so the icon
stays on the label (padded box 40,166 to 360,345 on 400 x 380, drawn in `_guide.png`). Art 64px wide or
less sets `html.fa-pix` (pixelated). Dev -> Aesthetics -> Floppy art switches back to the drawn disc
(`lethe.floppyArt.v1`, stored only when off) and says how many files it found. `_template.png` is the
drawn disc at 400 x 380; files starting `_` are never loaded. The owner uploads straight to main on
GitHub (the folder's README says how). Verified with a test `floppy.png` (removed before commit): the
pick, the tray and the reward grid drew it, icons on its label, no page errors.

## r600 - light icons outlined; event names and card marks (owner)
- **Light pixel icons** (cream and white rows, 23 of 133): `tools/icons/build.js` now also writes
  `PX_ICON_LIGHT` (rows whose palette colour has luminance >= `--light`, 0.65) into js/data/icons.js;
  `emGlyph` tags them `.px-light` and css/px-icons.css gives them a dark outline one sheet pixel wide
  (`.0625em`, four drop-shadows), everywhere. Darker icons are untouched. The tool reproduced the
  shipped sheet byte for byte before the change; the sheet itself did not change.
- **Why The Woodpecker and The Cuckoo look alike:** 27 Tricks are in no `TRICK_CATEGORIES` row, so
  `trickEmoji` gives them the fallback ✦, drawn as the white sparkles icon. Owner to decide.
- **Event lab, WIREFRAME entities:** the box has no label (its border closes); the name is printed
  just above the picture (`.egl-enw` / `.egl-en`, 16px VT323, two lines kept so the pictures line
  up, clamped at three with an ellipsis). Measured at 1440x820: all 169 live Trick names take one
  or two lines (132 / 37) and no word is wider than the box.
- **Event cards wear the game's marks** (`eglCardMarks`): `cardBandsHTML(card, inkOf)` takes an
  optional ink chooser (geometry unchanged) and the lab passes palette inks (`EGL_BAND_INK`: pips sky,
  mult coral, rewind cream, pause sage, replay mint); x marks, the curse badge with its count (and
  the card's sage glow), Fodder, the coin ring, the scaling arrow and a card state are drawn where a
  card draws them. Text cards are laid out like the face (rank 24%, suit 29% of the height) so the
  corner marks fit. A deck card shows marks only; pointing at it or tapping it prints its buffs and
  curse in the top box (`eglHover` now also runs on card screens). Container units on a container
  resolve against its ANCESTOR: spacing inside the card is on its children.

## r601 - the owner's floppy art, fitted (`assets/art/floppy/`, `js/floppy-art.js`)
The first upload was named `common v1.png` / `rare v1.png` / `epic v1.png` / `mythic v1.png` and
drawn shutter-down. Renamed to the loader's names (`mythic` is `legendary`) and turned 180 degrees
(lossless, pixel for pixel). The art is 109 x 120, so `FLOPPY_ART_PIXEL_MAX` is 128 (was 64) and it
draws sharp. A portrait file letterboxes inside the 20:19 disc box (`contain`); the icon box still
lands on the body below the shutter. The folder's README says to rename before uploading and to
keep the shutter on top. Verified at 1440x820: Flow Tricks pick, tray, reward grid, shop; no page errors.

## r604 - every Trick has a category icon (owner)
`TRICK_CATEGORIES` (js/data/tricks.js) only picks a Trick's icon. Owner's rule: effect decides, but a
theme in the NAME wins. 26 Tricks had no row and drew the fallback white sparkles. Now: **birds**
(🐦, game-icons `lorc/sparrow`, brown) are every bird name: The Swift, Cuckoo, Woodpecker,
Hummingbird, Albatross, Vulture, Phoenix, plus Early Bird, Night Owl, The Heron, Eagle Eye and The
Kingfisher moved off the stopwatch (Hyperphagia and Traveler were birds once, renamed, and stay).
**3️⃣ / 4️⃣ / 5️⃣** (`badges/number-N`, orange): 3rd Down, Ready Set Go / Four Eyes, 4x4, Four
Horse-man, Wait Four It / Five Stack, Five for Fodder, Five Second Rule, the little guys. **🪄**
(`magic-hat`, violet; 🎩 is already Old Tricks' and The Ringer's top hat): Magician, Scalper.
Into existing rows: Release Valve, Life Lessons, Wellspring (🎯); Old Growth (🌱); Stand-Up, Double
Jeopardy (📍); Landfill (🗑️, shares the Hoarder's trash can). Sheet rebuilt: 138 icons. No live
Trick is left without a row; no Trick is in two.

## r605 - pixel icons on a 32px grid (owner)
`tools/icons/build.js` defaults to `--size 32` (margin `SIZE / 16`, so 2); the sheet is 4416 x 32
(138 icons, 54 KB). Nothing else assumed 16: the tile CSS sizes icons in em (`background-size: auto
1em`), and the light icons' outline is now one sheet pixel from `--px-cell` (1 / `PX_ICON_SIZE` em,
written on `<html>` by js/px-icons.js). Owner's reasoning, measured: a desktop tray icon is ~58
screen px, so a 16 grid gave 3.6 screen px per block (chunky, detail lost), 32 gives ~1.8 (still
reads as pixels, much clearer), 64 would be ~0.9 (no visible pixels). Verified at 1440x820 and
420x900 (DPR 3): tray, event Free Pick and phone strips draw the new sheet, outline 1 sheet px.

## r606 - double-tap a marked challenge cell; double-tap the clock's skull (owner)
- **Challenge now** (`crTeleNow(r, c)`, js/challenge-round.js): a double-tap on a cell a challenge
  warning marks (Flow, spot, or a challenge round's pulse) lands the card at once through `crLand`.
  Caught in `onCardTap` above the Sleight and swap branches, so it beats a double_tap Sleight in the
  cell and the swap lift; the card there can still be swapped as the second card, or with two
  selected and SWAP. The first tap's selection change is undone (`_dtBefore`). The first two
  warnings of a run say so.
- **Skip to the boss** (`js/boss-jump.js`, `css/boss-jump.css`): Flow only. A double-tap on the
  clock's skull (`bindClockBossPeek`, js/boss.js; the first tap opens the peek, which now says so)
  drains the session clock and ends in `flowTriggerBoss`, as 0:00 would. The round tick is stopped,
  so the skipped seconds run nothing; a pause or Stopwatch on the clock is let go. The last
  `BOSS_APPROACH_CFG.warnSeconds` drain at `BOSS_JUMP_SPEED` (8x) so the approach count shows;
  seconds above them drain in at most `BOSS_JUMP_FAST_MS` (1.5s), so 5:00 takes ~2.8s. Every
  document animation runs at 8x for the drain (`bossJumpSpeedAnims`, playbackRate, restored after),
  the heartbeat reads `bossJumpPace()`, and `#bj-osd` (a child of #grid: the VCR's two-triangle
  mark and a rolling tracking band) is drawn over the board. Sound `sfxBossJump(sec)` (js/audio.js,
  catalog `boss_jump`, returns a stop function). Refused (`refuse`) while the board is busy or the
  clock is stopped. While it runs, `bossJumpRunning()` blocks onCardTap, the grid's pointerdown,
  playHand, doDiscard, doSwap and the Focus bar; the pause menu (`isPaused`) holds it.

## r607 - Stretch is ORNERY: corner cards score x2 mult (owner)
Trick `two_corners` (id frozen), epic. Was "2+ corner cards in a hand: each corner card x4 mult",
applied as one lump in the hand-level x mult block. Now every card in a corner cell scores x2 mult
(`BAL.two_corners.mult_mult` 2) with no count needed, as a per-card x mult in calcScore's card loop
(`_xl`, beside Rainbow), so it fires on the card's beat, once per replay; ghosts and wilds don't
fire it. Pick order matters like any per-card x mult: three Kings with the corner picked first
mult 7, picked last 12 (no Trick: 6). Played through PLAY in Classic: no timeline drift.

## r608 - Encore: odd-ranked cards in a set replay once (owner)
Trick `encore`, epic. Was "a set hand made only of odd-ranked cards replays every card". Now each
odd-ranked card (A 3 5 7 9, `_rankIsOddRank`) that sits in a SET component of the hand replays once,
whatever else the hand holds (`_encoreCells` in calcScore: the cells of `_comp`'s set-family
components; with no component list, the whole hand if `handName` is a set). An odd card in a run
layered on the set, a kicker, a wild and every even card get nothing. Still one QRL replay source
('enc'). Measured: 7 7 8 8 replays the 7s only (reps 2,2,1,1); 9 9 9 all three; 5 6 7 nothing.
Played by tap at 1440x820 and 420x900: no timeline drift.

## r609 - On the Edge pays per card on an edge (owner)
Trick `edge_pips`, common. Was "+15 pips per card when EVERY card of the hand is on an edge". Now
each scored card in an edge cell (top / bottom row, left / right column; `isOnEdge([at])`) scores
+15 pips (`BAL.edge_pips.pips_per_card`), whatever the rest of the hand is. It stays a
`PER_CARD_PAYERS` row (replay-weighted, fires on the card's beat); `pays` now takes the card's cell
as a third argument (`pays(card, x, at)`), passed to the ghost check too, so a dual card's ghost
does not pay it twice. The hand-level `onEdge` field is gone. Measured on a 4x4: three Kings down
column 1 from the top pay +15 (one edge card); three Queens on the top row and right column pay +45,
a two-suit Queen among them once. Played by tap at 1440x820 and 420x900: no timeline drift.

## r610 - score chips, tally speed-up, bands on the floppy art (owner)
- **Chip size by layout:** `ptPlateEl` multiplies by `ptOrientScale()`: `DANCE_CFG.pScaleLand` 1.25 on
  `#stage.landscape` (desktop), `pScalePort` 0.9 in portrait. Base plate 46px -> 57.5 desktop, 41.4 phone.
  Every plate (dance, payout fx, challenge penalty) goes through it.
- **Growth 15% less:** `PARTICLE_CFG.growStep` 2.5 -> 2.125 (40 payouts: x2.09, was x2.37; ceiling x3
  unchanged). Dev store is `lethe.blipGrow.v3`; a v2 store is carried over once with its growStep x0.85
  and removed. Reset reads `BLIP_DEFAULTS` (the shipped values, kept before any store is laid over).
  particle-preview.html matches (default 2.125, slider step 0.125).
- **Tally speed-up 20% gentler:** `DNC_ACCEL_STEP` 0.05 -> 0.04 per payout (8x ceiling at 54 payouts, was 43).
- **Improvement bands on the owner's floppy art:** the art (109 x 120) is drawn `contain` in the 20:19 disc
  box, so it is 86% as wide and the bands, laid over the whole box, hung off its left edge.
  `floppyArtBandBox(ratio)` (js/floppy-art.js) writes `--fa-<rarity>-bs`, the art's drawn box as a
  background size; the bands layer is sized to it (`--fab`), so they cross the art's own corner.
Measured by tap at 1440x820 and 420x900: plates 57.5 / 41.4px, pace after 6 payouts 1.265 (was 1.34),
no timeline drift; tray screenshots show the bands inside every disc at tiers 1, 2, 3 and 5.

## r611 - two pairs are a Two Pair; the preview names (owner)
**The bug:** under the card ladder (the default since r553) `_bestRankPartition` still chose by the sum of
table mults (`handWorth`), and Pair 2 + Pair 2 beat Two Pair 3, so every two-pair hand was split into two
Pair components: primary Pair, label "SET OF 2 x2". Two Pair was never played, a Two Pair challenge could
not be met (`crOnHand` matches the primary name) and Aftershock ("Two Pair scores x2 pips") never fired.
Full House was not affected (Three 3 + Pair 2 ties Full House 5 and the whole hand wins the tie).
**Fix:** `handComponentsFor`'s `buildFrom` merges the first two Pair components into one Two Pair
(`rankHandForGroup` of their cells must say Two Pair) when `scoringModel === 'card_ladder'`; a scored
hand's base is 0 there, so the score is unchanged (7 7 8 8: 300 either way). Classic already prices Two
Pair above two Pairs and is left to the partition. The comp cache key now carries the scoring model.
**Labels** (`HAND_LABEL`, `handLabelHTML`): Pair reads PAIR (no size line), other sets SET OF N, a
repeated set "2 SETS OF 3"; other repeats keep x2 (RUN OF 3 x2). Measured: 77 PAIR, 777 SET OF 3,
7788 TWO PAIR, 77788 FULL HOUSE, 777888 2 SETS OF 3, 7788KK TWO PAIR + PAIR. A real 7788 played by tap
(1440x820, 420x900): preview TWO PAIR, `crOnHand` received "Two Pair", no drift.

## r612 - Classic: more improvements with a full Trick tray; improved art repaints at once (owner)
- **Improve tiles x1.5** (`rewardImproveBoost`, js/reward-grid.js, from `makeBuff`): in a Classic-shaped
  run (`isActMode()`, not Guided, not the Schedule) while `trickTrayFull()`, the improve rows of the
  reward / prize grid table are scaled so the CHANCE a tile is an improvement is `IMPROVE_FULL_TRAY_MULT`
  (1.5) times the table's (raising the weights 1.5x would only give x1.43). Dev -> Probabilities,
  "Improve tiles, Classic with a full Trick tray". Measured on a 4x4, past the first 5 grids, 4,000
  grids each: owning only Tricks 3.2% of buff tiles -> 4.8% (grids with one 20% -> 29%); with an
  improvable Knack and Sleight 8% -> 12% (44% -> 59.5%); a free slot unchanged (8.3%). An improve_knack
  / improve_sleight tile with nothing of that type to improve still falls back to a Trick, which is
  why owning only Tricks gives so few.
- **Art follows the tier** (`improveRepaintArt`, js/improve.js): `improveEntity` and `downgradeEntity`
  repaint the Trick tray and the Knack strip (one microtask, so a multi-step grant paints once). Only
  the reward grid's improve tile used to repaint; the shop, events, Flow's improve step and the Review
  state left the old bands and badge up until something else redrew the tray. A Sleight on the BOARD
  draws no tier bands at all (only its tiles do); not changed.

## r613 - board Sleights wear their improvement bands; full-tray improvements x2 (owner)
- `sleightTierClass(def)` (js/sleights-runtime.js) gives the board card the tile's `tier-N`
  (render.js and card-fall.js); the band rules are `:is(.reward-cell, .trick-card.sleight-card).tier-N`
  and the board card's `::before` paints `var(--bands, none), var(--sl-body)`, so the stripes cross
  the business card's bottom-left corner as on its tile. Aim Sleights (no card body) are left out.
  `improveRepaintArt` also runs `sleightBoardRetier()`, which rewrites the class on the board's
  Sleight cards in place (no render(), safe under a takeover). Measured at 1440x820 and 420x900:
  tiers 1/2/3/5 drawn, the class changed on the next microtask with no render() call.
- `IMPROVE_FULL_TRAY_MULT` 1.5 -> 2. Measured (4,000 grids, 4x4, past the first 5): Tricks only
  3.2% -> 6.2% of buff tiles (grids with one 20% -> 36%); with a Knack and Sleight 8% -> 16%
  (44% -> 70.7%); one slot free unchanged (8%).

## r614 - Focus speeds animations 2x at most; the Woodpecker marks a cell
- `caFocusPace` (js/card-anims.js) is capped at `CA_FOCUS_PACE_MAX` (2): the score tally (`tally2`)
  and the card looks / flights (`focus2`) never run more than twice as fast from Focus. With the
  default 1.5 at Focus x2 the cap is reached at Focus x3 (it used to reach 2.5x at x4).
- **The Woodpecker marks a CELL** (owner): `woodpeckerCell` ('r-c', in SAVE_VARS; replaces
  `woodpeckerCardId`). Every `interval_seconds` a random cell holding a card that can score is
  marked; the mark stays when cards fall or swap, whatever card scores from that cell replays
  `retrigger_count` times, and that hand spends the mark. Ring, cooldown widget and description follow.

## r615 - challenge rounds: a cleared tier stays done (owner)
Bug report: in Classic, clearing a challenge's first tier but not the raised one still gave the
penalty grid. Two causes in js/challenge-round.js: `crOnClockOut` un-counted a raised card that
had not reached its tier (`solved--`), and the next card only arrived when a card LEFT the board,
so a raise held cards 2 and 3 back until the clock ran out. Now a raised round card that falls
short at clock-out is marked lost (its banked payout is lost) but stays counted, and `crRaise`
sends for the next card at once (`q.sentNext`, so `crDrain` does not send a second one when the
raised card leaves). Superseded in r465's notes: "then it no longer counts". Measured in Classic:
card 1 cleared and raised, card 2 arrived ~1s later; cards 2 and 3 solved; clock out with the
raise open ended through the interlude with 3/3 solved and no penalty grid.

## r616 - challenge rounds: a missed raise fails again; the next card comes at the first clear (owner)
Owner: a raise you do not make IS a fail (r615's "stays counted" is reverted: `crOnClockOut` un-counts
it, as before). The bug was that a raise you DID make could still fail the round: the next round card
was only sent when a card LEFT the board, so the take-or-raise pause (6s), a raise and the hold after a
made raise all ran down the clock before cards 2 and 3 could even arrive. Now `crAdvance` sends for
the next card the moment a card first counts (`q.sentNext`; `crDrain` sends only for a card without
it). Measured in Classic: card 2 landed ~4s after card 1's first clear (0.7s + the 3s pulse) with card
1 still waiting; raise made + cards 2 and 3 solved -> ended through the interlude, 3/3, no penalty;
raise missed -> 2/3, lost (penalty grid).

## r617 - the full-tray boost doubles only Trick improvements (owner)
`rewardImproveBoost` now scales only the `improve_trick` row (exact-chance scaling as before), so in
Classic with every Trick slot full an Improve a Trick tile is `IMPROVE_FULL_TRAY_MULT` (2) times as
likely and Knack / Sleight improvements keep the table's rate. Measured (4,000 grids, 4x4, past the
first 5, owning an improvable Knack and Sleight): Improve a Trick 3.0% -> 6.2% of buff tiles, Knack
2.2% -> 2.2%, Sleight 2.5% -> 2.3% (noise); any improvement 7.7% -> 10.7% of tiles, 44% -> 55% of grids.
Owning only Tricks: 6.2% of tiles, 36% of grids (unchanged from r613, since only Trick improvements
could appear there).
## r618 - dev panel search on a desktop keeps the tab menu (owner)
At `DEV_SEARCH_WIDE_MIN` (900px) and up, a search widens the panel (`#dev-panel.dev-search-wide`,
1080px) and lays the tab menu as a column left of the results, both scrolling on their own. A tab
holding found sections is lit with their count (`data-hits`, `.dev-tab-hit`); the rest are dimmed
(`.dev-tab-miss`). A tab click opens it and leaves the search as before. Narrower windows keep the
results alone; a resize across the line relays the live search. Measured at 1440x820: menu column
200px, panel 1080; 420x900 unchanged.

## r619 / r621 - Flow reward count: 33 / 34 / 18 / 10 / 5 (owner)
`FLOWR_DEF.counts` (js/flow-rewards.js) is the chance of 1 / 2 / 3 / 4 / 5 rewards at a Flow
level-up; was 38 / 42 / 10 / 6 / 4 (r619 briefly 35 / 35 / 18 / 9 / 3). More than one reward is
67% at the base (was 62%), three or more 33% (was 20%). `flowEcon.multiStep` (10) still adds to that per single-reward level-up in a
row. The store is overrides only, so a browser that typed this row keeps playing the same.
## r620 - the Trick tour and the Trick balance sheet (`js/trick-tour.js`, `tools/trick-sheet.*`)
- **Trick tour**: `index.html?tricks` (common; `?tricks=rare|epic|legendary|all`; dev -> Bonuses -> Add
  Trick has the buttons). Like the event tour: a Classic run, walkthrough ended, the round goal put at
  1e12 so the round never ends, one Trick at a time alone in the tray, score zeroed per Trick, hands
  played for real. The panel shows the tile, the live description and **every number the Trick has in
  BAL as an input**: a change writes `BAL_BASE` and runs `applyEntityTiers()` (the one sanctioned
  write), so the next hand scores with it and the text reads it. Numbers, KEEP / EDIT / CUT and a note
  persist per Trick in `lethe.trickTour.v1` and are re-applied at the tour's start; COPY ALL prints
  verdicts with `key old -> new`. CLOCK: HELD / RUNNING (`gameTimerPaused`; Tricks in `CLOCK_IDS`
  start running), REFILL (score, Focus, stock, clock back to the round's start); a running clock is
  topped up before it hits 0. `OFF_BOARD` lists what the board cannot show (More Better, Sapling...).
- **Sheet**: `node tools/trick-sheet.js common` dumps the tier through the sim harness (live
  descriptions, BAL numbers, templates, tags); `python3 tools/trick-sheet.py <json> --out X.xlsx
  [--audit report.csv]` writes one row per BAL number with yellow NEW VALUE / Verdict / Notes columns, an
  x-factor formula, and the Trick audit's measurements matched by name (share of score, x on a hand,
  fires %). The r622 run: `tools/sim/out/trick-audit-r622.json.gz`, card ladder scoring, 6 deals x 40 grids.
- The sim harness now defines `URL` / `URLSearchParams` (js/px-icons.js built the icon sheet url at
  load and every sim had failed to load the game since r583).

## r623 - the owner's common Trick balance pass (from TRICKS_COMMON.xlsx)
Numbers in `BAL` (js/data/balance.js), descriptions regenerated; `DESC_TEMPLATES` added for every
common Trick the sheet touched, so an improvement prints its number. Plain raises: Cascade 20, Storm
10, Tidal Forces 15, Nimble 30, First Light 42, Face Value 20, Men of Repute pips 10, Rich Soil 3, Early
Bird 20, Night Owl 10, Quick Draw 3s, Tick-Tock 4, Second Hand 30 / 20, Kindling 8, Get Even 16, Right
Place 25, Middle Management 8, Compost 4, Combo Score 6, More Better 9, Cull 2, Ready Set Go 18, Four
Eyes 24, Shaky Foundation 18, Wave Amplification 15. Numbers that lived in code are BAL rows now:
`rowcol_mult.mult` 15 (Power Line), `tunnel_vision.focus` 10, `rhythm.focus` 2. Mechanics:
- **Magician**: `solo_pips` 50 while it is the only Trick in the tray (`magicianSolo()`, hand-level
  pips), else `mult_per_sleight` 6 per Sleight; one or the other, never both.
- **Five for Fodder**: any VALID hand discarded (`realHandOfSize(selected, selected.length)`) pays its
  size x `credits_per_card` (1); the 5-card rule is gone.
- **4x4**: pips 24 on the 4th AND the 6th column. The 6th is a second registry line
  `{ id:'four_by_four', index:5, _fixed:true }` that `clampRowColBonuses` leaves alone, `renderLineMarkers`
  does not draw on a narrower board, and `fourByFourCols()` (replaces `fourByFourCol`) pays only when
  `gridCols` reaches it. Measured: lines [3, 5f], cols [3] at 4 wide and [3, 5] at 6 wide, one line drawn.
Measured by tap at 1440x820 through the Trick tour: Cascade +20 x3, Power Line +15 per card on its
line, Magician alone +50 pips then +12 mult beside Rich Soil with two Sleights, a 3-card hand discarded
under Five for Fodder paid +3 credits, a real hand played with no timeline drift. TRICKS_RARE / EPIC /
LEGENDARY .xlsx + .csv at the root are the other tiers' sheets (owner: "make the sheet for the rest").

## r624 - the owner's rare Trick pass (from TRICKS_RARE.xlsx)
- **Numbers:** Quake 15, Resonance 4, Ripple 66%, Full Load 20, First Fruits 5, Eagle Eye 10, Swift 6,
  Woodpecker 3x, Hummingbird 3, Albatross 10, Quarter Chime 60, Kingfisher +2 per 2s, Balance 10, Lucky
  Sevens 5, Prime Time 29, Odd One In 7, Diversity 8, Study Hall 2, Inclusive 50, Lie Down 12, Rising
  Tide 5-10, Flow State 15, Stand-Up 10. **Rarity:** Release Valve, Every Day Essentials and Near
  Extinction are common; Kaleidoscope is epic. **Sapling** is retired (never offered; a saved run keeps it).
- **Custom improvement ladders** (`IMPROVE_PLAN` in js/improve.js, a function of the tier that writes
  over the pristine row; such an entity takes no generic step): Ripple and Echo Location gain a SECOND
  replay chance (`chance2`: 33 / 44 / 55 / 66%, rolled only after the first replay lands, salts 7727 /
  7929; the 5th sets both chances to 77%); Release Valve cycles +1 swap, +1 discard, -4 Focus lost (5th:
  all three); First Fruits alternates +5 pips and one more hand (`hands`; 5th both); The Swift alternates
  +2 mult and -2s (5th both: +12 every 4s); The Woodpecker +1 replay a tier, +2 at the 5th. Plain steps
  added to `IMPROVE_STEP`: Full Load +10, Resonance +2, Heron +0.5, Head Start +1, Quarter Chime +30.
  `fillDescTemplate` takes `[[key:text]]` (kept while the number is > 0) and `[[key>N:text]]`, for the
  second-chance clause and plurals.
- **Mechanics:** **The Heron** adds `mult_per_second` x the whole seconds since the last hand this round
  (`heronMult()`, js/scoring.js; the preview line and the tray's live line read it). **Resonance** pays on
  any hand with a Pair / Two Pair / Full House component that holds a 2 or a 4. **Kaleidoscope** applies
  Focus once per suit in the hand (`focusExtraApplies` adds suits - 1). **The Woodpecker's** mark is never
  spent; a cell stays marked until the interval moves it. **Crossroads** pays +25 mult as well as Focus.
  **Perfect Ten** counts cards played as well as discarded (`cardsScoredTotal + cardsDiscardedTotal`, at
  the discard sites and in `scalingCount`). **Plan Ahead** pays `times` (2) x the average. **Rogue Wave**
  verified: a run tapped in order, up or down, qualifies; out of order does not.
- **Chance counts** (`js/chance-count.js`, `css/chance-count.css`): a chip in `CHANCE_TRICK_IDS` (Ripple,
  Echo Location, Wait For Iiiit, Even Better) wears a gold count of its procs from the last calcScore
  (`_lastHandProcs`): the preview's while a hand is selected, the banked hand's from PLAY (playHand is
  wrapped; `handsPlayed` rising marks a real hand) through the tally (`danceAbortController` up) and
  `CC_HOLD_MS` (3s) after; a new selection or hand replaces it. Painted from render's tail and a 250ms tick.
- **Offers** (`offerWeightMult`, js/luck.js; `TRICK_NEEDS`, js/data/tricks.js): a Trick for a hand size
  above the Selection Size, or a flush before flushes unlock, is offered at `OFFER_NEED_W.unplayable`
  (50)% of its weight within its tier (dev -> Probabilities, "Tricks for hands you cannot play yet").
  `pickEntityByRarity` picks within the tier by that weight now (`offerWeightedPick`).
- The preview's Cascade and Storm lines read BAL (they typed 10 and 2).
Measured in headless Chromium at 1440x820 through the rare tour, dev mode on: every ladder's six tiers
print and apply; Rogue Wave A Q K up and down true, mixed false; a crafted pair of 2s paid 13 more Focus
than a pair of 7s; Heron +10 / +12 mult after the wait; Woodpecker mark 1-1 before and after the hand;
Perfect Ten +6 mult at the 18th card; Kaleidoscope 3 suits -> 2 extra applies, 1 suit -> 0; Ripple's
badge read 2 on selection, through the tally and for 3s after; no drift, no page errors.

## r625 - the owner's epic Trick pass (from TRICKS_EPIC.xlsx)
- **Numbers** (BAL, templates for every epic id so improvements print): Tide Table x1.25 +x0.5,
  Undertow x2, Rerun x1.25, Portfolio +x0.25, Collapsing Columns 15, Double Dutch 20, Ley Line +2,
  Hands of Blue +24 mult +16 Focus, Clean Sweep 8 / 4, Acorns 0.025 (**rare**), Royal Favour 30s,
  Heartwood +5 / +5, Landfill +5 (**+3 in Flow**, `mult_per_flow`), Four Horse-man 24 / 24 / 8 / 8s,
  Even Better x2.25, Critical x5, Threepeat 9s / +27 / +9 **or all three** (`all_chance` 20%, silent),
  Blood Diamonds +25 mult as well, D6 pips **or mult** (coin flip), Encore **common**.
- **Knacks now** (same ids, `retired:true` on the Tricks, KNACK_POOL rows): **Move as One** (2+ Tricks
  share a keyword; a random one fires again each time ALL of them fire), **Rain Check**, **Wait For
  Iiiit** (in Flow: +5% per level-up that paid a single reward, `flowrSingleRewards` in SAVE_VARS,
  Luck-free). `hasTrick || hasKnack` at every Rain Check read.
- **Temporal Rift is new**: a card scored where a row and a column effect intersect FORCE-TRIGGERS the
  Trick in tray position 3 (through `forcedTrickIds` / `trickCanForce`, once per replay, +`chance_extra`
  per improvement for a second trigger). The old +3s rewind buff is gone.
- **Custom ladders** (`IMPROVE_PLAN`): Inspirato alternates +1 prime and a rolled extra rank
  (`_heartRanks`, `rollExtraRanks`); Double Jeopardy +10s a tier and primes a random Trick from the 3rd;
  Hourglass alternates +10% and -10s; Blood Diamonds cycles credits / mult / seconds; Threepeat doubles
  one payout a tier (5th: all three, all_chance 35%); Perfect Timing a second replay chance 33% a tier
  (over 100% = a sure second and the rest a third; 5th marks a second line, `perfectTimingExtraLine`,
  `_fixed`); Hands of Blue +8 mult / +4 Focus; **Straight Shot** improves twice: the 1st jumps to tier 3
  (buffed pip values count), the 2nd to tier 5 (any 5-card hand spanning 6 rows + columns, `lineSpanTotal`);
  Clean Sweep +4 Focus / +4 credits; Cloud Nine +3 9s and +2 mult a tier (`cloudNineAddNines`), 5th never
  deletes itself (`no_delete`); Dark Matter 1st = clubs or spades, 2nd-4th +x0.5 on the time, 5th = any
  hand with a spade or club (`suits` 0 / 1 / 2); Temporal Rift +3% a tier; Heartwood alternates +10
  pips / +10 mult, 5th both + a secret second cell (`heartwoodExtraCells`, SAVE_VARS, rolled per level);
  Four Horse-man doubles one payout a tier, 5th pays 2 of the 4 (`fourHorsemanPicks`); **Undue Influence**
  improves once, straight to tier 5 (also pays the face-card count); Patient Rulers +0.75, 5th adds 3
  rolled ranks (`_prRanks`); Even Better alternates +11% / +0.4, 5th evens replay; What are The Odds
  +0.35, 5th odds replay; Critical +1, 5th adds a rolled family (`_critFamily`); Twinners +1, 5th sets
  replay; Marathon +1 apply / flushes / sets; Kaleidoscope +N applies; Landfill +5 / +3 a tier.
  **`IMPROVE_HOOKS`** run from `improveEntity` (tier jumps, rolls, deck adds). Plan values are rounded
  to 3 decimals.
- Per-card replay sources added to `_srcs` for QRL: `evb`, `wod`, `twn`; a second Perfect Timing
  replay is `pt`'s count. The Vulture only skips cards already holding its pause.
- `fillDescTemplate` nests one level: `[[k>N:...[[k<M:...]]]]`.
Measured in headless Chromium at 1440x820 through `?tricks=epic`, dev mode on: every epic ladder
improves to tier 5 (Straight Shot in 2 steps, Undue Influence in 1, Cloud Nine added 15 9s, Perfect Timing
added a line, Inspirato / Patient Rulers / Critical rolled their ranks and family); Temporal Rift with a
row and a column mark on a card forced Quake once (527 vs 186 unforced) and played with no drift; Dark
Matter 173s all spades / 0 mixed, tier 1 clubs+spades 173, tier 5 with a heart 432 (x2.5); Four Horse-man
picks 1 then 2 of 4; Marathon 1 / 2 applies then flushes, sets at 5; Kaleidoscope 2 -> 4 at tier 2;
Twinners tier 5 scored 6451 vs 605; five real hands through PLAY, no drift, no page errors.
## r626 - Builds: the object, the keyword axis, the phone rail (`js/builds.js`)
The main menu's BUILDS browser (the Procurement Catalogue, r230s; HISTORY.md "Definitions open on a
+") printed a raw emoji per record, so it stopped matching the game at r583. Each record now leads
with `entityTileHTML` in a 46 x 58 box (`.bv-tile`; 30 x 38 zoomed out): the floppy with the owner's
art, the business card with its charge count, the cert diamond, each with its pixel icon. No id is
passed, so no tier stamp or bands (a run's property, not the catalogue's). The rail's minis are the
same tiles. Events keep a glyph. **Keywords:** `broad: true` on KEYWORD_DEFS rows hand, score, play,
round, time, grid (a third of the 286 live records mention "hand"); `buildKeywordsOf` skips them for
grouping and filtering, tooltips still colour them. The filter panel lists keywords in
`BUILD_KW_FAMILIES` order (scoring, clock, actions, hands, board, things) with a live count each,
hiding any no record mentions; keyword clusters on the canvas sort by family then size, the
leftover bucket reads GENERAL. "clock" joined the time terms (46 descriptions said it uncoloured).
The "files open" count is taken over the pools, not the clusters (it read 920 / 920 under keyword
grouping); retired Tricks are not catalogued (317 records). Under 700px wide the rail is a drawer
behind a DRAFT button in the bar (`.rail-open`), the zoom controls hidden. Still unbuilt:
`isRequisitioned` has no reader, so FILE WITH PROCUREMENT flags nothing in a run.

## r627 - the improvement animation; FAST FORWARD; the notice drawer (owner)
- **Improvement animation** (`js/improve-anim.js`, `css/improve-anim.css`): an improved Trick (or
  Knack / Sleight) comes to the middle of the board as a stack of the real entity tile at every
  tier, the new tier's band comes in on its corner while the sentence under it changes (changed
  numbers are marked by the `improveDeltaHTML` rule: same sentence, numbers differ), then it goes
  back to the tray (`trayFxKick 'in'`). Looks (`iaCfg.look`): **lift** (default; rises from the
  chip on an arc, the band wipes in from the corner behind a bright edge, numbers roll like a
  counter), **stamp** (pops up at the centre, the band is slammed on with a shake and a ring, the
  old number struck and the new stamped), **flip** (slides in, turns over, the new tier is on the
  back, the sentence slides). `improveEntity` QUEUES (`improveAnimNote`; a many-tiered grant is
  one scene with a step per tier) and `improveAnimFlush()` plays the queue: on its own a moment
  later, or at the END of a sequence that holds it (`improveAnimHold`: the reward grid's confirm
  awaits it after every tile; Flow's improve step waits before the next step, `flowrAfterImprove`).
  **FAST FORWARD** (`#ia-skip`, top centre of the stage, or Escape) ends the whole sequence.
  Layer `#ia-layer` is body-level over the stage, zoomed, so everything inside is design px. Dev
  -> Aesthetics -> Improvement animation: look, speed, tile size (% of the board), hold, Preview
  and Preview 3 tiers (`improveAnimPreview(n)`, plays without improving). Store
  `lethe.improveAnim.v1`, overrides only. Off for reduced motion / skip transitions.
- **Notices over the change hang longer**: a printer line printed while the animation runs holds
  `PT_CFG.overChangeHold` (1.6x) its usual time (`line.holdMul`).
- **The paper corner and the drawer** (`js/print-toast.js`): the printer layer exists from load.
  `#pt-tab`, a folded corner just right of where slips hang, peeks out when the mouse is within
  `PT_CFG.tabZone` (36px) of the top edge (a touch screen shows it faintly all the time); a click
  or a `tabDrag` (28px) drag down opens `#pt-drawer`: one slip of the last `drawerLines` (14)
  notices, newest first, printed lines in their ink and quiet `noteMessage` lines dim
  (`ptHistory`, filled by printToast and noteMessage). A click anywhere, the corner, Escape or a
  new notice pulls it back. A tap on a hanging slip still pulls it (r510).
Measured in headless Chromium at 1440x820 (and 420x900): the tile lands centred on the board box
(984 vs 984) at 42% of it; all three looks play and end with the layer off and the chip back; a
3-tier preview skipped by FAST FORWARD after 1.5s ended in 1.9s; a notice printed during it holds
1.6x; a real `improveEntity` played and the chip redrew with its band; the corner peeks at 12px
from the top, opens on click and on a 50px drag, closes on a click elsewhere and on a new notice.

## r625 numbering, again
The reward pick branch's r625 (below) ran in parallel with main's r625-r628 above. The merge
that joined them is r629.

## r625 (pick branch) - reward grid tiles: bigger Tricks, pixel corners (owner)
The reward grid's own tiles carry `.rg-tile` (js/reward-grid.js), so the shop and Guided tiles that
share `.on-grid` are untouched. **Tricks** take `--dz: 1.12`: the disc's width is one variable now,
`--disc` = min(frame) x `--dz` (default 1), read by the disc, its label, its charge count and the tier
stamp's letterbox (`--lbv` / `--lbh`, css/entity-fx.css, equal to the old values at 1). Measured: disc
68.3 in a 61 content box at 1440x820 (61 before), 60.5 in 54 at 420x900; the frame has no box of its
own, so the disc uses the padding. **Every other tile but the Knack diamond and the Sleight card**
has no border and no radius: its fill is `::before`, `background: var(--rbg)` (each tile kind now
sets `--rbg`), clipped to a stepped pixel rounded rect (`--pxc`, three `--pxs` 2px steps a corner).
The tile itself is not clipped, so a selected tile's ring is chained `drop-shadow`s of that fill
(white, then violet, then the glow), which follow the steps; the wash is clipped the same way. The
prize grid's gold ring is a drop-shadow glow on those tiles.

## r630 - reward grid fills: dark gold and dark red (owner)
With no outline (r625, pick branch) the fill carries the tile's kind. On the reward grid only
(`#grid .rg-tile`, not the shop or Guided), a buff tile's `--rbg` is `#5a4512 -> #2e2307` and a debuff
tile's `#5c1219 -> #2f080c` (were `#221d0e -> #14110a` and `#24101a -> #140a10`). Destination and
mystery-outcome tiles keep theirs. Verified at 1440x820 and 420x900 (Flow, real click): no page errors.

## r631 - Perfect Timing capped; the `?improve` preview page (owner)
Perfect Timing's second replay chance is 33 / 66 / 99% at tiers 1-3 and a SURE second replay from
tier 4 (`chance2` 1; it was 1.32); tier 5 marks a second line. `fillDescTemplate` conditions take
decimals (`[[chance2>0.995:twice]]`). **`index.html?improve`** (becomes `?tricks=epic&improve`
before the tour reads it) hides the tour's panel (`body.ia-lab-on`) and shows `#ia-lab`: a key per
look (plays it on the tray's Trick), 3 TIERS, and the speed / size / hold sliders.

## r632 - the improvement animation is a SCREEN on the board (owner)
`iaPlay` lays `.ia-screen` over the board's box (`#grid-slot` rect, opaque amber glass styled like the
event screens, scanlines, VT323) so it replaces whatever the board holds. "> IMPROVING NAME" types out
at the game's text speed (`textTypeCps`; every character is an `.ia-ch` span hidden by `.ia-tu` until
typed, one `.ia-cur` block cursor), the tile pops / rises / flips in above the text (the three looks
keep their tile moves; **stamp** is the default now, size 46%, hold 1100), then the version line
("v1.0", a `.ia-num` that moves to "v2.0" with the look's number move) and the sentence type out, and
each step stamps the next tier and moves the changed numbers in place. **Speed-up:** every step of a
many-tiered grant, and every later improvement of the same Trick, runs `IA_STEP_SPEED` (1.1x) faster
than the one before (`k = 1.1 ^ (tier - 1)`, through `iaMsK`). The screen comes on and goes off like a
CRT (`clip-path` from a line). **Perfect Timing** (owner): the second replay chance belongs to the
Trick's own line; the 5th improvement's second line (`_fixed`) replays once (`_ptMain` in calcScore).
Measured at 1440x820 and 420x900 through `?improve`: the screen matches the board box to the pixel, the
header and sentence type (77 characters, cursor present), the version reads v1.0 then v2.0, a 3-tier
preview counts v1 -> v4, no page errors.

## r633 - the cards are Jfred's Pixel Cards; the Joker is the wild (`tools/cards/`, `js/data/card-faces.js`)
Owner's pick: Pixel Cards by Jfred (CC0, jfredd.itch.io/pixel-cards; credited in `assets/cards/jfred/
CREDITS.md` and the handbook). The pack is 50x75 faces; the board's cells are not that shape (r586 fills
the box), so a face is CUT INTO PIECES by `tools/cards/build.js` (Playwright, like the icons): the corner
INDEX (rank over suit, x 2..9 y 2..18 of the source) and the centre ART (x 10..39), ink only, into
`assets/cards/jfred/faces.png` (art cells in the top row, index cells beneath) with `CARD_FACES` ('♥K' ->
sheet boxes + where they sat on the card; 'joker' is art only). `cardFaceSpriteHTML` (js/card-face.js)
emits three `.pxf` divs scaled by `--k` = card height / 75: art centred at its source height, the index at
its corner and again rotated bottom-right; `renderCardAppearance` adds them and `has-pxf`, and
css/card-face.css hides the text rank / suit / wild glyph under `html.cf-pixel`. Card face `pixel` is the
default (`CARD_LOOK_DEFAULT`; the store holds only another choice, so nobody needs a migration); print,
phosphor and classic stay in dev -> Aesthetics -> Card face. No sprite (so the printed face on the cream
stock) for numeric cards, dual cards, a fogged rank and the six-suit deck's extra suits. The pack colours
spades navy and clubs green where the game's `--suit-spades` / `--suit-clubs` are black and blue; the
preview name and tooltips still use the game's. Owner's note for later: a RANK could be made wild
(`isWildRank` is the one check) and given the Joker face the same way.
## r634 - Builds rebuilt on the tag table; the finale; tracked builds (owner's brief)
- **Tags** (`js/data/tags.js`, `TAGS.md`, `tools/verify-tags.js`): every Trick, Sleight and Knack row
  carries `tags:` from one closed vocabulary in four groups: PAYS (pips, mult, xpips, xmult, focus,
  time, credits, replay, stock, deck, board, limit, prime, luck, info, shield), SCOPE (exactly one of
  card / hand / other), WHEN (run, set, flush, size, rank, suit, position, streak, clock, pause,
  discard, swap, buffed, wild, sleights, tricks, level, reward, shop, boss, challenge), HOW (scores,
  scaling, chance, line, cost). Sleight activation is the row's `activation`, not a tag. The old
  tags (replay/retrigger, position/positional, coins/credits) are gone; Tray Order's gate reads
  `TRAY_ORDER_IDS` in js/events.js, not a tag. TAGS.md ends with the 22 judgement calls for the owner.
- **Builds** (`js/builds.js`, `css/builds.css`, console look): a top bar of multi-select dropdowns
  (TYPE, RARITY, FILE found / not found / locked, PAYS, SCOPE, WHEN, HOW, SLEIGHT activation), each
  option counted over what the other dropdowns leave; ticked options repeat as chips with an x;
  GROUP BY rarity / type / A to Z / a tag group; only matches are drawn, no gaps. Search box is
  approximate (`bvEdit`, one edit for 4+ letters, two for 7+, prefixes) and secondary; `/` focuses
  it, Escape clears or closes. Records: the object tile, name, rarity, description, tag chips,
  + DRAFT, and `v2..v5` (the improvement ladder read by applying tiers 1-4 for a moment; v6 shows
  only once `improveTierSeen(id, 5)`, written by `improveEntity` to `lethe.tierSeen.v1`). Left
  column: the draft (tiles, `draftWarnings`: Trick Slots, one Focus knack, retired), SAVE, TRACK IN
  RUNS, TEST DRIVE, codes; saved builds; VIEW toggles: synergies (`bvSynergy`: shared WHEN tags,
  replay + per-card, prime + scoring Trick; tap a record to pin), offer odds (`bvOdds`: the tier's
  share of ENTITY_TIER_W over the tier's members of that type), run stats (`bvStatsFor`, from run
  history by name), unfound and locked files. State in `lethe.builds.v2`, overrides only. The canvas
  scrolls; +/- is CSS zoom. Under 760px the rail is a drawer.
- **Tracked build:** `entityTileHTML` adds `.requisitioned` (a star) to an offer of an entity on
  the tracked build that is not owned (`entityOwnedNow`). The pause menu's BUILDS button
  (`pauseBuildsToggle`, js/finale.js) picks which saved build is tracked.
- **Test drive** (`testDriveDraft` -> `lethe.testDrive.v1` -> `launchTestDrive` from bootstrap):
  one Classic round, the walkthrough ended, the draft granted 600ms in (Sleights to the top of the
  draw pile). `startInterlude` and `showFinale` read `testDriveActive()`; the finale then offers
  BACK TO BUILDS (`lethe.openBuilds.v1`, read at boot).
- **Finale** (`js/finale.js`, `css/finale.css`): `showFinale(kind)` replaces #end-overlay's
  report in onGameWin / onGameEnd: the last round's score against its goal as a bar, rounds,
  hands, best hand, time, credits, cards scored / discarded, MOST USED (`trickFireTotals`, totalled
  in playHand from `_trickFiredThisHand`, in SAVE_VARS), the build as tiles, DETAILS (the quarter
  table), PEEK (hold or tap: the panel fades to show the board), SAVE BUILD (`saveBuildRecord`).

## r635 - Down and Back In, Magician, the shop under a sale, the Focus readout, the phone Reserve (owner)
- **Down and Back In** (knack): a discard holding ANY card of the grid's top rank pays (it needed
  every card of that rank), and the grant is `BAL.down_and_back_in.grant` (2) discards or swaps,
  alternating, plus 5 credits. Description from `DESC_TEMPLATES`. Measured by tap: one of two Queens
  discarded paid +2; a discard with no top-rank card paid nothing.
- **Magician**: +50 pips while you own NO Sleight (`magicianNoSleights()`, was "the only Trick in the
  tray"), else +6 mult per Sleight. Lost the `tricks` tag.
- **The shop showed the board's cards over its shelves** after a Trick or Knack was sold from the
  tray: `sellTrick` / `sellKnack` called `render()`, which deals the board into #grid. `render()`
  now returns while `shopGridActive` (like the grid pick), and a sale repaints the shop instead
  (`shopOrBoardRepaint`, js/shop.js).
- **Console Focus readout always above the lit chips** (`focusPlaceReadout`, js/focus.js): a gain
  lit the chips one by one (`runFocusAnimQueue`) and never moved the readout, so it sat up to 258px
  down inside them (measured at 1440x820). `addFocus` now places it at the new top BEFORE the first
  chip lights, a rise jumps (`.fr-rise`, no ease), and the gap counts the fill's shake
  (`FOCUS_FX.jitterMaxPx` x `focusJitterFrac()`). Sampled every frame over seven gains: 2.5-6px
  clear at 1440x820 and 420x900.
- **Held stack on touch** (Reserve, Dealer's Choice, Lockbox; js/dealers-choice.js): docks in the
  hand preview's FIRST SLOT at the size a played card takes there (`dealerDockSlot`; portrait sizes it
  with `portraitPreviewCardW`, split out of `fitPortraitPreviewCards`), each card behind a small step
  right (`DL_DOCK_STEP_X`). The cards fly in from their source (`dealerFlyIn`: the Focus bar's fill
  top via `reserveSourceRect`, or the Sleight), growing, on a shallow arc, `DL_FLY_STAGGER` (80ms)
  apart, `cardFlyMs(400)` long, one card pop each. Portrait shows the preview half while cards are
  held (`dealerPanelHold`; `dealerClose` and `portraitDanceEnd` hand the view back). It used to dock
  at the centre of the strip's right half, which in Stacked bars is the Tricks bar. Measured at
  420x900: slot 229,255 58x77 against a played hand's first card at 231,255 58x77. Mouse unchanged.

## r636 - the deck editor's swap tip is a notice; printed notices can be turned off; Amplifier (owner)
- **Deck editor banner** (`flowrDeckBanner`) no longer says how to swap. That line prints as a
  notice instead (`flowrDeckHintMaybePrint`, from `flowrDeckBegin`): on the first `DECK_HINT_FIRST`
  (10) deck edits, then every `DECK_HINT_EVERY` (5)th (15, 20, 25...). Store `lethe.deckEditHint.v1`
  `{ n, off }`.
- **A printed notice can carry a "don't show this again" button**: `showMessage(text, color,
  { mute: fn })` prints an eye-with-a-line icon (`.pt-mute`, `PT_EYE_OFF`, js/print-toast.js) after
  the line; a tap calls `fn`, pulls the slip and logs a quiet "Notice hidden" line for the drawer.
  The plate toast (printer notices off) has no button. Measured: tapped at 1440x820 and on a touch
  420x900, the store read `off: true` and the next deck edit printed nothing.
- **Amplifier** (Sleight): the next hand scores the current `level` x `BAL.amplifier.mult_per_level`
  (3) mult (was a flat +10, and its notice typed +5). `IMPROVE_STEP` makes an improvement +1x, so the
  tiers read x3 x4 x5 x6 x7 x10 (the 5th is the usual triple step). Measured: level 4, double-tap by
  mouse, +12 mult in the next hand's base, spent after it.

## r637 - Chorus fires on the replay (owner)
Chorus (Trick `chorus`, epic) was one x(1.75 ^ extra replays) lump in the hand-level x mult block.
Now it is a per-card x mult in calcScore's card loop (`_xl`, last in the card's beat): x`BAL.chorus.
mult_mult` (1.5) on each REPLAY of a card, not its first scoring, real card only (not a dual ghost).
Its `_xl` entry and timeline event carry `replay: true`, the reverse of `once`: `_cardMultSeq` skips
it on rep 0, and the dance's beat filter skips it on rep 0 (js/score-dance.js). Improvements follow
the generic x-step: x1.5 x2 x2.5 x3 x3.5 x5. Rerun is still the hand-level lump.
Measured by tap, dev mode on, a Run of 3 with replays 2 / 3 / 1 under the card ladder: plates
x1.5 on card 1's replay and card 2's two replays, none elsewhere; MULT chip 1 > 3 > 5 > 10.5 >
18.8 > 21.8, the ledger's 21.75; no timeline drift at 1440x820 and 420x900.

## r639 - the printed face is back, on the pack's blank card (owner)
Card face `print` is the default again (`CARD_LOOK_DEFAULT`); `pixel` (r633's Jfred faces) stays in the
dropdown. Every paper look (print, pixel, classic) now sits on the pack's blank card: `tools/cards/
build.js` copies `empty.png` to `assets/cards/jfred/stock.png` (`CARD_FACE_STOCK`), js/card-face.js
writes it to `--cfs-stock` on `<html>`, and css/card-face.css draws it as a 9-slice `border-image`
(6 source px a side, width 6 x `--k` = card height / 75, pixelated) on `.card` with the border kept at
2px, so the card's box is unchanged and the stepped corners hold at any cell size. A border image hides
border colours, so the selected / valid / penalty states and the wild ring the card with a box-shadow
instead; the old has-pip / has-mult border tints are covered (the face bands carry that). Stones,
challenge cards and numeric cards keep their own look.
## r640 - COMPARE BUILDS; the jump strip; the owner's tag decisions
- **Compare** (`js/build-compare.js`, `css/build-compare.css`; COMPARE in the Builds bar and the
  rail): a sandbox board (4x4 / 5x5 / 4x6 of real faces from a fresh deck) scored by up to four
  builds (the draft and saved builds, each in a colour) at once. Tap a connected hand: every
  column reads PIPS x MULT = SCORE live, the best lit. LOG HAND banks it (the cards are replaced
  from the deck), so a tally per build and a per-Trick "went off n of N" count build up; the
  logged hands are listed under the columns. A column's head opens its breakdown: the base,
  each Trick's pips and mult for this hand, the fire bar. **The score is the game's:** `bcScore`
  swaps the run globals calcScore reads (gridData, gridRows/Cols, trickTray, acquiredKnacks,
  selected, streakCount, lastHandType, activeHands = every hand) for the sandbox's, runs
  `calcScore(hand, cells, contrib, ledger)` after `resetTrickFires()`, reads the contributions and
  `_trickFiredThisHand`, and restores in `finally`. Not simulated, and said on the panel: Focus
  (x1), Sleights (listed, "board only"), run counters, improvements.
- **Jump strip** (`bvJumpRender` / `bvJumpSync`): one key per group on the canvas's right edge;
  a tap scrolls the group's label up, the group in view is lit as you scroll.
- **Tags:** `prime` is `retrigger` (a Trick firing again: primes, mirrors, force-triggers); new
  `charges` (PAYS), `start` and `replays` (WHEN); Focus-apply Tricks, relative-rank Tricks and
  round-start entities retagged per the owner. TAGS.md ends with DECISIONS and STILL OPEN.

## r641 - cards keep a playing card's shape inside the fixed box (owner's option 1)
The fixed box (r540 / r586) made the CELL the card, so a desktop 4x4 drew cards at 1.16 tall (the
game's card is 1.32, the pack's 1.50). Now `gridFillMetrics` keeps `CARD_W` / `CARD_H` as the cell
(every step, span and hit test reads them) and draws the card at `CARD_VIS_W` / `CARD_VIS_H`
(`cardVisualFor`: the chosen shape, as big as fits), centred by `CARD_CX` / `CARD_CY`; `applyGridMetricsToDOM`
writes `--card-w` / `--card-h` from the drawn size and `--card-cx` / `--card-cy`, a margin on `#grid`'s
cards (css/style.css). The slack is gap. Every other metrics path draws the cell. **Dev -> Aesthetics ->
Card ratio** (`setCardRatio`, `lethe.cardRatio.v1`, stored only off the default): a playing card
(1.32, default), the pack's shape (1.5), stretched to the cell (the r586 look). Measured at 1440x820 on a
4x4: cell 71 x 82; game 63 x 82 (ratio 1.30, 4px each side), pack 55 x 82 (1.49, 8px), fill 71 x 82
(1.15); on a 6x6 game 42 x 55, pack 36 x 55, fill 47 x 55. Portrait is untouched (the cell already keeps the card shape there).
## r642 - the `held` tag (owner)
WHEN gains `held` ("cares what you are holding"), one tag for the six rows that read something you
hold rather than the hand: Interest, Obsessed, High Roller (credits), Buried Treasure (Luck),
Hyperphagia (stock), Flow State (the Focus level). TAGS.md's STILL OPEN loses that item.

## r643 - the card ratio's slack is one even gap, frame included (owner)
r641 centred the drawn card in its cell, so the gap between cards was twice the gap by the frame
(4x4 at 1440x820: 16 between, 10 at the frame). Now `cardVisualOffset(n, cell, vis, i)`
(js/grid-metrics.js) shares the board's whole padding box (pad and cell gaps included) between
the n drawn cards and n + 1 EQUAL gaps, so a card's offset in its cell depends on its column
(and row, when the cell is taller than the ratio). `cardVisualRules()` writes one `margin-left`
rule per `data-col` and one `margin-top` per `data-row` into `#card-vis-style` (only while the
drawn card is smaller than the cell); `--card-cx` / `--card-cy` stay as the first column's / row's
fallback. `cardColOffset(c)` / `cardRowOffset(r)` are the readers for code that moves a card by
its real position: the swap's dx / dy (js/input.js) and a falling card's start and travel
(js/card-fall.js; `buildCardAnimEl` tags its cell so a temp card takes its own margin). The last
card may sit a px or two into the cell gap, never in another cell, so hit tests on the cell hold.
Also fixed: `recomputeGridMetrics` reset the drawn size from the OLD cell before computing the new
one, so a portrait board whose cells grew (back from a 4x6 reward board to a 4x4) kept the smaller
card. Measured at 1440x820, game ratio: 4x4 gaps 14 13 14 13 15 (were 10 16 16 16 10), pack 20 20
20 20 21, 6x6 10 10 9 10; a 4x7's vertical gaps 31 32 31 32 32. A real swap across a column started
at translate -76.5 against a drawn distance of 76.5 (no pop); a discard's column landed on its drawn
x. 420x900 unchanged (6 6 6 6 6). No page errors.
## r644 - console by default; board screens; Line Shift; aimed landings (owner)
- **Console mode is the default skin** (`TRAY_PIT_DEFAULT.on` 3, js/tray-pit.js; the store is
  overrides only, so a browser that chose the pit keeps it). Settings -> Display -> Console mode
  defaults on. r471's "pit stays the default" is superseded.
- **The board screen** (`js/board-screen.js`, `css/board-screen.css`): `boardScreenOpen({ head,
  html, keys, peek })` lays the improvement animation's amber glass over `#grid-slot` (body-level
  layer `#bs-layer`, zoomed like the stage), types the header at the game's text speed, holds
  wireframe boxes (`.bs-note`, `.bs-lines` / `.bs-line`) and a row of keys. **PEEK** makes the
  glass clear so the board under it can be read (its line markers), BACK brings it back.
- **Surveyor / Leveler's row chooser** is a board screen (`showNextPositionChooser`,
  js/scoring.js): one box per line with the effects already on it, the provisional default lit,
  KEEP ROW N takes the default; `#pos-chooser` is gone.
- **The Limit Break** in console mode, landscape, is laid over the board's box (`lbConsolePlace`,
  js/limit-break.js; the overlay sits inside #cabinet, so the panel's zoom is `S.z / k`) and
  css/board-screen.css draws it as the amber glass. Elsewhere the full-screen panel stays.
- **Line Shift** (event `line_shift`, js/events.js): offered only with 2+ position effects
  (`lineShiftEntries`, in EVENT_REQUIRES). Tap an effect, then the line it moves to; a line
  another effect holds swaps the two (District lets them share). Confirm writes through
  `finalizePositionMark`; Leave keeps the lines.
- **Tray landings are aimed and slower** (`trayEntityLand`, js/tray-fx.js): the tile tapped in the
  last 8s (`.reward-cell`, `.gp-opt`, `.event-choice`, never a tray chip; a document pointerdown
  listener) is where the chip comes from: a body-level copy flies from that tile's box, at that
  tile's size, to the chip's own box in 780ms, then the chip shows. No source: the drop-in, 700ms.
- **Desktop console preview cards are 50 x 66** (was 42 x 55; css/skin-machine.css): the hand name
  is a band along the top of the preview screen instead of a 44px column at its left.
- **The card flight lands at the slot's exact box** (`flyGridCardToSlot`): the look's `scale(v)`
  becomes `scale(v, v * k)` with k eased in toward the slot's height ratio. The fixed box's cells
  are not the preview's shape, so a 73 x 85 card used to land 49 tall against a 55 slot and the
  real card popped in bigger. Measured: 96.1 x 127.4 vs 96.1 x 126.9 viewport px at 1440x820.
- **No selection-order numbers on cards** (`.sel-num` markup gone from render.js / card-fall.js).
  **Attention no longer shrinks or dims the unselected cards.** **Hovering the clock's skull**
  shows the boss peek on a mouse; a click still pins it and a double-click skips to the boss.
## r645 - 4x4 is a Knack; v6 names; a hand ends every pause (owner)
- **4x4** (`four_by_four`) is a rare **Knack** (the common Trick is `retired`, kept for saved runs; its
  `pips` stays in BAL for them). Every scored 4 rolls `BAL.four_by_four.chance` to force-trigger the Trick in
  tray slot 4, once per replay, in calcScore's force block beside Temporal Rift (deterministic per card,
  replay and hand). `IMPROVE_PLAN`: 44 / 60 / 76 / 92 / 100%, and the 5th improvement sets `queens` (Queens
  roll too). Measured: three 4s, slot 4 Cascade: 342 unforced, 702 one force, 967 two or more (force cap);
  25,000 rolls landed 44.3%.
- **v6 names** (`V6_NAMES`, js/data/v6-names.js, content only): at tier 5 an entity listed there takes its
  v6 name (`v6NameApply` in `applyEntityTiers`, base kept in `NAME_BASE`; `syncOwnedEntityDescs` copies it
  onto owned copies). Builds prints it on the v6 row. Shipped: Aftershock -> Metashock, Alignment -> Perfect
  Alignment, Bellhop -> Bell Captain, Buddy System -> Friends with Benefits, Capacitor -> Supercapacitor,
  Cascade -> Cataract, Coin Toss -> Weighted Coin, Collector -> Hoarder, 4x4 -> 4x4 Queen. The **Hoarder
  knack is now Spoiled** (id `hoarder`). Amplifier was given as Amplifier, so it is unchanged.
- **A played hand ends every pause** (`endPausesForPlay`, js/discard.js, called in playHand once the hand
  is committed; dev -> Change the game now -> Pauses, `lethe.pauseEnds.v1`, stored only when off). Rewinds
  are untouched. The hand that ends a pause still counts as played in it: The Falcon, Deep Breath and The
  Phoenix ask `clockPausedForHand()` (live pause OR `_handPlayedInPause`, cleared on the next microtask).
  A pause this hand grants starts after the end. The Stopwatch is untouched (it already ends with the
  hand's tally). The Pause keyword tooltip states the rule while it is on. Measured by tap at 1440x820
  and 420x900: a 30s pause ends on PLAY, Deep Breath pays on that hand, Dam Holding's own 3s pause runs
  after it, switch off keeps the pause counting down.
- **`V6_NAMES_AND_LADDERS.xlsx`** (root): every Trick, Knack and Sleight but the nine named, with three v6
  name suggestions, today's ladder, a proposed v2-v6 ladder in the owner's alternating style (236 of them;
  the owner's own ladders are kept and marked), yellow columns for the owner's picks, and notes. Found
  while building it: **Free Hand, Charged Card, Shuffle Up and Double Down get MORE expensive when
  improved** (the generic rule adds the base to their Focus cost). Fixed in r666.
## r646 - Inseparable Tricks; five line Tricks; the owner's Trick notes (owner)
- **INSEPARABLE** (`js/inseparable.js`, pairs in `js/data/inseparable.js`, `css/inseparable.css`,
  suggestions in `INSEPARABLE.md`): both halves of a pair in the tray fuse into ONE Trick
  (`inseparableCheck`, from `injectTrickAfterReward`): the fused row is an ordinary
  `TRICK_POOL_ALL` row with `fused: true` (never offered: `survivalEntityBanned`,
  `pickEntityByRarity`), takes the first half's slot, keeps the higher tier. Drawn RED with both
  parts' icons (`entityTileInner` reads `inseparableDef`; `.fused` on the cell and the chip; a faint
  pulse under the pointer). **A full tray takes a pair's second half** (`trickTrayFullFor(id)`,
  every refusal site; `rewardTakesTrickSlot`). The fusion plays on the improvement animation's
  screen (`iaPlayFuse`: the two discs come in from the sides, slam together, flare, the fused disc
  types its line; dev -> Aesthetics -> "Preview inseparable"). Shipped pair: **Lie Up** = Lie Down +
  Stand-Up, +24 mult for a hand from one row or one column, +16 a tier, v6 no more than 2 rows or 2
  columns (`lieUpShape`).
- **Fix:** `improveAnimFlush` set `_iaRunning` after a runner that could finish synchronously (every
  entry skipped), so the flag stayed "running" for good and no later note flushed.
- **Line Tricks** (`POSITION_ASSIGN_IDS`, `LINE_FX_META`): **Live Wire** (epic, `line_xpips`, x1.2
  pips per card, on the card's beat beside Cornered), **High Voltage** (epic, `line_xmult`, x1.2
  mult per card, in `_xl`), **Obligatory** (epic: 25% per card per replay to force-trigger the Trick
  in the tray slot of the line's number, `markedLinesAt` / `lineSlotTrick`, beside Temporal Rift),
  **Suggestive** (epic: 35% to PRIME that slot's Trick, rolled in `scalingCount` since primes are
  spent there), **Coin and the Sword** (rare: 10% per card of credits = hand size, paid in
  `scalingCount`; 20% of +25% of your credits as mult, `coinSwordMult`, hand-level; the live line
  prints the mult). Ladders in `IMPROVE_PLAN`: +0.2x / +10% a tier (Coin and the Sword alternates
  both chances +10% with the credit share +15%); **the 5th improvement marks a SECOND line at the
  base value** (`markExtraLine(id)`, registry `_extra: true`, on the other axis when a free line is
  there; `markedLineKind(r, c, id)` says main / extra, main wins at a crossing; BAL `line2` /
  `chance2` hold the base). Perfect Timing's second line goes through the same function (a pre-r635
  save's carries `_fixed`). **`positionDescApply(trick)`** writes the line names into the sentence
  ("row 4", "column 2 (its second line)", "tray slot 4") and `syncOwnedEntityDescs` re-applies it
  after an improvement (the label used to be lost there).
- **Assembly Line**: +2 mult per line card for every card played from the line LAST round (+1 in
  Flow, counting the last quarter); `asmLine { prev, cur }` (SAVE_VARS), `asmLinePerCard()`,
  `asmLineRollover` from the round reset (not Flow) and `survivalBossBookkeeping` (Flow); with no
  finished round since the pick, the current round stands in. +2 / +1 a tier, v6 a second line.
- **The Woodpecker**: 2 replays (3 plays); v2 3, v3 25% of one more every time, v4 4, v5 33%, v6 50%
  (`chance_extra`, rolled with `_detReplayRand`, Luck-free by the owner's word).
- **Bellhop** +2 swaps +2 discards, alternating +2 a tier, v6 both. **Stand-Up** +12.
- **Gone:** the Alignment knack and the turning board pattern (`#board-hypno`, Settings -> Board
  pattern; `css/hypno.css` keeps only the CRT's floor). The owner's "delete 4x4" met r645's 4x4
  Knack mid-flight: the Knack stays, the common Trick stays retired as r645 left it.
- Measured in headless Chromium at 1440x820 and 420x900 (`?tricks=epic`, dev mode on): Live Wire
  x1.2 then x2.0 at v6 with its second line at x1.2 (a crossing pays the main line); High Voltage
  x1.2 per card; Obligatory at 100% forced Cascade (535 vs 189); Suggestive at 100% primed the slot's
  Trick 3 times from 3 cards; Coin and the Sword at 100% paid +9 credits and +30 mult (3 x 25% of
  40); Assembly Line's second hand paid line cards x (3 x 2); Lie Down + Stand-Up with a full tray
  of 5 fused into Lie Up in slot 5, +24 on a row, +104 and an L shape at v6; real hands through PLAY
  with no timeline drift and no page errors. The tour page's `[DECK AUDIT]` warning is pre-existing
  (identical on r645).

## r647 - five Sleights and Green Station (owner)
Shared: a Sleight whose charges improve keeps them in its BAL row (`charges`, read by
`sleightBaseCharges` for grants and `sleightMaxCharges` for the cap; `durability` stays the
printed base); `sleightTierCharges` (IMPROVE_HOOKS) gives owned copies the step, or a refill. A
v6 `double_spend` (0.5) makes a use spend 2 that often (`sleightSpendCount`, in
`consumeSleightCharge` and `discardSleightAfterUse`). Rarities are mine (owner did not say).
- **Procrastinate** (rare, on_discard, 5): `procrastinateCarry` (js/discard.js) adds the 8 cells
  around it (ordinary, discardable, unblocked, not fall-locked; Sleights stay) to the discard.
  Carried cards cost no seconds and no stock; the discard counts 2 in `discardsUsedRound` (owner:
  counts double for Tricks, stock is the normal 1). +2 charges a tier; v6 gives +2 discards a use.
- **Retake** (rare, on_play, 8): every card played with it, and itself, go to a random place in
  the DRAW pile: `retakeCards` (js/deck-grid.js), read by `discardToPlayed` (the one door into the
  played pile), cleared at round and run start. Ladder: +1 charge, a temp copy of a played card
  (`retakeCopies`, face only), +1, two copies, v6 refill and the copies permanent.
- **Shredder** (rare, on_discard, 3): `shredderPick` marks `deletes` random cards discarded with it
  (real before temp) in `shredderVictims`; doDiscard drops them and `expectedDeckTotal--`, printed.
  +2 charges / one more deleted, alternating; v6 refill, deletes all (99).
- **Photocopier** (epic, double_tap, 5; js/office-sleights.js): a random card beside it, left or
  right (a wild only with Stand-In), `copies` temp copies with its buffs (`copyCardBuffs`): its row
  left to right, then the nearest rows (below first), then the deck (owner). Replaced cards go to
  the back of the deck and count as discards (`magnetCountDiscards`). +1 copy a tier; v6 two
  permanent.
- **Logistics Assistant** (epic, double_tap, 4): `logisticsNextSwap` scans adjacent pairs by column
  then row; a swap is taken when the best playable hand either card can anchor afterwards beats
  before (`_logBestFrom`, the sweep's search at a 400-shape budget, ~15ms). Each goes through
  `doSwap` as a free swap (`sleightFreeSwapPending`: no stock or time, still a swap), the hand it
  made glows and is locked; at most `max_swaps` (8); taps, PLAY and DISCARD wait
  (`logisticsRunning`). Then it discards itself. +2 charges a tier; v6 +2 swaps a use.
- **Green Station** (rare knack): `greenStationRecharge` (triggerLevelUp, beside Coin Toss) gives
  each owned Sleight below its cap `chance` (30%) of a charge, then `chance2` of another. Owned, a
  Sleight at 0 is not destroyed: `consumeSleightCharge` leaves it, `discardToPlayed` keeps it, and
  `drawCard` passes over it (`sleightDormant`) until a charge comes back. +10% a tier; v6 chance2 30%.
Icons: sofa, clapperboard, box cutter, paper tray, forklift, charging (144 on the sheet).
Measured by click at 1440x820 and touch at 420x900, dev mode on: Procrastinate 9 cards for 1
discard, counted 2; Shredder deck 56 -> 55 and the at-rest audit matched; Retake's hand in the draw
pile; Photocopier 4 copies with +12 pips / x1.5 across two rows, 4 discards counted; Logistics 2
free swaps; a spent Snooze dormant, not drawn, woken by the recharge; every ladder's six tiers.

## r648 - the Schedule: pick any 2 in a set (owner)
The default is the PICK rule (`mapPickRule()`, `mapPickMoves`, js/map-mode.js): in each time slot you
take any two of its solid tiles, in any order, adjacent or not, then move on and may start the next
slot on ANY of its tiles. Leaving after one still pays the skip (6, 8, 10...); the funnel books two,
then the review; blanks stay inert. A 2x1 is taken like any tile of its FIRST slot and the visit it
spends is its second slot's (one more pick there). `mapPickCanFinish` still refuses a doomed move;
generation still validates with the old rule's DP (`mapCanFinishFrom`), so every map is safe under
both and the toggle can flip mid-run. The old orthogonal walk is dev -> Schedule -> "Adjacent moves
(old rule)" (`mapAdjacentRule`, `lethe.map.adjacent`, stored only when on); Free branch applies only
under it (`mapFreeBranchOn`). Under the pick rule the board draws no rails (only 2x1 spines and the
walked route). The bar's ? card (`MAP_HELP_PICK` / `mapHelpRows`), the walkthrough's "Two stops a
slot" and the handbook's "Time slots and two visits" read the rule in force; they and the skip_cost
tip had said leaving early costs a fee, and now say it pays credits. Measured: real taps at 1440x820
and 420x900 (non-adjacent pair taken, skip paid 6, a map walked to the review, one real round back to
the map at 1/2); 4,000 random walks per rule: 0 strands, no slot past 2, pick 9.62 tiles a run, old 9.88.

## r649 - Rerun and the per-card x review (owner)
Rerun (Trick `rerun`, epic) was one x(1.25 ^ extra replays) lump in the hand-level x pips block. Now
x`BAL.rerun.pip_mult` (1.25) multiplies the WHOLE running pip total on each REPLAY of a real card (not its
first scoring, not a dual ghost, not a muted card), after the card's own x pips: a pip* event with
`scope: 'total'` (r461) and `replay: true` (r637), banked by `_bankCell` (`_pend.rr`, reps 1..n-1, between the
card's x pips and its ghost) so calcScore and the dance agree. The dance's x plate label shows two decimals
(x1.25 printed x1.3). **Review:** every other card-scoped x Trick (Rainbow, Ornery, What are The Odds,
Obsessed, Relentless, Patient Rulers, Feelin Lucky, Even Better, Every Day Essentials, Cornered, Chorus) and
the x pips / x mult card buffs already fire on the card. The hand-level ones left are whole-hand conditions
(hand type, run length, credits, clock, Sleight charges) or count cards on the GRID (Jackpot, Portfolio, Smog
curse cards), with no scored card to land on. Measured by tap, dev mode on, QRL off, replays 2 / 3 / 1:
x1.25 on card 1's replay and card 2's two replays only, PIPS 10 > 25 > 35 > 56 > 83 > 94 (ledger 93.81); with
Chorus, with a x2 pips buff on the replayed card, and a two-suit card replayed: no drift at 1440x820 and 420x900.

## r649 - Middle Man (owner)
Rare Trick `middle_man`: each time credits change while a round is live it gains `BAL.middle_man.mult_per`
(3) mult, paid every hand (`middleManMult`, SAVE_VARS, reset per run and on pickup; tray live line).
**`coins` is an accessor on the global object** (js/combos-aim.js), so every `coins +=` / `-=` site passes one
setter (`middleManOnCredits`, js/scoring.js). Live = the run has started, `roundEnded` is false, and no grid
screen, pick, map, deck editor, shop or event is up (`middleManRoundLive`). `IMPROVE_PLAN`: +2 a tier to the
4th (5 7 9 11); the 5th keeps 11 and sets `anywhere`, so changes between rounds count too (shop, events,
interlude payouts, each change once); the description swaps by template condition. Category row: the abacus.
Measured by tap at 1440x820 and 420x900: a +2 credits card mid-round 0 -> 3 and the next hand scored mult+3;
a shop buy at tier 0 left it alone; at tier 5 a buy took it 6 -> 17. The vm sim harness loads and counts.

## r650 - the paper corner sits top centre and follows the stage (owner)
The notice layer (`#pt-layer`) was placed once at page load, over the main menu's monitor, and only
re-placed when a notice printed, so the paper corner (`#pt-tab`, r627) hung over the menu and sat in
the wrong spot in a run (measured: 509,256 422x308 against a 1436x807 stage at 1440x820).
`ptLayerPlace()` re-lays it from `#stage`'s rect whenever that changes (a 400ms check, a mouse near
the top, every notice). The corner is centred on the stage's top edge (r627's "just right of where
slips hang" is superseded) and hidden while the main menu, the mode picker or the office scene is up
(`ptTabAllowed`, `.pt-tab-off`). Measured at 1440x820 and 420x900: centre 720 / 210 on the stage's
centre, 10px / 7px below its top edge, absent on the menu; still centred after a resize.
## r651 - 21 fused Tricks, the carry rule, Separation Anxiety, discovery (owner)
- **The owner's 21 pairs** (`INSEPARABLE_PAIRS`, rows in js/data/tricks.js, BAL rows and templates).
  A fused row with **`acts: [a, b]` STANDS IN for its parts**: `hasTrick(a)` is true, a line it marks
  serves both (`lineIdIs`), and the parts' code reads its BAL row (which holds both parts' keys)
  through **`TB(part)`** (js/inseparable.js; every `BAL.<part>.` of the 33 act-as parts in scoring,
  play-hand and discard became `TB('<part>').`). Payouts billed to a part land on the fused Trick
  (`_fid` in calcScore's `_ev`, `_proc` and the b* helpers; `trickFires` finds it for primes), so its
  chip flares and the contributions row names it. Four have their own rule: Well Adjusted (+20 / +20 a
  hand), Men of Means (a `PER_CARD_PAYERS` row), Serenity (`handIsLine`; Focus in generateHandFocus),
  Penny Perfect (`pennyPerfectBonus`). A fused line Trick keeps the line of the part that had one.
- **The carry rule** (owner): `pair.carry` rows read a scaling part's bonus and count at fusion; the
  fused Trick gets `_carry` (half the bonus, paid flat: `fusedCarry`) and `_countAdj` (minus three
  quarters of the count, so a quarter keeps counting at the fused rate: `fusedCountAdj`). Penny
  Perfect and Working Class use it. Owner's example 10 at +1 into +4 = 15: measured 15.
- **Landfill** is +1 mult per swapped or discarded card THIS GAME (`landfillCount`: cardsDiscardedTotal +
  `swapsUsedGame`, new, SAVE_VARS). **Compost** +2 in Flow (`mult_per_flow`).
- **Separation Anxiety** (rare Knack, `survivalEntityBanned` without a fused Trick in the tray): a fused
  Trick that fired this hand has `chance` (10%) of priming its two neighbours (scalingCount).
  **Scoring Tricks now count as fired** (playHand adds `_lastHandProcs` ids to `_trickFiredThisHand`),
  so the finale's MOST USED sees them too.
- **Discovery** (js/discovery.js): a rare or epic Trick, and every fused one, prints `UNDISCOVERED` for
  its name until it has been taken once (`shownEntityName`: the pick, the reward grid, the shop, Guided,
  events, the entity tooltip, Builds); commons, legendaries, Sleights and Knacks keep their names.
  `injectTrickAfterReward` marks the Trick discovered at the grant. An offer that would complete a
  pair the player has MADE before (`lethe.inseparable.v1`, `pairDiscovered`) wears `.ins-hint`
  (jitter, rest, repeat; css/inseparable.css) through `entityTileHTML`. **Builds**: fused Tricks are the
  INSEPARABLE type (lexicon `inseparable`), listed only once a pair has been made; undiscovered ones read
  UNDISCOVERED / FILE MISSING; **a ladder row reads only once that tier has been reached** in a run
  (`markTierSeen` at every improvement; dev reveal shows all).
- Measured in headless Chromium at 1440x820 (`?tricks=epic`, dev mode on): Hurricane scored a run to the
  same total as Cascade + Storm (60 pips, 30 mult, billed to Hurricane); Right Place & Time kept Right
  Place's line, paid +75 pips on three line cards and paused the clock on a real play; Men of Means +90 /
  +60 on three Kings; Well Adjusted +20 / +20; Serenity +50 on an L, nothing on a line; Penny Perfect at
  20 / 12 bonus and 36 cards carried 10 / 6 and read +15 / +9; Working Class at 10 at +1 read +15; Encore!
  billed both halves of a Woodpecker replay; Lidar replayed its line; Separation Anxiety at 100% primed
  both neighbours of a fired Hurricane; UNDISCOVERED on an untaken rare and epic, the name at once on a
  taken one; the jitter class only after Lie Up had been made; Builds listed 22 Inseparables. No page
  errors, no timeline drift.

## r652 - play out of the fall; too many kickers refuse (owner)
- **The fall is re-entrant** (`fallSettleNow`, js/card-fall.js). A hand picked out of cards still
  falling plays at once: `playHand` settles the live fall (its animations finish, the cards snap
  into their cells, the card elements are rebuilt by `render()`, the fall counts for the fall-type
  challenge cards) and marks it superseded, so its own tail, which wakes a microtask later, does
  nothing; the drains and any queued action belong to the next fall's tail. `removeAndFall` settles
  a fall in flight on entry too, so two falls never overlap, and a fall arriving during another's
  300ms slide-out now waits for it instead of returning (its cards used to stay on the board). The
  auto-submit, the drag play and a queued PLAY no longer wait for `falling`; a queued DISCARD still
  does (r539). Taps on cards in the air were already live (the temp copies carry their cell).
  Measured at 1440x820 and 420x900: PLAY pressed with `falling` true, 40ms later `falling` false, the
  dance up, `handsPlayed` +1, one element per card and every card drawn; three hands in a row.
- **A selection with more kickers than the allowance does not play** (js/hand-detect.js): the
  whole selection is a hand or `findBestHand` returns null. The subset search and PENALTY cards
  (r201: the best connected subset, the rest billed and consumed) are gone; `penaltyCells` stays
  an empty field for its readers. The one kicker still carries its cost. `handComponentsFor` keeps
  the count (`_kickerOver`, `kickerOverflowFor`), `findBestHand` copies it to `lastKickerRefusal`,
  and the hand label prints "KICKERS 3 / 1" (`updateHandNameLabel`, `result.over`). Tagalong already
  allows any number, free (`tagalongMax` is Infinity). Measured: a Two Pair plus one spare plays
  (KICK 1, -2 pips, -2s); a Pair plus three spares is refused with PLAY off; with Tagalong it plays
  with 3 free kickers.

## r653 - the re-entrant fall is reverted (owner)
r652's play-out-of-the-fall is taken back (js/card-fall.js, js/play-hand.js, js/input.js are r651's
again): PLAY during a fall queues until the fall lands, as before; cards in the air stay tappable, so a
hand can be picked while they fall and submitted when they land. Owner: "as long as the cards were
selectable, I can wait for them to fall." The kicker refusal (r652) stays. Known and OLDER than r652:
a hand played while the previous hand is still flying to the preview cuts that dance and its cards come
back onto the board unremoved (`cancelDance` -> `dncRestoreHiddenGridEls`, js/score-anims.js: "they were
never removed"); the score was already banked. Not changed here.

## r655 - the Schedule is a 4 x 4 to-do list; the desktop clock stays right of the seam (owner)
- **Shape:** `MAP_SETS` 6 -> 4 (4 lanes x 4 slots, then the review). `MAP_MINIMUMS` is the one table
  the build and the validator read: shop 1, challenge 1, event 2, reward 1 (was 2 / 2 / 3 / 2).
  2,000 generated maps: no validation fallback, no strand on a random pick-rule walk. A save from the
  4 x 6 shape is drawn again for its quarter (`mapRepairShape`, from `restoreRun`; skips kept).
  `MAP_BOSS_LEVELS` 9 -> 6.5: a quarter is 8 bookings, so the review is met near level 9, not 13;
  6.5 asks ~1.15x that level's goal (Q1: 6,500), where 9 asked 1.09x of level 13's. The sim takes
  a `"tiles"` list now (tools/sim/runner.js); an 8-tile walk at handTime 6 won 94-96% at 6 and 7.
- **Top to bottom everywhere:** `gridRows` = slots + 1, `gridCols` = lanes, in both orientations,
  and the map fills its box in portrait too (`mapWantsFill()`, read by `recomputeGridMetrics`).
- **The screen** (`mapRender`, css/map-mode.css, rewritten): one amber glass (the board screen's)
  over the board's box, laid out by CSS grid, not the card cells. A gutter of times (`MAP_SLOT_TIMES`,
  09:00 to 17:00, SLOT n, the current slot's n/2), a dashed rule a row, the current row lit. A tile
  is a to-do item: `[ ]` / `[>]` picked (reverse video) / `[x]` done (struck) / `[-]` missed /
  `[!]` dead end, its glyph and its word, in its kind's phosphor (the event lab's palette). A
  two-slot event spans two rows. The review is one wide double-framed line with its quota. It
  prints in a row at a time (`fill: 'backwards'`, so the opacity states stay CSS's).
- **The toolbar** (`#map-bar`) is the screen's foot, inside the cabinet zoom, not a body-level
  strip over RECORDS / PAUSE (so its own pause chip is gone): the tools in the gutter (? legend
  pen colour undo wipe), SLOT n/4 with a pip a slot, BOOKED n/2, LEAVE EARLY +n, the command line
  (`mapBarCommand`: "> " and the name of what you are clocking in on, an event by its own name)
  with **CLOCK IN** (was CONFIRM), and the description under it. The legend rail is amber too.
- **Meetings are events again** in every player-facing line (the tile reads EVENT).
- **Desktop clock** (`syncSidebarsToGrid`): centred on the Focus column it reached back across the
  left / right seam (the flip clock is 60 design px plus a 3px ring, the column ~36). It now starts
  on the column's left edge, the area is the clock's own width, and the bar takes what is left:
  at 1440x820 clock 311-377 design px (seam 308.9), bar 388-664 (was 366-664). A gap audit of every
  landscape panel in Classic, Schedule and Flow found no other pair closer than 2 design px.

## r656 - the Schedule's line items: every line prints its stakes (owner, SCHEDULE_IDEAS.md idea 1)
Under each word a line prints what it decides on (`mapTileStake`, js/map-mode.js): a round or a hard
round the GOAL it will ask, the store the credits you hold, a reward board its path length
(`rewardSelectionCap`), a raise +1 LIMIT; an event's word is its own name (two lines); the review
names its boss under MANAGER REVIEW. The goal is read the way `triggerLevelUp` writes it
(`mapGoalPreview`: the curve, Quota Revision, a hard round's raise, The Investment's cut via
`mapAltarNextMult`); round 1 is the dealt goal. A line not bookable now prints the least it can ask,
with a "+": one booking a slot in between (`mapTileSoonest`). The toolbar's info line and the tile's
title say the same in words (`mapTileDesc(t, legalIds)`). Measured: next-booking goal 2,900 printed
and written alike at level 3 with Quota Revision; a hard round two bookings away 4,150+, and 4,150 is
what the curve gives there. The owner's verdicts on the other nine ideas are TODO.md section 1.


## r659 - play out of the fall is back; a cut fly-in still clears its cards; falling cards keep their shape (owner)
- **The re-entrant fall is back** (r652's `fallSettleNow` in js/card-fall.js, js/play-hand.js, js/input.js;
  r653's revert is undone): a hand picked out of falling cards plays at once, the fall snaps into place
  first. Owner: "I'd like to use the newer bike with cards leaving the board before landing."
- **A dance cut mid-fly pays its cards** (`dncPendingRemove` / `dncLeaveBoard`, js/score-dance.js). A
  hand is scored before its dance flies the cards to the preview, and they only left gridData at the
  dance's own removeAndFall after the fly; a hand played during the fly cut the dance first, so the
  first hand's cards came back scored and unremoved (older than r652). `playPreviewDance` records what
  it owes (cells and card ids), the dance pays it at its removal sites, and `playHand` pays it for the
  dance it cuts, right after `cancelDance`; a stale note pays nothing (ids checked). The flown cards
  are also `pointer-events: none` while hidden, so they cannot be tapped into the next hand.
- **A falling card is built at the DRAWN size** (`buildCardAnimEl`: `CARD_VIS_W` / `CARD_VIS_H`, not the
  cell's `CARD_W` / `CARD_H`). Since r641 the card is narrower than its cell, so the copy fell wide and
  snapped thin when the board re-rendered. Measured at 1440x820: copies 62.5 wide against a 63.1 drawn
  card (the cell is 71); before, 71.
- Measured by real clicks at 1440x820 and 420x900: hand B pressed 80ms into hand A's fly: A's three
  cards hidden and untappable (a tap on one selected nothing), gone from the board at the end, both
  hands counted, the score 260 then 334; mid-fall play and the kicker tests unchanged; no page errors.

## r660 - the Schedule on a phone: four fixes (owner)
- **The pick keeps the board's box.** `gridSameBoxOn()` (js/grid-metrics.js) now holds for the
  Schedule (`mapActive()`) as well as Survival/Flow, so its pick of three, knack pick and payout
  are laid in the last play board's outline. On a 420x900 phone the pick was 284 x 186 under a
  285 x 364 board (the Focus bar moved with it); now 285 x 364 at the same place. Landscape was
  already one box (`gridFillOn`). The schedule itself still fills the whole slot (295 x 418).
- **DONE DRAWING.** With the pen on, the toolbar's two status lines give way to one big key
  (`#mb-pen-done`, `.mb-done`, 44 design px tall) and the info line reads "Drag on the schedule to
  draw." Two bugs made the pen hard to leave: the canvas sat at z 7 over the whole board, toolbar
  included, so it took every tap; and `mapDrawBind`'s pointerdown opened a stroke on a toolbar tap,
  whose end rebuilt the bar under the finger, so the click was lost (and a dot was drawn). The
  canvas now goes INSIDE `.map-term`, just before `#map-bar`, at the bar's z-index 5, and a
  pointerdown inside `#map-bar` is not drawing. Ink now sits under the screen's scanlines.
- **The schedule is a save point** (js/save.js). `mapOpen` takes a checkpoint and
  `captureRunCheckpoint` records `meta.onMap`; `resumeSavedRun` then runs `mapBeginRun` instead of
  the round. Before, a run saved (or auto-saved by leaving the app, r470) on the schedule resumed
  the last round from its start, a round already cleared, and a new run saved before its first
  CLOCK IN dropped into round 1 with no schedule. A pre-r660 save with `mapFirstRoundDone` false
  opens the schedule too. A save mid-round still replays the round.
- **The console Limit Break in portrait.** `lbConsoleOn()` no longer asks for landscape, so turning
  the phone keeps the amber screen. Stage 1's three offers share one row in any box (flex, at most
  92 wide; a limit name breaks only at its slash, `<wbr>`), stage 2's offers are rows the panel's
  width (the console's 92px box held them too, so their text spilled; landscape included).
  `lbConsolePlace` and the board screen's `place` run a tick after a resize and again after the
  slot's .34s slide: bootstrap's resize handler, registered last, is what toggles `.landscape`, so
  placing at once measured the old orientation. Measured at 420x900 and 1440x820 and across both
  flips: every limit name fits, no scroll on stage 1, the screen lands on the board's box.


## r661 - the scoring queue; every card falls on its own; drag-to-play waits (owner)
- **The scoring queue** (`js/score-dance.js`, `dncPlayOrQueue` is the one call playHand makes): a hand
  played while another is still tallying no longer cuts it. It JOINS A QUEUE (`dncQueue`, up to
  `DNC_QUEUE_MAX` 4 waiting, five hands in all; the sixth play is refused before anything is scored,
  "Five hands scoring. Wait."). Its cards fly at once from the board into a dimmed strip BEHIND the
  preview (`#dnc-queue` inside `#selected-cards` at z -1, one `.dnq-strip` per waiting hand, anchored on
  the live hand's first card, each 9px right and 11px up, smaller and dimmer; `dncQueueLayout`, run again
  once a dance has built its row) and leave gridData the same instant (`removeAndFall`), so nothing can
  pick them twice. The live tally runs `dncQueuePace()` = 2^(hands waiting) faster (folded into `dncPace`,
  so every wait, flight, fuse and climb reads it live: x2, x4, x8, x16); at x4 and up a card's beat plays
  one payout sound, not one per plate. When a tally ends `dncQueueNext` starts the next: its strip's cards
  come forward into their preview slots (a FLIP on the `.dnc-outer`), its strip goes. What a queued hand
  needs later is captured when it is played (`result._q`: its card objects by cell, the score it made,
  the Focus it was scored with, its name layers `_qLayers` read by `updateHandNameLabel`), because the
  cells hold other cards and the globals have moved on by the time it dances. A goal hand queues the same
  way but keeps its cards on the board for its finale; its cells are re-resolved by card id when its turn
  comes (`svGoalCells` too). A dance cut from outside a play (round end, boss, new run) drops the queue
  (`dncQueueClear` from `cancelDance`); every queued score is already banked, so the total just lands.
  r173's burst handoff ('rush' / 'snap', `skipBeats` at chain 2) no longer fires for plays: no hand is
  cut by the next, every hand plays out. Overdrive keeps its own fast hands. The preview is cleared with
  `dncStageClear` (the strips survive). The first hand's cards also leave gridData as they lift off
  (`flyGridCardToSlot` takes a `delay`, so every copy is made at once and the flights still stagger).
- **Every card falls on its own** (`js/card-fall.js`, `removeAndFall` rewritten): the board's REAL card
  elements move. gridData is written at once as before, `render()` puts every element on its final cell
  (it always writes `top` now; r652's temp copies and hidden originals are gone), and each card that has
  to travel gets a WAAPI animation on the standalone `translate` (plus `scale` for the squash) from where
  it was drawn to rest, `fill: backwards` through its column's stagger, nothing left on the element after
  (`_fallLaunch`, registry `_cardFalls` by card id). A card still in the air when another fall needs it is
  RE-AIMED: its live trip is cancelled, its drawn position read (`_fallVisTop`, rect over the grid's zoom),
  a new trip started from there. Cards no fall touches are never redrawn or hidden. Removed cards lose
  their card id first (`.card-leaving`; render() neither moves nor keeps them), slide out beside the fall
  and are dropped when their slide ends; a card already hidden (its copy flew) goes at once. **No fall
  takes the `animating` lock**; `falling` is true while any card is in the air, and the board tail
  (`_fallTail`: render, the drains, a queued PLAY / DISCARD, `crAfterFall` / `crDrain`) runs once when
  the last card lands, whichever fall it came from. A fall's own promise resolves when ITS cards land
  (Autopilot, All Hands, Match-3 await it as before). `fallSettleNow` snaps everything and runs the tail;
  `fallCancelAll` (a new run) snaps and runs nothing; a board torn down under the last card runs no tail.
  The selection and a pending swap FOLLOW THEIR CARDS through a fall (re-resolved after the data write);
  a discard pressed mid-fall runs at once (r539's wait is gone; the data is final).
- **Drag to play and auto-play** (`js/input.js`): the drag's wait timer used to DROP the play when the
  board was busy (`animating`; before r652 any fall) and leave the hand lit waiting for nothing; it waits
  now like the auto-play timer. Auto-play never armed while a tally was running (`danceAbortController`);
  it does now, and the hand joins the queue. The two timers are separate: the drag wait runs only after a
  drag, auto-play only after taps, and a tap during the drag wait re-arms the drag wait.
Measured in headless Chromium at 1440x820 and 420x900 (dev mode on, real hands through `playHand`): no
`.temp-anim` at any point; a second fall arriving with 11 cards in the air re-aimed them and every card
ended on its cell with `translate: none`; a card tapped mid-air (translate -90px) was selected; a 6-hand
burst 150ms apart queued 4, ran the tally at x16, refused the sixth, and the score display landed on
the real total with no timeline drift; a hand picked during a tally auto-played (queued) and a drag
with a 500ms wait played; a discard 450ms into a fall ran at once; the deck played dry under queued
hands with no error (the Reshuffle card dealt); a queued goal hand ended the round through the
interlude after the hand in front of it finished.

## r662 - the Schedule's tools are the keys; three key looks to choose from (owner)
- **The Schedule borrows PLAY, DISCARD and SWAP** (js/map-mode.js `mapKeysTake` / `mapKeysSync` /
  `mapKeysReturn`, css/map-mode.css). While the schedule is on screen PLAY is CLOCK IN, SWAP the PEN,
  DISCARD the LEGEND; with the pen out they are DONE, COLOUR (a swatch of the pen's colour) and UNDO.
  The play words stay in each key, hidden in place (`.mapk-keep`, display: contents), and the
  schedule's label (`.mapk`: a glyph over the word, one letter a line) is laid over it, so every key
  keeps its exact play size in both orientations and giving it back is unwrapping (replacing the
  markup let the phone's flex column resize the keys). Capture listeners bound at load stop playHand /
  doDiscard / doSwap while the keys are held and act only while the toolbar is up (`mapKeysLive`, so
  a press during the fall-out is lost). A tool that is on stays down (`.mapk-on`); one that cannot act
  dims its word (`.mapk-off`; the keys never grey, r100) and a press refuses (sound, buzz). render()
  keeps off them (`_takeover` reads `mapScreenOpen`). Space / D / S press them like any key.
- **The toolbar keeps one tool**, 30 design px: `?` (the rules card), or with the pen out and ink on
  the list, WIPE. Its CLOCK IN button and the 16px legend / pen / colour / undo chips are gone; the
  r660 DONE DRAWING key stays.
- **The legend docks on the empty screens** (`mapLegendHome` / `mapLegendPlace`, js/map-draw.js): the
  strip right of the board is the keys' now, so it covers the hand preview and the Tricks tray in
  landscape, the top strip's two halves on a phone, as a grid of symbol + word (`--ml-cols`,
  `--ml-fs`: the column count whose type can be biggest, 9 to 22px). With no free screen it is the
  float card over the board. The board no longer slides for it (`mapLegendSlide` only resets).
  Walkthrough: "The symbols" points at LEGEND (`#btn-discard`), "Pick your first stop" at the tiles
  and CLOCK IN (`#btn-play`). The handbook's Schedule lines say the keys are its tools.
- **Key looks, a preview for the owner** (js/key-looks.js, css/key-looks.css): PLAY, DISCARD and SWAP
  as small pixelated screens in a 5 design px rim of the key's fixed colour that stands proud of the
  glass, still pressing down. Stock shows as pixel squares inside the screen instead of bulbs
  (js/stock-bulbs.js: `keyLookCfg()` size 6 / pad 9, `sbOn()` shows them whatever Stock display says,
  the hand column goes on PLAY in either skin, a borrowed key (REROLL, CONFIRM, BUY) shows none).
  Lit = left, hollow = used, faint = not unlocked. **A tube**: dark glass, scan lines and glare over
  the words, words and squares glow in the key's colour. **B lcd**: a backlit panel in a pale tint
  of the key with a dot grid and dark ink. **C pixel**: stepped corners (clip-path on the two
  pseudo-elements), the slab under the key and a 1px black outline as drop shadows of that shape (a
  clip would cut a box-shadow off), a black screen with a pixel grid. Selectors carry four ids to beat
  the console keycaps. Dev -> HUD & Display -> Aesthetics -> Key look (`lethe.keyLook.v1`, stored only
  when on) or `index.html?keys=a|b|c` for one page load. Off by default until the owner picks.
Measured in headless Chromium at 1440x820 and 420x900 by real clicks: CLOCK IN refused with nothing
picked and clocked in on a picked tile (by click and by Space); LEGEND docked 542 x 358 (2 columns,
22px) on a desktop and 408 x 121 (3 columns, 14.4px) on a phone, no name clipped; PEN, a stroke,
COLOUR (gold to sky), UNDO, WIPE and DONE; the keys came back as PLAY / DEFER / SWAP with their counts
and a hand played; the phone keys kept 113 / 149 / 149 throughout. Every key look keeps its words
inside the glass in both skins and sizes (measured by text rects), presses, and works on Flow's pick,
the shop and the Schedule. No page errors.

## r666 - the Focus knacks no longer get dearer when improved (owner)
Free Hand, Charged Card, Shuffle Up and Double Down keep their price in `BAL[id].focus`, and the generic
improvement rule (`IMPROVE_ADD` has `focus`) added the base to it: 10, 20, 30... Focus a tap. Now
`IMPROVE_STEP` names their steps: Free Hand `seconds` +10 and Double Down `hands` +3 (the same growth as
before) at a flat 10 Focus; Charged Card and Shuffle Up, which have only the price, take `focus: -1`
(10 9 8 7 6, then 3 at the 5th). Checked every other improvable number whose template says spend / cost /
lose: none else rises (Monochrome's own ladder lowers its cost; Capacitor's costs are not improvable).
Measured by a real double-tap on the Focus bar at 1440x820 and 420x900: v4 Charged Card charged 7, v6
Shuffle Up 3, v3 Free Hand 10 for 30s, v2 Double Down 10 for 6 hands. The sheet's notes say so.

## r668 - the console Limit Break's text fits its boxes (owner)
Owner's screenshot: "Discards/Round" ran past both sides of its offer and "Starting" sat on top of
"Time". The skin's `font-size-adjust: .56` (css/skin-machine.css) draws this panel's VT323 about
twice its set size, while line heights were fixed multiples of the SET size (1.05 at 15px), so a
wrapped name's lines overlapped and a long word outgrew the 92px box. css/board-screen.css: offer
text is smaller (label 15 -> 12px, gain 15 -> 13, sentence 13 -> 11, numbers 12 -> 11, icon 22 ->
19) and every wrapping line is `line-height: normal` (the font's own height at its drawn size).
Stage 2 is set tighter (receipt, headings, give-up rows, keys) so its three give-up rows sit above
the keys on a landscape board instead of under them. Every size there is `calc(Npx * var(--lbz,
1))`. **`lbConsoleFit()`** (js/limit-break.js) is the safeguard, run after every render (a
microtask), every placement and every font load: while the panel scrolls, the offers' sentences
clamp shorter (`--lb-clamp` 4, 3, 2) and then all its text steps down (`--lbz`, floor
`LB_FIT_PANEL_MIN` 0.7); then any box whose ink reaches past its own content box or its parent's
steps its own font down (floor `LB_FIT_BOX_MIN` 0.6). Words never break mid-word; one-line boxes
that end in "..." on purpose are left alone. Measured in headless Chromium at 420x900, 375x667,
820x1440, 900x420, 1100x620 and 1440x820, and at 1440x820 with VT323 blocked: every limit name in
every slot, stage 1 and stage 2 through real taps, no text outside its box, no overlapping lines,
no scroll, and the fit pass did not need to step in. Forced: a 33-letter name and a box cut to
75% x 85% shrank the name to fit (8px) and the panel to 0.7.

## r669 - the Schedule's challenge cards pay credits only (owner)
`crCreditsOnly()` (js/challenge-round.js) is true in the Schedule (`mapActive()`). There a
challenge card taken pays its tier's credits (4 / 9 / 15) and nothing else: no rewind, no mini
grid, and a won audit pays no prize grid (`mapAfterLevel` clears the round's state and goes
pick of three, then the schedule). A failed card takes credits only (one burst, no seconds).
Notices read "+9 credits" / "-4 credits" alone. The audit's extra minute on the clock, the
penalty grid on a lost audit and the pick of three are unchanged. Classic's challenge node and
Flow keep the stakes table's seconds and bonuses. Measured in headless Chromium at 1440x820 and
420x900: a won audit went tally, payout, pick of three, schedule (no PRIZE or BONUS board),
credits 18 -> 46 across three cards with the clock untouched; a fail took 4 credits and 0s.

## r670 - the score waits for the tally; a winning hand jumps the queue; the keys' words are dots (owner)
- **The SCORE box waits for its hand's climb** (`dncShowScore` / `dncScoreShown()`, js/score-dance.js;
  read by `updateScoreUI`, the goal bar too). A hand is banked into `score` when it is played, but from
  a dance's start to its landing the dance owns the number (the climb writes it), and a hand still in the
  scoring queue is not shown at all. Before, the hand in front of a queued goal hand wrote the whole
  total (goal hand included) as it landed, and Flow's pick (`survivalShowPick`) wrote it again under the
  goal hand's finale. A cut dance (`cancelDance`, `handleDanceAbort`) lands the whole total.
- **A winning hand played over the queue does not wait its turn** (`dncGoalJump`): its cards stay on the
  board and shake in gold, every hand in front of it plays out at the skip speed (`dncRequestFF` on the
  live dance and again as each queued hand starts) with its card beats skipped (the chips land on their
  totals, then the fuse, throw and climb), and then its finale goes on from the blast, the winners'
  shake standing in for the surrounding cards' jitter (`GOAL_JUMP_MIN_MS`, 1s at least). A normal
  hand's fly-in and a queued hand's strip now also end at once on a skip (their copies already land at
  once). Measured by real taps, two hands in front: they resolved in about 1.3s (2.9s at plain skip
  speed); the box held the pre-goal total until the goal hand's own climb (Classic and Flow, 1440x820
  and 420x900); the round ended through the interlude / the Flow pick; no drift, no page errors.
- **The key look is the tube (r662's A) for good**: B and C are gone, A is on by default
  (`lethe.keyLook.v1` holds only 'off'; a stored a / b / c is A), dev -> Aesthetics -> Key look can still
  turn it off for the old keycaps. Settings -> Display -> Stock display reads Numbers / Squares and is
  honoured again (r662 forced squares whenever a key look was on).
- **The keys' words are lit dots** (`js/key-dots.js`): a canvas per key (`.kd-c`, over the glass and its
  scan lines, under nothing) draws every word on PLAY, DISCARD, SWAP and the shop's LEAVE, and on the
  keys other screens borrow, in a 5x7 dot font (3x5 for small print; upper case), each dot the key's
  colour with a dark outline and a visible gap, glowing by the canvas's own drop shadow. **The key's own
  text stays in the DOM, laid out but transparent**: `kdRead` reads it back a Range per character, so
  every screen that writes a key keeps writing it the old way. The dots keep the lines' places on a dot
  grid (3 device px pitch or more, so the gap shows); a label that cannot keep its places is wrapped at
  its spaces and stacked (`kdFlow`). Icons the Schedule puts on its keys (`.mapk-ico`) are drawn by the
  browser and the dots keep clear of them. **A glyph that changes falls out** of the bottom of the glass
  (clipped there) and `KD_IN_DELAY` (300ms) later the new one falls in from the top, its dots setting off
  in a random order; unchanged glyphs stay lit, so a count changes one digit. Instant on a resize, with
  reduced motion and with Skip transitions. A MutationObserver per key (and a 600ms check) catches every
  change; a copy of the canvas saved in a screen's stored key markup is removed when it comes back.
  Measured at 1440x820: DEFER / PLAY at a 4 px pitch (3 px dots, 1 px gaps), SWAP and the Schedule's
  words at 3 px, REROLL REWARD TYPE / FREE 3 stacked at 3 px; 420x900 at DPR 3: 6 px and 4 px. Five
  changes inside 900ms settled on exactly the last word's dots. Schedule keys by real clicks unchanged.
- Found, not fixed: the headless sim's bot (tools/sim) plays no hands (every run dies at level 1 having
  scored nothing). Same on r653, r659, r660, r661 and r665, so it is older than this pass.

## r671 - challenge cards: two stages, one reward, the reverse as the penalty (`js/challenge-rewards.js`, owner)
CHALLENGE_REWARDS.md sections 3 to 5. Every ladder is cut to two stages (`crTypeDefs` slices;
`_crTouch` no longer drops repeated difficulties; a one-stage ladder, hand types on a board that
makes three, pays when it clears). A card's reward is fixed as it lands (`q.pay`,
`crrRewardFor`): STANDARD (stage 1 difficulty 1) or HARD (`CR_BONUS_D` 2+), from
`deptChallengePay(cls)` on the Schedule, else `CR_FIXED_PAY` (credits / improve). Stage 1 pays the
reward's first tier, a cleared raise its second INSTEAD (`crCollect` -> `crrGrant`). A timed card
that runs out, or a failed raise, charges the FIRST tier in reverse (`crFail` ->
`crrPenaltyPlan`): one r504 burst whose plate flies to the readout it costs (or rises off the
card, `crrRise`; `EFX_TARGETS` gained tricks / knacks / hand), the cost lands with its own
animation and the notice prints after. A reward or penalty that cannot land falls back to
credits. `CRR` holds all 16 (8 standard, 8 hard): each `say` / `face` / `can` / `give` and the
reverse `penSay` / `penCan` / `penTo` / `take`. Picks (improve, limits, tricks with a rarity
floor, knacks, sleights) queue in `crScreens` and open from `crSettle` after the payout
(`crrRunScreens`, via `flowrBuildOffers` with `flowrOfferFloor`); in Flow they become steps of
the next chain (`crFlow.steps` -> `crTakeFlowSteps` in `flowrMaybeStart`, floors in
`flowrQueueFloors`). Paid off the clock (a cleared card nobody took), time, swaps, discards and
Focus wait in `crPending` for a round of a LATER level (`crrPendingApply` from `crOnRoundStart`;
resumes do not spend it). Readers: `payoutInterestMult` x `crrInterestMult`, calcScore's `fMult`
(`crrFocusMuted`), `triggerBoss` (`crrBossGoalApply`, the review line `mapReviewGoalShown`),
`rewardSelectionCap` (`crrGridBonus`, spent in `closeRewardGrid`). **The round clock holds while
the improvement screen runs** (`improveAnimRunning`, round tick). `downgradeEntity(id, { anim })`
plays the improvement scene backwards (`entry.down`, red header, loss sounds). Gone:
`CR_FLOW_STAKES`, the mini grid for a d2+ take, Flow's +1 / -1 reward, third tiers. **r669's
"the Schedule's challenge cards pay credits only" is superseded** (its `crCreditsOnly` is gone):
a Schedule card pays its ONE department reward, named on the card. r669's other half stands: a
won audit pays no prize grid (`mapAfterLevel`).
Measured in headless Chromium at 1440x820 and 420x900 by dev calls: a standard spot card paid +8
(take) and +20 (raise); a hard card improved Cascade with the clock held (164 -> 164) and, failed,
took it back with the reversed screen and "Cascade lost an improvement (v2.0 to v1.0)"; every
reward's two tiers and every penalty applied once with the state diff checked; Flow chained
`[pick3, improve, tricks]` with the Tricks step offering only epic and legendary; Classic opened
an epic-floored Tricks pick after the payout. No page errors.

## r672 - events, the quarter card and the briefing on the board; three keys, never four; every key word fits (owner)
- **What was already on the board, in the amber command-line look:** the Limit Break
  (r644, console mode), the Surveyor / Leveler row chooser (r644), the improvement
  animation (r632), the Schedule (r655) and its keys (r662). **On the board but in their
  own look:** the payout, the reward grids, the pick of three, Flow's reward chain, the
  shop, the deck editor. **Were full-screen or body-level panels:** the 31 events
  (`#event-overlay`), the quarter card, the boss briefing (over `#grid`, red). Now:
- **Events are a screen on the board** (`evConsolePlace`, js/events-core.js): in console
  mode `#event-panel` is laid over the board's box the Limit Break's way (fixed, zoomed
  `EV_CONSOLE_ZOOM` 0.82 x the stage, so it keeps about the width it was written for),
  css/board-screen.css draws it as the amber glass (`#event-overlay.ev-console`: the title
  types after a "> " prompt via `bsType`, the flavour line is the double box, every
  `.event-choice` a wireframe box, no `font-size-adjust`), and its CONFIRM / SKIP row is
  hidden: **the keys are borrowed**. `keysTake(spec)` / `keysSync` / `keysReturn`
  (js/key-fit.js) are the Schedule's wrap-and-overlay mechanism made general (`.kb-keep`,
  `.kb`, `body.kb-keys`; one owner at a time; capture click listeners run the spec's `fn`).
  PLAY reads the confirm button's word, DISCARD the skip button's ("Skip", "Continue",
  "Leave", "Done", "Take nothing"; a priced skip's cost on a `.kb-sub` line), SWAP is
  idle; a MutationObserver on `#event-actions` keeps them mirroring the live buttons, so
  a renderer that disables, hides or relabels a button needs no edit. `evShow()` is the
  one way the overlay is shown (openEvent, guidedOpenNamedEvent, evOverlayIn);
  `evConsoleOff()` runs from closeEvent, evToBoard and evOverlayOut's end, so the pick /
  Call It grid after an event gets the keys back. `#event-overlay` sits INSIDE #stage, so
  the placement divides out the cabinet zoom like `lbConsolePlace`. Outside console mode
  the full-screen panel stays, as the Limit Break's does.
- **The quarter card is a board screen** (`showQuarterScreen`, js/quarter.js, css/quarter.css):
  "> QUARTER 1 CLOSED" types, Q1 large, `[x] Q1 [ ] Q2 [ ] Q3 [ ] Q4`, "> Q2 OPENS" with a
  cursor, a CONTINUE key; a tap continues (the first tap only finishes the typing), or it
  continues on its own after `QUARTER_SCREEN_MS` (3200). `hideQuarterCard` closes it. The
  body-level card is the fallback with no stage.
- **The boss briefing** (`bossBriefConsole`, js/boss.js) takes the same glass in console mode
  (`#boss-preamble.bp-console`, css/boss.css): the name types after "> ", the brief is the
  double box, the sigil stays red, the in-panel PROCEED is hidden and **PLAY reads PROCEED**
  (keys returned in `go`). The mid-boss reopening types too and keeps its ✕ only.
- **Three keys, never four** (owner): the shop's fourth key (r405's `#btn-leave` under a
  half-height REROLL) is gone. The DISCARD key reads **LEAVE** while no row label is
  selected and **REROLL n rows** once one is (`syncShopActionChips`; `.shop-key`,
  `.shop-leave`); `doDiscard`'s shop branch leaves instead of refusing. The readout's small
  Leave stays. The walkthrough's shop steps anchor the three keys.
- **Every key word fits** (owner: "SWAP on desktop doesn't fit sometimes"; measured 17
  design px over at 1440x820 in console mode: the upright-vertical SWAP ran 105px in an
  83px key). Two fixes. The console / bulbs SWAP word is one letter a line (a 1.1ch box the
  word breaks in, css/stock-bulbs.css: 71px). And **`js/key-fit.js`** is the safety net
  under every state: `keyFitAll()` measures every visible text run in each of the three
  keys against the key's border box (`KEY_FIT_TOL` 0.75 design px) and scales the
  font-size (and a px line-height / letter-spacing) of the key and everything inside it
  down in 4% steps until it fits, inline `!important` (beats the skins' `!important`),
  cleared and re-measured on every change (a MutationObserver on the keys, `<html>`,
  `<body>` and `#stage` classes, a ResizeObserver, resize, fonts). It never changes a key's
  box. Audited (tools: the Playwright run in this session's scratchpad) at 1440x820 and
  420x900 across console / pit / lines, bulbs on and off, key looks A / B / C, and every
  borrowed state: board, armed swap, shop, shop with a row, reward grid, penalty grid,
  pick of three, event, priced skip, briefing, Flow's board and split-reroll pick, the
  Schedule and its pen, Poker Squares. See the commit message for what the fitter had to
  shrink.
- **Found in r670's dot words and fixed here:** with the dot look OFF, a copy of a key's
  canvas that a screen's stored markup put back (the pick, the shop and the reward grid save
  and restore the keys' innerHTML) stayed as a static child the size of the key and pushed the
  words out of the box (measured 30-64 px over). `kdSweep` (js/key-dots.js) removes such copies
  whenever the dots are off (`kdApply`, `kdScan`); `KD_SKIP` and the blocks list also name the
  borrowed keys' icons (`.kb-ico`), as the Schedule's.
- Not moved, on purpose: the finale (`#end-overlay`, the run's report), the goal banner and
  the 3-2-1 (moments, not screens), the Trick-slots-full picker (`#trick-lose-picker`),
  Records / Settings / the handbook (menus, not transitions).

## r673 - a department a quarter on the Schedule (`js/departments.js`, owner)
CHALLENGE_REWARDS.md section 2 (DEPARTMENTS.md's lane plan is superseded). `DEPARTMENTS` (8):
id, tile focus, focus tags, favourite quarter, challenge pay `{ std, hard }`, event pool.
`deptForQuarter(q)` draws once per quarter into `mapDepts` (SAVE_VARS; reset by `mapResetRun`):
favourite x`DEPT_CFG.favMult`, never the same one twice a run. `mapDept()` is the live one (the
Schedule only). Leans (`DEPT_CFG`, dev -> Probabilities, "Department leans" / "shares"): the free
cells' weights (`deptFillWeights`; a hard round or audit splits the lift with the audit share,
`deptAuditShare`; R&D raises the mystery cap, `deptMysteryMax`); `eventPct` of a map's events from
its pool (`deptEventPick`, no repeats); `leanPct` of entity offers narrowed to its focus tags
AFTER the tier roll (`deptLean`, inside `pickEntityByRarity`, so rarity odds hold; entries with no
tags, like owned-improvable lists, never match and keep the whole list). `deptChallengePay` feeds
`crrRewardFor`. **Leaving a slot early pays the department's Standard reward, first tier**
(`crrGrant(deptSkipPay(), 0, { live: false })` in `mapConfirm`; `mapSkipShort` / `mapSkipSay` on the
bar; `MAP_SKIP_BASE` / `STEP` are gone). Shown: the LOCATION screen reads the department while the
schedule is up (`enterGridScreenHud`), the quarter card's `#qc-dept`, and the ? card's first row
(`deptHelpRow`). Handbook: Departments; the skip tip and entry say what leaving early pays.
Measured in headless Chromium at 1440x820: 400 maps per department against none: its own kind
level 2611 / 2541, event 1087 / 1010, shop 518 / 494, raise 311 / 283, audit 317 / 246, hard round
297 / 252, mystery 606 / 410, incentive 620 / 568 (the minimums and set 1 are fixed, so the lift
shows in the free cells only); events from the pool 58-64%; Trick offers carrying the focus 46% /
46% / 41% against 21% / 24% / 17% plain (Marketing, Legal, R&D). A real round, then leaving slot 1
early under Legal: "+15s at the next round's start", and round 2 started at 3:15. Leave-early under
Sales / R&D / Marketing / Operations paid +8 credits / +2 rerolls / Focus twice / +2 and +2 next
round. No page errors.

## r675 - the rule Sleights (`js/rule-sleights.js`, owner; working names)
CHALLENGE_REWARDS.md section 1. Three passive Sleights, 4 charges, names for the owner to
replace: **Double Shift** (`rule_ranks`, epic: 2 random ranks named when it lands replay once),
**Even Keel** (`rule_evens`, common: even-ranked cards score +2 Focus), **Face Time**
(`rule_faces`, rare: J / Q / K rewind the clock 2s when scored). The rule holds while the card is
on the grid (owner). `ruleSleightsScan` (top of `render()`, after the takeover returns, and the
round tick) notices a landing: `_ruleLanded`, `_inert` (the r341 word: no swap or discard, still
selectable), one charge spent, the ranks rolled (`_ruleRanks`, BAL `rule_ranks.ranks`), and a
printed line naming the rule. The marks are board-card fields, so `recycleCard` drops them and
every landing is fresh; at 0 charges the card leaves the deck when it goes. Readers:
`ruleRankReplays` is replay source `rule` in calcScore (QRL-limited like any source);
`ruleEvenFocus` / `ruleFaceSeconds` pay in playHand beside the card Focus / time buffs, once per
scoring. Improvements: one more rank a tier (`IMPROVE_STEP.rule_ranks`), +2 Focus, +2s. Icons
(r675 sheet, 149 cells; the first 144 unchanged pixel for pixel): card-random, scales,
queen-crown, plus the changing Trick's chameleon and the changing Sleight's transform. The named
ranks print in the card's bottom-left corner (`.sleight-rule`) and in its tooltip.
Measured in headless Chromium at 1440x820 and 420x900 (Classic, real taps): each landed inert with
3 of 4 charges left and its printed line; swap and discard refused, select allowed; three named 7s
replayed (retrig 2 each, preview and play); `ruleEvenFocus` gave 6 for three 4s; three Kings
rewound 162 -> 168; played in a hand, Face Time went to the played pile with 3 charges and no
`_inert`. No page errors.

## r676 - Temp and Floater: a Trick and a Sleight that change every round (`js/changing.js`, owner; working names)
CHALLENGE_REWARDS.md section 7. **Temp** (Trick `changeling`, epic) and **Floater** (Sleight
`floater`, epic, 6 charges) each become a random one of their kind at every round's start
(`chgRoundStart`, from `startRoundTimer` once a level, `chgLevel` in SAVE_VARS), drawn FLAT
(no rarity, no Luck), never the same one twice in a row; taken mid-round, Temp changes at once,
and a Floater that lands unchanged changes as it lands (`chgScan`, top of `render()`). A notice
names each form. **Temp stands in for its form** like a fused Trick (r651): `acts: [form]` makes
`hasTrick(form)` true, `TB(form)` falls through to the form's BAL row (Temp has NO BAL row of
its own, keep it that way), payouts bill to Temp's chip, a line form marks a random free line
for the round (`pickDefaultLine`, not the axis cursor) that `lineIdIs` serves.
**`ownedTrickObj(id)` falls back to Temp while its form is `id`** (`changelingFor`), so rolled
state (Feelin Lucky's ranks, Inspirato's, Critical's family, a line) lives on Temp and is cleared
at each change (`CHG_FORM_FIELDS`). The tray holds a COPY of the pool row (`changelingPickup`,
from `selectTrick`), so the pool row never carries a form. Not drawn: what the tray holds or a
fused Trick stands in for, Mirror, and the owner's out list (`CHG_TRICK_OUT`: grows from the pick
or round by round). It never completes an Inseparable pair (`inseparableCompletes` counts real
tray ids). **Tiers:** the form's tier is Temp's (`entityTier[form]`), set at each change, raised by
`IMPROVE_HOOKS.changeling` (which also runs the form's own hook) and lowered by `chgSyncTiers`
from `downgradeEntity`; the last form's tier is dropped, and `chgTrickGone` (from
`renderTrickTray`) drops it when Temp leaves the tray. **Floater** is a deck card whose
`sleightId` IS its form, marked `_floater` (in `DURABLE_CARD_FIELDS` and discardToPlayed's
Sleight rebuild). Its own charges serve every form; **`sleightCapOf(card)`** is the one cap read
(the Floater's cap whatever it is; every `sleightMaxCharges(sleightDef(c))` became it). A form
with infinite charges that sat on the board (`_floatSeen`) spends one at the next change; at 0
it leaves the deck (Green Station keeps it dormant). `ownedImprovable('sleight')` lists a Floater
as `floater`, so an improvement passes to whatever it becomes. Not drawn: Sleights you own, Slow
Burn, Whetstone, fixtures, event-only. Marks: a lizard badge on Temp's chip (`.chg-badge`), a
swirl in the Floater's top-right corner (`.sleight-float`).
Measured in headless Chromium at 1440x820 and 420x900: Temp as Cascade scored a Run of 3 at 534,
the real Cascade 534 (no Trick 174); Temp v2 raised Cascade to +40 pips a card (894); a line form
marked row 4 and paid as Power Line; Temp as Lie Down did not complete Stand-Up; through a real
round end the next round turned Temp into Rogue Wave and the Floater from Fresh Start (infinite,
seen on the board: 6 -> 5 charges) into Piggy Bank, both printed; three hands by tap with dev
mode on: no timeline drift, no page errors; selling Temp removed its line and its form.

## r677 - the Touch-Up knack; the Prime and Card buffs rewards; the rule Sleights named (owner)
- **Names:** `rule_ranks` is **Double Time**, `rule_evens` stays **Even Keel**, `rule_faces` is
  **In Your Face** (r675's Double Shift / Face Time). Owner keeps r671 over r669: a Schedule
  challenge card pays its department's reward.
- **Touch-Up** (rare knack `touch_up`, working name; `js/touch-up.js`): when a level is cleared
  (`touchUpOnClear`, from `captureGoalHand` and the challenge round's two goal exits), if no more
  than `BAL.touch_up.max` buffed cards are on the grid, `cards` cards on it take one random buff,
  unbuffed cards first. The goal hand's cards are leaving, so they are neither counted nor
  buffed. A buffed card is one with a `cardBuffLines` line or a second rank / suit
  (`tuCardBuffed`). Kinds (`BAL.touch_up.kinds` 1 / 2 / 3): +pips / +mult, then x pips / x mult,
  then a second rank (a neighbouring rank) / second suit, every kind on the list equally likely
  (owner: no regard for rarity); values are the deck editor's rows (`FLOWR_DECK_OPS`,
  `flowrValRoll`). Wilds, temp cards, Sleights and stones never take one. Ladder (`IMPROVE_PLAN`):
  v2 x buffs, v3 6 cards, v4 up to 3 buffed allowed ("If no more than 3 buffed cards..." and
  "Unbuffed cards first."), v5 second rank and suit, v6 8 cards and up to 6 allowed. The buffs
  stamp in on the board (`enhanceCardKey`'s Stamp), the knack tray flares, a notice lists each
  card. Icon 🖌️ = delapouite/paint-roller (sheet 150 cells; the first 149 unchanged pixel for pixel).
- **Prime** and **Card buffs** (`CRR.prime`, `CRR.cardbuff`, CHALLENGE_REWARDS.md section 4): the
  two spare Standard rewards, built, paid by no department yet. Prime: a random Trick primed twice
  / every Trick primed once (`primeTrick`, src `challenge`); reverse: a random primed Trick loses 2
  primes. Card buffs: 3 random deck cards take a deck-editor buff (`rollEditorBuff`) / 3 cards you
  choose (`crrCardPick`: a board screen with the event deck picker, up to 3, CONFIRM / SKIP; after
  the round, or Flow's `cardpick` chain step, a FLOWR_KINDS row kept out of FLOWR_KIND_IDS);
  reverse: 3 random buffed deck cards lose one buff (`_crrStripOne`).
Measured in headless Chromium at 1440x820 and 420x900: Touch-Up's six descriptions read as the
owner wrote them; at v1 an unbuffed board took 3 buffs, a second clear took none, at v4 a board
with 3 buffed cards took 6 more, all unbuffed; 1,200 v5 buffs split 223 / 213 / 182 / 179 / 199 /
204 (mult, pips, x pips, x mult, second rank, second suit); a real goal hand by tap buffed 3 cards
with the notice and no drift. Prime: one Trick 0 -> 2, then all +1, the reverse took 2. Card buffs:
0 -> 3 buffed deck cards, the reverse took all 3 back; the picker chose 3 by click and buffed them;
in Flow the chain ran Tricks then the card pick, and the next level started. No page errors.


## r679 - challenge card answer looks, to choose from (`index.html?crfx`, `js/cr-fx-lab.js`, owner)
Verified first, by real clicks (Classic spot 1440x820, Flow 420x900): a TAP on a cleared card pays
stage 1 (credits 0 -> 8, 0.36s after the tap: the double-tap window), a DOUBLE-TAP raises (tier 1,
nothing paid, counts carry) and stage 2 cleared then pays +20 instead. Four looks for answering a
cleared card, each its own switch in `CR_FX` (js/challenge-round.js; `crFxOn` / `crFxSet`,
`body.crfx-<key>` gates the CSS at the end of css/challenge-round.css). **All off by default: the
game is unchanged until the owner picks.** **press** (`crFxPress`): any tap on an open card dips it
and clicks (`sfxKeyClick`) at once. **prompt** (`crMoreHTML`): the cleared card reads TAP / TAP TAP
with each stage's figure, the stage 2 ask, and a bar draining over `CR_CLEAR_HOLD` (a CSS animation
started `-(6 - q.hold)`s in, since render() rebuilds the face). **take**: a PAID stamp, the plate
flies from the paid figure on the pay line, which pops; the passed-up figure is struck; the card
leaves 900ms after (700 before). **raise** (`crFxRaise(cd, was)`): a STAGE 2 band, the old ask rolls
out as the new rolls in, the new boxes drop in, the raised figure pops, red sparks, and `.cr-raised`
(card-fall.js and crRepaint, `crRaisedLive`) burns the border red while stage 1 is at risk.
Stamps are children of #grid (`crStamp`), not of the card: render() rebuilds a card's face every
pass. Pay line states come from `crrFaceHTML` (`got` / `passed` / `risk`); under take or raise the
line keeps its height (a crowded desktop card squeezed it to 6px and cut its text).
**Preview** (`?crfx`): a Classic run with the real card on the real board, a panel beside it
(over the info column; under the board on a phone) with the four switches (start all on), ALL ON /
TODAY'S LOOK, demos TAKE / RAISE / WAIT 6S that tap through `onCardTap` with a ring where the finger
would be, and NEW CARD / CLEAR STAGE. The clock and the card's timer are topped up. Nothing stored.
**Fixed in passing (live):** a spot card (Classic / Schedule) never took `.cr-flow` / `.cr-low`, so
its timer bar sat over its pay line and it never turned red in its last 10s; both now follow
`crTimed`. Measured: all three demos paid right (+20, +8, +8 on the auto-take), switches flip
`CR_FX` and the body classes, a tap with press on starts the card's animation at once, none with it
off; plain play (no `?crfx`) unchanged. No page errors at 1440x820 or 420x900.
## r680 - the finale and the goal banner on the board; the finale's records, named builds, the share image; ENDLESS (owner)
- **The finale is a board screen** (`showFinale`, js/finale.js; css/finale.css on `.bs-screen.fn-screen`):
  "> VICTORY · CLASSIC" types; a double box says how far (Q4 CLOSED · 20 ROUNDS · 1:02:14, or
  REACHED Q3 · ROUND 14 · 900 of 9,000) with **★ NEW BEST tags** against the run history
  (`finaleFacts`: BEST SCORE, BEST HAND, DEEPEST RUN, MOST HANDS, FIRST WIN; the run's own
  entry excluded); boxes for SCORE (the run's total), BEST HAND (name and score), MOST PLAYED
  (`crHandPlays`), MOST USED (`trickFireTotals`), HANDS, CREDITS, CARDS (and discarded), TIME,
  each value shrunk to its box (`finaleFitStats`); THE BUILD as tiles with names; DETAILS
  (the quarter table) folded. **Keys:** PLAY = PLAY AGAIN (BACK TO BUILDS on a test drive),
  DISCARD = HOME, SWAP = ENDLESS on a won run that can go on; on the screen PEEK, SHARE, SAVE
  BUILD, DETAILS. Sub-views replace the body and keys (`finaleSubView` / `finaleMainView`).
  **SAVE BUILD** types a name field on the screen (`finaleSaveView`; Enter saves) and writes
  through `saveBuildRecord`; the key then reads SAVED "NAME". The pre-r634 `#end-overlay` is the
  fallback with no stage. Every other sound and reset of onGameWin / onGameEnd is unchanged.
- **The share image** (`js/finale-share.js`): `finaleShareImage(F, { all })` draws a 1200 x 675
  PNG on a canvas: the glass, "> VICTORY" and the how-far line, the records, four boxes (score,
  best hand, most used, hands with credits), and THE BUILD as tiles with names: the floppy art
  (`--fa-<rarity>`, a fused Trick tinted red) with the pixel icon on its label (the sheet,
  `PX_ICONS`; light icons outlined), the Knack diamond and the Sleight card as paths. Default:
  one row of 8, Tricks first, then Knacks, then Sleights; **EXPAND** draws every entity in as many
  rows as it takes (the canvas grows). The SHARE sub-view shows the image and offers SHARE (the
  Web Share sheet, where `navigator.canShare` takes files: phones), COPY (the clipboard as PNG)
  and SAVE PNG (a download). Nothing is fetched: fonts are the local VT323, art is the game's.
- **The goal banner on the grid** (`goalBannerGrid`, js/goal-clear.js, `#gb-grid` in css/goal-clear.css):
  in console mode a strip across the board's middle types "> GOAL CLEARED  1,500" (a boss win's
  kicker over it) and leaves like the board screens; the body-level banner stays for the pit.
- **ENDLESS** (`js/endless.js`): a won run goes on. `rolloverQuarter` keeps the continuation it
  would have run after the quarter card (`_endlessNext`) before calling onGameWin; the finale's
  SWAP key runs `endlessContinue`: `endlessRun` / `endlessFromLevel` (SAVE_VARS), the next boss
  drawn, the quarter screen ("ENDLESS · QUARTER CLOSED", boxes past Q4) and then the mode's own
  loop: Classic's rounds, the Schedule's next schedule and department (the pool reuses when all
  four are spent), Q5, Q6... **Goals climb faster from the level the run continued at:**
  `endlessGoalMult(lv, scale)` = `(fast / scale) ^ (lv - from)` with `fast = 1 + (scale - 1) x
  goalTune('endlessAccel')` (1.65, Flow's rule since r155), applied in `classicGoalForLevel` and
  `mapGoalForLevel` before rounding; Flow keeps `survivalGoalForLevel`. Measured: from level 1,
  the next goal 2,000 -> 2,500, three on 3,500 -> 5,500. **Flow:** the fourth boss goes to the
  finale (`survivalPostBossReward` -> onGameWin) and ENDLESS runs `survivalContinueEndless`
  (the prize grid, then the next deal); the r155 RUN COMPLETE overlay (Retire / Continue) and its
  CSS are gone. The next boss exists in Endless (`peekNextActBoss`, Advance Notice). A run in
  Endless cannot be won again: it ends on a loss or clock out, the finale reads ENDLESS OVER ·
  REACHED Q6, and the run history's entry is brought up to date (`again` in
  `recordRunToHistory`: outcome stays win, `endless: true`, `endlessOutcome`, `act`). **QRL is off
  in Endless** (r682: `qrlLimit()` reads Infinity once `endlessRun` / `survivalEndless` is set). `endlessReset` runs from startGame.
- Measured in headless Chromium at 1440x820 and 420x900: the finale lands on the board's box; a
  real press of SWAP continued Classic into Q5 (`endlessRun` true, the ENDLESS quarter screen with
  five boxes, the continuation ran) and the Schedule into Q5's schedule (HR, CLOCK IN back on
  PLAY); the finale's keys fit; SAVE BUILD stored the typed name; SHARE drew 1200x675 and EXPAND
  1200x763 with all 11 entities; an Endless loss read ENDLESS OVER · REACHED Q5 and updated the
  history entry; the on-grid banner printed inside #grid; Flow's fourth boss opened the finale and
  ENDLESS opened the prize grid. No page errors.

## r681 - the challenge card's face; the tap press kept; stock squares are pixels (owner)
- **Press is kept** (`CR_FX.press` true; r679's switches). A take waits `CR_TAP_WAIT_MS` (500) for a
  second tap, 0.15s longer than the 0.35s it was. Measured by click: one tap paid 0.57s after it, two
  taps 0.4s apart raised (that gap used to be a take).
- **The face** (`crCardFaceHTML`): no picture of the ask's kind (the ♠ / ♣ / ★ row is gone,
  `CR_GLYPH` with it; ✋ rides after the ask). The pips are now **STAGE 1 / STAGE 2** (`.cr-stage`,
  in the current stage's difficulty colour; ONE STAGE for a one-stage ladder; ✓ / ✗ in front once
  done; a challenge round's 2/3 is its own small line above). Hands read as the preview prints them
  with numbers (`crHandShort`: SET OF 3, RUN OF 4, 2 PAIR). **The clock is the background**: a timed
  card has no bar and no seconds; `.cr-bg` (z -1 in the card's own layer, rebuilt with the face) mixes
  dark amber (`--crt1` / `--crt2`; slate on fall cards) toward near black by `--crt` = time left / its
  clock. The last 10s still pulse red (`cr-low`). r679's `cr-flow` timer room is gone; the face is
  `space-evenly`, fonts up a size. Measured at 1440x820 (63 x 82 card): stage 7+10, ask 22+22, boxes
  49+8, pay 62+10; nothing overlaps at 420x900 either.
- **The cleared prompt** (look 2, still a preview): nearly solid (`#120b04`), no ask line, TAP / 2-TAP.
- **Stock squares are 3 x 3 pixels** (css/key-looks.css, the tube look): `--px` is one square pixel
  (a conic gradient, 66% of a third of the square), tiled; left = nine lit with a drop-shadow glow,
  used = the eight round the edge, not unlocked = nine faint. Same style as the keys' dot words.
- The preview (`?crfx`): look 1 says it is in the game; TODAY'S LOOK is what ships (`CRL_GAME`).

## r683 - tools/sim plays again (`tools/sim/sim-core.js`, `runner.js`)
What was broken, all in the sim (no game code changed):
- **Schedule** crashed on its first hand in every run: `startGame` opens the schedule screen, which
  sets the board to the schedule's shape (5 x 4 since r655) over the 4 x 4 play board. The runner now
  closes it (`mapCloseScreen`), uses the game's own review quota unless `bossMult` is given, and walks
  8 bookings a quarter by default. r655's "94-96%" could not have come from the committed runner.
- **Survival** threw on its first line (`MODES.survival` went in r417). Replaced by **Flow**
  (`SIM_runFlow`; `survival` on the command line means `flow`): one session clock across level-ups,
  the boss at 0:00 (`flowBossGoalLevel`, `FLOW_BOSS_WINDOW`), `SURVIVAL_BOSS_COUNT` bosses to win, the
  game's reward chain per level-up (`flowrRollCount`, `flowrRollKind`; deck edits not modelled).
- **Classic ran but measured a different game.** The bot never took the Reshuffle card (r518), so a
  round that drew the deck out stalled with time on the clock: that was nearly every death. It does
  now (stuck, or board under half full). The sim's level-up threw away `computeRoundResources`' result
  (stock never refilled, Starting Time and Time Bank never counted), never applied the Grid Rows /
  Columns limits (every run was 4 x 4), and never reset Focus (every round after the first opened at
  the last one's Focus). It does all three now. The subset search used `1 << i`, wrong past 31 cells.
- The first run of every batch was the walkthrough's pinned seed (`tutorialRunSeed`); the sim turns the
  walkthrough off.
- `runner.js` takes a 5th argument, jobs (default one per core), and prints Reshuffles taken and stalls.
Measured on r679's game (native curves, handTime 6, 40 runs each, so about +-15 points): Classic
32.5% bot wins (deaths levels 16-24, at 63% of goal, 0 stalls), Schedule 77.5% (56% of deaths at the
review), Flow 100% (each boss asks level 6 / 11 / 16 / 21's goal,
r525, while the bot reaches level ~16 in the first five minutes: boss 1 at 2,750 against level goals
of ~25,000). The bot faces no boss modifiers or reward-grid debuffs; take its win rates as a floor.

## r685 - Trophy Case, Very Rewarding, Stacked; Finishing Touch; the spare rewards paid (owner)
- **Names:** r677's Touch-Up is **Finishing Touch** (id `touch_up`).
- **Spares paid** (CHALLENGE_REWARDS.md sections 4-5): R&D's easy cards pay **Prime** (was Rerolls),
  IT's pay **Card buffs** (was Reward grid size); with no department (Flow, Classic) an easy card
  pays Credits, Prime or Card buffs at random (`CR_FIXED_PAY.std` is a list, `crrRewardFor` draws one,
  fixed on `q.pay` when the card lands). Rerolls and Reward grid size are spares now.
- **Every completed card pays through `crrPayCard(q, t, ctx)`** (js/challenge-knacks.js): `crCollect`,
  `crSpotSettle` and `crSettleRound`. The Schedule's leave-early pay still calls `crrGrant` directly,
  so the knacks below never touch it. Penalties are untouched.
- **Trophy Case** (rare knack `trophy_case`, working name): the payout is a random Sleight
  (`trophyCaseGrant`: `pickEntityByRarity` over Sleights you do not own, common / rare, `epic` and
  `legend` open those rarities). `starts` is the version it arrives at: its id's tier is raised to
  `starts - 1` (and its improvement hook run) before `grantSleight`, so the charges match. Taken in
  a live round, the card is pulled back out of the draw pile and parked on `q.becomes`; `crDrain`
  puts it in the cell the challenge card leaves and turns it in (`rotate: y`); a card leaving at a
  round's end hands it to the draw pile (`crReleaseBecomes`). Paid off the clock, it goes straight
  into the deck. Ladder: v2 epic, v3 arrives at v2, v4 at v3, v5 legendary, v6 at v5. Banned where
  no challenge cards are dealt (`crModeHasCards`, like the Challenge Dial).
- **Very Rewarding** (rare knack `very_rewarding`): the card's reward is granted `times` times (2,
  then 3); the text reads "+8 credits ×3" when every grant says the same, else each is listed; a "×N"
  plate rises off the card. From v3 one bonus reward (`veryRewardingBonus`): a random reward from
  `CRR_STD` (easy) or `CRR_HARD` (`hard`) that can land, at stage `stage + 1`: v3 easy 1, v4 easy 2,
  v5 hard 1, v6 hard 2. Same ban as Trophy Case.
- **Stacked** (rare knack `stacked`, js/stacked.js): `stackedTick(elapsed)` from the round tick (the
  marks Understudy counts by; `stackedBlock` per level). Every `seconds` of round time each Sleight
  on the grid rolls `chance` to `primeTrick(trickTray[column], 1, { src: 'stacked' })`; the Sleight
  flashes violet (`.stk-fire`), a "+1 PRIME" plate flies to the tray, one notice per mark names the
  Tricks ("Cascade ×2, Power Line primed"). Ladder 25% / 30s, 35 / 30, 35 / 20, 45 / 20, 45 / 10,
  55 / 5 (owner: alternate +10% and -10s, v6 both; the time stops at 5s).
- Icons: lorc/trophy (🏆), delapouite/stack (📚), delapouite/present (🎁); sheet 153 cells, the first
  150 unchanged pixel for pixel.
Measured in headless Chromium at 1440x820 and 420x900: every ladder's six descriptions read as
written above; 600 easy cards in Classic drew credits 199 / prime 186 / card buffs 215, hard ones an
improvement; a real spot card (landed, cleared, taken) paid +16 credits under Very Rewarding v1 and
"+8 credits ×3 · bonus: the next boss asks 10% less" at v6; under Trophy Case v3 the card became
Amplifier v2.0 (5 charges) in its own cell; Stacked at v6 (chance forced to 1 for the test) primed
the column 1 and column 2 Tricks at every 5s mark over 12s of live clock, two Sleights in one column
priming twice. No page errors.

## r686 - one window on a phone (owner)
`gridFillOn()` (js/grid-metrics.js) no longer asks for landscape (Poker Squares still opts out), so
r586's fixed box and r641 / r643's card shape inside it now hold in portrait too: the board fills
`#grid-slot` at every row and column count, each card keeps the playing-card shape centred in its
cell with one even gap, and the slack goes to the gaps. Supersedes r586's and r641's "portrait is
unchanged" and r660's same-box pick on a phone (the fill path runs before `gridSameBoxOn`). The Flow
panel's title band is still reserved only in landscape (`gp-fillhead`'s offset is landscape CSS).
The portrait slot CSS is untouched. Measured in headless Chromium at 420x900: before, the slot was
295 x 418 and the schedule, Limit Break, events and row chooser filled it, while the board was
285 x 364 at 4x4, 254 x 404 at 5x4, 285 x 293 at 4x5 and 303 x 393 at 7x7 (wider than the slot);
now every one of them, the pick of three, the payout, the reward grid, the shop and Flow's chain is
295 x 418 at the same place. Cards: 4x4 63x83 -> 66x87, 4x5 50x65 -> 52x68, 6x6 44x57 -> 42x55,
7x7 40x52 -> 36x47 (it no longer spills). 375x667: everything 263 x 372. Desktop unchanged
(1440x820 measured identical). Hands, a swap and a discard by tap, a cleared round through payout and
reward grid, Flow's chain and shop, the Schedule from schedule to round to pick: no page errors.

## r687 - Flow bosses are harder (owner)
`FLOW_BOSS_GOAL_LEVELS` (js/flow-mode.js) is a table: boss N asks `goalForLevel` of level 10 / 16 / 20 /
24 (was 1 + 5N: 6 / 11 / 16 / 21), so 6,700 / 25,600 / 62,450 / 152,450 at default tuning (was 2,750 /
8,400 / 25,600 / 78,050). An Endless boss past the table adds the last step again (28, 32...). Measured:
a real Flow run started from a new-run note, skipped to the boss by `bossJumpStart`, read GOAL 6,700 at
1440x820 and 420x900, no page errors; `tools/sim` Flow (native, handTime 6, 40 runs) 100% -> 92.5% bot
wins, all three losses at a boss (levels 24 and 27). The bot faces no boss modifiers.

## r688 - credits read L¢; every challenge card look is in; the clock-on-the-border preview (owner)
- **The credits mark is L¢** (Lethe Corp credits): `CREDIT_SYM` / `creditsTxt(n)` in js/labels.js,
  in front of the number (L¢12). It replaces ◆ (payout rows, totals, the Schedule's shop line,
  Guided prices, Flow's shop tile, the challenge card) and the 💰 that marked a price or a wallet
  (HUD, shop chips and readout, sell buttons, tooltips, notices, the payout plate with no number).
  💰 as an ENTITY's icon (Windfall, Cash Out, Inheritance) stays. The key dot font has a ¢.
- **All four r677 looks are on** (`CR_FX` press / prompt / take / raise). The pay line is set
  tight (`crrFaceHTML`: "L¢+8›+20", `.crp-to`), and a word unit (REROLL, SLEIGHT, BOSS) takes its
  own line over the figures (`.crp-word`); measured, before this 12 of 20 rewards ran off a
  desktop card. The prompt shows the credits figure with its mark (`crrFig`: "+L¢8").
- **`CR_FX.border`, a preview, off in the game:** a timed card's 60s clock is a ring over its
  border (`.cr-clock`, a conic gradient masked to the border) that a hand sweeps away clockwise
  from the top, red in the last 10s and while a raise is at risk; the background stays lit.
  (`.cr-ring` was already the teal burst particle.) The preview (`?crfx`) starts with it on, has
  a CLOCK ×10 demo (the card's 60s in 6s, run out), and refills the card's clock at 6s, not 30s:
  at 30s the r681 background drain never got past half, which is why it looked like it did nothing.
Measured in headless Chromium at 1440x820, 420x900 and 375x667: every reward's pay line and
prompt inside the card on both stages, no face element past the card's edge or overlapping the
next; the ring at 60 / 40 / 20 / 8s; the CLOCK demo ran out to a lost card; payout rows, totals and
shop chips print L¢; no page errors.
## r689 - Deluxe Subscription and Yoked (owner)
- **Deluxe Subscription** (common knack, `js/deluxe.js`): an offered Trick or Sleight has
  `BAL.deluxe_subscription.chance` (15%, +15% a tier to 75%) to come one improvement up; the 5th
  improvement sets `chance2` (50%), rolled again for each further improvement. Rolled on every draw
  (`pickEntityByRarity` -> `deluxeNote`, which wraps the old body, now `_pickEntityByRarity`), kept
  in `deluxeOffers` (id -> tier, SAVE_VARS, reset per run). Tiles draw it (`entityShownTier`, read by
  `entityTileInner` / `entityTierClass`; an owned Trick shows its own); taking it improves the entity
  to that tier through `improveEntity` (`deluxeTake`, from `selectTrick` and `grantSleight`), so the
  improvement animation plays. Measured over 4,000 draws: 14.8% / 27.8% at tiers 0 / 1; at tier 5
  75.7% improved, each further step about half the last.
- **Yoked** (epic knack, `js/yoked.js`): every buff a card GAINS is doubled while owned (flat x2, an x
  buff's bonus x2: x1.5 -> x2). `enhanceCardKey` runs its payload through `yokeBuffs`; the sites that
  write a store directly wrap their number in `yokeGain(kind, v)` (Rare Bloom, First Fruits, Heartwood,
  the line perm mult, Fours, D6, Naturalist, Lightning Rod, Catalyst, Bomb, Hourglass, Hallmark, Pivot,
  the level-up +5, the reward grid's +10s, the Vulture / Wait Four It pause). Penalties, a scaling
  buff's growth and Absorb's copy are not gains. **A new buff site wraps its number in `yokeGain`.**
  Improving it runs `yokedImprove(tier)` (IMPROVE_HOOKS) over every card store: +25% rounded down
  (at least 1), x buffs +25% of their bonus (2 decimals), replays +1 at the 2nd and 4th improvement
  only (owner: not printed anywhere); the 5th doubles everything. Measured: +10 pips +3 mult x1.5 +1
  replay gained as 20 / 6 / x2 / 2, then 25 7 x2.25 2 -> 31 8 x2.56 3 -> 38 10 x2.95 3 -> 47 12 x3.44 4
  -> 94 24 x5.88 8. Offer labels and notices still print the base value (the card holds the doubled one).
- Icons: 🎁 `delapouite/present` gold, 🐂 `lorc/bull` brown (sheet 146 icons).

## r690 - the Schedule pays less, better: priority accounts pay the reward grid; mysteries roll (owner)
The r684 brief (BRIEF_REWARD_TILE.md), as the owner changed it. js/map-mode.js unless named.
- **What a cleared round pays is its tile's** (`mapAfterLevel`, read from `mapPosTileId`, so a
  resumed round pays the same): a round the pick of three; a **priority account the reward grid**
  (`rewardGridContext 'interlude'`, closes back to the map) and no pick of three; an **audit its
  challenge cards and nothing else** (no pick of three). The priority account's knack pick of two
  at +20 Luck (`mapKnackPickTwo`, `MAP_CHALLENGE_LUCK`) and `mapLastWasChallenge` are gone. The
  first-five-grids ramp (`rewardGridsSeen`) is unchanged (owner: it may have been an overstep).
  A priority line prints `GOAL n` and `PATH OF n` on two lines (`mapTileStake().path`).
- **The REWARD tile is IT's alone**: `MAP_MINIMUMS` lost it; `mapMinimums()` adds one back in the
  quarter whose department tile is `reward`; the fill's reward row is zeroed elsewhere
  (`mapFillWeights`), the funnel offers it only there, and a map holds `MAP_REWARD_MAX` (2) at most,
  mysteries included (the validator checks). Saved maps keep what they drew.
- **Priority a little more common**: `MAP_AUDIT_SHARE` 0.5 -> 0.4 (fill weights unchanged). 3,000
  maps a department: priority accounts and one-on-ones 1.06-1.36 a map (were 0.60-0.77), audits
  0.63-0.86 (were 0.53-0.79), reward tiles 0.15-0.27 outside IT and 1.38 in it (were 1.40-1.63).
- **Mysteries roll their kind** (`MAP_MYSTERY_W`, dev -> Probabilities, "What a mystery tile is"):
  round 10, audit 20, priority 20, event 20, mini 15, reward 15, at build, hidden until you commit.
  The last slot never rolls a round; a tile a minimum or a slot's only round stands on is never
  made a mystery. A challenge mystery carries `_mx` to the naming pass (`mapRollChallenge(want)`:
  'mini' = only `CHALLENGE_DEFS` rows with `mini`, 'task' = the rest).
- **The mini boss is the r239 harness** (`miniBossMaybeStart`, half-strength boss modifiers, a
  1.2-1.25x goal, credits on a clear), which priority tiles could already roll. A priority tile whose
  ask is a `mini` row now wears its own face (`mapTileIsMini`, `mapTileMetaKey`): **1-ON-1**
  (One-on-One, ⚔, sage `mk-mini`). It pays what a priority account pays: its credits and the
  reward grid (owner asked what it should pay; this is the default until they say).
- **Trophy Case + Very Rewarding combine** (js/challenge-knacks.js `crrPayCard`): the card turns
  into `BAL.very_rewarding.times` Sleights, the first in the card's cell, the rest in the deck, and
  Very Rewarding's bonus reward is paid as usual.
- Words: the ? card's department row reads "Up to 2 INCENTIVE obligations" for IT; the legend's ???
  row lists the six outcomes; the handbook's Schedule, Priority accounts entries say what each pays.
- **Sim** (tools/sim): `hard` now pays a reward grid (no pick of three, no knacks), `audit` 20
  credits; the default walk is `level level level hard shop event level event` (was two `reward`
  and one `hard`). Bot wins on the new default walk (native, handTime 6) swung 35 / 57.5 / 70% over three 40-run batches and 85% over 120 (pooled 70%, 240 runs); the old walk on this code 65% (40 runs), two `hard` 75% (40) and 85% (120); r683 measured 77.5% on the old walk. The spread between identical batches is wider than the run count explains (runs are unseeded `Math.random`); not chased here.
Measured in headless Chromium at 1440x820 and 420x900, real Schedule runs: a round paid the pick of
three; a priority account paid the reward grid (path 3) and closed to the map; a mystery revealed
"It was: 1-ON-1" with its stones / fog handicap live, paid +credits and the reward grid; an audit's
after-level went straight to the map; tile words and both stake lines inside their tiles. Trophy
Case + Very Rewarding v1: "it became Amplifier · Even Keel added to your deck" (2 Sleights); at v6
three Sleights and "bonus: pick 1 of 3 Knacks (rare or better)". No page errors.

## r691 - console: nothing over the housing; one animation speed; the blast; the fall screen change (owner)
- **Under the screen door** (css/skin-machine.css): the flip clock (`#mc-flip::after`) and every
  score plate in flight (`.pt-box::after`, clipped to the plate, turned upright on a diamond) wear
  the tube; the fused chip's ghost takes `.mc-door` like a card; the GOAL CLEARED counter is a
  child of `#grid` in console mode (`flowrCountUp`), under its door and inside its clip. The Flow
  panel (`#flowr-bg`) is the board's own box in both orientations: pad 0, no glow, no border.
- **Pause menu on the board** has no frame rings past the board (`pm-on-grid`).
- **Settings on a phone** (css/settings.css, under 640px): every row is a column, title and
  description above the control at full width.
- **One animation speed** (Settings -> Motion -> Animation speed, `animSpeed`: 0.5 / 1 / 2 / 4 / 6 / 8,
  default 2; was a 0.5-16 slider default 2). `DANCE_CFG.norm = v / 2` (the tally) and
  `animSpeedMult() = v / 4` (js/settings.js) for everything else: the card looks and the fly
  (`caSpeedNow`), the fall (`FALL_DUR`, `COL_OFFSET`), a reward landing in its tray
  (`trayEntityLand`), the fall screen change. **4 is what the game ran at before**; the default
  runs everything twice as long. Focus's lift is halved (`focus2` / `tally2` 1.25), the queue's
  lift is halved (`dncQueuePace` 1.5 / 2.5 / 4.5 / 8.5), the two never stack (`dncBoost` = the
  bigger one, js/dance-clock.js), and the tally's per-payout wind-up is +2% (was 4).
- **The blast** (`js/score-blast.js`, `css/score-blast.css`): a hand whose card beats are cut
  (a winning hand waiting behind it, r670; or four hands in the system, `BLAST_QUEUE_DEEP`)
  no longer fast-forwards: its cards shake, the look's beats land PIPS and MULT on their totals,
  and the cards blow out of the preview (clipped to it), then the fuse as usual. Looks (dev ->
  Aesthetics -> Blast scoring, Preview and 1-5 play each on the live preview; `lethe.scoreBlast.v1`
  overrides only): **beats5** (default; five beats PIPS / MULT / PIPS / MULT / PIPS, a plate and a
  tone up each), shockwave, strobe, implode, drumroll, off (the old fast forward). Sounds are
  synthesised there (`sfxBlastBeat/Rise/Boom/Cymbal`). `dncGoalJump` and the queued hand's start
  call `dncRequestFF` only with the blast off.
- **Screen change `fall`** (default, js/screen-change.js): the board's items drop out of the
  bottom of its box, bottom row first, the panel fades; the next screen's items fall in from the
  top, left to right, with the card fall's bounce (items the game is already animating, a dealt
  board, are left to their own trip). `#grid.sc-falling` clips to the box. The housing and the
  keys never move; the keys' dot words change on their own (js/key-dots.js). `turn` and
  `shutter` stay as options.
- **Keys**: the dot words are dimmer (css/key-looks.css canvas filter); the phone's SWAP word is
  15px and the split reroll words 13px (css/grid-pick.css).
- **Trick stock squares** are 2 x 2 pixels, brighter, drawn INSIDE the tray along its lower edge as
  the tray's first child at z -1 (`sb-in`, js/stock-bulbs.js; the tray isolates), behind the chips.
- **No hand emoji**: `#sel-display` and `#sel-count-hand` print the number alone, the Selection
  Size limit's icon is 🎴, a challenge card's touching tier is said in its text only.

## r692 - Overload and Reels; the blast lab page; no turning screens; pixel icons on the limits (owner)
- **Two more blast looks** (js/score-blast.js): **overload** (the preview screen fails: static
  rolls, every card is torn sideways in strips, the chips flicker through the noise, one white
  frame, then the picture is back with the figures lit and the cards gone; `noExplode`) and
  **reels** (a lever clunk, PIPS and MULT stream figures like slot reels with a tick, PIPS lands on
  a bell, MULT on a second, the cards are flung on that one). Seven looks and off.
- **The lab page**: `index.html?blast` starts a Flow run and shows `#blast-lab` (a key per look
  plays it on the real preview, USE THIS keeps the last played one, USE NONE the old fast
  forward, EXIT). Also linked from dev -> Aesthetics -> Blast scoring.
- **No sideways or cube rotation anywhere** (owner): the screen change's `turn` and `shutter`
  looks are gone (`SC_LOOKS` fall / console / none; a stored turn or shutter reads as fall), and
  **`console`** is new: "> OPEN REWARDS" or "> DEAL" types at the foot of the board (`.sc-cmd`,
  the game's text speed), the old screen scrolls up and out, the new one scrolls up in. The event
  lab's CUBE transition is gone and its FLIP cells drop in and out instead of turning. A fired
  Sleight jumps and flashes in place (`sleight-spin` keyframes) instead of spinning twice.
- **Pixel icons on the limits**: the Limit Break (offers, TAKEN bars, give-up rows), Records'
  Limits and the Time pop-up draw `LIMITS_DEF` icons through `emGlyph`; the shop and reward tiles
  already did. Rows and columns got rows in `tools/icons/manifest.js` (`delapouite/vertical-flip`
  / `horizontal-flip`) and Trick Slots is a floppy (`💾`, `delapouite/save`); the sheet is rebuilt (158 icons).
- The GOAL CLEARED counter's z-index inside `#grid` is forced (`!important`) under the door.

## r693 - the blast ends on a thump (owner)
`sfxBlastBoom` (js/score-blast.js) is the low sine drop alone: the lowpassed noise burst and
the high crackle that ended every look (the "kssshhh") are gone, and Drumroll's cymbal
(`sfxBlastCymbal`) is a no-op. Overload's mid-look static crackles stay.

## r694 - the scoring queue: in behind, out the bottom, forward without a fade (owner)
js/score-dance.js, css/dance.css. What was wrong, filmed at 1440x820: a queued hand's copies flew
on body OVER the hand scoring and only then dropped behind it (a bright card popping to a dim one);
and at the hand-over `dnc-active` came off, which took the preview's stacking with it, so the queue
went under the glass with the old row: about 200ms of an empty tray, then the next hand faded in
from 45%. Now:
- **In behind.** A queued card flies in a layer of its own (`dnqFlyLayer`, one per waiting hand,
  `.dnq-fly`, z 199: under the score plates) whose mask cuts out every card in front of it: the
  hand scoring and the strips queued before it (`dnqHoles`, cut every frame while anything flies:
  each card's own box, unturned if it is tilted; overlapping holes cut into pieces that do not
  overlap; all inside the preview's screen). In console mode the mask starts from the housing's
  (`mcScreenMaskParts`, js/machine-skin.js, also what `mcFlyMask` reads), so the copies stay under
  the housing. The copy stays opaque, darkens to its strip's brightness over the back of the
  flight, and lands with no pop; a strip that moved meanwhile is glided to (`dnqSettleSlot`).
- **Darkened, not faded.** Strips are `brightness` by depth (`DNQ_DIM` 1 / .5 / .38 / .3 / .24), cards
  opaque, so a strip hides the ones behind it. A new strip is placed without a transition (its
  cards aim at where it stays); the host anchors on the live row's layout offsets (`dnqAnchor`, a
  pop or a fall moves nothing) and glides (`left` / `top` .22s) when a hand of another size moves it.
- **Out the bottom.** At the end of its tally every hand but the goal hand falls out of the tray
  (`dncFallOut`: left to right, a small tilt each, ease-in, clipped at the screen's lower edge by
  its own row, so the strips above are untouched); it replaces the old 300ms settle wait. Cards a
  blast already threw away are skipped, and reduced motion skips the fall (the wait stays).
- **Forward without a fade.** With a hand waiting the preview stays `dnc-active` between hands.
  `dncQueueNext` measures the strip's cards before anything moves; the new row's cards take over
  from them in one frame, as dark, and slide the little way to their slots as the darkening goes
  (`MOVE` max(180, 380 / pace)). Measured: the tray is never empty between hands, no opacity dip.
Measured in headless Chromium at 1440x820 and 420x900, console and pit: a copy frozen mid-flight
over the live K is hidden behind it (seen only in the gaps); five hands in a burst (three waiting,
the blast) and a winning hand over the queue end with no page errors, no timeline drift (dev mode),
no fly layer, strip or hidden board card left. (r695 changed the label: see below.)

## r695 - the label names the hand scoring; nothing queued shows outside the tray (owner)
- **The hand-name label sticks to the hand being scored** (`updateHandNameLabel`, js/hud.js):
  while a dance holds it, only a dance stamping its own hand (`force`) gets through; a live
  selection, NEED or KICKERS no longer does (r401's exception is gone: since the queue, every
  queued hand stamps its own name when its turn comes). With a hand waiting, the hold also
  lasts through the fall-out into the next dance. Measured over 5-hand bursts at 1440x820 and
  420x900: every sample while scoring read the scoring hand's name; a one-card selection mid-
  tally left it alone, and after the tally the label followed the selection again.
- **Queued strips stay inside the tray** (`dncQueueLayout`): `#dnc-queue` now covers the
  preview (`inset: 0`) and is clipped to the screen's inner box (the preview on a desktop,
  `#hand-preview-area` on a phone); the strips hang off its child `.dnq-anchor`, which carries
  the live hand's first-card position and the glide. The step up shrinks with depth
  (min(11, room / strips) px) so the deepest strip starts inside. Measured (5-hand bursts, every
  60ms): queued cards reached 53px above the desktop tray in console mode, 62 in the pit; now 0
  painted outside the tray in console, pit and on a phone.

## r695 - Reels: a shorter spin, FOCUS is the third beat (owner)
`BLAST_RUN.reels` (js/score-blast.js): the lever delay is 120ms and the spin before PIPS lands
480ms (both a third shorter than r692's 180 / 720); MULT lands 420ms after PIPS and **FOCUS**
420ms after that, on a third bell, so the order is short delay, pips beat, mult beat, focus
beat, then the score total. `scoreBlast(ctx)` takes an optional `focus: { el, box, from, to }`
(the dance passes `#focus-val` from `preHandFocus` to `targetFocus`; the chip already reads the
target by then, FOCUS FIRST, so the reel spins back onto it; a value that does not change spins
around itself); every look lands it after its run; `blChip` formats a focus chip as the dance
does (`blFmtF`, ×N). The preview spins ×1 to ×2.5 and hands the readout back after. Measured in
headless Chromium at 1440x820 and 420x900 through `blastPreview('reels')`: PIPS landed, MULT
~400ms later, FOCUS ~400ms after that, 85 spin frames on the Focus chip; no page errors.

## r696 - the music: ten Kevin MacLeod tracks; the track follows the round clock (owner)
- **Tracks** (`assets/music/`, rows in `js/data/audio-manifest.js`, licences in `assets/music/CREDITS.md`,
  the handbook's Credits): Local Forecast - Elevator, Your Call, Eternity, Presenterator, Delightful D
  (scene `any`: the menu too), Digital Lemonade, Newer Wave, Getting it Done, Nowhere Land, Shiny Tech
  (scene `game`). Kevin MacLeod (incompetech.com), **CC BY 4.0**, every one published 2006-2020. Owner's
  rule: nothing made by AI. MacLeod is reported to have used AI tools for pieces from 2025 on, so **a new
  track from that catalogue must be dated before 2021**; check `uploaded` in
  incompetech.com/music/royalty-free/pieces.json. Re-encoded at 128 kbps with loudness matched
  (ffmpeg loudnorm, -16 LUFS), 31 MB in all. The r244 `deadline` row (a file that never existed) is gone.
- **The clock ramp** (`MUSIC_CLOCK` in js/music.js: max 1.65, curve 1.6, slew 0.5 an x per second): a
  track with no `ramp` of its own plays at 1x as the round clock starts and `max` at 0:00, along
  `p ^ curve` where p = 1 - roundSeconds / roundStartSeconds (every round start, boss rounds included,
  writes `roundStartSeconds` in `startRoundTimer`; Flow's level-ups add to both, so its session clock
  reads as one round). A held clock (`gameTimerPaused`: shop, event, reward screen, pause menu) holds the
  rate; a finished round (`roundEnded` or no `roundInterval`) eases home to 1x, except in Flow (held until
  the run leaves the board); the menu is 1x. Changes are slewed, so a track change mid-round picks up the
  live rate on the next tick. The r244 manifest `ramp` (time since the track started) still works and
  owns the rate on a track that has it. `musicSetRate(rate, pitchUp)` takes the pitch flag now.
  **Settings -> Audio -> Music follows the clock**: Off / Tempo (default; `preservesPitch`, the key held) /
  Tape (the pitch rises). `musicClockSet({ max, curve, slew })` tunes it from the console.
- The dead `css/terminal-skin.css` link in index.html (the file went in r566) is removed: a 404 on every load.
Measured in headless Chromium at 1440x820 and 420x900 (Classic, walkthrough ended): 10% of the clock
left 1.56x, half 1.22x, 1s left 1.644x (Tape: preservesPitch false); paused held 1.644; a rewind to 160s
glided 1.64 > 1.39 > 1.14 > 1.02 over 2.2s; the next track at 17s left read 1.555x (Tempo: preservesPitch
true); a finished round and the menu 1x; all ten files served 200; the playlist lists them; no page errors.

## r695 numbering, again
The scoring-queue branch's r695 (the label and the tray clip, above) ran in parallel with main's
r694 / r695 (Reels) and r696 (the music). The merge that joined them is r697.

## r698 - The Editor; rank conditions read one place (`js/rank-editor.js`)
Every Trick or Knack whose condition names 3 or fewer fixed ranks reads them through
**`rkSet(id)` / `rkHas(id, rank)`**, never a literal (`RANK_EDIT_DEFS` lists them with their
default ranks and a `say(desc, R)` that rewrites the sentence). `editorRanks` (SAVE_VARS, reset in
startGame) holds the rechosen ones; `rkPrune` (from renderTrickTray / updateKnackList) drops an
edit once its entity leaves, so a copy taken again starts fresh; a fused Trick takes its part's
edit (`from`, Men of Means <- Face Value, `rkOnPickup` in selectTrick). `syncOwnedEntityDescs`
runs `rkDescApply` after the pool's sentence. **Improvements adapt:** Inspirato's and Patient
Rulers' rolled extra ranks are rolled around the chosen set and re-rolled when an edit lands on
one (`rkFixExtras`); 4x4's 5th improvement adds Queens, or the next face rank if Queens are
chosen (`rkFourByFourRanks`); Cloud Nine adds cards of its current rank, and an edit turns up to
`added` of its unspent old-rank cards in the piles into the new rank (`rkMoveCloudNine`). Heads of
State edits the King; its "other Royal" is any face card that is not the chosen rank.
**Feelin Lucky** (`lucky: true`): the Editor swaps its 5 rolled `_luckyRanks` for `RK_LUCKY_PICK`
(3) chosen ranks and sets `_luckyFixed` (rerolls 0, sentence loses the sell clause, never listed
again; in `CHG_FORM_FIELDS` so Temp never carries it). Console mode: the event is a board screen
(r672); the rank keys are amber wireframe boxes (css/board-screen.css).
**The Editor** event (`editor`, EVENTS.md): two or more such entities owned and 12 credits; pick
one, then exactly as many ranks as it had. A new rank-condition entity goes in `RANK_EDIT_DEFS`
and reads `rkHas`. Measured at 1440x820 and 420x900: Face Value edited to A / 5 / 9 paid +60 on
three 5s and nothing on three Kings; the sentence, tray copy and 12-credit charge followed.

## r699 - the screen door is one layer (`js/screen-door.js`, `css/screen-door.css`) (owner)
Every scan line in the game is drawn by one canvas, `#sd-door` (body-level, fixed, z 10003, multiply),
fixed to the display: cards falling or flying, a lifted Trick and everything else on a screen move
UNDER the lines. Every screen gets the same lines: `SD_CFG.line` (0.5) design px dark in every
`SD_CFG.pitch` (3), at the stage's zoom, snapped to device pixels, phased from the display's top
(measured: 6 device px a line pair at 1440x820, 9 at 420x900 DPR 3). Console mode adds the grille.
A screen is anything matching `SD_SCREENS` (the pit look's `#cab-screen` content box, console mode's
windows, the amber board screens, menus and panels); `SD_COVERS` (tooltips, printer slips, the dev
panel) are cut out of it. Elements are re-read every 200ms, rects every frame, the canvas is redrawn
only when something changed. The ~35 per-element scan line rules (five spacings, each moving with its
element, incl. r511's and r691's own doors on fliers, plates, the flip clock and the phosphor card face's own lines) are gone; a new
screen goes in `SD_SCREENS`, never as its own gradient. **Settings -> Display -> Screen door**
(`screenDoor`, default on) sets `html.sd-off`, which hides the canvas. Not screen door, left alone:
the boss Static look, the overload look's static, the VCR tracking band, printer paper, the desk's wood, the event lab's rung bars.
## r700 - the Schedule: two of a kind a slot, Q1's opener shapes, the tall shape, doors preview (owner)
- **A slot holds at most two of one kind** (`MAP_KIND_CAP`, js/map-mode.js): the fill draws a cell
  only from kinds with room in its slot (the minimums' top-up too) and the validator refuses the
  rest. Q1's all-rounds opener is exempt. A faint wash of each item's own colour sits on every tile
  (css/map-mode.css, 7% at rest, 11% lit, 18% hovered).
- **Q1's first slot is one of three shapes**, rolled once per `mapGenerate` so the validator's
  refusals do not skew them: a round a lane (as before), one round across the WHOLE row
  (`cols: MAP_LANES`, one booking that fills the slot: `mapTileBookings`), or two 2-wide rounds
  (`cols: 2`, a booking each; wide shape only). From Q2 on slot 1 is a row like any other, with a
  round guaranteed. `mapCellTile` owns every lane a wide tile covers; a whole-row tile draws as a
  bar (`.mt-wide`), a half-row one keeps the item layout (`.mt-pair`). The old walk's origin on a
  wide tile offers forward from every lane it covers.
- **The tall shape** (dev -> Schedule -> "Six slots of three, one booking a slot",
  `lethe.map.layout` = 'tall', stored only when on, next map): 3 lanes x 6 slots, ONE booking a
  slot (`mapSlotCap()`), rounds guaranteed in slots 1, 3 and 5 (`mapLevelSets()`), no leave-early
  pay (nothing is left behind in a slot), its own help card (`MAP_HELP_ONE`) and times
  (`MAP_SLOT_TIMES_TALL`). `MAP_LANES` / `MAP_SETS` / `MAP_BOSS_SET` are `let`s written by
  `mapApplyLayout` at every map build and, on a restore, read off the saved tiles
  (`mapRepairShape`), so a save on either shape resumes as it was. The tall shape is validated
  under the pick rule's DP only (the old walk cannot turn sideways with one booking a slot). The
  list's rows never go under `--ml-min` (52px); a list taller than its box scrolls (`.mtm-list`
  overflow-y) with the slot you are in kept in view. The pen's ink does not scroll with it.
- **The pick rule's start is judged by its own DP** (`mapPickCanFinish` in `mapLegalMoves`'s
  off-map branch; the walk's DP read a whole-row opener as lane 0 only and called it doomed).
- **`doors-preview.html`** (standalone, no game scripts): three looks for the owner's "the next
  three stops are doors on a floor of the office" idea (THREE DOORS, CORRIDOR, DIRECTORY with a
  lift ride up a floor). Parked until after the itch build and an artist (TODO.md section 1).
Measured in headless Chromium at 1440x820 and 420x900: 1,000 maps a shape, 0 validation
fallbacks, 0 strands over random pick-rule walks, 0 slots over the cap outside Q1's opener,
every required slot holding a round; wide openers 36 / 31 / 34% lanes / row / pairs, tall 48 /
52; a random walk books 5.7 (wide) / 5.9 (tall) a quarter, 2.9 / 2.8 of them rounds. By real
click: the whole-row opener booked 2/2 and the round dealt 16 cards on a 4x4; a half-row round
1/2; the tall shape 1/1 on desktop and phone. Tall desktop list 366px in a 278px box (scrolls);
the phone's 366 in 332. No page errors.
## r701 - the rising SCORE: an odometer that rolls while hands score (owner)
`js/score-rise.js`, `css/score-rise.css`. The SCORE box no longer waits for a hand's tally. The
moment a hand is banked (`playHand`'s `score += finalScore` calls `scoreRiseNote(before)`) the box
becomes an odometer (`#score-total-num.odo`: one clipped cell per digit of the target, a column of
0..9 and 0 again moved by translateY; the units wheel turns without stopping, each higher wheel
turns over on the carry in the last tenth of the wheel below it; leading cells and their separator
are hidden until a carry starts them) and rolls from what the box showed toward the banked total.
A lone hand's roll takes `riseCfg.ms` (2400, divided by the tally's `DANCE_CFG.norm`); every hand
played while it is still rolling re-plans the rest of the gap `riseCfg.step` (1.5) times faster.
The roll owns the box (`scoreRiseOwns()`) from the first PLAY until it lands with no hand scoring
and none waiting; then `riseHandBack` writes plain text and `dncShowScore` goes back to null.
While it owns the box the dance leaves the number alone (its own climb still runs for the goal
flash and the LINES meters; `_riseOwns` in `playPreviewDance`), `updateScoreUI` reads
`dncScoreShown()` as before (the roll writes it, and calls `updateScoreUI` every 80ms for the goal
bar) but does not write the box, and `handleDanceAbort` snaps the wheels home (`scoreRiseSnap`; so
does a total that drops, a level-up's reset, or a screen between rounds). All Hands is untouched
(`suppressScoreDisplay`). **The window is the digits' INK**: the content area is measured in the
DOM (`--odo-k`, the wheel's pitch; the console font draws about 1.9em tall under its 1em line box)
and the ink height and its top inside that area come from canvas metrics at the USED font size
(`font-size-adjust` undone through the font's x-height), so a digit shows whole and its neighbours
only as they roll through. Dev -> Aesthetics -> Rising score: on, a lone hand's roll, the step, a
3-hand Preview (`scoreRisePreview`, nothing banked). Store `lethe.scoreRise.v1`, overrides only.
Measured in headless Chromium at 1440x820 and 420x900 (Classic, real hands through `playHand`): one
hand rolled 37 -> 176 and 25 -> 63 and handed back as plain text when its dance ended (9.9s / 7.9s
at the default speed); a burst of three re-planned to ~1,200 points/s on a 1,000-point gap and
landed on the total; the goal hand rolled 28 -> 202 and handed back at the round's end; the cells
sit where the plain text's ink sat in console, pit and phone (crops compared); no page errors.

## r703 - two reviews a quarter and a hidden third (owner, chunk 2)
js/map-mode.js. The review row holds TWO named managers (`kind 'boss'`, `slot 'a'` / `'b'`) and a
hidden third (`slot 'x'`, `hidden`). Review A is the quarter's held boss (`actBossId`, so Advance
Notice and Reschedule still speak of it); B and the hidden one carry their own `presetId`, dealt
from the bag once per map (`mapDrawReviewPresets`). **Unlocking** (`MAP_BOSS_NEED`, dev -> Schedule):
on the wide shape a review owns half the lanes (`t.lanes`) and unlocks at `lanes` (5) bookings in
them (a wide tile counts once for every half it covers); on the tall shape A unlocks at `kinds` (3)
rounds booked (level or challenge), B at 3 other obligations. `mapBossOffer()` is what the funnel
may book: the unlocked reviews; with none unlocked and none still reachable (`mapBossReachable`:
progress plus the bookings left that could count), the hidden one. Booking a review writes its
preset to `actBossId` (takeActBoss hands it over); the hidden one prints "The review: NAME". The row
(`.mtm-reviews`, css/map-mode.css) shows the two named tiles, each `[ ] skull NAME` over its condition
(`LANES 1-2 · 3/5`, `ROUNDS · 2/3`); locked dims, out of reach is struck; once neither can be
unlocked the hidden tile alone (`??? · NEITHER UNLOCKED`). The quota moved to the review row's
gutter (`mapNum`). A tap on a locked review explains it (`mapBossCondSay` in `mapTileDesc`); the ?
card has a Two reviews row; the handbook's Schedule entry says the rule. `mapListScrollSync` runs
after the toolbar is filled too (the list only overflows once the bar has its height) and shows the
end in the last slot. A pre-r703 save's single review tile (no `slot`) is always unlocked.
Measured in headless Chromium at 1440x820 and 420x900, 1,000 random walks a shape: 0 strands; wide
A 10% / B 9% / hidden 81% (a random walker spreads over the lanes; a deliberate one reached 7/5),
tall A 65% / B 35%, both unlocked 27%, hidden 0 (six bookings always reach three of one kind); every
map's three presets distinct. By real click: the unlocked review booked, the round dealt 16 cards with
`actBossId` the booked preset and `forceBossNextRound` set; a locked review's info line printed
its unlock; the hidden review booked under neither (A 4/5, B 3/5) armed its own preset; both
unlocked on the tall shape offered a choice. No page errors.

## r704 - the playlist is music only (owner)
Local Forecast - Elevator is gone ("a little too elevator"): file, manifest row, CREDITS.md row and the
handbook's credit line. The twelve r186 office recordings (`amb_*`: drive whirr, typing, dial tone, clock
tick) are no longer listed in `AUDIO_MANIFEST.music`, so Settings -> Music playlist shows only the nine
Kevin MacLeod tracks (Your Call, Eternity, Presenterator, Delightful D on the menu and in a run; Digital
Lemonade, Newer Wave, Getting it Done, Nowhere Land, Shiny Tech in a run). The recordings stay in
`assets/ambience/` unplayed; a stored on/off choice for an `amb_` id is ignored (no row reads it).

## r705 - the tall Schedule's reviews need four; a mystery counts for both (owner)
`MAP_BOSS_NEED.kinds` 3 -> 4. On the tall shape a booked mystery counts toward the OTHERS review
whatever it was, and toward the ROUNDS review too when it turns out to be a round (owner: a treat for
a disappointing mystery). `mapBossCounts(b, t, guess)`: `guess` (used only by `mapBossReachable`)
counts a still-hidden mystery for both, so whether the hidden review shows never gives a mystery's
kind away. Split kept as rounds (incl. priority, audit, 1-on-1) vs everything else (shops, events,
raises, incentives). Measured, 1,000 random walks: A 46% / B 13% / hidden 41% (at 3 it was 65 / 35 / 0);
0 strands. The ? card, the locked tile's line, the dev input and the handbook say four.

## r706 - Trick unlocks; the reveal; the collection; Licensing and lore; Flow events (owner)
UNLOCKS.md is the whole write-up. `js/unlocks.js` + `js/data/unlocks.js`.
- **Locked Tricks are never offered.** `trickLocked(id)` (a row in `TRICK_UNLOCKS`, not met, not
  taken before, not a tour / lab / test drive: `unlockPaused`). Filtered at the root
  (`applyModeEntityFilter` keeps them out of TRICK_POOL) and again in `pickEntityByRarity` and
  `survivalEntityBanned`. An id with no row is unlocked. Starting state: 20 commons, 13 rares,
  5 epics; legendaries unlock with a won run; 5 Tricks only through Licensing (`buy: 1`).
- **Counters** (`lethe.unlocks.v1`: `s` lifetime, `rb` best in one run, `m` best values, `u`
  unlocked ids): `ulBump(key, n)` / `ulMax(key, v)`. `unlockNoteHand` (from `scalingCount`, so
  replays are known) counts the hand, its layers (`h:`), families (`fam:`), size, cards by rank /
  suit / edge / corner / line, replays, shapes and a dozen derived counts; the rest are bumped at
  their site (discards, swaps, pauses, rewinds, Focus fills, rounds via `unlockRoundCleared`, bosses,
  challenges, sells, shop buys, improves, Sleight uses, credits through the `coins` setter, events).
  A new goal: add its counter if missing, a phrase in `UL_STAT_TEXT`, a row in `TRICK_UNLOCKS`;
  `node tools/unlocks/list.js` checks every live Trick has a rule and every stat has words.
  `unlockRun` is in SAVE_VARS. The sim counts too (`tools/unlocks/measure.js`).
- **Legendaries are 0.9%** of offers (`ENTITY_TIER_W`); `metaFlag('legendary_find')`
  (`lethe.meta.v1`, the parked meta shop's switch) restores 1.5.
- **The reveal**: the first take of a hidden-name Trick plays `iaPlayReveal` (js/discovery.js) on
  the improvement animation's queue (`kind: 'reveal'`, from `revealNote` in `injectTrickAfterReward`).
- **The collection**: `collectionCounts()` (found / unlocked / pairs made). Builds' bar prints it
  (`#bv-coll`); the finale's COLLECTION box prints what the run added (`unlockRun.c0`). A fused
  Trick's Builds record names its two parts once the pair is made, else two icons and ????
  (`bvPairHTML`). A hidden name is no longer searchable in Builds.
- **Licensing** (event): buy locked `buy` Tricks' licenses for credits (`BAL.licensing`).
  **Lore** (event, never drawn, `EVENT_SCHEDULED`): every 50th opened event while `LORE_ORDER` has
  a legendary left, then 1% of events; `evmScheduled(id)` in `openEvent` / `guidedOpenNamedEvent`
  counts and swaps. One typed word, an answer from `LORE_ANSWERS` (placeholders), a legendary.
- **Flow can roll an EVENT reward step** (`FLOWR_DEF.odds.event` 5; `openEvent(after, { exclude })`
  leaves out `FLOWR_EVENT_OUT`). The dev panel's event buttons open events on the board (`evShow`).
- The finale's CREDITS box reads L¢ (it still printed the ◆).

## r707 - chunk 3: fixed review levels, the long lunch, permaprime, Restructuring, the grids renamed (owner)
- **Reviews ask a fixed level** (`MAP_REVIEW_LEVEL`, `mapReviewLevel(q)`, js/map-mode.js): Q1's review
  is the owner's level (8 on the 4 x 4, 7 on the 3 x 6) and each later quarter adds one quarter of the
  walk (bookings + the review's own level-up: 9 / 7), so 8 / 17 / 26 / 35 and 7 / 14 / 21 / 28: the review
  keeps its place against the rounds before it (a flat 8q fell a level further behind every quarter).
  Goal = `mapGoalForLevel(level)` x `lift` (1), set at map build after the layout. Events and tiles that
  move a review still apply. `MAP_BOSS_LEVELS` / `MAP_BOSS_SCALE` are gone. Measured: 4 x 4 reviews
  5,000 / 21,000 / 94,000 / 417,000 (were 6,500 / 23,500 / 106,000 / 470,000 with eight bookings a
  quarter); 3 x 6 4,000 / 13,000 / 41,000 / 131,000. Dev -> Schedule has the numbers. tools/sim asks the
  same quota (bot wins 95% before, 94.2% after, 120 runs each: the bot wins either way).
- **Leaving early moves the curve** (`mapConfirm`): one `guidedAdvanceCurve` per booking left behind,
  Crunch included, so a skip never lowers a later goal. A two-slot tile passes its first slot with
  nothing booked, so it adds that slot's levels too; Q1's whole-row opener adds its second booking's
  level after the round (`mapAfterLevel`, `t._lvFill`). `mapTileSoonest` counts `mapSlotCap()` levels a
  slot passed; a tile bookable now previews exactly (no "+", The Investment's cut applied).
- **LONG LUNCH** (`js/skip-perks.js`): what a skip pays, rolled when you leave (`longLunch`). `LUNCH_PERKS`:
  +5 Sleight charges (one at a time to the emptiest, to the cap), permaprime a random Trick, +1 swap and +1
  discard limit (Knock-On once), +2 path on the next grid (never stacks), 3 deck cards buffed, a random
  improvement, 10-20 credits, an improvement you pick. `LUNCH_W` 25 permaprime, 5 pick, the rest even (in
  PROB_TABLES 'lunch'). A perk that cannot land is not rolled. Each department has its own (`lunch` on
  `DEPARTMENTS`) at `DEPT_CFG.lunchMult` (4)x: Accounting credits, HR charges, Operations stock, IT path,
  R&D permaprime (57%), Marketing card buffs, Legal pick (17%), Sales improvement (35% for the rest). The
  bar's LONG LUNCH chip prints `lunchLikelySay()` on tap / hover ("Long lunch in HR: +5 Sleight charges, 35%
  of the time", over the perks that can land now); the ? card's department row names it too.
  `crScreens` is in SAVE_VARS now, so a picked improvement waiting for its round survives a resume.
  The table itself is never shown (owner). r673's department Standard reward on a skip is gone.
- **Permaprime** (`permaprimeTrick`): `_rank` + 1, a Trick fires once more every time, for good. The
  primed pill is gold while `_rank` is set (`cd-b-perma`). A fusion keeps both parts' `_rank`. Measured: Face Value on three Kings 540, with
  one permaprime 900 (no Trick 180).
- **Restructuring** (event `restructure`, js/events.js, EVENTS.md).
- **Grid names** (`GRID_NAMES` / `gridName(kind, opts)`, js/labels.js): the reward grid is the
  **Cost-Benefit grid**, the prize grid the **Benefits Package**. Every player-facing mention reads the
  helper; ids stay frozen. `sqTrickBanned` searches the description for `gridName('reward')`.
  `flowrLocFitName` fits a long name in Flow's location tile.
- **Fixes:** `allOwnedSleightCards` / `everyDeckCard` walk gridData's own rows (on the Schedule screen
  gridRows x gridCols are the map's 5 x 4, so wider boards lost their right-hand cards). Improving a fused
  Trick while its fusion scene was still queued crashed `improveAnimNote` (a 'fuse' or 'reveal' scene has no steps; only an entry with no `kind` is an improvement).
  `render()` returns while the Schedule screen is up (a limit raised there drew a Keeper's kept cards over it).


## r708 - every Schedule round asks a fixed level; R&R; the Balance Sheet (owner)
- **Every round's goal is its tile's level** (`mapTileLevel(t, q)`, js/map-mode.js; supersedes
  r707's curve-only rounds). A row asks `MAP_REVIEW_LEVEL.wide` (2) levels more than the row above
  it (`tall` 1 on the 3 x 6, one booking a slot); in a row with 2+ rounds (level or challenge) 1 or
  2 of them, never all, ask `bump` (1) more (`mapDealBumps`, at map build, `t.lvBump`). The review
  sits `review` (1) above the last row's harder round: 4 x 4 rows 1/2, 3/4, 5/6, 7/8, review 9, then
  18 / 27 / 36 (`mapQuarterLen()` 9); 3 x 6 rows 1..7, review 8 / 16 / 24 / 32. `triggerLevelUp` asks
  `mapRoundGoalLevel()` (the booked round's level; null off the Schedule, at a review, or for a
  non-round tile) before `level`; `mapStartRound` does the same for the first round. The preview
  (`mapGoalPreview`) reads the same level, so stakes print without "+". `level` still counts as before
  (r707's curve step on a skip stays) for Tricks and payouts. Dev -> Schedule "Fixed levels". The sim
  asks the same levels.
- **R&R** is LONG LUNCH's name (`mapSkipShort`, notices, the ? card, handbook, tips). Weights
  (`LUNCH_W`): the permaprime row 5 points above the even rows (17.9% against 12.9%), pick 5%. The
  permaprime row lands 1 time in 4 (`LUNCH_PERMA_CHANCE`); the other 3 print "no permaprime this time".
  Measured, 8,000 rolls: no department 4.4% permaprimed + 13.5% missed; R&D (own perk x4) 11.7% + 34.8%.
- **The reward grid is the Balance Sheet** (`GRID_NAMES.reward`). HUD label fits at both sizes.
- **Restructuring** needs one Trick (cuts up to two others, none if there are none).
- **Interest's description** names (Idol) only when the Idol is on the grid. Gross Pay already paid
  doubled interest past the cap (the double is applied after the cap Gross Pay lifts): no change.
Measured in headless Chromium at 1440x820 and 420x900, both shapes, 500 maps each: no row of 2+
rounds with 0 or all bumped; a booked opener and a booked slot-2 round dealt exactly their tile's
goal; Restructuring with one and two Tricks; no page errors.

## r709 - every Trick undiscovered; One Trick away; win tokens; a tracked goal on the printer; Crowns and Crescents (owner)
- **Every Trick is undiscovered until taken** (`nameHidden`, js/discovery.js): commons and
  legendaries too, so the reveal plays for each first take. Locked (r706) is still the separate
  "never offered" state. The lore event's offer prints the hidden name too.
- **One Trick away** (`finaleOneAway`, js/finale.js): a Trick held at the end that is half of an
  Inseparable pair whose other half was not held prints "ONE TRICK AWAY · Cascade + ????" (two at
  most). The partner is never named.
- **Win tokens** (js/unlocks.js `tokenEarn` / `tokenOffers` / `tokenSpend`, `TOKEN_MODES` normal /
  flow / map, `TOKENS_PER_MODE` 3, in `lethe.meta.v1`): 1 a won run from `unlockRunEnded`, which is
  once a run and paused in tours and test drives. The finale's `.fn-token` line; Builds' rail
  UNLOCKS screen (`bvUnlocksHTML`) and the pick (`bvTokenPick`, `#bv-token-pick`).
- **The tracked goal** (`goalTrackId` / `goalTrackSet` / `goalTrackLine`, `lethe.goalTrack.v1`):
  TRACK GOAL on a locked record (`bvGoalKeyHTML`). The printer shows it: `ptGoalShow` on the
  corner's pointerenter (mouse), and the drawer's top line (`.pt-goal-line`). Cleared by
  `unlockTrick` when met.
- **The printer**: a pointerdown anywhere but a pin pulls the hanging slip (a capture listener
  in `ptTabBuild`); pinned slips stay.
- **Crowns ♛ and Crescents ☾** (js/suit-packs.js): the six-suit deck's two extra glyphs as packs
  of a new suit on the card pack screen, `SUIT_PACK_CHANCE` (25%, dev -> Probabilities) of the
  last offer: six random face cards, or six random ranks, no buff. A Crown scored rolls
  `CROWN_RANK_UP` (2%) to raise one neighbour not in the hand a rank; a Crescent rolls
  `CRESCENT_CREDIT` (5%) for 1 credit and `CRESCENT_BUFF` (1%) to buff one neighbour
  (`rollEditorBuff`), per scoring, Luck-scaled, in `scalingCount` (`suitPackOnScore`). The rule
  belongs to the suit, so it holds in the six-suit deck too. ACTIVE_SUITS is untouched (nothing
  else starts dealing them); `flushSuits()` lets the flush check and the wild flush proxy accept
  them, and `deckSuitsShown(cards)` gives Records and the deck view their rows.
- MONEY_AND_SELLING.md: the money and selling entities we have, Balatro / Slay the Spire / Luck
  be a Landlord's versions, ten ideas for each. Nothing built.

## r710 - SPEED UP, then SKIP; the Tricks tray stays in its box (owner)
- **Every hand's preview has the button** (`#dnc-ff`, `dncMountFF`, js/score-dance.js; was the goal
  hand only). It reads SPEED UP: the first press doubles this hand's pace (`dncUserPace`, read by
  `dncPace` through `dncUserBoost`, js/dance-clock.js). It then reads SKIP: while the card beats are
  still to come, the second press cuts them (`dncSkipReq`, read by the walk's `flushed()`, the winning
  hand included) and the hand BLASTS in the chosen look (r691, `scoreBlast`; the owner's is Reels),
  first landing a fly-in or a winner's jitter still running. After the beats (`dncBeatsDone`), or with
  the blast off, SKIP is the old fast forward (`dncRequestFF`). Each queued hand gets a fresh button.
- **`#hand-name` takes no taps** (css/dance.css): the console mode's hand-name band lay over the
  button (z 61), so even r280's goal-hand SKIP could not be clicked there.
- **The desktop Tricks tray was pushed under RECORDS / PAUSE** whenever the Trick stock squares sat in
  it: css/stock-bulbs.css (r691) gave `#trick-tray-area:has(> .sb-in)` `position: relative`, which
  beat the landscape tray's `absolute`, so its 68% top became an offset from its flow position
  (measured at 1440x820: tray top 680, height 175, past the window's foot). That rule is portrait only now;
  the tray isolates in both. Measured: tray 556 to 731, clear of the keys; the phone unchanged.
Measured in headless Chromium at 1440x820 and 420x900 by real clicks on the button: pace 1.1 -> 2.2
on SPEED UP; SKIP blasted once and the score landed on the banked total; a winning hand blasted and the
round ended; SPEED UP alone took a tally from ~9.5s to ~4.3s; with the blast off SKIP fast-forwarded;
a queued hand came up reading SPEED UP. No page errors, no timeline drift.


## r712 - the owner's Trick triage (the Trick Pool Triage page, rebuilt for r705); Focus resolves in MULT (owner)
- **Knacks now** (same ids, the Trick rows `retired`, KNACK_POOL rows, `hasTrick || hasKnack` at every
  read): **For Fodder** (`five_fodder`), **Life Lessons** (it only ever counted rounds cleared while
  held), **Meditation** (`updateKnackList` now recomputes the decay, so it works the moment it is held),
  **Traveler** (`mockingbird`). Their TRICK_UNLOCKS rows are gone. **Rhythm** is retired.
- **Rarity / numbers / names:** Hourglass rare; Eagle Eye every 5s (`still_water.interval_seconds`,
  read by scoring, render and the tray line); Men of Repute 8 / 8; Penny Saved is **Nickel Saved**;
  Wild Side common; More Better rare, +12; Resonance common; Clean Sweep rare; Richter epic (its unlock
  is still a won run); High Water is **One Twain**: every SET pauses the clock 1s per Set played this
  round (`pause_per_set`, play-hand and `handTriggersPause`; Flood's Set half too). Wording on Near
  Extinction, Rainbow, Double Jeopardy, Blood Diamonds, Type A, Wildfire.
- **Eye of the Storm**: every hand, the cards between the first and the last (scoring order, kickers
  out) replay 2x (`_eyeMid` in calcScore). Its clock window (clock-track) is gone.
- **To The Nines** (was Perfect Ten, `tens_mult`): each 9 discarded or played adds +3 mult
  (`mult_per_milestone`; discard, magnet discards and scalingCount; a rank in `RANK_EDIT_DEFS`).
- **Expanse / Quick Draw**: at their max they sell for `sell_bonus` (6) more (`focusGrowerSellBonus`,
  in `trickSellValue`); selling keeps half the Focus limit they added (`focusGrowerSold`, both sell
  paths). Quick Draw's raise now costs `focus_cut` (25%) of your Focus.
- **Pairs**: Penny Perfect is retired (its pair is gone; a saved run keeps the Trick). **To the Clouds**
  = To The Nines + Cloud Nine (acts both; a pair's `halve` halves both parts' earned bonuses at the
  fusion, the carry rule for parts that keep their own counters; `cloudNineCheck` deletes whichever
  Trick stands in for Cloud Nine). **Cornery** = Ornery + Cornered (`TB('two_corners')`).
- **Focus resolves in the MULT tray** (js/pmf-merge.js, js/score-dance.js): the FOCUS chip shows ONE
  application's multiplier; each extra application (Kaleidoscope, Phoenix, Marathon, Double Down,
  Autopilot) adds a staggered copy of it in the tray at the Focus beat (`pmfFocusCopyAdd`, kept inside
  the box). The fuse's step 1 is unchanged; step 2 spends the copies back to front, then the figure,
  each multiplying MULT's number on its own beat (hold: MULT's screen ends gold on the score; slide:
  the fused chip stays put and each copy melts into it). `pmfMergeIn` takes `focus` / `focusN`; the
  ghost flies from MULT. Measured, Kaleidoscope on three suits at Focus x3 (126 x 3 x 3 x 3): MULT read
  126, 378, 1,134, 3,402 and the score landed on 3,402, console and slide, 1440x820 and 420x900; a
  6-hand burst with the queue and the blast ended with no copies left, no drift, no page errors.
- tools/verify-tags.js stubs `gridName` (it had failed since r707).

## r716 - improvement targets roll their own table; recent offers are damped (owner)
- **`IMPROVE_TIER_W`** (js/data/balance.js) `[40, 30, 20, 10]` picks which of your own things an
  improvement lands on (`pickImproveTarget`: improve tiles, the shop, card states; Flow's Improve
  screen). It rolled on `ENTITY_TIER_W`, so the one common in a tray of rares took 71% of
  improvements (3 improve tiles on one grid all the same 36.5%; now 40% and 7.9%). Still Luck-tilted;
  a lone entity in your lowest owned tier still takes that tier's share. Repeats on one grid allowed.
- **Recent offers** (`OFFER_RECENT_W` `{ weight: 35, screens: 2 }`, js/luck.js): a Trick, Knack or
  Sleight on one of the last 2 pick screens (`offerRecentNote`, from `openGridPick` and
  `gridPickRefresh`, so rerolls count; a repaint of the same offers is not a new screen) weighs 35%
  within its tier in `offerWeightMult`. Owned entities are not damped. `startGame` clears it. Flow,
  three Tricks screens in a row: one Trick on all three 3.0% -> 0.44%, any repeat 62% -> 31%.
- Dev -> Probabilities: "Improvement target rarity" and "Offers you were just shown". "Tricks for hands
  you cannot play yet" is type `'n'` now: as `'p'` it showed 5000% and saved a fraction the code read as 0.5%.

## r717 / r718 - Schedule progress marks; no tap auto-play; Trick animations off; the phone lag pass (owner)
- **Schedule** (js/map-mode.js): `nowSet` is the slot being worked (the next one once the
  current slot is booked full). Its row is lit ~10% with a blinking left bar; slots above are
  `.past` (greyed); a done item keeps full opacity under a big green check (`.mt-visited::after`),
  a passed item not done is grey (`.mt-past`); slots to come rest at 82%. Review tiles carry a box
  counter (`mapBossPips`). Portrait: the toolbar description is not clamped.
- **Goal banner on the grid** prints the figure on its own line.
- **Controls:** the Auto-play setting is gone. `autoSubmitDelay()` is 0 unless the mode has
  `autoPlayHands`: a tapped hand waits for PLAY; Drag to play still plays after "After a drag".
  The DISCARD arm ignores a second click within 400ms (a phone's doubled click disarmed it).
- **Trick screens** (Settings -> Motion, `trickScreens`, default ON since r721; r717 shipped it off
  as `trickAnims`): off, `iaOff()` skips the improvement, reveal and fusion screens; dev previews
  set `_iaPreview`. **r721 (owner):** what the owner meant was the phone's zigzag tray, where Tricks
  take turns coming forward: `zzStart` (js/tray-zigzag.js) no longer runs `zzLoop`; the layout stays.
- **Knack chips:** the diamond is 60% of the chip's SHORTER side (container units) so its points
  are not clipped. Phone, side by side: zigzag (`kc-hi` / `kc-lo`, `kc-end` on an odd last chip).
- **Music on a phone** (js/music.js): a touch pointerdown is not a media gesture; autostart now
  also listens to pointerup / touchend / click and stays armed until `play()` resolves.
- **Perf, r718** (measured at 420x900 DPR 3, 4x CPU, a 6x6 mid-run board): idle 24 -> ~40 fps, scoring
  15 -> ~30 fps, frames over 50ms while scoring 319 -> ~100. No leak was found (7 rounds).
  - **Screen door** (js/screen-door.js): elements found every 500ms, boxes read every 100ms (was
    every frame); a phone (`pointer: coarse`, `html.sd-plain`) draws no grille and no blend. The
    big one: a live full-display canvas is re-produced by the compositor every frame, so the
    canvas is shown only while the lines change and `SD_SETTLE_MS` after the last change it is
    copied into `#sd-door-img`, which replaces it. A new overlay of that size must be an image.
  - **Watch idle:** `CA_GAZE_WANDER_N` cards turn a tick (2 on a phone, 4 elsewhere), not the board.
  - **Focus:** the passive decay drops nodes `quiet` (no falling copies, which console mode
    adopts as fliers); the jitter writes only when it moves; the media query is cached.
  - **Console fliers:** `mcFlyTick` re-reads the screen mask every `MC_MASK_MS` (150), not every frame.
  - **Key dot words:** `kdSync` skips the per-character read when the key's class, style and
    markup are unchanged (the 600ms check and every press asked for it).
  - **Reward grid confirm:** `rewardDealing` holds through the payload applies, so a payload's
    `render()` (Dead Drop) no longer redraws and re-fits every tile of the closing grid.
  - Event log (js/devlog.js) no longer forces a layout per event while the dev panel is closed;
    stock bulbs re-place every 400ms (was 150).
- **r719:** the reward grid's resolve cancels the tiles' deal-in animations with one
  `getAnimations({ subtree: true })` (one style flush, was one per tile); `mcAdopt` re-reads
  the housing mask only when the flier layer wakes or the mask is `MC_MASK_MS` old. Measured
  at 4x: long-frame time in the 10s after CONFIRM 8.1s -> 6.8s before these two, the last
  hitch 633 -> 433ms. **Channel change:** a first frame later than the whole effect (a busy
  phone, a New Run reload) settled without running the swap, so the office photo's push stayed
  on `#camera` and the stage sat zoomed 1.64x for the run; the swap now always runs.

## r720 - the scoring rework starts: the golden test (`tools/scoring-golden/`, SCORING_REWORK.md)
Owner: rework scoring into per-Trick behaviours walked in tray order (second copies, per-copy
beats, the Godot shape); the "offer owned entities" Knack waits for it; every improvement ladder
stays as it is. Stage 1 is built, no game code changed: `node tools/scoring-golden/golden.js
--check` scores 10 hands on a fixed board through the real calcScore for every live Trick (190)
at v1 and v6 in two states, plus 40 seeded five-Trick trays (802 cases, ~13s), and compares score,
pips, mult and fingerprints of the timeline and contributions against `baseline.json`. Run it
before and after any scoring change; a deliberate balance change rewrites the baseline (no
`--check`) in its own commit. `--only <id>`, `--show <id@1a/hand>`, `--coverage` (114 of 190 Tricks
change something; the other 76 pay outside calcScore, stage 1b). Harness traps it had to handle:
`startGame` puts the native `Math.random` back (reseed after it), printed notices need the page
(stub `printToast`), and a Trick must be granted as a COPY (`{ ...row }`): a pickup writes its line
and rolls onto the object it is given, so a pool row granted twice keeps the first grant's state.


## r722 - money and selling (`js/money.js`, owner)
MONEY_AND_SELLING.md's list as the owner set it. Credit flow: the `coins` setter calls
`moneyOnCredits(d)` (not on a restore or before `unlockRunStarted`). A "round" for these is a
LEVEL: `moneyFlow.cur` (credits gained or spent, both count) and `.earnN` (gains) count to the
level being played, its payout and shop included; the next level's first change rolls `cur`
into `prev` (`moneyRoll`). `moneyFlow`, `fireSaleMult`, `buybackItem` are in SAVE_VARS, reset
by `moneyResetRun` at the end of startGame. Payouts go through `moneyPay` (plate + contributions).
- **Tricks:** Small Change (common: 2s and 3s pay 1, no replays; v2 50% of 2, v3 2, v4 replays
  and 4s, v5 50% of 3, v6 5s and 3; scalingCount via `moneyOnHand`). Gold Standard (common: a
  diamond +1 pip per 4 credits held, a `PER_CARD_PAYERS` row). Bonus Structure (rare: a clear
  pays 2 per 10% over the goal, +1 a tier to 4, flat 5 / 10 from v4, v6 5 and 15; `moneyOnClear`
  from `captureGoalHand` and the challenge round's exits). Expense Account (epic: +1 mult per
  credit moved this level and last). Insurance Policy (epic: a replay source `ins`, chance = 1%
  per credit of sell value of your Tricks and Sleights + 3% per credit moved this level, max 100%,
  `luckRollDet`). Firesale (rare: +0.25 mult per credit spent or lost, for the run, from the pick).
  Trade In (rare: selling another common / rare Trick costs 10 and puts a random Trick one rarity
  up in its slot; an epic, or too few credits, sells as usual; `tradeInIntercept` in both sell
  doors). 401 (rare: each sale of anything adds x0.2 mult or x0.2 pips to it, on the tray object
  `_k401m` / `_k401p`; v6 both). Unlock rows in js/data/unlocks.js (Small Change starts).
- **Knacks:** Time and a Half no longer halves the Early Finish interval: hands in the last third
  of the round pay 1 credit a card, no replays (v2 50% of 2, v3 replays, v4 last half, v5 2,
  v6 last two thirds). It reads `moneyRoundLeft()`: **in Flow the round is the session**, because
  `roundFractionRemaining()` restarts at every Flow level-up (FLOW_TIME_TRICKS.md). Excursion
  Fund (+5 per event opened, `moneyOnEvent` in openEvent / guidedOpenNamedEvent). Hedge Fund (a
  level cleared with no swap pays 10% of credits held). King Pawn (`trickSellValue` reads the shop
  price). Buyback (the last Trick sold, tier kept, waits on the first Trick shelf at its sale price,
  `buybackPayload` in `shopgTrickPayloads`; held until bought or replaced by a later sale).
- **Sleights:** Nest Egg (rare, passive, inert on landing: +5 sell value each landing, `_eggValue`
  durable; while on the grid a tray sale mid-round pays 35% more, `moneySalePrice`). Loan Shark
  (rare, passive, inert: +25 credits when granted (`moneySleightGranted` in grantSleight, `_loanFrom`
  durable), +30 pips +25 mult a hand while on the grid (the Queen's pattern, source sleight), each
  landing takes levels held + 2, sells for 0). BOGO (epic, double_tap, 3 charges: temp copies of a
  random neighbour replace cards in its row, max(credits / 15, gains this level) of them, at least
  1; `bogoUse`). `moneySleightsScan` runs beside `ruleSleightsScan`. `moneySleightSellValue` is read
  by `sleightSellValue`.
- **Sales:** `moneySalePrice(base)` and `moneyAfterSale(kind, ent, paid)` are called by `sellTrick`,
  `sellKnack` and `doShopSell`. A new sell door calls both.
Measured in headless Chromium at 1440x820 and 420x900: every ladder's v1 and v6 sentence; Small
Change 2 then 8 (v4) on 2 2 3 4 K; Time and a Half 0 early, 3 late; a 35%-over clear paid 6 + 5 Hedge
Fund; Expense +14 mult on 14 credits moved; Gold Standard +10 a diamond at 40 credits; 401 x1.4 / x1.2;
King Pawn sold for 10 (shop price); Trade In -10 and a rare in the slot; Buyback offered at 6 and came
back at v3; Nest Egg landed inert, sold for 23 and lifted a sale 6 -> 8; Loan Shark +25, took 5 at 3
levels held, +30 / +25 in the contributions; BOGO 2 copies; real hands through PLAY: no drift, no
errors. The golden test's 802 old cases all match with the 8 new Tricks held out; the baseline is
rewritten in r723 for the new ones.

## r724 / r725 - the milestone probes; the growing Balance Sheet; record mode; the named tag (owner)
MILESTONES.md is the write-up (sections 1 to 8). Measured on the sim bot after two bot fixes
(r724: the bot now spends what a hand spends, `SIM_afterHand` / `SIM_resetCharges`; Second Hand
had scored 1.4M a round and leaked between runs): pace is the first-order term (6s a hand 5,900 in
a level-1 round, 9s 1,400: the Focus speed bonus stops at 8s); each random Trick multiplies a
round about x1.4 through Trick 6 (the taper is the tray cap of 5, not diminishing returns);
natural scaling is 2x of the Q1 review and 8x of Q4 for a bot that plays to the clock; Schedule
goals are 2x under a 9s bot in Q1-Q2 and 2-3x over it in Q4. The owner's answers (section 8): the
first difficulty is for a **9s player**, clear rates Q1 85 / Q2 75 / Q3 70 / Q4 65; natural
scaling stays family based and hand-counted; no legendary names one hand type.
- **Probes** (`tools/sim/probes/`, run from tools/sim): `trick-count.js` (N random Tricks, one
  round), `schedule-rounds.js` (every round to the clock, score per level, `nson` / `nsoff`),
  `flow-levels.js`, `build-sweep.js` (random builds, a regression of log score on each reward
  type: section 8d).
- **The growing Balance Sheet** (js/reward-grid.js, `rewardGrow`): in Classic (not Guided, the
  Schedule, the walkthrough or a test drive) an ordinary grid has `RG_GROW_OPEN` (50%) of opening
  as three tiles; every `RG_GROW_MS` a roll adds a row or a column (`RG_GROW_STEP` 65%) or stops;
  tiles outside the window are not drawn, selectable or counted (`rewardHidden`); taps wait while
  it rolls. `renderRewardTiles(animateIn)` takes a Set of keys to deal in only those. Dev ->
  Probabilities "Growing Balance Sheet". The owner's experiment: odds and feel are open (TODO 4a).
- **Record mode** (`index.html?record`, js/record-mode.js, before bootstrap): a 4 x 5 Classic
  board, 3 swaps, 3 discards, Focus from 10, no Tricks, the goal out of reach; rounds 1-8 are
  1:00 and 9-16 are 3:00; `onCardTap` / `playHand` / `doSwap` / `doDiscard` / `reshuffleTap` are
  wrapped (window properties, like the chance counts) and logged with the clock second, cells,
  faces and the board; the round ends at 0:01 inside the mode (never a clock-out), NEXT ROUND
  deals; COPY LOG is the session as JSON. Nothing stored.
  r731: rounds 17-20 are 3:00 on a 5 x 6 board (`PLAN` rows carry `len` and `grid`; the panel's
  4x5 / 5x6 keys override the next round). Deployed to main at r732.
- **`named`** (js/data/tags.js, WHEN): a Trick that names one hand type; six rows carry it.
- **r733:** `probes/synergy.js` (4 Tricks: random / sharing a tag / at v3 / with buffed cards / with
  limits), MILESTONES.md 8e. Improving Tricks is the bot's strongest lever (x2.7 at 9s); a shared tag
  does nothing on average (run / position x2.5, flush x0.16); buffed deck cards read as nothing.
- Layer math for 6-7 card hands is MILESTONES.md 8b: "every sub-hand counts" explodes (a typical
  7-card hand has 14 layers at min 4); "every distinct hand" stays at 3-6 with a ceiling of 11.
## r722-r724 numbering
Two sessions shipped r722 and r723 in parallel: the money and selling pass (above, on main) and
the anvil / horsemen pass (below). The merge that joined them is r724.

## r722 (horsemen branch) - the Anvil; a Sleight's discard pierces; Bomb clears the board (owner)
- **The Anvil** (`js/anvil.js`, `css/anvil.css`): the boss stone's display name (ids frozen:
  `_isStone`, suit 'stone', `makeStoneCard`, boss `stone_lord` is **THE ANVIL**). `isAnvil(card)` is
  the test (not junk, curse, challenge or Reshuffle cards). Every `ANVIL_CFG.drop` (15) seconds it
  drops one row and crushes the card under it to the played pile (`anvilToPlayed`, which lets a
  Snared card through); the card under it shakes for the last `warn` (10) seconds, harder as the drop
  nears (`anvilPaint`, from the tick and render's tail: `.anvil-doom` + `--doom`). At the bottom it
  rests `rest` (30) seconds, then drops out of the board and is gone. It waits (timer held full) over
  a card it cannot crush: another anvil, a challenge card, the Reshuffle card, an aim fixture. Timers
  are on the board card (`_anvT`, `_anvRest`), so they save with gridData and follow a swap. Ticked
  from the round tick (`anvilTick`, js/round-timers.js), acting only when the board is still; one
  `removeAndFall(cells, 'anvil')` per tick (the exit look is `anvilExit`: pressed flat, or out the
  bottom). The face is black with a white edge and the pixel anvil (`ANVIL_ICON` '⚒', lorc/anvil on the
  sheet, 159 icons, the first 158 unchanged). The boss's deck dose is 10% (was 18%). Reward-grid,
  Mystery, Pairs and 1-on-1 stones are anvils too.
- **Pierce** (owner, a default rule): a Sleight that discards cards takes the ones a curse or a boss
  holds in place: anvils, junk and curse cards, Snared and Recalled cards, held and quarantined cells
  (`pierceCanTake(cd, r, c)`), each routed by `pierceRoute` (an anvil is gone, a Sleight cycles with its
  charges, the rest go to the back of the draw pile). Procrastinate, Magnet, Photocopier, Fresh Start
  and Bomb use it. **A new Sleight that discards cards asks `pierceCanTake` and routes through
  `pierceRoute`**, never `cardCan(cd, 'discard')` / `discardToDrawPile`.
- **Bomb**: every card on the grid gains +3 pips (as before), then every card on the grid goes with
  the discard (`bombCarry`, from doDiscard beside `procrastinateCarry`): cards, Sleights, curse cards,
  junk, anvils. Carried cards cost no time or stock; a carried Sleight cycles with its charges and does
  not fire its own discard effect (or Martyr).
Measured in headless Chromium at 1440x820 and 420x900: three anvils on a 4x4 counted 15s, the cards
under them shook from 10s (--doom .09 to .82), both crushed onto the played pile and the anvils moved
down a row; the bottom anvil counted its 30s. Bomb by real tap and DISCARD on a board with an anvil,
a curse card, junk, a Snared Q, Cash Out: no card left, anvil gone, curse card / junk / the Q in the
draw pile (the Q with +3 pips), Cash Out in the played pile with its 3 charges. Procrastinate took an
anvil and a curse card beside it; Fresh Start redealt both. No page errors.

## r723 (horsemen branch) - the four horsemen; Severance Package; the discard fling (owner)
CURSE_CARDS.md has the table. `js/horsemen.js`, `css/horsemen.css`; the stone stays in `js/anvil.js`.
- **War** is r722's anvil renamed (boss `stone_lord` reads **WAR**, `ANVIL_ICON` is a sword; the
  anvil icon stays on the sheet). Nothing else about it changed; `isAnvil` and `.anvil-card` are
  the code names.
- **Death, Famine, Pestilence** are curse cards (`CURSE_CARD_DEFS` in js/boss.js: `death`,
  `famine`, `pest`; Leech and Smog are `retired`, never drawn, `curseCardKinds()`).
  `isHorseman(card)`; `hmEnsure` rolls a card's timer and direction the first time the board sees
  it. Timers live on the board card (`_hmT`, `_dir`, `_flown`, `_fixed`, `_hmSpread`, `_hmLast`),
  ticked by `horsemenTick` from the round tick (counts always, acts only while the board is
  still); `curseCardTick`'s 120s return skips them. `horsemenPaint` (the tick and render's tail)
  writes each face's clock bar (`--hb`) and jitter. A boss's horseman is `_temp` (`hmSpawnAt`).
  **Death** (`deathFly`): the cut cards leave through the deck editor's cut look
  (`cardAnimExit('cut')`, ids stripped first), it moves in data, `removeAndFall([], 'anvil')`
  refills, and its element is flipped from its old cell. **A `_fixed` card keeps its cell**:
  `cardFixedAt(r, c)` is read by `removeAndFall`'s two playable-row loops and `fillGridHoles`, so
  cards fall PAST it (its cell is left out like a void). `cardCan` swap for a curse card asks
  `curseCardSwappable` (Famine always, Death until `_flown`). **Famine** (`famineFire`): one of
  stock / time / a Trick muted (`famineMuted`, read by `isTrickDisabledByBoss` ahead of the boss
  tests, so the chip greys) / every Sleight on the grid (`pierceRoute`); `horsemenOnSwap` (doSwap,
  after the data swap) resets its clock. **Pestilence** (`pestWatch` / `pestAct`): a draft; the
  owner has not settled it.
- **Bosses** (js/data/bosses.js, modifiers in applyBossModifiers): `the_reaper` (`inject_death`:
  `bossSchedule`'s opening call places the first, then one every 45s, `hmSpawnRandom`; the cards
  the scythe takes cost half their rank in seconds, `deathBossSeconds`) and `the_plague`
  (`inject_pestilence`: `hmSpawnCorners`, then one a minute). `purgeStonesFromDeck` also drops a
  temp curse card. `anvilCrushable` refuses a horseman, so they never take each other.
- **Severance Package** (legendary Trick `severance_package`, `BAL.severance_package`, unlocks with a
  won run): `severanceTap(r, c)` runs in `onCardTap` ahead of the cardCan gate with its own
  double-tap timer; spends the stock, `pierceRoute`, `removeAndFall('discard')`. With it in the
  tray a double-tap no longer lifts a stone for a swap.
- **The discard look is Fling** (`CARD_ANIM_DEFAULT.discard`, js/card-anims.js): a short lift
  toward the top of the board, then flung down hard and out of the bottom, 300ms. Sink stays in
  the lab.
Measured in headless Chromium at 1440x820 and 420x900: a Death card facing right flew from (1,1)
to (1,3) taking the two cards on the way to the played pile (+2), fixed, a new direction and a
fresh 30s; two cards below it discarded, it stayed at (1,3) and the column fell past it; its face
read the arrow, the bar at 0.1 and the jitter class in the last 5s. Famine at 0 took a swap; a
real double-tap-and-tap swap moved it and reset its clock (29). Pestilence with a neighbour still
for 20s infected it (2 on the board, 1 temp) and at its moment changed places with a neighbour.
Severance Package by real clicks discarded a Pestilence card and a War stone for 1 swap + 1
discard each and refused with no swaps. THE REAPER opened with one Death card (temp) and a forced
flight over a 2 and a 3 cost 3s. The fling's leaving cards rose 27px then dropped. No page errors.

## r726 - Pestilence is played to hold it off; every horseman in the debuff places; THE SHORTAGE (owner)
- **Pestilence, option (c)** (js/horsemen.js): `_hmT` counts to its next spread (`HM.pest.spread`
  30s; `pestSpread`: a random neighbour to the played pile, a temp Pestilence in its cell, cap
  `HM.pest.max`), `_hmMove` to its next move (`HM.pest.swap` 15s, `pestMove`), `_hmSpread` since
  its last spread (`HM.pest.life` 65s, then `pestLeave`). **Playing it resets `_hmT`**: `cardCan`
  lets a `pest` card be SELECTED, `getReachable` lets a selectable stone through, it takes no
  Selection Size slot (`selCountForCap`, js/hand-detect.js, read at both add sites in input.js),
  `findBestHand` drops it before detection (so the preview and the hand never see it), and
  `playHand` pulls it out of `selected` before the minimum check (`_pestSel`), gives it back on
  a refused play, and hands it to `pestPlayed` once the hand commits. It is never in `playedCells`
  or `toRemove`, so it stays on the grid. The r723 "sat still beside it" watch is gone.
- **The debuff places hand out horsemen**: the Balance Sheet's curse tile (a random horseman curse
  card into the deck, `addCurseCardsToDeck(1, kind)`), the Mystery's bad roll, Pairs' penalty A
  (its tile draws the pixel icon; penalty B reads War). The card curses (Leaden / Taxing / Snared)
  are offered nowhere now; `cardCurses` and the Cleanse tile's lift stay for saved runs. The
  Cleanse tile removes a curse card first (`clearOneCurseCard`, js/boss.js) and is offered while
  the deck holds one.
- **THE SHORTAGE** (boss `the_shortage`, `inject_famine`): one Famine card at the start, another every
  45s. `hmSpawnRandom` / `hmSpawnCorners` retry every 400ms (20 tries) while the board is busy, so a
  boss's opening card is not lost to a fall.
Measured in headless Chromium at 1440x820 and 420x900 by real clicks: Q, Pestilence, Q, Q tapped in
a row selected all four (Selection Size 3), the label read SET OF 3, PLAY scored 270 and the
Pestilence card stayed with its clock back at 30; at 0 it spread (2 on the board, 1 temp); at its
move it changed cells; at 65s unspread it left to the played pile with the audit matched; THE
SHORTAGE opened with one temp Famine card; the Cleanse tile removed a curse card. Golden: all match.


## r727 - difficulty tiers (`js/difficulty.js`, owner)
DIFFICULTY.md is the write-up. `DIFF_TIERS` (four rows, takes six): Settings -> Run -> Difficulty
and dev -> Change the game now set `lethe.difficulty.v1` (stored only off tier 1) for the NEXT
run; `startGame` copies it into `runDifficulty` (SAVE_VARS), and **every reader asks
`difficultyTier()`**. Each tier keeps the ones below it. 1 ENTRY LEVEL: a deck horseman leaves
after 4 rounds on the grid; swaps and discards cost no time. 2 SENIOR: 6 rounds; a swap 3s, a
discard 5s FLAT. 3 EXECUTIVE: horsemen stay until removed; every round 30s shorter. 4 C-SUITE:
the last boss is THE FOUR HORSEMEN.
- **The swap and discard seconds are the tier's** (`swapSecondsBase()` / `discardSecondsBase()`;
  `BAL._resources.swap_seconds` and `discard_seconds_per_card` are gone). The five sites (doSwap,
  doDiscard, the Time pop-up, the held stack, the walkthrough's `tutCostLine`) read them; a
  discard is one flat charge whatever the count (a discard of Fodder alone pays nothing). Steady
  Hand is `BAL.steady_hand.swap_mult` (2) x the base, Spoiled `BAL.hoarder.discard_mult` (2) x;
  Free Swaps / Free Discards are banned from offers where the base is 0 (`difficultyOfferBanned`,
  in `survivalEntityBanned`). The first two discards of a round are still free of time
  (`freeDiscardsLeft`), and Flow still halves (`FLOW_INTERACT_TIME_MULT`).
- **The 30s cut is inside `modeRoundDuration()`** (not Flow, not Crunch), so round 1, later rounds
  (`startingTimeSeconds`), the clock bar and the Time pop-up agree; Flow's is in
  `flowSessionSeconds()`; a boss window takes it in `triggerBoss` (not Flow / Crunch).
- **Horsemen rounds** (js/horsemen.js): `hmSeen` (id -> 1) is marked by the tick and every render
  for a non-temp horseman on the board; `hmRoundsSettle()` (from `triggerLevelUp`) adds the round
  to `hmRounds` (id -> n) and `hmRemoveById` takes a card at the limit out of the piles or the
  board (`expectedDeckTotal--`, "Death leaves the deck"). Both in SAVE_VARS, reset in startGame.
  The face prints rounds left top-left (`.hm-left`) when finite.
- **THE FOUR HORSEMEN** (`the_four_horsemen`, `final: true`, modifier `inject_horsemen` ->
  `hmSpawnAll`: a temp War stone `hmSpawnWar` plus Death, Famine, Pestilence). Never in the bag
  (both bag fills filter `final`). `difficultyFinalBossDue(n)` says whether boss / quarter n is
  the run's last (not Endless); `drawActBoss` and `peekNextActBoss` (Classic, the Schedule),
  `mapDrawReviewPresets` (every seat of Q4's review row) and `flowTriggerBoss` (boss 4) read it.
- The finale's header and the run history carry the tier (`difficultyName()`, `entry.difficulty`).
Measured in headless Chromium at 1440x820 and 420x900 by real calls: tier 1 pop-up 0s / 0s, a
discard and a swap took 0s, Free Swaps / Free Discards banned; a Death card in the deck read 4,
then 3, a round in the pile did not count, left after its 4th round with the audit matched; tier 2
pop-up 3s / 5s, the third discard of a round (3 cards) took 5s, a swap 3s, Steady Hand / Spoiled
quoted 6s / 10s; tier 3 round 1 opened at 150, Flow's session at 270; tier 4 Advance Notice named
THE FOUR HORSEMEN for Q4 only, Q4 drew it, PROCEED put a War stone, Death, Famine and Pestilence on
the grid; Flow's boss 4 was it. Golden: all match. No page errors.

## r728 - the skip keys belong to their screens; five payout coins (owner)
- **One skip key** (`css/screen-skip.css`, `skipKeyHTML(label, bar)` in js/labels.js): the scoring
  preview's SPEED UP / SKIP (`#dnc-ff`) and the payout's SKIP (`#po-ff`) are the same small key printed
  on the glass in its screen's phosphor (`--sk`: amber on the preview, cyan on the payout), VT323, stepped
  pixel corners, pixel triangles drawn as rects (a ▶ turns into an emoji on a phone). Idle outlined,
  SPEED UP taken lit solid, done faint. **Placement rule: the right end of its screen's header line**,
  inset by the header's margin: the preview's hand-name band (landscape), the payout's title tile
  (moved into it; the title is left-aligned now so the subtitle cannot run under the key). On a phone
  the preview has no header line (its name is centred under the cards), so `dncMountFF` mounts the key
  on `#hand-preview-area` in its free top-left corner (the Knacks toggle has the top right) and
  `dncStageClear` removes it from there. The payout's key hides once Valued. shows (`.ss-gone`).
- **Payout coins** (`js/coin-sounds.js`, Settings -> Audio -> Payout coin, `SETTINGS.payoutCoin`):
  `PAYOUT_COINS` pack (the sound pack's coin, what played before), arcade (8-bit pickup), register
  (Ka-ching), stack (Coin stack), chip (Credit chip, default), jar (Tip jar), built from js/audio-dsp.js.
  Only the payout count-up plays them: `sfxPayoutCoin(k, n)` (catalog `payout_coin`, event bus,
  `D_FREQUENT` 0.20) with k the sound's place in its line and n the line's sounds; the new coins climb a
  pentatonic step a sound and the line's last rings longer. Each has a `level` so it sits within about
  1.5 dB of the pack coin over its first 300ms (measured offline). A choice in Settings plays the coin
  (only inside a user gesture, `navigator.userActivation`). **`coin-preview.html`** loads the real
  js/audio-dsp.js and js/coin-sounds.js (the pack coin is a copy of `vgCoin`): one coin or a whole
  payout (Interest, Early Finish Bonus, Unspent at the game's own `payoutCoinMs` / `coinStride`), three
  sizes, volume. Published for the owner as an artifact.
Measured in headless Chromium at 1440x820 and 420x900 by real clicks and taps: SPEED UP then SKIP on a
hand (pace 1.1 -> 2.2, the blast), SKIP on the payout (Valued. 0.1-0.3s later, key hidden); the keys sit
level with the hand name / the payout title in console and pit, and the phone key clears the cards;
all six coins play through the wrapper with no warnings; no page errors, no drift.


## r729 - the winning hand waits; the odometer rests on whole digits (owner)
- **The winning hand is not added to SCORE until its own climb** (js/score-rise.js): playHand's two
  goal branches call `scoreRiseHold(scoreBeforeHand)`, which caps the rising score at the total
  before that hand (`rise.cap`, `riseGoal()`); hands still rolling land there and the box holds,
  owned, until the goal hand's dance reaches its SCORE climb and calls `scoreRiseYield(scoreBefore)`
  (js/score-dance.js), which hands the box back at that number for the climb to write. With nothing
  rolling the hold hands back at once. A cut dance still snaps to the whole total.
- **A wheel only rests on a whole digit.** The higher wheels turned over the last tenth of the WHOLE
  number below them (the thousands wheel sat half way for 100 points of roll); now a wheel turns only
  on the carry, while every wheel below it reads 9. A units step slower than `RISE_SPIN_MS` (33ms)
  rolls in its last `RISE_ROLL_MS` (90, at most 60% of the step), eased, and sits whole for the rest;
  faster steps spin. The target is rounded, so a roll never lands between digits.
Measured in headless Chromium at 1440x820 and 420x900: a 3-point roll showed a half digit for at most
50ms at a time (was 717ms), 9 points 67ms (was 1,000ms); a winning hand played behind another held the
box at 260 until its climb (was 270 within 0.9s of PLAY); a winning first hand stayed at 0 until its
climb and the round went to the interlude; no page errors.

## r730 - Records in the console look; the Hands tab by family; Owned has two views (owner)
- **The whole panel is amber glass** (css/records.css rewritten): VT323, the board screens' glass
  and colours (`--am*`, the event lab's phosphors as `--r-*`, scoped to `#records-panel`), tabs and
  toggles as wireframe keys, stat boxes, pixel-square bars, `[+]` folds. No tab icons. The screen
  door already lists `#records-overlay`. Class names are unchanged, so every tab took the look.
- **Hands** (js/records.js, `recordsRenderHands`), when the scoring model is the card ladder with
  double scaling (`recHandLadderOn`; any other dev model keeps the old table,
  `recordsRenderHandsTable`). **SCORE** (`recordsHandsScore`): one example hand per family
  (`REC_FAMILIES`: 7 7 7 K K..., 5 6 7 8 9..., hearts), max(5, Hand Size) cards, real faces from
  `renderCardAppearance` on made-up cards (`rec-x-` ids, no store has them), cards past the Hand
  Size dimmed; under each card the mult it pays (place + `nsFamStep`) and its bonus pips
  (`nsFamPips`); on the right plays this run and two square bars to the next mult step and pip.
  **FOCUS** (`recordsHandsFocus`): every hand type as a small hand (`REC_HAND_EX`) with
  `HAND_FOCUS` as squares and a figure, grouped SETS / RUNS / FLUSHES / BOTH, hands over the Hand
  Size or not unlocked folded under BIGGER AND LOCKED HANDS. Names are the preview's
  (`recHandWord`, from `HAND_LABEL`). **HAND FILES** (`recordsHandFiles`): one fold per hand: size
  and families, Focus (and half the speed bonus), plays this run (`crHandPlays`), what it needs,
  unlock paths, and the owned Tricks / Knacks whose words name it (`recHandMentions`: longer hand
  names are taken out first, so "Flush" does not find "Straight Flush").
- Facts the tab states (checked in code): a same-suit run credits both families' play counts,
  every card scores twice, and it takes the BETTER family's step and pips, not the sum
  (`nsHandGrowth`); its Focus is the run's alone (`generateHandFocus` reads the primary hand).
- **Owned** (`recordsRenderPersonnel`): VIEW List / Tray (`recOwnedView`, `lethe.recOwnedView.v1`,
  stored only when 'tray'). List: the object 96 x 92 on the left (`entityTileHTML` with the id, so
  tier bands and stamp show), name, tag and words on the right. Tray (r731, owner): each object 87 x 82 (r733) on the
  left with its name and tag beside it, the words under both, in a wrapping grid. The tile is pulled
  left by its drawn inset (`recOwnedAlign`, `--ent-inset`: the floppy's ::before box and the art's
  `--fa-<tier>-bs` width, or the diamond's rect), so the object's left edge is the text's. Both go Tricks, Knacks, Sleights.
Measured in headless Chromium at 1440x820 and 420x900 (Classic, real `openRecords`): every tab,
both Hands views and both Owned views drawn, no element wider than its box, no page errors.

## r734 - SPEED UP and SKIP hold for the whole burst (owner)
A press on the preview's key (r710) now applies to every hand still to score in the burst:
the hands waiting in the queue, hands played into it meanwhile, and the winning hand at the
round's end. `dncCarry` (js/score-dance.js: 1 SPEED UP, 2 SKIP) is set by `dncButtonPress`
and read by `dncCarryApply()` right after each dance mounts its key (pace 2x, the key reads
SKIP; at 2 the hand's beats are cut and it blasts, or fast-forwards with the blast off). It
is cleared by `dncCarryEnd()` when a dance ends with nothing waiting, a goal hand ends, a
dance is cut (`dncFinishAbort`) or the queue is dropped (`dncQueueClear`), so the next lone
hand starts at SPEED UP. Measured in headless Chromium at 1440x820 (click) and 420x900 (tap):
four hands, SPEED UP once: all four at 2x; SPEED UP then SKIP: all four skipped; a winning
hand behind a skipped one skipped too and the round ended; a hand after the burst read
SPEED UP at 1x. No page errors, no timeline drift.
## r728-r732 numbering
Two sessions shipped r728 in parallel: main's r728-r731 (the skip keys, payout coins, the odometer,
Records) and the difficulty branch's r728 (below). The merge that joined them is r732.
## r728 (difficulty branch) - eight difficulty tiers, chosen on the mode cards (owner)
DIFFICULTY.md is the write-up; r727's four-tier table and Settings row are superseded. `DIFF_TIERS`
(js/difficulty.js) has eight rows: INTERN (no modifiers), ENTRY LEVEL (a starting curse card that
goes after 4 draws; swaps 3s, discards 5s), SPECIALIST (rounds / Flow's quarters start 30s shorter),
MIDDLE MANAGER (forced penalty picks), SENIOR MANAGER (6 draws; 6s / 9s), EXECUTIVE (penalties all
permanent, the serious ones x2; Flow's chance of 2+ rewards 10 points lower), C-SUITE (the card lasts
until removed; goals x1.15), THE BOARD (goals x1.3; THE FOUR HORSEMEN). Each tier keeps the ones below.
- **Per mode, on the card** (`modeDiffHTML` / `modeDiffBind`, js/menu.js; `.mode-card-diff`): sideways
  keys, `$` x tier, the name, `difficultySay(tier, modeId)` (Flow's wording where it differs: `sayFlow`,
  `flowExtra`). Store `lethe.difficulty.v2` { modeId: tier }, `lethe.difficultyMax.v1` { modeId: highest
  unlocked }; a won run (`difficultyOnWin`, from onGameWin, not in tours / test drives) unlocks the next
  tier for its mode; the right key dims at the max and a tap on it says what to win. The carousel's
  'picker' card is `custom`. Dev -> Change the game now: a select that sets and unlocks every mode
  (`difficultySetAll`) and an Unlock-every-tier button.
- **The starting curse card**: `difficultyRunSetup()` at the end of startGame adds a random horseman
  to the deck (`addCurseCardsToDeck(1)`). **Draws** (js/horsemen.js): `hmRoundsNote` counts a draw
  the first time the board sees a deck horseman since it last left the board (`hmSeen`), the tick's
  `hmRoundsSettle(false)` drops the mark once the card is off the board and removes a card at the
  limit (`difficultyHorsemanDraws`), `triggerLevelUp` calls `hmRoundsSettle(true)`. The face shows
  draws left, this one included.
- **Gone (owner):** the two free discards a round (`freeDiscardsLeft` 0 everywhere, the branch in
  doDiscard removed) and Flow's half rate (`FLOW_INTERACT_TIME_MULT` 1).
- **The penalty table is one function**: `rewardDebuffList()` (js/reward-grid.js, the block that
  lived inside `_generateRewardContent`; `REWARD_LUCK_STEPS` / `rewardLuckAmt` / `rewardLuckTier`
  with it). Rows carry `perm` and now `serious`; at a harsh tier only permanent rows are returned
  with the serious ones at double weight. The two discard rows read as flat costs.
- **The forced penalty pick** (`openPenaltyPick(done)`, js/difficulty.js): three weighted rows from
  that table as pick tiles (`label` / `rarity: 'penalty'` -> `.gp-penalty`, red; `gridPickTileHTML`),
  no onSkip and no actions, so the DISCARD key reads nothing (`gridPickTakeButtons`). Flow: a `penalty`
  row in `FLOWR_KINDS` (out of `FLOWR_KIND_IDS`), appended to the level-up queue by
  `difficultyPenaltyStepRolled()` (15%) in `flowrMaybeStart`, shown by `flowrShowStep`. The Schedule:
  `mapAfterLevel` wraps the pick of three's `done` in `difficultyPenaltyMaybe` (20%). Classic: none.
- **Goals**: `difficultyGoalMult()` inside `classicGoalForLevel`, `mapGoalForLevel` and
  `survivalGoalForLevel` (after the Endless term). Flow's multi cut: `flowrMultiChance` subtracts
  `difficultyMultiCut()` / 100 from p.
Measured in headless Chromium at 1440x820 and 420x900: the Classic card stepped $ -> $$ -> $$$ and
refused $$$$ with "Win a run at SPECIALIST to unlock MIDDLE MANAGER", the store read {normal:3}, the
Flow card at tier 3 said quarter and at tier 6 added the rewards line; a tier 2 Classic run started
with a Death card in the deck, pop-up 3s / 5s, the first discard took 5s and a swap 3s; the card read
4, 3, 2, 1 across four draws (a tick with it still on the board added nothing) and left the run with
the deck audit matched; tier 5 quoted 6s / 9s and 6 draws; tier 6 returned 11 penalty rows, all
permanent, the seven serious ones doubled; tier 7 goal 5 4,500 -> 5,000, tier 8 6,000 and the final
boss due at Q4; a win at tier 2 unlocked 3 for Flow; the forced pick by real clicks took -5s Round
Cap and closed; a real Flow level-up at tier 4 queued [tricks, penalty], the PENALTY step opened on
the location screen, a penalty applied, and level 2 dealt with the clock running; tier 4 Flow rolled
the step 15.0% over 2,000 draws, tier 6 Flow p 0.67 -> 0.57. Golden: all match. No page errors.
## r730 - STACKED: the whole deck on the board, nothing falls (`js/stack-mode.js`, `css/stack-mode.css`, owner)
Mode id `stacks`, flag `stacked: true` (`stackedActive()`); `js/stacked.js` is the r685 KNACK, a
different thing. The carousel card's PLAY opens a one-question start screen on the picker overlay
(`stkOpenStart`: no clock / 5:00, `stkTimed` in SAVE_VARS), then `stkStart`.
- **The deal:** `initGridData` fills the 5x5 as usual and `stkDealRest` (from startGame and
  showLevelUpScreen) deals the rest of the draw pile under the surface cards, round robin, so
  the stacks differ by one at most (56 cards: a row of 3, the rest 2). **The stacks belong to the
  CELLS** (`stkCells[r][c]`, nearest first, SAVE_VARS), not to the surface card: a boss dropping a
  horseman on a cell, a Magnet pull or a Death flight write gridData directly and would have
  taken a card-borne stack out of the run. `stkOnSwap` (doSwap) moves two cells' stacks; `stkSweep`
  (the round-end sweep) banks every under-card to the played pile; `everyDeckCard` and
  `gridCardCount` read them. The draw pile is empty for the round; `discardToDrawPile` sends a
  discard to the played pile here, so nothing comes back before the next deal.
- **No fall:** `removeAndFall` branches to `stkAfterRemove` after the leaving animations: the
  card beneath each removed cell surfaces in place (`stkTakeOver`), rises from its strip, the
  tail runs (`_fallTail`) and the end check is scheduled. No `falling` lock is taken.
- **Look:** one `.stk-peek` element per under-card, a full face from `renderCardAppearance`,
  a DIRECT CHILD of #grid with a negative z-index (#grid `isolation: isolate` in this mode), stepped
  3px down and right at rest (`stkPaint`, from render's tail); the surface card lists what is
  beneath it on its lower edge (`.stk-list`, from `stkPeekHTML(card, r, c)` inside
  renderCardAppearance; hidden off the board). **Hover** fans the stack (`stkFanOpen`, 110ms): each
  face slides `STK_FAN_DOWN` (0.8) card heights down, up when the board has no room below, over
  the neighbours; a preview only (pointer-events none), it closes when the pointer is over
  anything else. **The wheel over a stack cycles it** (`stkCycle`: down brings the next card up and
  sends the surface to the back). **Touch:** a long press (`STK_PRESS_MS` 500) fans it
  (`#grid.stk-touchfan`, the faces take taps) and a tap on a face brings it up (`stkSurface`).
  Surfacing is free and lets the cell's selection go.
- **The round ends when no hand is left** (`stkCheckEnd`, scheduled after every play, discard,
  swap and round start, waiting for a quiet board): `stkAnyHand` says whether any two touching
  cells can show one rank, any connected three a run of 3, or any connected five one suit, over
  every card each cell can present (every larger hand contains one of those); then, with no hand,
  a discard that could reveal a card (stock left and a stack somewhere) or a single swap that would
  make a hand (`stkAnySwapMakesHand`) keeps the round open with a printed line; otherwise
  `onRoundEnd` (a missed goal is the run, as Classic's clock-out). High Card is never live
  (`minSelectionBinds` is false), so this is the whole test.
- **Limits** pinned in `stkSetupRun`: 5x5, Selection 5, 4 swaps, 4 discards, Starting Time 300,
  every max = current, so no tile, shop row or Limit Break offers them. `scoringModel 'classic'`
  (the table prices the hand type). **No Focus:** `addFocus` returns, the gauge is hidden
  (`#stage.stk-nofocus`), entities tagged `focus` are banned (`stkEntityBanned`, from
  `survivalEntityBanned`), plus `STK_BANNED` (Card Counter, Keeper, Fresh Start, Backfill, Tempo,
  the Reserve, Quick Draw, Expanse...). **Untimed** (`stkUntimed()`): `modeHasNoRoundClock` is true
  (the clock ticks for the entities that read it, never ends the round), the clock is hidden
  (`#stage.stk-noclock`, back during a boss: that window still ends the round), `earlyFinishCredits`
  is 0, clock / pause / time entities are banned, the Starting Time reward tile is dropped. Timed:
  `PICKER_CLOCK_SECONDS.stacked` 300 through `clock: 'stacked'`; swaps and discards cost no time
  (`timeIsCurrency: false`). **Rewards** are Classic's (`actStructure`), card buffs x3 in the
  reward table (`stkRewardCats`). No challenge cards (`crModeHasCards` false). No walkthrough.
- Measured in headless Chromium at 1440x820 (and a 420x900 touch page): 56 cards dealt as stacks,
  audit 56/56 through a play, a discard, a whole-stack swap, a goal, the sweep, the redeal at
  level 2 and a save / continue; the fan opens on hover (faces 99px apart at 125px tall), the wheel
  cycled K♠ -> A♠, a Pair played and both cards beneath surfaced with no fall; a dead board with no
  stock ended the run; the untimed clock at 0 ended nothing; a long press fanned on touch and a tap
  on a face surfaced it. Known: the DECK AUDIT transient right after `discardToPlayed` (the card is
  still in gridData) is pre-existing and prints in Classic too.
- **Open (owner):** the daily (one seeded grid, two non-resource Tricks, a score against the best
  possible); Focus as a streak counter; whether an untimed boss should keep its window; a "cards
  left" readout. (In-stack multi-select became the pull, r731.)

## r731 - STACKED: the pull (owner)
The cards under a selected cell join the hand when that makes a better hand. You still pick cells
(two at least); the hand finder tries every set of cards under them and keeps the set with the
highest total hand value (`handWorth` over the components: a Full House over a Two Pair, under a
Four of a Kind), fewest pulled on a tie, never past the Selection Size, and only when it beats the
surface cards alone. Built on the dual-rank machinery: a pulled card counts like a second rank in
the shape and scores as a pass of its own, where a dual card's ghost pays no pips.
- **The search** (`stkPullSearch`, js/stack-mode.js) is `handComponentsFor`'s front in this mode
  (`_stkSearching` guards the re-entry): per cell the subsets of its relevant under-cards (a rank in
  the hand, within two of one, or the suit every surface card shares; `_stkRelevant`), odometer over
  the cells, at most `STK_PULL_MAX_COMBOS` (160) combos (past that, one card a cell), the choice
  cached per selection and stacks (`_stkChoice`) and left in **`stkIn`** (cell key -> cards) for
  everything downstream. `_compKey` carries the stack and the pull (`stkKeyPart`), so the memo is
  honest. Readers: `_handShape` appends `stkInCells(cells)` to the cards (one more rank each, one
  more run slot, size +1), `flushOverlayFor` counts a pulled card of the suit and keeps a cell with a
  pulled card of another suit out of that suit's flush, and `rankHandForGroup` lets ONE cell be a
  group when it has pulled cards (four 9s in a stack are a Four of a Kind, the cell beside it the
  kicker).
- **Scoring (superseded by r737):** a pulled card was an extra pass at the surface cell with no
  ledger card of its own, invisible to hand-level Tricks and absent from the preview.
- **Commit:** `stkCommit(handCells)` at `handsPlayed++`: the pulled cards leave their stacks to the
  played pile; the surface leaves as before. **Look:** the surface card's list lights the pulled
  chips (`.stk-list b.in`, gold) and their faces lift a step with a gold edge (`.stk-peek.stk-in`).
- **The end check** counts the pull: a pair inside one stack beside any live cell, a run of 3 from
  the union of two touching stacks or a cell and two neighbours.
- `_handShape` skips a null card (the unlock counter re-reads a hand's cells after a fully pulled
  stack has emptied them; a crash the one-card board never showed because a cell always refilled).
Measured in headless Chromium at 1440x820 on crafted stacks (dev mode on): 5♠/5♥ beside 10♣/10♦ read
TWO PAIR with both under-cards lit and lifted, played for 180 (the preview's figure), both stacks
emptied, the four cards in the played pile, audit 56/56, no timeline drift; 7♠/7♥/7♦ beside K♣/K♦
FULL HOUSE (3 pulled); 9♠/9♥/9♦/9♣ beside 2♣/2♦ FOUR OF A KIND with the 2 a kicker (670 against the
Full House's 380); 2♠/J♠, 9♠/Q♠/3♥, K♠ a FLUSH with the 3♥ left down; 4♣/J♦ beside 8♥/Q♣ no hand.
The golden test's 838 cases match (Classic scoring untouched).

## r737 - STACKED: a pulled card is a cell of the hand (owner)
Owner: Tricks must read the pulled cards, and each pulled card is a card of its own in the preview.
- **The pulled cell** (`js/hand-detect.js`): a card pulled from under a surface card rides in the
  hand's cell list as `[r, c, card]`, the surface cell's position with the card as a third element.
  `cellCard(cell)` is the one card read (`cell[2]`, else `gridData[r][c]`) and `cellKey(cell)` the
  one per-cell key (`r-c~id` for a pulled cell), so a surface card and the card from under it never
  collide in `retrigByKey`, `_ladPos`, `_lastRetrigByCell`, the Eye / Ripple / Encore sets or the
  hand's claimed-cell sets. Position tests still read r and c, so the cell's position Tricks (On the
  Edge, Lie Down, line marks, corners) apply to a pulled card as to the card above it. `[...cell]`
  and `slice()` keep the third element; a rebuilt `[r, c]` drops it. **`cardAt` was taken** (js/input.js,
  an element helper): one global scope, so the name is `cellCard`.
- **The search** (`stkPullSearch`, js/stack-mode.js) builds the augmented list per choice
  (`_stkAugment`: each pulled cell right after its surface cell) and runs `handComponentsFor` on
  it; the front in `handComponentsFor` only searches a list with no pulled cell, and the answer
  carries `cells`, which `findBestHand` plays as `handCells`. `selected` and `toRemove` stay the
  surface cells; `stkIn` is the look only (the lit chips, written for the current selection).
- **Every reader of a hand's cells goes through `cellCard`**: calcScore (`cards`, `_handCards`,
  Summit, Ripple, the ladder numbering, the Queen count, the three forced-fire loops),
  generateHandFocus and playHand's per-card payouts (time, credits, Focus, Buried Treasure, curses,
  First Fruits, Rare Bloom, the King / Queen effects, Undue Influence, Nines), `scalingCount`'s
  cells, `unlockNoteHand`, `crOnHand`, the flush overlay, `canBeOrderedRun`. The r731 over-pass in
  the card loop is gone: a pulled cell is scored by the ordinary loop, with its own ledger card.
- **The preview**: `previewCells` is `handCells`, so each pulled card has a slot, a beat and its
  plates. `dncGridCardEl(gridEl, card)` finds the board element to fly from: the grid card, or the
  pulled card's peek (`stkFlyEl`). `stkCommit` marks the peek `.stk-flying` (stkPaint leaves it
  alone and drops it once flown, or after `STK_FLY_KEEP_MS`), so the copy rises from under the
  surface card. A queued hand's strip and flights use the hand's cells too (`entry.shown`, `_q.cards`
  keyed by `cellKey`). Off the board the surface card's list is hidden.
Measured in headless Chromium at 1440x820 and 420x900 on crafted stacks (dev mode on): the same
hands and scores as r731 (Two Pair 180, Full House 430, Four of a Kind 670 with the 2 a kicker,
Flush 847 now read FLUSH OF 5 + RUN OF 3, since the pulled J Q and the K are a run); with three 9s
pulled under a 9♠: Rainbow fired 4 times (670 -> 1,639), Lie Down paid the one-row hand (5,278),
On the Edge paid each card at the edge cell (1,090), Encore replayed all four 9s (keys `2-0`,
`2-0~31`...); a played Two Pair showed four preview cards (5 5 10 10) and five copies flew for the
Full House (two from the grid, three from the peeks, seen rising from under the 7♠ and K♣); two
hands queued with pulls built 5-slot strips; a goal hand with pulls ended the round; audit 56/56
throughout, no timeline drift, no page errors. Golden: 838 cases match.

## r738 - one plate per card; the payout in console; the phone's level; drags over landing cards (owner)
- **The pip plate read "+1"** (js/score-dance.js): every event in a card's beat flies from the
  card on the same frames, so the card's pips, a +pips buff (billed as `sapling`, no tray tile)
  and double scaling's `_nsPips` (+1 a card per 15 family plays) sat on top of each other and the
  last one drawn hid the rest. Adds with no tray tile of their own now share ONE plate per chip
  reading their sum, up to the next multiply on that chip; the values still apply one by one
  (`plan` in the beat, `fireEvent`'s `plate` argument). Measured: Q with +5 and +4 scaling flies
  "+19" (was "+10" under "+5" under "+4"); mult "+9" for ladder + scaling. No drift; golden matches.
- **Payout and Contributions in console mode** (`css/payout-console.css`, loads after
  css/screen-skip.css): the board box is the amber glass, "> PAYOUT" over the statement line,
  tabs as keys (the open one lit), each money line a wireframe box with its name on the border,
  TOTAL in the double box, VALUED. lit solid, the SKIP key amber. Contributions is a double box of
  rows with dotted leaders, figures in phosphors (pips sky, mult coral, credits gold, effects
  green); Flow's breakdown on the pick (`#sv-pick-contrib`) wears the same rows. Pit look unchanged.
- **Phone: L and Q** (`#run-progress-pt .rp-top`): `L<level>` on the left, the quarter
  right-justified (`.rp-lnum`, written by `updateRunProgressUI`).
- **Drag to play over falling cards** (js/input.js `cellAtPoint`): a card in the air is drawn
  above its cell, so a drag started or carried over landing cards found no element under the
  finger and selected nothing. While a fall runs, the pointerdown falls back to the cell layout
  and the drag reads the layout first. Measured on a 420x900 touch page, drags timed to start
  mid-fall: 6 of 8 played before, 17 of 18 after (the miss was the five-hands-scoring cap).

## r739 - the owner's Sleight triage (the Sleight Triage page; `js/sleight-roles.js`)
Numbers, sentences and ladders are BAL / DESC_TEMPLATES / IMPROVE_PLAN (one block each, tagged
r739); behaviour that is new lives in js/sleight-roles.js (loads after js/office-sleights.js).
- **Every Sleight improvement refills it** (`sleightRefillAll`, from `improveEntity`; replaces
  r647's `sleightTierCharges`). A ladder that names charges keeps them in BAL `charges`.
- **Play only / Discard only / Fixed** (`sleightOnly(card)`, `SLEIGHT_ONLY_WORDS`): the word on a
  Sleight that can no longer do everything. Play only = r341's `_inert`; Discard only = `_only:
  'discard'` (cardCan lets it be selected and discarded, `sleightOnlyRefusePlay` in playHand);
  Fixed = the aim Sleights. The sentences use the words; the old "Inert: it cannot be swapped or
  discarded, only played" is gone from the Sleights this pass touched.
- **Role change** (`sleightRoleChange(id)`, IMPROVE_HOOKS at tier 5): In Your Face, Fight the Power,
  Wanderer and The Ringer leave the run at their 5th improvement as a Knack (`<id>_k`, `roleOnly`,
  v6, never offered: `knackOfferable` at every KNACK_POOL offer site, `survivalEntityBanned`).
  Their code asks `hasKnack('<id>_k')` beside the board check.
- **Cut** (`retired: true`, `sleightOfferable` refuses it; rows kept for saved runs): Governor,
  Lightning Rod, Shift Swap, Time Clock (Spectrum skips the retired fixtures). **Syncopation is a
  Knack** (same id): a hand of a different FAMILY than the one before pauses the clock 3s.
- **New:** Sequencer (rare, double-tap: temp cards running up from a neighbour's rank replace its
  column, then the next; v4 they take its suit), Trickle Charge and Perpetual Motion (rare Knacks,
  `sleightChargeSpent(card)` is called wherever a charge is spent; Perpetual Motion also rolls per
  replay in scalingCount and per pause / rewind), Recycler as an offered Sleight (names a hand on
  landing, `_recHand`; scoring it beside it gives `recyclerFreeLeft` free swaps / discards, in
  SAVE_VARS), Theta (was Capacitor, id frozen: banks credits on the grid, Discard only, discard pays).
- **Reworked:** Floater changes on every DRAW (`chgScan`), its form has unlimited charges and the
  Floater's own `_floatLeft` (durable) pays one a draw. Lockbox is offered again (double-tap: bought
  cards + `BAL.lockbox.temp` buffed temp cards, `perm` permanent at v6; leaves after 90s). Dealer's
  Choice places free like the Reserve (mode 'dealer'). Keeper keeps the cards to start; v2 cards or
  Sleights, v3 everything or nothing too (`keeperModesAllowed`; 'none' redeals), v4 no longer Play
  only, v5 pays 1 credit a kept card (a plate at the round's end, not a payout line yet), v6
  improves a random Sleight on the grid (`keeperRoundEnd`). Legacy is x PIPS (v6 adds the same x
  mult). Logistics spends a charge per swap. Fresh Start improves twice (free, then the played pile).
  Reflect / Soul Mirror take a second arrow at v6 (`aimTargetCells`, `aimArrowHTML`); Soul Mirror
  costs seconds when its rank scores (`soulMirrorCharge`). The Queen's v6 gives every card royal
  reach (`royalReachCells`). Warehouse counts `BAL.warehouse.counts` and at v6 is a wild for sets and
  runs (`warehouseIsWild`, in `countWilds`). Bomb's v6 double-tap raises every card a rank
  (`bombRankUp`). Naturalist's random second buff (`naturalistBonusBuff`). Whetstone also feeds on
  played cards. Slow Burn sold at v6 keeps its Focus (`slowBurnSold`).
- **Held cards cycle** (`dealerCycle`, js/dealers-choice.js): the mouse wheel, or the SWAP key, turns
  any held stack (Dealer's Choice, the Reserve, the Lockbox).
Measured in headless Chromium at 1440x820 and 420x900 (Trick tour, dev mode on): every edited
Sleight's six sentences print with no leftover template; Theta banked 2 in 25s, refused a swap,
paid 2 on DISCARD; a Recycler Pair gave 3 free swaps; Sequencer by double-tap placed 5 6 7 from a 4;
Bomb v6 raised a 5 to a 6; In Your Face v6 became the Knack and left the deck; an improvement
refilled Amplifier 1 -> 6; Keeper cycled cards / sleights / both / none; Dealer's Choice placed free
and turned on SWAP and the wheel; Lockbox v3 opened 4 temp cards; Queen v6 made 16 of 16 cells royal;
a Warehouse v6 made 9 9 + Warehouse a Three of a Kind; Legacy x3 pips 60 -> 180; three real hands
with Legacy and Echo: no drift, no page errors. Golden: 838 cases match.

## r740 - difficulty ladder respaced (owner)
From DIFFICULTY.md's spacing note: tier 3 SPECIALIST is now the forced penalty picks and tier 4
MIDDLE MANAGER the 30s cut (they swapped; the names stay in their places), and tiers 5-8 cost 5s a
swap and 7s a discard (were 6 / 9). `DIFF_TIERS` only; the dev select, the handbook and DIFFICULTY.md
follow.
## r741 - Dexterous: Flow with Sleights as playing cards (`js/dexterous.js`, `css/dexterous.css`, owner)
`MODES.dexterous` carries `flow` + `survival` (every Flow reader holds) plus `dexterous`, read by
`dexterousOn()`. The carousel draws it beside Flow (`MODE_SIBLINGS` in js/progress-unlock.js,
unlocked from a cold install). Three rules, all gated on the flag:
- **Every Sleight is dealt a rank and a suit** when granted (`dexEnsureIdentity` in `grantSleight`,
  the old Tinker bench's `sleightAssignIdentity`; `dexSweepIdentities` from `render()` catches a
  resumed save). Wildcards, aim fixtures and the Spectrum fixtures take none; The Queen keeps her
  rank and takes a suit. It then counts as a card of that rank in hand detection
  (`sleightIsPlayable`) and scores its rank's pips. The board card is drawn as a playing card
  (`dexCardFace`: the ordinary `renderCardAppearance` face plus `.sleight-card.dex-sl`, the icon
  bottom middle, charges bottom left; the dance no longer stands it up). Two random common
  Sleights are shuffled into the deck at the start (`dexGrantStart`, from startGame).
- **Sleights are 4x in every reward roll** (`dexSleightOfferMult`): Flow's chain `sleights` step
  (before the Tricks share splits the rest), the pick of three (`survivalWeightedType`) and the
  shop's shelf roll.
- **A Sleight PLAYED in a hand does its thing as well as scoring** (`dexFireOnPlay`, after
  `fireSleightsOnPlay`): a double_tap effect fires for that hand, an on_discard effect fires as if
  discarded, an on_swap buff lands on every other scored card. Amplifier, Legacy and Siphon are
  read in calcScore (`dexHandMult` / `dexHandPipsX` / `dexHandMultX`, read-only; the charge and
  Siphon's Focus are spent after the hand commits). `DEX_PLAY_OUT` only score: Magnet, Photocopier,
  Logistics Assistant, Keeper, Lockbox, Dealer's Choice, All Hands, Stopwatch, BOGO, Procrastinate,
  Shredder, Sequencer, the Idol. A Discard-only Sleight (r739, Theta) may be played here
  (`sleightOnlyRefusePlay` stands down) and its discard effect fires. The charge is spent with no cell (`consumeSleightCharge(card, -1, -1)`): the hand's own
  removal takes the card, a spent one is dropped by `discardToPlayed`.
Measured in headless Chromium at 1440x820 and 420x900 by real taps: three Kings with Amplifier
(K) scored 270 (mult 6 + 3), charge 5 -> 4, back in the pile as K; Lightning Rod gave both Queens
+10 pips; Legacy x3 pips; Cash Out +10 credits; Siphon x4 and 15 Focus spent; Snooze paused; Bomb
+3 pips on the 13 other cards; Piggy Bank +5 credits. Built on r729, rebased onto r740's Sleight
triage (r739) before landing.

## r743 - dice you watch land (`js/dice-sim.js`, `css/dice.css`, owner)
Kenney's Boardgame Pack dice (CC0, `assets/dice/`, white = a positive face, red = a negative one)
on a CSS cube thrown by a small physics sim: gravity, table and wall bounces, sliding friction,
spin that turns into rolling on each touch, a settle that tips it flat. **The result is decided
first**: the throw is simulated to rest, then the die is turned at the START by the cube rotation
that puts the decided face where it lands, so the flight is pure physics and nothing corrects at
the end. `diceMake(tray, faces, opts)` (a die on a table element; `show` / `roll(value)`),
`diceThrowAt(rect, faces, value, opts)` (a body-level table over a viewport rect; zoom scales its
left / top too, so they are design px). Users: **`evDie`** (Luck Dice, js/event-toys.js) and the
**D6 Trick** (`diceD6Fx` from play-hand.js: a die rolls across the Tricks tray's screen out of its
chip, white for pips, red for mult; console mode's housing hides anything off a screen). Sound
`sfxDiceThrow` (catalog `dice_throw`, Kenney's dieThrow1 as `assets/sfx/dice-throw.mp3`; a coded
fallback in the same file). Cosmetic randomness is fxRandom; reduced motion shows the face at once.
A new die anywhere uses `diceMake`, never its own flicker.

## r744 - the coin flip is physics, with a real coin's sounds (`js/coin-sim.js`, owner)
`evCoin` (js/event-toys.js, every coin event) is thrown by `coinSimulate`: a thin disc in the plane
it turns in (height and depth), gravity, a contact at the rim's lowest corner with a bounce
(`COIN_CFG.rest`), friction and the spin the hit gives it; a rim landing tips, rocks and falls flat
by itself. A hard hit keeps at most `hop` of its speed as a bounce and `spinKeep` of its spin (a
rim landing otherwise hopped as high as the throw). Down and slow, it hands over to a 360ms settle:
the tilt runs round the coin faster as it drops (Euler's disk). **The result is decided first**:
`coinThrowFor(side, from)` simulates throws until one settles on `side` (about 0.07ms each; a
throw that never settles is not used). The drift a throw makes is undone while the coin is in the
air, so it rests where it rests between flips. Sounds (Economy in the sound board): `sfxCoinFlick`
(thumb tick + four inharmonic partials, synthesised), `sfxCoinHit(k)` at every contact the sim
records over `hitMin` (louder for a harder hit, pitch 0.93-1.07, two cuts alternating),
`sfxCoinSettle` at the handover. The hits and rattle are WAV cuts (no mp3 encoder delay) of "Coin
drop" by vinrax (opengameart.org, CC0): assets/sfx/coin-hit-*.wav, coin-settle.wav, credited in
assets/sfx/CREDITS.md and the handbook. They are loaded through `loadSfxBuffer` but are NOT in the
manifest, because the wrapper's file path plays a buffer with no per-hit gain or rate. Reduced
motion shows the face and plays one hit. The sounds replaced: the card shuffle, the coin ping and
two clock ticks.

## r745 - the unlock notice shows a padlock and what was done (owner)
`unlockAnnounce` (js/unlocks.js) prints "UNLOCKED: NAME · Play Pairs 50/50": `unlockMetText(id)` is
the goal's words with the number taken out, then the count as met. A best value or a written goal
prints the goal itself ("Reach Focus x2"), a won run "Win a run", a license "Licensed". The line
leads with a pixel open padlock: `showMessage(..., { svgIcon: 'unlock' })` draws `PT_LINE_ICONS.unlock`
(js/print-toast.js, `.pt-ico`) in the line's ink under the dot-matrix mask; `icon` (the emoji) is
what the plate toast and the drawer print.

## r746 - cards land in the preview with no bounce; Reels is the default blast (owner)
- **Pinball** (`CARD_FLY_LOOKS.pinball`, js/card-anims.js, the default fly look) is the hop and the
  flight only: the overshoot and settle at the end (scale .95, then 1.02, then rest; the last 26%)
  is gone, so `CARD_FLY_MUL.pinball` is 0.9 (was 1.2) and the dance's beats wait that much less.
  The slot's own landing pop (`reveal` in `flyGridCardToSlot`, scale .82 -> 1 over 150ms) is gone too.
- **`BLAST_DEFAULT` is `reels`** (js/score-blast.js; was beats5). The store is overrides only, so a
  browser with no choice stored plays Reels; one that picked another look keeps it.

## r747 - dealt cards fall at their drawn size (owner)
The round-start deal (`startNewRoundDealAnims`, js/level-up.js: every mode's deal, Flow's and Shuffle
Up's included) built each copy with `buildCardAnimEl` (the drawn size since r659) and then rewrote
its whole inline style at the CELL's size (`CARD_W` x `CARD_H`), so every dealt card fell wide (desktop
71 x 82 against a 63 x 82 card) or tall (phone 66 x 97 against 66 x 87) and snapped when render()
drew the board. The cssText line is gone. **A card copy is sized by `buildCardAnimEl`, never by
`CARD_W` / `CARD_H`**: since r641 those are the cell, not the card. Cell-sized boxes elsewhere
(reward tiles, the shop's labels, Poker Squares, Guided) are tiles, not card copies.
## r748 - protocols: Standard, Dexterous and Precision in Flow and the Schedule (`js/protocols.js`, owner)
- **Mode, then protocol.** PLAY on the Flow or Schedule card opens the protocol screen (`protoOpen`, the
  picker overlay, `css/protocols.css`): three options, the chosen one's rules, its difficulty keys. The run's
  `ACTIVE_MODE` is `protocolMode(base, id)`: the MODES entry itself for Standard, else a copy with
  `protocol`, the protocol's flag (`dexterous` / `precision`) and `noWalkthrough`. **The id stays `flow` /
  `map`**, so every id-keyed store reads the base mode. A non-Standard run does not mark its base started.
  Saves and New Run carry `protocol` (`protocolRestore`; a pre-r748 `dexterous` save is Flow + Dexterous).
  The Dexterous MODE and its carousel card are gone. Last choice per base: `lethe.protocol.v1`.
- **Difficulty is per protocol, shared by Flow and the Schedule** (`difficultyModeId`; DIFFICULTY.md).
- **Dexterous** works in the Schedule too: its 4x reaches the Schedule's pick of three (`guidedPickType`)
  and the Balance Sheet's Sleight tiles (`makeBuff`).
- **Precision** (`precisionOn()`, `PRECISION`): the speed bonus is half the formula's 0-second figure, flat
  for 10s, then fades to 0 over 20s (`speedBonusFromTime` -> `precisionSpeedBonus`; the formula itself is
  `_speedBonusFormula`). A hand's own Focus is `handFocusValue(hand, n)`: +2 unless a Pair, -2 for every card
  its length (kickers not counted, `handLenNoKickers`) is short of the Hand Size; a negative figure is not
  scaled and is taken off with `removeFocus`. Records reads the same function. Start: Meditation, +2 swaps,
  +2 discards, +1 column (`protocolLimitsSetup` / `protocolRunSetup`); Flow's quarter +2:00
  (`flowSessionSeconds`), the Schedule's rounds +1:00 (`modeRoundDuration`), through `precisionClockBonus`.
- **Protocol Knacks** (`PROTO_KNACKS`, `lethe.protocolKnacks.v1`): winning a run of a protocol unlocks its
  Knack (`protocolOnWin`, from onGameWin). Locked ones are not offerable (`knackOfferable`) or offered
  (`survivalEntityBanned` -> `protoKnackBanned`), and never inside their own protocol. **Ambidextrous**
  (Dexterous): the card rules (`dexCardsOn()` = the protocol or the Knack) and Sleights 2x in rewards.
  **Measure Twice** (Precision): Precision's speed bonus (`precisionSpeedOn`). Dev: `protoKnacksUnlockAll()`.
Measured in headless Chromium at 1440x820 and 420x900 by real clicks: the cards read Flow, The Schedule,
Classic, Custom, Stacked, Poker Squares; Precision Flow started with 5 swaps, 5 discards, a 4x5 board,
Meditation (decay 4s), 7:00 on the clock, speed bonus 6 / 6 / 6 / 4 / 3 / 0 at 0 / 5 / 10 / 15 / 20 / 30s;
a real Pair took Focus 10 -> 12 (-1, +3 speed); the Schedule under Dexterous dealt two ranked Sleights and
rolled Sleights 57% of pick types (was 25%); save and Continue kept the protocol; old Flow 3 / Schedule 2
tiers became Standard 3; Measure Twice in Standard Flow read 6 / 6 / 6 / 3, Ambidextrous ranked a granted
Amplifier. Golden: 838 cases match. No page errors.

## r749 - Limitless and Hyperfocus; protocols open in order; Precision's Attention to Detail (`js/protocols.js`, owner)
- **Order and locks:** `PROTOCOL_ORDER` is Standard, Dexterous, Precision, Limitless, Hyperfocus. Each opens
  with a won run of the one before it, in Flow or the Schedule (`protoUnlocked` / `protoWon`: the
  `lethe.protocolWins.v1` set, or a difficulty tier past the first, which every earlier win opened). The
  screen shows a lock, says what to win, and START RUN refuses. `protocolOnWin` now runs BEFORE
  `difficultyOnWin` so it can print what opened. Dev: `protoUnlockAll()`. The carousel's own mode locks
  (`MODE_LOCKS_ON`) are untouched. Five options wrap (`css/protocols.css`).
- **Precision:** a hand loses at most `PRECISION.lossCap` (5) Focus. It also starts with **Attention to
  Detail** (startOnly Knack, never offered: `knackOfferable`, `survivalEntityBanned`): Tricks whose tags are
  scope `card` plus rank / suit / position / buffed / wild / line (54 today) pay 50% more. `detailApply`
  runs inside `applyEntityTiers` after the tiers and before the descriptions: a bonus in `IMPROVE_ADD` x1.5
  (whole numbers stay whole), an `IMPROVE_MUL` bonus's part above x1 x1.5; counts, caps and chances are
  never scaled (`DETAIL_SKIP`). `detailSync` (from `updateKnackList`) rebuilds BAL when it is gained or
  lost. Measured: Face Value 20 -> 30 pips, On the Edge 15 -> 23, Rainbow x1.25 -> x1.38; sold, back to 20.
- **Limitless** (`limitlessOn()`): every limit at its max (`protocolLimitsSetup`; `current` only, so Flow's
  Focus cap reads the raise: 50). **Every pick shows 2 options** (`protoTrimOffers` in `openGridPick` and
  `gridPickRefresh`; a forced penalty pick keeps 3). **Flow:** one reward a level-up (`flowrMaybeStart`;
  a challenge card's steps still join). **Schedule:** an audit pays one card fewer (`limitlessSkipCardPay`
  in `crrPayCard`: the round's first paying card pays nothing); the Balance Sheet and Benefits Package have
  holes (`limitlessHoles`, after `generateRewardContent`: reward tiles in a random order, 1 or 2 of every
  4, 1 of a last 2 or 3, never a guaranteed tile; `cell.hole`, read by `rewardHidden`, drawn as an empty
  `.rg-hole`). **Back half:** `limitlessGoalMult(lv, scale)` in `mapGoalForLevel` and `survivalGoalForLevel`
  makes the per-level growth `LIMITLESS.backRate` (2) times as steep past Q3's first level on the Schedule
  (`2 x mapQuarterLen()`), and in Flow past the level the 2nd boss fell at (`limitlessFlowFrom`, SAVE_VARS,
  `limitlessOnBoss`); Flow's boss goals 3 and 4 climb from the 2nd boss's table level (`_limBossGoal`, set
  in `flowTriggerBoss`). Measured on the Schedule: Q3's 5th level 57,000 -> 116,500, Q4's review level
  111,000 -> 398,000; Flow's 3rd boss 62,450 -> 129,500.
- **Hyperfocus** (`hyperfocusOn()`): every Focus gain doubled (`addFocus`), decay 3x as fast
  (`focusDecayIntervalNow`); caps unchanged. A Trick is already named Hyper Focus (`hyper_focus`).
- tools/sim: `"protocol":"precision"` (any protocol) in the sched json runs Flow or the Schedule under it;
  the bot's decay reads `focusDecayIntervalNow()`. Limitless's Flow reward count is not modelled by the bot.

## r750 - Limitless: a flat x2 back half; Growth Mindset (owner)
- **Back half is a flat x2** (`limitlessGoalMult` returns `LIMITLESS.backMult` past `from`): r749 doubled
  the growth RATE, which compounded (Q4's review 984,000 at a doubled rate would have been ~10x). Now the
  Schedule's goals from Q3's first level, Flow's level goals after the 2nd boss and Flow's bosses 3 and 4
  are exactly twice the curve. Measured: Schedule level 19 29,500 -> 59,000, level 36 492,000 -> 984,000;
  Flow level 25 190,600 -> 381,150, boss 3 62,450 -> 124,900.
- **Growth Mindset** (rare Knack `growth_mindset`, named **Insatiable** in r823; Limitless's unlock in `PROTO_KNACKS`):
  limit rewards twice as common (`limitOfferMult()`): Flow's chain `limits` odds, the pick of three's
  `limit` type, the Balance Sheet's `limit_up` tiles, the shop's Upgrades shelf. The owner's other idea (a
  second random limit on every raise) is the Knock-On Knack already (r523). Measured: pick types with it
  limit 21% (was 12%), Flow's chain limits weight 3.4 -> 6.2.
- The owner kept the audit reading (an audit's first paying card pays nothing) and the protocol name
  Hyperfocus beside the Hyper Focus Trick. (Hyperfocus's unlock Knack is ADHD, r789.)

## r751 - limit circles; key words fall on every change; flat trays; the discard falls in; pixel art preview (owner)
- **Records -> Limits** (`recLimDots`, js/records.js): no bar. One circle per step up to the limit's max
  (the limit's own step, so Starting Time's 300s is 20 circles of 15s), lit for what you have now.
- **Key dot words** (js/key-dots.js): whether to fall is read from the WORDS alone (`st.words`). A
  change of words falls out and in every time, even when the key was resized or its markup rebuilt
  in the same change (both used to snap, so screens that save and restore a key's markup, and keys
  the fitter resized, never showed it); a change of layout alone snaps, and does not cut a fall
  already running. Measured: a markup swap to CONFIRM and back fell both ways; a font-size change,
  a resize and the same word rebuilt did not.
- **Outside console mode a tray is a thin border** (`html.tray-flat`, js/tray-pit.js + the end of the
  tray block in css/style.css): no pit, no ring stack, no inner shadow, moulding or halo; 1px in the
  tray's colour over a flat fill. The pit and the glowing lines are gone (a stored 0 or 1 reads as 1,
  which is this look); the pit's SVG painter stays but never draws (`trayPitDrawn()` false). The
  tray reactions are the WAAPI brightness ones in every look (`trayPitOn()` true).
- **Fling discard falls INTO the board** (js/card-anims.js): the real card lifts toward you
  (`CA_FLING_LIFT_MS`), then a stand-in under every other card (`caStandIn`) falls away
  (`caFallAway`: size 1 / (1 + 7t^2), tips back, dims, drifts a little down) for
  `CA_FLING_FALL_MS`. The board waits for the lift only (`CARD_EXIT_MS.discard.fling` 140).
- **Pixel art preview** (`js/pixel-art.js`, `css/pixel-art.css`, loaded last): `index.html?pixel` or
  dev -> Aesthetics -> Pixel art. Everything but the housing and the keys: VT323 everywhere with its
  anti-aliasing thresholded (`#pxa-crisp`), hard 1px shadows instead of glows, square corners with a
  stepped notch (`--pxa-notch`), dithered flat fills (outside console mode; a console screen's
  `::before` is its glass dome, never touch it), no image smoothing, and the cards on the pixel pack
  for as long as it is on (`cardFace` swapped, the stored face untouched). Off by default.


## r752 - the slot reels are drums; Spin to Improve picks clearly; the toys tour (owner)
- **Reels** (`js/event-slot-machine.js`, rebuilt; API unchanged: `evSlotMachine(parent, { reels, payRow,
  itemW, itemH, onPull, lever })`): each reel is a CSS 3D drum, face j at `rotateX(-j x 360/F)
  translateZ(R)`, R = H / (2 tan(PI / F)), F = the strip repeated to at least `SLOT.faceMin` (12) faces;
  one transform on `.evt-drum` turns it, the window is the perspective box. Front position `p`
  (faces) DECREASES as symbols travel down, so row 0 is stop - 1 as `slotGrid` reads. A spin per
  reel: a kick back up (`kick`, `kickMs`), a run curve (speed up over 14%, flat, down over the last
  42%, 62% on a tease) to `over` faces past the stop, a damped settle back with a clunk
  (`sfxSlotStop`, heavier on the last reel) and a frame flash. Reels let go `startGap` apart and stop
  left to right; a tease dims the stopped reels and crawls the last one in. Per-face shading from the
  face's angle (`.evt-sh`), motion blur along the reel only (an SVG `feGaussianBlur` "0 s" per reel,
  s from the speed, off at rest), a tick per face past the payline (`sfxSlotTick`, rate limited to
  `tickGap`, a rattle at speed). `opts.lever: false` drops the lever. `sfxReelTick` is the score blast's,
  a different sound: do not reuse the name. Measured (no GPU): desktop 54 -> 49 fps while spinning, all
  of it the blur (54 with `SLOT.blurMax` 0); a phone at 4x CPU slowdown 60 either way.
- **Spin to Improve** (`renderDraw`, js/events-upgrade.js): a pick is lit and numbered (`data-pick`,
  `.ev-draw-opt.selected::before`), the rest dim once three are in (`.ev-draw-full`), a fourth is
  refused, `#ev-draw-count` (PICKED n / 3 and the picks' names) is pinned under `#event-bar` (its top
  read from the bar on every sync), PLAY reads PICK N MORE / SPIN, and the preview is the sentence after
  BOTH improvements (`improvePreview(id, steps)`) with `v1.0 -> v3.0`. The wheel is a one-reel machine
  with no lever (`spinDrawWheel`). **Why it looked buggy:** in console mode a hovered choice was lit
  brighter than a picked one, so a picked card looked unpicked once the mouse left, and on a phone the
  hover stuck to the last card tapped. Console hover is now `@media (hover: hover)` and fainter than a pick.
- **Toys tour**: `index.html?events=toys` tours the 12 events with a die, a coin, a wheel, a reel or a
  plinko ball (`TOUR_TOYS`, js/event-tour.js); `?events=id,id` tours a list in order.
## r753 - a Trick waits for its flight; Overdrive, Autopilot and All Hands are out (owner)
- **Held chips** (`trayHold(type, id)` / `trayRelease`, js/tray-fx.js; `.tray-held`, css/improve-anim.css):
  a Trick or Knack landing in its tray is hidden until its copy lands. Every `renderTrickTray` /
  `updateKnackList` re-hides every chip of a held id (`trayHeldPaint`, from `trayWatch`), marquee
  copies included; before this a re-render mid-flight built a fresh visible chip under the copy.
  **The first take's reveal** (r709: every Trick) holds the chip from `revealNote` (now called before
  `selectTrick` in `injectTrickAfterReward`) and the queue releases it after `iaPlayReveal`, or when
  the entry is dropped (FAST FORWARD, Trick screens off); `trayEntityLand` skips its own flight for
  an id with a reveal queued, since the reveal flies the tile in. With Trick screens off no reveal is
  queued and the ordinary flight runs. A new screen that flies an entity into its tray holds it the same way.
- **Retired** (owner, for now: they did not read as working): Overdrive (`retired` on the Knack row;
  `knackOfferable` now refuses retired rows), Autopilot and All Hands (`retired` Sleight rows).
  `survivalEntityBanned` refuses any retired Knack or Sleight id, so every offer path drops them.
  Code and BAL rows stay; a saved run that owns one keeps it. Owner's ask if they come back: play
  like a match-3 cascade, each hand selected loudly and its cards flying to the preview in quick succession.
Measured in headless Chromium at 1440x820 and 420x900: a Trick granted from a tapped tile with two
`renderTrickTray` calls mid-flight read opacity 0 on every chip until the copy landed, then 1; an
undiscovered Trick stayed at 0 through its whole reveal (re-rendered every second) and showed when it
ended; none of the three are offerable or pass `survivalEntityBanned`. No page errors.

## r721 - the carry looks; PIPS · MULT · FOCUS share one screen (owner)
- **Rise** (the default; `auto` is Rise in every skin): at the fuse PIPS rises off its tray and flies
  to MULT, fading out completely as it arrives; MULT then reads pips x mult. Focus does the same,
  once per application (r712's copies first, then the figure). Four more **carry looks**
  (`PMF_CARRY`, `PMF_FLIGHT` in js/pmf-merge.js): **Stamp** (lifts large, slams down, the tray shakes),
  **Stream** (the digits pour along an arc, the tray counts up), **Zap** (a bolt in the number's colour,
  the tray scrambles then locks), **Roll** (slides along the foot, the tray rolls like an odometer).
  The carried number is a copy (`.pmf-carry`) inside `#score-subboxes`; the value it left goes dark.
  `_pmfCarry` saves and restores the three texts like Hold; a reset bumps `_pmfGen` and lets go of a
  Stream / Zap wait, so a cut hand never hangs the dance or writes afterwards.
- **Ends in MIDDLE or FOCUS** (`pmfResolve`, `lethe.pmfResolve.v1`, stored only when FOCUS): MIDDLE
  carries Focus into MULT; FOCUS carries MULT's product into FOCUS, then each copy into the figure.
  The fused number flies to SCORE from whichever tray holds it.
- **Choosing:** dev -> Aesthetics -> Score merge (look, MIDDLE / FOCUS, Open the lab) and
  **`index.html?merge`** (`pmfLabOpen`: a Classic run, a key per look on the real row, MIDDLE / FOCUS,
  Focus x1 / x2 / x3, USE THIS). `pmfPreview(look, { pips, mult, focus, focusN })`.
- **Console mode: one screen for the three numbers** (css/skin-machine.css). `#score-subboxes` is the
  glass; the three boxes (and the location readout) are clear zones on it; the × separators are bands
  of live static (`mc-static-band`). No housing between them in either orientation. `MC_SCREENS` and
  the screen door list `score-subboxes` instead of the three boxes. The pit look is unchanged.
Measured in headless Chromium at 1440x820 and 420x900: every look in the lab, both ends, Focus x1 and
x3; the carried copy is the value's size (69 / 69 px desktop, 23 / 26 phone); real hands through
`playHand` with Rise, Stamp, Stream, Roll and Zap, a 5-hand burst, a hand cut mid-Stream and a
round-ending hand: no copy left, the three values back at full opacity, no page errors.
**r754:** r721 was built on its own branch and never deployed; merged onto r753 as it stood.

## r755 - run stats in the history; COPY ALL (`js/run-stats.js`, owner)
For balance work: every run keeps `runStats` (SAVE_VARS, reset at the top of `startGame`, the
loadout baseline taken at its end) and `recordRunToHistory` writes `rsFinal()` into the entry as
`stats`. **Rows**, one per round (a level; a boss window is its own row, `rsRow`): goal, score,
cleared, live seconds (counted every 250ms only while the round clock could tick: `rsLive`),
clearSecs, the clock at the start and at the clear, hands, swaps, discards, Focus peak, credits in
and out, and every hand as `[seconds into the round, score, name, cards, Focus x]`. **Log**: the
loadout DIFFED once a second and at every screen (`rsDiff`: Tricks / Knacks / Sleights gained or
lost with rarity and tier, improvements, limit changes) and every reward screen opened
(`rsScreen`: pick, grid:<mode>, shop, event, flow:<step>). **End**: tray, Knacks, Sleights,
limits, deck size, buffed cards, family and hand-type plays, Trick fires, quarters. Hooks:
`rsRoundStart` (startRoundTimer, above the save point), `rsHand` / `rsUnhand` (hand-log.js),
`rsNote` (doSwap, doDiscard), `rsCredits` (the `coins` setter), `rsScreen` (openGridPick,
openRewardGrid, openShopGrid, openEvent, guidedOpenNamedEvent, flowrShowStep). Gains are found
by diffing, so a new grant site needs nothing. History shows the run in progress on top
(`historyCurrentRun`), a STATS fold per run (summary, a table per round, the gain timeline), COPY
THIS RUN and COPY ALL (JSON, `lethe-run-history-1`, the live run as `current`). The pause menu
has a History button. Storage: the newest 25 runs keep every hand, up to 60 keep their rows,
older runs keep the plain entry; a full store trims harder (`writeRunHistory`).
## r756 - Starting Time as a time; amber screen cards in the pixel preview; no purple on wilds; the discard does not rise (owner)
- **Records -> Limits:** Starting Time has no circles; it reads `3:30/5:00` (`recLimTime`).
- **Pixel art preview cards** (css/pixel-art.css, section 6): the printed face (the preview swaps
  `cardFace` to `print`, not the Jfred pack) on a pale amber screen: a faint dot grid on the glass,
  an inner amber glow, no stock 9-slice. Rank and suit keep the suit colours, are fattened by a
  `-webkit-text-stroke` at least a dot wide and masked into dots (`--pa-dot`, card height / 28),
  and glow (text-shadow in `currentColor`). The preview's text shadows are 0.5px (were 1px).
- **Wild cards lose the purple** (css/card-face.css): no lavender ring and no violet wash on the
  paper looks (print, pixel, classic); the Joker face says what it is.
- **Fling has no lift** (js/card-anims.js): the card is swapped at once for a stand-in under the other
  cards that falls away into the board, thrown (`CA_FLING_THROW`: size 1 / (1 + 4t + 7t^2)).

## r757 - pixel preview cards are built like the keys' words (owner)
r756's amber dot cards are gone. In the pixel art preview (`pxArtOn`) `pxArtFaceHTML(card, opts)`
(js/pixel-art.js, called beside `cardFaceSpriteHTML` in `renderCardAppearance`, js/card-fall.js;
the card takes `.has-pxa`, which hides the text rank / suit / wild glyph) draws one SVG per face:
the rank from the keys' 5x7 letter grid (`kdGlyph(7, ch)`, js/key-dots.js) over the suit on a 7x7
grid (`PXA_SUITS`: the four suits and the wild star; a wild reads WILD; the six-suit deck's extra
suits keep the printed face), one rect per lit square with a gap and a dark edge, in the suit's
colour with a glow (css/pixel-art.css section 6). Two card backgrounds to compare: darkish off-white
(default, the old suit colours) and black (`html.pxa-dark`, brighter suit colours, a stronger glow):
dev -> Aesthetics -> "Pixel cards on" (`setPixelArtCards`, `lethe.pixelArtCards.v1` holds 'dark'
only) or `index.html?pixel=dark`. Verified at 1440x820 and 420x900, both backgrounds, a 10 and a wild.

## r758 - the slot lever is gone; PLAY pulls (owner)
`evSlotMachine` has no lever (no `onPull`, `lever()` or `opts.lever`; its CSS is gone). In Card Slots and
Entity Slots the event's CONFIRM button is the pull ("PULL · FREE", "PULL · L¢8", "PULL · 5s"; disabled
while the reels turn or the price cannot be paid), so in console mode the PLAY key pulls. Skip reads Done
once you have pulled and is disabled while the reels turn (`slotSkipSync`, js/events-slots.js). Measured
by click at 1440x820 and tap at 420x900: two pulls each from PLAY, DISCARD refused mid-spin, Done closed.
## r759 - the LED matrix switch: cards, score, clock, level and credits in lit squares (owner)
**Settings -> Display -> LED matrix** (`ledOn()` / `setLedMatrix`, js/led-matrix.js, `lethe.ledMatrix.v1`
holds 'on' only; a settings row with `get`, so the feature owns the store). Off by default.
- **Cards**: r757's square-by-square faces (`pxArtFaceHTML`, js/pixel-art.js) now draw whenever the
  switch is on (`pxaCardsOn()` = the pixel preview OR the switch) and win over the Jfred sprite face
  (card-fall.js asks `_pxa` first). Crowns ♛ and moons ☾ have grids in `PXA_SUITS` and colours
  (`--pa-crowns` / `--pa-moons`). The squares are smaller (the face is 46% of the card's height, was 62%).
  The card background (off-white / black) is still dev -> Aesthetics -> "Pixel cards on".
- **Readouts** (`LED_TARGETS`): SCORE, GOAL, PIPS / MULT / FOCUS, the clock, `.rp-act` / `.rp-lv` /
  `.rp-lnum` / `#level-display`, the credits chip. The readout keeps its text, hidden (`.led-host`,
  visibility), and a canvas drawn with the keys' 5x7 grid (`kdGlyph`) sits over where the text was,
  centred on its Range rect, the 7 rows `LED_CFG.ink` of the line's height, glowing in the readout's
  colour (`--led-ink`; the clock's console text is transparent, so its row names amber). **The canvas is
  the readout's SIBLING** (`ledMount`, in the parent, which takes `.led-parent` if static): as a child it
  counted in the readout's scrollWidth and `chipValFit` (js/hud.js) shrank PIPS / MULT / FOCUS to 0.2px,
  dropping the page to 1.5 fps. A writer that rewrites the text never touches it. Redrawn on a mutation of
  the readout (rAF-batched, a signature skips no-ops), every frame while the score rolls (read from
  `rise.cur`), and a 700ms scan for readouts that come and go. Console's flip clock is hidden under it.
Measured in headless Chromium at 1440x820 and 420x900, console and flat, both card backgrounds: every
readout drawn, a hand played with the score rolling at 49 fps (50 with the switch off), every readout's
font size and width unchanged by the canvas; a crown and a moon card drawn; no page errors.

## r754 - Flow's goal table; reviews catch up to your level; adaptive reward odds have a switch (owner)
- **Flow's level goals are a table** (`FLOW_GOALS`, js/flow-mode.js, the owner's 24 numbers:
  1,000 · 2,000 · 3,500 · 6,000 · 10,000 · 17,500 · 25,000 · 35,000 · 47,500 · 62,500 · 80,000 ·
  100,000 · 120,000 · 140,000 · 165,000 · 180,000 · 200,000 · 220,000 · 240,000 · 265,000 ·
  290,000 · 325,000 · 360,000 · 400,000; past level 24 each level grows by the last step, x1.111).
  `survivalGoalForLevel` reads `flowGoalBase(lv)` and still lays the global multiplier, Endless
  (accelerated from the table's last ratio), Limitless, the difficulty tier and the rounding over
  it. `survivalBase` / `survivalGrowth` are dead (their steppers are gone); dev -> Flow -> "Flow
  goal table" is a text box for the list (`setFlowGoalsText`, `lethe.flowGoals.v1`, overrides only).
- **Reviews ask level 8 / 14 / 20 / 24** (`FLOW_BOSS_GOAL_LEVELS`), **or the run's own level when
  it is past that** (`flowBossGoalLevel` = max of the table's level and `level`;
  `flowBossTableLevel` is the table alone), and `flowBossAheadPay` (from `flowTriggerBoss`) pays
  `FLOW_AHEAD_PAY` (10) credits per level ahead with a printed line. Handbook: the Flow entry.
- **Settings -> Run -> "Reward odds adapt to the run"** (`rewardAdaptive`, default on;
  `rewardAdaptiveOn()` in js/luck.js is the one reader). Off, every roll is its flat table: Flow's
  Tricks share is `FLOWR_DEF.trick.flat` (40%, dev -> Flow) instead of the tray-set share, no
  first-chain Tricks, no shop credit gate, no early-level lean, no dry-spell build-up
  (`multiStep`), no Knack owed in the boss chain, no four-level limit / Knack guarantee or
  early-limit guidance on the pick of three, no full-tray Trick-improve boost in Classic, and
  Tricks for hands you cannot play yet weigh the same as any other. Still on: recent-offer damping,
  departments, Dexterous, Growth Mindset, Luck, the difficulty tier's multi cut.
Measured in headless Chromium at 1440x820 and 420x900 (Flow, walkthrough ended): round 1 goal
1,000; a boss triggered at level 11 asked 80,000 and paid +L¢30 with the notice printed; the
switch off read the Tricks share 40 and the first-chain roll false, back on 70; the dev box
printed the table; the Run tab shows the toggle. The 9s sim bot now clears boss 1 13% of the time
(it meets it at level 3, asked 35,000): the owner's own play at this scale was "not crazy hard".

## r761 - four goal scales to test; Goldilocks ships; the Schedule can read them (owner)
`GOAL_SCALES` (js/flow-mode.js): the owner's four 24-row tables, **goldilocks** (the owner's first
pick, the shipped Flow scale: 1,000 · 1,750 · 2,850 · 5,000 · 8,750 · 15,000 · 25,000 · 37,500 ·
50,000 · 80,000 · 100,000 · 130,000 · 165,000 · 210,000 · 250,000 · 320,000 · 400,000 · 475,000 ·
600,000 · 800,000 · 1,000,000 · 1,250,000 · 1,500,000 · 1,750,000), **balatro** (Balatro-like),
**step** (1.5x then 1.25x) and **taper** (xN minus 0.1). `goalTableAt(t, lv)` reads a table, past
its end by its last step ratio (`goalTableRatio`, floored at 1.01: taper's last two rows are equal).
**Flow:** `flowGoalScale()` / `setFlowGoalScale(id)` (`lethe.flowGoalScale.v1`, stored only off
goldilocks; picking a scale drops r754's custom list, which is now read against the chosen scale).
**Schedule:** `mapGoalScale()` / `setMapGoalScale(id)` (`lethe.mapGoalScale.v1`, 'curve' = the 18%
curve, stored only when a table): `mapGoalForLevel` reads the table by the tile's level, with the
global multiplier, Endless, Limitless, the tier and the 500 rounding over it. Note the tables stop at
24 and the Schedule asks levels to 36, so Q3 and Q4 extrapolate (Goldilocks: level 27 2,779,000, level
36 11,127,500). Settings -> Run has both pickers (`get` rows: views of these stores); dev -> Flow and
dev -> Schedule have the same selects beside the goal previews. r754's FLOW_GOALS table (the owner's
first row) is gone; its shape lives on as the Balatro-like column with the owner's later numbers.
Measured in headless Chromium at 1440x820 and 420x900: the taper pick stored and a fresh Flow run
asked 1,000 then 1,900; back to Goldilocks the key was removed and level 2 read 1,750; the Schedule
pick stored and cleared; the dev selects list 4 and 5 options; the Run tab draws both rows; no page errors.
## r762 - LED cards: stepped pixel corners; the card background in Settings (owner)
- **Settings -> Display -> LED card background** (Off-white / Black): a `get` row over
  `pxArtCards` / `setPixelArtCards` (js/pixel-art.js), the same store as dev -> Aesthetics ->
  "Pixel cards on" (`lethe.pixelArtCards.v1`).
- **The square-by-square card has rounded corners in steps** (css/pixel-art.css section 6): the
  card is a 9-slice (`border-image ... 4 fill`) of a 9 x 9 SVG card, a corner of 3 / 1 / 1 squares
  in from the edge and a one-square border, each square `--pxa-u` (3% of the card's height, at
  least 2px), so it scales with the card and stays crisp. The 1px border box is kept (nothing moves),
  the background is none and the stock carries both colours (`--pxa-stock`, one per background).
  A selected card is ringed by four chained 2px drop shadows of that shape (blue, red on a penalty),
  never a square box-shadow. Verified at 1440x820 (console and flat) and 420x900, both backgrounds.

## r763 - Lucky Dice; the coin lands on a table (owner)
- **Lucky Dice** is the dice event's name (id `luck_dice`). Its double-or-flip button reads PUSH YOUR LUCK
  (`evDoubleOrFlip(parent, n, add, paint, label)`; Static Bonus keeps FLIP FOR IT); prices print with L¢.
- **The coin is thrown on a table** (`evCoin`, js/event-toys.js; css/event-toys.css): a felt plane leaning
  back `COIN_TABLE_TILT` (50) degrees in its own perspective, a wooden rim and a front edge. The coin and its
  shadow are children of the table, so the sim's lift is `translateZ` off the felt, its depth runs down the
  table (local y) and its turn is end over end about the table's x axis; a coin at rest is a flat div. The
  throw skids more (coin-sim's `vz` / `vx` doubled); the in-air drift undo still brings it to rest in the
  middle. Console mode tints the felt amber like the dice tray.

## r764 - past a goal table's end: x1.25, then 0.1 more each level (owner)
`goalTableAt` (js/flow-mode.js): level 25 asks x1.25 the table's last row, level 26 x1.35 that, level
27 x1.45, and so on (`GOAL_PAST_BASE` 1.25, `GOAL_PAST_STEP` 0.1), for every scale in Flow and on the
Schedule. r761's "last step repeats" rule is gone; `goalTableRatio` returns the 1.25 for the Endless
and Limitless terms. Goldilocks: level 25 2,187,500, 26 2,953,100, 28 5,673,900, 36 about 1.7 billion.
## r765 - Card Slots read every line; slot wins are held a beat; Plinko bigger and saner; card events use Records' rows (owner)
- **Card Slots** (js/events-slots.js): the reels hold your own cards (`floorCards`: no Sleights or stones),
  dealt in a random order across the three reels, each card once; the stops are random, so the odds are
  what the cards make. Every row, column and diagonal (`SLOT_LINES_3`) is read by `floorHand`: Three of a
  Kind (a wild completes it), Run of 3 (A low or high), Flush of 3 when flushes are active; each line's
  cards take one event buff, a card once a pull. `CARD_SLOT_PAIRS` (false) lets a pair in a line pay.
  Measured over 200,000 pulls on the 56-card deck: rows only 15%, rows + diagonals 23%, all eight lines
  34% (54% with flushes); with pairs 76% / 86% / 94%. Needs 9 cards (`EVENT_REQUIRES`).
- **Entity Slots**: a row or a diagonal pays, never a column (`PAYLINE_LINES`); strips hold every entity in
  a block of 1 or 2, so a column can never show three alike. The odds stay SET (1 in 3 at 5 entities to 1
  in 7 at 14). Natural odds for reference (random stops, 200,000 pulls): rows + diagonals 17% / 9% / 4.5% /
  2.4% at 5 / 7 / 10 / 14 entities; with columns (r590's triple blocks) 44% / 32% / 22% / 16%.
- **The win beat** (`celebrate(lines)` in js/event-slot-machine.js): `SLOT.winPre` (380ms) after the reels
  rest, each winning line is drawn through its cells (`.evt-winline`, an SVG polyline that draws in and
  glows) and lit, `SLOT.winLine` apart with a rising tone (`sfxQuotaLine`), then `sfxChallengeWin` and a
  `SLOT.winHold` (1100ms) hold; the buffs / the improvement are paid when it resolves.
- **Spins are longer**: `SLOT.base` 1800 (was 1500), `stagger` 440 (was 380); `spin(stops, { len })`
  multiplies a spin, and Spin to Improve's reel takes 1.6x and its own win beat.
- **Plinko** (`evPlinko`, js/event-toys.js): the board is as wide as the event body allows up to
  `PLINKO_MAX_W` (380) and every size scales with it (`plS`, `--pl-s`: rows, pegs, ball, bins, slide);
  the body can be hidden when it is built, so it lays out again on the next frames at the real width.
  Gravity is `PL_G x plS / 1.1`, so a drop on a 1.2x board takes about 5% longer (2.6s measured). A peg
  is struck on the side the ball leaves by, and how far round the shoulder follows from where it came:
  carrying on, it glances just past the top; turning back, it knocks the shoulder facing it. Measured
  over 12 drops at both sizes: the ball never came closer than 0.04px to a peg's surface.
- **Card events** (`evDeckPicker`, js/event-picker.js; every card event: Card Upgrade, Deck Trim, State
  Change, Rewire, Spring, the Plinko edit, the challenge card pick): Records' card rows. Every card is its
  board face (`renderCardAppearance`), one row per suit with the suit and its count, sorted by rank and
  tucked to fit (Records' rule), wilds and other suits on rows of their own, `EDP_ROWS_SHOWN` (4) rows in
  view; a pick lifts with a gold ring and its number, a blocked card greys, a mouse over a card shows
  what it carries (`recordsCardLines`). The API (`picks`, `sync`, `el`) is unchanged.
## r767 - the owner's Trick and Knack names (RENAMES.md section 10)
The YOUR PICK columns of the Trick and Knack sheets are the display names (ids frozen; the id
sweep is still to come). Men of Repute is Men of Means and the fused `men_of_means` is Old
Money; Critical is Corporate Culture (All Hands is the Sleight's); v6 Express Elevator and
Strategic Alliance. **A name in another script** (关系, 加油, 根回し, 生きがい, 看板, 改善, जुगाड़,
ध्यान) prints a "say:" pronunciation line under the name in every tooltip: `NAME_SAY` /
`nameSay(name)` / `nameSayHTML(name)` in js/labels.js, keyed by the DISPLAY name, so it never
shows under UNDISCOVERED. A notice or preview label never types an entity's name: it reads
`trickNameOf(id)` (js/improve.js; the owned copy, so v6 names show) or `knackName(id)`.
Beside the names: Perk Package +6 mult, Eagle Eye +15, Night Owl +16, Five Stack +15 / +20;
Straight Shot counts buffs from v1 and improves once, to v6; **The Vulture is a Knack** (same id,
the Trick retired); **Clockmaker is retired** (`knackOfferable` refuses `retired`, r753); Free
Range (Jeitinho) sets the swap limit (r779: once, when taken); Traveler
(Well-Rounded) also grants a discard. The golden baseline was rewritten in the next commit: the
Vulture leaving the Trick pool moves the harness's random line placement, so line Tricks' cases
change with no scoring change (checked by putting the Vulture back: all match).

## r769 - a big pop-up pauses the clock while it is read (`js/read-hold.js`, `css/read-hold.css`, owner)
A walkthrough bubble or a tip that covers the board, or runs to `READ_HOLD.minWords` (25) words or more,
holds the round clock for its words at 3 a second (about 180 a minute, slower than a typical reader)
plus 2s (4s to 40s), then shows CLOCK STARTS IN 5 4 3 2 1 on the pop-up (a beep a second) and lets the
clock go, whether the pop-up is still up or not. Closing it sooner lets the clock go at once. A
walkthrough step marked `hold` holds whatever its size; **r769 makes those holds timed** (they used to
hold until the step ended). The hold is a claim on `gameTimerPaused`, taken only when nothing else holds
it and no between-rounds screen has the board (`readHoldScreenUp`), and given back only under the same
test; the pause menu and a hidden tab stop the reading time too. One hold at a time:
`readHoldBegin(owner, el, text, { force })` / `readHoldEnd(owner)`. A new pop-up that should hold calls
the pair. Measured at 1440x820 and 420x900: the welcome bubble held 17s + 5, the select-cards step 13s
+ 5, the clock then ran; a tip over the board held and Got it released it; the pause menu froze the count.

## r770 - tap to see the next boss, in every mode; the boss bubble draws again (owner)
- **A tap on the quarter block** (`.rp-block`: `#run-progress` / `#run-progress-pt`, `bindBossPeek`,
  js/boss.js) pins the next-boss bubble, as Flow's clock skull does (r376): a second tap or a tap
  anywhere else closes it (the dismiss listener in `bindClockBossPeek` now spares `.rp-block`), a
  mouse still shows it on hover, and during a live boss the tap reopens the brief as before. It used
  to answer only a hover or a 420ms press-and-hold that closed on lift. `showBossPeek` returns
  whether it showed. Pin state is shared with the skull (`_clockBossOpen` / `_clockBossHover`).
- **`#boss-peek-popup` was never in the shared `.time-popup.show` rule** (css/style.css, with the
  hand log, Time and Limits bubbles), so in every mode it drew in the page flow under the board: no
  position, no layer, no fill. It is in the rule now (280 wide at most). Flow's skull had the same
  invisible bubble.
Measured in headless Chromium at 1440x820 (click) and 420x900 (touch) in Classic, the Schedule, Flow
and Stacked: a tap opens it on top (elementFromPoint is the bubble, z 320), a second tap and a tap on
the board close it; no page errors.

## r771 - the Schedule bridges a goal table at x1.15 to level 36 (owner)
`goalTableAt(t, lv, past)` takes an optional bridge `{ mult, until }`: `mapGoalForLevel` passes
`MAP_PAST` (1.15, 36), so on the Schedule levels 25 to 36 of a table grow x1.15 a level and the
r764 rule (x1.25, +0.1 a level) only starts at 37. Flow passes none and keeps r764 from 25.
`goalTableRatio(t, past)` returns the bridge's rate for the Endless and Limitless terms.
Goldilocks on the Schedule: level 27 2,661,000, 36 9,363,000 (r764 had 1.6 billion).
## r772 - the scoring preview; chips leave one at a time; gentler speed-up; primes read the scored cards (owner)
- **Scoring preview** (`index.html?lab`, js/score-lab.js, css/score-lab.css; dev -> Bonuses -> Trick Tour row):
  a Classic run, walkthrough ended, goal out of reach, clock held, quarter limits (QRL) off in memory. A
  400px panel on the left; on a window 1100px or wider the game is fitted beside it (`camReserveLeft`,
  js/camera.js, read by `camLayout` and `camPlaceScene`), narrower it folds. Search over every Trick,
  Knack and Sleight (name, id, or every typed word in name or description); + grants through the game's
  own paths (a Sleight goes to the top of the draw pile). Each Trick row: P (primes), PP (`_rank`), F
  (armed forced fires, `armForcedTrick`), move left / right, v+ (`improveEntity`), remove. Tools: clock
  held / running, REFILL, quarter limits, "Deal 3 of <rank>" (rewrites three top-row cards). `playHand`
  and `dncPlayOrQueue` are wrapped (window properties): every played hand's banked ledger is walked with
  the dance's arithmetic (`trace`) and printed one line per event with the running pips and mult, then
  the total, then what the hand did to primes and forced fires (`aftermath`, from tray snapshots before
  and after). A walk that misses the ledger's finals prints a warning. COPY gives the log as text
  (`scoreLabText()`). Nothing stored. `unlockPaused` knows `?lab`.
- **A forced event is marked** (`ev.forced` on the timeline, calcScore's force block). Display only; the
  golden fingerprint does not read it.
- **Score chips leave one after another** (js/score-dance.js; r221's "all at once" is superseded). In a
  card's beat the card's own plate leaves first, then each Trick's, `TALLY_CFG.gap` (140ms at 1x) apart.
  Order: `dncOrderAdds` sorts each run of adds between two multiplies (adds commute; a multiply is never
  moved): no tray tile first, then tiles by screen x, left to right (`order: 'ltr'`; 'rtl', 'emit'). Whole-
  hand adds are ordered the same way. A plate applies its number as it lands; one loop walks every launch
  and landing in time order (`marks`). A chip pops AT its source, sits `TALLY_CFG.hold` (300ms of the
  1440ms flight, the same share at any pace; `ptHoldFrames`, `ptLaunch` opts.hold, dance plates only) and
  then flies. A pips chip starts left of its source's centre and a mult chip right, so two from one source
  do not cover each other.
- **Speed-up** (`TALLY_CFG`, js/dance-clock.js; dev -> HUD & Display -> Score tally pacing,
  `lethe.tallyPace.v1` overrides only): +1% a payout (was 2%), ceiling 2x (was 8x), Focus lifts the tally
  at most 1.5x (was 2x). The queue's lift and SPEED UP are unchanged. `DNC_ACCEL_STEP` / `_MAX` are gone.
- **Bug fixed: after-score work read the wrong cards.** Since r661 the dance takes an ordinary hand's cards
  out of gridData at once, so `runHandPriming` (Inspirato, Prime Times), `scalingCount` (scaling buffs,
  Suggestive, Coin and the Sword, To The Nines, Small Change, the unlock counters...) and `climbAfterHand`
  read the cards that had FALLEN INTO the hand's cells. Measured: A A A played, priming saw 4 10 2.
  `cellCardFrozen` (js/hand-detect.js, a Map 'r-c' -> card read by `cellCard`) holds the hand's own cards
  while playHand runs that work. Goal hands were not affected (their cards stay for the finale).
- **How priming works, as measured in the preview** (nothing changed): a prime granted by a hand is
  granted after that hand scores, so it waits; all of a Trick's primes pay on the next hand it goes off
  in (5 primes = 5 more payouts on one hand), each a whole-hand repeat of its pips and mult added at the
  end of the hand, after the multiplies; a hand it does not go off in keeps them. A forced fire pays the
  Trick's BAL value once, after the primes, and is not repeated by them. **Open, owner's call:** a Trick
  that goes off ONLY because it was forced still loses its primes, and they pay nothing.
Measured in headless Chromium at 1440x820 and 420x900, dev mode on: chips in a 4-chip beat appeared
110-150ms apart, sat 420-500ms, then flew; a 24-event hand with x pips, x mult and replays, a 4-hand
burst, a Flow goal hand: no timeline drift, no page errors; pace after 24 payouts 1.24 (was 1.6). Golden:
838 cases match. Stage without ?lab unchanged (1436 x 807).
## r773 - the cascade: Overdrive, Autopilot and All Hands are back, played like a match-3 (`js/cascade.js`, `css/cascade.css`, owner)
r753's three retirements are undone (`retired` off the rows). All three run on ONE runner.
- **A cascade** (`cascadeStart(spec)`) is a run of hands the game plays itself. A step: the hand's
  cards are PICKED one at a time (`casPickFx`, `CAS_CFG.pickMs` 110 down to 52, a pop and
  `sfxCascadePick`, a note a step up per card), the HIT (`casHitFx`: the cards flash, a ring and
  sparks burst from the hand, its tag pops over it, `sfxOverdriveHit(k)`), then **the real
  `playHand`**, then the fall, and the next hand is picked the moment the fall lands. The run never
  waits for a tally: the first hand is tallied in the preview and every later one joins the scoring
  queue behind it (r661), so the cards fly to the preview one hand after another. A banner names
  the cascade before its first hand (`#cas-banner`), and the board wears a frame in its colour with
  its name and hand count (`#cas-frame`); both are children of `#grid`. The spec: `next(k)` (cells,
  `'wait'` or null), `label(k)`, `begin(k)` (charge the cost here: it runs only when the hand is
  played), `play(k)`, `after(k, played)`, `end(k)`, `intro`, `hue(k)`, `holdFall`.
- **`cascadeRunning()` is the one test** for "the board is not the player's": onCardTap, the grid's
  pointerdown, doSwap, doDiscard, the Focus bar's double-tap, playHand (`cascadePlaying()` lets the
  cascade's own call through), the Logistics Assistant, the skip to the boss, Stacked's end check.
- **While a cascade runs:** the fall is `CAS_CFG.fallK` (0.42) as long and a column's cards start
  `fallStag` (0.3, usually 0.6) apart (js/card-fall.js); the scoring queue takes
  `CAS_CFG.queueMax` (7) waiting hands, not 4 (`dncQueueFull`; the queue's pace stops climbing at
  the fifth); every cascade hand is tallied at the SPEED UP pace with the key reading SKIP
  (`dncCarry` 1). It waits while the clock is held (`gameTimerPaused`: a tip over the board, the
  pause menu), while Flow's boss arrives and while the queue is full; 20s of a board that never
  comes free ends it.
- **Overdrive** (js/focus-knacks.js): each hand costs `focus_per_hand`, tagged with its x mult. r571's
  fast hands (`skipBeats`) are gone (`overdriveFastHand()` is false).
- **Autopilot** (js/autopilot.js): unchanged rules (30s, 5 hands, a charge a hand, hand k applies
  Focus k times, tagged FOCUS xk). It leaves the board as soon as the board is still, without
  waiting for the tally.
- **All Hands** (js/sweep.js, rewritten): its hands are planned on the board as it stands and every
  one lights up in its own hue; then they go one after another with **the fall HELD**
  (`fallHoldOn` / `fallHoldOff`, js/card-fall.js: a held `removeAndFall` empties the cells and
  packs nothing), so no planned card moves; when the last has gone the board falls once and fills
  every hole, and the Sleight leaves with that fall. Each hand is a real `playHand` (the silent
  hands, `sweepRecord` and the one-strip finale are gone), so **a hand that clears the goal ends
  the round and the hands after it are not played**. Roll Call and the Ringer stand down for its
  hands (`sweepPlaying()`).
- **Preview:** `index.html?cascade` (a Classic run, the goal out of reach, a key for each).
Measured in headless Chromium at 1440x820 and 420x900 (Classic, dev mode on): Overdrive at 20 Focus
played 4 hands in 7.0s (a hand every 1.3 to 1.6s; before the fall was sped up, 2.5s) and the last
tally landed at 19s; Autopilot 5 hands in 8.0s, charges 15 to 10, gone from the board; All Hands 3
hands on a 4x4 in 4.1s with 3, 6, then 9 cells empty and one fall after; a hand that cleared the
goal ended the round under each of the three (All Hands with 3 cells still empty: the round-end
sweep and the interlude ran); a tap mid-cascade selected nothing; the deck count matched after
every run; no timeline drift, no page errors. Golden: 834 cases match.

## r774 - the timer's level-up lines stay put; Time Slip 10%; the phone's timer bar (owner)
- **Level-up lines on the session clock** (js/clock-track.js): `startRoundTimer` wiped every line
  whenever `roundSeconds > roundStartSeconds` ("the clock gained time"), which was also true after a
  rewind that carried the clock past the level's start, or a level-start time bonus, so a quarter's
  earlier lines vanished. Lines now clear only on a real refill: `flowNextRoundSeconds` (a new Flow
  session), `crunchBeginQuarter`, a new run. They are hidden during a boss window (that clock is the
  boss's own), and each bar keeps its own redraw key (`track._markKey` / `_winKey`), so a rebuilt
  track never inherits a key and stays empty. Measured at 1440x820 and 420x900: 10 level-ups with a
  40s rewind between the 2nd and 3rd kept all 10 lines (before: 7, the first three wiped); a refill
  cleared them; none drawn in a boss window.
- **Time Slip** (`time_slip`): 10% (was 25%), +5% an improvement: 10 / 15 / 20 / 25 / 30 / 45%
  (was 25 / 35 / 45 / 55 / 65 / 95).
- **The phone's timer bar** (css/clock-track.css): 4px corners instead of a pill; the Flow skull
  (`#clock-boss`) is a child of `#clock-bar-wrap`, inside its right end, the track stopping short of
  it (the landscape bar already worked this way). Measured at 420x900: skull 302-316 inside the bar's
  170-319, track ends at 301, tap opens the boss bubble.

## r775 - the slots scan every line; repulls climb; four wins and out; PAST CAPACITY (owner)
- **The scan** (`scan(lines, won, { big, huge })` on `evSlotMachine`, js/event-slot-machine.js):
  after the reels rest every line is read in `SLOT_LINES_3` order. A line that pays nothing is
  drawn red with its cells, plays `sfxSlotNo` (a soft two-note triangle) and is gone after
  `SLOT.scanMiss` (150ms); a line that pays is drawn blue (`.evt-scan-win`, `.evt-sym-blue`),
  rises a tone (`sfxQuotaLine`) and is held `SLOT.scanWin` (560ms). Then by count: 1-2 the r764
  beat; 3+ a banner over the reels (`.evt-slot-banner`, `evt-big3`), the cabinet pulses, a few
  coins fly (`coinShower`, fxRandom), held `bigHold`; 5+ a gold banner, the cabinet shakes, a
  coin shower, held `hugeHold`. `celebrate` stays for Spin to Improve.
- **3+ paying lines double what each pays, 5+ multiply it by five** (`slotLineMult`): Card Slots'
  buffs roll with `rollBuffs(1, { mult })`; Entity Slots improve each line's entity that many
  times, up to its last tier.
- **Pricing and the cap** (`BAL.slot_pulls`, `slotPullPrice`, both events): the first pull free,
  then 15, 20, 25, 30, then +10 each. After `max_wins` (4) winning pulls PULL reads NO MORE
  PULLS and only Done is left (`slotWinsLeft`). `BAL.the_floor` / `the_payline` are gone; Entity
  Slots no longer cost seconds.
- **Card Slots**: a Flush of 3 counts only with the Short Suit knack (`floorFlushOn`); no pairs
  (the `CARD_SLOT_PAIRS` code is gone). **Entity Slots**: columns pay again (`PAYLINE_LINES` is
  `SLOT_LINES_3`; each strip has one entity in a block of 3 again); every paying line pays.
- **PAST CAPACITY** (superseded by r776: a protocol, not a mode) (mode `capacity`, carousel after Stacked): Classic's flags, `wilds: 0`,
  `noWalkthrough`, `extraCards` (8 Crowns J J J Q Q Q K K, 13 Crescents A to K) and
  `startKnacks: ['short_suit']`. `modeExtraCards()` (js/data/cards.js) is the one reader:
  `freshShuffledDeck` deals them and both deck-total sites count them; `startKnacks` are granted
  after `protocolRunSetup` in startGame. Crowns and Crescents keep their r709 suit rules.
Measured in headless Chromium at 1440x820 and 420x900: Past Capacity dealt 73 cards (13 of each
suit, 13 Crescents, Crowns JJJQQQKK, no wilds), audit 73/73, Short Suit owned, Flush of 3 and 4
live; Card Slots priced FREE / 15 / 20 / 25 / 30 / 40 / 50 / 60 / 70 / 80 / 90 and closed after the
4th win, red lines on every losing pull, blue on wins; a staged 5-line scan showed the gold banner;
Entity Slots FREE / 15 / 20 / 25 and closed at 4 wins, column triples possible (711 of 3,000 random
stops). No page errors.

## r776 - Past Capacity is a protocol of Flow and the Schedule (owner)
r775's Classic carousel mode is gone (`MODES.capacity`, its card row and its `MODE_EXTRA_LIST` entry).
It is now the sixth protocol (`PROTOCOLS`, js/protocols.js: id `capacity`, flag `capacity`), offered
on Flow's and the Schedule's protocol screen. A protocol row may carry `mode`, laid over the base mode
by `protocolMode` (`Object.assign`): here `wilds: 0`, `extraCards` and `startKnacks`, read as before by
`modeExtraCards()` and startGame. A row with `open: true` is outside the unlock chain
(`PROTOCOL_ORDER` filters it out, so `protoBefore` is null): Past Capacity is open from the start.
Difficulty is its own (`proto:capacity`); no protocol Knack. The protocol screen lays its options three
to a row (css/protocols.css). Measured in headless Chromium at 1440x820 and 420x900 through the real
protocol screen: Flow and the Schedule each started with 73 cards (8 Crowns, 13 Crescents, no wilds),
audit 73/73, Short Suit owned, Flush of 3 live, `ACTIVE_MODE.id` flow / map; no page errors.

## r777 - the quarter and the level are always on show (owner)
The progress block (`.rp-block`: `#run-progress` landscape, `#run-progress-pt` portrait) reads **Qn on the
left and LVn on the right** in every mode and both orientations (`updateRunProgressUI`, js/hud.js; the
level is `LV<b>n</b>`, the number 1px off the letters). Quarter: `actNumber` in the quarter modes, the
review being worked toward in Flow (`survivalBossesBeaten + 1`, with one pip a quarter, `.rp-qpips` /
`.rp-flowq`, in place of the round pips); Poker Squares has none (`.rp-noq`, the level alone, centred).
Landscape folds r544's big LEVEL readout into the row; on a phone the block is shown in Flow too
(`rp-live`) and stands in for the top bar's LEVEL stat. A boss shows its sigil under the row. Measured at
1440x820, 420x900, 375x667 and 360x740 in Flow, the Schedule, Classic and Stacked at levels 3, 12 and
37: every part inside the block, quarter and level never touching, nothing over the clock, bar or credits.

## r778 - the protocol screen is back; Past Capacity is locked; Curio (owner)
- **The protocol screen never opened** after r768: that commit (a golden-baseline rewrite) carried a
  stale js/menu.js and undid r748's wiring, so PLAY on Flow or the Schedule started a Standard run at
  once, and `MODES.dexterous` and its card row came back. Restored as r748 had it: `isProtoBase` in
  `buildModeCard` (the card lists the protocols, PLAY runs `protoOpen`), `modeDiffHTML` /
  `modeDiffBind` take `sayId` again, the Dexterous MODE is gone.
- **Past Capacity is locked** until 100 Flush of 3s have been played, ever (`CAPACITY_FLUSH3_NEED`,
  `capacityEarned()` reads `unlockStore.s['h:Flush of 3']`, js/unlocks.js). A protocol row's `need`
  is checked first in `protoUnlocked`. Owner: the condition is never printed; the screen says
  "Locked." and START RUN refuses.
- **Curio** (rare Knack `curio`, Past Capacity's protocol Knack in `PROTO_KNACKS`; "Collector" is
  taken by the `carry_discards` Knack): at each round's start (`curioRoundStart`, startRoundTimer,
  once a level via `curioLevel`) a card of the last rank scored (`curioLastRank`, the last scoring
  card of the last hand, from `curioNoteHand` in scalingCount) joins the deck in a random suit with
  a random buff (`rollBuffs`), shuffled into the draw pile, `expectedDeckTotal` + 1. Both in
  SAVE_VARS, reset in `protocolRunSetup`. Icon 🏺 = delapouite/porcelain-vase (sheet 164 cells).
Measured in headless Chromium at 1440x820 (click) and 420x900 (tap) from the real carousel: Flow's
PLAY opened the protocol screen with six options, Past Capacity read "Locked." and START refused; at
100 Flush of 3s it opened and a run dealt 73 cards; Curio added K♥ with x1.5 pips (desktop) and J♦
with x1.5 mult (phone), once a level, audit 74/74; no page errors.

## r779 - Jeitinho sets the swap limit once, when taken (owner)
r767 made Jeitinho (Knack `free_range_t`) set the swap stock to 2 at every round's start. Owner: it
sets the LIMIT to `BAL.free_range_t.swaps` (2) when taken, and anything later raises or lowers it as
usual. `applyFreeRangeLimitOnce` (js/limits.js) is Tempo's pattern, run from `updateKnackList`;
its flag `freeRangeInitApplied` is reset in startGame and is in SAVE_VARS, and so is
`tempoInitApplied` now (it was not, so a resumed run with Tempo set its limits back to 2 again).
Measured at 1440x820 and 420x900: limit 3 -> 2 on taking it (stock 3 -> 2), a raise after it held
at 3 through two more `updateKnackList` calls, and the next round dealt 3 swaps.

## r780 - Jeitinho's ladder: two extra swaps, then 3- and 4-card swaps (owner)
`IMPROVE_PLAN.free_range_t` (js/improve.js) + `IMPROVE_HOOKS.free_range_t`: v2 and v3 each raise the
swap limit by 1 (`incrementLimit`, so Knock-On applies) and give the swap now; v4 lets SWAP take 4
selected cards (1st and 3rd trade places, 2nd and 4th: card i with card i + n/2), v5 takes 3 instead
(each card moves to the cell of the card picked before it, the 1st to the last one's), v6 both. The
selection is the ordinary one, so a hand size under the count stops it. **`swapSelected()`**
(js/input.js) is the one entry for the SWAP key, the S key and the wheel; `swapCountOk(n)` says which
counts work (also the SWAP key's armed look in render); `doSwapMulti(cells)` charges ONE swap (stock,
seconds, every counter), does the trades pairwise (Stacked's stacks follow), fires each on_swap
Sleight once beside the card it traded with, and slides every card from its old drawn place.
Measured at 1440x820 (click) and 420x900 (tap): the six sentences; limit 2 -> 3 -> 4 and then held;
4 cards A B C D became C D A B, 3 cards A B C became B C A, one swap each; at a hand size of 3 the
4th card would not select; no page errors.

## r781 - primes go off on the first trigger; forced triggers; trigger sounds; Undersight; Standing Order (owner)
- **The rule** (owner): a prime is one more TRIGGER of its Trick. All of a Trick's primes go off the first
  time it triggers in a hand: on the first card that triggers a per-card Trick, after the cards for a hand
  Trick. A multiply stacks (x2 with 2 primes is x2 x2 x2). A hand it does not trigger in keeps them. A prime
  earned by a hand still waits (it is granted after the hand scores). r772's "whole-hand repeat at the end"
  is gone. Face Value, 2 primes, K K K: the first King +10, +20, +20, +20; 130 pips (was 210).
- **How** (`calcPrimePass`, js/scoring.js): calcScore finishes the natural hand, then writes the extra
  triggers INTO the timeline as copies of the Trick's own events (a copy sits right after its original and
  is pinned to that replay, `onRep`; flagged `prime` + `primeN`, or `forced`) and reads the totals back with
  **`timelineEval`**, the walk the dance does. Checked first: across the golden test's 834 cases the walk
  lands on calcScore's own pips and mult every time, and no hand event comes before a card event.
  `tlBeatEvents(events, rep)` is the one rule for which events a replay plays (the dance, the scoring
  preview and the walk). A hand that can have primes or forced triggers always keeps a ledger
  (`calcNeedsTimeline`). The ledger bills the extras to "Primed fires" / the forced Trick.
- **Quarter limit** (owner): any number of primes may be HELD; at most the quarter's number go off at once
  (`primeExtraFor` = min(primes + permanent primes, `qrlLimit()`), permanent ones first), and only those
  are spent (`primeSpendFor`); the rest wait. r484's prime-SOURCE limit is gone. `trickFires` reads the
  same number. **Undersight** (epic Trick `undersight`): `qrlLimit()` is Infinity while held (`qrlLifted`).
- **Replays**: a primed replay Trick replays its first card that many more times (`REPLAY_SRC_TRICK`, in
  the card loop after the QRL cut): one prime on a 3-replay Trick is 3 more.
- **Standing Order** (legendary Knack `standing_order`, working name): primes go off on every trigger of
  the hand, every card and every replay (`primeEveryTrigger`). Still spent after that hand.
- **Forced triggers**: one more copy of the Trick's first trigger; a Trick that did not go off pays its
  listed value once (`trickForcedPayout`: one card's worth on the first card for a Trick tagged `card`,
  else after the cards). A forced trigger sets the primes off and spends them. **The x8 cap is gone.**
  `handForcedIds` (set from the banked ledger for the length of playHand) makes `trickFires` count the
  trigger, so a forced Trick's Focus / seconds / credits pay where their own site runs. **Not done:** a
  forced non-scoring Trick whose condition failed still pays nothing (its site never runs), and Focus
  Tricks are paid before the hand scores, so they do not see the force. Both need per-Trick behaviours
  (SCORING_REWORK.md). Dev -> Change the game now: "QRL also limits forced triggers" (`qrlForceCap`, off).
- **Dance** (js/score-dance.js): a prime's chips sit at random places round the Trick (`dncFly` `o.scatter`);
  each further prime of one Trick halves its gap and its flight (floor `DANCE_CFG.primeMinFlight` 240ms);
  numbers still land in order (`marks`). A prime stays with the trigger it repeats when adds are reordered.
- **Sounds** (`js/score-sounds.js`): a sound when a card or a Trick TRIGGERS (`sfxScoreCard` /
  `sfxScoreTrick`, catalog `score_card` / `score_trick`), a soft tick when a chip lands (`sfxScoreTick`).
  Settings -> Audio -> **Scoring sounds** (`SETTINGS.scoreSounds`): Sound pack (the pack's pip and mult
  sounds, default) and eight pairs (`SCORE_SETS`: keys and vibes, pluck and brass, felt and chime, marimba
  and glock, chip and stack, upright and snap, key and carriage bell, glass and bowl, blip and pickup).
  Variants: prime (a step up per prime, a tick in front), forced (a thump under it), a wild card (a fifth
  down, quieter), and a Trick's own tail (`scoreVoiceFor`: face-card Tricks get a three-note royal figure;
  `SCORE_VOICES` / `SS_TAILS` take custom ones). **Cut-off** (`ssVoice` / `ssPushAway`): each trigger sound
  is its own gain node; the next one drops the last to a third, fades it in 0.2s and bends its oscillators
  five semitones down. A voice swaps `window.sfxOut` while it is built: nothing else may hold it.
- **Other sounds**: Focus landing on the total plays `sfxFocusAgain` for every application, the first
  included (js/pmf-merge.js). High Roller's fly-to-preview is Lounge's. Every pack's discard is
  `packRiffleOut` (the riffle alone, falling in pitch; a forced discard longer and lower).
- **Knacks say it on the chip** (`knackNotice(id, text)` / `entityPing(type, id)`, js/tray-fx.js): a quiet
  notice (the drawer keeps it), a flash, a ring (`.ent-burst`) and `sfxEntityPing`. Understudy, Buddy
  System, Hallmark, Coin Toss, Curio, Green Station, Jugaad, Stacked, Finishing Touch, Stretch Goal. A
  chance Trick that went off pings too (`CHANCE_TRICK_IDS`, js/chance-count.js). **A new Knack notice uses
  `knackNotice`.**
- **Words**: keywords `prime` and `force` (js/keywords.js) are where the rule is said; the handbook's
  Primed entry and the tip follow. Understudy's sentence no longer explains priming.
- The scoring preview (`?lab`) prints PRIMED / FORCED lines where they happen and how many primes were kept.
Measured in headless Chromium at 1440x820 and 420x900 through `?lab`, dev mode on: the rule cases above
(2 primes, 5 primes with the limit on and off, a forced Trick with primes, Ornery x2 x2 x2, Double Take
forcing twice, Encore replaying its first card twice, Standing Order, Undersight), a 4-hand burst and a Flow
goal hand: no timeline drift, no page errors. Primes launched 75 / 46 / 26ms apart. Every pair's two sounds
and the variants built without an error. The golden baseline is rewritten in r782 (a new Trick moves the
harness's seeds; with Undersight held out only `tray36`, which has a forced trigger, differed).

## r783 - Undersight is a Knack and a protocol; the run screen; chance bursts everywhere (owner)
- **Undersight** is an epic **Knack** (id `undersight`; the r781 Trick row, its category entry and its
  unlock row are gone). `qrlLifted()` reads `hasKnack('undersight')`. **Locked until a QRL notice has
  printed 20 times, ever**: `qrlNotice` bumps the unlock counter `qrlnotice` (`ulBump`, so tours and test
  drives do not count) and `undersightEarned()` (js/qrl.js, `UNDERSIGHT_NEED`) is asked by
  `knackOfferable` and `survivalEntityBanned` (`undersightBanned()`: not earned, or inside its own
  protocol). The condition is never printed; the moment it is met prints "UNLOCKED: Undersight".
- **Undersight protocol** (`PROTOCOLS` row `undersight`, `open` + `need: undersightEarned`, in Flow and the
  Schedule): starts with the Undersight and Overachiever (`yoked`) Knacks (`mode.startKnacks`). Card
  rewards and card events are `UNDERSIGHT_PROTO.cards` (3) times as common: `cardOfferMult()` on Flow's
  chain `cards` and `deck` odds, the Balance Sheet's `blessed` tiles and the shop's Cards shelf;
  `eventOfferWeight(id)` (3 for `UNDERSIGHT_EVENTS`) through **`evWeightedPick(ids)`** in `openEvent` and
  `evWeightedOrder` for the Schedule's event pool (js/events-core.js). Its own difficulty key
  (`proto:undersight`); no protocol Knack. Measured: card events 32% of draws plain, 57% under it;
  Flow's cards / deck weights 3 -> 6.4 each after the Tricks share.
- **The run screen** (`js/run-select.js`, `css/run-select.css`): one amber console screen in place of the
  mode carousel AND the protocol screen. It draws into `#mode-select-inner` under
  `#mode-select-overlay.rs-console`: MODE (Flow / The Schedule as `[x]` boxes with their blurbs), PROTOCOL
  (every protocol; a locked one reads `[#]`), the protocol's rules in a double box, DIFFICULTY (the same
  `modeDiffHTML` / `modeDiffBind`), BACK / HANDBOOK / START RUN. `renderModeSelect` and `protoOpen` both
  hand over to it (`runSelectRender`, `runSelectOpen(base)`); the last mode started is kept in
  `lethe.runBase.v1` (stored only for the Schedule). `.rs-screen` is a size container: on a short glass
  (the office monitor is about 600 x 425 at 1440x820) everything is a size down and protocol blurbs hide.
  `MODE_FINALE_GROUP` and `MODE_EXTRA_LIST` are empty; Classic, Custom, Stacked and Poker Squares joined
  `MODE_HIDDEN_LIST` and start from dev -> Modes. The old card builders stay for the fallback only.
- **Chance bursts** (r781's `entityPing` / `knackNotice`) now cover every chance Knack: Swap Shop, Harvest,
  Curator (the boss growth roll), Knock-On, Time Slip, eeruh eeruh, Separation Anxiety, Trickle Charge,
  Perpetual Motion, Deluxe Subscription, and from inside calcScore Wait For Iiiit, High Roller's roll
  (not its guaranteed part) and the 4x4 Knack's force: calcScore leaves `_procs['kn:<knack id>']` (or
  `'ch:<trick id>'` for a chance Trick with no payout of its own: Insurance Policy) and the playHand wrap
  in js/chance-count.js pings them. Chance Tricks that go off outside the scoring sequence ping at their
  site: Second Hand, Hourglass, Suggestive, Coin and the Sword's credits, Buried Treasure.
Measured in headless Chromium at 1440x820 and 420x900 by real clicks: the run screen with seven
protocols, no name clipped; Undersight read "Locked." and START refused; 20 notices set the counter to
20, the Knack became offerable and the protocol opened; a Schedule run under it started with both
Knacks and `qrlLimit()` Infinity; two bursts drawn from two pings; no page errors. Golden: with the
old Trick row put back all 838 cases match (its removal moves the harness's seeds; baseline in r784).

## r785 - the scoring rebuild, stages 2 and 3 begun: Trick behaviours; forced triggers pay resources (owner)
SCORING_REWORK.md has the plan and a Progress section. `js/trick-fx/` (classic scripts, loaded right
after js/scoring.js):
- **`core.js`**: `TRICK_FX[id]` is a Trick's BEHAVIOUR, one function per moment; `fxDefine(id, def)`
  adds to it. `fxTrayWalk()` is the tray left to right as `{ inst, id }` (a fused Trick and Temp run
  their parts' ids; a switched-off Trick is skipped as `hasTrick` skips it; a second copy is skipped
  while `FX_COPIES` is false). `fxLive(moment, h)` is the walk filtered to behaviours that have the
  moment and pass `handWhen(h)`. `trickCount(id)`. Nothing in the folder reads the DOM. Godot: a
  behaviour is a script extending TrickBehaviour, the tray entry a TrickInstance, `h` / `x` the ScoreContext.
- **Moved out of calcScore** (asked in TRAY order now, golden test all match): the 21 per-card flat
  adds (`per-card.js`: `handWhen(h)`, `card(card, h, at)`; the `PER_CARD_PAYERS` table is gone) and the 9
  per-card x mult Tricks (`card-x.js`: `cardXMult(x)` returns a factor, or `{ f, replay: true }`).
  **A new per-card Trick is an `fxDefine` row in one of those files, not a branch in calcScore.**
- **Forced triggers pay Focus, seconds, pauses, credits and stock.** `forceableTrickIds` (so Temporal
  Rift, Obligatory, the 4x4 Knack and armed forces) now also lists Tricks with `fxForcedHasPay(id)`.
  (1) Condition met: playHand runs one speculative calcScore before `generateHandFocus` when
  `calcNeedsTimeline()` and sets `handForcedIds`, so `trickFires` counts the trigger at every site,
  Focus included (it used to be set after Focus was made). (2) Condition not met: `fxForcedSettle`
  (top of `runHandPriming`) pays each forced Trick the fire record does not hold: `TRICK_FX[id].forced(x)`
  if written, else the default `fxForcedPlan`, which reads the BAL row through `FX_RES` (key name ->
  focus / rewind / pause / credits / swaps / discards; `_per_card` keys x the hand's cards), once per
  forced trigger plus the primes that go off (`primeExtraFor`), which `runHandPriming` then spends. A
  quiet notice and the chip's burst say so. `FX_FORCE_SKIP` lists rows whose number is a cost.
  A payout that is not a plain listed number pays nothing forced until it has its own `forced(x)`.
- The scoring preview's F key arms such Tricks too.
Measured through `?lab` at 1440x820: Deluge forced on a Pair rewound 15s (0 unforced), 45s with two
primes and the primes spent; Lucky Sevens on 7 7 made 10 Focus plain and 20 forced, and 5 forced on
4 4; Release Valve forced +1 swap. Real hands with Rich Soil, Ornery, Get Even, What are The Odds and
Chorus and a replaying card at 1440x820 and 420x900: no timeline drift, no page errors. Golden: 834 match.

## r786 / r787 - the scoring rebuild: hand-level adds and multipliers are behaviours (owner)
SCORING_REWORK.md's Progress section has the table. 79 of 198 live Tricks now score from `js/trick-fx/`;
`hasTrick(` calls in js/scoring.js 130 -> 65. Golden test: all 834 cases match after each family.
- **`hand-add.js`** (39 Tricks): `handAdd(x)` returns `{ pip, mult }` for the whole hand. calcScore asks
  them through `_fxHandAdd(late)` at two places: above its "mult is at least 1" floor, and below it for
  rows marked `late` (the Tricks that sat there). `x` (`_hx` in calcScore): `hand, cells, cards, nat, n,
  streak, isRun, layers, h`. Tray order.
- **`hand-x.js`** (17 Tricks): `handX(x)` returns `{ pipX, multX }`. `_fxHandX(late)` asks them sorted by
  **`xOrder`** (calcScore's old order: a multiply rounds as it lands, so order can move a score by a
  rounding step; the owner has not decided on tray order). `xLate` rows come after the Sleights' pip
  multipliers (Legacy). `x.maxAll` is the largest same-rank group among all scored cards.
- **A new hand-level Trick is an `fxDefine` row in one of those files**, never a branch in calcScore. A
  Trick whose total is counted up inside the card loop still lives in calcScore (the list is in
  SCORING_REWORK.md).
- **The golden test** (r786) keeps a 7th field per case, the timeline hashed as a set, and `--check`
  reports "ORDER ONLY" apart from real differences.
Measured: golden 834 match; real hands through PLAY with Kindling, Twinners, Combo Score, Double
Bloom and Landfill in the tray at 1440x820 and 420x900, dev mode on: no timeline drift, no page errors.

## r788 - Curio's card flies out of the Knack (owner)
At the round's start the Curio chip pulses and its new card flies out of it (`curioFly`,
js/protocols.js): onto the board, or into the RECORDS button (`#btn-records`) when it went to the
deck. The board is already dealt when `curioRoundStart` runs, so where the card goes is rolled as if
it had been dealt: the board's share of the deck (`curioBoardSpots`: ordinary cards, not selected,
none in Stacked) against the draw pile. On the board it takes a random such cell and the card there
goes into the draw pile, so the deck still grows by one; its board element is hidden until the copy
lands. The card is in the draw pile first, and the board swap waits for a still board
(`curioWhenStill`: the deal, a fall, at most 4s). The copy is drawn at the board's zoom (r503) and
the drawn card's size (`CARD_VIS_W` / `CARD_VIS_H`). Reduced motion skips the flight. Measured at
1440x820 and 420x900 in Classic: both paths flew from the chip to their target, the cell stayed
hidden until the landing, deck count and audit matched, no page errors.

## r789 - ADHD, Hyperfocus's Knack; a round's first hand earns no speed bonus (owner)
- **ADHD** (rare Knack `adhd`, `PROTO_KNACKS` row for `hyperfocus`): Focus sitting on a whole
  multiplier holds `FOCUS_HOLD_TICKS` (2, js/focus-config.js) decay ticks before it fades; with ADHD
  `focusHoldTicks()` (js/protocols.js) is `ADHD_HOLD_MULT` (3) times that. Unlocked by a won
  Hyperfocus run, never offered inside Hyperfocus. Measured: at x2.0 Focus held 6 ticks, then fell.
- **No speed bonus on a round's first hand** (`generateHandFocus`, js/play-hand.js): with no hand
  before it (`firstHandThisRound`, or `lastHandTime` 0) the hand used to read as played at 0 seconds
  and took the full bonus (+12 at the run's start). Now 0. The handbook's speed bonus entry says so.

## r791 - ADHD can be offered inside Hyperfocus (owner)
A `PROTO_KNACKS` row with `ownRun: true` is offered inside its own protocol too (`protoKnackBanned`,
js/protocols.js). Only ADHD has it: the other three would do nothing in their own protocol, while
ADHD's longer hold matters most under Hyperfocus's fast decay. Still locked until a Hyperfocus win.

## r792 - the Turbo protocol (owner)
Open from the start (`open: true`), in Flow and the Schedule; its own difficulty key (`proto:turbo`), no
protocol Knack. `turboOn()` / `TURBO` in js/protocols.js.
- **Flow:** the quarter's clock starts at half the base (`flowSessionSeconds`: 300 -> 150; Starting Time
  raises still add in full). Reviews already had their own 2:00 (`FLOW_BOSS_WINDOW`), unchanged.
  **Every reward comes twice** (owner's pick of three ways): `turboDoubleQueue` puts a copy of each step's
  kind right after it, fresh offers, rarity floor kept; level-up chains (challenge card steps included)
  and boss chains; a forced penalty step is not doubled. A chain is always 2+ steps, so the plain single
  pick never shows.
- **Schedule:** one booking a slot on the wide 4 x 4 (`mapSlotCap()` is 1 when `mapTall()` or Turbo), so
  a booking is a level (`mapLevelStep` 1, quarter 6 levels, reviews at 6 / 12 / 18 / 24) and there is no
  R&R (nothing left behind). Reviews keep the lanes rule; each unlocks at `TURBO.reviewNeed` (3) bookings
  in its two lanes (`mapBossNeedN`). Shape decisions that used to ask the slot cap ask `mapTall()` now
  (`mapLevelSets`, `mapBossRule`). Rewards are unchanged there.
Measured in headless Chromium at 1440x820 and 420x900: Flow opened at 2:30, a level-up chain read
tricks, tricks / pick3, pick3, tricks, tricks and every step was taken by click to level 2; 1,000 random
Turbo Schedule walks: 0 strands, never two bookings in a slot, 3.9 bookings a quarter, review A 37% /
B 41% / hidden 22%. No page errors.

## r793 - Schedule tiles on a phone: a tap is not a hover (owner's bug)
In portrait the left review could not be tapped. A tap fires a hover first; the tile's `onmouseenter`
wrote its description into the toolbar (`mapBarInfo`), the toolbar grew, the list shrank and the review
row moved out from under the finger, so the tap never became a click. Tiles and reviews now use
`onpointerenter` / `onpointerleave` and act only for `pointerType === 'mouse'`; a tap shows the
description through `mapTileTap`. Measured by touch at 420x900, 375x667 and 390x844 over whole
quarters: every review tap landed (before: the left one failed from the first booking on); mouse hover
at 1440x820 unchanged.

## r794 - a mystery is revealed on the glass, not printed (owner)
Booking a mystery tile (or the hidden review) no longer prints "It was: ..." / "The review: ...". mapConfirm
sets `_mapReveal` ({ label, name, cls }); `mapFallOutAndClose` reads it once: the tiles, the times, the slot
rules and the toolbar fall out, then `mapRevealPlay` types one line in the middle of the glass ("> IT WAS:" over
the name in its kind's colour; an event by its own name, a challenge by its full name) through `bsType` at the
game's text speed, with `sfxPrintLine` and `sfxRewardTaken`, holds `MAP_REVEAL_HOLD` (1300ms) and the screen
closes as before. A tap ends the typing, a second the hold. The notice drawer still keeps the line (`noteMessage`).
Measured at 1440x820 (click) and 420x900 (tap): an event mystery read LUCKY DICE and opened the event, a priority
mystery read PRIORITY ACCOUNT and dealt the round; no page errors.
## r795 - event files; the Rewards Member Knack; the walkthrough reworded (`js/event-files.js`, owner)
- **Event files.** An event is FILED once it has been opened `EVENT_KNOW_NEED` (5) times, ever
  (`lethe.eventVisits.v1`, written only by `eventVisitNote(id)` from `openEvent` and
  `guidedOpenNamedEvent`; tours and test drives do not count; lore is not counted). Until then
  nothing names it ahead of time: the Schedule's line reads EVENT with "Opened n of 5 times."
  (`mapEventNamed(t)`, `eventShownDoes`), Guided's crossroads and the pick's event tile likewise.
  Filing prints "EVENT FILED: Name". `EVENT_DOES` holds a one-line "what it does" for the events
  whose shell has no flavor line; `eventDoes(id)` is the reader. **A new event gets a flavor line
  or an `EVENT_DOES` row.**
- **Builds -> EVENTS** (`bvEventsOpen`, js/builds.js; css/unlocks.css): its own screen, apart from
  the catalogue. A filed event shows its name, what it does and its count; an unfiled one is ????
  with five boxes.
- **Rewards Member** (rare Knack `rewards_member`): locked until `REWARDS_MEMBER_NEED` (15) events
  are filed (`rewardsMemberBanned`, asked by `knackOfferable` and `survivalEntityBanned`).
  `eventOfferMult()` is 3 while owned: Flow's chain `event` odds, the pick's event offer, and
  Classic's Next: Event destination tile (1 in 3 becomes 3 in 5). On the Schedule and in Flow, where
  a Balance Sheet had no destination tile, `REWARDS_MEMBER.grid` (50)% of ordinary sheets carry
  Next: Event and the close opens it (`finishInterludeRoute`'s map branch, `finishSurvival`); the
  Trick-minimum pass leaves that tile alone. Never on a prize, mini, penalty or Call It grid.
- **An event can be a pick-of-three offer**: `event: 2` in `SURVIVAL_PICK_WEIGHTS` and
  `GUIDED_PICK_WEIGHTS` (2 in 102). `eventPickEntry(out)` rolls the one event a screen may show (not
  in the walkthrough; Flow leaves out `FLOWR_EVENT_OUT`). Taking it opens that event through
  `guidedOpenNamedEvent`, and the pick's own tail (chain step, level-up, or the Schedule's `done`)
  runs when the event closes. The tile names the event only if it is filed.
- **Walkthrough** (js/tutorial.js): every step reworded shorter, and the stale ones corrected: pick
  order is the mult (r553), a second spare card refuses the hand (r652), a discard is one flat
  charge (r727) and the key's word is read (`tutDiscardWord`: DEFER in console mode), Flow's
  rerolls are the two keys (r441), leaving a slot early earns R&R (r707), no Flow shop button.
  The Trick slots step anchors the tray (the count is hidden under stock squares). `board` waits
  with no timeout and `entities` / `pick-three` wait 120s (`whenTimeoutMs`): at the default 20s a
  player still choosing a stop on the Schedule, or reading the payout, got the next bubble over it.
  The kicker tip and handbook entry no longer describe dropped cards.
Measured in headless Chromium at 1440x820 and 420x900: five opens through the real door filed Lucky
Dice on the fifth; unfiled Schedule lines read EVENT and filed ones their names; the event offer
was 1.9% of pick offers in Flow and on the Schedule and 5.8% / 5.4% with the Knack, never two on one
screen; Flow's chain event share 2.1% -> 5.6%; taken from a real pick it opened its event and then
dealt level 2 (Flow) or returned to the schedule; with the Knack 198 of 400 Schedule sheets carried
Next: Event (0 without) and taking it by tap opened the event and returned to the schedule; the
Flow and Schedule walkthroughs ran end to end with no page errors. Golden: 834 cases match.
Not shipped in the walkthrough yet: the shop and Balance Sheet steps still run only in Classic.

## r796 - Flow's event step is revealed on the board; the text blip (owner)
- **The reveal** (`revealEventOnBoard(id)`, js/reveal-line.js, loads after js/board-screen.js): Flow's
  `event` chain step passes `reveal` to `openEvent` (`opts.reveal(id)` runs after the event is picked
  and resolves to a cleanup run once the event is shown). What #grid holds falls out of its box
  (fill forwards, cancelled in the cleanup so the board under the event is whole), the board screen's
  glass comes up (`boardScreenOpen`, cls `rv-screen`), a block cursor blinks `REVEAL_CFG.beats` (3) times
  of `beat` (520ms), then "> EVENT:" types over the event's name (lilac, its own line) and holds `hold`
  (1100ms). A tap skips the beats, ends the typing, then the hold. The drawer keeps "Event: NAME".
- **The text blip** (`sfxTypeTick(k)`, js/audio.js; catalog `type_tick`, Board; mixer `detail` 0.8, gap
  20ms): a dry bandpassed key click over a 32ms square blip whose pitch steps through a pentatonic set
  per character. `bsType` plays it per non-space character when the controller has `typeSound: true`;
  the Flow reveal and the Schedule's mystery reveal (r794, which no longer plays the printer line) set it.
Measured at 1440x820 and 420x900 in Flow (a chain armed with event then tricks): the cursor blinked
~1.5s, the line typed THEME DRAFT / CLEAN UP with 17 / 14 blips, the event opened, Skip moved the chain
to its Tricks step with three offers and no board element left hidden; no page errors.
## r797 - one set of pick keys; event files in two steps; the tips and handbook pass (owner)
- **The pick's keys are the same in Flow and on the Schedule** (js/grid-pick.js, js/guided-mode.js):
  PLAY is CONFIRM, DISCARD is REROLL OPTIONS, SWAP is REROLL REWARD TYPE, Skip is a tile. A pick
  opened with `split: { onType }` wears Flow's split keys outside Flow (`gpSplit()`, `gpSplitTiles`,
  `gpRerollType`). `guidedOpenPickThree` passes it and takes `flowRrSnapshot()` (the free rerolls are
  the swaps and discards the round ended with; not for a pick an event opens, and not in Flow, which
  snapshots itself). The Schedule's type reroll (`guidedRerollType`, `GUIDED_TYPE_W`) turns the screen
  into Tricks, Sleights, Knacks, an improvement or the pick of three again (`guidedOpenKindPick`, on
  `flowrBuildOffers`); never Limits (the Raise obligation sells those). The r282 run-long reroll
  pool (`pickRerollsLeft`) no longer drives the Schedule's pick; the Reroll tile is hidden under the
  split keys and the DISCARD key calls its `_roll`. **The Schedule still pays Unspent for the same
  stock at the payout**, so leftover stock is worth more there than in Flow (owner to confirm).
  Paid prices print L¢ (`flowRrLabel`, `pickRerollAction`, Flow's Shop tile).
- **Event files, two steps** (js/event-files.js): one visit opens the file (`eventSeen`): Builds ->
  EVENTS shows its name, what it does and "visit n more times to reveal it on the Schedule". Five
  visits reveal it (`eventKnown`): the Schedule and the pick's event tile name it. Until then the
  Schedule line reads plain EVENT ("Something happens."), no count. Notices: EVENT FILE OPENED at the
  first visit, EVENT REVEALED at the fifth. Rewards Member still needs 15 REVEALED events.
- **Walkthrough:** Selection Size points at PLAY ("The squares on PLAY count it") and Trick slots at
  the tray's squares while stock squares are on (`tutStockSquares`); the scoring step says how hands
  grow (`tutGrowthLine`, read from `ns2`); the flush line reads "A run of 3 or 4 all in one suit is a
  flush as well"; the pick step describes the shared keys.
- **Tips and handbook** (js/insights.js, js/info-hub.js; an audit of every entry against the code): 55
  handbook edits and 19 tip edits. Corrected: pick order and the card ladder (select, pips_mult,
  hand_layers, replays, wild cards), hand families (natural_scaling, read from `ns2`), swap and
  discard seconds by difficulty (read from `swapSecondsBase` / `discardSecondsBase`), Flow's clock and
  level-up pay, round goals on the Schedule (set by the slot), reviews (`mapBossNeedN`), difficulty
  (per protocol, the list built from `DIFF_TIERS`), protocols (names read from `PROTOCOLS`; a Turbo
  entry), the pick's rerolls, events (priced skips), curse cards (a new `curse_card` tip), the
  improvement art, the one-on-one. Removed: the Seeds entry (no seed is shown to a player). The
  five dev-only mode entries carry `dev: true` and are not listed. Wording trimmed throughout
  ("liabilities" reads penalties).
- **Measured, no change:** a flush layers only when EVERY card in the hand shares the suit. A 5-card
  Straight with three hearts replays nothing; a Run of 3 or 4 all in one suit scores every card
  twice. A 5-card Straight Flush is one hand and scores each card ONCE (525 against a suited Run of
  4's 1,040 on the test board): owner to decide.
- **Open, found by the audit:** Old Tricks (Knack) does nothing under double scaling
  (`naturalScaleBonus` is 0 there) and its sentence is stale.
Measured in headless Chromium at 1440x820 and 420x900: the Schedule's pick by real clicks and taps
(free option rerolls 3 > 2, a type reroll to a Tricks screen, a paid reroll charging L¢5, CONFIRM
back to the schedule with the Trick owned); all 52 handbook entries and 28 tips build on the menu and
in a run with no error; Builds -> EVENTS showed revealed / "visit 2 more times" / ???? ; an unvisited
Schedule event read EVENT, a revealed one its name; the Flow and Schedule walkthroughs ran end to
end, no page errors. Golden: 834 cases match.

## r798 - Drag to play: the Schedule, and under a tip bubble (`js/controls.js`, `js/input.js`)
- `ctlLiveBoard()` asked `mapActive()`, which is true for a whole Schedule run, so in a Schedule
  round a released drag never played (and the drag-armed discard, the SWAP key on two selected
  cards, the wheel swap and the confirm-discard gate stood down too). It reads `mapScreenOpen`
  now: only the Schedule's own screen is a takeover. The SWAP key's guard in js/input.js likewise.
  Measured at 420x900 with touch drags in a Schedule round: 0 of 6 played before, 8 of 8 after.
- `pointermove` found the card with `elementFromPoint`, so a tip bubble (or anything else drawn
  over the board) stopped a drag where it passed underneath. On the live board a drag that finds
  no card under the finger now reads the board's cell layout (`cellAtPoint(x, y, true)`, r738's
  reader with the fall test lifted). A press that STARTS on the bubble is still the bubble's.
  Measured with a tip moved over the board: 0 of 4 played before, 6 of 6 after.
## r799 - suited runs layer; Crunch is a Schedule protocol; seeds; Old Tricks reworked; payout (owner)
- **A Straight Flush is not a hand type.** `rankHandForGroup` (js/hand-detect.js) no longer names it:
  a suited 5-card run is a Straight with the flush overlay on it, like a suited Run of 3 or 4, so
  every card scores twice. **Owner's rule for hands that are flushes by nature (a suited set, a
  suited Full House, future flush 5 / flush house): the rank hand plus the overlay, never a new
  name.** Gone from `ALL_HAND_KEYS`, `achievableHandTypes`, the challenge asks, Records' hand list
  and the legacy unlock paths. `HAND_BASE` keeps its row for Match-3 and Poker Squares, which name
  hands themselves. Perfect Storm reads "a Straight that is also a Flush" (`x.hand === 'Straight'`
  with a Flush layer). Measured: 5 6 7 8 9 of hearts 525 -> 2,100, replays 2 each; a Straight with
  three hearts unchanged (525). The golden baseline is rewritten in r800 (every case's suited
  straight hand x4, nothing else moved).
- **Crunch is a protocol of the Schedule only** (`PROTOCOLS` row `crunch`, `bases: ['map']`, open
  from the start, its own difficulty key). `protocolsFor(base)` / `protocolFits(id, base)` are what
  the run screen, the old protocol screen and `protoLastPick` read; `protocolMode` falls back to the
  base for a protocol that does not fit. The flag is what `crunchActive()` already read.
  `crunchSay()` prints the rules from the mode's own constants. `MODES.crunch` stays for saved runs
  and is off the dev Modes list. Its 13:00 was tuned for the old 4 x 6 Schedule: not retuned.
- **Seeds** (js/seed.js): every run plays on a seed. `seedForNewRun(pinned)` (startGame) takes the
  mode's or the walkthrough's pinned seed, else the one entered, else `randomSeedString()`, and
  clears `pendingRunSeed` so the next run rolls its own. `runSeedEntered` (SAVE_VARS) says the
  player typed it. The run screen's keys row has a SEED toggle and a field (`seedClean`: letters,
  digits, dashes, 16); `protoStart(base, proto, seed)`. The finale prints SEED with COPY
  (`seedCopy`); the share image and History already printed a seed. **`seedAuto = false`** in the
  headless tools (golden, sim, trick audit) keeps their runs unseeded. An entered seed counts for
  unlocks and tokens like any run (owner has not said otherwise). Handbook: Seeds.
- **Old Tricks** (Knack `old_tricks`, js/owned-offers.js): Tricks, Knacks and Sleights you own can
  stand on the store's Trick / Knack / Sleight shelves (`ownedOfferSwap` in the three shelf
  builders, `OWNED_OFFER.chance` 35% a slot, dev -> Probabilities). Buying one opens a typed board
  screen (`ownedAsk`): "You've purchased an entity you already own." / "Take additional copy?" /
  "Improve the original."; click a line, or on a mouse type one or two (1 / 2) and Enter. No key
  reaches the game while it is up. **A second copy only where it does something**
  (`ownedCopyBlock`): a Sleight always; a Trick only if its scoring is a behaviour in js/trick-fx/
  (68 today), it has no line and no pickup state, and a slot is free; a Knack never. A blocked
  option is shown dimmed with its reason; an owned entity that can do neither is not shelved.
  `FX_COPIES` is true: each copy in the tray runs its behaviour; both share the Trick's tier. Its
  old family-pooling rule is gone (it did nothing under double scaling). TBD: both copies' chips
  fly from the first tile; primes are read per id.
- **Payout:** `EFFICIENCY_SECONDS_PER_COIN` 20 -> 15. The Schedule pays no Unspent line
  (`unspentPays()`, js/data/cards.js): its leftover stock is the pick's free rerolls (r797). The
  payout board is a row shorter there (`payoutRows()`). Classic keeps the line.
- **Rewards Member** unlocks at 10 revealed events (`REWARDS_MEMBER_NEED`).
Measured in headless Chromium at 1440x820 and 420x900: the run screen lists Crunch under the
Schedule only and switching to Flow drops it; a Crunch run started at 13:00 with `crunchActive()`
true; the typed seed TESTSEED-9 dealt the same draw pile twice and the next run rolled its own; the
finale printed the seed; the Schedule's payout showed Interest and the bonus only, total right; a
second Perk Package took a K K K from mult 24 to 42 with no timeline drift; "three" was refused and
"two" improved the Sleight; a Knack's copy line was dimmed; an owned Trick bought in the real shop
by click and tap (L¢11) opened the screen over the shop, PLAY and Space did nothing, the copy
landed in the tray. All 54 handbook entries build. No page errors.

## r800 - golden baseline rewritten for r799
A suited 5-card run scores as Straight + Flush, so each of the 834 cases' suited straight hand moved (x4 with no Trick: 300 to 1,200). No other hand in any case changed.

## r801 - the Agentic protocol; Flow level-ups pay rewards again (`js/agentic.js`, owner)
- **Agentic** (`PROTOCOLS` row `agentic`, `open: true`, Flow and the Schedule, its own difficulty key, no
  protocol Knack; `agenticOn()`, `AGENTIC`). A LINE is `AGENTIC.minLen` (3) or more cards side by side in
  one row or column, up to the Selection Size, that `handComponentsFor` calls a playable hand with every
  card in it (no kickers). Sleights, stones and curse cards break a line. `agenticFind()` takes the most
  valuable one (`handWorth` summed, then length). A watcher (`agenticTick`, every 100ms) plays it once the
  board has been free for `settleMs` (220) with nothing selected (`_agFree`: no fall, tally lock, pause,
  held clock, held stack, cascade, full scoring queue, between-rounds screen). It plays through a QUIET
  cascade (`cascadeStart({ quiet: true })`, js/cascade.js: no banner, no start sound), so lines the fall
  makes go on in the same cascade. Everything else is the ordinary game; other hands are played by hand.
- **Focus applies once more** to a line's hand (`agenticFocusExtra()` in `focusExtraApplies`). The hand
  makes its own Focus but no speed bonus (`agenticPlaying()` in `generateHandFocus`).
- **The wait** (`agenticWaits(cells)`: the Selection Size is more than the line's length): the line is
  ringed (`#ag-wait`, a child of #grid, css/cascade.css; `.ag-pending` re-applied by `agenticPaint` from
  render's tail) with a bar that drains over `waitMs` (1500), counted only while the board is free. A
  pointerdown or a key anywhere cancels it (capture listeners, the tap still acts) and the line is
  DECLINED (`_agDeclined`, keyed by cells and card ids) for as long as those cards sit there. The wait is
  not part of the cascade: the board stays the player's. A short line found mid-cascade ends the cascade
  and gets its wait from the watcher. A line the game refuses to play is declined too.
- **Settings subsections**: a `SETTINGS_DEF` row may carry `sub`; `renderSettings` prints `.set-sub-title`
  above the first row of each. Controls -> **Protocol: Agentic** -> "Wait before a short hand"
  (`agenticWait`, default on; off = every line plays at once).
- The finder's cache signature reads each card's id AND its face: a rank can change in place.
- Run screen: on the short glass the protocols are 5 to a row (ten protocols on the Schedule, nine in Flow).
- **Bug fixed, live since r792:** `turboDoubleQueue` handed `flowrMaybeStart` its own list back outside
  Turbo, and the caller emptied that list before refilling from it, so every Flow level-up outside Turbo
  armed an EMPTY chain and paid no reward. It returns a copy now. Found because a goal hand went straight
  to the next level. (The walkthrough's plain pick and Turbo were not affected, which is how it hid.)
Measured in headless Chromium at 1440x820 (click) and 420x900 (tap), Flow and the Schedule: a line of 3
with Selection Size 5 showed the wait and played 2.3 to 2.4s later (1.5s + the pick and hit) with
`focusExtraApplies` 1; a tap on another card cancelled it and selected that card, and the line did not
come back; a key cancelled it; the same line played by hand read 0 extra; with the setting off it played
1.1s after appearing; a real SWAP that made a column line chained 2 and 3 hands in one cascade; a line
that cleared the goal opened Flow's reward pick (3 offers) with the watcher idle; Standard Flow's
level-up armed `["tricks","tricks","event"]` (was `[]`); deck 56 / 56; no page errors, no timeline
drift. Golden: 834 cases match.

## r802 - Agentic: the chain raises Focus; Employee of the Month (`js/agentic.js`, owner)
- **The chain** (supersedes r801's "Focus applies once more to every line hand"). A chain is the line
  hands played one after another with nothing done by the player in between (`_agChain`). Hand n of a
  chain applies Focus `agenticChainExtra(n)` = floor(n / `AGENTIC.chainEvery` (2)) more times: 1, 2, 2,
  3, 3, 4 applications. It starts over after a hand played by hand, a swap, a discard
  (`agenticNote(kind)`, called beside `rsNote` in doSwap, doSwapMulti and doDiscard), a cancelled wait, a
  round's end, or a still board with no line left (the watcher, after `settleMs`). A line that waits its
  1.5s is still part of the chain. The board frame reads AGENTIC · CHAIN n (`spec.tag(k)`, a new optional
  cascade spec field) and the hit reads FOCUS xN.
- **Employee of the Month** (epic Trick `employee_month`; the Trick a won Agentic run unlocks, offered in
  every run after that, Agentic included). Hands played in a row this round with no swap or discard
  (`eotm.n`, SAVE_VARS; `eotmSync` starts it over each level): the 2nd applies Focus 2 times, the 4th 3,
  the 6th 4 (`eotmExtraAt(n)`, read by `focusExtraApplies` for the hand about to be played, so the
  preview quotes it). The count moves in `agenticAfterHand` (top of `scalingCount`): calcScore is
  read-only. Ladder (`IMPROVE_PLAN`, BAL switches): v2 one discard between two hands is allowed
  (`discards`), v3 the 3rd, 5th... take the bonus of the hand before them (`carry`), v4 one swap between
  hands is allowed (`swaps`), v5 every other hand has `prime_chance` (30%, `luckRoll`) to prime a random
  other Trick, v6 every hand adds one (`every`: 2, 3, 4...; the prime roll on every hand from the 2nd).
  Icon: the trophy (a `TRICK_CATEGORIES` row of its own, no sheet rebuild). Tray live line: the hand's
  place in the row and its Focus count.
- **A protocol can unlock a Trick**: a `TRICK_UNLOCKS` row on the stat `pwin:<protocol>`
  (`unlockRunEnded` bumps it for a won Flow / Schedule run), so the ordinary lock, goal text, notice and
  Builds record apply. `protoTrickFor(id)` finds it; the run screen's line (`protoKnackLine`) reads
  "Win a run to unlock its Trick." / "Its Trick is unlocked." (the name once it has been taken).
- **Golden test**: `--hold id,id` leaves Tricks out of the list. A NEW Trick moves every later case's
  seed (the random line placement), so check the old cases with it held out, then rewrite the baseline.
  Here: 834 cases match with `--hold employee_month`; the baseline is rewritten in r803.
- **Open (owner):** Focus applied n times is the multiplier to the nth power, so a long streak at v6 is
  very large (the 6th hand at Focus x2 is x64). The streak starts over each round, Flow's levels
  included; no cap.
Measured in headless Chromium at 1440x820 and 420x900: a chain of four line hands read 0 / 1 / 1 / 2
extra applications and CHAIN 1 to 4; a new chain 0; a swap mid-chain 0, 0; three lines that each waited
1.5s 0 / 1 / 1; a cancelled wait set the chain to 0. The Trick in Classic: v1 0 1 0 2 0 3, a discard or a
swap started it over; v2 one discard kept it, two broke it; v3 0 1 1 2 2 3; v4 one swap and one discard
kept it, two swaps broke it; v5 (roll forced) primed another Trick on hands 2 and 4 only; v6 0 1 2 3 4;
a new level read 0; all six sentences; locked and out of the pool before `pwin:agentic`, offerable
after; a real hand through PLAY with the Trick: no timeline drift. The chain and the Trick together
0 / 2 / 1 / 4. Deck 56 / 56, no page errors.

## r803 - golden baseline rewritten for r802
Employee of the Month joins the list (838 cases). Its place in the Trick list moves the random line
placement of the cases after it, so line Tricks' cases change with no scoring change (the 834 old
cases matched with it held out, r802).

## r804 - the base card buff is +25; the Trick audit (owner)
A flat card buff offered anywhere is +25 pips or +25 mult (was +10 to +15 pips, +8 to +12 mult):
the deck editor rows (`FLOWR_DECK_OPS`, read by the Balance Sheet's buff tiles, card packs, the
Reserve, the Lockbox, `rollBuffs` / `rollEditorBuff` and so every event, challenge reward and Knack
that rolls one), the shop's buffed cards, the Balance Sheet's fallback Blessed Card, the Bench's mult
boon, Bargain's two pips trades, Dealer's Choice (`DEALER_BUFFS`) and the payout pick's Boost
(`BAL.payout_pick`). x buffs, replays, time, credits and Card Upgrade's growing buffs are unchanged.
TRICK_AUDIT.md lists the Tricks outside their rarity's average and the recommended new numbers for
the Tricks and Knacks that buff cards (not applied). Golden: 838 cases match.

## r805 - the owner's pass: the Investment, the phone trays, the chips, the fly-in, Whiteout
- **CONFIRM is never see-through**: `#btn-play.reward-buy:disabled` keeps its grey and drops the
  r381 opacity (css/grid-pick.css).
- **Phone trays are two stacked bars, the only layout** (`css/phone-trays.css`; the Settings rows
  Trick tray on a phone / Phone tray layout, `js/tray-zigzag.js`, its CSS and dev knobs, the r399 tilt
  and the r408 turn-taking are gone). `fanTrickTray` has one rule in both orientations: a row that
  fits is a row; one that does not tucks to at most half a tile hidden and then scrolls sideways. A
  covered Trick still comes forward under the pointer or a thumb (js/tray-lift.js).
- **The Investment** (`js/investment.js`; event id `altar` frozen; `investment` in SAVE_VARS): two
  choices. CREDITS: everything you hold until the next quarter opens, then one roll of
  `INVEST.outcomes` (60% +5% a level, 10% +10%, 10% +20%, all compounding over the levels passed;
  20% half back). A TRICK: a Trick (switched off through `altarTrickLocked`) and an amount from a
  slider; every round that starts before the quarter turns has credits x 2% to improve it
  (`investmentRoundStart`, from startRoundTimer once a level); the credits are spent. Unprinted
  (owner): all your credits, 10 or more, improve it at least once. `investmentSettle` pays as the
  quarter turns (`rolloverQuarter`; Flow's `survivalBossBookkeeping`) and `investmentReportMaybe`
  types the result on a board screen ("> INVESTMENT") after the quarter card, or before Flow's
  post-review rewards. The r590 timed boosts are no longer offered; their tick and readers stay
  for saved runs.
- **The fly-in** (`js/entity-flyin.js`, `css/entity-flyin.css`): a screen that shows something you
  own flies it in from where it lives (its tray chip, the Sleight on the board; RECORDS for a card)
  and leaves a dotted outline in its rarity colour (`.efi-gone`) until the screen is gone (a 400ms
  watch restores it, re-rendered chips included). `entityTileHTML` stamps `data-ent-id`;
  `efiScan(root)` runs from `evShow` (every event: Spin to Improve, Restructuring, Line Shift, the
  Editor, Trade a Trick, the Investment's Trick row...), `gridPickRender` (Flow's Improve step),
  `renderRewardTiles` (improve tiles, tagged there) and `renderShopGrid` (Old Tricks' owned shelf
  items). `efiCardsIn` flies the deck picker's first 14 cards from RECORDS. Slot reels built with
  `fillFrom` start BLANK and fill as the first spin runs (`efiBurst`): Card Slots from RECORDS,
  Entity Slots from the chips. The riffle is `sfxFlipShuffle`, once a batch.
- **The deck picker** (`evDeckPicker`): cards 46 x 62 (were 36 x 48); a row tucks until 60% of
  each card shows, then it SCROLLS sideways (finger, mouse drag, wheel; `.edp-wide`). Seven
  screens show the whole deck through it: Clean Up, Deck Trim, Card Upgrade, State Change, Rewire,
  the Plinko edit and the challenge card pick (Card Slots and the Forge show a subset).
- **Small fixes**: Starting Time's text loses "(rewinds can carry you above it)"; the slot cabinet
  zooms to 88% of its room (`SLOT.fitShare`); the Focus readout is the number alone, 13px, brighter
  and outlined in black (css/skin-machine.css); the +15s Round tile is +10s in Flow; Records opens
  from the pause menu (a button) and over an event (`recordsClockHeld`: it takes the clock only when
  nothing else holds it; z 440); the event bar's pause and records chips are hidden in console mode,
  where the real keys are in reach.
- **DISCARD double tap counts once**: a press within 500ms of a discard that ran is dropped
  (`_lastDiscardRun`, js/tricks-ui.js); it used to arm the next drag and take the next hand too.
- **Line Quotas**: a 3-line round asks 20 / 30 / 40% of the goal, smallest first (`QUOTA_LINE_SHARE`);
  the Relay's three bars are the same shares and `QUOTA_RELAY_CARRY` is 0 (nothing rolls over). The HUD
  meters are equal, faint until filled, each printing its goal short (`qShort`: 37.5k) in its colour;
  the Relay's bar sections print theirs; the grid bands carry no number pills now. In console mode the
  goal text hides under the meters.
- **Records**: the limit circles are gone; Still drawable is two columns of rank and count, Ace
  high (`recRanksShown`, also the deck map, the card view and the deck picker); the hand family and
  Focus strips are wide notched meters (`.rh-prog`).
- **Score chips** (`PARTICLE_CFG`): black plate, the chip's colour as outline and ink, VT323, size
  30 opening at .35; a chip appears near the middle of its source at a spot clear of the chips out
  (`ptSpawnSpot`, at most half covered unless more than 6 are out) and lands at least 150ms apart
  from every other landing (`ptStagger`, pushing a start back up to 220ms); `TALLY_CFG.hold` 600.
- **Live lines** for Wellspring, Expense Account, Firesale, 401, To the Clouds, Heartwood, First
  Fruits; Overtime's counts the cards scored from its line.
- **Whiteout** (rare Knack `whiteout`): when a hand is played, one more card touching the selection
  that makes a better hand (or a hand where there was none) is played with it (`whiteoutAugment`,
  js/play-hand.js, after Roll Call; the Selection Size holds).

## r806 - still numbers; letters from 100k; a Sleight's charges x / y (owner)
- **The PIPS / MULT / FOCUS figures never move when they change.** Every value animation is a
  flash now, not a transform: `val-tick` (the dance's tick on each write), `pmfJitVal` (the fuse's
  jitter) and `digitScroll` (the HUD's digit change, which slid 6px up). The box pops were already a
  brightness flash in console mode.
- **Letters from 100,000 up:** `fmtBig(n, small)` (js/labels.js) reads 100k, 346k, 1.2m, 12m, 3.2b;
  under that the caller's own style. Read by the dance's PIPS / MULT writes, `fmtM`, `_pmfFmt` (the
  fused product and the score on MULT / FOCUS) and `animateDigitEl` for the three box ids. SCORE keeps
  its odometer.
- **Records:** every Sleight prints CHARGES x / y (`sleightCapOf` for the y; ∞ stays ∞) under its tag
  in both Owned views, and the Deck tab's Sleights list reads left / of.

## r807 - the slots open empty and fill before the first pull; the reels divided (owner)
`evSlotMachine` with `fillFrom` (Card Slots, Entity Slots; js/event-slot-machine.js) runs the
fill as the event OPENS, not on the first pull: the reels are blank while the window comes on
screen (`SLOT.openHold`), the copies fly in from RECORDS or the tray chips (`efiBurst`), then the
reels light left to right every `SLOT.openStep` with the brake's flash and clunk, and the
machine's `ready` promise resolves `openTail` later. The events start `floorBusy` / `plBusy`
true and clear them on `ready`, so PULL is off until then (about 2.5s at the default animation
speed; instant with Skip transitions). `.evt-blank` is per reel now. The three columns are
divided (css/event-toys.css): a 10px gap, a lit rim round each reel and a raised bar in each gap,
both box-shadows because a reel clips its children; the brake's flash is an outline, so it no
longer wipes the rim. Measured in headless Chromium at 1440x820 and 420x900: both events opened
with every reel blank, PULL off, seven copies in flight, reels lit F B B / F F B / F F F, PULL on
at 2.4-2.6s, a pull then ran and finished; no page errors.

## r808 - Old Tricks at ordinary odds; a typed seed counts for nothing (owner)
- **Old Tricks** (js/owned-offers.js): an owned Trick, Knack or Sleight now joins its store shelf's pool
  at the ordinary odds (`ownedAllowIds(type)` lets the offerable owned ids past each shelf's "not owned"
  filter; `ownedMark(type, payloads)` turns a payload of a held id into the copy-or-improve buy, read off
  the payload's `_def`). r799's 35% a slot (`OWNED_OFFER`, `ownedOfferSwap`, its PROB_TABLES row) is gone.
  Measured, 9,000 Trick slots with a 61-Trick pool: the owned Trick 1.36%, another Trick 1.78% (a fair
  share is 1.64%); none without the Knack.
- **A run on a typed seed counts for nothing** (js/unlocks.js): `unlockPaused()` is `unlockTour()` (the
  tours, labs and test drives) or `seedRunPaused()` (`runSeedEntered`), so unlock counters, Trick unlocks,
  win tokens, difficulty tiers, protocol wins and Knacks, event files, discoveries and the lore event all
  stand down. `trickLocked` asks `unlockTour()` only, so a seeded run still keeps locked Tricks locked.
  The run screen's rules box says "A run on a typed seed unlocks nothing." while SEED is on; the finale
  reads "typed, did not count"; the handbook's Seeds entry says so.
Measured in headless Chromium at 1440x820 and 420x900: a run started on ABC-123 by real click and tap
counted nothing, kept a locked Trick locked and printed the finale line; the next run rolled its own seed
and counted. Golden: 838 match. No page errors.

## r809 - Old Tricks reaches the reward picks; "a seeded run" (owner)
- **Old Tricks** now also lets owned Tricks, Knacks and Sleights into the pick of three (Flow's
  `survivalBuildPools`, the Schedule's `guidedPickPools`) and Flow's Tricks / Knacks / Sleights chain
  steps (`flowrBuildOffers`), at the ordinary odds (`ownedAllowIds`). An offer you hold is marked
  (`survivalMakeOption` / `guidedPickOffer` wrap the old bodies, now `_survivalMakeOption` /
  `_guidedPickOffer`; "You own this." leads its text) and taking it runs `ownedTake(type, def, then)`:
  the copy-or-improve screen, then the pick's own tail (Flow's next step or level-up, the Schedule's
  `done`). An owned Trick is not refused for a full tray (improving needs no slot). The Balance Sheet
  and Classic's pick are not included. `ownedShelfPool` leaves out `SURVIVAL_STACKABLE_TRICKS` (a second
  one is an ordinary take there). `ownedApply` repaints only the shop. The Knack reads "can be offered
  in the company store and in reward picks".
- **Wording** (owner): "a seeded run" everywhere: the run screen ("A seeded run unlocks nothing."), the
  finale ("seeded run, did not count") and the handbook.
- Owner: Classic keeps its Unspent line at 2 credits each.
Measured in headless Chromium at 1440x820 (click) and 420x900 (tap), Flow and the Schedule: before the
Knack the owned Trick was in neither pool, after it in both; over 6,000 Flow Tricks-step offers the owned
Trick showed 3.6% against another common's 3.4% (38 in the pool); a real pick with it first read "You own
this.", CONFIRM opened the screen with the copy line dimmed (a Trick that is not a behaviour yet), Improve
took it to v2, then Flow levelled up and the Schedule's pick ran its `done`. Golden: 838 match. No page errors.

## r810 - the owner's calls from the Trick audit (TRICK_AUDIT.md)
Perk Package +12 mult (the common mult-per-card average; was 6), Odd One In +13 (was 7), Equal
Opportunity +14 per card (was 8), Twynergy +1 Focus per card (was 4; its improvement step 2 -> 1),
Hands of Blue is rare (was epic). Company Time is not changed yet: it rewinds only on a 5-card
Flush (`hand === 'Flush'` in play-hand.js), though its sentence says "Flushes". The rest of the
audit is on the Trick Tuning page (the Trick Pool Triage artifact, rebuilt) for the owner to tune.

## r812 - Same Old needs a streak of 3; The Heron pays 3 a second (owner)
Same Old (`echo_hand`, common) replays every card on the 3rd and later hand of a same-hand streak
(`BAL.echo_hand.streak` 3, read in calcScore through `TB`; was "the same hand type as the last one",
a streak of 2). It has a template now, so the number prints from BAL. The Heron (`patience_reward`,
rare) is +3 mult a second since the last hand (was 2; the improvement step stays +0.5). Golden:
only those two Tricks' cases move (46, tray02 holds Same Old); baseline in r813.

## r814 - "round" is "level"; Flow's clock cards read the quarter; the owner's numbers
- **Wording (owner):** every player-facing "round" is "level" (360 strings across 60 files, done by a
  string-literal sweep that skipped comments, code, SVG attributes and "round" meaning circular). The
  `round` keyword is gone; `level` is the one keyword (broad), and its sentence says what a level is
  (in Flow: the clock runs across the quarter). Dev panel text, labs and tours were left alone.
  **A new player-facing line says "level", never "round".** Code names (`roundSeconds`,
  `roundGoal`...) are unchanged.
- **Flow's clock cards measure the quarter** (FLOW_TIME_TRICKS.md, every row built). One reading in
  js/hand-detect.js: `clockStartSecs()` (Flow outside a boss: `flowSessionSeconds()`; else
  `roundStartSeconds`), `clockElapsed()`, `roundFractionRemaining()` (now the quarter in Flow, so
  Early Bird, Night Owl, Crunch and Time and a Half's thirds are the quarter's; `moneyRoundLeft` just
  reads it), `clockLeftSecs()` (Sands of Time, In the Black, Cornered: capped at 180s in Flow, Sands'
  long-clock doubling off there) and `clockSpanKey()` (Stacked's counter). Readers: The Swift,
  Seniority, Eagle Eye's start, the per-minute gate (Study Hall, Temporal Rift), Understudy, Stacked,
  the cooldown rings, the preview lines and the tray's live lines. Hallmark and the Woodpecker keep the
  LEVEL (`_elapsedRound`); Hallmark's mark is rolled inside `HALLMARK_FLOW_LEVEL_SECS` (40s) in Flow.
  A Flow level-up inside the quarter keeps the quarter's counters (`_flowKeepClock` in
  triggerLevelUp: Eagle Eye's swap mark, the per-minute gate, Understudy's mark, Tempo's drip, the
  clock-mark charges); a boss window restarts them (`flowTriggerBoss`). Punctuality (`time_bank`) and
  Safety Net are in `FLOW_BANNED_ENTITIES`. **In Flow their sentences say "quarter"**
  (`flowWordApply`, end of `applyEntityTiers`: phrase swaps in `FLOW_QUARTER_PHRASES`, kept
  reversible on the row as `_lvDesc`, so a fused Trick carrying a phrase is covered). Time and a
  Half's "In Flow the level is the session" sentence is gone.
- **Fixed, older than this pass:** closing the pause menu re-ran `startRoundTimer`, which reset
  `roundStartSeconds`, so every "since the level began" Trick (The Swift, Seniority...) started over
  after a pause, in every mode. `startRoundTimer({ resume: true })` / `startBossTimer(opts)` keep it.
- **Numbers (owner):** The Swift +8 mult per 10s (was 6; its ladder starts at 8), Eagle Eye +10 per 5s
  (was 15), Flow State +20 pips per card (was 15), Hyper Focus 5x the Focus multiplier (was 2x; +1 an
  improvement), 3rd Down +5 Focus (was 3).
- **Focus readout:** x10.0 and up (four characters) is set at 10px (`.fr-long`) and the readout never
  sits above the gauge's top (`focusPlaceReadout` clamps it). Measured at 1440x820, 420x900 and 375x667
  at caps 20 / 45 / 70 / 100: inside the gauge every time (x10.0 was 1px wide on a phone and 32px over
  the top on a desktop).
Measured in headless Chromium at 1440x820 and 420x900: Classic sentences read "level"; in Flow, The
Swift at 70s into the quarter paid +56 mult before and after a level-up (it used to read 0 after it),
Eagle Eye's swap mark and Understudy's mark survived the level-up, the six clock sentences read
"quarter" in the pool and the tray and "level" again in the next Classic run, Punctuality and Safety
Net were banned, a pause left the level's start alone. Golden: only Swift, Eagle Eye and Hyper Focus
cases move (and tray34, which holds one); baseline in r815. tools/scoring-golden prints
`GOLDEN_SHOW` differences (default 60).

## r815 - golden baseline rewritten for r814
The Swift, Eagle Eye and Hyper Focus cases (and tray34) move with the new numbers; nothing else changed.
## r814 (main) - PAUSE cannot open under the end screen (owner's bug)
At the finale, PLAY AGAIN / HOME / ENDLESS went dead after pressing PAUSE, or after leaving the tab or
app (`letheOnHidden` auto-pauses; its run-over test still read the pre-r634 `#end-overlay`). The pause
menu opened UNDER the finale (z 10002) and its clear full-screen overlay took every tap on the keys.
`finaleOpen()` (js/finale.js) is true while the end screen is up; `pauseGame` returns on it (so the
PAUSE key, Records' pause and the tab-hidden pause all stand down; the PAUSE key refuses), and
`showFinale` lets go of a pause menu that was already up, starting no timer. Measured by real clicks at
1440x820 and 420x900 (Classic loss, Flow win): PAUSE, Records, PEEK, DETAILS, SHARE, then PLAY AGAIN
started the run; pause works again in the new run; no page errors.

## r814 numbering
Two sessions shipped r814 in parallel: the round/level and Flow clock pass (above, with its r815
baseline) and the end-screen PAUSE fix (above it, on main). The merge that joined them is r816.

## r817 - the averages pass; Hyper Focus applies Focus again; the Focus number fits (owner)
- **Owner's calls:** **Hyper Focus** (rare) no longer adds mult per card: while Focus is over `share` (50%)
  of its limit, the Focus multiplier applies `extra` (1) more time (`focusExtraApplies`, js/scoring.js).
  Ladder (`IMPROVE_PLAN`): 50 / 45 / 40 / 35 / 30%, v6 25% and twice more. Tags focus / hand / held.
  **生きがい** (`wellspring`) is +1 mult per 10 Focus made this run (was 30) and common. It counts all
  Focus made, before the cap (`focusGenGame`, in `addFocus`); the sim bot makes about 25-35 a level.
- **My recommendations, applied (owner: "apply your other recommendations")**, toward each rarity's
  average by bonus type (TRICK_AUDIT.md, the Trick Triage page). Common pips per card 18 to about 15:
  Cash Cow Aces 42 -> 31, Right Place 25 -> 20, Express Lane / Face Value / Early Bird 20 -> 15, Get
  Even 16 -> 15; Enriched +100 -> +60 a hand. Rare mult per card 12 to about 16: Esprit de Corps 15 ->
  20, Equal Opportunity 14 -> 18, Odd One In 13 -> 18, Lie Down / Stand-Up 12 -> 16, Work-Life 10 ->
  15. Crossroads' Focus 25 -> 10 (mult 25 kept). Company Time 15s -> 8s, and its sentence says what it
  always did: a 5-card Flush. Epic: Corporate Culture x5 -> x3.5, Ornery x2 -> x1.75, Twinners x3 ->
  x2, Água mole +20 -> +14 Focus, High Voltage / Live Wire x1.2 -> x1.5 (v6's second line too), Feelin
  Lucky x1.25 -> x1.5, Rerun x1.25 -> x1.4, Growth curve starts x1.5, Partnered x1.5 -> x2, Red Water
  Diamonds +25 -> +40 mult, Threepeat +40 mult / +13 Focus, Four Times a Zombie +40 / +40 / +13 Focus,
  Compound +0.3 a hand. Legendary: Blackjack x3 -> x5, Five Stack +25 pips, Buried Treasure x1.25,
  Relentless x0.1 a spade. Card-buff Tricks (TRICK_AUDIT's table): Middle Management +16, First
  Impressions +10 (ladder +10), Board of Directors +20, UVP +10 / +10 (ladder +20), Matrix Management
  +6, D6 2-12, Hallmark +25 / +25, Naturalist +10 (ladder doubled; its second buff +10 mult), Catalyst
  +20 / +20 (ladder doubled), Pivot +20 mult. Fused Tricks keep their own rows. The ladders that wrote
  a base number (`IMPROVE_PLAN`) now start from the new one. Literal sentences were regenerated from
  the templates so the data file matches.
- **The Focus number never leaves its gauge:** in console mode the readout was `left: 50%` with
  `max-width: 100%`, so its box was half the gauge wide and a long number spilled to the right. It is
  `width: max-content` now, and `focusReadoutFit` (js/focus.js) steps the font down until it fits, in
  every skin. The number carries no x (r805; the console FOCUS box drops it too, r486). Measured at
  1440x820, 420x900 and 375x667 at caps 20 to 100 and with a forced "123.4": inside every time.
Golden: only the Tricks above move (and the trays that hold them); baseline in r818. A real hand with
Hyper Focus over half Focus played with no timeline drift at 1440x820 and 420x900.

## r818 - golden baseline rewritten for r817
Only the Tricks r817 retuned (and the trays holding them) moved.
## r817 (main) - a finished run stops (owner's bug: reward keys showing under the end screen)
Nothing marked a LOST run as over (`roundEnded` is only set on a cleared goal), so `playHand` still
worked after the loss: a hand that then cleared the goal ran the goal exit, and the interlude / Flow's
pick opened UNDER the finale and took its keys (CONFIRM / REROLL where PLAY AGAIN / HOME were).
Measured before: Classic clock-out then a hand: `interludeActive` true under the finale; Flow boss
loss then a hand: PLAY read CONFIRM. **`runIsOver()`** (js/finale.js; `runOver`, `runOverSet`) is set by
`showFinale` and by the two losses that wait a beat before it (a failed boss, 1.2s; a failed
challenge, 2.3s), cleared by `closeFinale` (PLAY AGAIN, ENDLESS) and `startGame`. While set these
return at once: playHand, doDiscard, doSwap, doSwapMulti, swapSelected, onCardTap, reshuffleTap,
severanceTap, the Focus bar's double-tap, cascadeStart, agenticTick, startRoundTimer, triggerLevelUp,
startInterlude, survivalShowPick, openGridPick, openRewardGrid, openShopGrid, openEvent,
flowrMaybeStart, flowrStartBossChain. **A new way to act on the board, or a new between-rounds
screen, asks `runIsOver()` first.** A winning hand already scoring when the clock would run out is
still a win (the goal hand stops the clock; unchanged). Measured at 1440x820 and 420x900 (Classic
clock-out, Flow boss loss): taps, a drag and a direct playHand under PEEK did nothing, no screen opened
in 8s, PLAY AGAIN started a run that takes taps and hands; Flow's 4th boss won by a real hand, then
ENDLESS opened the prize grid. Golden: 838 cases match. No page errors.

## r817 numbering
Two sessions shipped r817 in parallel: the averages pass (with its r818 baseline) and the finished-run stop (on main). The merge that joined them is r819.

## r820 - every corner: pixel notches in console mode, slightly rounded outside it (owner)
`js/corners.js` (loads just before bootstrap). At load it reads every style rule in the game's
stylesheets that rounds a corner and writes an override for it into `#corners-style`, inside the
same @media / @supports, `!important`, the selector wrapped as `html.<look>.<look> :is(...)` so it
beats the rule it copies. **Console mode** (`html.skin-machine`): each rounded corner becomes a
square notch `CORNERS.notch` (3) design px deep, `corner-shape: notch` (border, background and
shadows follow the cut; a layer with `border-radius: inherit`, the glass domes, takes
`corner-shape: inherit`). A browser without corner-shape (Safari and Firefox today) gets square
corners. **Outside it** (`html.tray-flat`): each rounded corner is `CORNERS.round` (4) px, a smaller
radius kept. Left alone: circles and pills (a corner at 25% or more, or 50px or more), anything
through `var()` / `calc()`, cards (`:not(.card)`: their stock has its own steps), the dev panel.
A new rounded corner in a stylesheet is picked up by itself; one set from JS (inline) is not.
**Chrome will not let a page read its own stylesheets over `file://`**, so opening index.html from
disk shows the old corners; the live site (https) and any served copy get the pass. To test it
headless, serve the files (a Playwright `page.route` that fulfils from disk works). Measured at
1440x820 and 420x900: 1,055 override rules; console screens, keys, buttons and the housing
notched, flat trays and keys at 4px; board, Balance Sheet, shop, event, Records and Settings
drawn with no page errors; frame rate during a hand the same with the pass on and off (33-46 fps
either way, run to run).
## r821 - the score merge is LEDs: lit squares fly in a random order; the total rests 500ms (owner)
- **LEDs** (`leds`, the default carry look; `auto` is LEDs; js/pmf-merge.js `_pmfLedCarry`). A number
  leaving its tray, and the number the tray it lands in held, are both drawn as lit squares (the keys'
  5x7 grid `kdGlyph`, sized and placed the way `ledDraw` draws a readout) on ONE canvas over
  `#score-subboxes` (`.pmf-dots`, `_pmfDots`). The squares set off in a random order over 45% of the
  carry and fly, stepped a whole square at a time, to the squares of the new number, taking its colour.
  Both values are hidden from the first frame (`.pmf-dots-hide`; the LED matrix's canvas beside a
  hidden value too), so no old number is left where it was; the tray shows its own figure again when
  the last square lands. Too few old squares: the extra ones start from a random old square. Too
  many: the spare ones fly to a random new square and go out. **Nothing shakes, lifts or pops** in
  this look (no `pmf-jit-val`, no `_pmfPopVal`). The carry ends on a timer, not on frames (rAF stops
  in a background tab); `_pmfDotsClear` runs from `pmfResetNow` and the split.
- **Sounds:** PIPS landing in MULT plays `sfxPipsCombine` (catalog `pips_combine`, a row in every
  pack: two dry clacks and a short note); Focus landing keeps `sfxFocusAgain(k)`. Every carry look
  uses the pair (`pipsIn` in `_pmfCarry`); before, both played the Focus sound.
- **The rest:** `pmfMergeIn` waits `PMF_CFG.rest` (500ms over the tally's pace, 120 at least) after
  every look's fuse, so the total sits in its tray before `pmfFlyToScore`.
- The look store is `lethe.pmfLook.v2` (a look chosen under v1 is dropped, so LEDs shows). Rise,
  Stamp, Stream, Zap, Roll, Hold, Melt and One step stay in dev -> Aesthetics -> Score merge and `?merge`.
Measured in headless Chromium at 1440x820 (console, LED matrix on and off) and 420x900 through
`?merge` and real hands: 48 x 12 x 1.5 twice landed 576, 864, 1,296 with the pips sound once and the
Focus sound twice; the fly to SCORE began 590ms after the last landing; a 3-hand burst and a cut
dance left no canvas, hidden value or gold class; no page errors, no timeline drift.

## r822 - what fires shows it; chips fly one gentle curve; the chip sits twice as long (owner)
- **Fire animations were never switched off.** Since r197 a card swelled 12% for 0.42s and a Trick
  21% for 0.26s. Since r772 / r805 the chip pops up ON what fired at the same instant and then sits
  there, so the swell was over under the chip before the eye left it. Now `dncFire(el, hold, color,
  isCard)` (js/score-dance.js, `DNC_FIRE`): what fires jumps (card x1.17 and lifted 9% of its height,
  Trick / Knack / Sleight x1.3, brighter, a glow in the chip's colour), STAYS raised and lit for as
  long as its chip sits on it (`dncLastHold`, written by `dncFly`), and drops back with a small recoil
  as the chip leaves. WAAPI on the standalone `scale` / `translate` plus `filter` and `box-shadow`,
  through `dncAnimate` (pausable), nothing left on the element. A re-fire starts from the drawn pose;
  a card's second chip only extends it. `dncReleaseReal(el, hold, color)` is the entity door (the
  payout's plates pass no hold and get the quick jump); the card fires as its beat opens and from
  every chip that leaves the card. Reduced motion keeps the light and drops the movement. The
  `dnc-pop` / `dnc-pulse` / `dnc-flash` classes are no longer applied by the dance.
- **Chips fly one gentle curve** (`ptHoldFrames`): r805's sideways `bow` (every other chip the other
  way, through one middle keyframe) made a chip going straight up swing 54px right and back
  (measured) and a stream of chips weave. The flight is now a quadratic curve in 12 steps with one
  ease over the trip, bulging `TALLY_CFG.curve` (6)% of its length, always to the same side; 0 is a
  straight line. Dev -> HUD & Display -> Score tally pacing -> Chip path curve.
- **The chip sits 1200ms** (`TALLY_CFG.hold`, was 600). The first `TALLY_HOLD_CARVED` (600) ms come
  out of the flight as before; the rest lengthens the chip's whole trip: `dncChipBase()` (flight +
  hold - 600 = 2040ms at 1x) is what every dance site that pins a chip's duration reads (the beat,
  primes, `dncFly`), so the travel is the same 840ms and a number never lands ahead of its chip. A
  prime's floor grows in the same ratio (`dncPrimeMin`). A skip (fast forward) has no sit. The store
  is overrides only, so a typed hold stays. **Cost:** each beat is about 0.55s longer at the default pace.
Measured in headless Chromium at 1440x820 and 420x900 (Classic, dev mode on): a chip sat 660ms
before and 1240 to 1440ms after; a straight-up flight's sideways travel went 54px to 5px past its
target; a Trick read 144 -> 187px wide and a card 96 -> 112 while their chips sat, both back to rest
with no animation left; a primed hand with a x mult and a replay, a 3-hand burst, reduced motion and
SPEED UP + SKIP: scores landed on the banked totals, no timeline drift, no page errors. Golden: 838 match.
## r823 - Growth Mindset is Insatiable (owner)
Display name only (id `growth_mindset`, Limitless's protocol Knack): js/data/knacks.js, the handbook's
protocols entry, comments. The r750 note's "no unlock Knack yet" for Hyperfocus is corrected (ADHD, r789).

## r824 - the shop's jazz; every track plays through a small speaker (owner)
- **Shop music** (`scene: 'shop'` in js/data/audio-manifest.js): Dispersion Relation, Intractable, C-Funk,
  Semi-Funk, Private Eye, Spy Glass (Kevin MacLeod, CC BY 4.0, 2005-2015; CREDITS.md, the handbook).
  `musicSceneFits(ts, at)` is the one scene rule: the shop plays only 'shop' tracks, 'any' is menu and run.
  `openShopGrid` calls `musicEnterShop()` (keeps the run's track index and position in `_musicResume`,
  clock rate to 1x), `closeShopGrid` calls `musicLeaveShop()` (that track again, from where it stopped).
  With every shop track switched off the run's music carries on through the shop.
- **The speaker** (`MUSIC_SPEAKER`, `musicSpeakerChain(ctx, in, out)` in js/music.js, the ONE builder):
  highpass x2 at 260 Hz, +3 dB at 1.6 kHz, lowpass x2 at 4.2 kHz (Butterworth, Q -3.01 dB), compressor
  (-30 dB, 6:1, knee 10), +2 dB, tanh soft clip. The <audio> element is routed into the Web Audio graph
  (`createMediaElementSource`, once) the first time the speaker is on (`musicSpeakerApply`, from
  `musicPlay`); after that Off is a bypass. Volume is a gain after the chain (`_spk.vol`; the element
  plays at 1). Music still does not go through `sfxOut`. Routed, music follows the AudioContext: a
  suspended context is silent (musicPlay resumes it) and an iPhone's silent switch mutes it like the
  effects. **Settings -> Audio -> Music speaker**: Small speaker (default) / Off (`musicSpeaker`).
- Measured (OfflineAudioContext through `musicSpeakerChain`, 18s of each of the 15 tracks): every track
  within -2.2 to +0.7 dB of its dry RMS, peaks at most 0.76 (the clip's ceiling). A fixed gain without
  the compressor left them 8 dB apart and pushed the trumpet tracks into the clip. In Chromium at 1440x820
  and 420x900: Your Call playing routed (speaker 'on', context running, signal on a meter after the
  chain); opening the shop played Dispersion Relation at 1x; closing it went back to Your Call at the
  second it left; the setting switched the chain off and on with the track playing; no page errors.

## r825 - side projects preview (Schedule chunk 4, owner)
`side-projects-preview.html` (standalone, nothing wired): five ways to show a side project on the
list (bracket, band, tags, thread, frame) across four states, and 10 costs, 10 rewards and 5
walk-away penalties to tick (`lethe.spPreview.v1`, this browser only; COPY MY PICKS). Owner's rules
so far: two linked rounds (account, priority, audit or 1-on-1), the second in the next slot,
about 25% of quarters, 2 a run at most, both shapes, a penalty on top for walking away.

## r826 - the beats run while the chips sit; a short fire jump; the fire sliders (owner)
- **The landing queue** (`landSched` / `landPush` / `landPump` in `playPreviewDance`, js/score-dance.js).
  The walk used to wait for every chip of a step to land before the next card or Trick fired, so
  r822's longer sit made every beat longer. Now a step fires, rests `TALLY_CFG.beat` (600ms, over the
  pace) and the next one fires while the chips already out still sit or fly. A chip applies its
  number when it lands and the arithmetic is order-sensitive, so every landing of the hand goes
  through ONE queue, applied strictly in launch order: `landSched(d)` gives a chip its landing time
  on `dncClock()` (js/dance-clock.js, the dance's clock, stopped while paused), never before the
  chip ahead of it and `PT_SPACE.landGap` after it while that costs under `maxShift`; the wait is
  handed to `dncFly` as `o.extra` (it sits that much longer, and skips its own `ptStagger`). A
  card's subtotal is banked by a queue entry behind the card's last chip. After the last step the
  walk waits for the queue to empty; SKIP there drops it (the blast lands the totals). Under fast
  forward the pump does not wait. r772's `marks` loop is gone. **A new step in the walk launches
  through `landSched` + `landPush`, never its own landing timer.**
- **The fire jump is short** (`dncFire(el, ms, color, isCard)`, `dncFireMs()`): up for
  `TALLY_CFG.fire` (450ms, never past the next beat), then down. r822's "stays raised while its
  chip sits" is gone. A card fires once, as its beat opens. **The glow is off** (`fireGlow` 0).
- **Dev -> HUD & Display -> Score tally pacing**: Chip sits at its source (`hold`), Chip path curve,
  Next card or Trick fires after (`beat`), Fire jump lasts (`fire`), Fire jump size (`firePop`, 0 =
  no movement), Fire brightness flash (`fireLight`), Fire glow (`fireGlow`, 0 = off), beside the gap,
  order and speed-up rows. Store `lethe.tallyPace.v1`, overrides only; Reset puts all back.
Measured in headless Chromium at 1440x820 and 420x900 (Classic, dev mode on): three cards fired
0.88s apart (2.9s in r822) with the chip before still sitting; chips sat about 1.2s and landed in
launch order about 250ms apart; a 3-card hand with a per-card Trick took about 4.5s (10.5s in r822,
about 8s before it); a primed hand with a x mult and a replay, a 3-hand burst, reduced motion and
SPEED UP + SKIP: scores on the banked totals, no timeline drift, nothing left on any element, no
page errors. Golden: 838 match.

## r830 - the music warbles and ticks at the level's end (owner)
js/music.js, `MUSIC_EDGE`. From `warbleFrom` (45) seconds left the track WARBLES like a worn tape:
the element's sound runs through a short delay (`musicWarbleBuild`: 15ms) whose length two slow
sine waves (wow, 0.55 and 0.83 Hz, 3.5 and 2 ms) and a fast one (flutter, 6.5 Hz, 0.08 ms) push
back and forth, scaled by w = (1 - left / 45) ^ 1.3 (about 40 cents of swing at 0:00). From
`tickFrom` (30) a clock TICKS, tick then tock, once a second, twice a second from `fastFrom` (10),
`tickVol` 0.32 rising to 0.6 (`musicEdgeTickAt`, synthesised: bandpassed noise over a small
triangle body, scheduled 0.6s ahead on the audio clock). The ticks join at the music's volume
gain, AFTER the speaker: through its compressor they sat 0 to 3 dB over the music in their own
band. `musicEdgeLeft()` is the one rule: a held clock holds the warble and stops the ticks; a
finished level lets go (Flow holds, as the rate does); menu, shop and an untimed clock get none;
Flow's quarter clock and a boss window count. The element is routed into Web Audio when the
speaker OR this is wanted (`musicSpeakerApply`). Ticks play only while the music plays.
Settings -> Audio -> Music at the level's end (`musicEdge`: both / warble / off; default both).
`musicEdgeSet({...})` tunes it from the console. Measured in Chromium at 1440x820 (Classic) and
420x900 (Flow): 40s left w .11, 25s w .42 with ticks 1s apart, 8s w .83 ticks 0.5s apart, held
clock froze it and stopped ticks, shop clean, Warble-only and Off, speaker off still warbles and
ticks; no page errors. An offline render of a level's last 45s peaked at 0.71.

## r831 - "improve" reads "upgrade"; card marks a band per 10; the owner's numbers
- **Wording (owner):** every player-facing improve / improves / improved / improvement reads upgrade /
  upgrades / upgraded / upgrade (79 strings, the r814 sweep's rules; Spin to Improve is **Spin to
  Upgrade**, Flow's IMPROVE step reads UPGRADE). Code names (`improveEntity`, `IMPROVE_PLAN`, the
  `improve` kind ids) are unchanged; dev panel text left alone. **A new player-facing line says
  "upgrade".**
- **Card marks** (`CARD_BAND_FAMILIES`, js/deck-grid.js): pips and mult draw a band per 10 (`per`),
  ROUNDED DOWN with at least one (`cardBandCount`: 29 is two, 30 three); at `solidAt` (50) and up the
  whole corner is the colour (`.card-bsolid`, a wedge out to `CARD_BAND_LIMIT`, so it never reaches the
  rank or suit). Time keeps 5 a band, replays 1, both now rounded down.
- **Numbers (owner):** Enriched +100 and Crossroads +25 Focus stay (r817's cuts undone); Odd One In
  +19 (odd); D6 rolls 6-18; In the Black is rare; Cornered reads the whole clock in Flow too (r814's cap
  gone); El Tiempo es Oro divides by `flow_divisor` (3) in Flow, uncapped (`sandsDivisor`; its sentence
  carries "(÷ 3 in Flow)", which `flowWordApply` turns into ÷ 3 in Flow and drops elsewhere). **Hyper
  Focus's ladder alternates** a lower bar and one more application: 50% x1, 45% x1, 45% x2, 40% x2,
  40% x3, v6 35% x4.
- **Fixed:** a Trick left out of the offer pool (locked on this browser, a tour's grant) took no
  upgrade ladder and kept its v1 sentence when owned: `improvableIds`, `applyBalDescriptions`,
  `syncOwnedEntityDescs` and `improvePreview` read `TRICK_POOL_ALL` now.
Measured in headless Chromium at 1440x820 and 420x900: marks for 9 / 15 / 29 / 30 / 49 pips-or-mult read
1 / 1 / 2 / 3 / 4 bands and 50 solid; Hyper Focus by real `improveEntity` 45% x1 ... 35% x4 with the
sentence following; El Tiempo es Oro in Flow at 5:00 read ÷ 3 (100 pips), Classic ÷ 2; no "improv" left
on a run's screen; no page errors. Golden: only Odd One In, Enriched and the trays holding them move;
baseline in r832.

## r832 - golden baseline rewritten for r831
Only Odd One In, Enriched and the trays holding them moved.
## r831 (main) - Head Count restores every Sleight's charges when taken (owner)
`applyHeadCountOnce` (js/limits.js, from `updateKnackList` beside Tempo and Jeitinho): every owned
Sleight with a charge count (board and both piles) goes to its cap (`sleightCapOf`); infinite ones
are left alone. Once per take: `headCountInitApplied` (SAVE_VARS, reset in startGame) clears when the
Knack leaves, so a copy taken again refills again. A quiet notice and the chip's burst say how many.
The sentence leads with it; tag `charges` added. Measured at 1440x820 and 420x900: three Sleights at
1 charge went to 5 / 10 / 9 on taking it, a later `updateKnackList` changed nothing, sold and retaken
refilled again; no page errors.

## r832 (main) - a sale rings the till; the sold thing is thrown to the credits (owner)
`saleFx(paid, from)` (js/tray-fx.js) is called by every sell door: `sellTrick`, `sellKnack`
(js/shop.js) and the shop's sell board (`doShopSell`). It plays `sfxSale` (js/coin-sounds.js,
catalog `sale`, event bus: the drawer's clack, then the bell twice a fifth apart) and marks the sale;
the tray chip lost in the next 400ms leaves through `traySoldFly` instead of `trayEntitySink`: the
copy pops up, turns gold, tips and is thrown to the credits readout shrinking to nothing
(`SALE_FLY_MS` 620 x the animation speed), with the price flying beside it as a plate (`efxFly`).
The shop's sell board passes its tile as `from` and flies that. Reduced motion: the sound and the
plate only. Trade In and Feelin Lucky's reroll are not sales and stay silent. **A new sell door
calls `saleFx`** (beside `moneySalePrice` / `moneyAfterSale`). Measured at 1440x820 and 420x900: a
Trick, a Knack and a shop sell tile each rang once, flew one copy and left none behind; no page errors.

## r831-r832 numbering
Two sessions shipped r831 and r832 in parallel: the upgrade wording, card marks and numbers (with its r832 baseline) and main's Head Count / selling changes. The merge that joined them is r833.

## r834 - side projects on the Schedule (`js/side-projects.js`, owner: chunk 4)
Two linked rounds framed together in one lane, the second one slot below the first. Book the first
and its cost starts; book and clear the second and the cost ends and it pays; leave the second's slot
without it (or fill that slot with something else) and you keep the cost paid and take a penalty;
never book the first and it is missed. **Dealt** at map build (`spDeal`, from both `mapGenerate`
exits): `SIDE_CFG.chance` (25)% of quarters, `max` (2) a run (`mapSideLog`). Halves are one-cell,
non-mystery rounds (account, priority, audit, one-on-one); Q1's first half is never slot 1 (round 1
rides startGame's deal). Measured over 1,000 maps: a pair exists in 65% of Q1 maps, 90% of later
ones; over 2,000 four-quarter runs 0 / 1 / 2 projects 37 / 43 / 20%. **`mapSide`** (SAVE_VARS) holds
the halves' ids, `cost` / `pay` / `pen`, `state` (idle run done gone skip), `war` (stone ids), `cut`.
- **Costs** (`SIDE_COSTS`, the owner's 7), on the two halves' own levels (`spCostLive`), or every
  level until the review under COST STAYS: GOAL +15% (`spApplyGoal` from `mapApplyPendingGoal`; the
  list prints it, `spGoalMultFor` in `mapGoalPreview`), -20s, STOCK -1 (a swap and a discard) and
  HAND -1 (`spRoundStart`, from triggerLevelUp after the seconds and stock are set; Selection Size is
  cut on the limit and put back by `spRestoreHand` as the level ends), FOCUS ½ (`spFocusScale` in
  `addFocus`, carrying the half point), HALF BOSS (a one-on-one's handicap, `spMiniNow` read by
  `miniBossMaybeStart`; never rolled when a half is a one-on-one), +3 WAR (`spWarIn` on booking the
  first, `spWarOut` at the end; by id).
- **Rewards** (`SIDE_PAYS`, 6), paid from `mapAfterLevel` before the level's own reward
  (`spAfterLevel` -> `mapAfterLevelPay`): pick of 3 Tricks epic+, permaprime one of up to 3 of your
  Tricks (`spPermaprimePick`), pick 1 of 3 improvements applied twice (`crrKindPick` takes `times`),
  pick of 3 Knacks rare+, L¢40, +1 Trick slot. One that cannot land pays the credits.
- **Penalties** (`SIDE_PENS`, 4), from `spOnBook` in mapConfirm: the review +10% (`mapBossGoal`),
  -L¢20, a random improvement taken back (`CRR.improve.take`), COST STAYS.
- **The look** (the owner's pick, look E of side-projects-preview.html): `spFrameEl`, a grid item over
  the two cells (`.mt-spframe`, css/map-mode.css), SIDE PROJECT on top, the state below (2 TO GO,
  1 TO GO, DONE, DROPPED, MISSED); amber, glowing while it runs, green done, coral dropped. The first
  half prints its cost and the second its reward (`spTileLine`, 10 characters at most; a priority
  half drops its PATH line for it). `mapTileDesc` adds the full sentence (`spDescFor`); the ? card
  has a row; the handbook has an entry. PROB_TABLES: sidecfg, sidecost, sidepay, sidepen.
Measured in headless Chromium at 1440x820 and 420x900: each cost through a real booking and level
start (2,000 -> 2,300; 180 -> 160s; 3 / 3 -> 2 / 2 stock; Selection 3 -> 2 and back; Focus +4 -> +2;
the focus-drain handicap armed; 3 War cards in the draw pile); each reward and penalty; a full run by
real taps and clicks: the first half's level at 2,300, its pick of three, the second at 4,000, the epic
Trick pick, then its pick of three, the frame DONE. Golden: 838 match. No page errors. tools/sim's
Schedule runs error on main before this change too ("reading 'length'"); not looked into.

## r834 - Straight Shot rare; square boxes; LED scoring numbers on a desktop; Free Hand 20s (owner)
- **Straight Shot** (`shape_line`) is rare (was epic). **Free Hand** lasts 20s (`BAL.free_hand.seconds`,
  was 10; its improvement step is still +10s).
- **Console boxes are plain squares** (js/corners.js): `CORNERS.notch` 0 and no `corner-shape`, so
  r820's 3px notch is gone and every rounded corner in console mode is a square corner. The flat
  look outside console mode keeps its 4px rounding; circles, pills and cards are untouched.
- **Scoring numbers are LED on a desktop** (js/led-matrix.js): SCORE, GOAL, PIPS, MULT and FOCUS
  (`score: 1` rows of `LED_TARGETS`) are drawn as lit squares whenever `#stage.landscape`, whatever
  the LED matrix switch says (`ledWants(t)`); the switch still adds the cards, clock, level and
  credits, and a phone is unchanged with it off. `ledScan` runs always and drops a readout that is
  no longer wanted (`ledDrop`), so turning the device swaps it within 700ms. The `.led-host` /
  `.led-c` / `.led-parent` CSS no longer needs `html.led-on`.
Measured in a served headless Chromium at 1440x820 and 420x900: #grid, PLAY, the score screen and
the Tricks tray read a 0px corner with no corner-shape; the five scoring readouts carried a canvas
on desktop and none on the phone; golden 838 match; no page errors.

## r834 numbering
Two sessions shipped r834 in parallel: side projects on the Schedule, and the Straight Shot / square
boxes / LED numbers / Free Hand pass. The merge that joined them is r835.

## r828 / r830 - Lie Up per card; one Surveyor; the tally waits for every chip (owner)
- **Lie Up** (fused Lie Down + Stand-Up): +25 pips and +25 mult per card when the hand's shape bends
  `BAL.lie_up.bends` (2) times or fewer (`handBends(cells)`, js/scoring.js: the cells as one unbranched
  path; a T, a plus or a 2x2 is never a path). Per-card behaviour in js/trick-fx/per-card.js; `_pcCtx`
  carries `cells`. Ladder +15 / +15 a tier to the 4th, the 5th allows 3 bends.
- **Surveyor** chooses a row OR a column for a new position Trick. **Leveler is retired** (a saved
  run that owns it still chooses rows).
- **The tally resolves only when every chip is gone** (js/score-dance.js, after the landing queue
  empties): it waits while any `.dnc-particle` is on screen (2.5s cap), then rests `TALLY_CFG.settle`
  (250ms; dev -> Score tally pacing) before the PIPS / MULT / FOCUS fuse. Not on a skip or blast.

## r836 - Logistics Assistant runs during a tally; the Relay's screen and huge numbers draw right (owner's bugs)
- **Logistics Assistant** (`logisticsStart`, js/office-sleights.js) refused with "let the board settle
  first" whenever a hand was still tallying (`danceAbortController`) or cards were in the air. Tallies
  are long since r826 and the board is the player's during one, so that test is gone; cards still
  falling are landed first (`fallSettleNow`) instead of refusing. It still waits for `animating`, a held
  stack, a cascade and a spinning Sleight.
- **Relay / Line Quotas goal screen**: the goal text ("0/66,000") sat over the sections' own goals.
  r805's rule hiding it named `#score-right` / `#score-center`, but on a desktop the goal lives in
  `#score-left`, so it never matched, and r834's LED copy of the text drew over the meters at full size.
  The rule is `#stage:has(#score-progress-bar-wrap:is(.q-lines, .q-relay))` now and hides the text AND
  its LED canvas (`#goal-display + .led-c`), for the Relay too. The Relay itself was checked at scores
  of 1e16 a hand: each hand clears one goal (r805: nothing rolls over), the third ends the level and
  the reward chain opens.
- **Huge numbers**: an LED readout is never wider than the screen it sits on (`LED_CFG.fit` 94% of the
  parent; a 17-digit SCORE ran across the goal screen), centred on the screen when its text is wider.
  `fmtBig` has `t` for trillions and powers of ten from 1e15 ("2.3e18"; MULT read "10000000B").
Measured in a served headless Chromium at 1440x820 and 420x900: Logistics double-tapped 120ms after
PLAY (falling, tallying) and again mid-tally printed no refusal and made 2 swaps (charges 12 -> 10);
a Relay at 1e16 a hand showed SCORE inside its screen, MULT 1E15, the three sections with no text
over them, and ended on the third hand into the reward pick. Golden: 838 match. No page errors.

## r839 - the goal net; a Relay shows a hand's progress at once (owner's bug)
Owner: a Relay level at a huge score that six hands could not end. Not reproduced: hands of 1e16 to
1e21, slow and fast, on this build and on r835, all ended the level. The one way the report fits the
code: playHand ends a level in the same call that scores the hand, about 180 lines after the score is
added, so an error in between counts the hand and leaves the level open, on every hand.
- **The goal net** (`goalNetTick`, js/level-types.js, from the round tick): goal met
  (`roundQuotaMet()`), no hand ended the level, the board still for two ticks (no tally, fall, cascade,
  boss, held clock) -> the level ends through the mode's own exit (`survivalShowPick`, else
  `startInterlude`), with a WARN in the event log. Not in Match-3 or Crunch.
- `roundQuotaCredit` runs before `scoreRiseNote` and the display call is in a try, so the SCORE box can
  never stop a hand being credited.
- **A Relay's bar and goal text are written when the hand is credited** (`roundQuotaPaint`), not when
  its tally ends; the section being filled reads `12.4k/66k`.
- If it happens again: Settings -> Help -> Copy bug report names the error.
Measured in a served headless Chromium at 1440x820 and 420x900: a Relay set to met with no hand opened
Flow's reward pick 2s later; Classic at score over goal opened the payout; a normal Relay of three huge
hands ended as before. Golden: 838 match. No page errors.

## r839 numbering
Two sessions shipped r839 in parallel: the goal net (above) and main's r839 (below). The merge that joined them is r840.

## r839 - scores past a trillion (owner's bug)
`scoreTxt(n)` (js/labels.js) is the one way SCORE and GOAL print a number: every digit with
separators under `SCORE_SHORT_FROM` (1e12), fmtBig's short form from there (1t, 640t, 6.4e20), the
form PIPS / MULT and the fused chip already used. `scoreTxtParse` reads any of them back
(`_scoreDisplayed`). The odometer (js/score-rise.js) writes plain text past 1e12 instead of
wheels. The dance's reconcile writes PIPS / MULT through fmtBig (it wrote raw digits, which the LED
copy crushed into a line that read as a minus sign). A new SCORE or GOAL write uses `scoreTxt`.

## r841 - letters up to vigintillion (owner)
`fmtBig` (js/labels.js) reads the short scale from one table, `FMT_BIG_UNITS`: k m b t, Qa Qi Sx Sp
Oc No Dc (quadrillion to decillion, 1e15-1e33), Ud Dd Td Qad Qid Sxd Spd Ocd Nod (undecillion to
novemdecillion) and Vg (vigintillion, 1e63); past that, powers of ten (1e66). A figure that rounds
to 1000 moves up a unit (999.6k reads 1m). The LED font prints them upper case (QA, DC, TD).
`scoreTxtParse` reads every unit back (capped at the largest number JS holds). SCORE and GOAL still
print every digit under a trillion (`SCORE_SHORT_FROM`).

## r842 - letters stop at decillion (owner)
`FMT_BIG_UNITS` ends at Dc (1e33); from 1e36 numbers read as powers of ten (1e36, 2.3e40).
r841's Ud to Vg are gone.

## r843 - Relentless x0.05 a spade (owner)
`BAL.relentless.mult_per_spade` 0.1 -> 0.05 (r817 had raised it). The owner is weighing a per-level
falling step instead (0.10, 0.09, 0.08... starting over each level): it gives more than a flat 0.05
until the 11th spade of one level, equal there, less from the 12th. Not built.

## r844 - Relentless: each spade in a level adds 0.01 less (owner)
Built from r843's note. `relentlessBonus` (SAVE_VARS) is the x mult a spade scores (no effect until it
passes x1). Each spade scored adds `relentlessStepNow()`: `BAL.relentless.mult_per_spade` (0.1) for a
level's first, `step` (0.01) less for each after it in that level (`relentlessLvN` / `relentlessLv`), never
under `floor` (0.01); replays count, a flush layer counts each spade twice. A level is `level`, so in
Flow each level-up starts the step over. Grown in scalingCount; the tray line prints the next step.
A pre-r844 save starts the bonus at 0. Measured at 1440x820 and 420x900: hands of three suited spades
added 0.45, 0.12, then 0.06 a hand; the next level's first spade 0.1; no drift. Golden: 838 match.

## r845 - the scaling Tricks speak one way (owner)
A Trick that grows from the moment it is taken reads "Each ___ adds +N to this" (Firesale, 401,
inflation, More Better, Cloud Nine, Middle Man, Feng Shui) or, to compare, "Each ___ scales this
trick +N" (Compound, To The Nines, Nickel Saved, Pe-de-Meia, Relentless in the owner's words). One that
counts the whole run, taken or not, reads "+N for every ___ this run" (The Hummingbird, Wild Side,
生きがい: `pauseInstanceGame`, `negativeTilesTakenRun`, `focusGenGame` all count from the run's start).
"permanently" and "scaling" are gone from them. Wild Side has a template now. Templates only, no number
changed. Golden: 838 match.

## r846 - "+N every time X"; the current amount leads a Trick's tooltip (owner)
- **Wording (owner's pick over r845's two patterns):** a Trick that grows reads "+N every time X"
  (Firesale, 401, inflation, Compound, To The Nines, Nickel Saved, Cloud Nine, To the Clouds, Middle
  Man, More Better, Feng Shui, Pé-de-Meia, The Hummingbird, Wild Side, Relentless). A whole-run count
  keeps "this run". 生きがい keeps "+N for every 10 Focus made this run". Templates and the pool's
  literal sentences match.
- **The current amount comes first** (`trickLiveDesc`, js/tricks-ui.js): "(now +4.2 mult) +0.3 mult
  every time you play a hand"; a level-scoped Trick outside a live level leads with "(N/A)"; Move as
  One and Feelin Lucky lead with their own brackets. Relentless lost "No effect until it passes x1":
  the bracket shows x1.00 until it does.

## r841-r847 numbering
The Dragging / five Sleights pass (below) was built as r841 while main shipped its own r841 to r846 (above). The merge that joined them is r847.

## r841 - Dragging; five Sleights; Fodder reaches its neighbours (`js/fall-sleights.js`, owner)
- **Dragging** (a card condition; keyword `dragging`): never in a level's opening deal. A Sleight row
  with `dragging: true` has it (`cardDragging(card)`; `card._dragging` for a plain card, nothing sets it
  yet). `dragDealSweep()` runs after every deal (`initGridData`, top of `startNewRoundDealAnims`): each
  Dragging card on the board goes back into the draw pile at a random place and the pile's next card
  takes its cell. A Dragging Sleight's sentence ends "Dragging." so the keyword tooltip shows.
- **Fall Sleights.** `removeAndFall` brackets its data write with `fallSleightSnap()` /
  `fallSleightAfter(snap)`: one that ENTERS reads the card under it (`_bogSuit` / `_ladRank`, printed in
  the board card's corner, `fallSleightNote`); one that FALLS acts on the cards beside every row it passed
  (the row it lands in included), then reads again. On the bottom row it is marked `_dragOut` and
  `fallSleightDrain` (the fall's tail) spends a charge, cycles it and slides it out (`removeAndFall` mode
  `'dragout'`). **Bogart** (common, 4): each passed card has 20% to take the suit it read; +15% / +1
  charge alternating, v6 both. **Corporate Ladder** (common, 4; my name, the owner gave none): passed
  cards become temp cards +10 pips +10 mult, one rank a row from the rank it read, upward, or downward
  when upward would run out; originals go to the back of the draw pile; +1 charge / +10 buff
  alternating, v6 two columns a side (`reach`). Only ordinary cards are changed (no wilds, Sleights, stones).
- **Franchised** (rare, on_play, 4): after the hand scores, each other card in it has 25% to become a
  copy (face and buffs, `copyCardBuffs`) of the first card selected. 40% / 5 / 55% / 6 charges; v6
  (`stacked`): a temp copy of the Sleight takes its hole through Backfill's queue
  (`cardStateBackfillQueue`); a temp copy makes no copy. `discardToPlayed` drops a temp Sleight.
- **Identity Crisis** (rare, on_swap, 5; the owner's "Midlife Crisis" is already a Trick's name): swapped
  with a card, 30% to give it a second rank, a second suit or both (unprinted: 40 / 40 / 20). A charge
  every swap, no once-a-level lock. v2 +2 charges, v3 50%, v4 the suit is the one the oldest Trick, Knack
  or Sleight names (`identitySuit`: tray, then Knacks, then Sleights), v5 +2 charges, v6 70% and the rank
  is one above (v5 and v6 are mine).
- **Org Chart** (rare, passive, 5; my name and charges): a card scored in its row or column replays once
  per Sleight on the grid (`orgChartReplays`, replay source `org` in calcScore, QRL-limited); a hand it
  replayed in spends a charge (`orgChartSpend`, playHand).
- **Fodder** (owner): `cellIsFodder(r, c)` is the read for swaps and discards: the card is Fodder or a
  card orthogonally beside it is. `cardIsFodder` still says whether a card carries the mark.
- Icons: shop, cigar, stairs-goal, duality-mask, organigram (sheet 169 cells).
- Card conditions today: the 7 card states (Backfill, Fleeting, Deadline, Callback, Review, Scavenger,
  Roll Call), Fodder, Temp, Dragging; the old curses Leaden / Taxing / Snared are offered nowhere.
  Proposed, not built: always in the opening deal, Pinned (stays in its cell when played), primes the
  Tricks it triggers.
Measured in a served headless Chromium at 1440x820 and 420x900: every v1 and v6 sentence; a Bogart dealt
to the board was swept into the pile; one at row 0 read hearts, fell two rows and turned the four cards
beside them to hearts (chance forced to 1), then at the bottom row left with 3 charges and no hole; the
Ladder reading a 10 made 10 10 / J J temp cards at +10 / +10; Franchised turned two Kings into the first
King and left a temp copy with 3 charges; Identity Crisis gave a second suit for one swap and one charge;
Org Chart 162 -> 648 with one Sleight, 1,458 with two, a charge spent. Golden: 838 match. No page errors.

## r848 - scaling Tricks lead with "Scales" (owner)
The r846 sentences start with the word: "Scales +0.3 mult every time you play a hand". Cloud Nine and
To the Clouds lead with their scaling sentence, then "Adds 9 9s to your deck". 生きがい reads "Scales
+1 mult for every 10 Focus made this run". Templates and literal sentences match. Golden: 838 match.

## r849 - Wild Side drops "this run" (owner)
"Scales +6 mult every time you take a negative reward tile". Wording only; it still counts tiles taken
from the run's start (`negativeTilesTakenRun`).

## r850 - inflation scales by the quarter; Firesale's wording (owner)
- **inflation** (`rising_tide`): each level passed adds `BAL.rising_tide.mult` (5) x the quarter mult
  (`runQuarterNow()`, js/qrl.js: `qrlQuarter` without the cap at 4, so Endless keeps counting; Flow's
  is the review being worked toward). Was a 5-10 roll. Ladder (`IMPROVE_PLAN`): 5 6 7 8 9, v6 10 and
  `pips` 1, so each level also adds the same figure x the quarter in pips (`risingTidePips`, SAVE_VARS,
  reset in startGame and on pickup; paid with the mult in its `handAdd`). The r539 `IMPROVE_STEP` row is gone.
- **Firesale** reads "Scales +0.25 mult for every credit lost or spent."
Measured at 1440x820 and 420x900 through `?lab`: a Q1 level-up +5, a Q3 one +15 (20); v2-v6 sentences
6 / 7 / 8 / 9 / 10 with pips; a v6 Q2 level-up +20 mult +20 pips; the tooltip led with both. Golden: 838 match.

## r851 - inflation's v6 is x pips by the quarter; the scythe aims and spins only in flight (owner)
- **inflation** v6 (`IMPROVE_PLAN`: `xpips` 1, mult 10): each hand's pips are multiplied by the
  quarter (`runQuarterNow()`, x4 in Q4; a `handX` row in js/trick-fx/hand-x.js, xOrder 145). r850's
  pips by the quarter (`risingTidePips`) is gone. The tooltip leads with "(now +N mult, xQ pips)".
- **Death's scythe** no longer spins at rest. Its icon is turned so the blade's tip points the way it
  will fly (`hmAim(dir)`: the icon's tip points right as drawn, so up -90, right 0, down 90, left 180;
  inline `rotate` on `.hm-ico`, a .35s transition when the way changes). While it flies (`deathFly`)
  the icon spins two turns and comes to rest aimed at its next way. Reduced motion: no spin.

## r852 - the scythe turned 30 degrees more (owner)
`hmAim(dir)` adds `HM_AIM_TURN` (30) degrees clockwise to every way (up -60, right 30, down 120,
left 210). The flight's spin still lands on the new aim. Measured at 1440x820 and 420x900.

## r853 - pixel flow into SCORE, PIPS and MULT; Death's word sits lower (owner)
`js/pixel-flow.js` (after js/pmf-merge.js): the score merge's LED carry over the whole display. One
body-level fixed canvas (`.pxf-layer`, no id, so console mode masks it under the housing), there only
while squares fly. `pxfDotsOf(el, text, rect)` (a number's squares, the LED matrix's sizing),
`pxfFlow(A, B, dur)` (each square on its own clock, stepped a square at a time, to a target square;
resolves on a timer), `pxfPlate(el, to, ms)`.
- **SCORE**: in the LEDs look `pmfFlyToScore` sends the hand's figure (its tray value, hidden with
  `.pmf-dots-hide`) as squares onto SCORE's squares (`scoreTxt(dncScoreShown())`; an odometer's box
  rect) over `PMF_CARRY_MS.leds`; other looks keep the ghost.
- **Chips**: `ptLaunch` takes `pixTo` (`dncFly` passes `#pips-val` / `#mult-val` in the box, none
  under fast forward). The last `PXF_CFG.tail` (38%) of the flight after the sit: the label hides,
  the background fades (`fade` 110ms) and the label's squares flow onto the figure, arriving at the
  landing. Under `minTail` (140ms) and with reduced motion the plain landing stays.
- `#grid .hm-death .hm-word` has 8% of the card's height above it.
Measured in headless Chromium at 1440x820 and 420x900 (a real hand, Rich Soil + Face Value): 12 chip
flows (blue to PIPS, coral to MULT), the score flow 62 squares onto 62 in 550ms, the layer gone and no
value left hidden after, score 3,150 as banked, no timeline drift, no page errors.

## r854 - spinners you spin; Spin Class; Unionize; Eager, Pinned, Mentor (owner)
- **The wheel is spun by the player** (`evWheel`, js/event-toys.js; css/event-toys.css). `ask()` arms it
  and resolves with the slot it rests on; a drag turns it under the finger or mouse and letting go
  with speed throws it; `fling()` throws it for the PLAY key. **It is the one toy NOT handed its
  result: where it stops is the result.** Input is pointer events with pointer capture,
  `touch-action: none` on the wheel (a phone would scroll the panel instead), release speed from the
  last `WHEEL.sampleMs` (90ms) of the drag; under `minFlick` (200 deg/s) it is not a throw ("Spin it
  harder"). Physics in fixed 1/240s steps (`wheelStep`, also what `wheelPredict` runs): constant plus
  speed-proportional friction, and a peg at every slot edge that the pointer's flapper clicks over
  (`sfxSlotTick`, the flapper knocked aside), each taking `pegLoss` (3%) of the speed; under
  `pegStop` a peg is not passed and the wheel rocks back into its slot. **Hard to aim:** the release
  speed is scaled by a hidden roll (x0.78 to x1.36), friction is rolled per throw, a slow throw is
  brought up to a rolled floor (560-780 deg/s), and every throw goes `minTurns` (1.2) turns or more.
  Those rolls are outcome, so they use Math.random. Measured: one identical 700 deg/s throw 3,000
  times landed 307 to 448 times on each of 8 slots, 1.86 to 3.62 turns. Reduced motion jumps to the
  predicted rest. Plinko's pegs own `.evt-peg`; the wheel's are `.evt-wpeg`.
- **Moved onto it:** Static Bonus (both wheels; `staticKindLanded`). (r855: Grid Spinner keeps its light.) r854 had Grid Spinner (a 16-slot wheel
  of 0 to 4 in place of the stopping light; `evStopper` has no caller left). Spin to Upgrade is a reel
  (r752) and is unchanged.
- **Spin Class** (event `spin_class`, js/events-extra.js; in `UNDERSIGHT_EVENTS`): two wheels, HOW
  MANY (1 to 4, twice each) and WHAT (one slot per card effect: the deck editor's eight buff rows
  at event strength and Fodder). Either can be spun again for `SPIN_CLASS.price` (20) credits,
  +`step` (10) per respin taken. Then choose up to that many cards (`evDeckPicker`) and APPLY.
- **Unionize** is Org Chart's name (id `org_chart`). Ladder: charges 5 6 7 7 8 8; the 3rd upgrade
  is `extra` 50% of one more replay (rolled with `_detReplayRand` in calcScore); the last sets
  `plus` 1 (Sleights on the grid + 1).
- **Identity Crisis**: the second rank is one above the card's own (the top rank takes the one
  below) at every version; v6 is 70% only. Unprinted split: rank only 40%, suit only 40%, both 20%.
- **Fall Sleights** (Bogart, Corporate Ladder): the rows it LEAVES are passed; the row it lands in
  is not (`r0 .. r1 - 1`).
- **Three card conditions**, rows in `CARD_STATE_DEFS` (`once: false`, no fuse), read in
  js/fall-sleights.js, offered by State Change, each with a keyword: **Eager** (common: always in a
  level's opening deal; `eagerDealSweep`, run from `dragDealSweep`, trades each Eager card in the draw
  pile with a random ordinary board card), **Pinned** (legendary: played, it stays in its cell;
  `pinnedKeep` takes it out of the cells a 'play' `removeAndFall` removes, so it never reaches the
  played pile), **Mentor** (epic: each time it triggers a Trick it primes that Trick; `mentorPrime`
  reads the banked timeline's card-scoped Trick events in `runHandPriming`). **Dragging** is a state
  row too now (`cardDragging` reads it); State Change does not sell it.
Measured in a served headless Chromium at 1440x820 (mouse) and 420x900 (touch pointer events): a 60
deg/s drag was refused, a 700 deg/s one spun 3 turns and landed in 4s; Static Bonus's second wheel
and Grid Spinner thrown by PLAY; Spin Class landed both wheels, a respin took L¢20 then quoted
L¢30, three cards took +25 pips and four took Fodder; both wheels side by side on the phone.
Bogart falling two rows changed the two rows it left and not the landing row; Unionize 1 / 2 / 3
replays at v1 / v6 / v6 with the roll; an Eager card in the pile was on the board after the sweep
(deck 56); a Pinned Mentor card played twice stayed in its cell, out of the played pile, and primed
Perk Package once a hand. Golden: 838 match. No page errors, no timeline drift.

## r855 - Grid Spinner's stopping light is back; legendaries and Luck gains halved (owner)
- **Grid Spinner** (the rows and columns event) is `evStopper` again, as before r854. The player-spun
  wheel stays on Static Bonus and Spin Class.
- **Legendaries** are 0.45 in `ENTITY_TIER_W` (was 0.9): about 0.45% of offers at Luck 0. The dev
  Probabilities table is edited in place, so a browser that typed its own row keeps it.
- **Every Luck gain is halved and rounded:** the Luck limit's step is 5 (was 10; max still 100), the
  Balance Sheet's Luck tile gives 3 / 5 / 8 (`REWARD_LUCK_GAINS`, was 5 / 10 / 15; its rarity follows),
  a Flow boss chain draws at +10 (`FLOWR_BOSS_LUCK`, was 20). Not changed: the -Luck penalty tile
  (5 / 10 / 15, a loss) and Lucky Dice (a gamble that goes both ways; owner to say).
Measured at 1440x820 and 420x900: Grid Spinner drew 16 cells and no wheel, a tap stopped the light
and offered the rows / columns; Luck's step read 5, the tile rolled 3 / 5 / 8. Golden: 838 match.
## r854-r856 numbering
Two sessions shipped r854 and r855 in parallel: the spinners pass and the Grid Spinner / legendaries pass (above, on main) and Hybrid Approach +8 with its r855 baseline (below). The merge that joined them is r856.
## r854 (balance branch) - Hybrid Approach +8 a hand type (owner)
`BAL.combo_score.mult_per_type` 6 -> 8. Measured with the sim bot (Classic, 9s a hand, 30 runs, 11,089
hands): a hand sees 3.15 distinct hand types played earlier in its level on average (about 2.5 in levels
1-10, 4 by level 18; the first hand of a level sees none), so it paid about 19 mult a hand and now about
25, against the common mult-per-hand average of 22. The bot does not steer toward new types; a player who
does gets more. The Trick Triage page now filters by scope (per card / per hand / other, from the scope
tag) as well as rarity, with r854's numbers.

## r855 (balance branch) - golden baseline rewritten for r854
Only the Hybrid Approach cases moved.

## r858 - the Investment's credits option says less; the report shows the return (owner)
The CREDITS option reads "Invest all your credits until the start of the next quarter to make a
return. No one can predict the market." (the odds are no longer printed; owner kept the quarter
payout). The report (`investmentReportMaybe`) prints INITIAL INVESTMENT L¢N, GAINED +L¢N or
LOST -L¢N, and > RETURN +N% (gain over the stake, rounded). The Trick option is unchanged.

## r859 - the rewind cap; Time Theft; the ↑ upgrade ladder; the rewind pass (owner)
- **The rewind cap** (`rewindCeiling`, js/discard.js): a rewind cannot take the clock past where it stood
  when the level started (a boss window is its own level). `rewindCapMark()` runs from `startRoundTimer`
  (not on a resume) and marks `rewindCapSecs` only at a NEW level (`level` + boss), so a screen that
  restarts the timer mid-level keeps it; `roundTimeLimitGained` and a level-start bonus
  (`rewindTime(..., { raiseCap: true })`: pending challenge seconds) raise it. A rewind that comes up
  short counts `rewindCapHits`; one that gains nothing floats "⏪ MAX". Pauses are not capped.
  **Time Theft** (epic Knack `time_theft`) lifts it. Tips `rewind_cap_flow` / `rewind_cap` (one a mode)
  fire once something in the run rewinds (`rewindRuleRelevant`). Rain Check in Flow is capped (owner to decide).
- **A rewind buff is 2s at most, once per source** (`permTimeGain`, js/deck-grid.js; `permTimeSrc` in
  SAVE_VARS). Every grant goes through it (enhanceCardKey, Naturalist). An entity names itself
  (`withBuffSource(id, fn)`: Charged Card, Crescents, Naturalist); everything else is source 'other'.
  Yoked's upgrades no longer scale permTime. Time Buff op 1-2s, Dealer's Choice 2s.
- **The ↑ in every entity tooltip** (js/keywords.js: `kwMoreHTML(text, cls, id)` now returns a
  `.tip-chips` box with `upMoreHTML(id)` beside the +; `upDefsShell(id)`; `wireKwMore` wires both, one
  rail open at a time, `.up-open`). `upLadderHTML(id)` lists v1-v6: a version reads if it is v1 or v2,
  held now (NOW), or `improveTierSeen`; the rest read "Not reached yet". Built on open only. Wired in
  the entity tooltip (payload carries `id`), the Trick tray, the Knack strip and the reward grid
  (`_sleightId` added to Sleight tiles). Builds' ladder also always reads v2.
- **Numbers (owner):** Déjà Vu rare, 5s +1s a tier; eeruh eeruh 10% / 2s, alternating +2% / +1s, v6 both;
  Time Slip 5% +2%; Company Time 5s +2s, v6 any Flush (a Flush layer counts); Overtime 1s per 5 cards
  (`seconds_per_5`); Last Call 15s; In Your Face 1s, 15 charges, a charge per face card played
  (`ruleFacesSpend`, replays free), leaves the grid after 60 live seconds or at 0 charges
  (`ruleFacesTick`, round tick, a still board), ladder +3 charges / +15s alternating (mine), v6 the
  Knack at 3s. Threepeat never rewinds-only twice in a row (`ninesongPick`, `ninesongLastRewind`, silent).

## r860 - Waste Specialist pays +4 in Flow too (owner)
`discard_pips` counts `cardsDiscardedRound`, which resets at every level-up in Flow as well (js/level-up.js),
so r651's Flow half rate (`mult_per_flow` 2) is gone: +4 mult per card discarded this level everywhere.
Measured in Flow: 3 cards discarded paid +12 mult. Golden: 838 match.

## r861 - the speed setting is scoring only (owner)
Settings -> Motion -> **Scoring speed** (was Animation speed, same `animSpeed` key and options) sets only
`DANCE_CFG.norm`: the tally, the cards' fly to the preview (the dance divides it by `dncPace`), triggers,
chips, the fuse, the rising score. `animSpeedMult()` is fixed at `ANIM_FIXED_SPEED` (2, the row's
default), so swaps, falls, discards, card looks, tray landings, screen changes, fly-ins and the slot
reels run at today's default speed whatever the row says. r691's "one speed for everything" is superseded.
Measured at 1440x820 and 420x900: a swap 1,393ms at 0.5x, 2x and 8x; the tally's norm 0.25 / 1 / 4.
Focus still speeds the card looks (`caFocusPace('focus2')`, r474), as before.

## r862 numbering
The Investment's Trick option was built as r859 while main shipped its own r859 to r861 (above). The merge that joined them is r862.

## r862 - the Investment's Trick option: each upgrade costs 20% of what is still invested (owner)
The TRICK option reads "Invest a Trick and some credits. The Trick goes away until next quarter. Until
then, the Trick has a 2% chance per credit invested of upgrading every level. When the Trick upgrades,
it costs 20% of your invested credits." (the owner's words, "improving" read as "upgrading" per r831).
`investment.left` is the credits still invested: each level's chance is left x 2%, and each upgrade
takes `investUpCost(left)` (`INVEST.upCost` 20% of left, rounded, at least 1), so the chance drops as
it is spent. When the quarter opens what is left comes back (`investmentSettle`) and the report adds
"L¢N RETURNED". A pre-r862 save has no `left`: its whole stake counts if it never upgraded, else 0.
Measured: L¢40 with four upgrades in a row went 32, 26, 21, 17 and L¢17 came back.

## r863 - phone: the reward chain's closing line; Reduce Motion keeps the LED flow (owner's bugs)
- **"> OPEN REWARDS" after every chain** (console screen change): `scConsole` guessed open or close from
  the board, but by the time `flowrFinish` runs the last pick has left it, so the closing change read
  OPEN REWARDS instead of DEAL. `screenChange(swap, { cmd })` now takes the word from the caller
  (`flowrArm`'s first step OPEN REWARDS, `flowrFinish` DEAL); the guess is only a fallback.
- **The score flew as a plain chip** when the phone's own Reduce Motion is on: `pmfFlyToScore` and the
  chips' `pixTo` flow asked `pxfReduced()` and fell back to the ghost chip, which moves just as much.
  Both keep the LED squares now; `pxfReduced` has no reader in the scoring path.
Measured in headless Chromium at 390x844 (DPR 3, reduced motion) and 1440x820: the score and every chip
flowed as squares, no ghost; a Flow chain read OPEN REWARDS at its start and DEAL at its end; no page errors.

## r862-r864 numbering
Two sessions shipped r862 in parallel: the Investment Trick-cost merge (above, on main, with r863) and the fly / Scoring speed pass (below). The merge that joined them is r864.
## r862 - the fly to the preview ignores Scoring speed; Focus lifts the fly 1.75x at most (owner)
The dance's fly (`FLY_DUR` / `FLY_STAGGER` in js/score-dance.js) divides by `dncFlyPace()`
(js/dance-clock.js: `dncPaceNoFocus()` without `dncSpeed`), so Settings -> Scoring speed no longer
touches it; the queue, the wind-up and SPEED UP still do. Everything outside the tally runs at one
constant speed (`ANIM_FIXED_SPEED`, the shipped default), never read from the row. `cardFlyMs` reads
`caFlySlow()`: Focus lifts the fly to at most `CA_FLY_FOCUS_MAX` (1.75x). Measured: at the defaults
Focus already topped out there (the fly 1,200 -> 686ms at Focus x4, `focus2` 1.25 with Focus read to
x4), and the tally at `TALLY_CFG.focusMax` 1.5x, so the cap only guards a raised `focus2`. Swaps,
falls and discards keep Focus's lift (1.75x at x4). Fly 1,200ms at 0.5x, 2x and 8x, 1440x820 and 420x900.

## r865 - a cleared challenge card is paid when the level ends; Flow keeps challenge cards out of the deck (owner's bug)
- **The bug:** a card whose stage 1 was cleared but not yet taken (tap / double-tap, or the 6s
  auto-take) was thrown away unpaid when the level ended first: the round-end sweep
  (`showLevelUpScreen_fallOnly`, r568) took every card off the board before `crSettle` went looking
  for it. Classic and the Schedule lost it every time; a challenge round's card the same.
- **Now** `crLevelCleared()` (js/challenge-round.js) TAKES every cleared card the moment the level is
  cleared (`captureGoalHand`, and again before the sweep as a net), on the board with its stamp,
  plate and notice. `crCollect(cd, { live: false })`: seconds, stock and Focus wait for the next
  level (`crPending`). A raised card that has not made its stage is not cleared; its rule is unchanged.
- **Flow's redeal** (`survivalRecycleBoard`) pushed a challenge card into the played pile, so it was
  shuffled into the deck and dealt again later. `crRedealKeeps(cd)`: a card still running keeps its
  cell and clock across the level-up (r453); a finished one is gone.
- Checked, no change: a challenge reward that upgrades an entity mid-level holds the clock for the
  whole upgrade screen (r671's `improveAnimRunning` in the round tick), Classic and Flow.

## r866 - Stock Options replaces The Gamble; Card Slots opens with its cards (`js/events-monte.js`, owner)
- **Stock Options** (event id `gamble`, frozen; `css/event-monte.css`). Three cards: two hold an entity
  (a Trick, a Sleight or a Knack: `monteOffers`, the pick of three's type roll and `pickEntityByRarity`,
  nothing you own, no Tricks with a full tray), one holds nothing. The screen opens on two blocks and
  no explainer (owner: cryptic): **PICK BLIND** or **PAY FOR AN ADVANTAGE** (`BAL.gamble.price` 10
  through `priceOf` = 20 credits, or all you have: `montePrice`). Blind: three cards face down, the
  command line types MAKE YOUR CHOICE, a tap turns ONLY that card. Paid: the three are face up with a
  line under them for each entity; PLAY reads SHUFFLE; they turn over and trade places for
  `MONTE.totalMs` (5.4s, timed on the clock; a trade every 640ms at first, every 150ms at the end)
  under a blinking command line, which then types MAKE YOUR CHOICE. A turned card shows the entity's
  own tile; the entity is granted the ordinary way and flies to its tray from the card
  (`trayLandFrom(el, id)`, js/tray-fx.js: a source named for one entity is that entity's alone). No
  sound on the grant. PLAY then reads DONE.
- **The shuffle is honest**: a card element keeps its prize and ends where it is drawn; trades roll
  on `fxRandom`. **A face-down card has no face in the DOM** (`monteFace`). The pause menu and
  Records hold the shuffle (`monteHeld`).
- Gone: the three doors with a guaranteed legendary Trick, the -1 discard / -8s doors, and the
  stake-a-Trick coin flip that opened half the time (r590). The door CSS is removed.
- **Card Slots** no longer flies cards in from RECORDS (r807's `fillFrom`): the reels open holding
  their cards and PULL is live at once. Entity Slots keeps its fly-in. TODO.md 0e says what a deal
  would need.
Measured in a served headless Chromium at 1440x820 (click) and 420x900 (tap), console and Console
mode off: both paths end to end; a Knack, a Sleight tile, a Trick (the floppy left its card for the
tray) and the empty card; L¢20 taken, and L¢12 of 12 as "ALL YOU HAVE"; 18-20 trades in 5.5s; nothing
traded places during a 1.5s pause; no entity tile in the DOM while the cards were down; Card Slots
350ms after opening: 0 blank reels, PULL on. No page errors.


## r867 - Cloud Nine scales +9 mult a 9 (owner)
`BAL.nines_mult.mult_per_nine` 2 -> 9. The ladder keeps its +2 a tier from the new base
(`IMPROVE_PLAN`: 9 11 13 15 17 19; +3 9s a tier as before). To the Clouds (the fusion that stands in
for Cloud Nine) takes the same 9 on that half and the same ladder, so fusing never lowers it; its To
The Nines half is unchanged (+3). Measured at 1440x820 and 420x900 through `?lab`: three 9s played
by tap took the Trick 0 -> +27 mult, the tooltip led with "(now +27 mult)", five upgrades read
11 / 13 / 15 / 17 / 19; no drift, no page errors. Golden: 838 match (the test holds no scored 9s).

## r868 - the -Luck penalty takes 5 or 10 (owner)
`REWARD_LUCK_LOSSES` `[5, 10]` (js/reward-grid.js, `rewardLuckAmt`), equally likely; 15 is gone.
Lucky Dice is left as it was (owner). Built as r856 while main shipped r856 to r867. r855's "penalty tile 5 / 10 / 15" is superseded.

## r871 - the penalty pass; Flow pays for speed; the Balance Sheet in Flow's chain; Reshuffle (owner)
Built as r869 while main shipped r869 and r870. `rewardDebuffList()` (js/reward-grid.js) unless named.
- **Spot Check**: the named hand makes no Focus the next `BAL.spot_check.plays_to_clear` (5) times it is
  played (`spotCheckThisHand`, generateHandFocus); it REPLACES the half mult. Unprinted: never a Pair,
  and those hands do not restart the speed-bonus timer (`lastHandTime` is left alone).
- **Dark Mystery** 20% good. **-Swap / -Discard next level** roll 1 or 2. **Pickpocket** takes 20% of
  your credits, to the nearest 5, 10 at least (`pickpocketTake`). **Quota Revision** +5%.
- **Hiring Freeze** replaces Interest Freeze: the next `BAL.hiring_freeze.picks` (2) reward picks show one
  option fewer (`hiringFreezeTrim`, from `openGridPick` and `gridPickRefresh`; a reroll does not spend one).
- **Suspension** (js/combos-aim.js): a Trick does not offer its bonus the next `SUSPENSION.triggers` (8)
  times it is triggered (`trickSusp`; `trickSuspMuted` in `isTrickDisabledByBoss`; triggers are counted
  by a speculative calcScore with the Trick let through, `trickSuspPeek`, settled after the hand; a
  Trick with no `scores` tag counts one a hand, TBD). A Knack or Sleight is off for `levels` (3) levels
  (`levelSusp`, read first in `entitySuspended`). `random` (15)% of tiles read "A random Trick" and pick
  when taken.
- **Expiration** (permanent): a Trick sells itself (its sell value is paid) after `EXPIRATION.triggers`
  (20) triggers (`trickExpire`, `trickExpireSettle`).
- **Centre blanks** (`rewardCentreBlanks`, normal / prize / mini grids): odd x odd 3x3 the centre, 5x5 and
  up a plus; even x even two diagonal tiles of the centre 2x2; mixed, one tile. A destination or
  guaranteed tile is moved out first. Blanks are `cell.hole` (r749).
- **Flow level pay**: the flat 5 is gone. `flowEarlyPay()` (js/flow-rewards.js): 1 credit per
  `efficiencySecondsPerCoin()` (15) seconds the level took under `FLOW_PAR_SECS` (120), from the last
  level-up (the run stats row's live seconds): 45s pays 5. First line of `flowLevelPayLines`.
- **The Balance Sheet is a Flow reward kind** (`sheet`, odds 10, one a chain: `FLOWR_NO_REPEAT`; no type
  reroll off it). Measured about 4% of screens at an early tray (Tricks take their share first).
- **Reshuffle** (js/reshuffle-card.js): `RESHUFFLE_CAP_CUT` 20: 20s off the clock at once and 20s off
  Starting Time (not in a boss window; never refused). `reshuffleTick` (round tick): a hole, an empty
  draw pile and played cards for `RESHUFFLE_HOLE_SECS` (10) seconds deals the card whatever the board
  holds. **Flow's boss start** refills open cells after its reshuffle (`flowTriggerBoss`).
- New run state in SAVE_VARS: hiringFreezePicks, trickSusp, levelSusp, trickExpire.
Measured in a served headless Chromium at 1440x820 and 420x900: Face Value on K K K 450 plain, 180
suspended, the count 4 to 1 to cleared; an expiring Trick left the tray and paid L¢6; a Spot Check hand
made 0 Focus; a 29s Flow level paid L¢6; a frozen pick showed 2 options; Flow's sheet step opened a 4x4
with 2 blanks; the Reshuffle card dealt by the 10s rule and a double-tap took 20s and 20s off the cap in
both modes. Golden: 838 match. No page errors.
## r869 - Cloud Nine's upgrades alternate (owner)
`IMPROVE_PLAN.nines_mult` (js/improve.js): v2 six more 9s, v3 +9 mult a 9 (18), v4 three more 9s,
v5 +9 (27), v6 it no longer deletes itself when its 9s run out (`no_delete`). Was +2 mult and three
9s every tier. `CLOUD_NINE_UP_NINES` ({ 1: 6, 3: 3 }, by the tier just reached) is the one table:
`cloudNineUpTotal(t)` feeds the sentence's count and the hook (`IMPROVE_HOOKS`) puts that many 9s in
the deck through `cloudNineAddNines`. The added 9s are ordinary Cloud Nine 9s: scored or discarded
they are destroyed. To the Clouds takes the same ladder on its Cloud Nine half (its To The Nines
half still adds +3 a tier). Measured at 1440x820 and 420x900 through `?lab` by real `improveEntity`:
9s added 9 / 15 / 15 / 18 / 18 / 18, mult a 9 9 / 9 / 18 / 18 / 27 / 27, deck 74 / 74, and at v6 with
every 9 spent the Trick stayed; no page errors. Golden: 838 match.

## r870 - Cloud Nine: 3s and 6s scale too; five versions in the owner's words; scored scalers are destroyed (owner)
Supersedes r867's and r869's ladder and wording. `cloudNinePlan(t)` (js/improve.js) is the one row for
Cloud Nine and the Cloud Nine half of To the Clouds; `CLOUD_NINE_DESC` (js/data/balance.js) holds one
sentence per version, picked by the row's `s1`..`s5` flags.
- **v1** +9 mult a 9; adds 9 9s when taken; deletes itself when no 9s are left. **v2** a 3 scales too
  (+3 / +9) and the upgrade adds 3 3s and 3 9s. **v3** +6 / +12. **v4** a 6 scales (+6 / +9 / +12) and the
  upgrade adds 6 3s, 6 6s and 6 9s. **v5** it no longer deletes itself: when no scaler is left its earned
  mult doubles, once, and it stops scaling (`cloudNineDone`, SAVE_VARS; the tray line reads "final").
- **The owner wrote five versions and every entity has six**, so the 4th upgrade goes straight to the
  last version (the hook returns 5, as Straight Shot's does): it prints v6 with the v5 sentence, and
  tiers 4 and 5 are the same row. Owner to say if v6 should be something else.
- `cloudNineScalers()` (js/play-hand.js) is the rank -> mult map (the 9 is the Trick's main rank, which
  the Editor can still change; 3s and 6s are fixed). Any card of a scaler rank counts, not only the
  ones the Trick added. `cloudNineUpgrade(tier)` adds an upgrade's cards (`CLOUD_NINE_UP_ADDS`).
- **A discard no longer destroys a scaler** (the owner's sentence says "scores"); js/discard.js lost
  its mark. The `discard` tag is off Cloud Nine.
- **Bug fixed, live since r661:** scored 9s were never destroyed. An ordinary hand's cards have left
  the board for a pile before `scalingCount` runs, so the `_nineSpent` mark landed on an object that
  was already recycled, and every scored 9 came back (so the Trick also never deleted itself).
  `cloudNineSpend(card)` takes a scored scaler out of its pile by `cardId`; a card still on the board
  (a goal hand) is marked and goes as it leaves, as before.
- To the Clouds reads the same sentences plus "Scales +N more mult every time you discard or play a 9".
Measured in headless Chromium at 1440x820 (click) and 420x900 (tap) through `?lab`: the five sentences;
9 9s added; three 9s played +27 and the deck 65 -> 62 (audit 62 / 62); a discarded 9 stayed in the deck;
v2 added 3 3s and 3 9s, three 3s +9; v3 three 3s +18, three 9s +36; three 6s at v3 added nothing and
stayed; v4 added 6 / 6 / 6, three 6s +27; the 4th upgrade read v6 and no further upgrade is offered; with
no scaler left +117 became +234, the Trick stayed and three more 9s added nothing; below the last
version it stayed while 3s were left and deleted itself after. No page errors, no timeline drift.
Golden: 838 match.

## r874 - Flow is one clock a quarter; time penalties by mode; a suspended Sleight does nothing; Bogart (owner)
- **Flow: one clock a quarter, the review included** (js/flow-mode.js). `FLOW_SESSION_SECONDS` is 480 (the
  whole quarter; `flowSessionSeconds()` / `flowQuarterSeconds()` with Overtime) and the review starts when
  `FLOW_BOSS_SHARE` (35%) of it is left (`flowBossMark()`, 2:48 of 8:00), fought on what remains
  (`triggerBoss(_, roundSeconds)`), so anything that shortens the quarter shortens the review. A passed
  review refills the clock as before. **`clockDeadline()` / `clockToGo()`** are where the live clock's next
  deadline is and the seconds to it (the mark in Flow before the review, else 0:00): the round tick, the
  boss warning, the skip to the boss, the urgent colour, the music's ramp and edge, the challenge planner,
  `clockLeftSecs` and `roundFractionRemaining` read them. **A new reader of "time left" asks `clockToGo()`.**
  The bar is one track for the whole quarter (`currentRoundDuration()` is the quarter in Flow, review
  included; `clockTrackFills()` is true throughout) and the skull sits ON it at the mark (placed in
  `renderClockTrack`, again on a resize). Turbo's quarter is 4:00 with a 1:24 review. The walkthrough and
  handbook say "a quarter is 8 minutes, 35% of it reserved for the review". tools/sim plays the stretch
  to the mark, then the review on the rest. A Flow save from before this resumes on the new clock.
- **Time penalties** (`rewardDebuffList`). Flow: **-30s Quarter** (permanent: `roundPenaltySeconds`, now
  read by `flowSessionSeconds`; 30s off the live clock too) and **Fast Track** (permanent, stacks: every
  level-up inside a quarter takes `flowLevelAdvance` +10s, in `flowNextRoundSeconds`; SAVE_VARS). Elsewhere:
  **-15s Time Limits** (levels AND reviews, `triggerBoss` subtracts it; was -5s Level Cap) and **Slow
  Start** at 30s (was 20). Flow no longer offers Slow Start or the level cap tile (neither did anything there).
- **A suspended Sleight stays in the deck and does nothing** (`sleightSuspApply` / `sleightSuspLift`,
  js/combos-aim.js): every copy's `sleightId` becomes the `suspended` row (retired, never offered, no
  effect anywhere) with its own id kept in `_suspId` (durable); `levelSuspSync` (each level's start) lifts
  it after `SUSPENSION.levels` and prints "<Name> is back". A Floater is never picked. Knacks unchanged.
- **Centre blanks** are on the Benefits Package and the bonus grid only, not the Balance Sheet.
- **Bogart, Corporate Ladder**: they work from the card below them as the fall starts (`fallSleightSnap`
  reads it), and the sentences say "the suit / rank of the card that was below it", not "reads when it lands".
- Checked for the owner: plain card buffs DO gamble. `flowrQtyRoll(3)`: of up to 3 chosen cards 1 lands
  43%, 2 36%, 3 21% (Luck leans it up), about 59% a card.
Measured in a served headless Chromium at 1440x820 and 420x900: Flow opened at 8:00 with the skull at 65%
of the bar; the warning counted from 10s before the mark; the review started at 2:48 with a 168s window and
the bar carried on; -30s Quarter 480 to 450 (mark 158), Fast Track took 10s at a level-up; Classic read
-15s Time Limits (3:00 to 2:45) and Slow Start 30; a suspended Amplifier read Suspended on the board and in
the played pile and came back two levels on; Bogart with a stale read took the suit of the card under it.
Golden: 838 match. No page errors.
## r872 - Cloud Nine: v5 scales +9 / +12 / +15; the doubling version is v6 (owner)
r870's open question answered. `cloudNinePlan(t)` (js/improve.js) has six versions now and the
hook's jump is gone (`cloudNineUpgrade` only adds cards): v1-v4 as r870; **v5** every figure +3
(3s +9, 6s +12, 9s +15), still deletes itself with no scalers left; **v6** the same figures, and
with no scalers left the earned mult doubles once and it stops scaling (`double`, `cloudNineDone`).
`CLOUD_NINE_DESC` has an `s5` and an `s6` sentence; both BAL rows carry `s6`. To the Clouds follows.
Measured at 1440x820 (click) and 420x900 (tap) through `?lab`: the six sentences; at v5 three 3s +27,
three 6s +36, three 9s +45, each hand's three cards gone from the deck (audit matched); v5 with no
scalers left deleted itself; v6 +153 became +306, the Trick stayed and later 9s added nothing. No page
errors, no timeline drift. Golden: all match.

## r873 - the home menu is the amber console screen; To the Clouds stops for good at v6 (owner)
- **Home menu** (css/style.css "MAIN MENU OVERLAY", css/room.css): the run screen's amber glass
  (css/run-select.css). `#menu-container` is the green-black screen with the inset rings and fills the
  monitor; every word is `'VT323 Local'` (the console's terminal font: Orbitron, Share Tech Mono and
  Crimson Pro are gone from the menu). "> OBLIVISCORE" with a blinking block cursor (`::before` /
  `::after`, `bsBlink`), a double amber rule for the rainbow stripe, every button a wireframe key
  (`#menu-container button`, so HISTORY's own rule in css/history.css is gone), the run action lit
  solid: PLAY, or CONTINUE when a saved run exists, and PLAY is then a wireframe key. The FULLSCREEN
  key lost its ⛶ glyph (it fell back to another font). The dead `#menu-match3-btn` / `#menu-zen-btn`
  rules are removed.
- **Fixed, older:** the "CONTINUE is showing" rule matched `[style*="display: none"]` with a space,
  but the markup's own inline style has none, so PLAY wore its smaller secondary size whenever the
  page had not yet run `updateContinueBtn`. It matches `[style*="none"]` now.
- **To the Clouds** (the Cloud Nine + To The Nines fusion): at v6, once no scalers are left, BOTH
  halves' mult doubles and neither scales again. `toTheNinesOpen()` (js/play-hand.js) gates the three
  To The Nines sites (scalingCount, doDiscard, magnet discards); a plain To The Nines is never
  stopped. The To The Nines block in scalingCount now runs before Cloud Nine's, so the hand that
  scores the last scaler still pays both. Its sentence puts "Scales +N more mult every time you
  discard or play a 9" before the ending (`cloudNineDescT(mid)`, js/data/balance.js). Below v6 the
  fused Trick still deletes itself when no scalers are left, both halves' mult with it.
Measured in headless Chromium at 1440x820 and 420x900: the menu with and without CONTINUE, HISTORY
and FULLSCREEN: no text wider than its key, nothing outside the glass, no scroll. To the Clouds at v6
by real taps: three 9s discarded +54; the last three 9s played took +45 / +108 to +90 / +216 (now
+306); three more 9s played and three discarded added nothing. Golden: 838 match. No page errors.

## r879 - a card buff lands 50% a card (owner)
Built as r875 while main shipped r875 to r878.
`cardBuffLandChance()` (js/flow-rewards.js: `luckChance(FLOWR_DUAL_CHANCE)`, 0.5, Luck raises it) is the
one landing chance for every card buff the player aims: the deck editor's buff ops (`flowrBuffConfirm`)
and Second Suit / Second Rank (`flowrDualConfirm`). Each selected card rolls on its own; nothing is
guaranteed (3 cards: none 12.5%, one 37.5%, two 37.5%, all 12.5%). r874's note (a 1-3 count roll,
43 / 36 / 21%, about 59% a card) is superseded for the buff ops. The buff ops' sentences read "Each may
take it." like the dual ops. Not changed: Fodder (no roll), the adjacency ops (Suit Spread, Rank Pull,
Cut, Stamp still roll a count with `flowrQtyRoll`), the Balance Sheet's buff tile (its count is printed).
PROB_TABLES row `dual` is "Card buff landing chance". Measured at 1440x820 and 420x900 on the deck edit
screen: six +25 pips edits of 3 cards landed 1 2 1 2 1 0; 20,000 rolls 12 / 38 / 37 / 12%. Golden: 838 match.
## r875 - swaps and discards start at 4; limits, stock, Limit Break; Stacked is a protocol (owner)
- **Base Swap Limit and Discard Limit are 4** (`LIMITS_DEF`, were 3; max still 8).
- **Wording (TERMINOLOGY.md's last section).** A LIMIT is a number that holds for the run, STOCK is
  the swaps and discards left this level, a LIMIT BREAK is any raise of a limit. Every limit's label is
  "X Limit": Hand, Row, Column, Swap, Discard, Time, Trick, Focus (Luck stays). Ids are unchanged.
  Selection Size, Hand Size, Starting Time, Trick Slots, Focus Cap, Grid Rows / Columns, Swaps/Round and
  Level Cap are gone from player-facing text (79 strings; dev panel, labs and tours left alone).
  Keywords `stock` and `limit break` are new. **A new line uses these words**, and reads a limit's
  name from `LIMITS_DEF` where it can. Older notes above still say the old names.
- **The Limit Break screen is gone** (r227's two stages, the sacrifice, the blind offer; js/limit-break.js
  is now 30 lines, its overlay markup and tip removed). `openLimitBreakPick(done)` opens a pick of 1 of 3
  limits through `openGridPick`, weighted by `pickWeightedLimits`; the Balance Sheet's Limit Break tile
  (`pendingLimitBreak`) and the Schedule's Raise Request open it. `limitBreakSay(id, steps)` is the one
  notice wording ("Limit Break: +1 Swap Limit"; call it BEFORE the raise), used by the pick, the reward
  tiles, Knock-On and `grantRandomLimit`. Flow's LIMITS step and the offer tag read LIMIT BREAK.
- **Stacked is a protocol row** (`PROTOCOLS` id `stacks`, `open`, `launch: 'stacks'`), listed under Flow and
  the Schedule. A `launch` row plays its own mode whichever base is chosen: `protocolMode` returns
  `MODES.stacks`, `protoStart` opens its clock question (`stkOpenStart`). Its id is the mode's, so the
  difficulty key is the mode's.
Measured in headless Chromium at 1440x820 (click) and 420x900 (tap): a Classic run dealt 4 swaps and 4
discards; the pick showed three limits, the taken one rose by its step and printed "Limit Break: +1 Column
Limit"; a Schedule Raise Request opened the pick and returned to the schedule; the Balance Sheet's
hand-off opened the pick and then dealt the next level (the flag was set by hand: the dev grid had not
drawn the tile); Stacked started from Flow's run screen as a 5x5 with 4 and 4. Golden: 838 match. No
page errors.

## r876 - the Employee Manual and Personal Development on the home menu (`js/manual.js`, `js/personal-dev.js`, owner)
Built as r875 while main shipped its own r875 (above).
- **Home menu:** BUILDS is **EMPLOYEE MANUAL** (`openManual()`), **PERSONAL DEVELOPMENT** is new
  (`openPersonalDev()`), and the build stamp under the keys is gone (`#menu-build-stamp`; the dev
  panel's bar and the bug report still carry `BUILD`).
- **The manual's hub** (`#manual-overlay.menu-sub-overlay`, created beside `#main-menu-overlay`, so it is
  drawn on the same glass; css/manual.css reuses the run screen's `.rs-screen` / `.rs-head` / `.rs-keys`):
  three boxes from `MANUAL_ITEMS`, each with its sentence and a count. **A new place in the manual is a
  row there.** Each opens over the hub and its back key returns to it (`manualShow`). On a portrait phone
  it leaves the office photo first, as the run screen does. `mnType(el, text)` is the small typer the
  manual and Personal Development share.
- **HANDBOOK** (js/info-hub.js, css/info-hub.css rewritten): the amber console glass in the terminal
  font; every topic is a wireframe box with its title on the border; BACK returns to whichever opened it
  (`infoHubFromManual` / `infoHubFromSettings`). **Terminology** is a new group generated from
  `KEYWORD_DEFS` (`INFO_TERM_SETS`: eight topics by subject, "Other terms" for any keyword not listed, so
  a new keyword shows without an edit, and Rarity). A body entry may be `{ terms: fn }` returning
  `[word, meaning]` rows; it prints `d.def`, never a keyword's live line. "The Employee Manual" is the
  first entry of The basics.
- **STRATEGIZE is Builds** (js/builds.js; the title reads STRATEGIZE, "Builds" stays the name of the
  draft / save / compare tool). `openBuilds({ fromManual })`: the back key reads MANUAL and returns to
  the hub; the finale's BACK TO BUILDS boot path still returns to the menu. **STATUS** is the first row
  of the filter bar: ALL / ENCOUNTERED / NOT YET ENCOUNTERED / UNAUTHORIZED, one lit, each with a count
  taken over what the other filters leave (`bv.f.file`; the FILE dropdown and the rail's "Show unfound
  and locked files" toggle are gone). A NOT YET ENCOUNTERED record reads "Authorized. Take it in a run
  to read its file." **An UNAUTHORIZED record leads with what it needs** (`bvReqHTML`): REQUIRES, the
  goal in words, a progress bar and count; "No requirement on file." where the game never prints one.
  `entityLockInfo(id)` (js/discovery.js) is the one read: `{ text, have, need }` for a locked Trick
  (`trickUnlockRule`; a license reads "Buy its license at the Licensing event") or a locked Knack
  (`knackLockInfo`: a protocol Knack "Win a run of the X protocol", Rewards Member its revealed-event
  count, Undersight none: its condition is never printed, r783). **Locked Knacks are listed** now
  (`bvBuildCatalogue` no longer filters by `knackOfferable`; `isLocked` asks `knackLockInfo`).
- **COMPANY CALENDAR** (`calendarOpen()`, js/manual.js): the event files (r795 / r797) as their own
  body-level console screen: encountered events first with what each does, visit pips and "Visit N more
  times to reveal it on the Schedule", then the rest as ????. Strategize's CALENDAR key opens the same
  screen; `bvEventsOpen` and its CSS are gone. Escape closes the calendar alone (capture phase).
- **PERSONAL DEVELOPMENT** (js/personal-dev.js, css/personal-dev.css, content in
  js/data/personal-dev.js; SELF_IMPROVEMENT.md is the write-up). Three trees as columns, MENTAL |
  PHYSICAL | SPIRITUAL, with a column of shared nodes between each pair (`PD_TREES`, `PD_NODES`: col,
  row, cost, does, needs, msg). Thin amber SVG lines run from a node up to what it needs
  (`pdDrawLines`: dim, dashed while pending, bright when both ends are selected; rects divided by the
  panel's zoom). **A node opens when ANY ONE of its `needs` is selected**, so a shared node is a way
  into the next tree. Tap selects (pending; a pending node whose way in is let go is let go too,
  `pdPrune`), CONFIRM commits, RESPEC (two presses) clears. **The first time a node is ever confirmed
  its message is typed** (`pdReadMsg`; `PD_NODES[].msg`, else `PD_MSG_DEFAULT`), never after a respec;
  a book icon beside any node whose message has been read reads it again. Store
  `lethe.personalDev.v1` `{ own, seen }`. **It is a preview: a selection costs nothing and changes
  nothing in a run** (the screen says so). The 19 nodes, their costs and effects are the r715 sheet's;
  `pdOwned(id)` is the read a future effect uses, and the cost would be charged in `pdConfirm`.
- The lore note (owner): TODO.md "How the story is told" and UNLOCKS.md. Event file notices read
  "Employee Manual › Company Calendar".
Measured in a served headless Chromium at 1440x820 (click) and 420x900 (tap): the menu's keys fit
(PERSONAL DEVELOPMENT 263 of 263); the hub opened each part and every BACK returned to it, then to the
menu; Settings, Help still returns to Settings; Terminology printed 10 topics and 56 terms, and a search
for "rewind" found its entries; Strategize read ALL 336 / ENCOUNTERED 0 / NOT YET ENCOUNTERED 191 /
UNAUTHORIZED 145 on a new browser, 144 of the 145 printed a requirement (Undersight the one without),
the six locked Knacks among them; the calendar with six visited events; the tree: four nodes selected
across Mental, the shared column and Physical, CONFIRM typed 4 messages in row order, 4 books, the
store written, a book reread its message, RESPEC cleared, and a node confirmed again typed nothing; no
text past its box, no scroll on the tree at either size. Golden: 838 match. No page errors.

## r877 - Personal Development's trees are Wake Up, Diet, Self Discipline (owner)
The r715 sheet's headers are back, in its order: `PD_TREES` (js/data/personal-dev.js) is WAKE UP | shared
| DIET | shared | SELF DISCIPLINE (ids `wakeup`, `wd`, `diet`, `ds`, `discipline`; r876's Mental, Physical
and Spiritual are gone, and the columns are mirrored so Wake Up is first). Node ids, needs, costs and
effects are unchanged, so a stored selection still holds. Owner: the whole node list needs work.

## r878 - the walkthrough uses the r875 words (owner)
js/tutorial.js: the Trick tray step is titled {Trick} Limit ("The squares on its edge count your {Trick}
Limit"), the pick step reads "Stock left from the level makes rerolls free", the payout's Unspent line
"stock you did not use", the shop step "Your stock works here too". The Hand Limit and Limits steps were
already converted in r875; no step named the removed Limit Break screen or typed the base 4.

## r880 - coins and wheels are always circles (owner)
The Pixel art look (css/pixel-art.css, rule 3) squared every corner under #stage, so the event coin
and the spin wheels drew as squares there. Its `:not()` list now leaves out the coin and wheel parts,
and css/event-toys.css holds the guard: `html :is(.evt-wheel, .evt-hub, .evt-wpeg i, .evt-edge,
.evt-face, .evt-coin-shadow, .evt-slot-coin, .egl-mk-coin) { border-radius: 50% !important; }`.
**A new coin or wheel part joins both lists; a look that squares corners leaves the list out.**
js/corners.js already left them alone (it skips a 50% corner). Measured in a served headless
Chromium at 1440x820 and 420x900 on Hot Streak, Static Bonus and Spin Class: 50% in console mode,
the flat look and the Pixel art look (was 0px there); no page errors.
## r881 - Personal Development: Positive Mental Attitude, Vitality, Human Relations; Individual Value (owner)
Built as r880 while main shipped its own r880 (above).
- **Trees** (`PD_TREES`, js/data/personal-dev.js): POSITIVE MENTAL ATTITUDE | shared | VITALITY | shared |
  HUMAN RELATIONS (ids `pma`, `pv`, `vitality`, `vh`, `relations`; r877's Wake Up / Diet / Self Discipline are
  gone). Vitality is in the middle because it holds the most. **36 nodes on ten rows, proposed cost 44**: the
  sheet's 19 under their old ids with their effects, and 17 the owner named after 1970s self-help books, tapes
  and diets (A Strangest Secret, Psycho-Cybernetic, Think and Grow Richard, Aydz, Drinking Man's Diet,
  Networking, Poise...), each `does: PD_NO_EFFECT` and a `ref` (what the name comes from, written from memory:
  check before it ships; printed on the info line as AFTER ...). Human Relations has none of the old nodes and
  is the thin tree. A name over 18 letters is set smaller (`.pd-long`). Still a preview that changes nothing.
- **INDIVIDUAL VALUE** (`pdValueHTML`, js/personal-dev.js; `.pd-value`): a bar along the foot, one square a
  node, lit once confirmed and hatched while pending, with the confirmed percent, NODES n / N and TOKENS
  EARNED e / t (`pdTokenCounts`: `tokenStore().earned` summed over `TOKEN_MODES` x `TOKENS_PER_MODE`, today's
  rule). The owner's token idea (a first win 5, a second 2, per mode and / or difficulty) is NOT built;
  SELF_IMPROVEMENT.md has what each reading totals.
Measured in a served headless Chromium at 1440x820 (click) and 420x900 (tap): 36 nodes, 58 lines, no node past
its box, no scroll on the desktop tree (455 of 455; the phone scrolls 7px with a five-line info box); six nodes
confirmed across the three trees read INDIVIDUAL VALUE 17%, NODES 6 / 36 with their books; no page errors.

## r882 - the Personal Development editor page; node colours; 15 parked names (owner)
- **`personal-dev-editor.html`** (logic in `js/pd-editor.js`, which index.html does NOT load): the owner's
  workbench for `js/data/personal-dev.js`, which it loads as is. Drag a node to any cell (an occupied cell
  swaps) or to the PARKED tray; tap a node to edit name, cost, effect, "named after", message and colour in
  the side panel; with a node selected a tap on an empty cell moves it there; LINK then tap nodes toggles
  what the selected node needs; tree names are typed over; + NODE, + ROW / - ROW, UNDO (Ctrl+Z), RESET.
  A red dashed line is a need that is not above its node; a struck name cannot be reached from a first
  node. A new node's id follows its name; a shipped id is frozen. Edits live in `lethe.pdEditor.v1`.
- **COPY / PASTE**: `pdeExport(state)` writes the data file from the PD_TREES line down, and the file IS
  in that format (`node tools/pd-export.js` normalises it, `--check` tests it, `<block.txt>` puts a copied
  block in), so an untouched editor copies out the shipped bytes. **After a hand edit of the data file,
  run `node tools/pd-export.js`.**
- **`color`** on a node: gold, cream, coral or rose (amber when left out; `PD_EDIT_COLORS`). The game's
  screen draws it (`pd-c-<name>` in css/personal-dev.css re-declares --am / --am-hi / --am-dim on the node).
  Which five colours is my reading of "warm": owner to confirm.
- **`PD_PARKED`** (data file; the game never reads it): 15 Human Relations names for the owner to place
  (Rolodecks, Power Lunch, Firm Handshake, Executive Washroom Key, Dress for Succeeding, How to Win Friends
  and Influence Persons, I'm OK You're So-So, Games Persons Play, Winning Through Intimidating, Body
  Languages, Eest Weekend, Encounter Group, CB Handle, The Peter Principal, Company Bowling League). Refs
  are from memory.
Measured in a served headless Chromium at 1440x820 and 420x900: 36 nodes and 15 parked drawn, the copy
equal to the file's tail, a tray-to-cell drag, a swap, every field, a link, tap-to-move, a new node's id,
a tree rename, copy then paste back, and a reload kept the edits; the game drew gold, cream, rose and
coral nodes. No page errors. On the phone a drag from the tray needs the cell on screen; select the node
and tap the cell instead.

## r883 - Personal Development: the owner's layout; links by position; respec barred while a run is saved (owner)
- **Data** (`js/data/personal-dev.js`): the owner's editor block is in: 34 placed nodes on rows 0 to 8,
  cost 128, 8 parked. Effects, costs, names and messages are the owner's words, untouched (the owner
  writes all text in the game). Still a preview: nothing is charged and no node changes a run.
- **Links follow the layout** (`pdeAutoLink(S)`, js/pd-editor.js, also the editor's AUTO LINK key): a tree
  node needs the node above it in its column, or a shared node beside its tree in the row above or its
  own row; a shared node needs the tree nodes either side of it in the row above (its own row on the top
  row); a tree's top node needs nothing. A need two or more rows away is a hand-drawn CROSS LINK and is
  kept. Five are in: Think and Grow Richard opens Salesmanship, The Institute opens See You at the Top,
  Morning Routine opens Habit Stack, Firm Handshake opens Iron Will, Three Square Meals opens Power Lunch.
  **After moving nodes in the editor, press AUTO LINK before COPY.**
- **Respec** is free and refused while a run is saved (`pdRespecBlocked` reads `hasSavedRun`; the info
  line says why).
Measured in a served headless Chromium at 1440x820 and 420x900: 34 nodes, 73 lines, three open at the
start, every node reachable; a respec with a saved run was refused with the line and went through
without one; the editor's AUTO LINK then COPY equals the file. No page errors.

## r884 - PD_COVERAGE.md (owner)
A to-do doc, no code: ten groups of game systems (limits, Focus, scoring, cards and deck, entities, credits,
clock, rewards, threats, information and story), the nodes that touch each and what none does. Cards and
the deck, and threats, have no node at all. The owner settles them one group at a time, limits first.

## r886 - Full Stack and Overchoice; wilds in the deck editor; a card buff lands 60% a card, one always (`js/pick-knacks.js`, owner)
- **Landing** (supersedes r879's 50% and "nothing is guaranteed"): `FLOWR_DUAL_CHANCE` 0.6. **`cardBuffLandRoll(n)`**
  is the one roll for a card buff the player aims (the deck editor's buff ops, Second Suit / Second Rank, the
  Schedule's Full Stack pick): each card rolls on its own and at least one always lands. `cardBuffLandChance()` is
  x1.25 with Full Stack v3 (75%) and 1 at v6. Measured, 3 cards at 60%: one 35%, two 43%, three 21%, never none.
- **Wilds in the deck editor**: a wild can be selected, so it can be swapped or discarded there (`flowrDeckTap`).
  APPLY with a wild selected refuses with "Wilds cannot be buffed in this way" (`flowrDeckConfirm`) unless the
  Stand-In Knack is owned and the op is a buff or Fodder; suit, rank and adjacency ops never take a wild.
- **Full Stack** (common Knack `full_stack`; state `fullStack` { n, owed, fav, picks } in SAVE_VARS, reset in
  startGame): an extra card buff reward every other level. Flow: a `buffs` step (a FLOWR_KINDS row kept out of
  FLOWR_KIND_IDS; `flowrShowDeckPick(true)` offers only the buff rows and Fodder) pushed onto the level-up chain
  in `flowrMaybeStart`, after Turbo's doubling. The Schedule: `mapConfirm` counts stops, every other one owes a
  pick that `mapOpen` shows first (`fullStackCardPick`: one rolled buff, cards chosen in the deck picker on a board
  screen). Ladder (`IMPROVE_PLAN`): v2 a buff you choose is 3x as common (`fullStackChoose`, a board screen of the
  buff rows with their current share, opened from `IMPROVE_HOOKS` once the upgrade screen is done, clock held;
  read by `flowrOpWeight`, so it holds wherever a buff op is drawn), v3 card buffs land 25% more often, v4 one
  more card in every buff selector (`flowrSelMax`), v5 a second chosen buff, v6 every card buff lands.
- **Overchoice** (rare Knack `overchoice`): reward picks show one more option. **`pickOfferN()`** (3, or 4) is what
  every offer builder reads (Flow's entity / limits / upgrade / deck steps, the pick of three in Flow and on the
  Schedule); Limitless shows 3. Four options are laid 2 x 2 (`gridPickRender`, `.gp-wide`: half the board wide, one
  row tall, the entity beside its words). Card packs still show three. Ladder: v2 one more free options reroll a
  level and v3 one more free reward type reroll (`flowRrSnapshot`), v4 a paid reroll costs nothing half the time
  (`overchoiceRefund`, in `flowRrSpend` and `pickRerollSpend`), v5 the first SKIP on a screen redraws its options
  instead (`overchoiceReskip` in `gridPickSkipNow`; no skip payout; the second skip is a skip), v6 two rewards a
  pick: a pick opened with `grant(i, offer)` grants the first CONFIRM in place (the tile greys, `.gp-taken`) and the
  second CONFIRM is the ordinary choice; a skip after one was taken pays no Rain Check (`gridPickTookOne`). A deck
  edit, a card pack, an event offer and an owned (Old Tricks) offer cannot be taken in place, so they end the pick.
- Icons: delapouite/files, delapouite/choice (sheet 171 cells).
Measured in a served headless Chromium at 1440x820 and 420x900 (Flow and the Schedule): 20,000 rolls of 3 cards
never landed none; a wild was selected, APPLY refused, and with Stand-In it took a Focus buff; Full Stack was due
on every second level, its chooser listed eight buffs with their shares and the chosen one went 10% to 26%, the
six sentences, landing 0.75 at v3 and 1 at v6, selectors 3 then 4; the buffs step offered only buffs and went on to
the next step; the Schedule opened the card pick before the schedule. Overchoice: four tiles inside the board at
both sizes, the six sentences, a first Trick taken in place with the pick still open, the first skip redrew the
options and the second moved on, 181 of 400 paid rerolls refunded. Golden: 838 match. No page errors.
## r885 - "goal" reads "quota" (owner)
Every player-facing goal / goals reads quota / quotas: the HUD label (the gamer lexicon's `goal` term is
QUOTA, so `{GOAL}` placeholders print QUOTA), QUOTA CLEARED, the Schedule's stake lines, Trick / Knack /
boss / event text, the handbook, tips, the walkthrough, Settings. The keyword `goal` (key frozen) is named
Quota and lights "quota" / "quotas". Left alone: code names and ids, the dev panel, labs and tours, a
Trick's UNLOCK goal (Builds' TRACK GOAL, the printer's tracked goal line) and the Knack name Stretch Goal.
**A new player-facing line says "quota".**

## r885-r886 numbering
Two sessions shipped r885 in parallel: the quota wording (main) and the Full Stack / Overchoice pass, which is r886; its code comments say r885.
## r887 - the timesheet and a clean quarter (`js/timesheet.js`, `css/timesheet.css`, owner: Schedule chunk 6)
Every Schedule booking opens a row in `mapSheet` (SAVE_VARS; reset by `mapResetBoard`): `tsOpen(t)` in
`mapConfirm` (after `t.visited`), closed by the next booking (`tsClose`, run before R&R pays), so a level's
payout and pick are on its own row. R&R is its own row (`tsSkip(said)`). `tsLevelDone(t)` (top of
`mapAfterLevel`) reads the run stats row: % over quota and LIVE seconds to the clear (`clearSecs`, so pauses,
a held clock and rewinds do not count). OUTCOME is a diff of what you hold (`tsSnap`: credits, entities and
tiers via `rsOwned`, limits): "+L¢12, Cascade", "Swap Limit +1", "Perk Package v3", else NA.
**CLEAN:** a level in `TS_CLEAN_SECS` (90) or less; an event with no `bad`, no losing final `res`, and not a
`fail` with nothing gained. Shops, reward boards, limit breaks and R&R are NA. **Event outcome sites call
`tsEv(kind)`**: `'gain'` / `'fail'` / `'bad'` / `('res', ok)` (Keep It, Hot Streak, Prize Ladder, Call It,
Plinko, Grid Spinner, Static Bonus and its flip, Lucky Dice, Card / Entity Slots, Pairs, Stock Options).
Chosen costs, skipping and the Investment never mark anything. **A new chance event calls `tsEv`.**
Booking the review prints the sheet (`tsPrint(go)`): a `.pt-sheet` slip on the printer layer, VT323 a size
up, ruled into BOOKING | % OVER QUOTA | OUTCOME | CLEAN, printed a line at a time, then CLEAN QUARTER and
"Collect your bonus after your boss review." (or NOT A CLEAN QUARTER), and PROCEED TO BOSS REVIEW. It
hangs until pressed (or PLAY); tiles and the other keys are refused meanwhile. A done line on the list
keeps its result (`tsTileTag`: "+38% ✓", an event's ✓ / ✗). **The bonus** (`tsBonusRun`, from the
prize grid's close in `finishInterludeRoute`, before `rolloverQuarter`, so Q4 pays too): `TS_BONUS_PICKS`
(2) picks of three through `guidedOpenPickThree` with `guidedPickNoCommon` (no commons, no event offer, no
Overtime gift). A type reroll off that pick is the ordinary screen.

## r886-r887 numbering
The timesheet was built as r886 while the Full Stack / Overchoice pass shipped as r886 on main. The timesheet is r887 (its code comments say r887); the merge is r887 too.

## r885-r888 numbering
The line marks pass (below) was built as r885 while main shipped r885 to r887 (above). The merge that joined them is r888.
## r888 - line marks are made of the symbol; the combo floats are gone; the limits table settled (owner)
- **Position Trick lines** (`renderLineMarkers`, js/entity-fx.js; css/entity-fx.css): a line is its Trick's
  symbol repeated every `RC_LINE_STEP` (11) design px from one edge of `#grid` to the other, clipped at
  it. No solid line, no end caps outside the board. Still behind the cards, still one lane per Trick.
- **The yellow labels that rose off SCORE after a tally are gone** (`showComboFloats`, its CSS and its call).
- PD_COVERAGE.md: group 1 (limits) holds the owner's table; the owner's new node ideas; group 11, the
  store's job. No limit in the game was changed: the lower starts wait for the tree to be wired.
Measured at 1440x820 and 420x900 through `?lab`: two row lines and a column line drew 26 to 33 symbols
each, starting 1px inside the board's edge; no page errors.

## r880-r890 numbering
The 2d20 / dice icons pass (below) was built as r880 and r881 while main shipped its own r880 to r889 (above). The merge that joined them is r890.
## r890 (built as r880) - 2d20 and Natural 20; D6 and El Tiempo es Oro icons; The Swift in Flow; Deluxe offers (owner)
- **2d20** (rare Trick `two_d20`, js/trick-fx/per-card.js): each 4, 6, 8 and 10 scores a random
  `lo`-`hi` (1-20) pips and 1-20 mult. Rolled once per card per hand (`twoD20Roll`, `_detReplayRand`
  on the card id and `handsPlayed`), so replays pay the same roll and the preview matches. Ladder
  (`IMPROVE_PLAN`): the low end rises 1 3 5 7 9, v6 15. Unlock: 2,000 cards scored.
- **Natural 20** (fused, D6 + 2d20, `acts` both): both parts keep working, each 2d20 roll adds one
  more die (1-`d6`) to the pips and to the mult, and every `interval2` (20th) card scored
  permanently gains a random +1-20 pips or mult as well as D6's every-6th. play-hand's D6 block
  reads `TB('sixes_perm')` now.
- **D6 checked:** a die rolls only when `cardsScoredTotal` (run-wide, replays count) is a multiple
  of 6. Measured: 19 cards scored, dice at 6, 12, 18.
- **Icons:** D6 is the die (🎲 row), 2d20 a twenty-sided die (🔮, delapouite/dice-twenty-faces-twenty),
  El Tiempo es Oro the hourglass (⏳), 3rd Time's a Charm the 3 (it had no row). Sheet 170 cells.
  The other mismatches found are listed for the owner, not changed.
- **The Swift in Flow** starts at +6 mult per 10s (8 elsewhere): `IMPROVE_PLAN.swift` asks
  `flowActive()`, so the sentence and the ladder follow (6 8 8 10 10 12).
- **Deluxe Subscription** checked end to end (Flow, chance forced to 1): offers drew v2.0 and
  arrived at v2. `deluxeOfferDesc(id, desc)` (js/deluxe.js) makes the pick of three (Flow and the
  Schedule) print the sentence for the tier the offer arrives at; the shop and the Balance Sheet
  still print the v1 sentence (TBD). Known: a roll for an offer not taken stays in `deluxeOffers`
  until that id is drawn again.
Measured in headless Chromium at 1440x820 and 420x900 through `?lab` and a Flow run: three 8s paid
+14 / +19 / +10 pips and +14 / +6 / +7 mult, three 9s nothing; the fusion paid 17-25 a card and
rolled dice at cards 24, 30, 36, 40, 42; no timeline drift, no page errors. Golden: the 838 old
cases match with the two new Tricks held out; baseline rewritten with the merge (r890).


## r892 - Line Shift closes on confirm; marked lines belong to the tray (owner's bugs)
- **Line Shift** (`confirmLineShift`, js/events.js) never called `closeEvent()`: `confirmEvent` closes only
  for an id with no handler, so every handler closes its own event. CONFIRM left it open, and with fewer
  than two line Tricks each press paid the consolation credits again. It closes now and pays once.
  **A new event's confirm handler ends in `closeEvent()`** (or hands the event on); Card Slots' PULL and
  Reschedule's reroll stay open on purpose.
- **The two Gamble bugs** (a staked Trick left in the tray, a door that did nothing) were in the r590
  Gamble that r866's Stock Options replaced; nothing left to fix. Trick Gamble removes its loser.
- **`pruneRowColBonuses`** (js/scoring.js) kept a line while `hasTrick(id)` was true. A fused Trick
  answers true for its parts, so a fusion of two line Tricks kept both parts' lines beside its own (three
  lines; measured: Short Circuit scored a hand on its row 3,456 instead of 1,836). And `hasTrick` is false
  while a boss, Famine or a Suspension switches a Trick off, so its line was deleted for the rest of the
  run. `lineHeld(b)`: a Trick with that id is IN THE TRAY (Temp's and a fused Trick's lines carry their
  own id; a form's `_extra` second line is held while Temp acts as that form).
Measured in headless Chromium at 1440x820 and 420x900: Line Shift paid 15 once and closed, and with two
line Tricks moved one and closed paying nothing; a fusion left one line; a suspended Power Line kept its
line; a sale removed it. Golden: 846 match. No page errors.

## r893 - scoring sounds climb on a looping scale (owner)
The sound packs' pip and mult sounds stepped up a scale once per trigger with no ceiling (5 or 7
triggers an octave), so a long hand ran past hearing and went silent; the eight Scoring sounds pairs
stopped at 12 steps instead. Both now climb a Shepard scale: **`dShep(semi, fn)`** (js/audio-dsp.js)
plays the note as two layers an octave apart inside one fixed two-octave window round the root, each
as loud as it is close to the middle (`cos`, equal power; a layer under 6% is skipped), calling
`fn(semi, w)` per layer. Step 0 is the root alone, so a hand starts as before; the line keeps rising
and the register never moves. Readers: all four packs' `particle_pip` / `particle_mult`
(js/audio-packs.js), the classic `sfxParticleStep` (a whole tone a step; was +55 / +70 Hz), and
`ssPlay` (js/score-sounds.js: `ssSemi` has no clamp, primes and the wild's fifth down shift the same
looped note). Vegas's detent click loops its own pitch every 10 steps. **A new sound that climbs per
trigger goes through `dShep`.** Measured in headless Chromium at 1440x820 and 420x900: 80 steps of every
pack sound and every pair built with no error and no silent step, and the highest oscillator frequency
is the same however long the run. Not heard by ear here: the owner should listen.

## r894 - the PAUSE key resumes (owner's bug)
Built as r893 while main shipped its own r893 (above).
The pause menu's clear full-screen overlay (r509) covers the PAUSE key, so a second press landed on the
overlay and only the menu's own Resume worked. (It worked "sometimes" because a pause with no menu,
such as leaving the tab, shows no overlay.) A click on the bare overlay inside `#btn-pause`'s box now
resumes (js/game-control.js). Everything else under the overlay is still blocked.

## r893-r895 numbering
Three sessions shipped r893 in parallel: the scoring sounds and the PAUSE key fix (above, joined on main as r894) and the LED numbers / PLAY key hand count pass (below). The merge that joined them is r895.
## r893 - LED numbers fit their screen and stay sharp; the hand count is on the PLAY key (owner)
- **LED readouts** (js/led-matrix.js). Two faults made the quota look wrong. (1) Its squares were
  fitted to `#score-to-go`, which hugs the hidden text, so 152,450 drew at a 3px pitch and
  1,000,000 at 4. `ledPitch(el, cols, tr, dpr)` is the ONE pitch now: a scoring number
  (`LED_BOXES`: `#score-center`, `#score-left`, `.score-subbox`) is fitted to its screen, starting
  from the height its text had before `chipValFit` shrank it (`_ledBaseH`). The squares that fly
  onto a readout (js/pmf-merge.js `_pmfDotsOf`, js/pixel-flow.js `pxfDotsOf`) read it too. (2) The
  canvas size used a small box's rect over its whole-number offsetWidth as the zoom (up to 1% off),
  and was snapped to whole pixels of its parent, which itself sits at a fraction: the squares came
  out uneven. `ledZoom(el)` (`currentCSSZoom`, else the stage) and a snap to the display's pixels.
  Measured at 1440x820: quota pitch 5 / 5 / 4 / 4 for 2,500 / 152,450 / 1,000,000 / 25,000,000.
- **The hand count is on the PLAY key** in every look. `selTally()` (js/hud.js) is the one tally
  (picked, cap, minimum, whether a count means anything). Stock display on **Squares**: the hand
  squares stay on the key on the Balance Sheet (CONFIRM: the path) and in the store (BUY); swap,
  discard and Trick squares are still hidden there (`sbGridScreen`, `sbHandStock`). On **Numbers**:
  `playCountSync()` keeps a `#play-count` span ("2/3") in the key's own markup under its word, so
  the dot words draw it; an observer puts it back when a screen rewrites the key. Not on a pick
  of three, the deck editor, a borrowed key or Poker Squares. The old x/y readout
  (`#sel-count-val`) is hidden in both settings now.

## r895-r896 numbering
The icons pass (below) was built as r895 while main shipped its own r895 (above). The merge that joined them is r896.
## r896 (built as r895) - icons that fit their entity; 2d20 counts Queens and unlocks at 400 hands (owner)
- **Icons** (owner: fix every mismatch flagged in r890). All from game-icons.net, nothing needed another
  source. Tricks (`TRICK_CATEGORIES`): Waste Specialist the trash can; Middle Management the 4; Prime
  Times the abacus; Royal Favour the crown; Type A the flame; In the Black a spade (♠️); Mirror the
  mirror; Wild Side an imp (😈); Double Take a 2; Sideways Infinity the infinity; Cash Cow, Inspirato
  and Aceimilation an Ace card (🅰️); Monopoly the top hat; Cloud Nine a cloud; To The Nines a 9; Lucky
  Sevens a 7; More Better the checklist; Plan Ahead a calendar; One Twain a pause mark (⏸️); Midlife
  Crisis the replay arrow; 关系 linked rings; Cogs and Counters a cog (🔩); The Grindset a grinder (🍖);
  The Go-to Gal a medal. Knacks: Wait For Iiiit the imp, Rewards Member an id card, Lucky Seven the
  7, Jeitinho the card exchange, Long Pause the pause mark, Morning Brew a coffee cup, Well-Rounded a
  graduate cap, Politicians a speaker at a podium, Decisiveness a gavel, King Pawn a chess pawn,
  Whiteout a white brush; Measure Twice a ruler and Safety Net a net (their manifest rows changed).
  Sleights: Fresh Start a sunrise, All Hands hands, Theta a strongbox, Soul Mirror a shrine mirror.
  Sheet 195 cells. Glyphs 🔨 ⚙️ 🌅 are used as text elsewhere, so they were not given rows.
- **2d20**: Queens roll too (4, 6, 8, 10, Q; sentence and Natural 20's follow); unlocks at 400 hands
  played (`{ s: 'hands', n: 400 }`, was 2,000 cards scored).
- Reported, not changed: D6 has no upgrade ladder (none of its numbers is upgradeable).
Measured at 1440x820 and 420x900 through `?lab`: every Trick, Knack and Sleight glyph has a cell on the
sheet; a Queen paid +3 pips +11 mult, a King nothing; no page errors. Golden: only the 2d20 and Natural
20 cases move (8); baseline rewritten in this commit.

## r897 - Righteous and Caprasimo; the dot matrix is Righteous; keys and numbers share one size (owner)
- **Two faces, shipped in `fonts/`** (SIL OFL; credited in the handbook): RIGHTEOUS for text, CAPRASIMO
  for titles. `css/type.css` (the LAST stylesheet) is the one place: every stylesheet reads a role,
  never a font's name: `--f-text` (where VT323 was), `--f-body` (where Crimson Pro was), `--f-ui`
  (Share Tech Mono, Orbitron), `--f-head` / `--f-head-s` (Caprasimo). The first three are one file at
  three `size-adjust`s (70 / 80 / 92%), so Righteous sits in each old face's place at that face's
  apparent size and no box was re-measured. Both faces answer for every weight (no synthetic bold);
  `b` / `strong` are a hair thicker by text-shadow. **A new rule writes `font-family: var(--f-...)`;
  a new title joins the Caprasimo list at the foot of css/type.css** (console mode forces every word
  in the stage with three ids, so stage titles are named there again, with `*` for typed letters).
  Console mode's `font-size-adjust` is 0.5 (was 0.56 for VT323; 0.42 on tiles and chips): Righteous
  capitals come out as wide as VT323's were. Left alone: playing-card faces (the print face's rank is
  still VT323, css/card-face.css), the dev panel, the pixel art preview.
- **The dot matrix has three faces** (js/key-dots.js `KD_FONTS`): **9 rows** = Righteous traced onto
  squares (`js/data/dot-font.js`, GENERATED by `node tools/dotfont/build.js`; letters and digits are
  traced, `tools/dotfont/hand.js` holds the hand fixes and every mark), the scoring numbers' face;
  **7 rows** = the compact face (keys' words, score chips, pixel cards); **5 rows** = small print.
  `kdSpace(kind)` is a space's width. A new mark needs a glyph in each face it can appear in.
- **Scoring numbers share a square size by row** (js/led-matrix.js `LED_GROUPS`): SCORE + QUOTA are a
  group, PIPS + MULT + FOCUS another. `ledPitch` gives every member the biggest pitch at which ALL the
  group's numbers fit their own screens, from the tallest text in the group, so a row steps down and
  back together. `LED_ROWS` is the face's rows (the flying squares in pmf-merge / pixel-flow read it).
- **The three keys are planned together** (`kdPlan`): one dot pitch for all three (the biggest, up to
  `dotCfg.keyPitch` design px, at which every key fits), and **every word stands up, one letter a
  line**, however its markup wrote it (`kdItems`: letters-only lines are words; consecutive one-letter
  lines from one element are one word). Small print (`KD_SMALL`: counts, costs) lies flat under it in
  the 5-row face. A key whose words cannot stand at any pitch of 3 device px or more lies flat at the
  same pitch (`kdFlat`); only then does the pitch drop to 2. Measured at 1440x820: board, plain pick,
  deck edit at pitch 4; shop, split pick, Balance Sheet at 3, all three keys standing. On a phone the
  short SWAP key lies flat when it carries three lines (shop).
- **REROLL is a circular arrow** (`\u21bb`, a glyph in all three faces): the pick's keys read
  ↻ TYPE (SWAP) and ↻ OPTIONS (DISCARD), stacked (`gpStack`), and keep their play heights (r441's
  `gp-split` heights are gone); the shop's DISCARD reads ↻ over "n rows". "REWARD" was dropped from
  the SWAP key so its word can stand: the owner has not confirmed that wording. The Balance Sheet's
  SKIP lost its arrow (so SKIP stands) and its gain reads +L¢20.
- **Score chips are lit squares** (`ptPlateEl`: `kdTextCanvas(label, 7, pitch, ink)` as `.pt-dots`,
  pitch from `PARTICLE_CFG.font x dotInk`). The chip's last stretch flows those same squares onto the
  figure (`pxfPlate` reads the canvas, `exact`). particle-preview.html does not draw them.
- **Dev -> HUD & Display -> Aesthetics -> Dot matrix** (`dotCfg`, `lethe.dotType.v1`, overrides only):
  the numbers' face (9 / 7), share-one-size on or off, the keys' biggest dot size, chips in squares.
- Checked with a scan for text clipped by or spilling its box on 20 screens at 1440x820 against the
  build before: nothing new. The Schedule's QUOTA stake line clipped before and is set smaller.


## r898 - fused line Tricks on two lines, parked (owner)
One line stays (r651). The two-line alternative and its numbers are TODO.md 0f.

## r897-r900 numbering
The Flow reward pass (below) was built as r897 while main shipped its own r897 to r899 (above). It is r900.

## r900 - Flow: one reward a level; challenge cards on a schedule; fixed reviews with a level cap (owner)
Owner: random reward counts made Flow hard to balance. Supersedes r441 / r449 / r619's count table and
dry-spell build-up, r528's 50% per-level challenge roll, r671's two stages and reward table IN FLOW, and
r754's "a review asks your own level" with its ahead pay.
- **One reward a level-up** (`flowOneReward()`, `flowEcon.oneReward`, dev -> Flow; off = the old random
  count). `flowrMaybeStart`: n = 1 + `crTakeFlowBonus()` (challenge cards finished since the last
  level-up) + 1 for a cleared Line Quotas level (was a floor of 3), capped at `FLOWR_MAX`. Turbo still
  doubles, Full Stack and a forced penalty still append. Limitless's "one reward" is now everyone's rule.
  The EXECUTIVE tier's "chance of more than one reward is reduced" line is not printed (nothing to cut).
- **Challenge cards** (`crFlowFlat()`, js/challenge-round.js): every `CR_FLOW_EVERY` (2nd) level (r903: the run's even levels) of a
  quarter owes one (`crFlow.qlv` counts the quarter's levels, `owed`), arriving 3-8 live seconds in with
  the same 15s refusable warning. One at a time: a card owed while another is live arrives when that one
  is done. It needs its whole clock before the review (`crFlowGap()` 10s + the warning + 60s), and none
  is owed at the level cap. ONE stage (no take-or-raise), pays `CRR.reward`: +1 reward at the level-up
  of the level it is finished in (`crFlow.bonus`; a random kind like any other). It keeps its cell and
  its clock through level-ups (r453 / r865, unchanged). Clock out: -`CR_FLOW_FAIL` (8) credits with the
  r504 burst. Challenge Dial: up, the in-between levels owe one 25% of the time; down, a due level skips
  25% of the time. Very Rewarding pays the +1 twice. Classic and the Schedule are untouched.
- **Reviews are fixed**: `FLOW_BOSS_GOAL_LEVELS` 9 / 14 / 20 / 24 (`FLOW_BOSS_LEVELS_DEF`; dev -> Flow
  text box, `lethe.flowBossLevels.v1`, stored only when different). Only review 1's 9 is the owner's
  number; 14 / 20 / 24 are r754's, awaiting the owner. `flowBossGoalLevel()` is the table alone;
  `flowBossQuota()` is the one quota read (flowTriggerBoss, the peek bubble: "Asks 50,000 (level 9).").
- **The level cap**: reaching `flowLevelCap()` (the review's level + `FLOW_LEVEL_CAP_OVER` 1) starts the
  review as soon as the board is free (`flowCapTick`, first thing in the round tick ->
  `bossJumpStart({ capped: true })`, the r606 drain). **A review started early pays**: the cap and the
  player's double-tap on the skull both pay `flowEarlyReviewCredits(seconds skipped)` = 1 credit per
  `efficiencySecondsPerCoin()` (15s) at `bossJumpFinish` (`flowEarlyReviewPay`; notice "Work limit:
  level 10 reached. Review now: +L¢19 for 290s left" / "Early review: ...").
- **Sim**: `SIM_runFlow` plays the rule (the bot finishes a card `SIM_CFG.challengeDone` 0.75 of the
  time; cap included). `tools/sim/probes/flow-cadence.js <runs> <secs a hand> <finish chance> <caps>`
  plays four quarters with every review to the clock and no quota. Measured (40 runs, no caps): a 6s bot
  meets review 1 at level 5 and makes 36k in the window (level 9 asks 50k), then 224k / 333k / 328k; a 9s
  bot level 3 and 4.8k, then 29k / 62k / 91k. The bot's review score stops growing after Q3 (its tray is
  full at 5 Tricks and it cannot use Sleights, deck edits or card buffs). `runner.js flow` at 6s: 0 of 16
  wins, all at a review (was 92% at r687 on the old rule and quotas). The bot is a floor, not a person.
- Open (owner): review levels 2-4 (9 / 16 / 23 / 30 keeps six levels a quarter under the cap; level 30
  is 19m on Goldilocks); Wait For Iiiit's Flow rate (+5% per single-reward level-up is now nearly every
  level); a d3 ask pays the same +1 as a d1 ask (`CR_FLOW_TIER_W` unchanged).
- Seen while testing, not fixed: confirming a Flow pick while the winning hand's tally is still running
  lets that tally's late `flashRoundEnd` stop the NEXT level's clock until its next hand ends the level.
Measured in headless Chromium at 1440x820 and 420x900 (Flow, walkthrough ended, tips off): level 1 paid
one reward; level 2 owed a card, the warning marked a cell, the card read ONE STAGE / REWARD +1 and
"Pays +1 reward when this level ends. Runs out: -8 credits."; a level-up left it in its cell with its
clock running (59 -> 57); finished, the next level-up paid two rewards; a second card run out took 50
credits to 42; level set to 10: the review started with +19 credits for 290s, quota 50,000.
## r901 - Short Circuit and Advanced Interrogation x1.5 (owner)
The fused rows were left at x1.2 when Live Wire and High Voltage went to x1.5 (r817). Short Circuit's
`pip_mult` and Advanced Interrogation's `mult_mult` are 1.5 now. The generic upgrade step is the base
minus 1, which would have made v6 x5, so `IMPROVE_STEP` keeps their step at the old 0.2: x1.5 1.7 1.9
2.1 2.3, v6 x2.9 (was x2.6). Short Circuit's +15 mult step is unchanged. Golden: only these two and
the trays holding them moved; baseline rewritten.

## r900-r901 numbering
Two sessions shipped r900 in parallel: the Flow cadence pass (above, on main) and Short Circuit / Advanced Interrogation x1.5, which is r901 (its commit says r900).

## r902 (built as r901) - Lie Up: 15 a version, one bend, any shape at v6 (owner)
Owner: two bends was nearly every shape, too strong for a fusion of two commons. `BAL.lie_up` is +15
pips and +15 mult per card for a hand whose shape bends no more than once (was 25 / 25, two bends).
`IMPROVE_PLAN.lie_up`: +15 / +15 a version (15 30 45 60 75, v6 90) and v6 is any shape (`bends` 99;
`lieUpShape` passes everything at 50+, since a T, a plus or a 2x2 is not a path and `handBends` alone
would still refuse it). Golden: only Lie Up's cases move; baseline rewritten in this commit.

## r903 - Flow: Line Quotas is every fifth level; challenge cards on even levels (owner)
On the one-reward rule (`flowLinesScheduled()`) Line Quotas is not rolled: `flowLinesLevel(lv)` is true
on every `LEVEL_TYPE_LINES_EVERY` (5th) level of the RUN (5, 10, 15...), always three lines
(`roundQuotaBuild('lines', QUOTA_LINES_SCHEDULED)`), paying one reward more than a plain level
(`quotaLinesRewardsNow()` 2, printed on its intro card, which had still said 3 after r900). Never at the
level cap (that level goes straight to its review). The Relay keeps its 12.5% roll on the other levels
(it pays nothing extra). **A Line Quotas level takes precedence over a challenge card**: none is owed on
it (`crFlowLevelStart`), and one still owed from a faster earlier level waits for the next level
(`crFlowTick`). Challenge cards now go by the run's level number, EVEN levels (r900 counted the quarter's
levels), so the rule reads: even levels a challenge card, every fifth level Line Quotas, level 10 / 20
Line Quotas only. The Line Quotas chance in dev -> Probabilities applies only with One reward a level-up
off. The sim's Flow run follows (a fifth level pays +1; the bot is assumed to clear it).
Measured in headless Chromium at 1440x820 and 420x900: level 4 owed a card; level 5 was three lines
(1,750 / 2,630 / 3,500 of 8,750) with "Cleared, it pays 2 rewards" and no card, and paid two rewards;
level 10 (review 2's quarter) was three lines with no warning and no card. No page errors.
## r897-r904 numbering
The Letters protocol (below) was built as r897 while main shipped its own r897 to r903 (above). The merge that joined them is r904; its code comments say r897.

## r904 (built as r897) - the Letters protocol; the Free Association Knack (`js/letters.js`, owner)
Letter tiles instead of cards, in Flow and the Schedule (`PROTOCOLS` row `letters`, `open`, its own
difficulty key, no protocol Knack; `lettersOn()`). Content is `js/data/letters.js`; the dictionary is
`js/data/words.js` (74,938 words of 3 to 7 letters, 445 KB, GENERATED by `tools/words/build.js` from
the Letterpress list, CC0; loaded by a script tag the first time a Letters run starts, never at boot).
- **A tile is an ordinary card**: the letter is its `rank` ('A'..'Z'), its colour its `suit`. The three
  colours are three of the game's suits (`LETTER_SUITS` ♠ ♥ ♣), so every suit Trick works as written;
  diamonds do not exist. `runSuitCount()` is 3. A blank is the wild card (`wilds: 2`).
- **The deck** (`lettersBuildDeck`, from `freshShuffledDeck`): 75 tiles in Bananagrams' proportions
  (`LETTER_COUNTS`, 41% vowels) + 2 blanks, colours dealt round the deck so each holds 25.
  `lettersInstallLists` (startGame) sets ACTIVE_RANKS / ACTIVE_SUITS / expectedDeckTotal.
- **A hand is a word** of 3 to 7 letters spelled in TAP ORDER. `handComponentsFor` hands the cells to
  `lettersComponents`, which answers in the game's own hand names: no repeated letter = the RUN of
  that length (Run of 3, Run of 4, Straight, Run of 6, Run of 7), a repeated letter = the SET (Three
  of a Kind ... Seven of a Kind), one colour throughout = the FLUSH of that length on top (so every
  letter replays). No kickers: the whole selection is the word or it does not play. No Pair, Two Pair
  or Full House exists. A blank reads as any letter (first word in alphabet order); a dual card as
  either of its letters; a word with a blank is never a flush. `result.word` rides on findBestHand's
  answer; the hand label leads with it ("PLANT · RUN OF 5") and shows the letters tapped so far before
  it is a word. Flush of 3 / 4 are active from the start (`lettersHandKeys`).
- **Poker ranks read as letters** (owner): vowels are the face cards (`rankIsFace`, js/data/cards.js:
  the one face test; use it, never a J/Q/K literal); Ace = A, King = O, Queen = E, Jack = I
  (`lettersRanksFor`, inside `rkSet`); odd-ranked = A to M, even-ranked = N to Z (`_rankIsOddRank` /
  `_rankIsEvenRank`). **`RANK_ORDER` holds alphabet order while a Letters run is live**
  (`lettersSyncTables`, top of startGame, which a resumed save also runs; poker values are put back
  for any other run). `rankRunVals` gives A one value there. `cardPips` is the Scrabble value x 2
  (`LETTER_SCRABBLE`, `LETTER_PIP_MULT`), printed in the tile's top right corner (`.lt-val`, inside
  `renderCardAppearance`). `randomDeckRank()` (js/data/cards.js) is a random rank for a card made on
  the spot (the Reserve, the Lockbox): letter-frequency weighted here, uniform elsewhere.
- **The shuffle** (`lettersStratify`, inside `deckShuffle`): vowels and consonants are dealt in blocks
  of 5 tiles, each with the deck's vowel share; non-letters go back at random places. Measured over
  20,000 shuffles: longest consonant streak avg 4.5, worst 6 (plain: 6.9, worst 18); a dealt 5 x 5
  always holds 10 or 11 vowels (plain: 6 to 15).
- **Start**: 5 x 5 board (`lettersLimitsSetup` from `protocolLimitsSetup`), Hand Limit 3, 4 swaps and
  4 discards (the base). Hand Limit raises are offered twice as often (`lettersLimitWeight` in
  `pickWeightedLimits`). Sleights are half as common (`lettersSleightMult`, multiplied inside
  `dexSleightOfferMult`, the one number all five Sleight offer sites read).
- **Left out of a Letters run** (`LETTER_BANNED`, 55 ids; `lettersEntityBanned` in
  `survivalEntityBanned`, `applyModeEntityFilter` and `trickBannedInMode`): Tricks for hands a word
  cannot be (pairs, Full House), number ranks, rank order, a fourth suit or diamonds; the kicker
  Knacks, Short Suit, Stand-In; anything that searches the board for hands (Overdrive, Autopilot,
  All Hands, Logistics Assistant, Whiteout, The Ringer); The Queen, Warehouse, Sandbag, Sequencer,
  Corporate Ladder, Soul Mirror. Events out: The Editor, Card Slots (`LETTER_EVENTS_OUT`). No suit
  packs. **A new entity that reads a number rank, a poker hand name or searches the board goes in
  `LETTER_BANNED`.**
- **Wording**: `LETTER_PHRASES` rewrites entity sentences ("Face cards (J/Q/K)" reads "Vowels",
  "Odd-ranked cards" reads "Letters A to M"), applied by `lettersPhrase` INSIDE `flowWordApply` so the
  two share one base and one undo. A keyword row's `lt` is its meaning in a Letters run (run, set,
  flush, straight, wild; `kwDefBase`); a tip's `lt` / `ltTitle` likewise. Records' Hands tab shows
  word examples (`REC_FAMILIES_LT`, `REC_HAND_EX_LT`). `achievableHandTypes` lists only word hands.
- **Free Association** (rare Knack `free_assoc`, working name, offered in every mode): tap cards in
  any order. `getReachable()` returns null (every card reachable), `deselect` no longer prunes, and a
  selection that is not connected is no hand (`freeAssocLoose`: findBestHand returns null, the label
  reads NOT JOINED, DISCARD refuses). Tap order is still scoring order. In a Letters run it also lets
  a word be spelled in any order (`lettersAnyOrder`: the first arrangement in alphabet order names
  it). Its icon is the emoji (no sheet cell yet, TBD).
- **Known gaps (TBD)**: hand names printed raw outside the label (a challenge card or Metronome can
  say "Three of a Kind" or "Straight" for a word); the wild's own tooltip text; unlock counters count
  Letters hands under the poker names; tools/sim's bot cannot find words, so nothing here is
  balance-tested. Average tile pips are 4.0 against a card's 7.3. Of the dictionary's words 11% of 3-letter,
  22% of 4-letter, 36% of 5-letter and 67% of 7-letter ones have a repeated letter, so early on nearly
  every hand is a Run and Run Tricks fire on most hands.
Measured in headless Chromium at 1440x820 (click) and 420x900 (tap), Flow and the Schedule: 77 tiles,
25 a colour, a 5 x 5 with 10 or 11 vowels; TRY in hearts read "TRY · RUN OF 3 + FLUSH OF 3" and scored
288; EEL a Set; TAC refused, and ACT with Free Association; C blank T scored as CAT with the blank
paying nothing; three levels played through their reward chains (goals 1,000 / 1,750 / 2,850), deck
audit matched; a Schedule run saved, reloaded and resumed with the tables and word list back. Base
game with Free Association: K, K apart read NOT JOINED, joined they played as a Set of 3, a loose
discard was refused. Golden: 846 match. No page errors.

## r905 - lit-square displays: the quota's glow, and every canvas on whole device pixels (owner's bug)
Owner's phone screenshot: the QUOTA number was fat white shapes with a grid over them, digits joined.
- **The quota:** console mode's crisp-text filter (`#mc-crisp`) is on `#score-to-go`, which is the
  PARENT of the quota's LED canvas, so the canvas's soft glow was thresholded into a hard white block.
  `#score-to-go:has(> .led-c) { filter: none }` in css/skin-machine.css (and css/pixel-art.css for
  `#pxa-crisp`). Phone with the LED matrix on, and every desktop (r834). **A filter that hardens edges
  never goes on a box that holds a canvas of lit squares.**
- **Key words** (js/key-dots.js): the dot grid's origin in the glass was half the spare room, x.5
  when the spare was odd, so every dot straddled two pixels (`kdOrg`, whole px). The canvas was sized
  in design px from the key's rect over its offsetWidth (a whole number: up to 0.6% off on a desktop
  key, `kdZoom` now) and sat wherever the key sat; `kdSnap` nudges it under a pixel, from its own
  inset each time, onto a whole device px (not while the key is pressed or springing).
- **LED readouts** (js/led-matrix.js `ledDraw`): the padding box's origin was the parent's edge plus
  its border width, but a border is drawn in whole device px, so the canvas sat up to 0.17 px off.
  The origin's error is now measured off the canvas once per place the parent sits (`st.org`). A
  readout that is not on show empties its canvas (the hidden `.rp-lv` left a 300 x 150 blank one).
  The draw signature carries where the parent sits between device px, so a screen that shifts a
  fraction after load re-places its canvas at the next 700ms check (the level and quarter stayed off).
- **Score merge squares** (`_pmfDotLayer`, js/pmf-merge.js) and the flow layer (js/pixel-flow.js) are
  sized in their own device px and start on a whole one; the merge's squares are placed from where
  the canvas really is, so they stand exactly on the readouts' squares.
- **A new dot canvas:** backing size W x H device px, CSS size W / dpr / zoom (zoom from
  `currentCSSZoom`, never rect over offsetWidth), corner on a whole device px, measured on the canvas.
Measured in a served headless Chromium at 411x891 (DPR 2.625, the owner's phone), 420x900 (3),
393x851 (2.75), 1440x820 (1 and 2) and 1536x730 (1.25), LED matrix on: every dot canvas (readouts, keys,
merge, flow) polled every 110ms through a hand, its tally and the payout: backing size equals drawn
size and every corner within 0.1 device px of a whole one (before: quota filtered, keys up to 0.63 px
off and 0.6% stretched, readouts up to 0.17 px off); the only canvases still flagged are score chips in
flight (scaled and turned on purpose). Score landed on the banked total, no page errors.

## r906 - the home menu's title and tagline (owner)
Owner: the Obliviscore terminal makes work seem like a game, so it does not call itself one. The
"THE GAME" line (`#menu-title`, its rule in css/style.css and its two entries in css/type.css) is
gone, and the tagline under the rule reads "Please continue playing until further notice." alone
("A LETHE amusement product." removed). "brought to you by Lethe Corp" stays.

## r907 - keys: the arrow or the count sits beside the word; card ranks in Righteous; score letters from a million (owner)
- **A key's parts sit side by side** (`kdStand`, js/key-dots.js). A lone mark (the reroll arrow) or a stock
  count is a SIDE column left of the word, the gap between them on the key's middle (clamped to the
  glass); words stand in as few columns as the height allows (`kdSplitCols`: one column if it fits, else
  two or three, level at the top); small print (a cost) lies flat under the lot. `kdItems` marks a line
  `box` (`KD_COUNT`: `#swap-count`, `#disc-count`, `#play-count`, the shop's `.srr-left`), `mark` (one
  non-letter glyph) or `small`. **A count is drawn in a box** (a `frame` row: a one-dot frame, the 7-row
  number inside; "2/3" is 2 over a bar over 3), so Stock display on Numbers reads [4] SWAP, [4] DEFER,
  [2/3] PLAY. With the dot words on, the count's own text is `position: absolute` (css/stock-bulbs.css)
  so it no longer changes a key's height. `kdMeasure`'s skip test now includes `<html>`'s classes (the
  Stock display switch shows or hides the counts without touching the key).
- **Reroll keys** read ↻ TYPE (SWAP) and ↻ PICKS (DISCARD; was OPTIONS), arrow left of the word. The
  arrow glyph is redrawn in the 7- and 5-row faces. Handbook line follows.
- **The keys' cost lines are real** (`interactCostsNow()`, js/game-control.js, also what the Time pop-up
  reads; written by `render()`): they had printed a fixed "4s" / "3s" since r113. Empty at 0s, so the
  board's keys are at the big dot size again outside Flow.
- **No stock squares on a key an event, a briefing or the end screen has borrowed** (`body.kb-keys`,
  js/stock-bulbs.js): they sat on the words.
- **Card ranks are Righteous** (css/card-face.css: print and phosphor faces, the mini cards), sized so the
  capitals stand as tall as VT323's did (0.285 x the card's height).
- **SCORE and QUOTA read letters from a million**, to three figures (`SCORE_SHORT_FROM` 1e6,
  `fmtBig(n, null, 3)`: 1.25m, 12.5m, 125m, 1.25b); under a million every digit. PIPS / MULT / FOCUS keep
  letters from 100k (r806); past decillion, powers of ten (r842). The odometer writes plain text from a million.
- TODO.md 0g: the owner's reminder to shorten the multi-word event key labels.
Measured in headless Chromium at 1440x820 and 420x900 (dpr 2): board 4 / 4 / 4 dot pitch with squares and
with numbers; reward pick, shop and Balance Sheet 3 / 3 / 3, every key standing on both sizes (the
phone's SWAP key lay flat before); two- and three-word labels (TAKE NOTHING, OPEN THE GRID, LEAVE AS IT
IS) stood in columns; a real hand with numbers on read 3/3 in the box and scored; 999,999 / 1m, 1.25m /
2.5m, 18.2m / 25m, 346m / 1.25b on the display. Golden: 846 match. No page errors.

## r908 - Tricks stop at v5; the upgrade triage page (`tools/upgrade-triage/`, owner)
Owner's plan: Tricks v1 to v5 (4 upgrades), Sleights v1 to v4 (3 upgrades, charges up about 25% an
upgrade), each Knack a count of its own (0 to 5). **Only the Trick cap is in the game so far.**
- **`UPGRADE_MAX_TIER`** (js/improve.js) `{ trick: 4, sleight: 5, knack: 5 }` is the top tier per type
  (`improveTypeOf(id)`: an id that is a Knack or Sleight now and a retired Trick row is the Knack / Sleight).
  **`improveMaxTier(id)`** is the one cap read (canImprove, improvePreview, the ↑ ladder, Builds' ladder,
  Deluxe Subscription, Trophy Case, Temp, the role-change Knacks); `IMPROVE_MAX_TIER` (5) is only the
  number of ladder ROWS now. Ladders are still written as six rows. **`improvePlanTier(id, tier)`** is
  the row a tier reads: at its top tier a type reads the LAST row and skips the ones between, so a
  Trick's v5 is what its v6 was (rows are cumulative, so the skipped v5's gain is in it). Hooks
  (`IMPROVE_HOOKS`) are given the ROW and a jump they return is a row (`improveRowTier`); a hook that
  needs the entity's own tier reads `entityTierOf` (Temp, the Floater). `entityTierOf` clamps, so a
  saved Trick at the old v6 reads v5. The art class follows the row (`entityTierClass`), so a Trick's
  v5 wears the top art; the top-version name (`V6_NAMES`) applies at the type's top tier.
- **A new ladder for a Trick writes its top version in row 5** (row 4 is never read for a Trick).
- **The triage page** (artifact "Upgrade triage", slug `66c45ba8-07bb-4236-a135-902b41c39209`): one
  page, Tricks / Sleights / Knacks. Top: name, rarity, the v1 sentence, every BAL number, a notes line.
  Below: one row per upgrade (numbers only for a number step, the whole sentence for a rule change).
  Everything is editable; edits save to the page's own store, one document per entity at
  `ents/<type>_<id>` (`{ done, note, name, rar, desc, nums, up: [{ n, x, k, row, s }], basis }`; read
  them with `db_list` on the slug). Tricks open on the game's ladder; **Sleights open on a PROPOSAL**
  (3 upgrades, charges compounding +25%, the old ladder's distinct changes laid over them); Knacks on
  today's ladder with do-nothing rows dropped. REVIEW flags: 5 Tricks whose old v5 AND v6 were both rule
  changes (Perfect Timing, To the Clouds, Small Change, Cloud Nine, Employee of the Month), and the
  Sleights whose changes were folded.
- `node tools/upgrade-triage/dump.js` rewrites `tools/upgrade-triage/page/data.json` from the game
  (rerun and republish both files after applying a batch of the owner's edits; stored edits carry the
  build they were made against in `basis`). The page source is `tools/upgrade-triage/page/index.html`.
- Not built: the first-upgrade explainer (TODO.md 0h), the Sleight and Knack caps.
Measured in headless Chromium at 1440x820 and 420x900 through `?lab`: Perk Package, High Voltage, Cloud
Nine upgraded 4 times and refused a 5th (v5.0, top art, +96 mult, the second line marked, 24 cards
added), Straight Shot once to v5, a Sleight and a Knack still 5 times; a Trick saved at tier 5 read v5
with its top name; the ↑ ladder printed 5 rows for a Trick and 6 for a Sleight. Golden: 846 match.


## r909 - Letters: red, yellow, blue tiles with no suit mark; the letter twice the size (owner)
Built as r905 while main shipped its own r905 to r908.
- **Colours:** `LETTER_SUITS` is ♥ ♦ ♣ (hearts red, diamonds yellow, clubs blue; was ♠ ♥ ♣).
  `html.lt-run` (toggled in `lettersSyncTables`) re-declares `--suit-hearts` / `--suit-diamonds` /
  `--suit-clubs` as #d1202a / #ebb400 / #1f5be0 (css/letters.css), so every place that draws a suit
  colour follows; the yellow letter takes a thin dark edge. `LETTER_COLOR_WORDS` is what a sentence
  calls each. A Letters run saved before this keeps its ♠ tiles (black letters) until it ends.
- **No suit mark:** a tile's face is `lettersFaceHTML(card)` (from `renderCardAppearance`): the letter
  alone. A second colour (the Second Suit buff) is a bar under the letter (`.lt-c2`); a second letter
  splits the tile like any dual-rank card. The LED matrix face draws no suit grid for a tile
  (`pxArtFaceHTML`). Suit row labels in Records, the deck picker and the deck view are colour squares
  (`lettersSuitMark`, `.lt-dot`). Records lists letters A to Z (`recRanksShown`).
- **Letter size:** 0.46 of the card's height in Righteous (r907's card face), which stands as tall as
  2x the r904 letter (0.29 in VT323). On a phone Records tucks 25 tiles a row, so there the letter is
  small, in the narrow face, at the tile's left edge.
- **Ban list:** spade Tricks are out (In the Black, Relentless); diamond Tricks are back (Gold
  Standard, Buried Treasure, Red Water Diamonds). 54 ids.
- **Wording** (`LETTER_PHRASES`): "Each heart" reads "Each red tile", "Each club" "Each blue tile",
  "Diamonds score" "Yellow tiles score", "hearts AND diamonds" "red AND yellow tiles", suit / suits
  read colour / colours. Identity Crisis's v4 reads the colour words (`identitySuit`).
- **Still a small suit mark (TBD):** text that names a card as rank + suit: card tooltips' titles,
  notices, card pack labels ("A-E ♥"), the deck editor's Suit Spread / Second Suit names.
Measured in headless Chromium at 1440x820 and 420x900 (Flow and the Schedule): 25 tiles a colour, no
`.suit` element on any tile, no letter past its tile, a word played by real taps with the preview
copies at the same size and no suit, audit 77 / 77; a Classic run after it had its suits, colours and
marks back. Golden: 846 match. No page errors.

## r910 - challenge cards can name a rank; a Letters run asks for no hand types (owner)
js/challenge-round.js. New ask kind **`rank`**: score a hand that holds a named rank (a word with a
named letter, in Letters). Never a touching tier (it is pushed plain, not through `both`). The rank is
one the board holds when the card is rolled (`_crRankPick(n)`: a random ordinary board card's, so
common ranks come up more; two or more copies in the deck; never a wild or a temp card). A dual card's
second rank counts; a wild does not. Ladders: one rank, 1 hand then 2 (difficulty 1 / 2); **at Hand
Limit 5+ a second def names TWO different ranks in one hand**, 1 hand then 2 (difficulty 2 / 3).
Weight `CR_RANK_W` (5 in Letters, 1 elsewhere). Face: `PLAY K`, `PLAY K+7`, `PLAY K ×2`.
- **Letters:** no `hand` and no `types` asks (`crTypeDefs` skips them), and two more letter defs so
  harder cards are letter cards too: 2 words with a letter (d2), 3 with another (d3). Measured over
  1,000 rolls a difficulty at Hand Limit 3: a letter ask is 62% of d1 cards, 88% of d2 and d3; the rest
  are touching, fall cards and "N in one word". The other asks read word / letter / the colour's
  name (`_crNoun`, `_crSuit`). The Schedule's priority accounts drop `types`, `specialist` and `widenet`
  there (`avail`, js/guided-mode.js).
- **Other modes** (Classic at Hand Limit 3, 1,000 rolls a difficulty): the rank ask is 19% of d1 cards;
  at 5, one rank 13% of d1 and two ranks 15% of d2.
- The stage line and the ask scale with the card's width (css/challenge-round.css: they were fixed 10
  and 11px, so ONE STAGE ran past a 5 x 5 board's 49px card).
Measured in headless Chromium at 1440x820 and 420x900, Flow Letters and Classic: a rank card landed,
a hand holding the rank and not touching the card, played by real taps, cleared its stage; faces for
one letter, two letters and x3 inside the card; no page errors. Golden: 846 match.

## r911 - a tap on a challenge card pauses the game and opens its details (owner)
js/challenge-round.js `crInfoOpen(r, c)` (from `crTap`, for a card that is not cleared and not done):
a board screen (`cri-screen`, css/challenge-round.css) with four wireframe boxes: REQUIREMENT
(`crReqText`, and the stage of a two-stage card), TIME LEFT (the card's own clock and what running out
costs; a challenge round's card shows the level clock), PROGRESS (n of N with boxes) and REWARD (this
stage's, and the raised one). The header reads "> CHALLENGE · GAME PAUSED". **The pause is a claim on
`gameTimerPaused`** (the round tick, so the card's clock holds too), given back in `crInfoClose` unless
the level ended or a between-rounds screen has the board; a 250ms check re-takes the clock if something
else let it go, repaints the boxes when they change, and closes when the card or the level is gone.
PLAY is borrowed as RESUME (`keysTake`), so no hand can be played under it. Closed by RESUME (the
screen's key or PLAY), a tap on the glass once the header is typed, or Escape. `crInfoOpenNow()`.
r453's printed "what the card asks" notice (`crShowInfo`) is only the fallback (no stage, the level
over, the keys already borrowed). **A cleared card waiting for take-or-raise keeps tap = take,
double-tap = raise** (r465): it does not open the screen.
Measured in headless Chromium at 1440x820 (click) and 420x900 (tap), Flow Letters and Classic: the tap
opened the screen, the level clock and the card's clock held for 3s, PLAY read RESUME and played no
hand, RESUME / a tap on the glass / Escape each closed it and both clocks ran again; nothing past the
glass, no scroll, no page errors. Golden: 846 match.

## r912 - a hand resolving fast fuses PIPS, MULT and FOCUS in one step (owner)
`pmfMergeIn(score, { ..., one })` (js/pmf-merge.js). The dance passes `one` (`_mone`, js/score-dance.js)
when the hand is resolving fast: SPEED UP or SKIP pressed (`dncUserPace > 1`, held for the burst by
`dncCarry`), a fast forward (`dncFF`), its beats cut (the blast), Overdrive's `skipBeats`, or another hand
waiting in the scoring queue. Then `_pmfCarry` runs ONE carry: PIPS, Focus and every Focus copy leave at
once and the tray (MULT, or FOCUS when the carry ends there) reads the hand's score; the pips and Focus
sounds play together on the landing. LEDs sends every number's squares in one flight (`_pmfLedCarry`
takes a list of sources); the other carry looks rise together; Hold and Melt use the r157 one-step look.
A lone hand at the ordinary pace keeps the two steps (Focus lifting the pace or the per-payout wind-up
does not count, nor does the Scoring speed setting). `pmfPreview(look, { one: true })` plays it.
Measured at 1440x820 (click) and 420x900 (tap), real hands: plain two steps; SPEED UP, SKIP and the first
two hands of a 3-hand burst one step, the burst's last hand two; totals as banked, nothing left on the
row, no timeline drift, no page errors.

## r913 - Giving 110% (Trick) and THE MICROMANAGER (boss) (owner; both working names)
- **Giving 110%** (epic Trick `full_effort`, `BAL.full_effort` { mult_mult 3, drop 0.25, floor 1 }): hands score
  x3 mult; every hand played with fewer cards than the Hand Limit costs it x0.25 for good, never under x1.
  `fullEffortShort` (SAVE_VARS, reset in startGame and on pickup) counts those hands; `fullEffortX()`
  (js/trick-fx/hand-x.js, a `handX` row, xOrder 135) is the one value read (scoring, the tray's "now" line).
  The count moves in `scalingCount`, comparing `_playedCardN` (set in playHand: every card of the hand,
  kickers and pulled cards included) with `limits.selection.current`. Upgrades raise the start only
  (`IMPROVE_STEP` +0.5: x3 3.5 4 4.5, top x6.5); what it has lost stays lost. Out of Temp's forms and Old
  Tricks' second copies (one shared counter). Unlock: 40 hands of 5 cards. Rarity, name, ladder and
  unlock are mine: the owner gave the x3 and the 0.25.
- **THE MICROMANAGER** (boss `the_micromanager`, modifier `mult_drag`, rate 0.15): every swap and every
  discard this level multiplies the mult of every LATER hand by 0.85, compounding (so never 0):
  `bossMultDragN` counted in `bossOnInteract`, `bossDragMult()` read in calcScore beside The Grind
  (timeline id `_drag`, source boss, unrounded). A red notice prints the new figure on each use.
  Contingency Plan shrinks the rate (`bossMagScale`). Score already banked is not touched, which is
  the difference from THE RATCHET (+5% quota per use). The owner means to drop one of the two;
  both are live until the owner says which.
Measured in a served headless Chromium at 1440x820 (click) and 420x900 (tap) through `?lab`, dev mode on:
K K K at Hand Limit 3 scored 540 (mult 6 x3) and kept x3; two 3-card hands at Hand Limit 5 took it to x2.75
then x2.50, the tray line following; four upgrades read x3.5 / 4 / 4.5 / 6.5 and a fifth was refused. The
boss: a hand scored 180, then a real swap and a real discard read x0.85 and x0.72 and the same hand scored
130. No timeline drift, no page errors. Golden: the 846 old cases match with the Trick held out; baseline
rewritten (850).

## r914 - Stretch Goal: the Focus Limit drops 3, 6, 9...; all Focus lost; a Limit Break pick of three (owner)
Knack `growth_spurt`. Each time Focus reaches its limit (`onFocusMaxed`, js/focus.js): the Focus Limit drops
by `stretchGoalCost()` = `BAL.growth_spurt.cap_reduction` (3) x the time it is this run (`stretchGoalHits`:
3, 6, 9...), all Focus is lost, and one Limit Break pick of three is queued through `crrScreen('limits')`:
after the level's payout in Classic and the Schedule, a LIMIT BREAK step of Flow's next reward chain. One
pick each time it goes off (was one random limit a level, -5 a time). **It does nothing when the limit
cannot drop that far** (`stretchGoalCanPay()`: `focusCapRaw()` less the cost must stay at 10 or more;
mine, so a floored limit cannot farm picks). `focusCapRaw()` (js/focus-config.js) is the limit before a
boss's squeeze, the floor and the hard cap. The tooltip's NEXT line prints the next cost
(`knackLiveDesc`). `growthSpurtCapPenalty` and `stretchGoalHits` are in SAVE_VARS (the penalty was never
saved before, so a resumed run got its Focus Limit back). `grantRandomLimit` has no caller left.
Measured in a served headless Chromium at 1440x820 and 420x900: Classic limit 30 went 27, 21, 12 with
Focus at 0 each time, a fourth max did nothing (cost 12), and after the payout three LIMIT BREAK picks
opened and each raised the limit chosen; Flow (limit 20) went 17, 11, then nothing, and the level-up
chain read tricks, limits, limits. No page errors.

## r915 - Stretch Goal is once per level; the owner's sentence
Supersedes r914's "one pick each time". Stretch Goal goes off once per level (`stretchGoalUsed()`:
`stretchGoalLevel`, SAVE_VARS, against `stretchGoalLevelKey()` = `level`, a boss window its own level).
A second time at the Focus Limit in that level does nothing: no drop, no Focus lost, no pick. The cost
still scales for the run (3, 6, 9...). The sentence is the owner's: "Once per level when you hit your
Focus Limit: earn a Limit Break reward at the end of the level. Lose all Focus and decrease your Focus
Limit by a scaling -3. A reward is not earned if the Focus Limit cannot decrease sufficiently." The
tooltip's NEXT line adds "Used this level." Measured at 1440x820 (Classic) and 420x900 (Flow): the
first max dropped the limit 3 and zeroed Focus, a second in the same level left Focus at the limit,
one LIMIT BREAK pick was paid; in Flow's level 2 it went off again for 6. No page errors.

## r917 - a Trick you own is offered again only with Old Tricks (owner)
Built as r914 while main shipped its own r914 to r916 (above); code comments say r914.
Five Tricks were still on a pre-r277 "stackable" list (`SURVIVAL_STACKABLE_TRICKS` in js/survival.js and
a copy in `pickTrickOptions`, js/tricks-ui.js): Perk Package, Right Place, Power Line, Second Opinion and
Matrix Management could be offered while owned in Flow's Tricks step, the pick of three and Classic's
pick. Taking one put the SAME pool row in the tray a second time: a slot spent, and for the four line
Tricks nothing gained (the row already had its line, so no second line was marked; measured: same line,
same score). Only Perk Package's second copy paid. The r805 fly-in made it look deliberate (the tile
flew out of the tray and left the dotted outline). Both lists are gone: `survivalBuildPools` and
`pickTrickOptions` never offer an owned Trick, and the Old Tricks Knack (`ownedAllowIds`) is the one
way one comes back, as a copy-or-upgrade choice. `ownedShelfPool` no longer leaves the five out, so with
Old Tricks they are offered like any other (Perk Package can be copied; the four others upgrade only).
A saved run that already holds two copies keeps them.
Measured in headless Chromium at 1440x820 and 420x900 with all five owned: 0 of 1,500 Flow Tricks
screens and 0 of 1,500 Classic picks offered one (before: all five were in the pool); with Old Tricks
all five are in the pool again. Golden: 850 match. No page errors.

## r918 - a card's tooltip needs 2 seconds of hover on a desktop (owner)
`attachLongPress` (js/sleights-runtime.js) showed an ordinary card's tooltip the moment the mouse
entered it. It now arms one board-wide timer (`cardHoverTipArm`, `CARD_HOVER_TIP_MS` 2000): the
tooltip shows only if the pointer is still on that card when it fires (`el.matches(':hover')`, and the
element still in the page, since `render()` rebuilds cards). Entering another card, leaving, or pressing
a mouse button drops the timer (`cardHoverTipCancel`); a click re-renders the card, so the 2 seconds
start again from the click. **A Sleight's tooltip still shows at once** (it is how its effect is read).
Touch is unchanged: a 500ms press and hold. Measured with a real mouse at 1440x820: no tooltip at 1.0s
or 1.8s, shown at 2.3s; moving to another card hid it and that card's showed 2.3s later; a 0.8s pass
showed nothing; a Sleight's showed within 0.25s. Touch at 420x900: a 0.8s hold showed it. No page errors.

## r919 - score chips fit and read short; less LED glow; Compound common +0.4; Metronome asks the whole Hand Limit (owner)
- **Chip numbers** (`chipNum(n, mul)` / `chipText(label)`, js/labels.js; applied in the ONE chip builder,
  `ptPlateEl`, so the dance, the blast, the payout plates and every `efxFly` caller follow): no decimal
  places, and letters from 1,000 up with no decimals either (+1k, +12k, +346k, +2m; 1,510 reads +2k).
  Two cases keep a decimal because the whole number would be false: a multiplier under x10 that is not
  whole (x1.25 would read x1) and an amount under 1 (+0.3 would read +0). **A new chip never formats its
  own number.**
- **The number always sits inside the chip** (`ptFitDots(label, shape, side, maxP, ico)`,
  js/score-dance.js): the biggest dot pitch at which the label's ink is inside the plate's border (a
  diamond holds a box whose width + height is under its diagonal, a circle one whose diagonal is under
  its diameter), never bigger than before; a long label takes the 5-row small face when that is over 30%
  taller than the 7-row face would be; a rewind / pause mark scales with its number; a label too long
  for one device px a dot is scaled as a picture. Before, every label spilled (measured at 1440x820: "+7"
  5.6px past the diamond, "+25" 17.6, "x1.25" 29.6; phone 2.1 / 10.1 / 18.1). After: every test label
  2 to 8px inside. Desktop sizes: two glyphs 21px tall (was 28), three 14, five ("+125k", "x1.25") 10.
- **LED glow** (css/led-matrix.css `.led-c`): 1px at 50% plus 2.5px at 18% (was 1.5px at full ink plus
  4px at 45%); the flying squares (js/pmf-merge.js, js/pixel-flow.js) `shadowBlur` P x 0.6 (was 1.3).
- **Compound** (`compound_mult`): common (was epic), +0.4 mult a hand (was 0.3).
- **Metronome** (`metronomeHands()`, js/combos-aim.js): the hand it names always takes the whole Hand
  Limit: of the hands you can make and have unlocked, only those with the most cards (Hand Limit 2 Pair;
  3 Three of a Kind / Run of 3; 4 Two Pair / Four of a Kind / Run of 4; 5 and up Straight / Flush / Full
  House). Its sentence says so (my wording; the owner may reword).
Measured in headless Chromium at 1440x820 and 420x900 (dpr 3) through `?lab`: twelve built chips all
inside their plates; a real hand's chips read +2K, +12, +10, +3, +1 with nothing left on screen and the
score as banked; Compound read 0.4 after one hand; Metronome's list per Hand Limit as above. Golden:
850 match. No page errors.

## r920 - the owner's curse card sheet verdicts (CURSE_CARDS.md, no code)
The first section of CURSE_CARDS.md. Direction: a CURSE CARD is its own card (locked, works against the
cards round it), a STATUS is a mark on one of your cards, and nothing lifts by being scored any more.
Curse cards sit 90s, then go to the played pile. Kept or new: Leech, Smog at x0.5 (name open), Junk, Toll,
Cramp, Stagnant, NDA, Drain, Techbane, Rot, Breeder. Statuses: Deadweight (was Leaden, number open),
Taxing. Five open calls are listed there (the horsemen against the 90s rule is the big one). Nothing built.

## r921 - a cleared challenge card is answered on its details screen: TAKE and RAISE (owner)
Supersedes r465's tap = take, double-tap = raise (and r681's 0.5s wait). A tap on a cleared card with a
stage left opens r911's details screen like any other tap (`crTap` -> `crInfoOpen`, which now returns
whether the screen opened), headed "> STAGE n CLEARED · GAME PAUSED", with keys TAKE, RAISE and RESUME;
the borrowed keys read PLAY = TAKE, DISCARD = RAISE, SWAP = RESUME. `crInfoAct('take' | 'raise')` closes
the screen and runs `crCollect` / `crRaise`. The REWARD box spells the choice out ("Take: ...", "Raise:
<the stage 2 ask> Pays ... instead. Miss it: ...") and TIME LEFT adds "Takes the reward itself in Ns"
(the 6s `CR_CLEAR_HOLD` auto-take is unchanged, and held while the screen is up). TAKE and RAISE show
only on a card that can be raised; any other card's screen has RESUME alone. The card's face reads
TAKE / RAISE (was TAP / 2-TAP) and the cleared notice says "tap the card to take X or raise". The old
tap / double-tap is kept only as the fallback where the screen cannot open (no stage, keys already
borrowed). The `?crfx` demos tap the card and then call `crInfoAct`. The wording on the screen is mine.
Measured in a served headless Chromium at 1440x820 (click) and 420x900 (tap), Classic spot card: the
screen opened with three keys, both clocks and the 6s hold stood still for 3s; TAKE paid +8; RAISE (the
DISCARD key) went to stage 2 with the count carried and stage 2 paid +20; RESUME (the SWAP key) took
nothing and the card took +8 by itself 6s later; no hand, swap or discard spent; no page errors.

## r922 - the fused line Tricks climb their parts' ladders and mark a second line (owner)
Short Circuit, Advanced Interrogation, Right Place & Time and Lidar had generic or no ladders and never
marked a second line (their parts do at the top). `IMPROVE_PLAN` rows (js/improve.js) now follow the
parts row for row, and the top version (v5, row 5) marks a second line at the parts' base values
(`IMPROVE_HOOKS` -> `markExtraLine`; a pair fused at its top version marks it at once, js/inseparable.js).
- **Short Circuit**: Power Line's +15 a step (60 at v4, 120 at v5) and Live Wire's x1.5 to x2.5; the
  second line +15 mult (`mult2`, read in calcScore's Power Line block) and x1.5 pips.
- **Advanced Interrogation**: High Voltage's x1.5 to x2.5 and Obligatory's 25% to 65%; second line
  x1.5 and 25%. (r901's `IMPROVE_STEP` rows for these two are gone.)
- **Right Place & Time**: base +20 pips like Right Place (the fused row had kept r817's old 25), +20 a
  step to 160; the pause `RIGHT_TIME_PAUSE` 2 / 3 / 3.5 / 4 / 5s a card (the generic step reached 16s);
  the second line +20 pips (`flat_pips2`) and 2s (`pause2`). **Right Time** alone takes the same pause ladder.
- **Lidar** could not be upgraded at all (none of its numbers was on the step lists). Now: one sure
  replay and a 67 / 78 / 89% second, two sure at v4, and at v5 two sure plus two 50% rolls for one more,
  with a second line whose cards replay once. Echo Location's roll now reads the MAIN line only
  (`markedLineKind(...) === 'main'`), as Perfect Timing's second chance already did.
- **Fix:** `lineHeld` kept a part's own second line under a FUSED Trick (r892's Temp exception), so
  fusing a top-version Live Wire left three lines. The exception is Temp's alone now (`!t.fused`).
Measured in headless Chromium at 1440x820 and 420x900 through `?lab`: every version's sentence, both
lines marked at the top and no further upgrade offered; a Pair of Kings on each second line: Short
Circuit pips 30 / mult 33 (plain 20 / 3), Right Place & Time pips 60, Lidar one replay each; a played
Pair of Queens paused 10s on the main line and 4s on the second; a top Live Wire fused with Power Line
left two lines. Golden: only the four fused Tricks moved; baseline rewritten (850 cases).

## r923 - Live Wire and Short Circuit start at x1.25 pips a card, top x2.5 (owner)
`LINE_XPIPS_LADDER` (js/improve.js) `[1.25, 1.5, 1.75, 2, 2.25, 2.5]` is the one ladder for Live Wire
(`line_xpips`) and Short Circuit's pips half: x1.25 / 1.5 / 1.75 / 2, top (v5) x2.5, never more; the
second line pays the base x1.25. Both were x1.5 to start (r817, r901). High Voltage and Advanced
Interrogation (x mult a card) are unchanged at x1.5: the owner has not said. Golden: only Live Wire,
Short Circuit and the trays holding them moved; baseline rewritten.
## r924 (built as r893) - the review is the BOSS MEETING (owner)
- **Boss names are the owner's to pick**: `BOSS_NAMES.md` lists every boss with what it does, overly wordy
  job titles and name ideas (very common 1970s names, slightly changed famous people of the decade, the
  Personal Development authors). Nothing is renamed yet. The Hollow's notice reads the preset's name.
- **Wording:** the quarter ends in a **boss meeting** (was manager review / review): the handbook, tips,
  walkthrough, the Schedule (gutter and legend read BOSS, the tile's title Boss Meeting, BOSS NEXT, the
  hidden one "YOUR BOSS"), the timesheet (PROCEED TO BOSS MEETING), Flow's banner (MEETING PASSED! in the
  corporate lexicon), protocols, penalties. "A random manager" is "a random boss". A one-on-one is "a
  boss's modifier at half strength". Code names (`MAP_REVIEW_LEVEL`, `.mtm-review`, `mt-review`, the
  `review` side-project penalty id) and the Review card state are unchanged. **A new line says "boss
  meeting".**
- Not built: the owner's agenda idea (a finished Schedule slot turns into timesheet lines, 09:00 / 10:00,
  with % over quota, outcome and clean). Previewed by screenshot only; TODO.md section 1.

## r925 - the owner's answers on the curse card calls (CURSE_CARDS.md, no code)
Smog keeps its name at x0.5. The 90s rule covers the horsemen and the draws rule ends (three difficulty
clauses to replace). Penalties hand out the small curse cards; horsemen come from bosses and the tier's
starting card. Breeder rolls as it leaves. Deadweight is reopened as a forced-play status (recommended:
Mandatory, every hand must include it, that hand x0.5 mult). Nothing built.

## r926 (built as r897) - Trade In is a Sleight; leaving the end screen; the dark veil; departments; the phone challenge bubble (owner)
Built as r897 while main shipped r897 to r925; its code comments say r897. Where the two met, main's later work stands: the score chips' lit squares are main's (r897 / r919 `ptFitDots`; this pass's `ptLedHTML` is gone), and a tap on a challenge card opens its details (r911), so on a phone a tap on the bubble hides it and the card's tap no longer brings it back.
- **Trade In is a Sleight** (`trade_in_s`, rare, passive, 5 charges; js/money.js; the Trick `trade_in` is retired).
  While it is ON THE GRID (`tradeInOnGrid`), selling a Trick puts a random one a rarity higher in its slot; an
  epic gives another epic; a legendary sells as usual. The sale pays nothing. `tradeInTake(kind, ent)` is asked
  first by the three sell doors (`sellTrick`, `sellKnack`, `doShopSell`). Each trade spends a charge; after
  `per_landing` (2) trades in one landing it leaves the grid (`_tiUsed` / `_tiOut`, `tradeInTick` from the round
  tick, once the board is still). Ladder (`IMPROVE_PLAN`): v2 Sleights too, v3 Knacks too, v4 the new entity
  arrives upgraded once, v5 twice, v6 out of charges it gives +10 Luck and upgrades 5 random entities.
  **Never printed (owner):** selling Trade In itself upgrades one random entity (`tradeInSold`, from
  `sellOwnedSleight`). Mine, to confirm: "the sale pays nothing" (the Trick cost 10 credits a trade).
- **Leaving the end screen** (`finaleLeave`, js/finale.js). The board under the glass is blanked
  (`#grid.fn-blank`) and the end screen falls out of the bottom of its box (`finaleFallOut`), so the old board
  is never shown. **AGAIN** (the key's word; was PLAY AGAIN, nine stacked letters the dots could only draw
  faint): `startGame()` sets every area back to base, then 3-2-1 and the deal (`show321Countdown`); a mode
  that opens on its own screen (the Schedule, Poker Squares, a walkthrough) deals itself. **HOME**: the
  channel change glitch, the stage blanked at its collapse (`body.fn-home`), then the reload to the menu.
  **`keysHold(on)`** (js/key-fit.js): the end screen holds the keys; `keysTake` / `keysReturn` from anything
  else do nothing until it lets go. Before, a screen closing late under the finale (an event, a briefing)
  gave the keys back, the key read PLAY and pressing it did nothing: the "sometimes doesn't work".
- **Borrowed key labels** (every `keysTake` screen): the icon (`.kb-ico`) was transparent under the key look
  and still took its room, so every word sat low; it is drawn now. A single word is 20px, the PLAY key's own
  size (was 14, which drew hollow dots); two or more words stack at 14 (`.kb-multi`). No stock squares on a
  borrowed key (`keysTaken()` in `sbLive`).
- **The dark screen round reward picks:** `closeRewardGrid` in the interlude puts the between-levels veil
  (`#next-goal-bg.show`, 90% black, full screen) up for the deal it expects. When a pick, an event or a board
  screen came next instead (the Schedule's pick after a priority account, the bonus picks and the quarter
  card after a review), the veil stayed over it. `openGridPick`, `evShow` and `boardScreenOpen` drop it.
  **A new between-levels screen drops the veil when it opens.**
- **Departments have colours** (`color` on `DEPARTMENTS`, `deptColor()`): the Schedule's glass is tinted with
  it (`.map-term.mtm-dept`, `--dept`) and the quarter block names the department in it during play
  (`.rp-dept`, written by `updateRunProgressUI`; the Schedule only). Sales green, Marketing rose, Accounting
  gold, HR sky, Legal violet, Operations orange, R&D teal, IT lime.
- **The phone challenge bubble** (`crCompact`, `crBubbleSync`, js/challenge-round.js): in portrait, a drawn
  card under 60 x 78 design px shows the stage number and the progress boxes only; the ask and the pay line
  are in a bubble two cells wide beside it, placed where it covers the fewest cards (above, below, right,
  left; another challenge card counts 3). Up when the card lands; a tap on the card or the bubble hides it,
  a tap on the card brings it back (`cr.bub`). A cleared card keeps its TAP / 2-TAP face.
- **Line marks:** r888's symbol lines are reverted to the solid coloured lines. No end caps: the Trick's
  symbol sits on the line in each gap between two cards (`.rc-line-g`), so a tight board hides it.
- **Hand outlines** (`js/hand-ghost.js`, `#hp-ghosts`): one faint outline per card of the Hand Limit in the
  desktop hand preview, where played cards land; the first n light as n cards are picked, and they stay
  under a scoring hand (a 3-card hand at a limit of 5 leaves two to its right; `hgNote` reads the dance's
  own slots). Past five they overlap. `setHandGhost('outline' | 'both' | 'frac' | 'off')` or
  `index.html?ghost=both` adds a faint "2/5". **A phone shows none:** its preview strip is hidden at rest
  (Knacks have it), and a played hand is centred and squeezed there. The old x/y readout on the board's top
  edge has no fallback left (`#sel-count-val` / `-hand` always hidden).
- **The store:** the row pin is 8 x 8 pixels in one colour (`SHOP_PIN_SVG`); the upgrade row's arrow is small
  in the tile's corner and the tile reads the type alone (no "Random"); a tile under 60 x 78 design px
  (`shop-tight`) shrinks its price chip and drops the card row's face clear of it. Not capped: TODO.md 9.
- **加油** pays on every 3rd hand of a streak, one step more each time (3rd +5, 6th +10, 9th +15); it paid
  only the 3rd. `{key_x2}` / `{key_x3}` in a template print a multiple. Inferno follows.
- **Dead Drop** says "quarter".
Measured in headless Chromium at 1440x820 and 420x900 (phone at DPR 2): Trade In traded two Tricks up a
rarity for 2 charges and left the grid with 3; at v6 a Knack sale gave a rare Knack at v3, +10 Luck and the
upgrades; AGAIN showed 0 old cards, counted 3 2 1 and dealt 16; HOME reloaded; HOME / SKIP / AGAIN drawn
centred at full size; the veil came down as a pick opened; chips read +10 / +1 in squares and the score
landed on the banked total; the Schedule under R&D was teal with R&D in the block; the bubble on a 6x6
phone board showed, hid on a tap of the card, came back, hid on a tap of itself with nothing selected; three
Pairs made +1, +1, +6 Focus. Golden: retiring the Trick moves the harness's line placement (all 846 matched
with it put back); baseline rewritten, 842 cases. No page errors.

## r927 - a Knack is its icon, over a thin rarity diamond (owner)
Supersedes r584 / r592 / r717's filled diamond. The icon fills its frame (the whole tray chip; 94% of a
tile) and `.rwd-diamond` is now the upright square box it sits in, not the turned square. The rarity is
`.rwd-diamond::after`: a three-cell diamond outline masked on the icons' own 32 grid, 24 cells point to point
against the art's 28, in `--rc`, behind the icon. The sheet was already transparent (no half-transparent
pixels either), so it shows through the gaps. Knack icons take a dark edge one cell wide so icon and
outline do not run together. Desktop chips lost their dark plate. The fly-in leaves the diamond at half
strength; a picked Knack glows round its shape. The finale's share image matches. **A nearly solid icon
(slot machine, crate, suitcase, Joker card) hides most of its diamond**, so its rarity is hard to see in
the tray; Free Association still has no pixel icon and draws its emoji.
