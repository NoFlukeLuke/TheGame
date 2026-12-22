# Machine-building roguelikes: how Ballionaire, Nubby's Number Factory, Slots & Daggers and CloverPit create build archetypes through placement, triggers and restrictions

Researched 2026-12-19. Read this first:

- **Item text below is paraphrased, not verbatim.** The fetch tool summarised each wiki page and paraphrased effect text. Names, tags, numbers and slot references are as the wiki pages gave them, but nothing here should be quoted as the game's exact wording.
- **Source quality differs by game.** Ballionaire, Nubby's Number Factory and CloverPit have wiki.gg wikis with full item tables (the Ballionaire wiki marks its own Triggers page as incomplete). Slots & Daggers has no wiki.gg wiki; the only item database found is a third-party site, slotsanddaggers.cc, whose authorship and accuracy I could not check. Treat its numbers as unverified.
- Peglin was not researched (not needed: the four main games gave enough).

Source keys used below:
- [B-Trig] https://ballionaire.wiki.gg/wiki/Triggers
- [B-Boon] https://ballionaire.wiki.gg/wiki/Boons
- [B-Wikipedia] https://en.wikipedia.org/wiki/Ballionaire
- [N-Items] https://nubbysnumberfactory.wiki.gg/wiki/Items
- [N-Perks] https://nubbysnumberfactory.wiki.gg/wiki/Perks
- [N-Play] https://nubbysnumberfactory.wiki.gg/wiki/Gameplay
- [N-Wikipedia] https://en.wikipedia.org/wiki/Nubby%27s_Number_Factory
- [S-Builds] https://slotsanddaggers.cc/guides/builds-overview/
- [S-Symbols] https://slotsanddaggers.cc/symbols/
- [S-Wikipedia] https://en.wikipedia.org/wiki/Slots_%26_Daggers
- [S-SteamGuides] https://steamcommunity.com/app/3631290/guides/
- [S-CNGuide] https://steamcommunity.com/sharedfiles/filedetails/?id=3593235837
- [S-PSN] https://forum.psnprofiles.com/topic/195088-simple-strat-to-carry-you-to-the-platinum/
- [S-WinGG] https://win.gg/guide-mechanics-slots-daggers-slot/
- [C-Charms] https://cloverpit.wiki.gg/wiki/Lucky_Charms
- [C-Act] https://cloverpit.wiki.gg/wiki/Charm_Activation
- [C-Escapist] https://www.escapistmagazine.com/cloverpit-explained/
- [C-Wikipedia] https://en.wikipedia.org/wiki/CloverPit

---

## 1. Ballionaire: trigger types, synergy families, boons, and what limits create decisions

### Takeaway
Ballionaire's builds come from printed TAGS on every trigger (Holder, Carryable, Spawner, Ager, Limited, Vehicle, Chain, Cluster, Stackable, Shy, Attackable and more) plus adjacency and ball-type conditions; a trigger is rarely strong alone, it is one half of a producer / payoff pair. The three families the reader named map directly onto tags: carry = Carryable + things that count what the ball carries, deposit = Holder + things that add deposits, spawn = Spawner + things that count or multiply spawned balls.

### Cited Findings

