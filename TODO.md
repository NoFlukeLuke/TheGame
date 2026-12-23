# TODO - the shared work backlog

**Every session reads and updates this file.** It is the one place planned work lives, so a
fresh chat can pick up where the last one stopped without re-deriving it from git history.

- **This file is WORK: things to build, in rough priority order.**
- `OPEN_DECISIONS.md` is **BALANCE**: measured findings deliberately left alone because
  changing them is the owner's call. Do not merge the two - an item moves from there to
  here only once the owner has decided what it should become.

When you finish something, delete it from here and say so in the commit. When you find work
you are not doing, add it here rather than leaving it in a commit message nobody will read.

**Other files that hold ideas or plans** (r657 count: eight besides this one). Each is a
parking lot for one area; anything here that grows a spec moves into its section below.

| file | holds |
|---|---|
| `OPEN_DECISIONS.md` | balance findings left for the owner (above) |
| `POST_LAUNCH.md` | decided work held until the itch build is out |
| `SCHEDULE_IDEAS.md` | the ten Schedule ideas and the owner's verdicts on them |
| `DEPARTMENTS.md` | the Schedule's departments: focuses, pairings, every tile (chunk 1) |
| `MODE_IDEAS.md` | modes the owner described, not built |
| `FOCUS_IDEAS.md` | Focus-driven modes and mechanics |
| `CARD_MECHANICS.md` | hostile cards, phantoms, force triggers, draw order |
| `INSEPARABLE.md` | suggested Inseparable pairs |

---

## 0. CARD EFFECTS - a probability table, and two dual-identity effects (owner, r391)

