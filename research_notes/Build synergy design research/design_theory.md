# Design theory: build archetypes, synergy and engine-building in roguelike deckbuilders and card games

Reading key for every cited line below:
- **[F]** = the page itself was fetched and read in this session.
- **[S]** = taken from a search-result snippet only; the page was not opened (or returned 403). Treat wording as approximate.
- "Community term" = slang used by players and guide writers, not traced to a designer.
- Quotes from fetched pages were extracted by an automated reader, so spot-check any quote before it is printed anywhere public.

---

## 1. What are the standard frameworks (linear / modular, parasitic, enabler / engine / payoff, build-around, A + B versus synergy webs, tall versus wide, scaling versus front-loaded, exploration versus exploitation)?

### Takeaway
The only frameworks with a clear named designer source are Mark Rosewater's: **linear versus modular** (2003) and **parasitic** (a separate axis, about whether a mechanic's fuel exists outside its own set). Enabler / payoff, build-around, tall / wide, front-loaded / scaling and "synergy web" are real and useful, but they are community or studio shorthand, and I found no canonical designer definition for most of them.

### Cited Findings

**Linear versus modular (Mark Rosewater, "Come Together", Making Magic, 6 Oct 2003)**
- Linear design: cards "clump together in obvious groups" with "a very narrow but focused synergy"; linear mechanics "force players to build decks around a single aspect of the cards." [F] Source: [Rosewater, Come Together](https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0)
- Modular design: "open ended", compared to a box of Lego; modular mechanics "are designed to maximize their use with other cards." "Mirrodin cards tend to open doors instead of shutting them." [F] Source: [Rosewater, Come Together](https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0)
- His examples: Onslaught block is the linear one (tribal is "a pure linear mechanic", plus Slivers, Amplify, Storm). Mirrodin is the modular one (Imprint is "about as modular as mechanics get", plus Equipment and Affinity). One Imprint card, Soul Foundry, combines with "over 3000 Magic cards." [F] Source: [Rosewater, Come Together](https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0)
- Linear upside: "When you open a linear design, you know pretty fast what you're trying to do." Linear downside: an "R&D is spoon-feeding us decks" feel that "often ruffles feathers." [F] Source: [Rosewater, Come Together](https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0)
- Modular upside: "a much deeper field for exploration." Modular downside: "very intimidating" to players and "much harder for R&D to develop" because of the number of interactions to test. [F] Source: [Rosewater, Come Together](https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0)
- Audience: casual and "Timmy" players lean to linear designs, "Johnny" and advanced players lean to modular. Every set has both kinds; the design decision is the percentage of each. [F] Source: [Rosewater, Come Together](https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0)
- Rosewater still uses the pair in 2020: a checklist question for a new mechanic is "Is it modular or linear?", and the more modular it is, the better it plays in Limited (draft) without extra support. [S] Source: [Rosewater, Nuts & Bolts #12](https://magic.wizards.com/en/news/making-magic/nuts-bolts-12-part-1-limited-mechanics-2020-03-09)

**Parasitic versus open-ended (Mark Rosewater, Blogatog answers)**
- Definition: a parasitic mechanic "only works with a subset of cards from the set/block it's in"; his standard example is that "splice onto arcane only worked with arcane." [F, via a Draftsim article quoting and linking the posts] Source: [Draftsim summary](https://draftsim.com/mtg-parasitic-cards/); original [Rosewater post](https://markrosewater.tumblr.com/post/643800218083672065/what-qualities-does-a-parasitic-a-mechanic-have)
- "parasitism is a scale, so mechanics aren't necessarily parasitic or not, there are degrees." [F, via Draftsim] Source: [Draftsim summary](https://draftsim.com/mtg-parasitic-cards/)
- "Parasitic means it is making use of a resource found only in the set it is in." [F, via Draftsim] Source: [Rosewater post](https://markrosewater.tumblr.com/post/657355569693360128/is-there-a-reason-that-magic-has-been-using)
- Parasitic and linear are different axes. Samurai tribal in Kamigawa was parasitic (samurai existed nowhere else). Elf tribal in Lorwyn was linear but not parasitic (the game already had many elves). Parasitic cards tend to be linear, but not all linear cards are parasitic; a card can also be parasitic without being linear (a sideboard card made for one environment). [F, paraphrased by the reader] Source: [Rosewater, "What's the difference between parasitic and linear"](https://markrosewater.tumblr.com/post/5669806237/whats-the-difference-between-parasitic-and-linear)
- On the Energy resource: "Energy is definitely parasitic", but "we executed it in a way to make it less parasitic." [F, via Draftsim] Source: [Rosewater post](https://markrosewater.tumblr.com/post/151243805528/energy-is-clearly-very-parasitic-thats-why-you)
- "Things like horsemanship take something very natural to the game and make it parasitic." [F, via Draftsim] Source: [Rosewater post](https://markrosewater.tumblr.com/post/71496618699/where-is-horsemanship-on-the-storm-scale-i-know)

**Enabler / payoff and signpost cards (Magic draft design; community wiki wording)**
- A draft archetype is "designed to emerge during draft", and each is usually signalled by two uncommon gold cards called **signposts**: one an enabler that supports the play style, one a payoff that rewards it. [S] Source: [MTG Wiki, Archetype](https://breezewiki.discard.no/mtg/wiki/Archetype)
- A guide describes archetype payoff cards as acting like "an IKEA instruction manual of sorts" for what to draft. [S] Source: [Draftsim, Core Set 2021 draft guide](https://draftsim.com/core-set-2021-draft-guide/)

**Build-around (community term, Magic Limited)**
- Guide wording: build-arounds "are not cards you take early and build around blindly, but cards you take once you know your archetype and can confirm the trigger condition is met repeatedly in your deck." [S; the snippet did not make the page identity certain] Source: [Nerdsnack draft guide](https://nerdsnack.com/?p=4166)

**A + B combos versus synergy webs (no single named source; closest designer statements)**
- Mega Crit (Slay the Spire): "Since we are a single player card game, we don't have to worry about the typical downside of strong combos." Combos are framed as a reward for mastery. [F] Source: [Game Developer, Road to the IGF: Slay the Spire](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)
- The limit of that freedom, Anthony Giovannetti: "Going infinite is the number one thing we try to make really rare", because an infinite combo makes "the actual playing of the game trivial." [F] Source: [Game Developer, How Slay the Spire's devs use data](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- Riot (Teamfight Tactics) describes player knowledge as "assembling complex and interlocking trait synergies." [F] Source: [Riot, Design Pillars of TFT](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-design-pillars-of-tft)
- Riot says it will keep prioritising "trait webs that promote comp variety across all stages of the game." [S] Source: [Riot, Monsters Attack! learnings](https://teamfighttactics.leagueoflegends.com/en-au/news/dev/dev-teamfight-tactics-monsters-attack-learnings/)
- LocalThunk (Balatro) describes the core loop as "interlocking mechanics" and "synergies that steer you in interesting directions." [F] Source: [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- Dan DiIorio (Luck be a Landlord): the game "is designed to reward the player for utilizing multiple strategies during the same run." [F] Source: [TrampolineTales Q&A](https://blog.trampolinetales.com/questions-and-danswers/)

**Tall versus wide (community term from 4X strategy games)**
- "You can build tall, or build wide": tall is a few large cities, wide is many small ones. [S] Source: [Shamus Young, Civilization Part 4: Tall Play](https://www.shamusyoung.com/twentysidedtale/?p=50278)
- Firaxis on Civilization VII: "Tall versus wide has always been a debate internally"; the stated aim was to support both. [S] Source: [UnGeek, Civ VII devs](https://ungeek.ph/2025/01/civilization-vii-devs-promise-that-wide-and-tall-playstyles-will-be-supported)
- Who coined the term is disputed on fan forums. [S] Source: [CivFanatics thread](https://forums.civfanatics.com/threads/tall-versus-wide.621210/)
- The deckbuilder version, per Matthew Gallant: both Balatro and TFT support "high" and "low" builds. In Balatro the obvious targets are Flush and Straight, but strong players also build around High Card. In TFT some comps stack cheap champions and others ride one expensive "hypercarry". [F] Source: [Gallant, Balatro & Auto Chess](https://gangles.ca/?p=619)

**Scaling versus front-loaded power (community term)**
- Gallant's description of the shared power curve in Balatro and TFT: early options give immediate value but lose potency, so the player must pivot to scaling power later. [F, paraphrase] Source: [Gallant, Balatro & Auto Chess](https://gangles.ca/?p=619)

**Exploration versus exploitation (no rigorous game-design source found; closest statements)**
- Greg Kasavin (Hades): "On one hand, you might push towards a certain build, but the randomness is going to fight against you. That decision-making part of roguelikes is super interesting." [S; page returned 403] Source: [GameSpot, Hades feature](https://gamespot.com/articles/hades-changes-what-it-means-to-be-a-roguelike/1100-6483420/)
- Riot names "Flexibility" as part of mastery: "building compositions flexibly" needs "an open mind to consider the best course of action in any situation." [F] Source: [Riot, Design Pillars of TFT](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-design-pillars-of-tft)
- Stephen "Mortdog" Mortimer on the exploit trap for players: "I've played to win as opposed to learn." [F] Source: [Riot, The Game Dev's Dilemma](https://teamfighttactics.leagueoflegends.com/en-us/news/dev/talking-tactics-the-game-dev-s-dilemma)
- Mega Crit: "navigating the map adds an extra element of risk/reward and planning to the game." [F] Source: [Game Developer, Road to the IGF](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)

### Inferences
- Linear / modular and parasitic / open are two separate dials. A "build" needs some linear content (so players can see a goal), but if the linear pieces are also parasitic (they only work with each other), players either get the whole set or nothing. The healthy shape is: linear payoffs, modular enablers. Example in the reader's terms: a payoff that says "per forced trigger this hand" is linear; the things that force triggers should be useful in other builds too.
- "Enabler / engine / payoff" as a three-part model is not sourced to one designer in what I found. The two-part enabler / payoff version is how Magic draft archetypes are taught. "Engine" (a repeatable source of resource) is community usage.
- Rosewater's "percentage of each" point maps directly on "the game is too homogenous": a pool that is almost all modular number-adders has no visible goals. Raising the linear share (without making it parasitic) is the standard fix.
- Tall / wide is the best available name for "few big hands versus many small hands", and Gallant's "high / low build" observation shows Balatro already supports the low end (High Card) through specific payoffs.

### Gaps
- I could not open a Rosewater column that defines "enabler", "engine" or "payoff"; the wording above is from a community wiki. No primary source found for "build-around" either (it is Limited-format slang).
- "A + B combo versus synergy web" has no named originator that I could find. Treat it as descriptive shorthand.
- "Front-loaded versus scaling" is Slay the Spire community vocabulary; I found no Mega Crit statement using it.
- No designer or academic source found that applies "exploration versus exploitation" to draft-style roguelikes by name. The Cornell CS 5152 lecture slides that came up were an unreadable PDF.
- Keith Burgun, Raph Koster, Daniel Cook (Lost Garden), Arnold Rauers, Grid Sage Games and Game Maker's Toolkit were on the suggested list; none surfaced in searches and none were read. Nothing in these notes comes from them.

---

## 2. What do designers say about RESTRICTIONS creating strategy (slots, mutually exclusive choices, costs, drawbacks, opportunity cost)?

### Takeaway
Named designers treat a restriction as the thing that makes a choice exist at all: Rosewater's "restrictions breed creativity", Grinding Gear's "give something, take something" rule for keystones, and Shiny Shoe's use of floor capacity as a second cost that lets strong units be compared. The recurring warning is that an absolute restriction or immunity also removes future design space.

### Cited Findings

**The general principle**
- "Restrictions breed creativity" is lesson 18 of Mark Rosewater's 2016 GDC talk (twenty lessons from twenty years on Magic); he calls it the lesson he is most associated with. His argument: the brain reuses familiar paths, so open choice produces the same answers; a constraint forces a new route. "restrictions are not a negative, but a positive." [F] Source: [Drive to Work #529 transcript](https://dtwtranscripts.blogspot.com/2021/01/42018-episode-529-twenty-lessons-part.html?m=1)
- "the best design is when you're looking for very specific answers, and then be willing to be creative in those answers." [F] Source: [Drive to Work #529 transcript](https://dtwtranscripts.blogspot.com/2021/01/42018-episode-529-twenty-lessons-part.html?m=1)

**Path of Exile keystones: a drawback is mandatory**
- Hrishi (game designer, Grinding Gear Games), 20 June 2019: "Keystones should follow the premise of 'give something, take something'." A keystone should also significantly change how a character is played or built, and stay elegant with few stats. [F] Source: [GGG news post, Legion keystone design part two](https://www.pathofexile.com/forum/view-thread/2549575)
- The cost of an absolute: Chaos Inoculation "certainly limits design space in many ways." A new keystone (Divine Flesh) was reworked because a similar immunity would have made whole boss fights hard to design. Another (Wind Dancer) was changed because of "the problem of this gobbling up a ton of design space." [F] Source: [GGG news post](https://www.pathofexile.com/forum/view-thread/2549575)
- A keystone can exist for a narrow set of builds: Glancing Blows "is specifically made for builds that struggle to do so." [F] Source: [GGG news post](https://www.pathofexile.com/forum/view-thread/2549575)

**Monster Train: capacity and clan pairing**
- Every unit takes up capacity on a floor; a unit that costs more than the space left cannot be played. Mark Cooke: "It's a way for us to balance units against each other in terms of how powerful they are." [S] Source: [VGChartz, Monster Train 2 preview](https://www.vgchartz.com/article/464682/the-forces-of-heaven-and-hell-unite-in-monster-train-2/)
- Shiny Shoe notes that reducing capacity cost is universally strong, which is why they added a clanless way to do it so runs are not decided by finding one card. [S] Source: [PC Gamer, Monster Train 2 update Q&A](https://www.pcgamer.com/games/monster-train-2-lost-arsenal-update/)
- Each run is one primary clan plus one allied clan. Cooke: "you can mix and match clans, which define your starting conditions"; "it's important that clan combinations are viable up to the highest difficulty level"; "exploring all of those combinations is a big part of the fun of the game." [F] Source: [Gamepressure interview with Mark Cooke](https://www.gamepressure.com/newsroom/shiny-shoe-ceo-mark-cooke-explains-why-monster-train-needed-a-seq/zd8975)
- Most clans reportedly have a similar win rate despite very different play styles. [S] Source: [PC Gamer, Monster Train 2 interview](https://www.pcgamer.com/au/games/card-games/monster-train-2-echoes-from-the-void-interview/)

**Balatro: slot order as a restriction**
- Joker effects resolve left to right; "+Mult and XMult effects will trigger in the order their respective cards are in", so the standard advice is +Mult on the left, xMult on the right. [S] Source: [Destructoid, How to order Jokers](https://www.destructoid.com/how-to-order-jokers-in-balatro/); [Pro Game Guides](https://progameguides.com/balatro/best-joker-order-in-balatro/)
- LocalThunk on why Jokers exist: "I came up with the idea of Jokers as a kind of 'passive' item" because the early game lacked variety. [F] Source: [Rogueliker interview](https://rogueliker.com/balatro-interview/)

**Vampire Survivors: slot pressure plus a recipe**
- A character can hold up to six weapons and six passive items. [S] Source: [Wikipedia, Vampire Survivors](https://www.wikiwand.com/en/articles/Vampire_Survivors)
- Evolving a weapon generally needs three things: the base weapon at max level, the specific matching passive item, and a chest from an elite enemy. [S] Source: [GameSpot, How to evolve weapons](https://www.gamespot.com/articles/vampire-survivors-how-to-evolve-weapons/1100-6508815/)
- "Union" evolutions merge two weapons into one, which frees a weapon slot (the two guns plus one passive become Phieraggi). [S] Source: [PC Gamer, Vampire Survivors evolutions guide](https://www.pcgamer.com/uk/vampire-survivors-evolve-weapons-evolutions-guide)

**Hades: boons with prerequisites**
- Duo boons can only be offered when you already hold specific boons from both gods; some need a particular slot (for example that god's Cast). [S] Source: [Prima Games, Duo boons](https://primagames.com/tips/hades-what-are-duo-boons-how-get-duo-boons)

**Auto-battler trait thresholds**
- TFT traits switch on at breakpoints; "traits don't scale smoothly. They step." [S] Source: [Metabot, TFT traits explained](https://metabot.gg/en/TFT/guides/tft-traits-origins-classes-synergies-explained)
- Breakpoints differ per trait: one is 2 / 4 / 6 / 8, another 3 / 5 / 7 / 9. [S] Source: [Dot Esports, TFT Set 13 trait cheat sheet](https://dotesports.com/tft/news/tft-set-13-trait-cheat-sheet)

**Risk of Rain 2 item stacking (community classification)**
- Players sort item stacking into three curves: linear, hyperbolic (diminishing returns toward a limit) and exponential (compounds per stack). [S] Source: [Medium beginner's guide](https://medium.com/@igovinda/beginners-guide-on-how-to-risk-of-rain-2-f164accb1f1e); [StackFix mod documentation](https://thunderstore.io/c/riskofrain2/p/PapitaConPure/StackFix/v/2.5.0/)
- Example: Old Guillotine stacks hyperbolically, so each extra copy gives less than the last. [S] Source: [GameRevolution](https://www.gamerevolution.com/guides/660647-risk-of-rain-2-old-guillotine-effects-stacking)

**Class as a restriction on a shared resource (Dicey Dungeons)**
- Terry Cavanagh: every class has "a different way of dealing with this equipment problem" (dice that do not fit your gear). Warrior gear takes any die but is weak, or needs unlikely rolls and pays more; the Thief splits dice; the Witch has six spell slots, one per die face. [F] Source: [Game Developer, Witch-craft: Dicey Dungeons](https://gamedeveloper.com/design/witch-craft-how-i-dicey-dungeons-i-balances-chance-and-predictability)

**Other one-liners**
- Dan DiIorio: "I see items as a way to add more variety and strategy without adding another symbol to the slot machine." [F] Source: [TrampolineTales Q&A](https://blog.trampolinetales.com/questions-and-danswers/)
- Backpack Hero's lead says item placement is significant, and "when something is left behind, it is lost." [S] Source: [The Escapist interview](https://www.escapistmagazine.com/?p=126114)
- Slay the Spire uses pick rate as a health check on choice: a card almost never picked is "basically not a card in our game at that point." [F] Source: [Game Developer, Slay the Spire data](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)

### Inferences
- Two different jobs get called "restriction". (a) A **second cost** (Monster Train capacity, Vampire Survivors slots) lets very strong things exist because they crowd other things out. (b) A **placement rule** (Balatro order, Backpack Hero adjacency, Dicey Dungeons die faces) turns "what do I own" into "where does it go", which is a puzzle on top of the draft. The owner's "some Tricks only go in certain slots" idea is type (b) and has good precedent; "special entities that cannot be force-triggered" is the Path of Exile "give something, take something" rule.
- GGG's warning applies to slot rules: an absolute ("this can never be primed") is cheap to write but closes design space later. A scale ("costs two slots", "half effect when primed") keeps the door open.
- Monster Train's clan pairing is a restriction that is chosen before the run, so it produces variety between runs without the player feeling denied mid-run. Slot restrictions inside a run produce variety within a run but need the UI to show the rule.
- With 5 clans, primary plus allied gives 5 x 4 = 20 starting combinations (arithmetic, not a cited figure).

### Gaps
- No source fetched for Balatro's default of 5 Joker slots, or for LocalThunk explaining why the number is 5. The number is from general knowledge of the game and is unsourced here.
- No source fetched for Slay the Spire's energy (3 per turn) or deck-size pressure as stated design intent.
- No source for Hades' "one boon per slot" rule (Attack, Special, Cast, Dash, Call), though it is a basic fact of the game.
- No Hopoo Games primary source for the three stacking curves; the classification is community-made.
- No developer statement found on why Vampire Survivors caps at six and six.
- "Opportunity cost" as a named design principle: no designer source located.
- The GDC talk "Monster Train Postmortem" (Mark Cooke) exists on [GDC Vault](https://www.gdcvault.com/play/1027281/contactUs) but its contents were not accessible.

---

## 3. How do games make "threshold" or "set collection" synergies that reward commitment, and what are the known pitfalls?

### Takeaway
Thresholds work when they step (nothing, then something clearly felt), when small "splash" versions exist beside big "vertical" versions, and when the payoff favours the pieces inside the set. The documented pitfalls are on-rails drafting ("spoon-feeding us decks"), verticals whose best carrier is outside the set, high-risk traits that are too strong for experts and too weak for everyone else, and metas that get solved.

### Cited Findings

**Riot's own post-mortems on trait design (TFT)**
- Small team-wide traits are valued for flexibility: "They allow you to flex into a small or larger amount of them, and add power to your team", and they "open up more comp diversity." [F] Source: [Riot, Inkborn Fables learnings](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-tft-inkborn-fables-learnings/)
- Rule for big verticals (6 or more units of one trait): "when the best carry for a big vertical trait isn't someone in that trait, we've messed up." Two traits failed this; one was "extremely unintuitive for players." [F] Source: [Riot, Inkborn Fables learnings](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-tft-inkborn-fables-learnings/)
- The fix: "big vertical traits MUST have primary stars, which usually means selfish amounts of power to the champs within the trait." [F] Source: [Riot, Inkborn Fables learnings](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-tft-inkborn-fables-learnings/)
- Wildcard pieces can backfire: craftable emblems (which add a trait to any unit) became unexciting when "it becomes incorrect to put those emblems on a champion." [F] Source: [Riot, Inkborn Fables learnings](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-tft-inkborn-fables-learnings/)
- Accessibility tension: "Too easy to get means they have to be weaker, too hard to get means they aren't worth the risk." [F] Source: [Riot, Inkborn Fables learnings](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-tft-inkborn-fables-learnings/)
- High-risk economy traits split the audience: one was "often too strong relative to other traits" at the top level, another was fine at the top but "too weak and difficult to play, leading to it being less fun." [F] Source: [Riot, Inkborn Fables learnings](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-tft-inkborn-fables-learnings/)
- Mortdog: the team is getting better at "more accessible big vertical traits that, while aren't the most powerful way to play the game, they are viable." [F] Source: [Riot, The Game Dev's Dilemma](https://teamfighttactics.leagueoflegends.com/en-us/news/dev/talking-tactics-the-game-dev-s-dilemma)
- An early unit design asked players to do "two opposite things: have a lot of allies, and have few allies"; such designs "aren't intuitive for most of our players." [F] Source: [Riot, The Game Dev's Dilemma](https://teamfighttactics.leagueoflegends.com/en-us/news/dev/talking-tactics-the-game-dev-s-dilemma)
- Riot's internal analysis team checks each new set against a standing goal that both big verticals and splashable traits exist. [S] Source: [Riot, Game Analysis Team](https://teamfighttactics.leagueoflegends.com/en-au/news/dev/talking-tactics-game-analysis-team-gat/)
- The solved-meta problem, stated by Riot: "The metagame will become increasingly solved and matches could start to feel repetitive"; players "eventually get tired of seeing the same (or very similar) strategies used." Their answer is replacing the whole set of units and traits on a schedule. [F] Source: [Riot, Design Pillars of TFT](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-design-pillars-of-tft)

**Magic's version**
- Linear (tribal, set-collecting) designs risk the "R&D is spoon-feeding us decks" feeling. [F] Source: [Rosewater, Come Together](https://magic.wizards.com/en/news/making-magic/come-together-2003-10-06-0)
- Draft archetypes are advertised by two signpost uncommons each (enabler and payoff), so commitment has a visible target. [S] Source: [MTG Wiki, Archetype](https://breezewiki.discard.no/mtg/wiki/Archetype)

**Single-player roguelikes**
- Dan DiIorio discourages "forcing" one strategy every run by making a forced strategy work less often (his example is the Cultist symbol), because the game is meant to reward several strategies in one run. [F] Source: [TrampolineTales Q&A](https://blog.trampolinetales.com/questions-and-danswers/)
- LocalThunk on what kills build variety: an overtuned card is "just too good and cannibalises all the adjacent strategies around it." [F] Source: [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- Gallant: both genres have a built-in anti-repetition rule. In TFT players compete for a shared pool of units; in Balatro boss blinds counter specific strategies such as single-suit Flush decks. [F] Source: [Gallant, Balatro & Auto Chess](https://gangles.ca/?p=619)
- Gallant on roles: TFT rewards stacking the same class and origin; Balatro rewards combining +Chips, +Mult and xMult Jokers with overlapping triggers. [F] Source: [Gallant, Balatro & Auto Chess](https://gangles.ca/?p=619)
- Monster Train 2 has 21 challenges that lock the player into a preset clan combination with mutators, which turns "forced build" into an opt-in mode. [S] Source: [Game Informer review](https://www.gameinformer.com/review/monster-train-2/engine-ingenuity)
- Vampire Survivors evolutions and Hades duo boons are two-part thresholds: hold A and B, then C can appear. [S] Source: [GameSpot](https://www.gamespot.com/articles/vampire-survivors-how-to-evolve-weapons/1100-6508815/); [Prima Games](https://primagames.com/tips/hades-what-are-duo-boons-how-get-duo-boons)
- Abrakam (Roguebook) frames the whole genre around finding cards whose properties work together. [S] Source: [Game Developer, Roguebook](https://www.gamedeveloper.com/design/tackling-deckbuilding-design-in-abrakam-s-roguebook)

### Inferences
- A tag system in the reader's game (the existing PAYS / WHEN / HOW tags, or "keyword shared by 2+ Tricks" as Move as One already reads) is the raw material for thresholds. Riot's lessons say: (1) ship small 2-piece payoffs that splash into anything and a few big commitments, not only one size; (2) the big commitment must make its own members the stars, so a "prime build" payoff should scale primed Tricks rather than hand a flat bonus to everything.
- "Too strong for experts, too weak for everyone else" is the standard failure of set-up-then-cash-in mechanics. A cash-in build needs a floor (it pays something on the way) or only top players will touch it.
- The tray cap of 5 means a "6 of a tag" threshold is impossible; thresholds have to count something else (cards in deck, lines marked, Knacks plus Tricks, hands played of a family). Natural-scaling families already do this for hand types.
- Since the game is single-player, the "shared pool" anti-repetition rule is unavailable. The Balatro route (bosses and level types that test different axes) and the Luck be a Landlord route (make forcing unreliable through offer odds) are the two sourced alternatives.

### Gaps
- No Riot article was found that explains why breakpoints are specifically 2 / 4 / 6 (versus 3 / 5 / 7), or the bronze / silver / gold tier naming.
- No source for Super Auto Pets or Backpack Battles designers on set or tribe design.
- No data found on how often players "force" a build in single-player roguelikes.

---

## 4. How do games keep a default resource from being mandatory (a universal stat that some builds convert or ignore)?

### Takeaway
The sourced pattern is a **conversion keystone**: one optional pick that redirects a universal stat into another role, with a stated loss (Path of Exile). Class-coloured scaling (Dead Cells) and class-specific stats (Slay the Spire's Focus) are the lighter versions. The designer warning is that a full immunity or full bypass eats design space.

### Cited Findings
- Slay the Spire: Focus "is a stat unique to The Defect that affects Orbs the same way Strength affects Attacks and Dexterity affects Block." [S] Source: [Slay the Spire wiki, Focus](https://slaythespire.wiki.gg/wiki/Focus)
- A Defect guide notes that trading Focus away for Strength and Dexterity, which makes Orbs useless, is a viable strategy: the class's signature stat can be dumped on purpose. [S] Source: [GameSkinny Defect guide](https://www.gameskinny.com/xlteo/how-to-play-defect-in-slay-the-spire)
- In Slay the Spire 2, per a 2026 guide, "most Focus gains are temporary": they apply for the current turn and then revert. [S] Source: [PCGamesN, Slay the Spire 2 Defect guide](https://www.pcgamesn.com/slay-the-spire-2/defect)
- Path of Exile, Chaos Inoculation: maximum Life becomes 1; you are immune to Chaos damage. The universal defence (life) is deleted and the build must run on energy shield. [S] Source: [PoE Wiki, Keystone](https://www.poewiki.net/wiki/Keystone)
- Path of Exile, Mind Over Matter (PoE 1): 40% of damage is taken from Mana before Life, so the casting resource becomes a second health pool. [S] Source: [PoE Wiki, Mind Over Matter](https://www.poewiki.net/wiki/MoM)
- Path of Exile, Eldritch Battery (PoE 1): energy shield protects Mana instead of Life, so a defensive stat becomes spending fuel. [S] Source: [PoE Wiki, Keystone](https://www.poewiki.net/wiki/Keystone)
- GGG's rule for all of these: "give something, take something", and the keystone must significantly change how the character is played or built. [F] Source: [GGG news post](https://www.pathofexile.com/forum/view-thread/2549575)
- GGG's caution: Chaos Inoculation "certainly limits design space in many ways." [F] Source: [GGG news post](https://www.pathofexile.com/forum/view-thread/2549575)
- Dead Cells: three stats, Brutality (red), Tactics (purple), Survival (green). A point in one raises the DPS of items of that colour by 15%, so the "default" damage stat differs per build. [S] Source: [Dead Cells Wiki, Stats](https://deadcells.fandom.com/wiki/Stats)
- Balatro: the obvious plan is high-value hands, but competitive players also build around the lowest hand, High Card. The hand-rank ladder is not mandatory. [F] Source: [Gallant, Balatro & Auto Chess](https://gangles.ca/?p=619)
- Monster Train: capacity reduction is "universally strong", so the studio spread access to it rather than leaving it to one card. A universal lever was made available to all builds instead of defining one. [S] Source: [PC Gamer](https://www.pcgamer.com/games/monster-train-2-lost-arsenal-update/)
- Dicey Dungeons: the same dice mean different things per class (Warrior, Thief, Inventor, Witch each solve "the equipment problem" differently). [F] Source: [Game Developer, Dicey Dungeons](https://gamedeveloper.com/design/witch-craft-how-i-dicey-dungeons-i-balances-chance-and-predictability)
- TFT: a team-wide buff that helps every unit equally makes the set irrelevant; verticals need "selfish amounts of power to the champs within the trait." [F] Source: [Riot, Inkborn Fables learnings](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-tft-inkborn-fables-learnings/)

### Inferences
- The reader's Focus is currently a universal final multiplier (score = pips x mult x Focus). Every sourced game that avoids a mandatory stat does one of three things: (1) makes the stat **class- or build-scoped** (Slay the Spire Focus only touches Orbs); (2) offers **conversion keystones** with a stated loss (Mind Over Matter, Eldritch Battery); (3) gives a **dump option** that trades the stat for something else. "Nerf Focus at base, then let builds make it do different things" is option 1 plus option 2.
- Concrete conversions in the PoE shape, as examples of the pattern only: "Focus no longer multiplies score; each point of Focus spent primes a Trick" (Eldritch Battery shape: a stat becomes fuel); "your Focus Limit is 1; x mult card buffs are doubled" (Chaos Inoculation shape: delete the stat, gain an absolute). GGG's warning says to avoid the absolute form where possible.
- The Slay the Spire 2 change (Focus gains mostly temporary) is evidence that even Mega Crit judged permanent stacking of the class's universal stat to be a problem. It is a guide's description, not a developer statement.
- The game already has precedents to build on: Stretch Goal and the Focus knacks spend Focus as a currency; Kaleidoscope, Hyper Focus and Employee of the Month change how many times Focus applies.

### Gaps
- No source found for Hades "Dash builds" as an example of a universal action turned into a build. Dropped rather than guessed.
- No Mega Crit statement on why Focus was made temporary in Slay the Spire 2, or on Focus design in the first game.
- No Motion Twin statement on colour scaling intent.
- PoE 2 versions of these keystones have different numbers and sources disagree; the figures above are PoE 1.

---

## 5. What is known about "dominant strategy" problems in score-attack roguelikes, and how do designers counter them?

### Takeaway
Designers name the problem directly (Mega Crit: no "single dominant strategy"; LocalThunk: a card that "cannibalises all the adjacent strategies"). The sourced counters are: enemies and bosses that each test a different axis, hard rules against infinites, data on pick rate and win rate, and content rotation. The arithmetic point (multipliers in separate buckets compound, additions in one bucket dilute) is well understood but only documented in player guides, not designer essays.

### Cited Findings

**Statements of the goal**
- Mega Crit: "It was important to us that there would not just be a single dominant strategy that the player could always do." Their method: enemies that challenge different strategies, so the player has to weigh several factors when building. [F] Source: [Game Developer, Road to the IGF](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)
- LocalThunk: the core skill is "having a build that can't be easily countered while still being powerful enough to win." [F] Source: [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- LocalThunk on an overtuned card: "it's just too good and cannibalises all the adjacent strategies around it." Most fixes are number changes (cost, rarity, chip and mult values), done by feel. [F] Source: [Rogueliker interview](https://rogueliker.com/balatro-interview/)

**Bosses that test different axes**
- Balatro, The Needle: play only one hand. [S] Source: [Twinfinite, Boss Blinds ranked](https://twinfinite.net/guides/all-balatro-boss-blinds-ranked-from-big-win-to-fold-immediately/)
- Balatro, The Plant: all face cards are debuffed. [S] Source: [Insider Gaming](https://insider-gaming.com/how-to-beat-plant-boss-blind-balatro/)
- Balatro, The Psychic: hands must have five cards. [S; one other listing disagreed and looked garbled] Source: [Pro Game Guides](https://progameguides.com/balatro/how-does-ante-work-in-balatro/)
- Gallant: boss blinds "counter specific strategies", for example single-suit Flush decks. [F] Source: [Gallant, Balatro & Auto Chess](https://gangles.ca/?p=619)
- Slay the Spire, Corrupt Heart: Beat of Death deals 1 damage to you each time you play a card; Invincible means it can take at most 300 damage in a turn. One fight punishes both "play dozens of cards" and "one giant hit". [S] Source: [High Ground Gaming, Corrupt Heart guide](https://www.highgroundgaming.com/slay-the-spire-corrupt-heart-guide/)
- Slay the Spire, Time Eater: tracks how many cards you play (Time Warp); a guide summarises it as "You can only play 12 cards per turn." [S; the exact 12-card rule was not confirmed on the wiki page in the snippet] Source: [Slay the Spire wiki, Time Eater](https://slaythespire.wiki.gg/wiki/Time_Eater); [Pro Game Guides](https://progameguides.com/slay-the-spire/how-to-beat-the-time-eater-boss-in-slay-the-spire-strategies-deck-synergies-and-more/)

**Rules and process**
- Giovannetti: "Going infinite is the number one thing we try to make really rare", because it makes "the actual playing of the game trivial." [F] Source: [Game Developer, Slay the Spire data](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- The two metrics Mega Crit watched most: how often a card is picked when offered, and how often it appears in winning decks. A buffed Dual Wield was "totally broken" until limited to copying one card type. The team was willing to scrap whole archetypes rather than patch them. [F] Source: [Game Developer, Slay the Spire data](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)
- GDC 2019 talk: "Slay the Spire: Metrics Driven Design and Balance" by Anthony Giovannetti. [S] Source: [GDC announcement](https://gdconf.com/news/learn-slay-spires-successful-metrics-driven-approach-game-balancing-gdc-2019)
- Riot: metas get "increasingly solved"; the answer is periodic replacement of units and traits. [F] Source: [Riot, Design Pillars of TFT](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-design-pillars-of-tft)
- Mortdog: developers should spend their play time on "the things that are underplayed, underpowered, or just have yet to be discovered", not on what already wins. [F] Source: [Riot, The Game Dev's Dilemma](https://teamfighttactics.leagueoflegends.com/en-us/news/dev/talking-tactics-the-game-dev-s-dilemma)
- DiIorio: Luck be a Landlord is built to reward several strategies in one run, and forcing one is made less reliable. [F] Source: [TrampolineTales Q&A](https://blog.trampolinetales.com/questions-and-danswers/)

**The arithmetic (player-guide sources, not designer theory)**
- Bucket model as players describe it (Diablo): all additive bonuses of one kind are summed into a single multiplier; each multiplicative source is its own factor. [S] Source: [Blizzard forum PSA](https://us.forums.blizzard.com/en/d4/t/this-is-why-your-damage-sucks%E2%80%94a-psa-on-damage-modifiers/58203); [Maxroll, damage multipliers](https://maxroll.gg/d3/resources/damage-multipliers-thorns-explained)
- Consequence: each extra point in a big additive bucket is worth a smaller percentage, while separate multipliers compound, so players chase new multipliers. [S] Source: [Blizzard forum PSA](https://us.forums.blizzard.com/en/d4/t/this-is-why-your-damage-sucks%E2%80%94a-psa-on-damage-modifiers/58203)
- Balatro's order rule is the same idea: +Mult first, xMult last gives the highest result. [S] Source: [Destructoid](https://www.destructoid.com/how-to-order-jokers-in-balatro/)
- Diminishing returns by formula: Risk of Rain 2's hyperbolic stacking approaches a limit. [S] Source: [StackFix documentation](https://thunderstore.io/c/riskofrain2/p/PapitaConPure/StackFix/v/2.5.0/)
- Hades damage reduction multiplies, so it cannot feasibly reach 100%. [S; forum post] Source: [Steam discussion](https://steamcommunity.com/app/1145360/discussions/0/3805030629042835292/)

**Costs in a second resource**
- Monster Train capacity exists so strong units can be compared and limited. [S] Source: [VGChartz](https://www.vgchartz.com/article/464682/the-forces-of-heaven-and-hell-unite-in-monster-train-2/)
- Path of Exile keystones must take something. [F] Source: [GGG news post](https://www.pathofexile.com/forum/view-thread/2549575)

### Inferences
- The reader's formula has no x SCORE step and funnels everything into x PIPS, x MULT and x Focus. Per the bucket logic, "find the highest scoring Trick" is the predictable result when (a) most Tricks add to the same two buckets and (b) each multiplier is its own factor. The sourced counters that fit a single-player score game are: make multipliers of one kind share a bucket (add their bonuses, then multiply once), cap a factor (the short-circuit style 2.5 cap is this), and test other axes at bosses.
- The Corrupt Heart is the cleanest sourced model for "support both few big plays and many small plays": it puts a tax on each small play and a ceiling on each big play in the same fight, so neither extreme is free. A level type or boss could tax swaps, hands played or cards scored on one side and cap per-hand score on the other.
- The existing bosses already do some axis-testing (THE MICROMANAGER taxes swaps and discards; Line Quotas splits the goal into three smaller targets, which favours many medium hands over one huge one). The gap is that few of them punish the big-hand, big-multiplier axis.
- Mega Crit's two metrics (pick rate and presence in winning runs) are computable from the run history the game already records (`runStats`, `trickFireTotals`). A Trick nobody picks is "not a card in our game".
- "Costs in a second resource" in the reader's game would be stock (swaps and discards), seconds, credits, Focus, or tray and grid cells. The owner's "bonuses that cost stock, or lock the grid" ideas are this pattern.

### Gaps
- No designer essay or talk found that sets out additive versus multiplicative buckets as theory; everything on it here is from player guides and forums.
- No LocalThunk statement found on xMult dominance, on boss blinds as build tests, or on why the stake ladder is built as it is.
- The exact Time Eater rule was not confirmed from a primary page (12 cards, then the turn ends and it gains Strength, is general knowledge and unsourced here).
- No published numbers found on build diversity (for example share of winning Balatro runs by hand type).
- Contents of the GDC Slay the Spire talk itself were not accessible.

---

## 6. What do designers say about pacing so both slow, deliberate play and fast play are viable?

### Takeaway
I found almost no designer commentary on this question. What exists is mechanical evidence: Dead Cells pays the same class of reward through two opposite doors (beat a timer, or kill a streak without being hit), and Slay the Spire and Balatro bosses constrain the number of plays from both directions. Treat this question as mostly a gap.

### Cited Findings
- Dead Cells timed doors: each holds gems, 20 cells and a three-choice item altar; a door not reached within its time limit locks for the run. [S] Source: [Dead Cells Wiki, Time, Killstreak & No-Hit Doors](https://deadcells.fandom.com/wiki/Time,_Killstreak_%26_No-Hit_Doors)
- Dead Cells perfect (no-hit) doors: opened by killing a set number of enemies without taking damage; they lead to treasure rooms much like the timed doors. [S] Source: [TheGamer, Dead Cells starter tips](https://www.thegamer.com/dead-cells-starter-tips/)
- A route guide describes the timed-door path as the route for those who play "fast and hard", and says the hitless doors need 30 or 60 kills and hold the same kind of gear. [S] Source: [GamersDecide, Dead Cells routes](https://gamersdecide.com/articles/dead-cells-best-routes)
- Balatro's The Needle forces a one-hand level (pure "one big play"). [S] Source: [Twinfinite](https://twinfinite.net/guides/all-balatro-boss-blinds-ranked-from-big-win-to-fold-immediately/)
- Slay the Spire's Heart taxes each card played and caps damage per turn. [S] Source: [High Ground Gaming](https://www.highgroundgaming.com/slay-the-spire-corrupt-heart-guide/)
- Balatro and TFT both pay interest on banked currency, which rewards patient spending. [F] Source: [Gallant, Balatro & Auto Chess](https://gangles.ca/?p=619)
- Cavanagh on deliberate play feeling better than a flood of events: an early Witch felt like "a random avalanche of events"; after a change "it was a sequence you were planning." [F] Source: [Game Developer, Dicey Dungeons](https://gamedeveloper.com/design/witch-craft-how-i-dicey-dungeons-i-balances-chance-and-predictability)
- Mortdog on asking for two opposite behaviours from one piece: not intuitive for most players. [F] Source: [Riot, The Game Dev's Dilemma](https://teamfighttactics.leagueoflegends.com/en-us/news/dev/talking-tactics-the-game-dev-s-dilemma)

### Inferences
- The Dead Cells door pair is the nearest thing to "par time bonus versus perfect bonus": two mutually hard conditions, same reward tier, the player picks per level which one to go for. The reader's game currently pays only the speed side (Early Finish Bonus, Flow's pay for fast levels, the Focus speed bonus, the timesheet's 90-second "clean" rule). A matching "perfect" side would pay for things a slow player does: fewest hands, no swaps or discards, every hand at the full Hand Limit, no kicker.
- The Precision protocol already moves in this direction (flat speed bonus for 10 seconds, Focus penalty for short hands). The sourced lesson from Dead Cells is that the slow path should pay the same currency as the fast path, not a lesser one.
- A universal speed bonus inside the universal multiplier (Focus) is a likely cause of "every game needs the same thing". Splitting where speed pays (credits, time) from where precision pays (mult, primes) would let the two styles diverge.

### Gaps
- No designer source found on combo meters, par-time bonuses, or "perfect" bonuses in roguelikes or score-attack games.
- No Motion Twin statement on why the two door types exist.
- No source found on Hades and speed (for example timed Pact conditions) as stated design intent.
- No source found on real-time pressure in puzzle or card roguelikes specifically; the reader's game (a timer on a card grid) is unusual, and precedent is thin.

---

## 7. Mini-goals and "quests" inside a run: how do recipes and transformations give players something to hunt?

### Takeaway
The repeated shape is a visible or discoverable recipe (hold A and B, or place A beside B, or collect three of A) that produces C, with a cost paid while you wait. Slay the Spire 2's quest cards make the cost literal (a dead card in the deck until the condition is met). Designers who speak about it (Four Quarters) say the purpose was interest and discovery.

### Cited Findings

**Slay the Spire 2 quest cards (third-party guides, March to April 2026; game in early access, details may change)**
- "Quests are Unplayable cards received at Events that boast valuable rewards once you can fulfil their condition." They sit in the deck like a Curse until completed. [S] Source: [Untapped.gg, An Intro to Quest Cards](https://sts2.untapped.gg/en/guides/quest-cards)
- Example: at the Byrdonis Nest event you either eat the egg for Max HP now, or take the egg into your deck; hatching it at a Rest Site gives the Byrd Swoop card. [S] Source: [Mobalytics, Quest cards](https://mobalytics.gg/slay-the-spire-2/guides/quest-cards); [PCGamesN](https://www.pcgamesn.com/slay-the-spire-2/quests-bird-companion)
- Another quest (Spoils Map) reportedly pays 600 Gold. [S; unconfirmed, single guide] Source: [games.gg guide](https://games.gg/hi/slay-the-spire-2/guides/slay-the-spire-2-quest-cards-mechanics-rewards-guide)

**Hades**
- Duo boons need specific boons from two gods before they can be offered, so the player hunts prerequisites. [S] Source: [Prima Games](https://primagames.com/tips/hades-what-are-duo-boons-how-get-duo-boons)
- The Fated List of Minor Prophecies is a standing list of objectives with rewards claimed at the hub; in Hades II many entries have hidden prerequisites and progress is tracked before they appear. [S] Source: [Gameranx, Hades 2 Fated List](https://gameranx.com/features/id/498820/article/hades-2-complete-guide-to-the-fated-list-minor-prophecies/); original game: [TheGamer](https://www.thegamer.com/hades-best-rewards-fated-list-minor-prophecies/)

**Loop Hero: placement recipes that transform tiles**
- Meadow next to any non-Meadow tile becomes a Blooming Meadow; a Vampire Mansion next to a Village changes it; placing many Mountains makes the world spawn a Goblin camp (a hidden cost for a visible gain). [S] Source: [PC Gamer, Loop Hero combinations](https://www.pcgamer.com/loop-hero-combos-cards-tile)
- Four Quarters' Aleksandr Goreslavets says the combinations came about as a way to add more interest. [S; page returned 403] Source: [Destructoid, Closing the Loop](https://www.destructoid.com/closing-the-loop-four-quarters-on-the-making-of-loop-hero/)
- Discovery was a stated aim, and the game is meant to be playable in many ways. [S] Source: [GamesBeat](https://gamesbeat.com/the-d20-beat-loop-hero-has-cast-a-calm-strategic-spell-over-me/)

**Vampire Survivors: weapon plus passive becomes an evolution**
- Max the weapon, hold the matching passive, open a chest. [S] Source: [GameSpot](https://www.gamespot.com/articles/vampire-survivors-how-to-evolve-weapons/1100-6508815/)

**Super Auto Pets: merge copies**
- Pets have three levels; three copies make level 2 and six make level 3; on levelling up, the player is offered a choice of two pets from the next tier. [S] Source: [Super Auto Pets Wiki, The Basics](https://superautopets.wiki.gg/wiki/The_Basics)

**Backpack Hero: adjacency**
- Placement matters and items left behind are lost. [S] Source: [The Escapist interview](https://www.escapistmagazine.com/?p=126114)
- A review describes diagonal and adjacency bonuses as turning each encounter into a layout puzzle. [S] Source: [Destructoid review](https://www.destructoid.com/reviews/review-backpack-hero/)

**Inscryption**
- Began as a game-jam entry (Ludum Dare 43, "Sacrifices Must Be Made") built on killing your own creatures to summon others; cards carry sigils for special abilities. [S] Source: [Game Developer, How a game jam on sacrifices became Inscryption](https://www.gamedeveloper.com/design/how-game-jam-sacrifices-became-inscryption); [Wikipedia](https://en.wikipedia.org/wiki/Inscryption)

**Dicey Dungeons**
- The Witch's summoning made play "a sequence you were planning": a multi-step set-up is the mini-goal. "Any kind of dice manipulation that's predictable was pretty fun." [F] Source: [Game Developer, Dicey Dungeons](https://gamedeveloper.com/design/witch-craft-how-i-dicey-dungeons-i-balances-chance-and-predictability)

**Monster Train 2**
- 21 Dimensional Challenges lock a clan combination and add mutators. [S] Source: [Game Informer review](https://www.gameinformer.com/review/monster-train-2/engine-ingenuity)

### Inferences
- Four distinct recipe shapes appear, each with a different feel:
  1. **Hold A and B, get offered C** (Hades duo boons, Vampire Survivors). Steers drafting.
  2. **Place A beside B, A changes** (Loop Hero, Backpack Hero). Steers layout.
  3. **Collect N copies, they merge** (Super Auto Pets). Rewards repetition and frees slots.
  4. **Carry a burden until a condition, then it pays** (Slay the Spire 2 quests). A wager with a visible cost.
- The reader's game already has shape 1 (Inseparable pairs with the hint jitter and "One Trick away"), a version of shape 4 (challenge cards, side projects on the Schedule, Cloud Nine's destroy-your-9s arc) and none of shape 2 for Tricks or shape 3 at all. The owner's "board machines" interest points at shape 2: tray adjacency or grid-line crossings (Temporal Rift, Obligatory and Suggestive are early examples).
- The Slay the Spire 2 quest card is the closest precedent for "set up, then cash in" with a felt cost: the quest takes a slot that does nothing until done. A Trick-tray equivalent would be a Trick that pays nothing until a condition is met and then becomes something strong, which is roughly Cloud Nine at v6, Giving 110% in reverse, and the Investment event.
- Loop Hero's Goblin camp shows a recipe can be a trap: a threshold that punishes over-commitment keeps set collection from being strictly "more is better".
- Recipes need to be findable. Hades shows prerequisites in a menu; Loop Hero hides them for discovery. The reader's game already leans to discovery (UNDISCOVERED names, Builds catalogue), so hidden recipes with a hint after the first find match its existing style.

### Gaps
- No source found for Monster Train "trials" (optional harder fights for extra reward) as a design statement.
- No developer source for Backpack Battles; nothing on its recipe system was found.
- No source for Inscryption's sigil transfer or duplicate-merging as design intent; only the game's origin was sourced.
- No Mega Crit statement on quest cards; all detail is from third-party guides during early access.
- No Supergiant statement on prophecies as a tool to push build variety.
- Luck be a Landlord's adjacency rules and Ballionaire (named by the owner) were not researched in this pass.