**Structure**
- The player drops balls onto one board of pegs ("triggers"); each ball triggers the pegs it touches and earns money. After each turn the player is shown three new pegs and permanently adds one. The goal is to reach a money target that rises over time. ([B-Wikipedia](https://en.wikipedia.org/wiki/Ballionaire))
- Developer newobject (Seattle), publisher Raw Fury, released 10 December 2024 for Windows, built in Godot. Metacritic 76; critics compared it to Peggle; criticisms included unclear explanations of certain pegs and limited content. ([B-Wikipedia](https://en.wikipedia.org/wiki/Ballionaire))
- The money target is called a TRIBUTE and a tribute spans several DROPS: boons refer to "the current Tribute", "remaining drops", "after each tribute" and "once per drop". ([B-Boon](https://ballionaire.wiki.gg/wiki/Boons))
- Two limited meta-resources exist, REROLLS and REMOVALS, and many effects key off spending them (see boons below). ([B-Boon](https://ballionaire.wiki.gg/wiki/Boons))
- The wiki lists about 124 triggers in four groups: Common 28, Uncommon 36, Rare 35, Undraftable 25 (undraftable ones are created by other triggers or granted as Treasure / Gem / Spell / Meal drafts). ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))

**Keywords and tags the game prints** ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))
- Bonked (a ball hits the trigger; variants "bonked from below", "bonked by a Fire / Water / Coin / Arrow ball"), Each drop / during the drop, Tribute, Carry / Carryable, Hold / Holder, Consume, Charges / Limited, Cooldown, Age / Ager, Mult, Adjacent, Stackable, Spawner, Mover, Vehicle, Attackable, Secret, Undraftable, plus category tags Unique, Shy, Interactive, Permanent, Chain, Cluster, Obstacle, Hat, Weapon, Food, Meal, Ingredient, Plant, Animal, Spell, Gem, Treasure.

**Named triggers by family (effects paraphrased)** ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))

Carry family (the ball picks things up, other triggers pay for what it carries):
- Bread [Carryable, Food, Ingredient]: earns money and is carried when bonked. Cooldown.
- Tomato [Carryable, Cluster, Food, Ingredient]: earns money, repeats once per adjacent Tomato, then is carried.
- Sword [Carryable, Weapon]: carried; deals 3 extra damage to Attackables.
- Torch [Carryable]: carried; the ball counts as a Fire ball while carrying it (a converter between families).
- Wallet [Carryable]: carried; the first Mover bonked while carrying it spawns a Coin ball.
- Bus [Vehicle]: ball rides it; earns money per carryable picked up while riding.
- Shopping Cart [Vehicle, Rare]: ball rides it; picks up two of each carryable it bonks.
- Cash Register [Spawner]: spawns one Coin ball per DISTINCT carryable the ball carries.
- Hungry Mouth: earns money per Food the ball carries, then consumes that Food.
- Chef's Pan: consumes two different Ingredients and spawns an adjacent Meal trigger (Pizza, Caprese Salad, Grilled Cheese are undraftable Meals with charges).

Deposit / hold family (triggers that keep balls or items and pay per thing held):
- Ballmart [Holder, Common]: takes the ball's carryables; pays per carryable held; clears after each tribute.
- Piggy Bonk [Holder, Animal]: holds Coin balls; earns money for each held coin.
- Investment Bonk [Holder]: holds Coin balls; adjacent triggers get +0.1 mult per held coin.
- Recycling Bin [Holder]: holds the ball itself; earns money per held ball.
- Well [Holder]: holds Water balls; at 3 held it consumes them, pays, and grants a Reroll.
- Whale [Spawner, Holder, Animal]: holds balls; ejects all of them when full, paying for each.
- Egg Carton [Holder, Rare]: holds up to 12 Egg balls; adjacent triggers get x8.0 mult when full.
- Dam [Holder, Spawner, Rare]: holds Water balls (limit tied to your rerolls); spawns 2 Water balls per held ball each drop.
- Mine Cart [Vehicle]: when the riding ball triggers a Holder deposit, it causes one extra deposit.

Spawn family (make more balls, then pay per ball or per ball type):
- Balloon [Spawner]: spawns a Balloon ball when bonked. Cooldown.
- Brick [Spawner]: earns money; spawns a Coin ball only when bonked FROM BELOW.
- Nest [Spawner, Limited] and Chicken [Animal, Spawner, Limited, 12 charges]: spawn Egg balls; destroyed when out of charges.
- Campfire / Credit Card / Ice Cubes [Spawner, Limited]: spend one charge each drop to spawn a Fire / Coin / Water ball; when empty Campfire becomes Smoke, Credit Card becomes a Credit Card Bill (an Ager that turns back into a Credit Card after age 3), Ice Cubes are destroyed.
- Cairn [Spawner, Stackable]: stacks onto an adjacent Cairn; spawns one Rock ball per Cairn in the stack.
- Volcano / Lake [Spawner]: consumed when bonked; spawn a Fire / Water ball.
- Firecracker [Spawner, Unique]: once per drop, when bonked by a fire ball, launches a ball that explodes at the top and rains fire balls.
- Topaz [Gem, undraftable]: adjacent Spawners have a 10% chance per Topaz to spawn an extra ball.

Age family (pays for patience):
- Tree [Ager, Plant]: earns when bonked from below; +0.1 mult per age.
- Caterpillar [Ager, Animal]: destroyed if bonked; becomes a Butterfly (spawns a Butterfly ball every drop) if it reaches age 5 unbonked.
- Time Capsule [Ager, Rare]: if removed after age 10, grants 3 standard trigger drafts.
- Tanning Chair: when bonked by a fire ball, ages all adjacent Agers by 1. Wisening Wand [Carryable, Treasure]: any Ager bonked while carrying it gains 1 age. Citrine [Gem]: gives a random adjacent Ager an extra age each drop.

Charge / Limited family (a battery economy):
- Battery [Limited]: each drop gives one charge to each adjacent Limited trigger. Kiln: when bonked by a fire ball, adds 1 charge to each adjacent Limited trigger. Outlet [Limited]: when any Outlet would gain a charge, all Outlets instead give one to a random adjacent Limited trigger. Refrigerator [Limited, Unique, 3 charges]: spends a charge to skip an adjacent trigger's cooldown. Greenhouse [Limited]: adjacent triggers get x1.1 mult per charge.

"Do NOT hit it" family (Shy):
- Cactus [Plant, Shy]: pays only if not bonked during the drop; consumed if bonked. Hammock: pays if not bonked; x2.0 per adjacent Plant. Crystal Ball [Shy, Unique]: if not bonked during the drop, standard drafts offer an extra choice. Juggler [Stackable, Shy]: earns every second during the drop per stack.

Sequence / shape families:
- Cave [Chain]: x2.0 mult for each other Cave bonked consecutively before it. Gem Mine [Chain]: 10% per identical consecutive Chain to grant a Gem draft.
- Clover [Plant, Cluster]: placing a cluster of 4+ Clovers turns them into Lucky Clovers (carried; improve chance tests by 25%).
- Whistle: adjacent triggers get x2.0 until the Whistle itself is bonked, which switches it off for the rest of the drop. Candle: lit by a fire ball, stays lit until the next tribute; adjacent triggers x2.0 while lit.
- Bow: places a Bullseye when placed; when bonked shoots an Arrow ball at the FURTHEST Bullseye; Bullseye gives adjacent triggers +1.0 mult per metre the arrow travelled (rewards placing the two far apart).

Position-restricted triggers:
- Anchor [Common]: earns when bonked; "can only be placed in the bottom row".
- Happy Drama Mask [Hat, undraftable]: must be placed adjacent to a Sad Drama Mask; the ball earns 3x while wearing it. Sad Drama Mask [Hat, Permanent] gives x0.0 (no money) when worn and immediately drafts the Happy mask: a pair with a built-in cost.
- Teleporter [Mover]: once per drop, teleports the ball to a random Teleporter ABOVE it (so it needs a second copy higher up).

**Boons that push a single machine (effects paraphrased)** ([B-Boon](https://ballionaire.wiki.gg/wiki/Boons))
- Carry: Fanny Pack (balls that earn gain +0.1 mult per Carryable carried); Astronaut Helmet (a ball leaving the TOP earns $800 plus $800 per Carryable); Fishing Trophy (a ball leaving the top spawns one Fish ball per unique Carryable); Toque (every dropped or spawned ball carries an Ingredient); Shopping List (once per drop a ball leaving the screen with a Carryable teleports back to its spawn point); Mouse Trap (balls cannot be destroyed while carrying Food).
- Deposit: Bag of Holders (immediately drafts and places 3 Holders); Abacus (each reroll gives every Holder 1 deposit); No Vacancy Sign (SKIPPING any trigger draft gives Holders 1 deposit); Blender (pools all Holder deposits and redistributes them equally); Half-Off Coupon (first time each drop a Holder holds a whole ball, drop a new half-ball of that type).
- Spawn: Receipt (each ball spawned during the drop earns $800); Waterfall (each Water ball spawn also spawns an extra); Invearth (Spawners invert the gravity of balls they spawn); Chonken (after each tribute gain a Nest).
- Charges: Backup Battery (Limited triggers start with 3 extra charges); Jumper Cables (two Limited triggers placed adjacent both gain 3 charges); Tire Pump (each reroll gives all Limited triggers 1 charge); Donut (when a Limited trigger uses a charge, adjacent triggers gain +1.0 mult); Douter (when a Limited trigger uses a charge, spawn a Ghost ball).
- Age: Hourglass (each reroll ages all Agers by 1); Gross Michel (Agers age twice as fast); Birthday Cake (the first time each Ager is bonked the ball teleports back to its spawn point).
- Destruction: Tombstone (when a trigger is destroyed earn $800 and spawn a Ghost ball); Smokestack (a random Stackable gains +1 stack when a trigger is destroyed); Paper Shredder (after destroying or removing 10 triggers gain a draft); Scarecrow (up to X times per drop, where X is the current tribute, a destroyed trigger resets ALL cooldowns).
- Board shape: Ginger (bottom-row triggers x2.0); Eye of Abundance (a bonk on a top-row trigger repeats once if both survive); Deodorant (triggers get x1.2 per EMPTY adjacent space); Vacancy Sign (removing a trigger gives each adjacent trigger x1.1); Boomerang (a ball leaving top or bottom without hitting anything reverses gravity once).
- Resource conversion: Swiss Army Knife (rerolls and removals interchangeable); Trowel (removing a trigger gives 3 rerolls); Hopscotch (skipping a draft gives a reroll); Air Conditioner (each reroll grants a cooldown skip); Winner's Cup (the first time you out-earn the current Tribute, gain rerolls equal to the remaining drops); Eject Button (a ball hitting the bottom bounces up once, limited to as many balls as you have rerolls).

**Limits that create decisions**
- Most triggers have a Cooldown; several boons and triggers exist only to skip cooldowns (Refrigerator, Garnet, Running Cap, Water Mill, Air Conditioner, Scarecrow). ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers), [B-Boon](https://ballionaire.wiki.gg/wiki/Boons))
- Limited triggers hold charges and are destroyed or transformed when empty. ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))
- "Once per drop" caps appear on strong effects (Teleporter, Firecracker, Captain's Hat, Garnet, Shopping List, Half-Off Coupon). ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers), [B-Boon](https://ballionaire.wiki.gg/wiki/Boons))
- Several payoffs reset at the tribute boundary: Ballmart clears after each tribute, Candle stays lit only until the next tribute, Silo's harvested earnings clear after each tribute. ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))
- The player adds exactly one of three offered triggers per turn, permanently. ([B-Wikipedia](https://en.wikipedia.org/wiki/Ballionaire))

### Inferences
- The game never tells the player "build carry"; it prints a tag on the producer (Carryable) and the same word in the payoff's text ("per carryable the ball carries"). The build is discovered by matching words. This is cheap to copy: tag items in ordered slots with a family word and write payoffs that count that word.
- Every family has four roles: a PRODUCER (Bread), a COUNTER / payoff (Cash Register), an AMPLIFIER that only helps that family (Shopping Cart, Topaz, Mine Cart) and a CONVERTER that lets one family feed another (Torch makes a carry ball count as Fire; Wallet turns a Mover bonk into a Coin spawn; Cash Register turns carried items into spawned balls; Dam turns held water into spawned water). Converters are what make two half-builds click together.
- "Set up, then cash in" is done with thresholds (Egg Carton x8 only at 12 eggs; Well pays at 3 water; Whale ejects only when full; Caterpillar pays only at age 5 unbonked; Time Capsule pays only if removed after age 10) and with tribute-boundary resets, so the player has a sub-goal with a deadline inside each tribute.
- Negative-space rules (Shy: do not hit it; Whistle: buff until hit; Deodorant: reward empty neighbours; skipping a draft feeds Holders) create builds about what you choose NOT to do, which directly counters "just take the highest-scoring item".
- Rerolls and removals double as a build resource (Hourglass, Abacus, Tire Pump, Eject Button, Dam's hold limit), so hoarding a currency is itself an archetype.

### Gaps
- The wiki has no page for tributes, drops, boards or balls (its to-do list says so), so I could NOT verify: how many drops a tribute has, how many tributes a run has, the tribute targets, how many balls are dropped per drop, when boons are offered, the board's size or how many triggers it can hold, or what the "Unique", "Permanent" and "Interactive" tags enforce. No number for any of these is given here on purpose.
- Many boons on the wiki have "no description listed" (Bag of Movers, Zoo, Stop Sign, Last Will and others).
- No developer interview or design write-up was retrieved, so nothing here is the designer's stated intent.
- The reader's phrase "carry synergies, depositing synergies, spawning synergies" matches the Carryable / Holder / Spawner tags, but I found no official page that lists "synergy families" under those names.

---

## 2. Nubby's Number Factory: rounds, item types, slot-restricted items, force-triggers and what stops loops

### Takeaway
Items sit in up to 7 numbered slots in a row; each item has its own natural trigger condition, and PERKS (plus a few connector items) FORCE-TRIGGER items by slot number or neighbour direction. The strongest item class, Corrupted items from the Black Market, cannot be force-triggered at all, and a penalty class, Evil items, lands in a fixed slot and cannot be moved, sold, upgraded or destroyed. So the build puzzle is "which item do I put in the slot my perks hit, and which strong item do I accept will never be hit".

### Cited Findings

**Round structure**
- The player launches Nubby, a living ball, into a board of pegs. Peg values are powers of two; a peg halves when Nubby pops it. Each round has a quota; reaching multiples of the quota restores extra lives and restocks the board, which raises peg values. ([N-Wikipedia](https://en.wikipedia.org/wiki/Nubby%27s_Number_Factory))
- Popping a peg scores its value; halving reduces value without scoring; popping every peg (a board clear) doubles total score. If the score exceeds the target the board restocks once per time the target was exceeded (capped at 9999) and each restock grants 1 coin. ([N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))
- Shops appear roughly every 5 rounds, a perk roughly every 10, a boss every 20 (rounds 20, 40, 60, 80); endless mode follows round 80. ([N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))
- The round target is the total value of all pegs times a multiplier that depends on how many shops have been visited (the Black Market does not count). ([N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))
- Developer and publisher MogDogBlog Productions; Steam release 7 March 2025; critics compared it to Balatro, Peggle and Ballionaire; criticism focused on balancing and low replay value. ([N-Wikipedia](https://en.wikipedia.org/wiki/Nubby%27s_Number_Factory))

**Item slots and item classes**
- Inventory is upgraded at Nubby-Mart for 5 coins a step up to a maximum of 7 slots. Buying all inventory upgrades unlocks Cafe Nubby (one of three single-use Food items). ([N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))
- 69 base items as of v1.4.1: Standard (Nubby-Mart) 37 (27 Common, 8 Rare, 2 Ultra Rare), Corrupted (Black Market) 14, Evil (Nubby Trials) 9, Food 18. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- **Corrupted items "cannot be force-triggered by any means".** They are obtained free, one of three, at the Black Market, which is reached by getting a Suspicious Key and can be visited twice per 80-round run. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items), [N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))
- **Evil items** spawn on select rounds in a select slot, destroying any item already there; they "cannot be upgraded, moved, sold, or destroyed by ANY means" but CAN be force-triggered (which is usually bad for the player). ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- Items have a trigger condition printed in yellow; trigger keywords are Pop, Double, Halve, Summon, Bounce and Wall Hit. A Disabled item cannot trigger until the round ends. ([N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))

**Named items (effects paraphrased)** ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- Cactus (Common): after 5 pegs pop, a quill pops 1 peg.
- Kazoo (Common): every 1.5s, doubles a random peg.
- Squirmy (Common): after 5 pegs pop, gains +5 per prior trigger this round (a scaler that wants to be force-triggered).
- Broken Socket (Common): when the item to its RIGHT triggers, 25% chance to create a chain bolt.
- **E-Block** (Common): has no trigger of its own ("Force-triggered"); passes the force-trigger to the item on its LEFT, with a 15% chance of an extra force-trigger.
- **T-Block** (Common): "Force-triggered"; 100% chance to force-trigger BOTH neighbours; its odds drop 20% per success and reset when the round ends.
- Squid (Rare): when Nubby launches, turns the item on its left into its non-upgraded version for the round (a neighbour penalty).
- All-Seeing Pyramid (Rare): when Nubby dies, a god ray pops random pegs once per SLOT #1 trigger this round (a payoff that counts how often one named slot fired).
- Lobster Claw (Rare): every 3s, each item in inventory scores points equal to a random peg's number (pays for a full row).
- Toy Fish (Corrupted): on first peg popped, 2 random pegs copy the first peg's number; 4 if it sits in slot 7.
- Asbestos (Corrupted): after 5 pegs are halved, mimics the non-upgraded effect of the item in slot 2 but keeps its own trigger.
- Wingless Fly (Corrupted): on first peg popped, if that peg is the highest peg, total score x2.5.
- Mannequin Head (Corrupted): on first peg popped, cuts the round goal 30% and halves all pegs.
- Fish Man (Corrupted Rare): every 1s, triggers the most recently obtained perk (an item that triggers a perk, the reverse of the usual direction).
- Flibby Flobbies (Corrupted Rare): on first peg popped, ALL perks force-trigger the item to its left once.
- Evil examples: Broken Figurine ("Force-triggered": destroys both neighbours); Rodent Bones (every 1s disables the left-most non-disabled item other than itself for the rest of the round); Dollhead (if the round goal is passed more than once, kills Nubby); Homunculus (after 5 wall hits Nubby loses 50% of total points).

**Perks: the force-trigger layer (effects paraphrased)** ([N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks), [N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))
- "All perks force-trigger an item." 31 perks as of v1.4.1 (22 Common, 6 Rare, 3 Ultra Rare).
- Slot-addressed: Ray-Gun (when a peg is fully popped, 40% to force-trigger slot #3); Trophy (after passing the round goal once, force-trigger slot #3 three times); Speedy (when Nubby dies within 1.5s of the round starting, force-trigger slots #1 to #3); Battery (Ultra Rare: when the slot #5 item triggers, the slot #4 item triggers 10 more times); Penny (Ultra Rare: on first peg popped, force-trigger slot #4 once per 7 coins held); Enlightened (Ultra Rare: on first peg popped, force-trigger slot #3 once per perk owned); Candle (on death, if the goal was passed, trigger slot #5 twice).
- Edge-addressed: Kebab (on death, 50% to force-trigger the RIGHTMOST item); Drainer (after 10 pegs pop, force-trigger the LEFTMOST item but lose 3% of total points).
- Whole row: Cheesy (every 3s force-trigger all items); Chaotic (every second force-trigger one random item); Charity (on death, if the goal was passed twice or more, trigger all items but lose 25% of total points).
- Slot conditions: Mystery Box (when Nubby launches and slot #1 is EMPTY, a random item appears there, triggers 3 times and vanishes at round end); Snakey (disables the slot #2 item).

**What limits chains**
- Class exemption: Corrupted items cannot be force-triggered. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- Decaying odds: T-Block's chance drops 20% per success and resets each round; E-Block's extra trigger is 15%; Ray-Gun 40%; Kebab 50%. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items), [N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks))
- Costs paid in score: Drainer costs 3% of total points per use, Charity 25%. ([N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks))
- Direction: connectors pass triggers only one way (E-Block left, Broken Socket watches its right, Flibby Flobbies hits its left), so a chain runs out at the end of the row. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- The wiki states no global cap on chain length, no per-round trigger limit and no fixed order for simultaneous triggers. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))

### Inferences
- This is the closest existing model to the reader's "per-card Tricks only in certain slots, primes and forced triggers only where they are not". The three levers Nubby's uses are separable: (a) perks ADDRESS A SLOT NUMBER rather than an item, so the tray order is the build; (b) a whole class is EXEMPT from forced triggers in exchange for being stronger; (c) a few items are PURE CONNECTORS with no effect of their own that only relay a forced trigger sideways.
- Slot-addressed perks make every slot a different job: slot #3 is hit by four different perks, slot #5 feeds slot #4 through Battery. A player holding Trophy and Enlightened has a mini-goal ("find the best thing to stand in slot 3") that has nothing to do with raw item power.
- Because Corrupted items cannot be forced, they are best in slots no perk addresses, and the player's 7 slots split naturally into "engine slots" and "exempt slots". The exemption does not need a placement rule to shape the row; the perks do that.
- Mystery Box (wants slot #1 empty) and Snakey (disables slot #2) show slot rules used as costs: a perk can demand a hole in the row.
- Loop safety is handled per connector (decay, low odds, one direction, score tax) rather than by a global cap, per the wiki. The "it always crashes after round 1500" note suggests numbers are allowed to run away in endless.

### Gaps
- I found nothing on "black holes" or "supernova" in Nubby's Number Factory on its wiki's Items, Perks or Gameplay pages or on Wikipedia. I cannot confirm such a system exists in this game. (CloverPit has a charm named Black Hole; that may be the source of the association.)
- Not verified: the starting number of item slots, how items are upgraded (items do have upgraded and non-upgraded versions per Squid and Asbestos), how lives / shots per round work, whether items resolve left to right when several fire at once.
- The fandom wiki returned a payment error and a wiki.gg "Force-Trigger" page does not exist, so the force-trigger definition comes only from the Gameplay and Items pages.
- Item text is paraphrased; the reader asked for real text and I could not obtain verbatim strings.

---

## 3. Slots & Daggers: how a spin works, the "x2" symbol, and positional / sequencing rules

### Takeaway
The best-supported reading is that the "x2 node" is the RESPIN symbol (its icon reads x2): landing it respins 2 reels, which several sources describe as the PREVIOUS two reels. Players build a loop by thinning their reels to a few symbol types so that respins keep re-landing the same amplifier (Bomb) and self-respinning symbols (Spin Blade, Diamond). I could not confirm the exact rule from a primary source.

### Cited Findings

**Basics**
- Developed by Friedemann Allmenröder (Berlin), published by Future Friends Games; released for Windows and macOS on 24 October 2025. The player picks three starting "symbols" (weapons, shields, coin items); fights are a series of battles per area; critical hits are landed through reflex minigames; tokens buy or level up equipment and passives between battles; poker chips at run end buy permanent "microchips". ([S-Wikipedia](https://en.wikipedia.org/wiki/Slots_%26_Daggers))
- Matching symbols trigger effects (daggers deal damage, shields block); coins buy modifiers, additional reels and stat upgrades. ([S-WinGG](https://win.gg/guide-mechanics-slots-daggers-slot/))

**What the "x2" is**
- A third-party item database lists a symbol named Respin of type "Respin" (cost 10) and states "Respin symbol: respins 2 reels", and a separate Respin POWER-UP that "respins 5 reels, once per turn". It lists no symbol called "x2" or "Double". ([S-Builds](https://slotsanddaggers.cc/guides/builds-overview/), [S-Symbols](https://slotsanddaggers.cc/symbols/))
- A Chinese-language Steam guide names the same component "重新旋转（×2）", that is "Respin (x2)", and lists it in its core loop with Diamond and Spin Blade; it says the respin "pulls the progress to the left" and that the spin "basically only happens on the first slot". Note: Steam has since removed this guide for a guidelines violation, so treat it as unverified. ([S-CNGuide](https://steamcommunity.com/sharedfiles/filedetails/?id=3593235837))
- A PSNProfiles forum post describes the x2 symbol as respinning the previous 2 reels and advises taking Bomb and x2 late in a run. I saw this only as a search-result summary; the page itself returned 403. ([S-PSN](https://forum.psnprofiles.com/topic/195088-simple-strat-to-carry-you-to-the-platinum/))
- Steam guide summaries name "bomb, saw, x2" together as the pieces to get first ("Get bomb as soon as possible, also the saw, and the x2"), then remove other components. ([S-SteamGuides](https://steamcommunity.com/app/3631290/guides/))

**The loop players build around it** ([S-Builds](https://slotsanddaggers.cc/guides/builds-overview/), third-party, unverified)
- Bomb is an AMPLIFIER, not an attack: +5 magic damage per bomb rolled this turn at level 1, +11 at level 5, and it multiplies with crits. The damage formula given is base damage x level multiplier + (damage per shield x current shield) + (damage per coin x current coins) + (bomb bonus x bombs rolled this turn).
- Spin Blade (15 physical) "self-respins after attacking"; Diamond gives +1 coin per roll and respins. Energizer adds +1.2 magic per trigger.
- "Respin engines (Spin Blade, Respin, Diamond) make the reels spin more often", and Bomb's bonus stacks with each respin; the guide rates the Bomb + Spin Blade build's ceiling as uncapped and names this as why amplifier builds out-scale direct-damage builds.
- A 3-match applies the symbol's crit multiplier; a 5-match applies crit multiplier x2. The site's home page mentions "3-adjacent crits" and "5-in-a-row mega crits".
- Reel count: the Golden Key power-up is described as a permanent +1 reel, "the 6th reel", implying 5 base reels.
- Build advice: "reel purity > diversity"; condense reels to 2 or 3 symbol types by mid-game to maximise 3-match odds; keep only one economy symbol. The guide says free symbol removal was removed in the current version and that a run may unlock at most 3 new items.
- Named archetypes: Bomb + Spin Blade (amplifier loop), Massive Blade (skill-check execution with Respin and Iron Shield), Poison (Poison Blade, Rotten Sword, Poison Sickle), Coin (Diamond, Penny Slinger, Coin; Penny Slinger deals +1.5 physical per coin held), Killing Curse (1 magic damage, crit x1000, a novelty).
- Per-turn caps on power-ups: Respin power-up once per turn, Crossbow 2 per turn.

### Inferences
- The "repeating pattern" is a re-roll loop, not a doubling multiplier: a respin symbol that re-rolls earlier reels gives another chance to land (a) more respins and (b) an amplifier whose bonus counts "times rolled this turn". The loop's fuel is deck thinning (few symbol types) and its payoff is a counter that accumulates within a turn.
- Position matters because a respin acts on reels BEFORE it (per the forum post and the Chinese guide's "pulls progress to the left"), so where the respin lands decides what gets re-rolled. If accurate, this is a sequencing rule the player plans around: early reels are the ones that repeat.
- For the reader's game the transferable shape is: one slot whose effect is "replay the two slots to my left", plus an item that counts how many times it has fired this hand. That makes tray ORDER the machine, and it self-limits because the replay only reaches a fixed distance.
- Thinning as a build goal (removing items to make the loop reliable) is a "mini goal" independent of score, and the guide notes the designer made removal scarcer, which implies removal is a balance lever.

### Gaps
- No primary source (developer text, in-game text, official wiki) was found for what the x2 / Respin symbol does. Whether it respins the two reels to its left, two random reels or two chosen reels is NOT confirmed. The slotsanddaggers.cc database says only "respins 2 reels".
- Not verified: whether reels are stopped manually one at a time, the resolution order of symbols, whether adjacency of matching symbols is required for a crit (the site says "3-adjacent" in one place and "3-match" in another), how symbols are added to or removed from reels, whether reels can be locked.
- One review-aggregator snippet says enemies build "interruption pressure" as the player chains respins and can force-end a turn; I did not open that page (voxodyssey.com) and cannot vouch for it.
- slotsanddaggers.cc is of unknown authorship; its numbers may be out of date or wrong.

---

## 4. CloverPit: how charms create builds

### Takeaway
CloverPit sorts every charm into an ACTIVATION CATEGORY (Passive, Spin, Pattern, Red Button, Triggers Randomly, Round, Deadline, Discard, Purchase, Restock, 666 and others) and then sells "meta" charms that retrigger or recharge a whole category. Builds are therefore named by trigger type (red-button build, random-trigger build, discard build), and the strongest meta charms cost charm space.

### Cited Findings

**Structure**
- Each round the player uses a slot machine to pay a rising debt at an ATM; failing drops the player through a trapdoor and ends the run. Over 150 items. Developer Panik Arcade, publisher Future Friends Games, released 26 September 2025; inspired by Balatro and Buckshot Roulette. The Unholy Fusion DLC (9 April 2026) adds a Surgery Machine for fusing charms. ([C-Wikipedia](https://en.wikipedia.org/wiki/CloverPit))
- The player chooses how many spins to take in a round; tickets are earned at the end of each round and buy lucky charms from a store; a phone offers power-ups after the first round that can synergise with charms (for example a bonus for lemons and cherries); progress involves unlocking four drawer slots. ([C-Escapist](https://www.escapistmagazine.com/cloverpit-explained/))
- Charms have a rarity (Common, Uncommon, Rare, Legendary) and a ticket cost. ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms))

**Activation categories** ([C-Act](https://cloverpit.wiki.gg/wiki/Charm_Activation))
- Spin (once per spin, after all patterns are scored), Pattern, 666 (when the 666 symbol triggers; includes charms that prevent it and charms that profit from it), Red Button (when the red button is pressed), Round (start or end of a round), Deadline (start or end of a deadline; mainly scaling charms such as Hourglass, Calendar, Greedy King), Other Charm Trigger (fires whenever another charm activates; used only for scaling: Tarot Deck, Ace of Spades), Discard (when this or another charm is discarded), Purchase (every store purchase), Restock (when the store or phone is rerolled), Dying, Passive, Instant (only for charms that do not take space; fire once when obtained).

**Charges and the red button** ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms))
- "Triggered by Red Button" charms use charges; a charge is spent when the charm triggers and it recharges by 1 at the end of each round.
- "Triggers Randomly" charms fire at a printed percentage (Fake Coin 10%, Dynamo 40%).

**Meta charms that act on a category (effects paraphrased)** ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms))
- Nuclear Button (Legendary, 4 tickets): Red Button charms trigger one more time; costs 1 charm space.
- Megaphone (Legendary, 7): phone abilities trigger one more time; costs 1 charm space.
- Car Battery (Common, 2): restores all charges on equipped Red Button charms; does not take space. Super Capacitor and Electricity Meter also recharge Red Button charms (Electricity Meter on Restock).
- Horseshoe (Common, 3): randomly-triggering charms activate twice as often. Golden Horseshoe (Legendary, 4, Red Button): forces randomly-triggering charms to activate on the next spin; 10% risk of being discarded after 5+ uses in a round.
- Tarot Deck (Rare, 2): symbols multiplier +1 per lucky charm trigger; resets to zero if nothing triggers.
- Dung Beetle (Legendary, 5): discarding another charm increases all symbols by their base value.
- Hamsa (Uncommon, 2): patterns trigger one more time on the FIRST spin of a round. Rotated Hamsa (Common, 3): Luck +7 on the LAST spin of a round.
- Number 1 (Rare, 3, Red Button): yellow-symbol patterns trigger one more time for the round. Midas Touch (Rare, 3, Red Button): permanently boosts scored symbols for the round.
- Lucky Cat (Common, 1): earn coins equal to your interest when 3+ patterns trigger. Swole Cat (Legendary, 3): earn 4x interest when 15+ patterns trigger.
- Fake Coin (Common, 1): 10% chance of an extra spin with Luck +4.

**Space, self-destruction and position rules** ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms))
- Charm space is a build resource: Property Certificate adds 2 slots and Beach Hotel "makes space for 3 more Lucky Charms", while Megaphone, Nuclear Button and Hourglass each reduce space by 1. Some charms carry "Doesn't take space" (Car Battery, Cardboard House, Garbage, Trash Can, Dumpster).
- Self-discarding charms: Ankh (grants 2 extra rounds when about to die, then is discarded), Red Pepper (discarded after 12 activations), Fruit Basket (after 10 rounds), Ra's Book (after 3 triggers).
- Void charms (Abyssu, Vorago, Barathrum) temporarily ban an item and can re-trigger it when discarded.
- Drawer rules: Fraud is discarded if put in a drawer; Corpse pieces are discarded if inside a drawer at the end of any deadline and carry "Goes on slot" and "Cannot discard"; Skull spawns a random free charm in an available drawer at the start of each deadline; D20 replaces all charms inside all drawers at the end of each round.
- Some Legendary charms can only be obtained "through a phone call".

### Inferences
- CloverPit's retrigger design is the reader's "primes" problem solved by TYPE rather than by slot: one more trigger is granted to a named category (red button, patterns on the first spin, yellow patterns, phone abilities), never to "your best charm". A build is the decision to stack one category so the category-wide retrigger pays.
- The universal "+1 trigger" charms cost charm space or a discard risk, which is a clean model for making an extra-trigger effect a build commitment instead of a free add.
- Timing windows (first spin of a round, last spin of a round, 3+ patterns, 15+ patterns, "resets if nothing triggers") turn each round into a small sequencing plan: when to press the red button, when to spend charges.
- Charges that refill by 1 per round are a per-level resource budget for active effects, with recharge charms as the build that breaks the budget. This is close to the reader's "Tricks that give bonuses but cost stock".
- The discard category (Dung Beetle, Vorago, Black Hole, self-expiring charms) makes churn itself an archetype: the build wants short-lived charms.

### Gaps
- Not verified: the default number of charm slots, rounds per deadline, the debt amounts, the exact ticket rule per spin choice (a search summary of secondary guides said about 1 ticket for the 7-spin choice and 2 for the 3-spin choice, but I could not tie that to one page), whether duplicate charms are allowed, how Luck is computed, the full pattern list, and how the 666 symbol punishes the player.
- The wiki's Charm Activation page is a stub; I did not find any charm worded "once per round" or "once per deadline" in the portions read (about 200k of 215k characters).
- "Charms that trigger other charms" in the strict sense (charm A fires charm B's effect) was found only as category retriggers and as "Other Charm Trigger" SCALERS (Tarot Deck, Ace of Spades); I found no charm that directly fires one specific other charm.
- Charm tier lists disagree between guide sites on rankings and some ticket costs; costs above are the wiki's.

---

## 5. Across the games: restrictions that create builds, "set up then cash in", and spawner builds

### Takeaway
All four games make builds by (1) giving effects an ADDRESS (a slot number, a neighbour direction, a row, a tag or an activation type) instead of letting them hit anything, (2) exempting or taxing the strongest pieces, and (3) paying on a threshold or a boundary so the player works toward a moment. None of them relies on a single "more score" axis.

### Cited Findings

**Restrictions found, by kind**
- Fixed position: Ballionaire's Anchor can only be placed in the bottom row; Happy Drama Mask must be adjacent to a Sad Drama Mask. ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers)) Nubby's Evil items spawn in a select slot and cannot be moved. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items)) CloverPit's Corpse pieces carry "Goes on slot". ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms))
- Position bonus rather than position lock: Toy Fish doubles its effect in slot 7; Asbestos copies whatever is in slot 2; All-Seeing Pyramid counts slot #1's triggers. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items)) Ballionaire boons Ginger (bottom row x2.0) and Eye of Abundance (top-row bonks repeat once). ([B-Boon](https://ballionaire.wiki.gg/wiki/Boons))
- Slot-addressed extra triggers: Nubby's perks force-trigger slot #3, #4, #5, the leftmost or the rightmost item. ([N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks))
- Exempt from extra triggers: Corrupted items cannot be force-triggered by any means. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- Extra triggers that are a liability: Evil items can be force-triggered and usually harm the player; Broken Figurine destroys both neighbours when force-triggered. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items), [N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay))
- Decaying chance on repeaters: T-Block's odds drop 20% per success, reset each round. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- Cooldowns and once-per-drop caps: most Ballionaire triggers have a cooldown; Teleporter, Firecracker, Garnet and Captain's Hat are once per drop. ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))
- Charges: Ballionaire's Limited triggers are destroyed or transformed when empty ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers)); CloverPit's Red Button charms spend a charge and regain 1 per round ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms)); Slots & Daggers' Respin power-up is once per turn and Crossbow twice per turn ([S-Builds](https://slotsanddaggers.cc/guides/builds-overview/)).
- Costs paid in a scarce resource: CloverPit's Nuclear Button, Megaphone and Hourglass cost 1 charm space each ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms)); Nubby's Drainer costs 3% of total points and Charity 25% ([N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks)); Ballionaire's Dam can hold only as many Water balls as you have rerolls and Eject Button works for as many balls as you have rerolls ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers), [B-Boon](https://ballionaire.wiki.gg/wiki/Boons)).
- Temporary lockouts and disables: Nubby's Snakey perk disables slot #2; Rodent Bones disables the left-most active item each second; Squid downgrades the item on its left for the round ([N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks), [N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items)); CloverPit's Void charms temporarily ban an item ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms)); Ballionaire's Whistle switches its own x2.0 aura off for the rest of the drop when bonked ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers)).
- Empty space as a requirement: Nubby's Mystery Box needs slot #1 empty ([N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks)); Ballionaire's Deodorant pays x1.2 per empty adjacent space ([B-Boon](https://ballionaire.wiki.gg/wiki/Boons)).

**"Set up, then cash in" patterns found**
- Fill-to-threshold: Egg Carton (x8.0 to neighbours only when holding 12 eggs), Well (pays and grants a reroll at 3 Water balls), Whale (ejects and pays when full). ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))
- Wait untouched: Caterpillar becomes a Butterfly at age 5 if never bonked; Time Capsule pays 3 drafts if removed after age 10; Stopwatch accumulates money during the drop and banks it only when bonked. ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))
- Count within a turn, pay at the end: Slots & Daggers' Bomb bonus scales with bombs rolled this turn ([S-Builds](https://slotsanddaggers.cc/guides/builds-overview/)); Nubby's Squirmy gains +5 per prior trigger this round and All-Seeing Pyramid fires on Nubby's death once per slot #1 trigger this round ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items)); CloverPit's Tarot Deck gains +1 multiplier per charm trigger and resets if nothing triggers ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms)).
- Overshoot the quota: Nubby's restocks the board (and pays 1 coin) each time the round target is exceeded, and perks key off passing the goal once (Trophy, Candle) or twice (Charity). ([N-Play](https://nubbysnumberfactory.wiki.gg/wiki/Gameplay), [N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks))
- First / last windows: CloverPit's Hamsa (first spin of a round) and Rotated Hamsa (last spin); Nubby's Speedy (Nubby dies within 1.5s of the round start). ([C-Charms](https://cloverpit.wiki.gg/wiki/Lucky_Charms), [N-Perks](https://nubbysnumberfactory.wiki.gg/wiki/Perks))
- Reset at a boundary: Ballionaire's Ballmart and Silo clear after each tribute; Candle stays lit until the next tribute. ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers))

**Spawner-centred builds and what they need**
- Ballionaire: producers (Balloon, Brick, Nest, Chicken, Campfire, Credit Card, Ice Cubes, Cairn, Volcano, Lake, Dam, Butterfly), a per-spawn payoff (Receipt boon: $800 per ball spawned during the drop), multipliers of spawn count (Topaz: 10% per stack for an extra ball; Waterfall: every Water spawn spawns an extra; Tophat: Coin spawns from it spawn another; Cairn stacks), sinks that want the spawned type (Piggy Bonk and Investment Bonk hold Coin balls, Egg Carton wants 12 eggs, Well wants 3 water, Pumpkin grows when hit by Water), and fuel upkeep for Limited spawners (Battery, Kiln, Peridot, Tire Pump, Backup Battery). ([B-Trig](https://ballionaire.wiki.gg/wiki/Triggers), [B-Boon](https://ballionaire.wiki.gg/wiki/Boons))
- Nubby's: summon items (Monstrosity summons meat-orbs every 1.5s while Nubby is alive; Rubber Chicken drops egg missiles every 0.5s; Clay-Man-Guy summons 2 clay balls every 0.5s whose bounces count as wall-hit triggers; Pregnancy Test gives Nubby a copy of himself) feed items that trigger on pops, wall hits and bounces. Several summons end when Nubby dies or after 2 bounces. ([N-Items](https://nubbysnumberfactory.wiki.gg/wiki/Items))
- Slots & Daggers: the respin engine (Spin Blade, Respin, Diamond) plays the role of a spawner by producing more rolls for Bomb and Energizer to count. ([S-Builds](https://slotsanddaggers.cc/guides/builds-overview/))

### Inferences (design read for a real-time grid card game with ordered passive slots, primes and forced triggers)
- **Address extra triggers by slot, not by item.** Nubby's shows that "force-trigger slot 3 three times" produces more build variety than "force-trigger your best item" because the same perk means a different thing for every item you could stand there. The reader's odd / even slot idea is one address scheme; "leftmost", "rightmost", "the slot to my left" and "slot N" are others already proven in a shipped game.
- **Exempt the special class, do not cap it.** Corrupted items are simply outside the force-trigger system and are obtained through a separate door (a key, twice a run). That keeps the exemption legible ("this colour never gets extra triggers") and makes the special item a decision about which slot to spend, matching the reader's Nubby-inspired instinct.
- **Pure connectors are items too.** E-Block and T-Block do nothing but relay a forced trigger sideways, with decaying odds. A cheap connector Trick ("when forced, force my left neighbour") lets a player build a chain across the tray, which is a visible machine.
- **Give every family four roles** (producer, counter, family-only amplifier, converter). Ballionaire's carry / hold / spawn families each have all four, and the converters (Torch, Wallet, Cash Register, Dam) are what let two half-built families pay off together instead of dead-ending.
- **Pay on thresholds and boundaries** so there is a sub-goal with a deadline: fill to N, survive untouched to age N, count this hand and pay at the end, pass the quota twice. In a real-time level, "fill before the level ends, cleared at level-up" (Ballmart's rule) maps directly.
- **Retrigger by type** (CloverPit) is an alternative to slot rules: "+1 trigger to every per-hand Trick on the first hand of a level" commits the player to a type without needing a placement pop-up.
- **Make the universal extra-trigger effect cost a slot** (Nuclear Button, Megaphone: minus 1 charm space). This is the most direct fix found for "primes on anything are always best".
- **Reward restraint and empty space** (Shy triggers, Deodorant, Mystery Box wanting an empty slot, skipping a draft feeding Holders). These are the clearest examples of builds that do not come from taking the highest-scoring item, and they turn an unused slot or unspent stock into a resource.
- **A spawner build needs five parts, not one**: a producer, something that pays per thing produced, something that multiplies production, a sink that wants a specific quantity, and upkeep for the producer. Ballionaire supplies all five; a game that adds only spawners gets a pile of cards with no reason to want them.
- **Loop safety per piece**: decaying odds that reset each round (T-Block), one-way direction, a score or resource tax (Drainer), per-turn caps (Respin power-up), charges that refill slowly (Red Button). No game in this set was found to use one global trigger cap.

### Gaps
- No developer interviews or designer write-ups were retrieved for any of the four games, so every "why" above is my inference from mechanics text, not stated intent.
- Peglin was not researched.
- I did not find a source that measures how often each archetype wins or how balanced these builds are; the Slots & Daggers tier ratings are one third-party site's opinion.
- Whether any of these games resolves simultaneous triggers in slot order (left to right) is unconfirmed for all four.
