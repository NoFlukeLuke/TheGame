# Balatro and Luck be a Landlord: how they create build archetypes and in-run sub-goals

Notes compiled 2026-12-19. Balatro card text is from the community wiki at balatrowiki.org, which states
its Joker table is current to update 1.0.1o (150 Jokers). Luck be a Landlord material is from two community
guides dated 2021 to 2022; both official-style wikis refused the fetch (HTTP 401 / 402), so that section is
thinner and older. Separator before a source is a middot. "Wiki" means verified card text; "community" or
"analyst" means opinion.

Source keys used below:
- [Jokers](https://balatrowiki.org/w/Jokers) · wiki Joker table, 1.0.1o
- [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence) · wiki scoring order
- [Blueprint](https://balatrowiki.org/w/Blueprint) · wiki page
- [Blinds](https://balatrowiki.org/w/Blinds_and_Antes) · wiki Boss Blind table
- [Tarot](https://balatrowiki.org/w/Tarot_Cards), [Spectral](https://balatrowiki.org/w/Spectral_Cards), [Vouchers](https://balatrowiki.org/w/Vouchers) · wiki pages
- [Rogueliker interview](https://rogueliker.com/balatro-interview/) · LocalThunk, 7 March 2024
- [LocalThunk timeline](https://localthunk.com/blog/balatro-timeline-3aarh) · developer's own blog
- [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704) · Luck be a Landlord Steam guide, posted 22 Feb 2021, updated 22 Oct 2022
- [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/) · Luck be a Landlord, 22 Feb 2021

## 1. What are Balatro's recognised build archetypes? (enabler, engine, payoff, what the player must do)

### Takeaway
Balatro's archetypes are not classes. Each is a small set of cards whose text names the same narrow thing
(a hand type, a rank, a suit, an enhancement, held cards, money, deck size), so owning one of them makes the
others worth far more than their face value and gives the player a concrete job: change the deck or the play
pattern until the named condition is true every hand.

### Cited Findings
Card text (wiki, verified):
- Hand-type payoffs exist as a ladder of x mult Jokers that only ask the hand to CONTAIN the type: The Duo
  "X2 Mult if played hand contains a Pair", The Trio X3 (Three of a Kind), The Family X4 (Four of a Kind),
  The Order X3 (Straight), The Tribe X2 (Flush). All Rare, $8. · [Jokers](https://balatrowiki.org/w/Jokers)
- Hand-type scalers: Runner "Gains +15 Chips if played hand contains a Straight"; Spare Trousers "gains +2
  Mult if played hand contains a Two Pair"; Square Joker "gains +4 Chips if played hand has exactly 4
  cards". · [Jokers](https://balatrowiki.org/w/Jokers)
- Rule-benders that widen what counts as a hand: Four Fingers "All Flushes and Straights can be made with 4
  cards"; Shortcut "Allows Straights to be made with gaps of 1 rank"; Smeared Joker "Hearts and Diamonds
  count as the same suit, Spades and Clubs count as the same suit"; Pareidolia "All cards are considered face
  cards"; Splash "Every played card counts in scoring". · [Jokers](https://balatrowiki.org/w/Jokers)
- Face-card build pieces: Photograph "First played face card gives X2 Mult when scored"; Sock and Buskin
  "Retrigger all played face cards"; Triboulet "Played Kings and Queens each give X2 Mult when scored";
  Midas Mask "All played face cards become Gold cards when scored"; Canio "gains X1 Mult when a face card is
  destroyed". · [Jokers](https://balatrowiki.org/w/Jokers)
- Retrigger pieces: Hack "Retrigger each played 2, 3, 4, or 5"; Hanging Chad "Retrigger first played card
  used in scoring 2 additional times"; Dusk "Retrigger all played cards in final hand of the round"; Seltzer
  "Retrigger all cards played for the next 10 hands"; Mime "Retrigger all card held in hand abilities". ·
  [Jokers](https://balatrowiki.org/w/Jokers)
- A retrigger repeats the card's whole sequence (base chips, enhancement, seal, edition, and every "on
  scored" Joker), and retriggers stack additively; Red Seal first, then retrigger Jokers left to right. So a
  retrigger multiplies every per-card effect at once. · [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)
- Held-in-hand build pieces: Baron "Each King held in hand gives X1.5 Mult"; Shoot the Moon "Each Queen held
  in hand gives +13 Mult"; Raised Fist "Adds double the rank of lowest ranked card held in hand to Mult";
  Blackboard "X3 Mult if all cards held in hand are Spades or Clubs". Steel is the only enhancement that
  works from the hand. · [Jokers](https://balatrowiki.org/w/Jokers); [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)
- Enhancement-count builds: Steel Joker "Gives X0.2 Mult for each Steel Card in your full deck"; Stone Joker
  "+25 Chips for each Stone Card in your full deck"; Marble Joker "Adds one Stone card to the deck when
  Blind is selected"; Glass Joker "gains X0.75 Mult for every Glass Card that is destroyed"; Lucky Cat "gains
  X0.25 Mult every time a Lucky card successfully triggers"; Driver's License "X3 Mult if you have at least
  16 Enhanced cards in your full deck"; Vampire "gains X0.1 Mult per scoring Enhanced card played, removes
  card Enhancement"; Golden Ticket "Played Gold cards earn $4 when scored". · [Jokers](https://balatrowiki.org/w/Jokers)
- The enhancements those Jokers read are handed out a card or two at a time by Tarots: Magician 2 cards to
  Lucky, Empress 2 to Mult, Hierophant 2 to Bonus, Lovers 1 to Wild, Chariot 1 to Steel, Justice 1 to Glass,
  Devil 1 to Gold, Tower 1 to Stone. · [Tarot](https://balatrowiki.org/w/Tarot_Cards)
- Economy-to-score: Bull "+2 Chips for each $1 you have"; Bootstraps "+2 Mult for every $5 you have"; To the
  Moon "Earn an extra $1 of interest for every $5 you have at end of round"; Rocket "Earn $1 at end of round.
  Payout increases by $2 when Boss Blind is defeated"; Swashbuckler "Adds the sell value of all other owned
  Jokers to Mult"; Egg "Gains $3 of sell value at end of round"; Gift Card "Add $1 of sell value to every
  Joker and Consumable card at end of round". Vouchers Seed Money / Money Tree raise the interest cap to $10 /
  $20. · [Jokers](https://balatrowiki.org/w/Jokers); [Vouchers](https://balatrowiki.org/w/Vouchers)
- Deck-thinning: Erosion "+4 Mult for each card below the deck's starting size in your full deck"; Trading
  Card "If first discard of round has only 1 card, destroy it and earn $3"; Sixth Sense "If first hand of
  round is a single 6, destroy it and create a Spectral card"; Tarot The Hanged Man destroys up to 2 selected
  cards; Spectral Immolate destroys 5 random cards in hand for $20. · [Jokers](https://balatrowiki.org/w/Jokers);
  [Tarot](https://balatrowiki.org/w/Tarot_Cards); [Spectral](https://balatrowiki.org/w/Spectral_Cards)
- Deck-fattening: Hologram "gains X0.25 Mult every time a playing card is added to your deck"; DNA "If first
  hand of round has only 1 card, add a permanent copy to deck and draw it to hand"; Marble Joker (above);
  Spectral Cryptid "Creates 2 copies of 1 selected card in hand"; Familiar / Grim / Incantation destroy 1
  random card and add 3 face cards / 2 Aces / 4 number cards, all Enhanced; voucher Magic Trick lets playing
  cards be bought in the shop. · [Jokers](https://balatrowiki.org/w/Jokers); [Spectral](https://balatrowiki.org/w/Spectral_Cards);
  [Vouchers](https://balatrowiki.org/w/Vouchers)
- Deck homogenising tools: Tarot Death converts the left selected card into the right one; Strength raises
  up to 2 cards by 1 rank; Star / Moon / Sun / World convert up to 3 cards to Diamonds / Clubs / Hearts /
  Spades; Spectral Sigil converts the whole hand to one random suit; Ouija converts the whole hand to one
  random rank at -1 hand size. · [Tarot](https://balatrowiki.org/w/Tarot_Cards); [Spectral](https://balatrowiki.org/w/Spectral_Cards)
- Copy builds: Blueprint "Copies ability of Joker to the right"; Brainstorm "Copies the ability of leftmost
  Joker"; Invisible Joker "After 2 rounds, sell this card to Duplicate a random Joker"; Showman lets cards
  appear multiple times; Spectral Ankh copies a random Joker and destroys all others. The wiki's rule of
  thumb: copying x mult or retrigger effects is usually better than copying +chips or +mult. ·
  [Jokers](https://balatrowiki.org/w/Jokers); [Blueprint](https://balatrowiki.org/w/Blueprint);
  [Spectral](https://balatrowiki.org/w/Spectral_Cards)
- The wiki names Blueprint stacked with Baron and Mime (Plasma Deck) as a route to the game's maximum
  displayable score ("Naneinf"). · [Blueprint](https://balatrowiki.org/w/Blueprint)
- Joker-count and rarity builds: Abstract Joker "+3 Mult for each Joker card"; Joker Stencil "X1 Mult for
  each empty Joker slot"; Baseball Card "Uncommon Jokers each give X1.5 Mult"; Riff-Raff "When Blind is
  selected, create 2 Common Jokers". · [Jokers](https://balatrowiki.org/w/Jokers)

Community / analyst (not verified card text):
- Baron + Mime is described as the King build: Kings are held, not played; Mime makes each King's Baron
  bonus fire twice, and Gold or Steel Kings in hand are retriggered too. A one-card High Card play is
  recommended early because it leaves more Kings in hand. · [games.gg Baron + Mime guide](https://games.gg/balatro/guides/baron-mime-balatro-build/)
- A beginner guide recommends Flush as the first archetype ("play five cards of the same suit every hand"),
  and notes that losing hand size (Ectoplasm) hurts Flush and Straight builds more than High Card or Pair
  builds. Source quality is low: the same site contradicts itself across pages. · [earlyguides builds](https://earlyguides.com/balatro/builds)

### Inferences
Archetype table, assembled from the card text above. The enabler / engine / payoff split is my framing.

| Archetype | Enabler (makes it possible) | Engine (runs every hand) | Payoff | What the player must DO |
|---|---|---|---|---|
| Flush | Suit-convert Tarots, Sigil, Smeared Joker, Four Fingers | Planet levels on Flush | The Tribe X2, suit Jokers (Bloodstone, Ancient Joker) | Convert the deck toward one suit (or one colour); spend discards digging |
| Straight | Shortcut, Four Fingers, Strength | Runner (+15 chips each Straight) | The Order X3 | Keep ranks spread; hold discards for the missing rank |
| Pair / Two Pair / sets | Death (clone cards), Ouija, Cryptid, DNA | Spare Trousers scaling, Card Sharp | Duo X2, Trio X3, Family X4 (they stack: a Four of a Kind contains all three) | Duplicate one or two ranks; thin everything else |
| High card / small hand | Nothing needed, any card is a hand | Half Joker +20, Hanging Chad, held-in-hand Jokers | Baron, Shoot the Moon, Raised Fist | Play 1 to 3 cards so the rest stay in hand |
| Face cards | Pareidolia (everything is a face card), Familiar | Sock and Buskin retrigger, Midas Mask | Photograph X2, Triboulet, Canio | Add or keep faces; avoid The Plant / The Mark |
| Low cards | Incantation, Strength downward is not possible so buy 2s | Hack (retrigger 2 to 5), Wee Joker (+8 chips per scored 2) | Wee Joker's stored chips | Play 2s every hand |
| Retrigger | Red Seal (Deja Vu), Hanging Chad, Dusk, Seltzer | Any strong per-card effect (Glass, Lucky, Polychrome, Triboulet) | Multiplies every "on scored" effect | Put the best card first (Hanging Chad); save Dusk for the final hand |
| Steel Kings (Baron + Mime) | Chariot (1 Steel per Tarot), Death to clone a Steel King, Deja Vu red seals | Mime | Baron X1.5 per held King, Steel Joker | Build a deck of Kings and never play them |
| Glass | Justice (1 Glass per Tarot) | Glass breaking | Glass Joker +X0.75 per break | Accept that cards die; pair with Hologram or DNA to refill |
| Lucky | Magician (2 Lucky per Tarot), Oops! All 6s (doubles probabilities) | Lucky triggers | Lucky Cat +X0.25 per trigger | Enhance many cards, play 5 a hand, retrigger them |
| Stone | Tower, Marble Joker (1 Stone every blind) | Deck fills with Stones | Stone Joker +25 chips each; Hologram also counts each added card | Take the deck dilution on purpose |
| Economy to score | Interest, To the Moon, Rocket, Seed Money / Money Tree | Hold cash instead of spending it | Bull (+2 chips per $1), Bootstraps (+2 mult per $5) | Stop buying; every purchase lowers score |
| Sell value | Egg, Gift Card | Sell value rises every round | Swashbuckler, Temperance, Ceremonial Dagger (doubles sell value into mult) | Hold a Joker you plan to feed or cash in |
| Deck thinning | Hanged Man, Trading Card, Immolate, Sixth Sense | Smaller deck draws the same cards every hand | Erosion +4 mult per missing card | Spend the first discard / first hand of each round on a single card |
| Deck fattening | DNA, Cryptid, Marble Joker, Magic Trick voucher | Cards added | Hologram +X0.25 per card | Play a 1-card first hand every round (DNA) |
| Copy | A single very strong Joker | Blueprint to its left, Brainstorm reading the leftmost | A second and third copy of the best effect | Reorder the tray; protect the order from Amber Acorn |
| Joker count / empty slots | Riff-Raff, Antimatter voucher (+1 slot) or the reverse, selling down | Abstract Joker (+3 per Joker) vs Joker Stencil (X1 per EMPTY slot) | Two opposite builds from one resource | Fill the tray, or deliberately run it nearly empty |

- Why this reads as "building toward something": most payoffs are close to worthless on the starting deck
  (Steel Joker with 0 Steel cards, Baron with 4 Kings in 52, Driver's License under 16 enhanced cards) and
  the tools that fix that arrive one or two cards at a time. The gap between "I own the payoff" and "the
  payoff is on" is the mini goal. Driver's License is the clearest case: a literal threshold (16).
- Opposite archetypes share a resource. Erosion wants a smaller deck and Hologram a bigger one; Abstract
  Joker wants full slots and Joker Stencil empty ones; Bull wants unspent money and every shop wants it
  spent. A Joker taken early decides which direction later offers are good or bad for you.
- Hand-type x mult Jokers use "contains", so the ladder Duo / Trio / Family overlaps. That lets a build grow
  upward (pairs, then trips, then quads) without discarding its earlier pieces.

### Gaps
- I did not find a single authoritative, current list of "recognised archetypes"; the table is assembled
  from card text plus two community guides of uneven quality.
- Not verified from a fetched page (recalled only, treat as unconfirmed): the exact effects of Bloodstone's
  siblings (Greedy / Lusty / Wrathful / Gluttonous suit Jokers), Blue Seal / Purple Seal / Gold Seal, Wild
  cards, Glass card numbers (x2 mult, 1 in 4 to break) and Lucky card odds, and deck variants such as
  Abandoned (no face cards), Checkered (two suits) and Erratic. The Jokers page did confirm Painted Deck has
  4 Joker slots and Black Deck 6.

## 2. How do Planet, Tarot, Spectral cards and Vouchers push commitment, and how do Boss Blinds punish it?

### Takeaway
Every upgrade channel in Balatro is narrow: a Planet levels one hand type, a Tarot edits one to three cards,
a Voucher is a permanent rule. Narrow upgrades compound only if you keep pointing them at the same thing, so
the systems reward commitment, and a set of Boss Blinds then names that exact commitment and switches it off
for one round.

### Cited Findings
- Poker hands have levels. Each Planet card belongs to one hand: voucher Telescope makes "Celestial Packs
  always include the Planet for your most-played hand", and Observatory makes "Planet cards in your
  consumable area give X1.5 Mult for their hand". Planet Merchant / Tycoon make Planets 2x / 4x as frequent
  in the shop. · [Vouchers](https://balatrowiki.org/w/Vouchers)
- Other ways to level a hand are also tied to what you actually play: Space Joker "1 in 4 chance to upgrade
  level of played poker hand"; Burnt Joker "Upgrade the level of the first discarded poker hand each round";
  Spectral Black Hole upgrades every hand by 1 level (0.3% rarity). · [Jokers](https://balatrowiki.org/w/Jokers);
  [Spectral](https://balatrowiki.org/w/Spectral_Cards)
- The game tracks a "most played poker hand" and several cards read it: Telescope (above), Obelisk (scales
  while you do NOT play it), boss The Ox ("Playing your most-played hand sets money to $0"). Supernova "Adds
  the number of times poker hand has been played this run to Mult". · [Jokers](https://balatrowiki.org/w/Jokers);
  [Blinds](https://balatrowiki.org/w/Blinds_and_Antes)
- Using consumables is itself a scaling axis: Constellation "gains X0.1 Mult every time a Planet card is
  used"; Fortune Teller "+1 Mult per Tarot card used this run". · [Jokers](https://balatrowiki.org/w/Jokers)
- There are 22 Tarots. 8 enhance 1 or 2 selected cards, 4 change the suit of up to 3, Strength raises rank
  of up to 2, Hanged Man destroys up to 2, Death copies one card onto another, 2 give money (Hermit doubles
  money up to $20; Temperance pays total Joker sell value up to $50), 4 generate other cards. ·
  [Tarot](https://balatrowiki.org/w/Tarot_Cards)
- There are 18 Spectral cards and most carry a cost: Familiar / Grim / Incantation destroy a random card;
  Wraith creates a Rare Joker and sets money to $0; Ouija and Ectoplasm each cost -1 hand size; Ankh and Hex
  destroy all other Jokers; Immolate destroys 5 cards for $20. · [Spectral](https://balatrowiki.org/w/Spectral_Cards)
- There are 32 Vouchers at $10, in 16 pairs; the upgrade only appears after its base is bought in that run.
  They are permanent rule changes for the run: +1 hand (Grabber), +1 discard (Wasteful), +1 hand size (Paint
  Brush), +1 consumable slot, +1 Joker slot (Antimatter, behind the do-nothing Blank), -1 Ante for -1 hand or
  -1 discard per round (Hieroglyph / Petroglyph), reroll the Boss Blind (Director's Cut once per Ante at $10,
  Retcon unlimited). The Voucher slot restocks after each Ante's Boss. · [Vouchers](https://balatrowiki.org/w/Vouchers)
- Boss Blinds that punish a commitment (name, minimum Ante, effect): one hand type: The Eye (3) "No repeat
  hand types this round", The Mouth (2) "Play only 1 hand type this round", The Arm (2) "Decreases the level
  of the played hand", The Ox (6); one suit: The Club, The Goad (Spades), The Window (Diamonds), The Head
  (Hearts), each "All [suit] cards are debuffed", any Ante; face cards: The Plant (4) debuffed, The Mark (2)
  drawn face down; small hands: The Psychic (any) "Must play 5 cards"; discard reliance: The Water (2)
  "Start with 0 discards", The Hook "Discards 2 random cards per hand played"; many-hands builds: The Needle
  (2) "Play only 1 hand"; hand size: The Manacle "-1 hand size"; replaying the same cards: The Pillar "Cards
  played previously this Ante are debuffed"; money: The Tooth (3) "Lose $1 per card played"; raw scaling: The
  Wall (4x chips), The Flint "Base Chips and Mult are halved". · [Blinds](https://balatrowiki.org/w/Blinds_and_Antes)
- Ante 8 "showdown" bosses attack the Joker tray itself: Amber Acorn "Flips and shuffles all Joker cards",
  Crimson Heart "One random Joker is disabled every hand", Verdant Leaf "All cards are debuffed until 1 Joker
  is sold", Cerulean Bell forces one card to always be selected, Violet Vessel is 6x chips. ·
  [Blinds](https://balatrowiki.org/w/Blinds_and_Antes)
- Only Small and Big Blinds can be skipped (for a Tag); the Boss cannot. · [Blinds](https://balatrowiki.org/w/Blinds_and_Antes)
- Answers to bosses exist as cards: Chicot "Disables effect of every Boss Blind"; Director's Cut / Retcon
  reroll the boss. · [Jokers](https://balatrowiki.org/w/Jokers); [Vouchers](https://balatrowiki.org/w/Vouchers)
- LocalThunk's own framing: "the metastrategy for Balatro is around mitigating risk"; successful builds aim
  to be hard to counter while still strong enough to win (second half paraphrased by the interviewer). ·
  [Rogueliker interview](https://rogueliker.com/balatro-interview/)

### Inferences
- Planets are the commitment ratchet. Levels are per hand type and nothing transfers, so the tenth Planet on
  your main hand is worth far more to you than the first Planet on any other hand. Telescope makes the
  ratchet explicit by reading "most played".
- Tarots are small, targeted and cheap, so shaping a 52-card deck takes many of them. That makes deck
  shaping a long project with visible progress (how many Steel cards, how many hearts) instead of a single
  purchase.
- Bosses are mostly "this one round, your named thing is off". They do not make commitment wrong; they make
  a backup (a second hand type, a second suit, spare discards) worth a little investment. That matches the
  "risk mitigation" quote. The Mouth is the exception that rewards full commitment.
- Vouchers work as the long-horizon layer: one offer per Ante, strict prerequisites (base before upgrade),
  permanent. The Blank into Antimatter pair shows a deliberate "pay now for nothing, to unlock something
  later" design.
- Spectral cards are where the game puts its biggest swings, and almost every one is a trade. Costs keep the
  strongest effects from being automatic picks.

### Gaps
- Per-level chip and mult values for each Planet card, and the Planet names per hand, were not fetched.
- The Tag list (what skipping pays) was not fetched, so "skip the blind" builds are only partly covered
  (Throwback and Red Card text is in section 4).
- I found no source stating how often each Boss Blind appears or how the boss pool is drawn.

## 3. How does Joker ORDER create decisions, and which Jokers are positional?

### Takeaway
Scoring is a fixed, readable pipeline evaluated left to right, and addition before multiplication is worth
more, so the tray's order is a small puzzle the player can always improve. A handful of Jokers then make
position their whole effect (copy the neighbour, eat the neighbour, count empty slots), which turns five
slots into a spatial layout.

### Cited Findings
- Scoring order: (1) Boss Blind effects; (2) "on played" Jokers; (3) each scoring played card left to right:
  base chips, enhancement, seal, edition, then "on scored" Jokers left to right, then retriggers; (4) each
  card held in hand left to right: Steel, then "on held" Jokers, then retriggers (Red Seal, then Mime);
  (5) Jokers left to right for editions and "independent" abilities (Foil / Holographic, then the ability,
  then Jokers that depend on other Jokers, then Polychrome); (6) held Planet cards with Observatory;
  (7) Plasma Deck balancing. · [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)
- "Independent" Jokers (examples: Fortune Teller, The Duo, Blackboard) fire after all played cards and are
  not affected by retriggers; "on scored" Jokers (Smiley Face, Triboulet) fire per card and are. ·
  [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)
- Worked example from the wiki: a hand at 40 x 4 with a +4 Mult Joker and an X2 Ramen scores 640 with the
  +4 on the left and 480 with it on the right. · [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)
- The same rule applies to the cards themselves: put +mult cards left of x mult cards (Glass, Polychrome)
  in the played hand, and +mult held effects left of Steel. Players sometimes reverse the order on purpose to
  score LESS, to slow a round down and feed scaling Jokers. · [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)
- Order between two specific Jokers changes the outcome: Midas Mask left of Vampire gives Vampire a bigger
  boost (the face card becomes Gold, then Vampire eats the enhancement). · [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)
- Blueprint copies the Joker to its immediate right; Brainstorm copies the leftmost Joker. Blueprint next to
  Brainstorm or another Blueprint chains one more copy. · [Blueprint](https://balatrowiki.org/w/Blueprint)
- Blueprint cannot copy: passive modifiers (Pareidolia, Chicot), the hand-size half of Stuntman (it copies
  the +250 chips but not the -2 hand size), hand / discard / hand-size changes (Burglar excepted), flat
  end-of-round payouts, card destruction (Trading Card), editions, stickers, debuffed Jokers. It copies a
  scaling Joker's current result but not its growth. The wiki lists 29 incompatible Jokers. ·
  [Blueprint](https://balatrowiki.org/w/Blueprint)
- Positional or neighbour-reading Jokers: Ceremonial Dagger "When Blind is selected, destroy Joker to the
  right and permanently add double its sell value to this Mult"; Joker Stencil "X1 Mult for each empty Joker
  slot"; Abstract Joker "+3 Mult for each Joker card"; Baseball Card "Uncommon Jokers each give X1.5 Mult";
  Swashbuckler reads the sell value of all other Jokers; Madness destroys a RANDOM Joker (position gives no
  protection). · [Jokers](https://balatrowiki.org/w/Jokers)
- Bosses attack order: Amber Acorn flips and shuffles the tray, which can make Blueprint copy the wrong
  Joker or nothing. · [Blueprint](https://balatrowiki.org/w/Blueprint); [Blinds](https://balatrowiki.org/w/Blinds_and_Antes)
- Default is 5 Joker slots; 150 Jokers exist. · [Jokers](https://balatrowiki.org/w/Jokers)
- Community rule of thumb, widely repeated: +mult Jokers on the left, x mult Jokers on the right. ·
  [Destructoid](https://www.destructoid.com/how-to-order-jokers-in-balatro/); [Pro Game Guides](https://progameguides.com/balatro/best-joker-order-in-balatro/)

### Inferences
- Order is a free action with a correct answer, so it gives the player a small optimisation win every time
  a Joker is bought, at no extra content cost. It only works because the pipeline is deterministic and the
  score animation shows each step.
- Blueprint is a "restricted special entity" in the sense the owner described: very strong, but it is
  nothing by itself, depends entirely on its neighbour, and refuses a published list of 29 Jokers. The
  refusal list is what keeps it from being the answer to every build.
- Ceremonial Dagger turns position into a feeding lane: the slot to its right is a slot you plan to
  sacrifice every round. That is a slot-role rule made out of one card's text.
- The copy limit "result, not growth" stops Blueprint from doubling scalers' growth while still doubling
  their payout. That single distinction (grow vs pay) is a useful lever for any game with scaling items.
- Note for a designer weighing slot restrictions: Balatro has NO hard slot-type restrictions. Any Joker goes
  anywhere. Its positional texture comes entirely from a few cards whose text refers to left / right / empty.

### Gaps
- The Brainstorm and Ceremonial Dagger wiki pages were not fetched; their behaviour is from the Joker table
  and the Blueprint page only.
- Negative edition (+1 Joker slot) and the Eternal / Perishable / Rental stickers were not verified from a
  fetched page.
- The 29 Blueprint-incompatible Jokers were not listed in what I retrieved (only Four Fingers, Credit Card
  and Chicot were named).

## 4. Which Jokers are scalers, what do they scale on, and which reward small vs big hands?

### Takeaway
Balatro's scalers each count a different, nameable player action (a hand type played, a card discarded, a
pack skipped, a Joker sold, a card destroyed), and several of the strongest count something you must NOT do.
Because the counted action differs per Joker, owning one scaler rewrites what a good turn looks like for the
rest of the run.

### Cited Findings
All card text below: [Jokers](https://balatrowiki.org/w/Jokers)

Scales on hands played:
- Green Joker "+1 Mult per hand played, -1 Mult per discard" (Common).
- Supernova "Adds the number of times poker hand has been played this run to Mult" (Common).
- Loyalty Card "X4 Mult every 6 hands played" (periodic, not growing).

Scales on a specific hand shape:
- Runner +15 chips per Straight played; Spare Trousers +2 mult per Two Pair; Square Joker +4 chips each time
  exactly 4 cards are played.

Scales on NOT doing something (streak scalers):
- Ride the Bus "gains +1 Mult per consecutive hand played without a scoring face card".
- Obelisk "gains X0.2 Mult per consecutive hand played without playing your most played poker hand" (Rare).
- Green Joker and Ramen (below) both lose value when you discard.

Scales on discards:
- Castle "gains +3 Chips per discarded [suit] card, suit changes every round".
- Hit the Road "gains X0.5 Mult for every Jack discarded this round" (Rare; resets each round).
- Yorick "gains X1 Mult every 23 cards discarded" (Legendary).

Scales on particular cards being scored:
- Wee Joker "gains +8 Chips when each played 2 is scored" (Rare).
- Hiker "Every played card permanently gains +5 Chips when scored" (the growth is stored on the cards, not
  the Joker).
- Lucky Cat +X0.25 per successful Lucky trigger; Vampire +X0.1 per scoring Enhanced card, and it strips the
  enhancement.

Scales on destruction:
- Glass Joker +X0.75 per Glass card destroyed; Canio +X1 per face card destroyed; Ceremonial Dagger adds
  double the destroyed Joker's sell value as mult; Madness +X0.5 each Small or Big Blind while destroying a
  random Joker.

Scales on deck changes:
- Hologram +X0.25 per playing card added to the deck; Erosion +4 mult per card below starting deck size
  (computed live); Steel Joker X0.2 per Steel card; Stone Joker +25 chips per Stone card.

Scales on shop and meta actions:
- Constellation +X0.1 per Planet used; Fortune Teller +1 mult per Tarot used this run.
- Red Card "gains +3 Mult when any Booster Pack is skipped".
- Throwback "X0.25 Mult for each Blind skipped this run".
- Flash Card "gains +2 Mult per reroll in the shop".
- Campfire "gains X0.25 Mult for each card sold, resets when Boss Blind is defeated" (Rare).
- Rocket payout +$2 per Boss defeated; Egg +$3 sell value per round; Gift Card +$1 sell value to everything
  per round.

Scales on money held:
- Bull +2 chips per $1; Bootstraps +2 mult per $5; Swashbuckler adds other Jokers' sell value to mult.

Decaying Jokers (scale downward):
- Ice Cream "+100 Chips, -5 Chips for every hand played"; Popcorn "+20 Mult, -4 Mult per round played";
  Ramen "X2 Mult, loses X0.01 Mult per card discarded"; Seltzer retriggers everything for the next 10 hands;
  Gros Michel "+15 Mult, 1 in 6 chance this card is destroyed at end of round"; Cavendish "X3 Mult, 1 in
  1000 chance" (same).

Small hands vs big hands:
- Rewards small plays: Half Joker "+20 Mult if played hand contains 3 or fewer cards"; Square Joker (exactly
  4 cards); DNA (first hand of round is 1 card); Sixth Sense (first hand is a single 6); and every
  held-in-hand Joker (Baron, Shoot the Moon, Raised Fist, Blackboard), since unplayed cards stay in hand.
- Rewards big plays: Splash "Every played card counts in scoring"; per-card "on scored" Jokers and
  retriggers, which pay once per scoring card; the 5-card hand types behind The Order and The Tribe (4 cards
  with Four Fingers).
- Rewards few hands per round: Acrobat "X3 Mult on final hand of round"; Dusk "Retrigger all played cards
  in final hand of the round"; Troubadour "+2 hand size, -1 hand each round"; Banner "+30 Chips for each
  remaining discard"; boss The Needle forces it.
- Rewards many hands per round: Green Joker, Supernova, Loyalty Card, Burglar "gain +3 Hands and lose all
  discards", Card Sharp "X3 Mult if played poker hand has already been played this round".
- Rewards having no discards left: Mystic Summit "+15 Mult when 0 discards remaining".
- Deliberately scoring less to play more hands and feed scalers is a recognised technique. ·
  [Activation Sequence](https://balatrowiki.org/w/Activation_Sequence)

### Inferences
- The conditions fall into about eight families: frequency (hands played), shape (hand type or size),
  abstinence (streak without X), disposal (discards), sacrifice (destroyed cards or Jokers), accumulation
  (deck contents, money held), shop behaviour (rerolls, skips, sales, consumables used) and time (decay).
  A scaler from a different family asks for a different habit, which is the homogeneity cure: the same
  board state has a different best move depending on which scaler you hold.
- Abstinence scalers are the most build-defining for their cost. Ride the Bus makes face cards bad; Obelisk
  makes your best-levelled hand bad, directly opposing Planets and Supernova. One Common Joker inverts the
  value of half the deck.
- Scope of the counter matters: "this round" (Hit the Road), "until the next Boss" (Campfire), "this run"
  (Fortune Teller, Throwback), "consecutive" (Ride the Bus, Obelisk). Shorter scopes create a burst
  mini-game each round; run-long scopes reward taking the Joker early; "consecutive" creates a streak the
  player is afraid to break.
- Decaying Jokers are the mirror of scalers: strong now, a timer on when to sell. They give early-game
  tempo and create a planned sale, which feeds sell-triggered scalers such as Campfire.
- Where growth is stored changes the build. Hiker stores it on cards (so deck thinning and retriggers
  concentrate it); Wee Joker stores it on the Joker (so losing the Joker loses the run's investment).
- Small-hand and big-hand rewards are kept on separate cards with hard thresholds (3 or fewer, exactly 4,
  exactly 1), so a hand cannot satisfy both. The threshold text is what makes "play small" a real build
  instead of a weaker version of "play big".

### Gaps
- I found no sourced data on which scalers the community rates strongest in the current patch; ratings in
  the guides found were inconsistent.
- Whether any Joker scales directly off another Joker's scaling events was not found on the pages fetched
  (Baseball Card and Swashbuckler read other Jokers' rarity and sell value, not their growth).

## 5. Which Jokers carry a COST or drawback, and how do costs create builds?

### Takeaway
Balatro prints the cost on the card as a second line, and the costs are paid in the game's five scarce
resources: hand size, hands, discards, other Jokers, and deck cards. A cost becomes a build when another
card turns that same loss into a gain.

### Cited Findings
Card text: [Jokers](https://balatrowiki.org/w/Jokers) unless noted.
- Costs in hand size: Stuntman "+250 Chips, -2 hand size" (Rare); Merry Andy "+3 discards each round, -1
  hand size"; Spectral Ouija and Ectoplasm, -1 hand size each. · also [Spectral](https://balatrowiki.org/w/Spectral_Cards)
- Costs in hands or discards: Troubadour "+2 hand size, -1 hand each round"; Burglar "gain +3 Hands and lose
  all discards"; vouchers Hieroglyph (-1 Ante, -1 hand per round) and Petroglyph (-1 Ante, -1 discard per
  round). · also [Vouchers](https://balatrowiki.org/w/Vouchers)
- Costs in other Jokers: Ceremonial Dagger destroys the Joker to its right every blind; Madness destroys a
  random Joker every Small and Big Blind for +X0.5; Spectral Ankh and Hex destroy all other Jokers (for a
  copy / for Polychrome). · also [Spectral](https://balatrowiki.org/w/Spectral_Cards)
- Costs in deck quality: Marble Joker adds a Stone card every blind; Vampire strips enhancements; Midas Mask
  overwrites face cards with Gold; Glass Joker needs Glass cards to break.
- Costs in tempo or behaviour: Ramen and Green Joker lose value per discard; Ice Cream per hand; Popcorn
  per round; DNA and Sixth Sense spend the first hand of the round on a single card; Trading Card spends the
  first discard on a single card; Invisible Joker holds a slot for 2 rounds and does nothing until sold.
- Costs in money: Wraith "Creates a random Rare Joker; sets money to $0"; Liquidation voucher gives 50% off
  but lowers the sell value of owned Jokers; boss The Tooth charges $1 per card played. ·
  [Spectral](https://balatrowiki.org/w/Spectral_Cards); [Vouchers](https://balatrowiki.org/w/Vouchers);
  [Blinds](https://balatrowiki.org/w/Blinds_and_Antes)
- Costs in a slot: Joker Stencil pays X1 per EMPTY slot, so every other Joker you own costs it X1; the Blank
  voucher is $10 for nothing. · [Vouchers](https://balatrowiki.org/w/Vouchers)
- Cards that convert a cost into fuel: Riff-Raff "When Blind is selected, create 2 Common Jokers" (food for
  Ceremonial Dagger and Madness); Egg and Gift Card raise sell value (Ceremonial Dagger converts double sell
  value to mult); Campfire gains per card sold; Mystic Summit pays when discards are 0 (pairs with Burglar's
  "lose all discards"); Stone Joker and Hologram pay for Marble Joker's dilution; Canio pays when face cards
  are destroyed; Erosion pays for every destroyed deck card.
- Blueprint copies Stuntman's +250 chips without the -2 hand size. · [Blueprint](https://balatrowiki.org/w/Blueprint)
- Community note: lost hand size hurts 5-card builds (Flush, Straight) more than High Card or Pair builds. ·
  [earlyguides builds](https://earlyguides.com/balatro/builds) (low-reliability source)

### Inferences
- Two-line cards ("+X" then "-Y") are legible bargains. The player can see at once what kind of deck does
  not mind the minus line. Stuntman's -2 hand size is ruinous for a held-Kings build and nearly free for a
  one-card High Card build with chips scarcity.
- A cost paid in a resource another card rewards losing is the cleanest synergy shape in the game: Burglar
  + Mystic Summit, Marble Joker + Stone Joker, Riff-Raff + Ceremonial Dagger, Hanged Man + Erosion. Neither
  half is good alone; together they are a plan.
- Destroy-a-Joker costs interact with the 5-slot cap: Madness is only safe if the other slots hold things you
  do not mind losing, which pushes toward a narrow tray built around one protected piece. That is a build
  defined by a restriction.
- Costs let the designer print bigger numbers. +250 chips (Stuntman) and X2 from the first hand (Ramen) are
  far above the unconditioned Jokers at the same rarity, and the cost line is what makes that acceptable.
- Temporary or decaying power (Ice Cream, Popcorn, Seltzer) is a cost paid in future value. It answers "I
  need to survive the next Ante" without adding to long-run scaling.

### Gaps
- The Eternal sticker (cannot be sold or destroyed) and Perishable / Rental stickers interact strongly with
  destroy costs, but I did not fetch a page verifying their text.
- No designer statement was found specifically on why drawback Jokers were added.

## 6. What have LocalThunk or credible analysts said about why Balatro's synergies work?

### Takeaway
LocalThunk's on-record statements are about process and risk, not a synergy theory: Jokers were added as
"passive items" after a card-upgrade shop, balance is mostly number tuning, a too-strong card "cannibalises
all the adjacent strategies", and the metastrategy is "mitigating risk". I found no direct designer quote on
the 5-slot limit, selling, or "parasitic" Jokers; those points are analyst inference.

### Cited Findings
Designer statements (primary):
- "I came up with the idea of Jokers as a kind of 'passive' item." Early builds had no Jokers; the shop
  upgraded playing cards. · [Rogueliker interview](https://rogueliker.com/balatro-interview/) (7 March 2024)
- The first prototype (late Dec 2021) had no Jokers and no blind selection; upgrades came from randomly
  adding an enhancement to a card. In Jan 2022 he tried repeatedly upgradable deck cards with levelling
  "similar to Super Auto Pets". Jokers and boss blinds were added in Feb 2022; an economy and a Joker set
  roughly like today's existed by Jun 2022; Vouchers came Feb 2023; skip Tags Jul 2023; stakes (borrowed from
  Slay the Spire's ascension) Oct 2023, when the Joker count also went from 120 to 150. ·
  [LocalThunk timeline](https://localthunk.com/blog/balatro-timeline-3aarh)
- The chips x mult scoring was in the first prototype, and Luck be a Landlord was the spark: "that whole
  score attack concept really fuelled the direction I wanted to go." · [LocalThunk timeline](https://localthunk.com/blog/balatro-timeline-3aarh)
- "There are a bunch of interlocking mechanics that allow you to score more chips." ·
  [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- "the metastrategy for Balatro is around mitigating risk." · [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- On balance: "Jokers have had a lot of work to ensure that they are balanced enough to encourage varied
  gameplay"; "almost all balance changes can be made by changing a number (cost, rarity, chip bonus, mult
  bonus, etc)"; an overpowered card is a problem because "it's just too good and cannibalises all the
  adjacent strategies around it". · [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- "There is a lot of randomness, possibly too much." · [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- The poker theme "was slapped on top of the game I was already creating mainly as an onboarding tool", and
  the game "has almost no mechanical similarities to poker apart from the hand rankings". ·
  [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- He deliberately avoided playing other roguelikes during development so as to "make mistakes" and "reinvent
  the wheel"; he bought Slay the Spire about 18 months in, mainly to study controller support. ·
  [LocalThunk timeline](https://localthunk.com/blog/balatro-timeline-3aarh); [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- He tested and scrapped a separate reroll currency (May 2022). · [LocalThunk timeline](https://localthunk.com/blog/balatro-timeline-3aarh)
- "the demo and beta players knew more about how to play the game properly than I did" (Sep 2023). ·
  [LocalThunk timeline](https://localthunk.com/blog/balatro-timeline-3aarh)
- He planned 120 Jokers and made 30 more after the publisher mentioned "150 Jokers" in a meeting. ·
  [PC Gamer](https://www.pcgamer.com/games/card-games/balatro-was-only-supposed-to-have-120-jokers-but-instead-of-correcting-a-publisher-mistake-localthunk-just-made-30-more-of-them/)

Structural facts that analysts point to (wiki):
- 5 Joker slots by default against a pool of 150. · [Jokers](https://balatrowiki.org/w/Jokers)
- Selling is a first-class action with its own payoffs: Campfire (per card sold), Swashbuckler, Egg, Gift
  Card, Temperance, Invisible Joker ("sell this card to Duplicate a random Joker"), and sell-triggered Jokers
  Luchador and Diet Cola are named on the Blueprint page. · [Jokers](https://balatrowiki.org/w/Jokers);
  [Blueprint](https://balatrowiki.org/w/Blueprint)
- Rarity gates the strongest multipliers: the hand-type x mult ladder, Blueprint, Brainstorm, Baron, DNA are
  Rare at $8 to $10; Legendaries have no price and come only from The Soul (0.3% per card in Arcana packs). ·
  [Jokers](https://balatrowiki.org/w/Jokers); [Spectral](https://balatrowiki.org/w/Spectral_Cards)

### Inferences
- The "cannibalises adjacent strategies" quote is the most useful single line for another designer: the
  failure state he tunes against is exactly "everyone picks the highest-scoring thing". His tool is numbers
  (cost, rarity, value), applied until several strategies are close.
- The design history matters: Balatro started as "upgrade your cards" and only became interesting to its
  author once passive items with conditions (Jokers) existed alongside it. The two layers (edit the deck,
  hold conditional passives) are what make conditions satisfiable by player effort.
- 5 slots out of 150 means a tray cannot hold a general-purpose answer to everything; each slot spent on a
  narrow payoff is a slot not spent on safety. Combined with "risk mitigation", the recurring decision is how
  many slots go to the engine and how many to insurance. This is my inference; no quote found.
- "Parasitic vs general" (Jokers that need a partner vs Jokers that work alone) is a helpful lens and is
  visible in the card list (Steel Joker, Baseball Card, Blueprint need partners; Cavendish X3, Gros Michel +15
  do not), but I found no source where LocalThunk uses that term.
- Cheap general Jokers carry the early Antes and are later sold to make room, and selling refunds part of
  the price. That makes a pivot affordable, so committing early is not a trap. Also inference.

### Gaps
- No direct LocalThunk quote found on: the 5-slot limit, selling, rarity design, "parasitic" Jokers, or
  discovery of combos. A secondary write-up (saschb2b.github.io "design tensions") surfaced in search with
  paraphrased quotes; I did not verify it and have not used it.
- Longer design talks (podcasts such as the AIAS Game Maker's Notebook episode, GDC material, the Game
  Developer "signposting strategies" piece) were found in search but not read; they may contain the missing
  statements.
- The sell-value formula (commonly described as half of cost) was not verified from a fetched page.

## 7. Luck be a Landlord: how do symbols create archetypes, and how does rent pressure interact with greedy scaling?

### Takeaway
Luck be a Landlord builds archetypes from pairs and families of symbols that name each other (an eater and
its food, a producer and its product, a multiplier and its tribe), placed at random on a small reel so that
adjacency decides whether they meet. A rising rent deadline forces the player to earn now, which makes every
slow-scaling pick a visible gamble against the next payment.

### Cited Findings
Both sources are community guides from February 2021 (the Steam guide updated October 2022). Treat exact
numbers as possibly out of date.
- Balatro's author cites the game as a direct influence on his scoring direction. ·
  [LocalThunk timeline](https://localthunk.com/blog/balatro-timeline-3aarh); [Rogueliker interview](https://rogueliker.com/balatro-interview/)
- Rent: each round has a coin target and a spin count, from 25 coins in 5 spins at the start up to 777 coins
  in 10 spins at the end. · [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- Required pace rises: about 1 coin per square early, about 2 per square from the 150 rent, about 3 per
  square from the 550 rent. With about 177 coins saved before the final round, averaging 3 per square makes
  the last rent. · [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/);
  the Steam guide gives 187 · [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- Removal tokens and reroll tokens start arriving at the 150 rent and then at every rent. Removal "doesn't
  count as a destroy action". The guide's advice is to keep the symbol inventory under about the reel size,
  with removal most useful once you are over it. · [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- Eater + food pairs (the eater destroys the food for a payout): Cat drinks Milk for 9 coins; Monkey with
  Coconut (Coconut Half is worth 2 with a Monkey); Miner breaks Ore; Pirate consumes treasure chests, Oranges
  and Beer; Mrs. Fruit eats fruit; Toddler consumes Candy and Pinatas; Diver removes many sea symbols; Dwarf
  drinks Beer and Wine. · [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704);
  [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/)
- Eaters that GROW when they eat are singled out as the exception to "consumers fall off": Archaeologist
  (eats Ore, Pebbles, Pearls), Diver. · [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/)
- Producer chains: Egg hatches into Chicken, Chicken lays Eggs; Beehive adds Bees; Tomb and Shrine spawn
  Spirits; Oyster and Ore generate Pearls; Mine gives Ore; Golem produces Ore. ·
  [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/)
- Multiplier symbols that read neighbours: Farmer (worth 2 alone) doubles many symbols; Sun gives 3 and
  doubles Flowers; Bee works with Flowers; Witch (worth 2 alone) gains from Hexes, Spirits, Cats and Apples;
  Bartender works with Dwarves. · [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/);
  [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- Adjacency is called one of the strongest mechanics; arrows point at symbols and multiply them (Bronze
  Arrow hits about 1.33 symbols on average). · [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/)
- Items change the rules for a whole archetype: Telescope "breaks adjacency rules"; Black Cat makes Cats
  give 3x; Lockpick opens chests without a Key; Looting Glove doubles chest rewards; Happy Hour strengthens
  Wine and Martini; Anthropology Degree gives the Human group +1; Tax Evasion and Wanted Poster turn the
  Thief (a symbol that drains 1 coin per spin and blocks a slot) into a build. ·
  [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/);
  [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- Pepper items pay for board states instead of symbols: Black Pepper pays on symbol destruction, Blue Pepper
  is strong with many empty spaces, Yellow Pepper pays late and is stopped by empty spaces, Purple Pepper
  rewards three adjacent matches; Void Portal scales with destruction. ·
  [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/)
- Drawback symbols are part of the pool: Banana is hard to remove; Ore leaves Pearls behind; King Midas
  fills the inventory with worth-1 symbols unless a coin-boost item is owned; Billionaire is "rarely worth
  taking without a Guillotine"; Hex items pay 3 with a penalty (Hex of Thievery can roll -3). ·
  [GamePretty guide](https://gamepretty.com/luck-be-a-landlord-symbol-item-guide/);
  [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- Named archetypes in the Steam guide: Cultists / Crabs, Flowers (Sun, Bee, Rain), Ores (Miner, Geologist),
  Suits (Joker, Card Shark, the Flush item pays 50), Hexes, Toddler / Pinata, Wolves / Dogs, Rabbits, Monkeys,
  Fish with Diver, Eldritch Creature with Shrine / Spirits, Coal / Diamonds, Seeds with Compost Heap, Thieves
  with Tax Evasion, Eggs / Chicken, Ninja / Mouse / Cheese. · [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- Analyst advice on greed vs rent: consumers give quick early money and fall off; do not spread across
  several plans that all must work; take plain 2-value then 3-value symbols when no combo is offered; never
  skip making rent; once far ahead, clean the inventory and build late scaling. ·
  [Drecon guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2404409704)
- A forum observation: synergies mostly need multiple copies of one symbol, so they get less likely to
  line up as more symbols are added. · [Steam discussion](https://steamcommunity.com/app/1404850/discussions/0/5755024051050143249)
- Essences are a later item layer (113 of them, unlocked after seven wins) earned by spending Essence Tokens
  at a rent cycle. · [Gamezebo](https://www.gamezebo.com/walkthroughs/luck-be-a-landlord-essences/)

### Inferences
- The reel is 20 squares: both guides' final-rent arithmetic only works at 20 (20 x 3 x 10 spins = 600, plus
  177 saved = 777 exactly). A fixed board with a growing inventory means every symbol added lowers the
  chance any other symbol shows up. Adding is a cost, and removal is a reward. This is the same pressure as
  deck thinning in a card game, made visible because unplaced symbols simply do not appear.
- Three relationship shapes cover most archetypes: eater + food (burst payout, self-cleaning inventory),
  producer + product (inventory grows without a pick), multiplier + tribe (needs adjacency). Each shape has a
  different failure mode: eaters run out of food, producers clog the reel, multipliers miss their neighbours.
- Items are the commitment layer. A symbol pair is a small local synergy; the item that says "all Cats x3"
  or "adjacency no longer needed" is what turns it into the run's plan. Symbols are taken often, items
  rarely, so the item pick is the moment a build is declared.
- Rent turns scaling into a timing bet with a visible deadline: a pick worth 1 now and 10 later is only
  correct if the next rent is already safe. The guides' "take the plain 3 if no combo" advice shows the
  baseline that every synergy has to beat. Balatro's Ante targets play the same role.
- Removal not counting as "destroy" is a deliberate separation of two verbs, so cleanup tools do not
  accidentally feed destroy-payoff builds. A game with both "discard" and "delete" effects faces the same
  choice.
- A drawback symbol with a specific answer item (Thief + Tax Evasion, Billionaire + Guillotine, King Midas +
  coin boost) is a build the game dares you to take: bad on pick, strong only if you later find the answer.

### Gaps
- Both Luck be a Landlord wikis (luck-be-a-landlord.fandom.com, luckbealandlord.wiki.gg) refused the fetch,
  so exact current symbol text and values are NOT verified. Specifically unverified: Pirate, Miner, Witch,
  Milk, Billionaire, Eldritch Creature, Geologist exact text; the reel dimensions as stated by a primary
  source; the "pick 1 of 3 symbols after each spin" rule; the full rent table.
- The Steam guide summary said "aim for fewer than 25 symbols", which conflicts with the 20 squares implied
  by the rent arithmetic; I could not resolve which number the guide meant.
- No statement from the developer (TrampolineTales) on design intent was found.
- The Steam guide page is flagged as removed from the Steam Community for a guidelines violation and marked
  incompatible with the current game, so its details may be stale.