**A probability table for which card effects show up** (Flow's deck editor, card packs,
and since r391 the reward grids' card tiles, which guess at 35% pack / 65% buff op).
Some effects should be rarer (the x mult / x pips / replay buffs are the obvious ones).
One table read by every surface, so the odds cannot drift between them.

**The two dual-identity effects shipped in r392** (see CLAUDE.md). What is left here is the
table itself: `FLOWR_OP_WEIGHTS` in js/flow-rewards.js holds the owner's tiers as a first
pass (rarest: Second Suit / Second Rank; then Stamp, x mult, x pips, Replay; then Focus,
Time, Coin, Rank Pull, Cut; then +pips, +mult, Suit Spread). Rank Pull, Cut, Replay and
Coin were placed by guess and want the owner's call. Also open: the corner-band map for
x mult / x pips / Focus, which have no mark on the card yet (CARD_EFFECTS.md).

## 0c. JUNK CARDS - a deck cost worth paying with (owner, r484)

**Junk cards are BUILT (r576):** `makeJunkCard` / `addJunkToDeck` / `cutJunk` in js/boss.js,
a dead card that can only be discarded (free). Extra Rep costs 3, Rewire 2, Deck Trim clears
them. Still open below: arrival costs and the stone that breaks what is under it.

There is **nothing in the game that costs you a card slot**, and several events want one.
Today's three curses (`CURSE_DEFS`, js/deck-grid.js) all fire **when the card scores** and
all **lift after N scores**, so a cursed card is a nuisance you clear by playing it - the
opposite of a lasting cost. Stones are inert but boss-owned and filtered out of the piles.

What is wanted:

- **An inert card** that really sits in your deck. 6 of them as an event offer: hold them
  for N rounds and the payout is large.
- **Arrival costs** - a card that bills you when it LANDS on the board, not when it
  scores: -5 Focus, -8 seconds, caps a single card's pips at 50. **No hook exists**;
  `fireSleightsOnDraw` (js/sleights-runtime.js) is the precedent and the right site.
- **A stone that breaks what is under it** - moves that card to the played pile unplayed,
  on landing or after 20 seconds in place.
- Junk cards are then available as a **gamble cost** to any event (Extra Rep takes 3).

## 0e. CARDS DEALT ONTO A SCREEN - research before it comes back (owner, r866)

Card Slots' fly-in from RECORDS is off (it "looks real wonky"). The owner still wants things
to leave where they live and arrive on a screen; Entity Slots and `efiScan` keep theirs. What
the r807 burst does, and what a deal would need instead:

- **Now:** seven shrinking copies leave one point at once and converge on the middle of the
  window, then the reels light. Nothing lands IN a cell, so it reads as a puff, not a deal.
- **One at a time from a visible stack.** A deal has a source that stays put (a small deck
  drawn at the RECORDS key, or a stack at the window's edge) and one card in the air at once,
  a fixed beat apart (60-90ms), speeding up.
- **Each card has a destination cell.** It flies to its own reel cell at that cell's size and
  the cell fills as it lands (a tick each), left to right, top to bottom. No fade, no shrink
  to nothing.
- **Constant size, straight path, a small turn.** The copy is a card back at the cell's size
  that turns face up on landing; the long arcs and the blur are what make it wobble.
- **Cover the reel count honestly.** Nine cells are visible; deal those nine and let the rest
  of each strip be there already.
- Try it in a standalone preview first (three looks), as the score merge and blast were chosen.

## 0d. THE SLOT MACHINES - a design pass before they are kept (owner, r484)

**PARKED: see POST_LAUNCH.md.** Kept here for the measurements.

**Card Slots** (`the_floor`) and **Entity Slots** (`the_payline`) both "feel odd" and
neither is worth keeping as it is. Owner's leads, plus what the odds actually are today:

- **Card Slots** draws 5 reels from the live deck and pays a line that matches. P(three
  alike on a line) is the sum over suits of that suit's deck share cubed - **1/16 a line
  with four suits, 1/49 on Spectrum** - so most spins pay nothing and the player cannot
  tell why.
- Leads: **narrow the reels to a few random ranks** so a hit is likely; or make a spin
  **cheap and repeatable** so you buy several; and **a hit also improves one random
  entity** on top of the card buffs.
- **Entity Slots** caps at `SLOT_ENT_SYMBOLS` (4) distinct symbols, so P(three alike) is
  exactly 1/k^2. It is also the fifth source of entity improvement in the game.
- Worth reading how real slot design creates tension (near misses, variable reel weights,
  a visible paytable) and adapting it, rather than tuning these two numbers.

## 0e. TWO AND A CATCH - parked, for much later (owner, r484)

**PARKED: see POST_LAUNCH.md.**

Removed from the pool because its randomness is too hard to read: two Tricks and a shadow
debuff you cannot refuse, none of it chosen. Worth bringing back only if the pairing is
**tailored** - the debuff aimed at what the two Tricks are for, so the catch is legible
before you accept it.

## 0f. FUSED LINE TRICKS ON TWO LINES - parked, to try later (owner, r898)
Today (r651, as designed): a fused line Trick keeps ONE line (the first part's in tray order) and
pays both parts' bonuses at full strength on it. The owner is playing it this way first. If it
feels like a loss of coverage, the alternative to try:
- Keep BOTH parts' lines; every card on either line gets both bonuses, each at two thirds.
- Flat numbers x2/3: Short Circuit +10 mult (was +15); Right Place & Time about +17 pips (was +25)
  and a 1s pause (was 2s).
- Multipliers: only the part above x1 is cut: x1.5 -> x1.33 (Short Circuit's pips, Advanced
  Interrogation's mult).
- Chances: Obligatory's force 25% -> about 17%.
- Lidar: the sure replay stays (a replay cannot be cut by a third); the second-replay chance
  67% -> about 45%.
- The cell where the two lines cross pays once.
- v6: a fused Trick already has two lines, so its v6 is a third line or a bigger number instead.
- Short Circuit's pips and Advanced Interrogation's mult were left at x1.2 when Live Wire and
  High Voltage went to x1.5 (r817); both are x1.5 since r901.

## 0g. MULTI-WORD KEY LABELS IN EVENTS - shorten them (owner, r907: "remind me later")

The owner asked to be reminded to look at the event options that put more than one word on a
key. A key holds about 7 letters standing on DISCARD and PLAY and about 4 on SWAP; since r907 a
longer label stands in two or three columns, which fits but reads worse than one word. The
labels today, for the owner to reword (the owner writes all game text):

- On PLAY: TAKE IT, WALK AWAY, OPEN THE GRID, CHOOSE CARDS, PICK N MORE, NO MORE PULLS.
- On DISCARD: TAKE NOTHING, FACE THEM, LEAVE AS IT IS.
- End of run, on PLAY: PLAY AGAIN, BACK TO BUILDS. The Schedule, on PLAY: CLOCK IN.

## 0h. THE UPGRADE CAPS - explain them the first time an upgrade is offered (owner, r908)

Owner: the first time an option to upgrade something appears (not in the walkthrough), say it once:
Tricks upgrade to v5, Sleights to v4, each Knack has its own count (some 0, some 5). Waits for the
Sleight and Knack caps to be real (today only Tricks are capped, `UPGRADE_MAX_TIER` in js/improve.js);
read the numbers from that table, never type them. Candidate sites: the Balance Sheet's upgrade tile,
the store's upgrade shelf, Flow's UPGRADE step, Spin to Upgrade. The owner's upgrade triage page
(CLAUDE.md r908) is where the Sleight and Knack ladders get settled.

## 1. THE SCHEDULE - the owner's plan, in chunks (r656)

**Agenda rows (r893, owner's idea, previewed by screenshot, not built).** A slot whose bookings are done
stops being four tiles and becomes agenda lines, one a booking, an hour apart (09:00, 10:00; the next slot
11:00, 12:00), each with the timesheet's columns: booking, % over quota, outcome, clean. Done rows take only
the height of their lines, so the slots still to book get the room. The list would then BE the timesheet
when the boss meeting is booked. Open: what a slot left early shows, and a two-slot event.

The 4 x 4 to-do list shipped in r655 and its line items (idea 1) in r656. The owner's verdicts
on the rest of `SCHEDULE_IDEAS.md`, taken one chunk at a time, questions first:

1. **Departments** (ideas 2 and 9). Eleven departments, four on a map, favourites twice as
   likely in their quarter. Each lane is one department: a tile focus (twice as likely in its
   column), a reward focus (half its reward grids' entity tiles), an event pool (80%; 20% any
   event; event tiles unlabelled), shown as a column header. Later, a difficulty tier punishes
   one department column, one more per tier, so the departments need a ranking by how good they
   are. Option A to start (columns change what shows up, not how a round plays). New tiles
   TRAINING, FILING, CALENDAR SYNC (slots 1-2 only). Decisions and the draft lists: `DEPARTMENTS.md`.
2. **Two bosses a quarter, and a hidden third** (idea 2). Built r702: each review owns two lanes
   (wide) or a kind of booking (tall); 5 bookings in its lanes / 4 of its kind unlock it (r705: a mystery counts as both if it is a round); neither,
   a hidden third.
3. **Skip perks** (idea 3). A word for the self-care perk of leaving a slot early; the perk
   table (a Sleight charge, a random improvement, rarely an improvement of your choice, +2
   selection on the next reward grid); balance so skipping never beats playing. Also new
   names for the reward grid (it has pros and cons) and the prize grid. **Built r707:** LONG LUNCH (js/skip-perks.js),
   the review at a fixed level a quarter, the curve step on a skip, Permaprime, Restructuring,
   Cost-Benefit and Benefits Package (pun candidates for the first: Balance Sheet, Cell-Benefit,
   Debits & Credits, Ledger; the name is one line in js/labels.js). **r708:** every round asks a
   fixed level (rows 2 apart, a harder round one above), LONG LUNCH is R&R, the reward grid is the
   Balance Sheet, Restructuring needs one Trick.
4. **Side projects** (idea 5). Two linked tiles framed together: book both under a cost, clear
   both for a reward. Five ways to show it; twenty rewards and costs.
   **Owner (r825):** two linked rounds (account, priority, audit or 1-on-1), the second in the
   next slot; about 25% of quarters, 2 a run at most, both shapes; walking away after the first
   half adds a penalty. Looks, costs, rewards and penalties to pick: `side-projects-preview.html`.
   **Built r834** with the owner's picks (the frame look; 7 costs, 6 rewards, 4 penalties).
5. **The Schedule's difficulty ladder** (ideas 6, 7, 9). Tier 1 any tile; tier 2 adjacent moves
   from ANY tile already taken (the dev panel's Free branch is this today); tier 3 two of row 4
   hidden until a neighbour is played; tier 4 the same on row 3; due-date tiles in slot 1
   (higher goal that grows faster); punished department columns, one more per tier.
6. **The timesheet and a clean quarter** (idea 10). **Built r887** (js/timesheet.js; CLAUDE.md r887).

**Built r700:** the two-of-a-kind cap, Q1's three opener shapes, the tall 3 x 6 shape as a dev
switch (owner: try both, decide after play). **Built r702 (chunk 2):** two reviews a quarter and
a hidden third; the wide shape unlocks by lanes (5), the tall one by rounds / others (3). Open:
a random walker unlocks neither 81% of the time on the wide shape; see whether real play does.

**Parked:**
- **Doors and floors** (owner, r679; after the itch build, wants an artist): each pick is three
  DOORS on a floor of the office, a key shows the whole schedule, and the quarter rollover is a
  lift ride up a floor (quarters renamed floors). Three looks in `doors-preview.html`.
- **Extra Mile and elites** (idea 4), until the bosses are settled. Elites ("supervisor
  reviews") are a raised goal plus a mini-boss effect; Extra Mile is an opt-in challenge on a
  line. They must read as different things. See section 3 below for the mini-boss half.
- **Department streaks as a Knack:** booking one department in back-to-back slots pays a
  small perk, three in a row a bigger one. Dropped from the departments (owner, r657).
- **Gold stars** (idea 8): one starred tile a quarter, taking the star instead of the tile's
  payout, four stars unlocking something at the end. Waits for a real final boss or final
  reward to unlock.

---

## 2. GOLD REVISION PASS

**The player gets so much gold it is barely a constraint.** Prices were lowered in r229 as a
stopgap, but the real fix is an economy audit: what a round pays, what the payout lines pay,
what things cost, and whether credits should be scarce at all or whether the scarce thing is
something else. Re-measure rather than adjusting single numbers - `OPEN_DECISIONS.md` has the
method for this kind of audit.

---

### 2a. r725 notes from the milestones session (owner)
- **Shop prices up about 20%.** The owner's guess, not applied: "there's a lot of gold in the game".
  Measure credits earned per quarter (the bot does not shop) before moving the table.
- **Going to the shop should feel like an event.** In Flow it is a reward kind the chain can roll
  (r560: needs 25+ credits). The owner does not like it being reachable at any time; no design yet.
- **Improvements must be able to reach v6 in about 25% of runs, never more than 50%; two v6 items
  in 4 to 5% of runs.** Measure improvement count per run (the sim's `SIM_improveRandomOwned` is a
  stand-in); if short, raise improve tiles or pay one as a challenge reward. An improvement quota
  after each boss is on the table if the measurement says so.

## 3. ELITES AS MINI-BOSSES

Challenge levels (raised goal + an extra requirement) are the first version. The other half
the owner asked for is **mini-bosses: a real boss whose gimmick is about half as hard**.

**This cannot be done by halving numbers across the board** - it needs a pass on each preset
individually, because "half" means something different for every one of them (half the
cadence? half the count? half the duration? some do not halve at all). Do it boss by boss.

---

## 4. THE PREVIEW KNACK - "see what is behind the tile"

Owner asked for a knack that shows what a crossroads tile holds before you pay for
it (Hades shows the reward type on the door). **Not built, and the reason matters.**

A preview is only worth having if it is TRUE, and the two tiles worth previewing
build their contents when they OPEN, not when they are offered:

- the shop's stock comes from `buildShopGridStock()` (js/shop-grid-preview.js)
- the reward grid's comes from `generateRewardContent()`, seeded `('reward', rewardVisitIndex)`

Both keys are POSITIONAL, so generating either twice at the same key should give
the same answer - which means a truthful preview is possible. What it needs is a
check that each generator is genuinely side-effect-free when called early (they
write `rewardCells`, `martStock` and friends), and a cache so the screen that
opens afterwards uses the SAME object rather than regenerating. A preview that
shows one thing and then hands over another is worse than none.

Events are already named on the tile, and the hard round already prints its
requirement, so those two halves of the ask are done.

## 4a. THE GROWING BALANCE SHEET (owner, r725) - shipped as an experiment, Classic only
Half of Classic's ordinary grids open as three tiles and roll for more (`RG_GROW_OPEN`, `RG_GROW_STEP`,
dev -> Probabilities). Left for the owner's play: the odds, whether the first three should hold a
Trick (today they are whatever the top-left of the generated grid is), whether the growth should be a
roll the player sees (a die, a lever) rather than a timer, the sound, and whether the Schedule's
priority accounts and Flow get it.

## 4b. RECORD MODE (`index.html?record`, r725)
Built for MILESTONES.md section 5. Not built yet: the bot reading the log (a pace model per hand size
and clock, a swap / discard policy from the moves actually made, a hand-size preference), then the
three probes rerun with that bot and the goal table per mode at the owner's clear rates
(Q1 85 / Q2 75 / Q3 70 / Q4 65 for a 9s player).

## 5. KNOWN GAPS IN THE ENGINE

Small, real, and each one already measured:

- **`corner_retrigger` (Cornered) fires once at the end**, as a x pips over the whole hand,
  rather than per corner card. Moving it into the loop is one line and **changes the score**
  (`(T*m)*m` is not the same as applying x m twice mid-loop), so it is a balance decision.
- **`cellCountsForTriggers()` is defined in `js/boss-effects.js` and called from nowhere.**
  The documented rule that a quarantined cell's card should not count for "while on the grid"
  entity triggers is therefore not actually enforced.
- **`jack_mult` and `heart_double` have `BAL` entries and `DESC_TEMPLATES` but no
  `TRICK_POOL` entry** - scored for, described, and unobtainable.
- **Match-3 and Dominoes have no boss wiring at all.** That is why they are hidden behind the
  dev panel's Modes group rather than listed in the carousel. Wiring bosses into the cascade
  is the open follow-up if either is ever to ship.

---

## 6. FOCUS ON THE TIMELINE

r220 put SCORE on an ordered event timeline so every Trick pays out at its own moment.
**Focus has not had that treatment.** `generateHandFocus` runs in `playHand` BEFORE the dance,
so an attributed Focus grant fires its particle before the cards have even moved. It wants the
same ordered timeline replayed between the card beats, at which point those calls become
events rather than immediate effects.

---

## 7. GUIDED - THE REST OF THE MAP-MODE THINKING

Ideas raised and deliberately not built, kept because they are still good:

- **Route identity.** Picking a lane at act start (cheaper Mart but dearer grid, or the
  reverse) would colour a whole act. **Partly addressed in r229** - the weighted four-tile
  draw means two runs no longer route identically - but a deliberate commitment is still
  missing. Largely Map mode's job.
- **A mid-act landmark.** Eight slots with no midpoint is flat; a fixed mini-boss at slot 4
  would give the act a shape. Also largely Map mode's job.

---

## 8. THE r707 LIST (owner's chat on unlocks and meta progression)

- **Meta shop: parked.** Ideas so far: a Knack pick of three at the start of each round (an
  unlock, its list ours to choose); finding and taking a legendary pays a token (owner's
  favourite); "Legendaries are easier to find" (built as `metaFlag('legendary_find')`, dev only).
- **Unique unlock goals:** shipped as written (r709, owner: "ship the goals"); Middle Man is
  licensed instead.
- **Mode wins:** built r709 as win tokens: Classic, Flow and the Schedule pay 1 a win, 3 a mode
  until difficulties exist; Custom and Poker Squares pay none. No dailies. A token unlocks one
  of 3 locked Tricks (Builds). The meta shop may spend them too once it exists.
- **The lore document:** the owner will supply it; `LORE_ANSWERS` in js/data/lore.js holds
  placeholders. `LORE_ORDER` is a guess at the order the legendaries are offered.
- **How the story is told (owner, r875):** two channels. (1) Certain events offer a chance to
  ask a question and get lore (the lore event today, UNLOCKS.md). (2) **Every node of the
  Personal Development trees has a short message**, typed the first time the node is confirmed
  (never again after a respec) and read again from the book icon beside the node. Built r875 as
  `msg` on each row of `PD_NODES` (js/data/personal-dev.js); no message is written yet, so each
  node types one stand-in line (`PD_MSG_DEFAULT`). The owner writes the 19 messages; the order
  a player meets them in is the order they climb the trees, so each must stand alone.
- **Money Tricks:** we need at least two or three more Tricks that pay or use credits.
- **Selling:** we need at least three entities that interact with selling things (owner: "I love that").
  MONEY_AND_SELLING.md (r709) lists what exists and ten ideas for each, for the owner to pick.


## 9. THE GRID IN EVENTS AND THE STORE (owner, r926) - ideas, nothing built

The grid is the same size everywhere and the owner likes that. Three places to use it more:

- **Pairs deals to half your grid.** Today it is always sixteen cards in a 4x4. Deal half the
  board's cells instead (a 4x4 board deals 8, a 6x6 deals 18; keep it an even number), and give
  one extra try for every two Row or Column Limit raises above the base.
- **Grid Spinner reads your grid.** Today the stopping light's cells go 0 to 4. Put a top card
  on it for your largest Row or Column Limit: with a 5th row one of the 4s is a 5; with 6 rows
  and 6 columns two of the 4s are 6s.
- **Or give Grid Spinner another job.** If the stopping light is worth more as something other
  than grid size, find an event that sits too close to another one and make THAT the event
  that changes the grid. Candidates to look at first: the two slot events, Hot Streak / Keep It.
- **The store's size.** It follows the board (rows and columns from the limits), so a 6x6 board
  is a 6x6 store: overwhelming, and on a phone the tiles are 44 px wide. Owner's lean: cap the
  store (5x5 is the most a phone should show) and let Personal Development raise it ("raising
  the grid twice also raises the store by 1"). Open: whether the cap is the same on a desktop.
  r926 only made small tiles tidier (price chip, arrow, card face); it did not cap anything.
