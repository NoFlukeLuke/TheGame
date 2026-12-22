# This game today: the build axes that already exist (internal survey, build r923)

Scope and method. Everything below was read from the repository at `/home/user/TheGame` (build stamp `r923`, js/menu.js). Entity sentences, rarities and tags were dumped by loading the shipped game through `tools/sim/harness.js` and reading `TRICK_POOL_ALL`, `KNACK_POOL` and `SLEIGHT_POOL` after `applyEntityTiers()`, so every sentence is the live v1 text the game prints (templates filled from `BAL`). "Live" means not `retired` and not `fused`. Counts: 346 live (178 Tricks, 111 Knacks, 57 Sleights); 24 fused Tricks; 21 retired rows. Rarity split: Tricks: common 44, rare 70, epic 52, legendary 12; Sleights: epic 13, common 12, legendary 4, rare 27, fixture 1; Knacks: epic 12, common 28, rare 69, legendary 2. Four live Knacks are role-change only (a Sleight's 5th upgrade turns into them) and one is start-only (Attention to Detail); they are counted as live.

Source paths are given relative to the repo root. `CLAUDE.md rNNN` means the section of that number in `/home/user/TheGame/CLAUDE.md`.

Three definitions used throughout (mine, for sorting only):
- **payer**: scores (pips, mult, x pips, x mult, a Focus application) when the condition is true.
- **enabler**: makes the condition true more often or cheaper (creates the cards, removes the cost, grants the resource).
- **amplifier**: pays more the more often the condition has happened (a counter, a streak, a count on the board), or fires a payer again.

## Key question 1: Tags. How many live entities carry each tag, and which WHEN tags have a payer, an enabler and an amplifier?

### Takeaway
The tag vocabulary is closed (50 tags in four groups) and well populated on a few axes (position 55, rank 52, focus 52, clock 29, discard 20, size 20) but thin on the hand families the owner wants to be builds (run 11, set 14, flush 6, streak 9) and nearly empty on wilds (3), buffed cards (6), challenge (3) and named hands (6). Most WHEN axes have payers and enablers; real amplifiers (something that grows with how often you did the thing) exist for pauses, discards, replays, lines and a handful of ranks and suits, and are missing or single-entity for flushes, sets, hand size, streaks, wilds and Sleights.

### Cited Findings
- The vocabulary and its rules: PAYS (17 tags), SCOPE (exactly one of card / hand / other), WHEN (25), HOW (5: scores, scaling, chance, line, cost). "A tag belongs to exactly one group, and a group is one filter dropdown." Sleight activation is the row's `activation` field, not a tag. Source: js/data/tags.js; TAGS.md
- Count of live entities per tag (generated from the pools at r923):

| tag | group | Tricks | Knacks | Sleights | total |
|---|---|---|---|---|---|
| pips | pays | 35 | 3 | 5 | 43 |
| mult | pays | 53 | 2 | 8 | 63 |
| xpips | pays | 12 | 1 | 1 | 14 |
| xmult | pays | 19 | 2 | 1 | 22 |
| focus | pays | 35 | 13 | 4 | 52 |
| time | pays | 12 | 14 | 8 | 34 |
| credits | pays | 7 | 14 | 7 | 28 |
| replay | pays | 12 | 4 | 5 | 21 |
| stock | pays | 2 | 17 | 4 | 23 |
| deck | pays | 12 | 7 | 11 | 30 |
| board | pays | 1 | 5 | 13 | 19 |
| limit | pays | 0 | 5 | 0 | 5 |
| retrigger | pays | 7 | 7 | 0 | 14 |
| charges | pays | 0 | 7 | 0 | 7 |
| luck | pays | 0 | 2 | 0 | 2 |
| info | pays | 0 | 4 | 0 | 4 |
| shield | pays | 0 | 3 | 1 | 4 |
| card | scope | 80 | 14 | 10 | 104 |
| hand | scope | 86 | 13 | 14 | 113 |
| other | scope | 12 | 84 | 33 | 129 |
| run | when | 9 | 0 | 2 | 11 |
| set | when | 13 | 0 | 1 | 14 |
| flush | when | 4 | 1 | 1 | 6 |
| size | when | 15 | 4 | 1 | 20 |
| rank | when | 36 | 8 | 8 | 52 |
| suit | when | 10 | 1 | 1 | 12 |
| position | when | 31 | 8 | 16 | 55 |
| streak | when | 6 | 3 | 0 | 9 |
| clock | when | 20 | 7 | 2 | 29 |
| pause | when | 7 | 4 | 0 | 11 |
| discard | when | 7 | 9 | 4 | 20 |
| swap | when | 3 | 8 | 6 | 17 |
| buffed | when | 1 | 2 | 3 | 6 |
| wild | when | 0 | 1 | 2 | 3 |
| sleights | when | 2 | 10 | 2 | 14 |
| tricks | when | 8 | 9 | 0 | 17 |
| level | when | 2 | 14 | 1 | 17 |
| reward | when | 2 | 12 | 0 | 14 |
| shop | when | 3 | 6 | 1 | 10 |
| boss | when | 0 | 6 | 1 | 7 |
| challenge | when | 0 | 3 | 0 | 3 |
| start | when | 3 | 7 | 0 | 10 |
| replays | when | 3 | 2 | 0 | 5 |
| held | when | 8 | 2 | 0 | 10 |
| named | when | 6 | 0 | 0 | 6 |
| scores | how | 126 | 11 | 22 | 159 |
| scaling | how | 31 | 10 | 7 | 48 |
| chance | how | 18 | 19 | 5 | 42 |
| line | how | 13 | 2 | 0 | 15 |
| cost | how | 11 | 13 | 8 | 32 |

  Source: js/data/tricks.js, js/data/knacks.js, js/data/sleights.js (counted by script through tools/sim/harness.js)
- Scope split: 104 per-card, 113 per-hand, 129 "elsewhere". Of the 178 live Tricks, 80 are per-card, 86 per-hand, 12 elsewhere; 126 carry `scores`. Of 111 live Knacks, 84 are "elsewhere" and only 11 carry `scores`. Source: same sources
- Per WHEN tag, how many of its entities score at all and how many multiply (script output: total / `scores` / x pips or x mult / `scaling` / non-scoring): run 11 / 7 / 2 / 0 / 4; set 14 / 8 / 4 / 1 / 6; flush 6 / 4 / 1 / 0 / 2; size 20 / 11 / 2 / 3 / 9; rank 52 / 33 / 7 / 8 / 19; suit 12 / 9 / 3 / 1 / 3; position 55 / 27 / 4 / 8 / 28; streak 9 / 4 / 0 / 0 / 5; clock 29 / 15 / 2 / 4 / 14; pause 11 / 6 / 2 / 2 / 5; discard 20 / 5 / 0 / 4 / 15; swap 17 / 3 / 0 / 2 / 14; buffed 6 / 2 / 2 / 0 / 4; wild 3 / 3 / 0 / 0 / 0; sleights 14 / 4 / 1 / 0 / 10; tricks 17 / 0 / 0 / 0 / 17; level 17 / 2 / 0 / 3 / 15; reward 14 / 3 / 0 / 4 / 11; shop 10 / 2 / 1 / 3 / 8; boss 7 / 0 / 0 / 3 / 7; challenge 3 / 0 / 0 / 0 / 3; start 10 / 1 / 0 / 3 / 9; replays 5 / 2 / 2 / 0 / 3; held 10 / 7 / 2 / 0 / 3; named 6 / 4 / 3 / 1 / 2. Source: same sources
- The systems that LINK entities today (everything else is an entity acting alone):
  1. **Tags** drive the Builds browser filters, and a Schedule department narrows `DEPT_CFG.leanPct` (33)% of entity offers to its focus tags after the rarity roll (Sales: run, set, flush, size, streak; Marketing: focus; Accounting: credits, held, shop; HR: tricks, sleights, charges; Legal: time, clock, pause; Operations: stock, swap, discard; R&D: scaling; IT: position, line, board). Source: js/departments.js; CLAUDE.md r673
  2. **ENGINES** (12 hand-curated pools: Replays, Frozen Clock, Long Level, Focus, Discard Furnace, Marked Lines, Suits, Runs, Sets, Bank, Snowball, Priming). "A tag says a Trick MENTIONS time; an engine says these pieces FEED each other: one makes the thing, another pays out on it. Free Pick offers the missing pieces of an engine you have started, and Theme Draft locks one engine and pays from it." The Priming engine lists only 3 Tricks, 0 Sleights, 3 Knacks. Source: js/data/engines.js
  3. **COMBO_FAMILIES** (8 exact recipes that fire a "combo online" toast): Discard Furnace, Retrigger Cascade, Priming Press, Permanent Snowball, Sleight Charges, Frozen Hour, Focus Overdrive, Position Lock. Several slots name retired or changed entities (sapling, rhythm). Source: js/combos-aim.js
  4. **Inseparable pairs** (24 fusions, key question 10). Source: js/data/inseparable.js
  5. **Move as One** (epic Knack): "If 2+ of your Tricks share a keyword, a random Trick sharing that keyword scores its effect a second time each time all of them are triggered". It reads keywords found in the Tricks' sentences, not tags. Source: js/data/knacks.js; js/scoring.js `moveAsOneKeywordsOf`
  6. **Builds' synergy score** (`bvSynergy`): +2 per shared WHEN tag, +2 for replay + per-card, +2 for retrigger + a scoring Trick, +1 for both focus, +1 for both scaling, +1 for the same Sleight activation. Display only. Source: js/builds.js
  7. **Tracked build**: an offer of an entity on the tracked saved build wears a star. Source: CLAUDE.md r634
- The sim probe on shared tags (MILESTONES.md 8e, 150 rounds a row, 4 Tricks, one 3-minute level at level 1): "4 random Tricks 8,600 ... 4 Tricks sharing one tag 8,800" at 9s a hand; by tag: "position 18,000, run 21,500, set 13,900, size 8,700, suit 7,700, rank 6,900, flush 1,400". "Sharing a keyword does nothing on average for this bot ... 'Synergy' in this game is a HAND you can reach often, not a shared word: a tag is a hint, and the flush and rank tags are traps until the hand size and the deck support them." Source: MILESTONES.md section 8e
- Small-axis rosters, in full (exact sentences):
  - Buffed cards (6: 1 Tricks, 2 Knacks, 3 Sleights):
    - **Portfolio** (`portfolio`, Trick, epic): Score ×1 mult, +×0.25 for every card on the grid with a buff
    - **Finishing Touch** (`touch_up`, Knack, rare): If there are no buffed cards on the grid when you complete a level, 3 random cards on the grid take a buff: +pips or +mult.
    - **Overachiever** (`yoked`, Knack, epic): Buffs your cards gain are twice as strong. Upgrading this makes every buff your cards hold 25% stronger; the 5th upgrade doubles them.
    - **Photocopier** (`photocopier`, Sleight, rare, double_tap, 5 charges): Double-tap: picks an adjacent card at random and makes 3 temp copies of it, buffs and all. They replace cards in its row and the row below; any that do not fit go into the deck. (5 charges)
    - **BOGO** (`bogo`, Sleight, epic, double_tap, 3 charges): Double-tap: copies of a random card beside it replace cards in its row, one for every 15 credits you hold or one for each time you gained credits this level, whichever is more. The copies are temp. (3 charges)
    - **Corporate Ladder** (`corp_ladder`, Sleight, common, passive, 4 charges): When it falls, the cards it passes on either side are replaced with temp cards in ascending or descending ranks from the rank of the card that was below it, each +10 pips +10 mult. Leaves the grid at the bottom row. (4 charges) Dragging.
  - Wilds (3: 0 Tricks, 1 Knacks, 2 Sleights):
    - **Stand-In** (`stand_in`, Knack, rare): Wilds score as the card they stand in for: in a set, that rank; in a run, the lowest card; in a flush alone, a 2 of the flush suit.
    - **The Queen** (`the_queen`, Sleight, epic, on_play, no charge limit): The rank of this sleight is Queen. It scores +10 pips, +10 mult, and pauses the clock for 5s. Has royal reach.
    - **Warehouse** (`warehouse`, Sleight, common, wildcard, 5 charges): Play this: counts as 2 cards of any suit for the purpose of completing a flush. Has no rank. (5 charges)
  - Sleights you own / Sleight charges (14: 2 Tricks, 10 Knacks, 2 Sleights):
    - **Magician** (`magician`, Trick, common): +50 pips if you own no Sleights, or +6 mult for each Sleight you own
    - **Scalper** (`scalper`, Trick, rare): Score ×1 mult, +×0.25 per charge your Sleights are missing
    - **Head Count** (`head_count`, Knack, common): When taken, restores all charges to all Sleights. The Sleight queue (the button on your Trick tray) shows how many cards sit in front of each Sleight.
    - **Coin Toss** (`coin_toss`, Knack, common): At the start of each level, every Sleight has a 50% chance to restore 1 charge.
    - **Trophy Case** (`trophy_case`, Knack, rare): Completed challenge cards turn into a random Sleight (common or rare) instead of paying their reward.
    - **Stacked** (`stacked`, Knack, rare): Every 30s, each Sleight on the grid has a 25% chance to prime the Trick in the tray slot of its column.
    - **Resourcefulness** (`green_station`, Knack, rare): Sleights have a 30% chance to get a charge back at the end of each level. A Sleight at 0 charges is not destroyed: it sits out of the deck until it has a charge again.
    - **Martyr** (`martyr`, Knack, common): Discarding a non-discard Sleight restores 1 charge to all Sleights on the grid.
    - **जुगाड़** (`jury_rig`, Knack, rare): Swapping or discarding a card adjacent to a Sleight has a 50% chance to restore 1 charge to it. Rolls separately for each adjacent Sleight.
    - **Trickle Charge** (`trickle_charge`, Knack, rare): Every time a Sleight spends a charge, 25% chance to restore a charge to a random Sleight on the grid.
    - **Perpetual Motion** (`perpetual_motion`, Knack, rare): Passive Sleights on the grid (the ones that work by being there) have a 4% chance to get a charge back each time a card replays.
    - **Ambidextrous** (`ambidextrous`, Knack, rare): Every Sleight is dealt a rank and a suit. Sleights count as cards in a hand and do their thing when played. Sleights are twice as common in rewards
    - **Entourage** (`entourage`, Sleight, epic, passive, no charge limit): Hands score +10 mult for every other Sleight on the grid.
    - **Unionize** (`org_chart`, Sleight, rare, passive, 5 charges): Cards scored in its row or column replay once for each Sleight on the grid, this one included. (5 charges)
  - Held (credits, Luck, stock or the Focus level) (10: 8 Tricks, 2 Knacks, 0 Sleights):
    - **Interest** (`interest`, Trick, rare): Score ×1 pips, +0.1 for every 10 credits you hold, up to ×3
    - **Hyperphagia** (`magpie`, Trick, epic): Each hand rewinds the clock 1s for every 2 swaps + discards you hold
    - **Gold Standard** (`gold_standard`, Trick, common): Diamonds score +1 pips for every 4 credits you hold.
    - **Insurance Policy** (`insurance_policy`, Trick, epic): Each card scored may replay: a 1% chance for every credit your Tricks and Sleights would sell for, +3% for every credit gained or lost this level. Up to 100%.
    - **Flow State** (`flow_state`, Trick, rare): While focus is ×1.5 or higher, score +20 pips per card
    - **Hyper Focus** (`hyper_focus`, Trick, rare): While your Focus is over 50% of its limit, the Focus multiplier applies a second time
    - **Obsessed** (`obsessed`, Trick, legendary): Each heart applies x mult equal to 1 + (credits / 100). 50 credits = x1.5
    - **Buried Treasure** (`buried_treasure`, Trick, legendary): Each scored diamond has a chance equal to half your Luck to apply x1.25 to your credits
    - **High Roller** (`high_roller`, Knack, epic): Each scored card has a chance to replay equal to your credits plus your Luck, as a percent. Over 100% guarantees a replay and rolls the remainder for another.
    - **Hedge Fund** (`hedge_fund`, Knack, rare): Clearing a level without a swap pays 10% of the credits you hold.

### Inferences
- Role coverage per WHEN tag, by my reading of the sentences (examples are live entities; "none found" means I found no live entity doing that job for that axis):

| WHEN tag | payers (examples) | enablers (examples) | amplifiers (examples) | verdict |
|---|---|---|---|---|
| run (11) | Express Lane, Climb the Ladder, Better Bigger, Marathon | Sequencer, Corporate Ladder, the deck editor's Rank Pull and Second Rank | Growth curve (+x0.5 per Run this level), Upswing (x the Run streak), the run family's Natural Scaling | all three, small |
| set (14) | Esprit de Corps, Partnered, Twinners, Director's Cut, Joint Venture | Magnet, Photocopier, BOGO, Franchised, Stamp, Curio, Roll Call state | One Twain (1s per Set this level), Undue Influence (credits = Sets this level), Board of Directors (permanent pips) | all three, amplifiers pay time / credits / card buffs, not score |
| flush (6) | Enriched, Vestir a Camisa, Corporate Culture, Company Time | Short Suit, Warehouse, Bogart, Suit Spread, Second Suit | none found (nothing counts flushes played) | payer + enabler only; and a 5-card Flush needs Hand Limit 5 (base 3) |
| size (20) | Agile (2), 3rd Down / Ready Set Go (3), Four Eyes (4), Full Load / Five Stack (5), Giving 110% (whole Hand Limit) | Hand Limit raises, Three's a Crowd, Whiteout, The Ringer, Tagalong / Pip In | Better Bigger (per card beyond 3) is the only one that grows with size; nothing counts hands of a size played | isolated payers per size |
| rank (52) | Face Value, Cash Cow, Prime Time, Get Even, Odd One In, Never Tell Me | Magnet, Curio, The Editor event, Rank Pull, Royal Favour, Double Time | Nickel Saved (5s), To The Nines / Cloud Nine (9s), Soul Mirror (replays per copy in the deck), Sideways Infinity (8s) | all three, but split over about a dozen unrelated rank sets |
| suit (12) | Work-Life, DEI, In the Black, Gold Standard, Obsessed | Bogart, Suit Spread, Second Suit, Identity Crisis, suit packs | Hard Labour (doubles per club this level), Relentless (per spade), Kaleidoscope (Focus per suit) | all three, one suit each |
| position (55) | 13 line Tricks, On the Edge, Ornery, Lie Down, Stand-Up, Inclusive | Surveyor, Undistricted, Jeitinho, Wanderer, Free Association, Line Shift event, Pinned state | Feng Shui, Assembly Line, Groove, Overtime, Matrix Management, Temporal Rift | the fullest axis |
| streak (9) | Tried and True, Upswing, Same Old, 加油 | Consistency (a streak survives one miss) | Tried and True and Upswing multiply by the streak count | all three, tiny; three entities reward BREAKING a streak (Well-Rounded, Syncopation, Hybrid Approach) |
| clock (29) | The Swift, Seniority, Early Bird, Night Owl, El Tiempo es Oro, Cornered, Eagle Eye, The Heron | Punctuality, Comp Time, every rewind and pause source | Hourglass (60s marks), Slow Burn, Theta | all three |
| pause (11) | Deep Breath, The Falcon, The Phoenix, The Albatross, The Kingfisher, True Leader | 16 pause sources (key question 9), Long Pause, Time Slip | The Hummingbird (+3 mult per pause or rewind, for the run), The Kingfisher / The Albatross (per paused second) | all three; the most complete engine |
| discard (20) / swap (17) | Waste Specialist, Paper Trail, Nickel Saved, To The Nines, Lucky Sevens, Downsizing, Burn the Books | Decisiveness, Politicians, Spoiled, Steady Hand, Harvest, Swap Shop, Bellhop, Free Hand, Turnover, Fodder, Procrastinate | Paper Trail (run-long count), Whetstone, Working Class (fused) | all three for SPENDING stock; hoarding stock has two payers (Hyperphagia, Downsizing) |
| replays (5) | Rerun, Sonic Logo | 21 replay sources (key question 2) | Rerun and Sonic Logo multiply per replay; The Cuckoo, eeruh eeruh, Perpetual Motion convert replays to time / charges | all three |
| buffed (6) | Portfolio, (untagged: Equity Experience, Straight Shot) | every card-buff source (key question 5), Finishing Touch | Overachiever (buffs twice as strong) | all three, but MILESTONES 8e measured 15 buffed deck cards as worth nothing to the bot |
| tricks (17) | none score by themselves | Tray Order event, Surveyor | primes, forced triggers, Mirror, Move as One (key question 2) | an amplifier axis with no payer of its own and nothing that counts it |
| sleights (14) | Magician, Scalper, Entourage, Unionize | Dexterous / Ambidextrous, charge Knacks (Coin Toss, Resourcefulness, Martyr, जुगाड़, Trickle Charge, Perpetual Motion, Head Count) | Entourage and Unionize count Sleights on the grid; Stacked primes per Sleight | all three, small |
| held (10) | Interest, Obsessed, Gold Standard, Flow State, Hyper Focus, High Roller, Insurance Policy | credit sources; Focus sources | Love of Money (fused) | payers that read a stockpile |
| wild (3) | none (The Queen, Warehouse and Stand-In make wilds score or count; nothing pays for playing wilds) | Wild Cards event (free or double the wilds) | none found | not an axis today |
| named (6) | Partnered, Joint Venture, Director's Cut, Board of Directors, Twynergy, Água mole | none specific | Board of Directors | isolated payers by the owner's rule (no legendary names one hand) |
| challenge (3), boss (7), shop (10), reward (14), level (17), start (10) | mostly none score | n/a | Wild Side / More Better / Wait For Iiiit scale off reward-screen choices; 401 / Firesale off shop actions | meta axes: they grow from between-level choices, not from play |

- The game already has three different "this goes with that" references (tags, ENGINES, COMBO_FAMILIES) plus fusion; none of them changes how two entities score together except fusion (one slot) and Move as One. A build today is mostly "several payers whose condition is the same hand", which is what the MILESTONES probe measured.
- The `tricks` axis (primes, forced triggers, Mirror) has 17 entities and no payer or counter of its own: nothing in the pools says "for each prime" or "for each forced trigger".

### Gaps
- TAGS.md's own per-entity tables are headed with old pool sizes (TRICK_POOL 199, SLEIGHT_POOL 49, KNACK_POOL 77); I used the live data files, not TAGS.md, for counts.
- Role assignment (payer / enabler / amplifier) is my reading; the repository has no such field. ENGINES is the closest curated source and it predates about 40 entities (it has no row for Employee of the Month, Giving 110%, the money Tricks of r722, the r841 fall Sleights).

## Key question 2: Extra-trigger systems (primes, permanent primes, forced triggers, mirrors, replays)

### Takeaway
Fourteen live entities re-fire Tricks and twenty-one make cards score again, and the rules for both were rebuilt recently (r781), but only replays have payoffs that count them (Rerun, Sonic Logo, The Cuckoo, eeruh eeruh, Perpetual Motion). Nothing in the game counts primes held, primes spent or forced triggers, so "priming" is a way to make another Trick bigger, not a build with its own goal. Forced triggers are tied to tray slot numbers and lines, which is the game's only link between the board and the tray.

### Cited Findings
- **How a prime works today (r781, owner's rule).** "a prime is one more TRIGGER of its Trick. All of a Trick's primes go off the first time it triggers in a hand: on the first card that triggers a per-card Trick, after the cards for a hand Trick. A multiply stacks (x2 with 2 primes is x2 x2 x2). A hand it does not trigger in keeps them. A prime earned by a hand still waits (it is granted after the hand scores)." Example given: "Face Value, 2 primes, K K K: the first King +10, +20, +20, +20; 130 pips (was 210)." Source: CLAUDE.md r781
- **Mechanism.** `calcPrimePass` (js/scoring.js) "Writes forced triggers and prime triggers into a finished timeline, in place": a prime is `primeX[id]` more copies of the Trick's first trigger, each copy sits right after the event it repeats and is pinned to that replay. `primeTrick(t, n, opts)` is the one grant site (`t._primed += n`); `permaprimeTrick` raises `t._rank`, which never spends. `trickFires(id)` = 1 + primes that go off + mirrors + forced triggers this hand, and is what non-score payouts (Focus, seconds, credits) multiply by. Source: js/scoring.js; CLAUDE.md r781, r707
- **A primed replay Trick** replays its first card that many more times: "one prime on a 3-replay Trick is 3 more." Source: CLAUDE.md r781
- **Quarter resource limit (QRL).** `qrlLimit()` is the quarter number (Q1 = 1 ... Q4 = 4; Flow's quarter is bosses beaten + 1), Infinity in Endless, with QRL switched off, or with the Undersight Knack. It limits three things: a card has N buff KINDS working when it scores (picked at random per hand from what it holds); a card takes replays from its N biggest sources; and for primes, since r781, "any number of primes may be HELD; at most the quarter's number go off at once (`primeExtraFor` = min(primes + permanent primes, `qrlLimit()`), permanent ones first), and only those are spent; the rest wait." The older prime-SOURCE limit is gone. A dev switch (`qrlForceCap`, off) would also limit forced triggers. Source: js/qrl.js; js/scoring.js `primeExtraFor`, `primeSpendFor`; CLAUDE.md r484, r781
- **Forced triggers** "ignore the Trick's condition entirely and pay it anyway". Since r781 a forced trigger of a Trick that went off this hand is one more copy of its first trigger; a Trick that did not go off pays its listed BAL value once; "A forced trigger sets the primes off and spends them. The x8 cap is gone." Since r785 a forced Trick also pays Focus, seconds, pauses, credits and stock where its BAL row lists a plain number. Open by the owner's note: "a Trick that goes off ONLY because it was forced still loses its primes". Source: js/force-trick.js; CLAUDE.md r781, r785, r772
- **Mirror** (`mirroredTrickIds`): a Mirror in the tray tilted left or right adds one firing of the Trick next to it on that side. Source: js/scoring.js
- **Every live entity tagged `retrigger`** (14: 7 Tricks, 7 Knacks, 0 Sleights), exact sentences:
  - **Inspirato** (`wild_heart`, Trick, epic): When an Ace scores, prime your first and last Tricks
  - **Obligatory** (`obligatory`, Trick, epic): Cards scored in a marked row or column have a 25% chance to force-trigger the Trick in the tray slot of that line's number
  - **根回し** (`suggestive`, Trick, epic): Cards scored in a marked row or column have a 35% chance to prime the Trick in the tray slot of that line's number
  - **Double Take** (`twos_retrigger`, Trick, rare): Each 2 scored force triggers your rightmost Trick (other than this one)
  - **Prime Times** (`prime_times`, Trick, rare): Scoring prime-ranked cards (A,2,3,5,7) primes your leftmost Trick
  - **Mirror** (`mirror`, Trick, rare): Tap to tilt left or right; mimics the effect of the Trick it reflects.
  - **Temporal Rift** (`temporal_rift`, Trick, epic): A card scored where a row and column effect intersect force triggers the Trick in position 3
  - **Move as One** (`move_as_one`, Knack, epic): If 2+ of your Tricks share a keyword, a random Trick sharing that keyword scores its effect a second time each time all of them are triggered
  - **Understudy** (`understudy`, Knack, rare): Every 30 seconds one of your Tricks is primed.
  - **Standing Order** (`standing_order`, Knack, legendary): Primes go off every time their Trick triggers in the hand, not only the first.
  - **Buddy System** (`muscle_memory`, Knack, common): Whenever a Trick is primed, a different Trick is primed too.
  - **Stacked** (`stacked`, Knack, rare): Every 30s, each Sleight on the grid has a 25% chance to prime the Trick in the tray slot of its column.
  - **Separation Anxiety** (`separation_anxiety`, Knack, rare): When an inseparable Trick triggers, 10% chance to prime the Tricks beside it.
  - **4x4** (`four_by_four`, Knack, rare): Scored 4s have a 44% chance to force trigger the Trick in slot 4
- **Fused Tricks that re-fire Tricks:**
  - **Advanced Interrogation** (`advanced_interrogation`, fused Trick, epic): Cards scored in a marked row or column score ×1.5 mult and have a 25% chance to force-trigger the Trick in the tray slot of that line's number
  - **OmegaPrime** (`omega_prime`, fused Trick, epic): Prime-ranked cards (A,2,3,5,7) score +29 pips and prime your leftmost Trick
- **Prime, permaprime and force grants that are NOT in the `retrigger` tag** (found by grepping every `primeTrick(` / `permaprimeTrick(` call):
  - Hallmark (rare Knack): "Once a level a card on the board is marked. Score it and it takes a random buff: +25 mult, +25 pips, an extra replay, rewind the clock 3s, pause the clock for 3s, or a trick primed or forced." Source: js/hallmark.js
  - Employee of the Month (epic Trick), on its upper versions: a 30% roll to prime a random other Trick on streak hands (`prime_chance`). Source: js/agentic.js; CLAUDE.md r802
  - Double Jeopardy (epic Trick): from its 3rd upgrade it also primes a random Trick. Source: js/play-hand.js; CLAUDE.md r625
  - Card state **Mentor** (epic): "Each time it triggers a Trick, it primes that Trick." Card state **Deadline** (epic): "Play it and two random tricks are force-triggered. Leave it 60 seconds and it deletes itself." Source: js/card-states.js; js/fall-sleights.js
  - Challenge card reward **Prime**: a random Trick primed twice / every Trick primed once. Source: js/challenge-rewards.js; CLAUDE.md r677
  - Permaprime sources: the **Restructuring** event ("One Trick is permaprimed. Up to two others are cut."), the **Extra Rep** event ("Make one Trick fire more. It costs curse cards."), the Schedule's **R&R** perk (permaprime row weight 90/7 + 5, landing 1 time in 4, `LUNCH_PERMA_CHANCE` 0.25), and a **side project** reward (permaprime one of up to 3 of your Tricks). Source: js/events-core.js; js/events.js; js/skip-perks.js; js/side-projects.js
- **Every live entity tagged `replay`** (21: 12 Tricks, 4 Knacks, 5 Sleights), exact sentences:
  - **Midlife Crisis** (`eye_of_storm`, Trick, epic): Replay all non first or last cards 2x
  - **关系** (`ripple`, Trick, rare): Cards adjacent in rank to another card in the hand have a 66% chance to replay
  - **Crunch** (`closing_time`, Trick, common): In the last third of a level, each scored card replays
  - **The Woodpecker** (`woodpecker`, Trick, rare): Marks a random cell every 30 seconds; a card scored from the marked cell replays 2x
  - **Hourglass** (`hourglass`, Trick, rare): Each time the clock passes a 60s mark: 50% chance a random card on the grid gains +1 replay (permanent buff)
  - **Same Old** (`echo_hand`, Trick, common): Same-hand streaks of 3 or more replay each card
  - **Second Opinion** (`rowcol_retrigger`, Trick, rare): Cards scored in a marked row or column have a 67% chance to replay
  - **Perfect Timing** (`perfect_timing`, Trick, epic): Cards scored in a marked row or column replay once
  - **Insurance Policy** (`insurance_policy`, Trick, epic): Each card scored may replay: a 1% chance for every credit your Tricks and Sleights would sell for, +3% for every credit gained or lost this level. Up to 100%.
  - **Sideways Infinity** (`eights_retrigger`, Trick, rare): Each scored 8 replays once for each other 8 in the hand
  - **3rd Time's a Charm** (`third_charm`, Trick, rare): The 3rd card of a hand replays 2x
  - **Cringe On** (`encore`, Trick, common): Odd-ranked cards in a set replay once
  - **Wait For Iiiit** (`wait_for_it`, Knack, epic): Each negative reward tile taken this run gives every scored card a +3% chance to replay. In Flow: each level-up that pays a single reward gives +5% instead, Luck aside
  - **High Roller** (`high_roller`, Knack, epic): Each scored card has a chance to replay equal to your credits plus your Luck, as a percent. Over 100% guarantees a replay and rolls the remainder for another.
  - **High and Mighty** (`high_and_mighty`, Knack, rare): The highest-ranked cards in each scored hand replay once.
  - **Low and Behold** (`low_and_behold`, Knack, rare): Any played hand containing the grid’s lowest rank replays the whole hand once.
  - **Echo** (`echo_play`, Sleight, epic, on_play, 5 charges): Play this in any hand: each card replays 2x. (5 charges)
  - **Reflect** (`reflect`, Sleight, epic, aim, no charge limit): Tap to rotate its aim. The rank it faces replays 2x when scored. Fixed. Discards itself after 60s.
  - **Soul Mirror** (`soul_mirror`, Sleight, legendary, aim, no charge limit): Tap to rotate its aim. When the rank it faces is scored, it replays once for each count of that rank in the deck. Fixed. Costs 5s when its rank is scored (once a hand).
  - **Double Time** (`rule_ranks`, Sleight, epic, passive, 6 charges): When it is drawn, 2 random ranks are chosen from the deck. While it is on the grid, those ranks replay once. Play only. (6 charges)
  - **Unionize** (`org_chart`, Sleight, rare, passive, 5 charges): Cards scored in its row or column replay once for each Sleight on the grid, this one included. (5 charges)
- Other replay sources: a card's Replay Buff (deck editor: "Buffed cards replay +1 to +2 times"), the Rewire event ("A replay, a second suit or a second rank. Up to three times."), and hand LAYERS: "Cards in two components replay" (a same-suit run scores every card twice; layered-hand replays are not a QRL source). Source: js/flow-rewards.js `FLOWR_DECK_OPS`; js/events-core.js; CLAUDE.md (Scoring; r484; r799)
- **Entities that reward or scale off replays** (tag `replays`, 5: 3 Tricks, 2 Knacks, 0 Sleights):
  - **Rerun** (`rerun`, Trick, epic): ×1.4 pips each time a card is replayed
  - **Sonic Logo** (`chorus`, Trick, epic): ×1.5 mult each time a card is replayed
  - **The Cuckoo** (`cuckoo`, Trick, epic): Every other hand pauses the clock for 1s for every 5 replays triggered this level
  - **eeruh eeruh** (`replay_rewind`, Knack, common): Any time a card replays, 10% chance to rewind the clock 2s.
  - **Perpetual Motion** (`perpetual_motion`, Knack, rare): Passive Sleights on the grid (the ones that work by being there) have a 4% chance to get a charge back each time a card replays.
  Plus the fused Encore! ("×1.25 pips and ×1.5 mult each time a card is replayed"). Also by rule: "Per-card effects fire on the card ... replay-weighted. A card scored three times pays three times, for every counter"; Hard Labour's and Relentless's ladders count replays; Study Hall counts replays as cards scored. Source: js/data/tricks.js; js/data/knacks.js; CLAUDE.md (Scoring); js/play-hand.js
- **Entities that reward or scale off primes or forced triggers: none found.** Every reader of `t._primed` in js/ is the spend, the badge, a tip, or the challenge penalty that removes primes. The only things that count Trick triggers are two PENALTIES (Suspension: a Trick offers no bonus for its next 8 triggers; Expiration: a Trick sells itself after 20 triggers) and the end screen's MOST USED tally (`trickFireTotals`). Source: grep of js/*.js for `_primed`; js/combos-aim.js `SUSPENSION`, `EXPIRATION`; CLAUDE.md r871, r634
- Enablers for the axis: **Undersight** (epic Knack, "Removes all QRLs.", locked until a QRL notice has printed 20 times ever) and its protocol; **Standing Order** (legendary Knack, "Primes go off every time their Trick triggers in the hand, not only the first."); **Buddy System** (common Knack, "Whenever a Trick is primed, a different Trick is primed too."); the **Tray Order** event (offered only when a `TRAY_ORDER_IDS` entity is owned: Inspirato, Double Take, Prime Times, Mirror, Temporal Rift, Obligatory, 根回し). Source: js/data/knacks.js; js/qrl.js; js/events.js
- Prior note on what priming needs: the Priming engine in ENGINES lists only Inspirato, Prime Times, Prime Time (Tricks) and Understudy, Buddy System, Hallmark (Knacks). The owner's own to-do in SYNERGY_COMBOS.md lists "more trick-priming + money entities" as still open. Source: js/data/engines.js; docs/archive/SYNERGY_COMBOS.md

### Inferences
- In Q1 a Trick fires at most one prime a hand whatever it holds, so prime sources are worth little until Q2+ unless Undersight is held; the limit that shapes a "prime build" is the quarter number, not the tray.
- Prime sources are mostly rank triggers (Aces; A, 2, 3, 5, 7; 2s; 4s), a clock tick (Understudy every 30s; Stacked every 30s per Sleight) or a line chance (根回し 35%). The targets are positional: first and last Trick, leftmost, rightmost, slot 3, slot 4, the slot matching a line's number, the slot of a Sleight's column, the neighbours of a fused Trick.
- Replays are the only extra-trigger kind with a closed chain (source -> per-replay multiplier -> time or charges back).

### Gaps
- Whether a prime also repeats a scaling Trick's growth step (for example whether a primed To The Nines counts a 9 twice) was not traced site by site; `trickFires` multiplies non-score payouts, and Cloud Nine's increment line multiplies by a local `n` I did not resolve.
- Move as One's exact trigger condition ("each time all of them are triggered") was read only from its sentence and the keyword helper, not traced through calcScore.

## Key question 3: Scalers

### Takeaway
Forty-eight live entities are tagged `scaling` (31 Tricks, 10 Knacks, 7 Sleights), and they split into two kinds that never meet: Tricks with their own counter (Compound, inflation, Cloud Nine, Firesale...) and entities that put permanent buffs on cards. Card buffs have readers and one accelerator (Overachiever); Trick counters have none. No entity reads, copies, doubles or accelerates another scaler's counter.

### Cited Findings
- Every live entity tagged `scaling` (48: 31 Tricks, 10 Knacks, 7 Sleights), exact sentences:
  - **Board of Directors** (`rare_bloom`, Trick, epic): Four of a Kind permanently buffs its 4 cards +20 pips each
  - **The Go-to Gal** (`summit`, Trick, common): The highest-ranking card in each hand scores +(level x 2) pips.
  - **First Impressions** (`first_fruits`, Trick, rare): Each card in the first hand each level permanently gains +10 pips
  - **Quick Draw** (`quick_draw`, Trick, common): Hands played within 3 seconds of the previous hand remove 25% of your Focus and add +1 to your Focus Limit (max +10). When max bonus is reached, +6 to sell value. If sold, keep half the bonus you've reached
  - **The Hummingbird** (`hummingbird`, Trick, rare): Scales +3 mult every time the clock is paused or rewound this run
  - **Hourglass** (`hourglass`, Trick, rare): Each time the clock passes a 60s mark: 50% chance a random card on the grid gains +1 replay (permanent buff)
  - **Matrix Management** (`rowcol_perm_double`, Trick, epic): Cards scored at the intersection of a row effect and a column effect permanently gain +6 mult
  - **Feng Shui** (`feng_shui`, Trick, epic): Scales +3 pips every time you score a hand with a row or column effect
  - **Expense Account** (`expense_account`, Trick, epic): Each hand scores +1 mult for every credit gained or spent this level and last.
  - **Firesale** (`fire_sale`, Trick, rare): Scales +0.25 mult for every credit lost or spent.
  - **401** (`four_oh_one`, Trick, rare): Scales ×0.2 mult or ×0.2 pips, at random, every time you sell a Trick, Knack or Sleight.
  - **Middle Man** (`middle_man`, Trick, rare): Scales +3 mult every time you gain or lose credits during play
  - **inflation** (`rising_tide`, Trick, rare): Scales +5 mult x the quarter every time you pass a level
  - **Compound** (`compound_mult`, Trick, common): Scales +0.4 mult every time you play a hand
  - **Pé-de-Meia** (`acorns`, Trick, rare): Scales +0.025 Focus every time a card scores, starting at +0; adds its whole-number Focus each hand
  - **Nickel Saved** (`fives_discard`, Trick, rare): Scales +5 pips every time you discard or play a 5
  - **Cloud Nine** (`nines_mult`, Trick, epic): Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. When no 9s are left, this trick deletes itself
  - **To The Nines** (`tens_mult`, Trick, rare): Scales +3 mult every time you discard or play a 9
  - **D6** (`sixes_perm`, Trick, epic): Every 6th card scored permanently gains a random +6–18 pips or mult
  - **Middle Management** (`fours_perm`, Trick, common): 4-card hands permanently give the 4th card +16 pips
  - **Royal Favour** (`queens_upgrade`, Trick, epic): Scoring a card adjacent to a Queen permanently increases that card's rank (after it scores). Queens are automatically discarded after they've been on the grid for 30 seconds
  - **Aceimilation** (`aces_absorb`, Trick, legendary): When an Ace scores, 50% chance to permanently remove one random unscoring card and add its buffs to the Ace (once per hand)
  - **Monopoly** (`monopoly`, Trick, legendary): When a 15 or a 20 scores, one random adjacent card is forgotten and its bonuses added to it (once per hand)
  - **More Better** (`more_better`, Trick, rare): Scales +12 mult every time you select 3+ tiles on a Balance Sheet
  - **Wild Side** (`wild_side`, Trick, common): Scales +6 mult every time you take a negative reward tile
  - **Expansion** (`expanse`, Trick, common): Each time you hit your Focus Limit, increase it by 1 (max +10), then lose half your Focus. When max bonus is reached, +6 to sell value. If sold, keep half the bonus you've reached
  - **UVP** (`heartwood`, Trick, epic): When scored, the center-most card gains +10 pips & +10 mult
  - **the little guys** (`little_guys`, Trick, rare): A 5-card hand with no face cards increases your Focus Limit by 1 (max +15)
  - **生きがい** (`wellspring`, Trick, common): Scales +1 mult for every 10 Focus made this run
  - **Wait Four It** (`wait_four_it`, Trick, rare): 4-card hands permanently buff their 4th card with a 2s pause (cannot stack from this source)
  - **Relentless** (`relentless`, Trick, legendary): Scales +x0.1 mult every time a spade scores. That amount drops by 0.01 for each spade scored, never under 0.01, and resets to x0.1 each new level (replays count). Each spade scores x mult equal to the total
  - **Wait For Iiiit** (`wait_for_it`, Knack, epic): Each negative reward tile taken this run gives every scored card a +3% chance to replay. In Flow: each level-up that pays a single reward gives +5% instead, Luck aside
  - **改善** (`life_lessons`, Knack, rare): Each level you complete increases your Focus Limit by 1
  - **The Vulture** (`vulture`, Knack, epic): Cards discarded during a level’s first pause permanently gain a 3s pause (cannot stack from this source)
  - **Swap Shop** (`extra_swaps`, Knack, common): Start each level with +2 extra swaps. After each boss you beat, 60% chance it gives 1 more.
  - **Harvest** (`extra_discards`, Knack, common): Start each level with +2 extra discards. After each boss you beat, 60% chance it gives 1 more.
  - **Hallmark** (`hallmark`, Knack, rare): Once a level a card on the board is marked. Score it and it takes a random buff: +25 mult, +25 pips, an extra replay, rewind the clock 3s, pause the clock for 3s, or a trick primed or forced.
  - **Morning Brew** (`charged_card`, Knack, rare): Double-tap the Focus bar: spend 10 Focus and the first card of your next hand takes a random buff. Replaces the Reserve.
  - **Curator** (`curator`, Knack, rare): +1 Trick Limit. After each boss you beat, 60% chance it gives 1 more.
  - **Shady Stimulants** (`shady_stimulants`, Knack, rare): Every negative reward tile you take raises your Focus Limit by 1.
  - **Core Memories** (`core_memories`, Knack, rare): Each Event you attend raises your Focus Limit by 2.
  - **Pivot!** (`pivot`, Sleight, common, passive, 3 charges): Cards touching Pivot swap for free. Swap two of its neighbours together and both gain +20 permanent mult, then Pivot leaves the board. (3 charges)
  - **Naturalist** (`the_naturalist`, Sleight, epic, on_play, no charge limit): Play this: each other scored card in the hand permanently gains +10 pips.
  - **Bomb** (`the_bomb`, Sleight, epic, on_discard, 3 charges): Discard this: every card on the grid permanently gains +3 pips, then every card on the grid is discarded with it, Sleights, curse cards and War stones too. (3 charges)
  - **Catalyst** (`the_catalyst`, Sleight, rare, on_swap, 6 charges): When swapped, the card it swaps with permanently gains +20 mult and +20 pips. Costs 10 seconds. (6 charges)
  - **Whetstone** (`whetstone`, Sleight, epic, passive, no charge limit): Whenever an adjacent card is played, swapped or discarded, Whetstone gains +2 mult permanently. Hands that score a card adjacent to Whetstone score that mult. Discards itself after 90s on the board.
  - **Theta** (`capacitor`, Sleight, common, on_discard, 5 charges): Every 10 seconds this stays on the grid, adds +1 credit to its bonus. Discard it to receive the bonus. Discard only. (5 charges)
  - **Nest Egg** (`nest_egg`, Sleight, rare, passive, no charge limit): Each time it is drawn, it sells for 5 more. While it is on the grid, selling a Trick or Knack mid-level pays 35% more. Inert: it cannot be swapped or discarded, only played.
- Fused Tricks tagged `scaling`:
  - **To the Clouds** (`to_the_clouds`, fused Trick, epic): Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. Scales +3 more mult every time you discard or play a 9. When no 9s are left, this trick deletes itself
  - **Natural 20** (`natural_20`, fused Trick, epic): Each 4, 6, 8, 10 and Queen scores a random +1–20 pips and +1–20 mult, each plus a random 1–6. Every 6th card scored permanently gains a random +6–18 pips or mult, and every 20th a random +1–20
  - **Working Class** (`working_class`, fused Trick, epic): Each club scored this level adds more and more pips: doubles each time, starting at 1; score +4 mult for every swapped or discarded card this game
- The wording rule for a growing Trick (r846 to r849): it leads with "Scales +N every time X", and its tooltip leads with the current amount ("(now +4.2 mult) ..."). Source: CLAUDE.md r846, r848
- What reads or accelerates CARD buffs: Overachiever (epic Knack) "Buffs your cards gain are twice as strong. Upgrading this makes every buff your cards hold 25% stronger; the 5th upgrade doubles them."; Portfolio "Score ×1 mult, +×0.25 for every card on the grid with a buff"; Equity Experience "Cards add their pip value to mult"; Straight Shot "5-card hands played in a straight line add every card's pip value (including buffs) to mult"; Aceimilation and Monopoly move another card's buffs onto the scoring card; the Scavenger card state "swallows a neighbour's buffs"; Photocopier and BOGO copy a card "buffs and all"; Attention to Detail (Precision's start-only Knack) "Tricks that pay for a card's rank, suit, buffs or position pay 50% more". Source: js/data/tricks.js; js/data/knacks.js; js/data/sleights.js; js/card-states.js
- QRL caps card buffs at N working KINDS per card in quarter N. A rewind buff is 2s at most, once per source. Source: js/qrl.js; CLAUDE.md r859
- What reads or accelerates TRICK counters: nothing found. The nearest things are generic: a Trick upgrade (ladders raise a scaler's rate), a prime or forced trigger (repeats the Trick's payout that hand), and the fusion carry rule ("a scaling part brings HALF its earned bonus along as a flat bonus, and a quarter of what it had counted keeps counting at the fused rate"). Source: js/improve.js; INSEPARABLE.md; js/data/inseparable.js
- The game-wide scaler is **Natural Scaling ("double scaling")**: every 15 plays of a hand FAMILY (set, run, flush; counted for the whole run, never reset) each card in a hand of that family pays +2 mult and, separately, +1 pip (`NS2_DEFAULT = { multEvery: 15, pipsEvery: 15, pipsPer: 1, multStep: 2 }`). A same-suit run credits both families' counts and takes the better family's step, not the sum. Measured share of a bot's score: 2x at the Q1 review, 8x at Q4. Source: js/natural-scaling.js; MILESTONES.md 3d; CLAUDE.md r554, r598
- Upgrades are the other run-long scaler: Tricks v1 to v5 (4 upgrades since r908), Sleights and Knacks still v1 to v6. MILESTONES 8e: "Improving the Tricks is the strongest single lever the bot can use: two improvements on each of four Tricks is x2.7 at 9s". Source: CLAUDE.md r908; MILESTONES.md 8e
- TRICK_AUDIT's view of scaler rates at r804: Compound was "the slowest scaler in the game" (+0.1 a hand; now common at +0.4), 生きがい "the slowest rare scaler" (now +1 per 10 Focus, common), Matrix Management +2 (now +6). Source: TRICK_AUDIT.md; CLAUDE.md r817, r919

### Inferences
- What each Trick scaler counts (from the sentences): hands played (Compound); cards scored (Pé-de-Meia, D6); levels passed (inflation x the quarter, The Go-to Gal reads the level, 改善); credits moved (Middle Man, Firesale, Expense Account); things sold (401); a rank discarded or played (Nickel Saved 5s, To The Nines 9s, Cloud Nine 9s then 3s and 6s); pauses and rewinds (The Hummingbird); Focus made (生きがい); spades scored (Relentless); hands with a line effect (Feng Shui); negative tiles taken (Wild Side, Wait For Iiiit, Shady Stimulants); Balance Sheet selections of 3+ (More Better); events attended (Core Memories); bosses beaten (Swap Shop, Harvest, Curator).
- Because every scaler is flat-additive on its own counter and none reads another, two scalers in one tray do not interact beyond adding up; the "scaler build" the owner describes (double scaling instances, a Trick that scales off other scalers) has no existing piece to extend except Overachiever's pattern for card buffs.
- R&D is the department whose offer lean is the `scaling` tag and whose R&R perk is permaprime, so the Schedule already has a hook for a scaling-themed quarter.

### Gaps
- No per-scaler measurement of typical end-of-run values was found newer than TRICK_AUDIT (r804) and the r622 audit file in tools/sim/out.

## Key question 4: Stock (swaps and discards)

### Takeaway
Stock is the best-supplied resource and the least rewarded: 17 Knacks grant or cheapen swaps and discards, but only two entities pay for HOLDING stock (Hyperphagia, Downsizing) and only a handful pay for spending it (Paper Trail, Waste Specialist, the rank-discard scalers). The sim measured +1 swap or discard as worth nothing to a bot, and the owner has no "careful stock management" payoff beyond those.

### Cited Findings
- Base rules: Swap Limit 4 and Discard Limit 4 at the start, max 8 (`LIMITS_DEF`). "STOCK is the swaps and discards left this level." Time cost of a swap / discard is by difficulty tier: 0s / 0s at INTERN, 3s / 5s at ENTRY LEVEL, 5s / 7s from tier 5; a discard is one flat charge whatever the count. Source: js/limits.js; CLAUDE.md r875, r727, r728, r740
- Leftover stock: Classic pays an Unspent payout line ("interest and unused stock are capped at 10", Gross Pay lifts both); on the Schedule and in Flow leftover swaps and discards are the next pick's free rerolls (SWAP key = reroll reward type, DISCARD key = reroll options). Source: CLAUDE.md r441, r797, r799
- Fodder (card buff): "swapping or discarding it, or a card beside it, costs no time and no stock". Source: js/flow-rewards.js; CLAUDE.md r567, r841
- Every live entity that grants, spends, costs or scales off swaps, discards or stock (41: 10 Tricks, 22 Knacks, 9 Sleights; tag `stock`, WHEN `swap` or `discard`, or a sentence naming swaps + discards held), exact sentences:
  - **Release Valve** (`release_valve`, Trick, common): Each time you hit your Focus Limit, gain +1 swap and +1 discard and lose 16 Focus.
  - **Hyperphagia** (`magpie`, Trick, epic): Each hand rewinds the clock 1s for every 2 swaps + discards you hold
  - **Type A** (`starling`, Trick, rare): Every 2nd hand of an unbroken streak grants +1 discard
  - **Lucky Sevens** (`lucky_sevens`, Trick, rare): +5 Focus for each 7 scored or discarded
  - **Nickel Saved** (`fives_discard`, Trick, rare): Scales +5 pips every time you discard or play a 5
  - **To The Nines** (`tens_mult`, Trick, rare): Scales +3 mult every time you discard or play a 9
  - **Waste Specialist** (`discard_pips`, Trick, common): +4 mult per card discarded this level
  - **Downsizing** (`cull`, Trick, common): Discarding or swapping adds +2 Focus per 2 remaining swaps and discards
  - **Paper Trail** (`landfill`, Trick, epic): Score +1 mult for every swapped or discarded card this game
  - **Severance Package** (`severance_package`, Trick, legendary): Double-tap a curse card or a stone: spend 1 swap and 1 discard to discard it.
  - **Burn the Books** (`five_fodder`, Knack, common): Discarding a valid hand grants the hand size in credits
  - **The Vulture** (`vulture`, Knack, epic): Cards discarded during a level’s first pause permanently gain a 3s pause (cannot stack from this source)
  - **Well-Rounded** (`mockingbird`, Knack, rare): Every 4 hands you play without a same-type streak grants +1 swap and +1 discard
  - **Politicians** (`free_swaps`, Knack, common): Swapping cards costs no time.
  - **Decisiveness** (`free_discards`, Knack, common): Discarding costs no time.
  - **Steady Hand** (`steady_hand`, Knack, common): Swaps no longer count against the Swap Limit, but cost 2x the time.
  - **Spoiled** (`hoarder`, Knack, common): Discards no longer count against the Discard Limit, but cost 2x the time.
  - **Lucky Seven** (`lucky_seven`, Knack, common): Every 7th hand played gives +1 swap.
  - **Swap Shop** (`extra_swaps`, Knack, common): Start each level with +2 extra swaps. After each boss you beat, 60% chance it gives 1 more.
  - **Harvest** (`extra_discards`, Knack, common): Start each level with +2 extra discards. After each boss you beat, 60% chance it gives 1 more.
  - **Pack Rat** (`carry_swaps`, Knack, common): Unused swaps carry over to the next level (max 8).
  - **Collector** (`carry_discards`, Knack, common): Unused discards carry over to the next level (max 8).
  - **Jeitinho** (`free_range_t`, Knack, rare): Can swap any two non-adjacent cards. When taken, sets your Swap Limit to 2.
  - **Turnover** (`turnover`, Knack, rare): Any card you leave alone for 45 seconds becomes Fodder until it leaves the board: swapping or discarding it, or a card beside it, costs no time and no stock.
  - **Free Hand** (`free_hand`, Knack, rare): Double-tap the Focus bar: spend 10 Focus and swaps and discards cost no time and no stock for 20 seconds. Replaces the Reserve.
  - **Down and Back In** (`down_and_back_in`, Knack, common): Discarding a card of the grid’s highest rank grants +2 discards or +2 swaps (alternating) and +5 credits.
  - **Scavenger** (`scavenger`, Knack, common): Whenever a curse lifts, gain +10 coins and +1 discard next level.
  - **Martyr** (`martyr`, Knack, common): Discarding a non-discard Sleight restores 1 charge to all Sleights on the grid.
  - **Tempo** (`tempo`, Knack, rare): When acquired, sets your Swap Limit and Discard Limit to 2. Every 15 seconds, gain 1 back - alternating swap, then discard.
  - **जुगाड़** (`jury_rig`, Knack, rare): Swapping or discarding a card adjacent to a Sleight has a 50% chance to restore 1 charge to it. Rolls separately for each adjacent Sleight.
  - **Hedge Fund** (`hedge_fund`, Knack, rare): Clearing a level without a swap pays 10% of the credits you hold.
  - **Wanderer** (`the_wanderer_k`, Knack, rare, role-change only): You may swap any two cards regardless of position.
  - **Pivot!** (`pivot`, Sleight, common, passive, 3 charges): Cards touching Pivot swap for free. Swap two of its neighbours together and both gain +20 permanent mult, then Pivot leaves the board. (3 charges)
  - **Bellhop** (`bellhop`, Sleight, common, on_play, 5 charges): Play this: gain +2 swaps and +2 discards. (5 charges)
  - **Procrastinate** (`procrastinate`, Sleight, rare, on_discard, 5 charges): Discard this: the 8 cards around it go with it, costing no time. Counts as 2 discards for Tricks and Knacks. (5 charges)
  - **Shredder** (`shredder`, Sleight, rare, on_discard, 3 charges): Discard this: deletes 1 of the cards discarded with it, for good. (3 charges)
  - **Wanderer** (`the_wanderer`, Sleight, rare, passive, 5 charges): While on grid: allows any two cards to be swapped regardless of position. (5 charges)
  - **Logistics Assistant** (`logistics_assistant`, Sleight, epic, double_tap, 12 charges): Double-tap: finds swaps that make a playable hand and makes them one by one, left to right, for free. Each swap spends a charge. Then it discards itself. (12 charges)
  - **Whetstone** (`whetstone`, Sleight, epic, passive, no charge limit): Whenever an adjacent card is played, swapped or discarded, Whetstone gains +2 mult permanently. Hands that score a card adjacent to Whetstone score that mult. Discards itself after 90s on the board.
  - **Identity Crisis** (`identity_crisis`, Sleight, rare, on_swap, 5 charges): Swap it with a card: 30% chance that card gains a second rank one above its own, a second suit, or both. (5 charges)
  - **Recycler** (`recycler`, Sleight, rare, passive, 6 charges): Scoring the hand named on its face next to this makes your next 3 swaps or discards free (no time or stock cost). Then it discards itself. (6 charges)
- Fused: 
  - **To the Clouds** (`to_the_clouds`, fused Trick, epic): Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. Scales +3 more mult every time you discard or play a 9. When no 9s are left, this trick deletes itself
  - **Working Class** (`working_class`, fused Trick, epic): Each club scored this level adds more and more pips: doubles each time, starting at 1; score +4 mult for every swapped or discarded card this game
- Systems that tax stock: boss THE MICROMANAGER (every swap and discard multiplies later hands' mult by 0.85), THE RATCHET (+5% quota per use), Famine (a curse card that takes stock, time, a Trick or the Sleights on the grid), the Reshuffle card (costs 20s now and 20s off the Time Limit when the deck runs dry). Source: CLAUDE.md r913, r723, r871
- Entities that reward NOT using stock: Eagle Eye ("+10 mult for every 5 seconds elapsed without using a swap"), Hedge Fund ("Clearing a level without a swap pays 10% of the credits you hold"), Employee of the Month (hands in a row with no swap or discard apply Focus again), Hyperphagia ("Each hand rewinds the clock 1s for every 2 swaps + discards you hold"), Last Swap ("End a level with exactly one swap left ..."). Source: js/data/tricks.js; js/data/knacks.js
- Measured: "+1 swap or +1 discard | x1.0" per unit in the build sweep; "Buffed cards, rows / columns, swaps / discards and Knacks read as nothing for this bot and that is the bot, not the game: it never builds a hand with a swap or a discard". Source: MILESTONES.md 8d
- Prior design: the Discard Furnace family (tax-removers Decisiveness + Spoiled = "unlimited discards at zero time", engine Downsizing + Cash Out, amplifier Waste Specialist + Nickel Saved, payoff Paper Trail) and the stock-to-time loop (Hyperphagia fed by Well-Rounded and Type A). "Tension: Magpie wants you to NOT spend swaps/discards, which fights normal board manipulation - a deliberate build-defining cost." Source: docs/archive/SYNERGY_COMBOS.md

### Inferences
- Two opposite stock builds exist in outline: "burn it" (free discards + per-discard payers) and "hoard it" (Hyperphagia, Eagle Eye, Hedge Fund, Employee of the Month). Each has one or two payers and no amplifier beyond Paper Trail's run-long count.
- Nothing converts stock into something else on demand except Severance Package (1 swap + 1 discard to remove a curse card or stone) and Last Swap; no entity costs stock as a price for a bonus.

### Gaps
- No measurement exists of how much stock a human spends a level; the recording mode (`index.html?record`) was built to capture this and no log is in the repository.

## Key question 5: Spawning and deck shaping

### Takeaway
The game has many ways to create, copy, delete and re-face cards (21 Sleights, 13 Tricks and 12 Knacks tagged `deck` or `board`, plus the deck editor, card states, packs and about ten events), and temp cards are a working system. But nothing counts cards dealt, drawn, spawned or temp cards made, and nothing pays for deck size, thinness or composition except Soul Mirror (copies of a rank in the deck) and Cloud Nine (its own 9s).

### Cited Findings
- Deck basics: 52 cards plus 4 wilds (56) by default; the board redeals every level; scored cards go to the played pile and are reshuffled at level-up; "There is still no mid-round reshuffle when the draw pile runs out (owner: running dry is a reason to take more cards)"; a dry deck deals a Reshuffle card. Source: CLAUDE.md (Key globals; r507; r518; r568; r871)
- **Temp cards**: "`_temp` on the card object ... It exists for this level only ... It IS a real card while it is there ... A temp copy carries the FACE and nothing else." `makeCardPermanent(card)` exists as a seam and "Nothing calls it today." Source: CARD_EFFECTS.md "Temp cards"; js/card-states.js
- Every live entity tagged `deck` or `board` (46: 13 Tricks, 12 Knacks, 21 Sleights), exact sentences:
  - **Board of Directors** (`rare_bloom`, Trick, epic): Four of a Kind permanently buffs its 4 cards +20 pips each
  - **First Impressions** (`first_fruits`, Trick, rare): Each card in the first hand each level permanently gains +10 pips
  - **Hourglass** (`hourglass`, Trick, rare): Each time the clock passes a 60s mark: 50% chance a random card on the grid gains +1 replay (permanent buff)
  - **Matrix Management** (`rowcol_perm_double`, Trick, epic): Cards scored at the intersection of a row effect and a column effect permanently gain +6 mult
  - **Cloud Nine** (`nines_mult`, Trick, epic): Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. When no 9s are left, this trick deletes itself
  - **D6** (`sixes_perm`, Trick, epic): Every 6th card scored permanently gains a random +6–18 pips or mult
  - **Middle Management** (`fours_perm`, Trick, common): 4-card hands permanently give the 4th card +16 pips
  - **Royal Favour** (`queens_upgrade`, Trick, epic): Scoring a card adjacent to a Queen permanently increases that card's rank (after it scores). Queens are automatically discarded after they've been on the grid for 30 seconds
  - **Aceimilation** (`aces_absorb`, Trick, legendary): When an Ace scores, 50% chance to permanently remove one random unscoring card and add its buffs to the Ace (once per hand)
  - **Monopoly** (`monopoly`, Trick, legendary): When a 15 or a 20 scores, one random adjacent card is forgotten and its bonuses added to it (once per hand)
  - **UVP** (`heartwood`, Trick, epic): When scored, the center-most card gains +10 pips & +10 mult
  - **Wait Four It** (`wait_four_it`, Trick, rare): 4-card hands permanently buff their 4th card with a 2s pause (cannot stack from this source)
  - **Severance Package** (`severance_package`, Trick, legendary): Double-tap a curse card or a stone: spend 1 swap and 1 discard to discard it.
  - **The Vulture** (`vulture`, Knack, epic): Cards discarded during a level’s first pause permanently gain a 3s pause (cannot stack from this source)
  - **Free Association** (`free_assoc`, Knack, rare): Tap cards in any order. They only have to be connected when you play or discard them.
  - **Hallmark** (`hallmark`, Knack, rare): Once a level a card on the board is marked. Score it and it takes a random buff: +25 mult, +25 pips, an extra replay, rewind the clock 3s, pause the clock for 3s, or a trick primed or forced.
  - **Morning Brew** (`charged_card`, Knack, rare): Double-tap the Focus bar: spend 10 Focus and the first card of your next hand takes a random buff. Replaces the Reserve.
  - **Shuffle Up** (`shuffle_up`, Knack, common): Double-tap the Focus bar: spend 10 Focus and every card on the board changes place. Replaces the Reserve.
  - **Finishing Touch** (`touch_up`, Knack, rare): If there are no buffed cards on the grid when you complete a level, 3 random cards on the grid take a buff: +pips or +mult.
  - **Trophy Case** (`trophy_case`, Knack, rare): Completed challenge cards turn into a random Sleight (common or rare) instead of paying their reward.
  - **Ambidextrous** (`ambidextrous`, Knack, rare): Every Sleight is dealt a rank and a suit. Sleights count as cards in a hand and do their thing when played. Sleights are twice as common in rewards
  - **Whiteout** (`whiteout`, Knack, rare): When you play a hand, if one more card touching it would make a better hand, that card is played too.
  - **Full Stack** (`full_stack`, Knack, common): Every other level, you get an extra card buff reward.
  - **Curio** (`curio`, Knack, rare): At the start of each level, a card of the last rank you scored joins your deck, in a random suit with a random buff.
  - **The Ringer** (`the_ringer_k`, Knack, epic, role-change only): A hand you submit pulls up to two more cards off the grid (from anywhere) when that makes a better hand. Ignores your Hand Limit.
  - **The Ringer** (`the_ringer`, Sleight, epic, passive, 10 charges): While on the grid, a hand you submit pulls an additional card off the grid (from anywhere) if doing so makes a better hand. Ignores your Hand Limit. Play only. Discards itself after 60 seconds. (10 charges)
  - **Fresh Start** (`dazed`, Sleight, rare, on_discard, no charge limit): When discarded, shuffles all cards on the grid into the deck and redeals. Costs 5 credits and 10s.
  - **Pivot!** (`pivot`, Sleight, common, passive, 3 charges): Cards touching Pivot swap for free. Swap two of its neighbours together and both gain +20 permanent mult, then Pivot leaves the board. (3 charges)
  - **Naturalist** (`the_naturalist`, Sleight, epic, on_play, no charge limit): Play this: each other scored card in the hand permanently gains +10 pips.
  - **Retake** (`retake`, Sleight, rare, on_play, 6 charges): Play this in a hand: it and the cards played with it go back into the deck instead of the played pile. (6 charges)
  - **Bomb** (`the_bomb`, Sleight, epic, on_discard, 3 charges): Discard this: every card on the grid permanently gains +3 pips, then every card on the grid is discarded with it, Sleights, curse cards and War stones too. (3 charges)
  - **Procrastinate** (`procrastinate`, Sleight, rare, on_discard, 5 charges): Discard this: the 8 cards around it go with it, costing no time. Counts as 2 discards for Tricks and Knacks. (5 charges)
  - **Shredder** (`shredder`, Sleight, rare, on_discard, 3 charges): Discard this: deletes 1 of the cards discarded with it, for good. (3 charges)
  - **Catalyst** (`the_catalyst`, Sleight, rare, on_swap, 6 charges): When swapped, the card it swaps with permanently gains +20 mult and +20 pips. Costs 10 seconds. (6 charges)
  - **Magnet** (`magnet`, Sleight, common, double_tap, 5 charges): Double-tap, then tap any card: pull every card of that rank in to replace the Magnet and the cards beside it (they are discarded). (5 charges)
  - **Photocopier** (`photocopier`, Sleight, rare, double_tap, 5 charges): Double-tap: picks an adjacent card at random and makes 3 temp copies of it, buffs and all. They replace cards in its row and the row below; any that do not fit go into the deck. (5 charges)
  - **Sequencer** (`sequencer`, Sleight, rare, double_tap, 5 charges): Double-tap: picks an adjacent card at random. 3 temp cards running up from its rank replace cards in its column and the next column over; any that do not fit go into the deck. (5 charges)
  - **Logistics Assistant** (`logistics_assistant`, Sleight, epic, double_tap, 12 charges): Double-tap: finds swaps that make a playable hand and makes them one by one, left to right, for free. Each swap spends a charge. Then it discards itself. (12 charges)
  - **Keeper** (`keeper`, Sleight, rare, double_tap, no charge limit): If on the grid, cards remain in place between levels instead of being redealt. Play only.
  - **Lockbox** (`lockbox`, Sleight, rare, double_tap, no charge limit): Double-tap: take out the cards you bought at the Card Market. Tap a card on the board to put one in its place; it joins your deck. Cards you do not place stay in the box. Discards itself after 90 seconds on the grid.
  - **Dealer's Choice** (`dealers_choice`, Sleight, common, double_tap, 3 charges): Double-tap: adds 3 temp cards to your hand (like the Reserve). Tap a cell to place a held card in that cell. (3 charges)
  - **BOGO** (`bogo`, Sleight, epic, double_tap, 3 charges): Double-tap: copies of a random card beside it replace cards in its row, one for every 15 credits you hold or one for each time you gained credits this level, whichever is more. The copies are temp. (3 charges)
  - **Franchised** (`franchised`, Sleight, rare, on_play, 4 charges): Play this in a hand: each other card in the hand has a 25% chance to become a copy of the first card selected. (4 charges)
  - **Bogart** (`bogart`, Sleight, common, passive, 4 charges): When it falls, each card it passes on its left and right has a 20% chance to become the suit of the card that was below it. Leaves the grid at the bottom row. (4 charges) Dragging.
  - **Corporate Ladder** (`corp_ladder`, Sleight, common, passive, 4 charges): When it falls, the cards it passes on either side are replaced with temp cards in ascending or descending ranks from the rank of the card that was below it, each +10 pips +10 mult. Leaves the grid at the bottom row. (4 charges) Dragging.
  - **Identity Crisis** (`identity_crisis`, Sleight, rare, on_swap, 5 charges): Swap it with a card: 30% chance that card gains a second rank one above its own, a second suit, or both. (5 charges)
- Fused:
  - **To the Clouds** (`to_the_clouds`, fused Trick, epic): Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. Scales +3 more mult every time you discard or play a 9. When no 9s are left, this trick deletes itself
  - **Natural 20** (`natural_20`, fused Trick, epic): Each 4, 6, 8, 10 and Queen scores a random +1–20 pips and +1–20 mult, each plus a random 1–6. Every 6th card scored permanently gains a random +6–18 pips or mult, and every 20th a random +1–20
- The **deck editor** (a Flow reward step and the source of most buff rolls): Suit Spread ("Up to 4 cards next to it change to its suit"), Rank Pull ("move one rank toward it"), Cut ("1-3 cards next to it leave the run for good"), Stamp ("1-3 cards next to it become copies of it"), Fodder, Pip Buff +25, Mult Buff +25, Focus Buff +1 to +2, Time Buff 1s or 2s, Replay Buff +1 to +2, xMult x1.5, xPips x1.5, Coin Buff +1 to +3, Second Suit, Second Rank. A buff the player aims lands 60% a card with one always landing. Source: js/flow-rewards.js `FLOWR_DECK_OPS`; CLAUDE.md r886
- **Card states** (bought at the State Change event; some held by Sleights): Backfill ("When this card leaves the board, a temp copy of it falls in behind. Stacks."), Eager ("Always in the opening deal of a level."), Dragging ("Never in the opening deal of a level."), Pinned ("Played, it stays in its cell."), Mentor, Fleeting ("Stays on the board for 30 seconds, then discards itself."), Deadline, Callback (sentence not captured), Review ("Play it for a 1 in 5 chance to upgrade a trick ..."), Scavenger, Roll Call ("Play it and every card of its rank on the board joins the hand ..."). Source: js/card-states.js
- **The Reserve** (the default double-tap on the Focus bar): spends 10 Focus for 3 fresh random temp cards, each 75% likely to carry one deck-editor buff; 5 Focus buys one more; placing one sends the old card to the back of the draw pile and "counts as nothing (no swap, no time, no hooks)". Source: js/data/balance.js `reserve`; CLAUDE.md r569
- Other card sources: card packs and suit packs (Crowns ♛ and Crescents ☾ as a 5th and 6th suit with their own chance effects), the shop's cards, Curio (a card a level), Trophy Case (challenge cards become Sleights), and events Card Market, Deck Trim, Clean Up, Card Upgrade (a buff that grows each time it scores), Rewire, State Change, Spin Class, Plinko, Pairs, Card Slots, Wild Cards ("Free your wilds, or double them."). Source: js/events-core.js `EVENT_META`; CLAUDE.md r709, r573
- **Counters**: `SAVE_VARS` holds no count of cards dealt, drawn, spawned or temp cards; a grep for such names found none. What the run does count: `handsPlayed`, cards scored and discarded (`cardsScoredTotal`, `cardsDiscardedTotal`), `swapsUsedGame`, pauses and rewinds (`pauseInstanceGame`, `rewindInstanceGame`), Focus made (`focusGenGame`), family plays (`nsFamPlays`), hand-type plays (`crHandPlays`), Trick triggers (`trickFireTotals`), credit flow (`moneyFlow`). Source: js/save.js; grep of js/*.js
- Measured: "15 buffed deck cards read as nothing (x0.9, noise): a deck-editor buff on a random card is one rung's worth on one of 52 cards ... If buffed cards are to be a lever a player can lean on, the values need to be bigger, the buffs need to land on cards the player plays (the Finishing Touch pattern: buff the board, not the deck), or the player needs a way to find them (Card Counter)." Since then the base buff went from about +10 to +25 (r804). Source: MILESTONES.md 8e; CLAUDE.md r804
- Protocols that already change the deck: Past Capacity (73 cards, no wilds, two extra suits), Letters (77 letter tiles, hands are words), Stacked (the whole deck on the board in stacks, nothing falls), Dexterous (Sleights are playing cards). Source: js/protocols.js

### Inferences
- Card creation today is always "replace cards on the board with temp cards near a Sleight" (Photocopier, Sequencer, BOGO, Corporate Ladder, Dealer's Choice, the Reserve) or "add one permanent card" (Curio, Cloud Nine, packs). No entity deals extra cards, widens the deal, or cares how many cards arrive, so a "spawner build" would be new ground with the temp-card plumbing already in place.
- Deck thinning exists (Cut, Shredder, Deck Trim, Clean Up, Aceimilation, Monopoly, Cloud Nine) but nothing rewards a small or uniform deck directly; the reward is indirect (the same hand comes round more often).
- The owner's idea of a slower baseline deal is not present in any form: the board refills every hole at once from the draw pile, and a dry deck is the only pacing limit.

### Gaps
- The Callback card state's sentence was not captured by my grep. Wanderer, Fresh Start and other Sleights have upgrade ladders that add spawning at higher versions (for example Retake's temp copy, Franchised's temp Sleight copy, Lockbox's temp cards); only v1 sentences are listed here.

## Key question 6: Hand size, hand types and families: small hands versus big hands

### Takeaway
The scoring core already pays big hands steeply (card n of a hand pays n mult, so 3 cards make 6 mult and 5 make 15, and the sim prices one Hand Limit step at x1.6), while Focus pays speed (a 6s-a-hand bot scores four times a 9s bot). Entities that name a size are spread thin over sizes 2, 3, 4 and 5 with no size getting a full kit, and Natural Scaling rewards repeating one family by counting plays, which again pays speed. The Precision protocol is the one existing "slow, long hands" rule set.

### Cited Findings
- **Card ladder** (the default scoring model): no base pips, base mult 0; "card n of the hand (scoring order ...) adds n mult every time it scores". Cards are numbered in the order picked. Totals before replays: 3 cards 6, 4 cards 10, 5 cards 15, 6 cards 21, 7 cards 28 (`k * (k + 1) / 2`). Level growth of base pips is off. Source: js/focus-config.js `handCardLadder`, `handLadderTotal`; CLAUDE.md r547, r553
- **Hand Limit**: base 3, max 9. Hands of 6 and 7 cards exist (Run of 6, Run of 7, Flush of 6 ...). One spare kicker is allowed and billed; more refuse the hand unless Tagalong / Pip In. Source: js/limits.js; js/hand-detect.js; CLAUDE.md r652
- **Layers**: a hand is a rank partition plus an all-or-nothing flush overlay; "Cards in two components replay", so a same-suit run scores every card twice (5 6 7 8 9 of hearts 525 -> 2,100 at r799). Source: CLAUDE.md (Scoring); r799
- **Natural Scaling** rewards repeating a FAMILY: see key question 3. "It counts hands, so it pays speed twice. A 6s player plays twice the hands of a 12s player, so earns Focus AND climbs the ladder twice as fast." Owner's answer (r725): it "stays family based ... and stays a count of hands played: fast play earns Focus and climbs the ladder, both on purpose." Source: MILESTONES.md 3d, 8
- **Focus rewards speed and, weakly, size.** A hand's own Focus is `HAND_FOCUS`: Pair 1, Two Pair 2, Run of 3 2, Run of 4 3, Straight 4, Flush of 3 1, Flush of 4 1, Flush 3, Three of a Kind 3, Full House 4, Four of a Kind 6, Run of 6 6, Run of 7 8, Flush of 6 4, Flush of 7 5. The speed bonus is `max(0, 12 - 1.5 x seconds since the last hand)`, so +12 at 0s and nothing from 8s; Pair, Flush of 3 and Flush of 4 earn half of it; a level's first hand earns none. Source: js/focus-config.js; js/play-hand.js `generateHandFocus`; CLAUDE.md r789
- Measured: one 3-minute level, no Tricks: "6 [seconds a hand] | 29 hands | Focus x2.3 | 5,900"; "9 | 20 | x1.0 | 1,400"; "12 | 15 | x1.0 | 1,100". "The Focus speed bonus stops at 8s a hand, so a 9s player plays at Focus x1 and scores a quarter of a 6s player. No single Trick comes close to this effect." Source: MILESTONES.md 3a
- Measured: "Selection Size +1 (to 4, to 5) | x1.6" per unit; "Selection Size is the hidden third [lever]: two steps of it are worth four Tricks, because under the card ladder the 4th and 5th card pay 4 and 5 mult each." Source: MILESTONES.md 8d
- **Precision protocol** (existing "slow, big hands" variant): "the speed bonus is half the formula's 0-second figure, flat for 10s, then fades to 0 over 20s"; a hand's own Focus is +2 unless a Pair, and -2 for every card its length is short of the Hand Limit (a hand loses at most 5 Focus); it starts with Meditation, +2 swaps, +2 discards, +1 column and a longer clock (Flow's quarter +2:00, the Schedule's levels +1:00), and with Attention to Detail. Its unlock Knack is Measure Twice ("The speed bonus is half as strong, but stays the same for 10 seconds after a hand, then fades over 20 seconds"). Source: js/protocols.js `PRECISION`, `handFocusValue`, `precisionSpeedBonus`; CLAUDE.md r748, r749
- Entities that name a hand FAMILY or a hand TYPE (tags run, set, flush, named; 31: 26 Tricks, 1 Knacks, 4 Sleights), exact sentences:
  - **Express Lane** (`overgrowth`, Trick, common): Runs score +15 pips per card
  - **Climb the Ladder** (`long_road`, Trick, common): Runs score +10 mult per card
  - **Baby Steps** (`river_run`, Trick, rare): Runs add +1 Focus per card
  - **Chain of Command** (`correct_run`, Trick, rare): Runs played in correct sequential order score one of the following: +80 pips, +20 mult, +10 Focus
  - **Growth curve** (`tide_table`, Trick, epic): Runs score ×1.5 mult, +×0.5 per Run scored this level
  - **Better Bigger** (`undertow`, Trick, epic): Runs score ×2 pips, +×0.5 per card beyond 3
  - **One Twain** (`high_water`, Trick, epic): Sets pause the clock for 1s for each Set played this level
  - **Esprit de Corps** (`kindred`, Trick, rare): Sets score +20 mult per card in the largest set
  - **Partnered** (`double_bloom`, Trick, epic): Hands containing a pair (pair, 2 pair, full house) score ×2 mult
  - **Twynergy** (`high_pair`, Trick, common): Hands containing a pair and a 2 or 4 add +1 Focus per card
  - **Board of Directors** (`rare_bloom`, Trick, epic): Four of a Kind permanently buffs its 4 cards +20 pips each
  - **Booked** (`full_house_streak`, Trick, epic): Full Houses score +15 Focus
  - **Joint Venture** (`pair_pips`, Trick, common): Two Pair scores ×2 pips
  - **Água mole, pedra dura** (`two_pair_mult`, Trick, epic): Play 3 hands with a pair within 30s to add +14 Focus
  - **Director's Cut** (`richter`, Trick, epic): Four of a Kind scores ×3 mult and +10 Focus
  - **Enriched** (`enriched`, Trick, common): Flushes score +100 pips
  - **Vestir a Camisa** (`tidal_force`, Trick, common): Flushes score +15 mult per card
  - **Company Time** (`deluge`, Trick, rare): A 5-card Flush rewinds the clock 5s
  - **Undue Influence** (`undue_influence`, Trick, epic): A Set containing a face card grants credits equal to the number of Set hands you have played this level
  - **Cringe On** (`encore`, Trick, common): Odd-ranked cards in a set replay once
  - **Semi-Dependable** (`shaky_foundation`, Trick, common): Every other Set scores +18 mult
  - **Corporate Culture** (`critical`, Trick, epic): Flush type hands score x3.5 mult
  - **Twinners** (`twinners`, Trick, epic): Set type hands score x2 pips
  - **Marathon** (`marathon`, Trick, epic): Run type hands apply the Focus multiplier one extra time
  - **Please Hold** (`dam_holding`, Trick, rare): Runs pause the clock for 3s
  - **Upswing** (`wave_amp`, Trick, common): Consecutively played Runs score +15 pips × the streak count
  - **Short Suit** (`short_suit`, Knack, rare): Flush of 3 and Flush of 4 become scorable hands.
  - **Warehouse** (`warehouse`, Sleight, common, wildcard, 5 charges): Play this: counts as 2 cards of any suit for the purpose of completing a flush. Has no rank. (5 charges)
  - **Sandbagger** (`sandbag`, Sleight, rare, on_discard, 3 charges): Discard this with a pair to rewind the clock by that pair’s rank in seconds, +50% more time for every additional member of the set. (3 charges)
  - **Sequencer** (`sequencer`, Sleight, rare, double_tap, 5 charges): Double-tap: picks an adjacent card at random. 3 temp cards running up from its rank replace cards in its column and the next column over; any that do not fit go into the deck. (5 charges)
  - **Corporate Ladder** (`corp_ladder`, Sleight, common, passive, 4 charges): When it falls, the cards it passes on either side are replaced with temp cards in ascending or descending ranks from the rank of the card that was below it, each +10 pips +10 mult. Leaves the grid at the bottom row. (4 charges) Dragging.
- Entities that name a hand SIZE (tag `size`; 20: 15 Tricks, 4 Knacks, 1 Sleights), exact sentences:
  - **Better Bigger** (`undertow`, Trick, epic): Runs score ×2 pips, +×0.5 per card beyond 3
  - **Agile** (`light_touch`, Trick, common): 2-card hands score +30 mult
  - **Full Load** (`heavy_hand`, Trick, rare): 5-card hands score +20 pips per card
  - **Crossroads** (`shape_cross`, Trick, rare): A 5 card + shaped hand adds +25 Focus and +25 mult
  - **Straight Shot** (`shape_line`, Trick, rare): 5-card hands played in a straight line add every card's pip value (including buffs) to mult
  - **Giving 110%** (`full_effort`, Trick, epic): Hands score x3 mult. Drops x0.25 every time you play a hand with fewer cards than your Hand Limit, never under x1
  - **Middle Management** (`fours_perm`, Trick, common): 4-card hands permanently give the 4th card +16 pips
  - **Five Stack** (`five_stack`, Trick, legendary): Each card in a 5-card hand scores +25 pips, +20 mult, and +1 Focus
  - **the little guys** (`little_guys`, Trick, rare): A 5-card hand with no face cards increases your Focus Limit by 1 (max +15)
  - **Five Second Rule** (`five_second`, Trick, rare): 5-card hands pause the clock for 5s
  - **3rd Down** (`third_down`, Trick, rare): 3-card hands add +5 Focus
  - **Ready, Set, Go** (`ready_set_go`, Trick, common): A 3-card hand containing a 3, 6 or 9 scores +18 mult
  - **Four Eyes** (`four_eyes`, Trick, common): 4-card hands score +24 mult
  - **Four Times a Zombie** (`four_horseman`, Trick, epic): 4-card hands grant a random bonus: +40 pips, +40 mult, +13 Focus, or pause the clock for 8s
  - **Wait Four It** (`wait_four_it`, Trick, rare): 4-card hands permanently buff their 4th card with a 2s pause (cannot stack from this source)
  - **Frugality** (`short_change`, Knack, common): Each hand you play with fewer cards than your Hand Limit earns 1 credit.
  - **Short Suit** (`short_suit`, Knack, rare): Flush of 3 and Flush of 4 become scorable hands.
  - **Three's a Crowd** (`threes_crowd_k`, Knack, rare): Hands count as 1 card bigger than they are for your entities: a Pair is a 3-card hand, Two Pair a 5-card hand. Cards carried along do not count. Natural Scaling is unaffected.
  - **Whiteout** (`whiteout`, Knack, rare): When you play a hand, if one more card touching it would make a better hand, that card is played too.
  - **Rewind** (`rewind`, Sleight, rare, on_play, 5 charges): Play this in a hand to rewind the clock 2s for each card in the hand, this Sleight included. (5 charges)
- Streak entities (tag `streak`; 9: 6 Tricks, 3 Knacks, 0 Sleights), exact sentences:
  - **Type A** (`starling`, Trick, rare): Every 2nd hand of an unbroken streak grants +1 discard
  - **Tried and True** (`kindling`, Trick, common): Same-hand streaks score +8 mult × the streak count
  - **加油** (`wildfire`, Trick, rare): Reaching a hand-type streak of 3 adds +5 Focus
  - **Same Old** (`echo_hand`, Trick, common): Same-hand streaks of 3 or more replay each card
  - **Employee of the Month** (`employee_month`, Trick, epic): Every hand played in a row with no swap or discard applies the Focus multiplier one more time: the 2nd hand twice, the 3rd 3 times, and so on. Starts over each level.
  - **Upswing** (`wave_amp`, Trick, common): Consecutively played Runs score +15 pips × the streak count
  - **Well-Rounded** (`mockingbird`, Knack, rare): Every 4 hands you play without a same-type streak grants +1 swap and +1 discard
  - **Consistency** (`combo_keeper`, Knack, rare): Streaks survive one non-streak hand. Re-arms after 2 streak hands.
  - **Syncopation** (`syncopation`, Knack, rare): Playing a hand of a different family than your previous hand pauses the clock for 3s.
- Fused Tricks on these axes:
  - **Hurricane** (`hurricane`, fused Trick, epic): Runs score +20 pips and +10 mult per card
  - **Riptide** (`riptide`, fused Trick, epic): Runs score ×1.25 mult, +×0.5 per Run scored this level, and ×2 pips, +×0.5 per card beyond 3
  - **Flood** (`flood`, fused Trick, epic): Runs pause the clock for 3s; Sets pause the clock for 1s for each Set played this level
- The count the owner already saw: "Of 175 live Tricks: 13 are tagged for sets, 9 for runs, 4 for flushes, 14 for hand size, and 136 for none of those." Owner's rule from that pass: "no legendary Trick ever names a single hand type (legendaries are for families); new named-hand Tricks are rare or epic and generic." Source: MILESTONES.md 3f, 8
- Undecided: six and seven card hands. The owner's lean is "every standalone sub-hand of 4+ cards counts"; the doc's math shows that explodes (a typical 7-card hand has 14 layers) and recommends "rule (b) with a cap of 3". Source: MILESTONES.md 8b

### Inferences
- SMALL-hand rewards today: Agile (2-card hands +30 mult), the pair-named Tricks (Partnered x2 mult, Joint Venture x2 pips on Two Pair, Twynergy, Água mole), 3rd Down and Ready, Set, Go (3 cards), 3rd Time's a Charm (the 3rd card), Frugality (1 credit for a hand under the Hand Limit), Three's a Crowd (hands count one card bigger), Short Suit (Flush of 3 and 4), and the Focus speed bonus itself (small hands are found faster). Against them: Pair and short flushes earn half the speed bonus and the lowest hand Focus.
- BIG-hand rewards today: the card ladder, Full Load, Five Stack (legendary), Five Second Rule, the little guys, Crossroads, Straight Shot, Company Time (5-card Flush), Better Bigger (per card beyond 3), Giving 110% (x3 mult that decays whenever you play under the Hand Limit), Metronome (names a hand that takes the whole Hand Limit), Rewind (2s per card), and Precision.
- 4-card hands have four Tricks (Four Eyes, Four Times a Zombie, Wait Four It, Middle Management) and no fusion or amplifier; INSEPARABLE.md lists "Four Eyes + Four Horse-man (4-card hands), Five Stack + Five Second Rule (5-card hands)" as pairs "worth a look", not built.
- The two things that decide a run's score (speed through Focus, size through the ladder) are both base rules, not builds: no entity changes which one you lean on except the Precision protocol and Giving 110%. A "play slowly, only big hands" build has Precision's rule to copy; a "small hands only" build has no rule that makes staying at Hand Limit 3 or 4 a choice (every Hand Limit raise is strictly good under the ladder).
- The `named` and flush Tricks are dead weight until the Hand Limit reaches the hand (MILESTONES: four flush Tricks scored x0.16 of random for the bot); the offer system halves their weight when unplayable (`OFFER_NEED_W.unplayable` 50%).

### Gaps
- No data on how real players split their hands by size; the record mode logs are not in the repository.
- Whether the 6 / 7 card layer rule was ever decided is not recorded in CLAUDE.md after r725; today's rule is the component partition plus the flush overlay.

## Key question 7: Focus

### Takeaway
Focus is a 0-to-limit meter that multiplies every hand: x1 until 10 Focus, then +0.1 per point (x3 at the base limit of 30; Flow starts at 20, so x2), losing a point every 2 seconds. Sixty-one live entities make, cap, spend, convert or read it, including five Focus Knacks that already swap what a double-tap on the Focus bar does. It is the most developed "resource with spenders" in the game, and FOCUS_IDEAS.md holds a set of unbuilt modes that re-purpose it (FATE, Payout, Focus-as-currency, Prestige).

### Cited Findings
- **Multiplier**: `focusMultiplier() = 1 + max(0, focusNodes - focusMultStartNodes) * focusMultPerNode`, with start 10 and 0.1 per node. Score is `pips * mult`, then x Focus; "There is no x SCORE step." Source: js/focus-config.js; CLAUDE.md (Scoring)
- **Limit**: Focus Limit base 30, max 60, step 3 (`LIMITS_DEF`); Flow's base is `FLOW_FOCUS_CAP` 20 plus raises; hard cap 100. Source: js/limits.js; js/flow-mode.js; js/focus-config.js
- **Decay**: one point every `focusDecayBaseMs` 2000ms; it holds 2 extra ticks on a whole multiplier (x2.0, x3.0); Meditation adds 2000ms; ADHD triples the hold; Hyperfocus fades 3x as fast; First Wind stops decay for 45s. Source: js/focus-config.js; js/focus.js `focusDecayTick`, `focusDecayIntervalNow`
- **Generation**: hand complexity (`HAND_FOCUS`) x `complexity` mods, plus the speed bonus x `speed` mods read on a clock dilated by `window` mods (`focusRateMods`: Overclock doubles speed, Long Fuse doubles the window, Shorthand x1.5 complexity). Autoplayed hands (Overdrive, Autopilot, All Hands) make no Focus of their own. Source: js/focus-config.js; js/play-hand.js
- **Applying Focus more than once** (`focusExtraApplies`): Marathon (runs), The Phoenix (while paused), Hyper Focus (over 50% of the limit), Kaleidoscope (once per suit in the hand), Employee of the Month, Double Down, Autopilot (hand k applies k times), Agentic's chain, All Hands v5. Each extra application multiplies the hand by the Focus multiplier again. Source: js/scoring.js
- **At the limit** (`onFocusMaxed`): Release Valve (+1 swap +1 discard, lose 16), Expansion (+1 limit, lose half), Dividend (+8 credits, reset to a third), Stretch Goal (once a level: a Limit Break pick, lose all Focus, limit -3, -6, -9...). Source: js/data/tricks.js; js/data/knacks.js; CLAUDE.md r914, r915
- **Spending**: the Reserve (10 Focus for 3 temp cards, 5 for one more); the Focus Knacks, one at a time, each replacing the Reserve: Free Hand, Morning Brew, Shuffle Up, Double Down (10 Focus each), Overdrive (5 a hand); Siphon (15 Focus for x4 mult next hand); Autopilot (5 on landing); Quick Draw (25% of your Focus for +1 limit). Source: js/reserve.js; js/focus-knacks.js; js/data/balance.js
- Every live entity that makes, caps, spends, converts or reads Focus (61: 37 Tricks, 18 Knacks, 6 Sleights; tag `focus` or "Focus" in its sentence), exact sentences:
  - **Baby Steps** (`river_run`, Trick, rare): Runs add +1 Focus per card
  - **Chain of Command** (`correct_run`, Trick, rare): Runs played in correct sequential order score one of the following: +80 pips, +20 mult, +10 Focus
  - **Overclock** (`overclock`, Trick, epic): The Focus speed bonus is multiplied by 2.
  - **Twynergy** (`high_pair`, Trick, common): Hands containing a pair and a 2 or 4 add +1 Focus per card
  - **Booked** (`full_house_streak`, Trick, epic): Full Houses score +15 Focus
  - **Água mole, pedra dura** (`two_pair_mult`, Trick, epic): Play 3 hands with a pair within 30s to add +14 Focus
  - **Director's Cut** (`richter`, Trick, epic): Four of a Kind scores ×3 mult and +10 Focus
  - **Release Valve** (`release_valve`, Trick, common): Each time you hit your Focus Limit, gain +1 swap and +1 discard and lose 16 Focus.
  - **The Grindset** (`before_the_tide`, Trick, epic): Each rank 5 or lower card scored adds its rank in Focus
  - **Quick Draw** (`quick_draw`, Trick, common): Hands played within 3 seconds of the previous hand remove 25% of your Focus and add +1 to your Focus Limit (max +10). When max bonus is reached, +6 to sell value. If sold, keep half the bonus you've reached
  - **Head Start** (`first_play`, Trick, rare): The level's first hand adds +5 Focus; each hand after adds 1 less, down to 0
  - **The Falcon** (`frozen_moment`, Trick, epic): Hands played while the clock is paused add +10 Focus
  - **Tick-Tock** (`ticktock`, Trick, common): Every time the clock ends in a 0, gain +4 Focus
  - **The Phoenix** (`phoenix`, Trick, legendary): While the clock is paused, the Focus multiplier applies twice (hands that trigger a pause count)
  - **加油** (`wildfire`, Trick, rare): Reaching a hand-type streak of 3 adds +5 Focus
  - **Lucky Sevens** (`lucky_sevens`, Trick, rare): +5 Focus for each 7 scored or discarded
  - **Threepeat** (`ninesong`, Trick, epic): If the hand's pip total is divisible by 3, one of the following happens: rewind the clock 9s, +40 mult, +13 Focus, or all three
  - **Study Hall** (`study_hall`, Trick, rare): Every 2 cards scored adds +2 Focus
  - **Hands of Blue** (`shape_square`, Trick, rare): A 2×2 shaped hand scores +24 mult and adds +16 Focus
  - **Crossroads** (`shape_cross`, Trick, rare): A 5 card + shaped hand adds +25 Focus and +25 mult
  - **Groove** (`groove`, Trick, rare): Scales +1 Focus for every 2 cards scored from a marked row or column. Resets each level.
  - **Clean Sweep** (`clean_sweep`, Trick, rare): Use every cell of any row or column within two hands to add +8 Focus and +4 credits
  - **Pé-de-Meia** (`acorns`, Trick, rare): Scales +0.025 Focus every time a card scores, starting at +0; adds its whole-number Focus each hand
  - **Plan Ahead** (`plan_ahead`, Trick, rare): Every 3rd hand adds Focus equal to 2x your average hands per level
  - **Tunnel Vision** (`tunnel_vision`, Trick, common): Start each level with 10 Focus
  - **First Wind** (`first_wind`, Trick, common): Focus does not decay for the first 45 seconds of a level
  - **Downsizing** (`cull`, Trick, common): Discarding or swapping adds +2 Focus per 2 remaining swaps and discards
  - **Expansion** (`expanse`, Trick, common): Each time you hit your Focus Limit, increase it by 1 (max +10), then lose half your Focus. When max bonus is reached, +6 to sell value. If sold, keep half the bonus you've reached
  - **Kaleidoscope** (`kaleidoscope`, Trick, epic): Apply the Focus multiplier a number of times equal to the number of suits in the hand
  - **Hyper Focus** (`hyper_focus`, Trick, rare): While your Focus is over 50% of its limit, the Focus multiplier applies a second time
  - **Five Stack** (`five_stack`, Trick, legendary): Each card in a 5-card hand scores +25 pips, +20 mult, and +1 Focus
  - **the little guys** (`little_guys`, Trick, rare): A 5-card hand with no face cards increases your Focus Limit by 1 (max +15)
  - **生きがい** (`wellspring`, Trick, common): Scales +1 mult for every 10 Focus made this run
  - **3rd Down** (`third_down`, Trick, rare): 3-card hands add +5 Focus
  - **Four Times a Zombie** (`four_horseman`, Trick, epic): 4-card hands grant a random bonus: +40 pips, +40 mult, +13 Focus, or pause the clock for 8s
  - **Marathon** (`marathon`, Trick, epic): Run type hands apply the Focus multiplier one extra time
  - **Employee of the Month** (`employee_month`, Trick, epic): Every hand played in a row with no swap or discard applies the Focus multiplier one more time: the 2nd hand twice, the 3rd 3 times, and so on. Starts over each level.
  - **改善** (`life_lessons`, Knack, rare): Each level you complete increases your Focus Limit by 1
  - **ध्यान** (`meditation`, Knack, rare): Focus decays 2 seconds slower
  - **Free Hand** (`free_hand`, Knack, rare): Double-tap the Focus bar: spend 10 Focus and swaps and discards cost no time and no stock for 20 seconds. Replaces the Reserve.
  - **Morning Brew** (`charged_card`, Knack, rare): Double-tap the Focus bar: spend 10 Focus and the first card of your next hand takes a random buff. Replaces the Reserve.
  - **Shuffle Up** (`shuffle_up`, Knack, common): Double-tap the Focus bar: spend 10 Focus and every card on the board changes place. Replaces the Reserve.
  - **Double Down** (`double_down`, Knack, epic): Double-tap the Focus bar: spend 10 Focus and Focus applies twice for your next 3 hands. Replaces the Reserve.
  - **Overdrive** (`overdrive`, Knack, epic): Double-tap the Focus bar: the board plays its best hand for 5 Focus, again and again until Focus runs out. Hand 1 scores x1.5 mult, hand 2 x2, and so on. These hands make no Focus of their own. Then 45 seconds to cool down. Replaces the Reserve.
  - **Shady Stimulants** (`shady_stimulants`, Knack, rare): Every negative reward tile you take raises your Focus Limit by 1.
  - **Dividend** (`dividend`, Knack, rare): Each time you hit your Focus Limit, gain 8 credits, then Focus resets to a third of the limit.
  - **Trade Winds** (`trade_winds`, Knack, rare): Your Focus Limit is 10 lower. At the end of each level, gain credits equal to half your current Focus.
  - **Knock-On** (`knock_on`, Knack, rare): Whenever a limit other than the Focus Limit goes up, another random limit goes up too.
  - **Stretch Goal** (`growth_spurt`, Knack, rare): Once per level when you hit your Focus Limit: earn a Limit Break reward at the end of the level. Lose all Focus and decrease your Focus Limit by a scaling -3. A reward is not earned if the Focus Limit cannot decrease sufficiently.
  - **Stimulants** (`stimulants`, Knack, rare): +10 to your Focus Limit.
  - **Long Fuse** (`long_fuse`, Knack, rare): You have 2× as long to earn the same Focus speed bonus.
  - **Shorthand** (`shorthand`, Knack, rare): Hands generate 1.5× their listed Focus.
  - **Core Memories** (`core_memories`, Knack, rare): Each Event you attend raises your Focus Limit by 2.
  - **ADHD** (`adhd`, Knack, rare): Focus holds 3x as long at each whole multiplier (x2.0, x3.0...) before it fades
  - **Measure Twice** (`measure_twice`, Knack, rare): The speed bonus is half as strong, but stays the same for 10 seconds after a hand, then fades over 20 seconds
  - **All Hands** (`all_hands`, Sleight, legendary, double_tap, 3 charges): Double-tap: plays every hand on the board, one after another, left to right, top to bottom. The board falls after the last one. No cost. The hands generate no Focus. Not in a boss level. (3 charges)
  - **Autopilot** (`autopilot`, Sleight, legendary, passive, 15 charges): Costs 5 Focus when it lands on the board. 30s later it plays the best hand on the board, waits for the cards to fall, and repeats, up to 5 hands or until no hand is left. Hand 2 applies Focus twice, hand 3 three times, and so on. Each hand it plays spends a charge. Then it discards itself. (15 charges)
  - **Siphon** (`siphon`, Sleight, rare, double_tap, 4 charges): Double-tap to spend 15 Focus: your next scored hand gets ×4 mult. Discards on use. (4 charges)
  - **Even Keel** (`rule_evens`, Sleight, common, passive, 5 charges): While it is on the grid, even-ranked cards (2, 4, 6, 8, 10) score +2 Focus. Play only. (5 charges)
  - **Power Cell** (`power_cell`, Sleight, rare, on_draw, no charge limit): When it enters the grid: +10 Focus. While it remains on the grid: +10 to your Focus Limit.
  - **Slow Burn** (`slow_burn`, Sleight, rare, passive, no charge limit): +1 to your Focus Limit for every 30 seconds this sleight spends on the grid (max +15).
- Protocols on Focus: Hyperfocus ("Every Focus you make is doubled. Focus fades 3 times as fast."), Precision (key question 6). Stacked has no Focus at all. Source: js/protocols.js; CLAUDE.md r730
- FOCUS_IDEAS.md's shared premise: "Lower the base Focus cap so reaching max is a frequent event, not the end of a long climb" and "The unifying primitive: 'max Focus = a slot pull.' Nearly every idea below is the same event ('reach max -> empty -> get something') with a different payout". Shipped from it: Dividend, Release Valve, Capacitor (since reworked into Theta), Siphon, Trade Winds, Growth Spurt (now Stretch Goal). Not built: PAYOUT mode (five spend buttons, 4x overcharge at max), FOCUS mode (Focus no longer multiplies score; an unlock ladder every 5 Focus), Focus-scales-hand-size Knack, Pulse / Redline / Flatline (Focus as a timer or HP), Prestige (fill past the cap: multiplier resets to x1, base multiplier rises for the run), **FATE mode** ("At the start of each run ... 1 of 3 options for what Focus does this run"; marked "YES, build this"), a max-Focus boss or node, Delayed Gratification mode (mult earned by hand SIZE: 3-card +1, 4-card +3, 5-card +6, 6-card +10; cell fatigue). Survival and Maps from that file did ship (as Flow and the Schedule). Source: FOCUS_IDEAS.md

### Inferences
- Focus is three things at once: the reward for speed, a global score multiplier, and a spendable resource. Every spender competes with the multiplier, and the multiplier is worth up to x3 (or x2 in Flow) on every hand, which is why MILESTONES found pace to be "the first thing".
- The Focus Knack family (`FOCUS_TAP_KNACKS`, one at a time, banned from offers while one is held) is an existing pattern for "choose what Focus does for you this run", close to FATE mode in miniature.
- Extra applications are exponential (Focus x2 applied 3 times is x8), and CLAUDE.md r802 flags this as open: "Focus applied n times is the multiplier to the nth power, so a long streak at v6 is very large ... no cap."

### Gaps
- No decision is recorded on the owner's "nerf Focus at base and make it adaptable" beyond FOCUS_IDEAS.md; the base numbers above are what ships.

## Key question 8: Position, board machines and tray order

### Takeaway
Position is the biggest axis (55 entities, 15 that mark a line) and the only place where the board talks to the tray: a line's number, a Sleight's column, tray slots 3 and 4, the first, last, leftmost and rightmost Trick all pick which Trick gets primed or forced. Tray order otherwise changes nothing about a score today, and the scoring rework that would let order matter is about 40% moved with the owner's order decision still open.

### Cited Findings
- Line rules: a line Trick marks a row or column when taken, alternating axes, spreading onto separate lines unless Undistricted; Surveyor lets you choose; the Line Shift event moves lines; several line Tricks mark a second line at their top version. A line is drawn as its Trick's symbol repeated across the board. Source: CLAUDE.md (Rules that keep biting; r646; r888; r922)
- Every live entity tagged `position` or `line` (55: 31 Tricks, 8 Knacks, 16 Sleights), exact sentences:
  - **Double Jeopardy** (`double_jeopardy`, Trick, epic): 2 cells are secretly marked at level start; the first time you score from those cells, pause the clock for 15s
  - **The Woodpecker** (`woodpecker`, Trick, rare): Marks a random cell every 30 seconds; a card scored from the marked cell replays 2x
  - **Right Place** (`rowcol_triple_pips`, Trick, common): Cards scored in a marked row or column score +20 pips
  - **Power Line** (`rowcol_mult`, Trick, common): Cards scored in a marked row or column score +15 mult
  - **Second Opinion** (`rowcol_retrigger`, Trick, rare): Cards scored in a marked row or column have a 67% chance to replay
  - **Perfect Timing** (`perfect_timing`, Trick, epic): Cards scored in a marked row or column replay once
  - **Right Time** (`right_time`, Trick, rare): Cards scored in a marked row or column pause the clock for 2s
  - **Matrix Management** (`rowcol_perm_double`, Trick, epic): Cards scored at the intersection of a row effect and a column effect permanently gain +6 mult
  - **Hands of Blue** (`shape_square`, Trick, rare): A 2×2 shaped hand scores +24 mult and adds +16 Focus
  - **Crossroads** (`shape_cross`, Trick, rare): A 5 card + shaped hand adds +25 Focus and +25 mult
  - **Straight Shot** (`shape_line`, Trick, rare): 5-card hands played in a straight line add every card's pip value (including buffs) to mult
  - **Cornered** (`corner_retrigger`, Trick, rare): Corner cards score ×pips equal to the whole minutes left on the clock
  - **Ornery** (`two_corners`, Trick, epic): Corner cards score ×1.75 mult
  - **On the Edge** (`edge_pips`, Trick, common): Cards scored on an edge score +15 pips
  - **Inclusive** (`wide_span_mult`, Trick, rare): Hands spanning the full width or height of the grid score +50 mult
  - **Lie Down** (`row_power`, Trick, rare): Hands with cards from only one row score +20 mult per card
  - **Groove** (`groove`, Trick, rare): Scales +1 Focus for every 2 cards scored from a marked row or column. Resets each level.
  - **Assembly Line** (`assembly_line`, Trick, epic): Cards scored in a marked row or column score +2 mult for every card played from that line last level (+1 in Flow, counting the last quarter)
  - **Live Wire** (`line_xpips`, Trick, epic): Cards scored in a marked row or column score ×1.25 pips
  - **High Voltage** (`line_xmult`, Trick, epic): Cards scored in a marked row or column score ×1.5 mult
  - **Obligatory** (`obligatory`, Trick, epic): Cards scored in a marked row or column have a 25% chance to force-trigger the Trick in the tray slot of that line's number
  - **根回し** (`suggestive`, Trick, epic): Cards scored in a marked row or column have a 35% chance to prime the Trick in the tray slot of that line's number
  - **Coin and the Sword** (`coin_sword`, Trick, rare): Cards scored in a marked row or column have a 10% chance to pay credits equal to the hand size and a 20% chance to score mult equal to 25% of your credits
  - **Overtime** (`overtime`, Trick, rare): Every hand rewinds the clock 1s for every 5 cards you have scored from this Trick's marked row or column. Resets each level.
  - **Feng Shui** (`feng_shui`, Trick, epic): Scales +3 pips every time you score a hand with a row or column effect
  - **Clean Sweep** (`clean_sweep`, Trick, rare): Use every cell of any row or column within two hands to add +8 Focus and +4 credits
  - **Royal Favour** (`queens_upgrade`, Trick, epic): Scoring a card adjacent to a Queen permanently increases that card's rank (after it scores). Queens are automatically discarded after they've been on the grid for 30 seconds
  - **Monopoly** (`monopoly`, Trick, legendary): When a 15 or a 20 scores, one random adjacent card is forgotten and its bonuses added to it (once per hand)
  - **Temporal Rift** (`temporal_rift`, Trick, epic): A card scored where a row and column effect intersect force triggers the Trick in position 3
  - **UVP** (`heartwood`, Trick, epic): When scored, the center-most card gains +10 pips & +10 mult
  - **Stand-Up** (`stand_up`, Trick, rare): Hands with cards from only one column score +20 mult per card
  - **Free Association** (`free_assoc`, Knack, rare): Tap cards in any order. They only have to be connected when you play or discard them.
  - **Hallmark** (`hallmark`, Knack, rare): Once a level a card on the board is marked. Score it and it takes a random buff: +25 mult, +25 pips, an extra replay, rewind the clock 3s, pause the clock for 3s, or a trick primed or forced.
  - **Vertical Thinking** (`sundial`, Knack, common): Hands where every card shares a column pause the clock for 8s.
  - **Stacked** (`stacked`, Knack, rare): Every 30s, each Sleight on the grid has a 25% chance to prime the Trick in the tray slot of its column.
  - **Surveyor** (`surveyor`, Knack, common): When you gain a position Trick, you choose which row or column it marks.
  - **Undistricted** (`district`, Knack, common): Position Tricks may share a row or column instead of spreading onto separate lines.
  - **जुगाड़** (`jury_rig`, Knack, rare): Swapping or discarding a card adjacent to a Sleight has a 50% chance to restore 1 charge to it. Rolls separately for each adjacent Sleight.
  - **Attention to Detail** (`attention_to_detail`, Knack, rare, start-only): Tricks that pay for a card's rank, suit, buffs or position pay 50% more
  - **Pivot!** (`pivot`, Sleight, common, passive, 3 charges): Cards touching Pivot swap for free. Swap two of its neighbours together and both gain +20 permanent mult, then Pivot leaves the board. (3 charges)
  - **Procrastinate** (`procrastinate`, Sleight, rare, on_discard, 5 charges): Discard this: the 8 cards around it go with it, costing no time. Counts as 2 discards for Tricks and Knacks. (5 charges)
  - **Shady Tree** (`shady_tree`, Sleight, rare, on_play, 15 charges): Play this from column x (changes each level) to rewind the clock 1s per charge left (15 → 1), −1 each use; destroyed at 0.
  - **Magnet** (`magnet`, Sleight, common, double_tap, 5 charges): Double-tap, then tap any card: pull every card of that rank in to replace the Magnet and the cards beside it (they are discarded). (5 charges)
  - **Photocopier** (`photocopier`, Sleight, rare, double_tap, 5 charges): Double-tap: picks an adjacent card at random and makes 3 temp copies of it, buffs and all. They replace cards in its row and the row below; any that do not fit go into the deck. (5 charges)
  - **Sequencer** (`sequencer`, Sleight, rare, double_tap, 5 charges): Double-tap: picks an adjacent card at random. 3 temp cards running up from its rank replace cards in its column and the next column over; any that do not fit go into the deck. (5 charges)
  - **Reflect** (`reflect`, Sleight, epic, aim, no charge limit): Tap to rotate its aim. The rank it faces replays 2x when scored. Fixed. Discards itself after 60s.
  - **Soul Mirror** (`soul_mirror`, Sleight, legendary, aim, no charge limit): Tap to rotate its aim. When the rank it faces is scored, it replays once for each count of that rank in the deck. Fixed. Costs 5s when its rank is scored (once a hand).
  - **Whetstone** (`whetstone`, Sleight, epic, passive, no charge limit): Whenever an adjacent card is played, swapped or discarded, Whetstone gains +2 mult permanently. Hands that score a card adjacent to Whetstone score that mult. Discards itself after 90s on the board.
  - **Lighthouse** (`lighthouse`, Sleight, rare, passive, no charge limit): Each level Lighthouse picks either the first or last column. All hands score +20 mult when Lighthouse is in that column, −7 per column away (minimum 0).
  - **BOGO** (`bogo`, Sleight, epic, double_tap, 3 charges): Double-tap: copies of a random card beside it replace cards in its row, one for every 15 credits you hold or one for each time you gained credits this level, whichever is more. The copies are temp. (3 charges)
  - **Bogart** (`bogart`, Sleight, common, passive, 4 charges): When it falls, each card it passes on its left and right has a 20% chance to become the suit of the card that was below it. Leaves the grid at the bottom row. (4 charges) Dragging.
  - **Corporate Ladder** (`corp_ladder`, Sleight, common, passive, 4 charges): When it falls, the cards it passes on either side are replaced with temp cards in ascending or descending ranks from the rank of the card that was below it, each +10 pips +10 mult. Leaves the grid at the bottom row. (4 charges) Dragging.
  - **Unionize** (`org_chart`, Sleight, rare, passive, 5 charges): Cards scored in its row or column replay once for each Sleight on the grid, this one included. (5 charges)
  - **Recycler** (`recycler`, Sleight, rare, passive, 6 charges): Scoring the hand named on its face next to this makes your next 3 swaps or discards free (no time or stock cost). Then it discards itself. (6 charges)
  - **Petty Cash** (`petty_cash`, Sleight, fixture, adjacent, no charge limit): Score two hands beside this card to get +5 credits. Discards itself after giving bonus.
- Fused position Tricks:
  - **Lie Up** (`lie_up`, fused Trick, epic): Hands whose shape bends no more than once score +15 pips and +15 mult per card
  - **Right Place & Time** (`right_place_time`, fused Trick, epic): Cards scored in a marked row or column score +20 pips and pause the clock for 2s
  - **Short Circuit** (`short_circuit`, fused Trick, epic): Cards scored in a marked row or column score +15 mult and ×1.25 pips
  - **Advanced Interrogation** (`advanced_interrogation`, fused Trick, epic): Cards scored in a marked row or column score ×1.5 mult and have a 25% chance to force-trigger the Trick in the tray slot of that line's number
  - **Cornery** (`cornery`, fused Trick, epic): Corner cards score ×2 mult and ×pips equal to the whole minutes left on the clock
  - **Lidar** (`lidar`, fused Trick, epic): Cards scored in a marked row or column replay once, with a 67% chance of a second replay
  - **Serenity** (`serenity`, fused Trick, epic): A hand that is not a straight line scores +50 mult and adds +25 Focus
- **Tray-slot-dependent effects** (everything that reads where a Trick sits):
  - Inspirato: "When an Ace scores, prime your first and last Tricks".
  - Prime Times: "Scoring prime-ranked cards (A,2,3,5,7) primes your leftmost Trick" (and fused OmegaPrime).
  - Double Take: "Each 2 scored force triggers your rightmost Trick (other than this one)".
  - Temporal Rift: "A card scored where a row and column effect intersect force triggers the Trick in position 3".
  - Obligatory: "Cards scored in a marked row or column have a 25% chance to force-trigger the Trick in the tray slot of that line's number" (and fused Advanced Interrogation).
  - 根回し (Suggestive): "Cards scored in a marked row or column have a 35% chance to prime the Trick in the tray slot of that line's number".
  - 4x4 (rare Knack): "Scored 4s have a 44% chance to force trigger the Trick in slot 4".
  - Stacked (rare Knack): "Every 30s, each Sleight on the grid has a 25% chance to prime the Trick in the tray slot of its column."
  - Separation Anxiety (rare Knack): "When an inseparable Trick triggers, 10% chance to prime the Tricks beside it."
  - Mirror: "Tap to tilt left or right; mimics the effect of the Trick it reflects."
  - A fused Trick takes its first half's slot; Trade In puts the new Trick in the sold Trick's slot.
  Source: js/data/tricks.js; js/data/knacks.js; CLAUDE.md r646, r722
- Entities tagged WHEN `tricks` (17: 8 Tricks, 9 Knacks, 0 Sleights), exact sentences:
  - **Inspirato** (`wild_heart`, Trick, epic): When an Ace scores, prime your first and last Tricks
  - **Obligatory** (`obligatory`, Trick, epic): Cards scored in a marked row or column have a 25% chance to force-trigger the Trick in the tray slot of that line's number
  - **根回し** (`suggestive`, Trick, epic): Cards scored in a marked row or column have a 35% chance to prime the Trick in the tray slot of that line's number
  - **Trade In** (`trade_in`, Trick, rare): Selling another common or rare Trick puts a random Trick one rarity higher in its slot. It costs 10 credits instead of paying. Epic Tricks sell as usual.
  - **Double Take** (`twos_retrigger`, Trick, rare): Each 2 scored force triggers your rightmost Trick (other than this one)
  - **Prime Times** (`prime_times`, Trick, rare): Scoring prime-ranked cards (A,2,3,5,7) primes your leftmost Trick
  - **Mirror** (`mirror`, Trick, rare): Tap to tilt left or right; mimics the effect of the Trick it reflects.
  - **Temporal Rift** (`temporal_rift`, Trick, epic): A card scored where a row and column effect intersect force triggers the Trick in position 3
  - **Move as One** (`move_as_one`, Knack, epic): If 2+ of your Tricks share a keyword, a random Trick sharing that keyword scores its effect a second time each time all of them are triggered
  - **Understudy** (`understudy`, Knack, rare): Every 30 seconds one of your Tricks is primed.
  - **Standing Order** (`standing_order`, Knack, legendary): Primes go off every time their Trick triggers in the hand, not only the first.
  - **Buddy System** (`muscle_memory`, Knack, common): Whenever a Trick is primed, a different Trick is primed too.
  - **Surveyor** (`surveyor`, Knack, common): When you gain a position Trick, you choose which row or column it marks.
  - **Separation Anxiety** (`separation_anxiety`, Knack, rare): When an inseparable Trick triggers, 10% chance to prime the Tricks beside it.
  - **Undistricted** (`district`, Knack, common): Position Tricks may share a row or column instead of spreading onto separate lines.
  - **Buyback** (`buyback`, Knack, rare): The last Trick you sold waits on the next shop's first shelf, upgrades kept, for what it sold for.
  - **4x4** (`four_by_four`, Knack, rare): Scored 4s have a 44% chance to force trigger the Trick in slot 4
- **What tray ORDER affects today.** In the rework's moved families the tray is walked left to right: "per-card flat adds ... tray order; per-card x mult ... tray order; hand-level adds ... tray order; hand-level multipliers ... calcScore's old order". Adds commute, so the result is the same in any order; hand multipliers are deliberately kept in a fixed `xOrder` because "a hand-level multiply rounds as it lands ... so two of them in another order can differ by a rounding step". The owner's open calls: "Tray order: should order change results (Balatro-style left to right), or stay as today (fixed phases) with order only breaking ties?" Progress: "Stage 3, families moved: 4 of about 9, 79 of 198 live Tricks"; replay sources, the card loop's inline pips, Focus-apply Tricks, force sources, Mirror, Move as One and the line marks are still inside calcScore. Score chips animate in tray order left to right. Source: SCORING_REWORK.md; js/trick-fx/core.js; CLAUDE.md r785 to r787, r772
- The player can set tray order only at the **Tray Order** event ("Put your Tricks in the order you want them to fire."), which is offered only when an order-sensitive entity is owned. I found no drag-to-reorder for the tray in play. Source: js/events.js `TRAY_ORDER_IDS`, `ownsPositional`; grep of js/*.js
- PICK order of cards does matter: the card ladder numbers cards in the order tapped, a per-card x mult lands on its card's beat ("three Kings with the corner picked first mult 7, picked last 12"), and a Trick's primes go off on the first card that triggers it. Source: CLAUDE.md r553, r607, r781
- Second copies of a Trick work only for Tricks whose scoring is a behaviour in js/trick-fx/ ("68 today"), through the Old Tricks Knack. Source: CLAUDE.md r799
- Board-shape entities and rules beyond lines: grid 4x4 at the start, rows and columns up to 7; Agentic protocol ("Hands in a straight line play themselves", chained line hands apply Focus more times); cell marks (The Woodpecker's marked cell, Double Jeopardy's two secret cells, Hallmark's marked card, UVP's centre-most card); corners and edges (Ornery, Cornered, On the Edge); shapes (Hands of Blue 2x2, Crossroads +, Straight Shot line, Lie Down one row, Stand-Up one column, Inclusive full span, Clean Sweep every cell of a line within two hands); Sleights that act by sitting (Lighthouse, Whetstone, Unionize, Entourage, Reflect, Soul Mirror) or by falling (Bogart, Corporate Ladder). Source: js/data/*.js; js/agentic.js
- Prior design: family ⑨ "Position Lock" (engine Matrix Management + Power Line + Second Opinion; amplifier shapes; tax-remover Jeitinho "to assemble shapes on demand"). Source: docs/archive/SYNERGY_COMBOS.md
- Measured: four position Tricks scored 18,000 against 8,600 for four random ones (the bot's best shared tag with run). "a row or column | x1.01" per unit for the bot. Source: MILESTONES.md 8d, 8e

### Inferences
- The "board machine" pieces exist as separate small systems: lines (static, one per Trick), cell marks (random, timed), Sleights with a place on the grid, fall Sleights, and tray slots keyed to line numbers or columns. What does not exist is anything the player BUILDS on the board that persists and chains: the board redeals every level (only the Keeper Sleight or the Pinned state keeps cards), lines do not interact with each other except at an intersection (Matrix Management, Temporal Rift), and no entity triggers another entity's board effect.
- The slot-restriction idea in the owner's notes (some Tricks only in certain slots; primes and forces only reaching certain slots) has no code today: a Trick can sit in any slot and any slot can be primed or forced. The pieces it would build on are the slot readers listed above and the Tray Order event.
- With a base Trick Limit of 5 and line numbers running 1 to 7, "the tray slot of that line's number" can point at an empty slot on a wide board.

### Gaps
- Whether the tray can be reordered outside the Tray Order event and the dev scoring preview was checked only by grep (no reorder function found); a UI path I missed is possible.

## Key question 9: Clock (rewinds, pauses, and what pays off them)

### Takeaway
The clock is the most complete engine: 16 live sources of pauses, 14 of rewinds, seven Tricks that score while or after the clock is held or rewound, and scalers on both. Its ceilings are recent and deliberate: a rewind cannot take the clock past where the level started unless Time Theft is held, a card's rewind buff is 2s at most per source, and a played hand ends every pause.

### Cited Findings
- **The rewind cap** (r859): "a rewind cannot take the clock past where it stood when the level started (a boss window is its own level) ... A rewind that comes up short counts `rewindCapHits`; one that gains nothing floats '⏪ MAX'. Pauses are not capped. Time Theft (epic Knack) lifts it." "A rewind buff is 2s at most, once per source." Source: CLAUDE.md r859
- **Pauses end on a play** (r645): "A played hand ends every pause ... The hand that ends a pause still counts as played in it: The Falcon, Deep Breath and The Phoenix ask `clockPausedForHand()`." Source: CLAUDE.md r645
- Flow is one clock per quarter (8:00, the review starts when 35% is left); in Flow the clock Tricks read the quarter, and Punctuality and Safety Net are banned there. Source: CLAUDE.md r814, r874
- Every live entity tagged `time`, `pause` or `clock` (69: 39 Tricks, 20 Knacks, 10 Sleights), exact sentences:
  - **One Twain** (`high_water`, Trick, epic): Sets pause the clock for 1s for each Set played this level
  - **Deep Breath** (`deep_breath`, Trick, rare): Score ×2 pips while the clock is paused
  - **Água mole, pedra dura** (`two_pair_mult`, Trick, epic): Play 3 hands with a pair within 30s to add +14 Focus
  - **Company Time** (`deluge`, Trick, rare): A 5-card Flush rewinds the clock 5s
  - **Early Bird** (`early_bird`, Trick, common): Hands played in the first third of the level score +15 pips per card
  - **Night Owl** (`night_owl`, Trick, common): Hands played in the last third of the level score +16 mult per card
  - **Crunch** (`closing_time`, Trick, common): In the last third of a level, each scored card replays
  - **Quick Draw** (`quick_draw`, Trick, common): Hands played within 3 seconds of the previous hand remove 25% of your Focus and add +1 to your Focus Limit (max +10). When max bonus is reached, +6 to sell value. If sold, keep half the bonus you've reached
  - **The Heron** (`patience_reward`, Trick, rare): Adds mult equal to 3x the seconds passed since the last hand was played
  - **Eagle Eye** (`still_water`, Trick, rare): Score +10 mult for every 5 seconds elapsed without using a swap
  - **The Falcon** (`frozen_moment`, Trick, epic): Hands played while the clock is paused add +10 Focus
  - **The Swift** (`swift`, Trick, rare): +8 mult for every 10 seconds elapsed this level
  - **The Cuckoo** (`cuckoo`, Trick, epic): Every other hand pauses the clock for 1s for every 5 replays triggered this level
  - **Double Jeopardy** (`double_jeopardy`, Trick, epic): 2 cells are secretly marked at level start; the first time you score from those cells, pause the clock for 15s
  - **The Woodpecker** (`woodpecker`, Trick, rare): Marks a random cell every 30 seconds; a card scored from the marked cell replays 2x
  - **The Hummingbird** (`hummingbird`, Trick, rare): Scales +3 mult every time the clock is paused or rewound this run
  - **The Albatross** (`albatross`, Trick, rare): +10 pips for every second the clock has spent paused this level
  - **Tick-Tock** (`ticktock`, Trick, common): Every time the clock ends in a 0, gain +4 Focus
  - **Quarter Chime** (`quarter_chime`, Trick, rare): Every time the clock passes a multiple of 15s, your next hand scores +60 pips
  - **Minute Hand** (`minute_hand`, Trick, rare): Every time the clock passes a multiple of 30s, your next hand scores ×2 mult
  - **Second Hand** (`second_hand`, Trick, common): Every time the clock passes a multiple of 10s, your next hand scores either +20 mult or +30 pips
  - **Hourglass** (`hourglass`, Trick, rare): Each time the clock passes a 60s mark: 50% chance a random card on the grid gains +1 replay (permanent buff)
  - **Seniority** (`sediment`, Trick, rare): Scores +10 pips for every 10 seconds elapsed this level
  - **The Kingfisher** (`kingfisher`, Trick, rare): +2 mult for every 2 seconds the clock has been paused or rewound this level
  - **Hyperphagia** (`magpie`, Trick, epic): Each hand rewinds the clock 1s for every 2 swaps + discards you hold
  - **The Phoenix** (`phoenix`, Trick, legendary): While the clock is paused, the Focus multiplier applies twice (hands that trigger a pause count)
  - **Threepeat** (`ninesong`, Trick, epic): If the hand's pip total is divisible by 3, one of the following happens: rewind the clock 9s, +40 mult, +13 Focus, or all three
  - **Right Time** (`right_time`, Trick, rare): Cards scored in a marked row or column pause the clock for 2s
  - **Cornered** (`corner_retrigger`, Trick, rare): Corner cards score ×pips equal to the whole minutes left on the clock
  - **Overtime** (`overtime`, Trick, rare): Every hand rewinds the clock 1s for every 5 cards you have scored from this Trick's marked row or column. Resets each level.
  - **Royal Favour** (`queens_upgrade`, Trick, epic): Scoring a card adjacent to a Queen permanently increases that card's rank (after it scores). Queens are automatically discarded after they've been on the grid for 30 seconds
  - **El Tiempo es Oro** (`sands_of_time`, Trick, rare): Score +pips equal to time remaining ÷ 2
  - **In the Black** (`spade_flood`, Trick, rare): All-Spade hands add the remaining level time as pips
  - **First Wind** (`first_wind`, Trick, common): Focus does not decay for the first 45 seconds of a level
  - **Five Second Rule** (`five_second`, Trick, rare): 5-card hands pause the clock for 5s
  - **Four Times a Zombie** (`four_horseman`, Trick, epic): 4-card hands grant a random bonus: +40 pips, +40 mult, +13 Focus, or pause the clock for 8s
  - **Wait Four It** (`wait_four_it`, Trick, rare): 4-card hands permanently buff their 4th card with a 2s pause (cannot stack from this source)
  - **True Leader** (`patient_rulers`, Trick, epic): If you have paused or rewound the clock this level, face cards score x1.5 mult
  - **Please Hold** (`dam_holding`, Trick, rare): Runs pause the clock for 3s
  - **Rain Check** (`rain_check`, Knack, epic): Skipping a reward: the next level starts with +30s (in Flow, rewind the clock 30s)
  - **The Vulture** (`vulture`, Knack, epic): Cards discarded during a level’s first pause permanently gain a 3s pause (cannot stack from this source)
  - **Punctuality** (`time_bank`, Knack, rare): Every level starts with +30s.
  - **Time and a Half** (`time_and_a_half`, Knack, rare): Hands played in the last third of the level pay 1 credit a card. Replays do not pay.
  - **Comp Time** (`carry_time`, Knack, rare): The next level starts with the seconds this level ends with (max 60s).
  - **Safety Net** (`safety_net`, Knack, rare): Once per game: if you miss the level quota, the level goes on with 30s on the clock instead of failing.
  - **Understudy** (`understudy`, Knack, rare): Every 30 seconds one of your Tricks is primed.
  - **Turnover** (`turnover`, Knack, rare): Any card you leave alone for 45 seconds becomes Fodder until it leaves the board: swapping or discarding it, or a card beside it, costs no time and no stock.
  - **Long Pause** (`long_pause`, Knack, common): All clock pauses last 1.5× as long.
  - **Vertical Thinking** (`sundial`, Knack, common): Hands where every card shares a column pause the clock for 8s.
  - **Metronome** (`metronome`, Knack, common): Each level a hand type that takes your whole Hand Limit is chosen; playing that hand type pauses the clock for 5s.
  - **Time Slip** (`time_slip`, Knack, common): Whenever the clock would pause, 5% chance to rewind the clock that many seconds instead.
  - **eeruh eeruh** (`replay_rewind`, Knack, common): Any time a card replays, 10% chance to rewind the clock 2s.
  - **Time Theft** (`time_theft`, Knack, epic): Rewinds can take the clock past where it stood when the level started.
  - **Déjà Vu** (`deja_vu`, Knack, rare): Playing the same ranks in two hands in a row rewinds the clock 5s.
  - **Stacked** (`stacked`, Knack, rare): Every 30s, each Sleight on the grid has a 25% chance to prime the Trick in the tray slot of its column.
  - **Tempo** (`tempo`, Knack, rare): When acquired, sets your Swap Limit and Discard Limit to 2. Every 15 seconds, gain 1 back - alternating swap, then discard.
  - **Syncopation** (`syncopation`, Knack, rare): Playing a hand of a different family than your previous hand pauses the clock for 3s.
  - **Measure Twice** (`measure_twice`, Knack, rare): The speed bonus is half as strong, but stays the same for 10 seconds after a hand, then fades over 20 seconds
  - **In Your Face** (`rule_faces_k`, Knack, rare, role-change only): Face cards (J, Q, K) rewind the clock 3s when scored.
  - **The Queen** (`the_queen`, Sleight, epic, on_play, no charge limit): The rank of this sleight is Queen. It scores +10 pips, +10 mult, and pauses the clock for 5s. Has royal reach.
  - **Rewind** (`rewind`, Sleight, rare, on_play, 5 charges): Play this in a hand to rewind the clock 2s for each card in the hand, this Sleight included. (5 charges)
  - **Last Call** (`last_call`, Sleight, rare, on_discard, 5 charges): Discard this: rewind the clock 15s. (5 charges)
  - **Sandbagger** (`sandbag`, Sleight, rare, on_discard, 3 charges): Discard this with a pair to rewind the clock by that pair’s rank in seconds, +50% more time for every additional member of the set. (3 charges)
  - **Snooze Button** (`snooze`, Sleight, common, double_tap, 5 charges): Double-tap: pause the clock for 10s, then Snooze returns to your deck. (5 charges)
  - **Shady Tree** (`shady_tree`, Sleight, rare, on_play, 15 charges): Play this from column x (changes each level) to rewind the clock 1s per charge left (15 → 1), −1 each use; destroyed at 0.
  - **Stopwatch** (`stopwatch`, Sleight, epic, double_tap, 10 charges): Double-tap: pause the clock for up to 60 seconds (each 6 seconds count as 1 charge).
  - **Theta** (`capacitor`, Sleight, common, on_discard, 5 charges): Every 10 seconds this stays on the grid, adds +1 credit to its bonus. Discard it to receive the bonus. Discard only. (5 charges)
  - **In Your Face** (`rule_faces`, Sleight, rare, passive, 15 charges): While it is on the grid, face cards (J, Q, K) rewind the clock 1s when scored. Each face card played spends a charge. Leaves the grid after 60s. Play only. (15 charges)
  - **Slow Burn** (`slow_burn`, Sleight, rare, passive, no charge limit): +1 to your Focus Limit for every 30 seconds this sleight spends on the grid (max +15).
- Fused:
  - **Right Place & Time** (`right_place_time`, fused Trick, epic): Cards scored in a marked row or column score +20 pips and pause the clock for 2s
  - **Cornery** (`cornery`, fused Trick, epic): Corner cards score ×2 mult and ×pips equal to the whole minutes left on the clock
  - **Erosion** (`erosion`, fused Trick, epic): +6 mult and +10 pips for every 10 seconds elapsed this level
  - **Seabird** (`seabird`, fused Trick, epic): +10 pips for every second the clock has spent paused this level, and +8 mult for every 2 seconds paused or rewound
  - **Flood** (`flood`, fused Trick, epic): Runs pause the clock for 3s; Sets pause the clock for 1s for each Set played this level
  - **Relativity** (`relativity`, fused Trick, epic): Score +pips equal to time remaining ÷ 2; each time the clock passes a 60s mark, 50% chance a random card on the grid gains +1 replay
- Counted from the sentences: pause sources (16): One Twain, The Cuckoo, Double Jeopardy, Right Time, Five Second Rule, Four Times a Zombie, Wait Four It, Please Hold, The Vulture, The Queen, Snooze Button, Stopwatch, Hallmark, Vertical Thinking, Metronome, Syncopation. Rewind sources (14): Company Time, Hyperphagia, Threepeat, Overtime, Rewind, Last Call, Sandbagger, Shady Tree, In Your Face, Rain Check, Hallmark, Time Slip, eeruh eeruh, Déjà Vu. Payers that read a paused or rewound clock (7): Deep Breath, The Falcon, The Phoenix, The Albatross, The Kingfisher, The Hummingbird, True Leader. Source: js/data/*.js (counted by script)
- A card can carry a rewind buff (Time Buff 1s or 2s) or a pause buff (The Vulture, Wait Four It). Source: js/flow-rewards.js; CLAUDE.md r533, r551
- Prior design: "Frozen Hour" had no closed loop until `Clockmaker` ("a single hand scoring >=30% of the round goal rewinds 5s") and Hyperphagia (stock to time). **Clockmaker is now retired**, so the score-to-time loop it closed is open again. "Two full time loops now exist ... so the time family finally has an exponential engine" was written before the retirement and before the rewind cap. Source: docs/archive/SYNERGY_COMBOS.md; js/data/knacks.js (Clockmaker `retired`); CLAUDE.md r767, r859
- The ENGINES file splits the clock in two: "Frozen Clock" (pause often, score while stopped) and "Long Level" (keep the clock high with rewinds, then cash the time left in). Source: js/data/engines.js

### Inferences
- Three clock builds are already distinguishable: pause-and-score (Deep Breath, The Phoenix, The Falcon, The Albatross, True Leader + pause sources + Long Pause), rewind-and-bank (El Tiempo es Oro, In the Black, Cornered + rewind sources + Time Theft), and elapsed-time (The Swift, Seniority, Eagle Eye, The Heron, Night Owl, Crunch, Time and a Half), the last of which wants a slow level and is the closest thing to a "play slowly" payoff outside Precision.
- The Heron ("mult equal to 3x the seconds passed since the last hand") and Eagle Eye directly pay for waiting, against the Focus speed bonus that pays for not waiting.

### Gaps
- None for the listing. No balance measurement of the clock builds after the r859 cap was found.

## Key question 10: The fusion system (Inseparable Tricks)

### Takeaway
Twenty-four pairs of Tricks fuse into one red Trick when both are in the tray. Fusion saves a slot and sometimes changes the rule, but nearly every pair joins two Tricks that already share a condition, so it deepens an existing lane more than it creates a cross-axis link.

### Cited Findings
- "Two Tricks that fuse into one the moment both are in the tray ... The fused Trick takes one slot, keeps the higher of the two improvement tiers, carries both effects, and is drawn RED with both icons. The second half of a pair can be taken with a full tray: the fusion frees a slot." Source: INSEPARABLE.md
- The data file lists 24 pairs: Lie Up (Lie Down + Stand-Up), Well Adjusted (Early Bird + Night Owl), Right Place & Time, Short Circuit (Power Line + Live Wire), Advanced Interrogation (High Voltage + Obligatory), Love of Money (Obsessed + Interest), Hurricane (Express Lane + Climb the Ladder), Riptide (Growth curve + Better Bigger), Encore! (Rerun + Sonic Logo), Lidar (Second Opinion + Perfect Timing), Erosion (The Swift + Seniority), Seabird (The Albatross + The Kingfisher), Flood (Please Hold + One Twain), Relativity (Hourglass + El Tiempo es Oro), Old Money (Men of Means + Face Value), OmegaPrime (Prime Time + Prime Times), Stranger Still (Odd One In + Never Tell Me), Can Even (Get Even + Even Better), Natural 20 (D6 + 2d20), Inferno (Tried and True + 加油), Serenity (Hands of Blue + Crossroads), Working Class (Hard Labour + Paper Trail), To the Clouds (To The Nines + Cloud Nine), Cornery (Ornery + Cornered). Source: js/data/inseparable.js
- All 24 fused rows with their live sentences:
  - **Lie Up** (`lie_up`, fused Trick, epic): Hands whose shape bends no more than once score +15 pips and +15 mult per card
  - **Well Adjusted** (`well_adjusted`, fused Trick, rare): Every hand scores +20 pips and +20 mult
  - **Right Place & Time** (`right_place_time`, fused Trick, epic): Cards scored in a marked row or column score +20 pips and pause the clock for 2s
  - **Short Circuit** (`short_circuit`, fused Trick, epic): Cards scored in a marked row or column score +15 mult and ×1.25 pips
  - **Advanced Interrogation** (`advanced_interrogation`, fused Trick, epic): Cards scored in a marked row or column score ×1.5 mult and have a 25% chance to force-trigger the Trick in the tray slot of that line's number
  - **Love of Money** (`love_of_money`, fused Trick, epic): Each heart applies x mult equal to 1 + (credits / 100); score ×1 pips, +0.1 for every 10 credits you hold, up to ×3
  - **To the Clouds** (`to_the_clouds`, fused Trick, epic): Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. Scales +3 more mult every time you discard or play a 9. When no 9s are left, this trick deletes itself
  - **Cornery** (`cornery`, fused Trick, epic): Corner cards score ×2 mult and ×pips equal to the whole minutes left on the clock
  - **Hurricane** (`hurricane`, fused Trick, epic): Runs score +20 pips and +10 mult per card
  - **Riptide** (`riptide`, fused Trick, epic): Runs score ×1.25 mult, +×0.5 per Run scored this level, and ×2 pips, +×0.5 per card beyond 3
  - **Encore!** (`encore_bang`, fused Trick, epic): ×1.25 pips and ×1.5 mult each time a card is replayed
  - **Lidar** (`lidar`, fused Trick, epic): Cards scored in a marked row or column replay once, with a 67% chance of a second replay
  - **Erosion** (`erosion`, fused Trick, epic): +6 mult and +10 pips for every 10 seconds elapsed this level
  - **Seabird** (`seabird`, fused Trick, epic): +10 pips for every second the clock has spent paused this level, and +8 mult for every 2 seconds paused or rewound
  - **Flood** (`flood`, fused Trick, epic): Runs pause the clock for 3s; Sets pause the clock for 1s for each Set played this level
  - **Relativity** (`relativity`, fused Trick, epic): Score +pips equal to time remaining ÷ 2; each time the clock passes a 60s mark, 50% chance a random card on the grid gains +1 replay
  - **Old Money** (`men_of_means`, fused Trick, epic): Face cards (J/Q/K) score +30 pips and +20 mult
  - **OmegaPrime** (`omega_prime`, fused Trick, epic): Prime-ranked cards (A,2,3,5,7) score +29 pips and prime your leftmost Trick
  - **Stranger Still** (`stranger_still`, fused Trick, epic): Odd-ranked cards score +7 mult, then x1.7 mult
  - **Can Even** (`can_even`, fused Trick, epic): Even-ranked cards score +16 pips and have a 66% chance to score x2.25 pips
  - **Natural 20** (`natural_20`, fused Trick, epic): Each 4, 6, 8, 10 and Queen scores a random +1–20 pips and +1–20 mult, each plus a random 1–6. Every 6th card scored permanently gains a random +6–18 pips or mult, and every 20th a random +1–20
  - **Inferno** (`inferno`, fused Trick, epic): Same-hand streaks score +8 mult × the streak count; reaching a streak of 3 adds +5 Focus
  - **Serenity** (`serenity`, fused Trick, epic): A hand that is not a straight line scores +50 mult and adds +25 Focus
  - **Working Class** (`working_class`, fused Trick, epic): Each club scored this level adds more and more pips: doubles each time, starting at 1; score +4 mult for every swapped or discarded card this game
- A fused row is "never offered; it exists only through its pair". It stands in for its parts (`acts`), so anything that asks for a part finds it. Some have their own rule rather than the sum of the parts (Lie Up: a shape that bends no more than once; Well Adjusted: every hand; Serenity: any hand that is not a straight line; Old Money); a fused line Trick keeps one line. Source: js/data/inseparable.js; CLAUDE.md r651, r828, r902
- The carry rule: "a scaling part brings HALF its earned bonus along as a flat bonus, and a quarter of what it had counted keeps counting at the fused rate." Source: INSEPARABLE.md
- Discovery: every Trick reads UNDISCOVERED until taken once; an offer that would complete a pair the player has made before jitters; the end screen prints "ONE TRICK AWAY · Cascade + ????" for a held half. Separation Anxiety is the one Knack that reads fusion. Temp never completes a pair. Source: CLAUDE.md r651, r709, r676
- Not built: a fused line Trick on two lines ("One line stays"); INSEPARABLE.md's "also worth a look" pairs (Four Eyes + Four Horse-man, Five Stack + Five Second Rule, Quake + Richter, Eagle Eye + Traveler, The Heron + Eagle Eye). Source: CLAUDE.md r898; INSEPARABLE.md

### Inferences
- Of the 24 pairs, the two halves share their trigger in most (two run Tricks, two line Tricks, two replay payers, two face-card payers, two odd-rank Tricks...). Cross-axis fusions are few: Working Class (clubs + swaps and discards), Relativity (60s marks + time left), Flood (runs + sets), Natural 20.
- Fusion is a recipe system with a discovery layer already built (hidden names, hints, a collection count), so it is the natural home for "mini goals" of the collect-two-get-one kind; what it lacks is recipes that need a non-Trick ingredient or more than two parts.

### Gaps
- INSEPARABLE.md's shipped table is older than the data file (it still lists Penny Perfect, retired, and old numbers); the live sentences above are from the pool.

## Key question 11: Prior design thinking (what each document concluded, and what was never built)

### Takeaway
The repository has already worked out a combo theory (tax-remover, engine, amplifier, payoff, with the loop closing), a list of ten combo families, and a measurement showing that builds here come from a reachable hand, pace, Hand Limit, upgrades and natural scaling rather than from shared keywords. The unbuilt remainder is mostly about Focus (FATE mode and its siblings), the tray-order decision, and a few named connector entities.

### Cited Findings
- **docs/archive/SYNERGY_COMBOS.md** (design at r65, entities shipped r83). Formula: "Every great combo is the same 4-link chain": tax-remover ("Deletes the cost/limit that normally stops you doing a thing a lot", usually a Knack), engine ("Each time you do that now-free thing, it produces a resource"), amplifier ("Turns a pile of that resource into a multiplier"), payoff ("At scoring time, converts the hoard into raw points"). "Test for 'is this a real combo': the output of link 4 should feed back into link 1, or link 1 should let link 3 grow without a ceiling." Economy: acquire "25-35% of the sleight pool and 20-30% of the knack pool" per run; "the real lever is number of distinct combo families. Target 8-10" so that "at least one ~50-60% of runs". Families: ① Discard Furnace, ② Frozen Hour, ③ Retrigger Cascade, ④ Focus Overdrive, ⑤ The Priming Press, ⑥ Permanent Snowball, ⑦ Run Engine, ⑧ Twenty-One, ⑨ Position Lock, plus a 10th, Sleight Charges. Legibility: "Combos that exist but are invisible feel like accidents, not discoveries" (shared tags, a hint at 3 of 4 pieces, theme-draft events). Source: docs/archive/SYNERGY_COMBOS.md
- Built from it: Paper Trail (Landfill), Equity Experience (Old Growth), Magician, Stand-Up, Scalper, High and Mighty, Low and Behold, Down and Back In, Buddy System (Muscle Memory; shipped as "whenever a Trick is primed, a different Trick is primed too", not the note's "primes persist one extra hand"), Curator, Scavenger, Coin Toss, Martyr, Magnet, the Trick Limit, `COMBO_FAMILIES` toasts. Never built or since removed: the **Echo Chamber** Knack ("retriggers don't decay Focus; top card retriggers +1"), a Sleight "glue" piece, the Eras / Epoch vocabulary; several named pieces are gone or changed (Snowball, Flash Flood, Gnomes, Rhythm retired, Sapling retired, Clockmaker retired, Time Bank banned in Flow). Source: docs/archive/SYNERGY_COMBOS.md; js/data/*.js
- Its pool targets against today: it asked for about 150 Tricks, 16 to 20 Knacks, 24 to 30 Sleights and warned "Don't exceed ~150 - returns flatten and balance load climbs". Today: 178 live Tricks (plus 24 fused), 111 Knacks, 57 Sleights. Source: docs/archive/SYNERGY_COMBOS.md; pool dump
- **FOCUS_IDEAS.md**: summarised under key question 7 (premise: lower the cap, "max Focus = a slot pull"; FATE mode marked to build; Payout, Focus-currency, Pulse / Redline / Flatline, Prestige, Delayed Gratification and the max-Focus boss unbuilt). Source: FOCUS_IDEAS.md
- **MILESTONES.md section 8** (owner's answers, r725): the curve is for "a 9s-a-hand player"; "What grows a run after the tray is full: finding synergies first (most of the run), natural scaling on top once a group is locked. The owner's shares: natural scaling at least 10% of any build, Tricks 30 to 40%, the rest open: Sleights, buffed cards, a big grid, improvements. Each lever should be able to carry 25%+ of a run on its own if leaned on." "Reward odds: no leaning the odds toward what you have taken; random is fine as long as every reward type can carry its 25%. A Knack or a common event that lets the player ask for more of a reward type is the acceptable form". Source: MILESTONES.md 8
- **MILESTONES 8d** (4,000 random builds, 9s a hand, regression on log score, r² 0.68): a Trick x1.23 each (x2.3 at 4); Hand Limit +1 x1.6; a scaling rung x1.14 (x3.6 at 10); an upgrade x1.07; a buffed deck card x1.004; a row or column x1.01; a Knack x0.97; +1 swap or discard x1.0. "Tricks and scaling are already the two biggest levers ... Selection Size is the hidden third ... Buffed cards, rows / columns, swaps / discards and Knacks read as nothing for this bot and that is the bot, not the game". Source: MILESTONES.md 8d
- **MILESTONES 8e**: shared tag = no gain on average (table under key question 1); "Improving the Tricks is the strongest single lever"; "Stacked, the three levers multiply (x5.3 / x6.4): the game's growth is multiplicative, so a goal curve has to be too." Source: MILESTONES.md 8e
- **MILESTONES 3b / 3c**: "Each extra Trick multiplies the round by about 1.4x ... The taper in the real game is the TRAY CAP (5), not diminishing returns"; "The tray fills during Q1 (4.5 Tricks at the first review). From there the bot's Trick count never moves. Everything after Q1 is natural scaling, limits and random improvements." "One Trick in ten doubles a run on its own." Source: MILESTONES.md 3b, 3c
- **TRICK_AUDIT.md** (r804, bonuses only): averaged each rarity by payout type and listed outliers; found "Rare's per-card numbers are no higher than common's" and the epic flat-mult group at the common level; its recommendations were applied in r810 and r817 (toward each rarity's average), and the base card buff went to +25. It does not look at conditions or synergy. Source: TRICK_AUDIT.md; CLAUDE.md r804, r810, r817
- **SCORING_REWORK.md**: per-Trick behaviours walked in tray order, "A second copy of a Trick counts", "Tray order can mean something", stage 3 at 79 of 198 Tricks; the owner's open calls are copies' versions, whether tray order changes results, and rounding. Parked behind it: per-copy beats. Source: SCORING_REWORK.md
- **js/data/engines.js** (r576) is the newest curated statement of "what genuinely works together" and is wired into two events (Free Pick, Theme Draft). Source: js/data/engines.js; js/events.js

### Inferences
- The owner's complaint ("find the highest scoring Trick and that is it") matches the measurements: a Trick is worth x1.23 to x1.4 whatever its tag, the tray is full by the end of Q1, and after that growth comes from systems the player does not choose between (natural scaling counts plays; upgrades land at random). The docs' own prescription (8 to 10 families, each a closed 4-link chain, made legible) was half built: the families exist as lists, but the "loop closes" test passes only for pauses, replays and discards.
- Two of the three loop-closers the combo note celebrated are weaker now: Clockmaker is retired and rewinds are capped at the level's start.
- Pool size is past the note's own ceiling for Tricks (178 against 150) and far past it for Knacks (111 against 16 to 20), so the chance of seeing both halves of any specific two-piece link in one run is lower than the note's 11% estimate assumed.

### Gaps
- OPEN_DECISIONS.md, SELF_IMPROVEMENT.md, PD_COVERAGE.md and CARD_MECHANICS.md were not read; they may hold further unbuilt build ideas (PD_COVERAGE lists system groups with no meta-tree node, including "Cards and the deck").
- No human-play data exists in the repo to check the bot's findings on stock, buffed cards and Knacks.

## Key question 12: Protocols (what each one changes)

### Takeaway
A protocol is a rule set laid over Flow or the Schedule (`ACTIVE_MODE` is the base mode plus the protocol's flag), chosen on the run screen with its own difficulty ladder, and it is the required first home for any new core rule. Twelve exist; several already test "build-shaping" rules (Precision for long hands, Hyperfocus and Limitless for resources, Dexterous for Sleights as cards, Agentic for line hands).

### Cited Findings
- "Every new mode is built as a PROTOCOL of those two (js/protocols.js), never as its own card." A protocol row may carry `mode` (laid over the base mode), `open` (outside the unlock chain), `need` (a lock), `bases` (which modes it fits) and `launch` (plays its own mode). Order of the unlock chain: Standard, Dexterous, Precision, Limitless, Hyperfocus. Source: CLAUDE.md (Modes); r748, r749, r776; js/protocols.js
- One line each, from the table and its sentences:
  - **Standard**: "No changes."
  - **Dexterous**: "Every Sleight is dealt a rank and a suit. Sleights count as cards in a hand and do their thing when played. They are four times as common in rewards. Two start in the deck." Unlock Knack: Ambidextrous.
  - **Precision**: "A flat speed bonus. Longer hands make more Focus." (details under key question 6). Unlock Knack: Measure Twice.
  - **Limitless**: "Every limit starts at its max. One reward a level-up, and every pick shows 2 options. After the second boss, quotas are doubled." Unlock Knack: Insatiable.
  - **Hyperfocus**: "Every Focus you make is doubled. Focus fades 3 times as fast. The Focus Limit is the usual one." Unlock Knack: ADHD.
  - **Past Capacity** (locked until 100 Flush of 3s played, ever): "No wild cards. Eight Crowns ... and thirteen Crescents ... on top of the 52: 73 cards. Start with Short Suit". Unlock Knack: Curio.
  - **Undersight** (locked until a QRL notice has printed 20 times): "No QRLs. Card buffs are twice as strong." Starts with the Undersight and Overachiever Knacks; card rewards and card events 3 times as common.
  - **Turbo**: "A shorter run. More rewards in Flow." Flow's quarter clock is halved and every reward comes twice; the Schedule takes one booking a slot.
  - **Crunch** (Schedule only): "One clock for the whole quarter."
  - **Agentic**: "Hands in a straight line play themselves." A chain of line hands applies Focus more times. Unlock Trick: Employee of the Month.
  - **Letters**: "Letter tiles. Hands are words." 77 tiles, three colours, 5x5 board, a 74,938-word list; 54 entities banned.
  - **Stacked** (launches its own mode): "The whole deck on the board, in stacks. Its own rules." No fall, no Focus, cards under a selected cell can be pulled into the hand.
  Source: js/protocols.js `PROTOCOLS`, `PROTO_KNACKS`; CLAUDE.md r748 to r750, r776, r783, r792, r799, r801, r875, r904, r730
- A protocol can gate a Knack or a Trick behind a win ("winning a run of a protocol unlocks its Knack"; `pwin:<protocol>` unlock rows), which is how a protocol's rule later becomes an optional build piece in every mode. Source: js/protocols.js; CLAUDE.md r748, r802
- Flow's own structure matters for any new rule: one reward a level-up, a challenge card on even levels, Line Quotas every fifth level, fixed review levels 9 / 14 / 20 / 24 with a level cap, one 8:00 clock a quarter. Source: CLAUDE.md r900, r903, r874

### Inferences
- The protocol pattern is "start-of-run rule + a Knack that carries a lighter version of the rule into other runs". That is an existing route for trying a core change (a slower deal, slot-restricted Tricks, a different job for Focus) without touching Standard.
- No protocol today changes the tray (slots, order, or which Tricks may sit where) or the deal rate; Precision, Hyperfocus and Stacked are the only ones that change what Focus is.

### Gaps
- Balance of the protocols is unmeasured; tools/sim can run a protocol by flag but CLAUDE.md records no results beyond Standard, and the bot cannot use Sleights, so Dexterous is outside what it can test.
