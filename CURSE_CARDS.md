# CURSE CARDS - the owner's r920 verdicts, the four horsemen (r723), the older notes

## The owner's verdicts (r920), nothing built yet

The owner filled in the Curse Card Sheet (an artifact written at r597, before the horsemen).
These are the verdicts, set against the game as it stands at r919. Sections below this one
are older and are superseded where they disagree.

### Two words (the owner's direction)

- **Curse card**: its own card. Cannot be played, swapped or discarded by hand. It works
  against the cards around it or the board.
- **Status**: a mark on one of your own cards. An event or tile that marks a card gives a
  status, not a curse.
- **No curse card and no status removes itself by being scored.** The "lifts after N
  scores" rule goes.

### Rules every curse card follows

| rule | verdict |
|---|---|
| Locked in place | KEEP. Entities will change it for some. |
| Time on the board | **90 seconds** (was 120), then it goes to the **played pile** (was back into the deck). Wording: curse cards and Sleights go to the played pile; DEFER puts cards back in the deck. |
| Removal | Not undo only: the new shop's misc slot, and new entities that deal with curses. |
| Random kind | KEEP: each kind equally likely. |

### Curse cards

| card | does | state |
|---|---|---|
| Leech | A hand next to it costs 2s. | KEEP. In code, retired since r723: comes back. |
| Smog (to be renamed) | Hands next to it score x0.5 mult (was x0.8). | Owner's note stops at "call it". Name needed. In code, retired. |
| Junk | A dead card. | KEEP. |
| Toll | A hand next to it costs 1 credit. | KEEP, new. |
| Cramp | Hands that touch it cannot be more than 3 cards. | KEEP, new. |
| **Stagnant** (was Anchor) | Cards in its column cannot be swapped. | new |
| **NDA** (was Fog) | Cards next to it are face down until you select one. | new. The name is free. |
| Drain | While it is on the board, Focus fades 25% faster (was: fills 25% slower). | new |
| **Techbane** (was Mute) | Tricks do not fire on cards next to it. | new |
| Rot | Every **45s** on the board it puts Deadweight on a card next to it. | new |
| Breeder | **33% chance to duplicate itself.** When is open (as it leaves the board is the plain reading). | new |

Cut: Tax Man, Shackle, Dead Weight (the curse card), Short Fuse.
Stone: "merge with junk". Since r723 the plain stone is War (it drops and crushes), so
there is no plain stone left to merge; Junk is the one dead card.

### Statuses

| status | does | state |
|---|---|---|
| **Deadweight** (was Leaden) | Open, see below. No auto removal. | rename + rework |
| Taxing | -3s every time it scores. No auto removal. | edit |
| Snared | Cannot be swapped or discarded. | Owner: redundant beside the curse card rule. |

Cut: Hollow, Sour, Heavy, Fickle.

### Recommendations (Claude's, for the owner to rule on)

1. **Deadweight.** Of the three options: "no card in the hand scores pips" zeroes the hand
   (score is pips x mult), and -50 pips is a wipe early and nothing late. The x0.75 option
   scales with the run and hits every build the same. Two x0.75s come to 56% of the score;
   **"a hand with it scores x0.5 mult"** says the same thing in one number and matches
   Smog's new x0.5.
2. **One score status.** Make the renamed Smog the curse card that puts Deadweight on the
   hands touching it while it is there, and Rot the one that leaves it on a card for good.
   Then there is one score penalty to learn, one mark to draw and one thing to remove.
3. **Snared folds into Stagnant.** A card in a Stagnant card's column cannot be swapped; a
   card an event marks Stagnant cannot be swapped or discarded. One word for both.
4. **Does "curse cards inflict statuses on nearby cards" fit?** It fits the small curse
   cards (Smog, Stagnant, NDA, Techbane, Rot, Cramp). It does not describe Leech, Toll or
   Drain (they charge you, mark nothing) or the horsemen (they act: crush, cut, take,
   spread). A sentence that covers all of them: "A curse card cannot be played, swapped or
   discarded, and works against you while it is on the board." Statuses are then only what
   stays on a card after the curse card is gone (Deadweight, Taxing, Stagnant).
5. **Removal stays two verbs at most:** "remove a curse card" and "clear a status". A
   status that only holds while the curse card is beside it needs no removal of its own.

### The owner's answers (r925)

1. **Smog keeps its name.** Nothing clashed: the sheet's note stopped mid-sentence. x0.5 mult.
2. **The 90s rule applies to the horsemen, and the draws rule ends.** A deck horseman sits 90s,
   goes to the played pile and comes back until it is removed; nothing leaves the run by being
   drawn N times. This empties three clauses of the difficulty ladder (tier 2 "goes away after 4
   draws", tier 5 "lasts 6 draws", tier 7 "until removed"): DIFFICULTY.md needs three new steps.
3. **Penalties hand out the small curse cards** (probably); the horsemen come from bosses and
   the difficulty tier's starting card. There are four horsemen: War is the stone, so it is
   not in the curse card table with Death, Famine and Pestilence.
4. **Breeder rolls its 33% as it leaves the board.**
5. **Deadweight is open again.** Owner: nobody would ever play a card that halves the hand, so
   make it a card that HAS to be played before anything else, under a new name (Forced,
   Obligated).

### Claude's recommendation on 5: one status, Mandatory

"While this card is on the board, every hand you play must include it. A hand with it scores
x0.5 mult." The forced rule is what makes the penalty land. The way out is a discard (stock
and seconds), so it is a choice each time it is drawn: half a hand, or a discard.
- Name: **Mandatory** (the owner's Forced / Obligated work too).
- Taxing has the same hole (-3s when scored, so it is never played). Either it goes, or it is
  the same forced rule with seconds as the cost. One status is the simpler game.
- Edge to settle when built: a Mandatory card no hand can hold, with no discard left, would
  lock the board. The rule stands down when the board has no hand that includes it.
- Rot then leaves Mandatory on a neighbour every 45s; Smog is its own x0.5 on hands beside it.

### Still open

1. Mandatory: the name, and whether Taxing folds into it.
2. The three difficulty steps that replace the draws clauses.

## Built (r723)

Four curse cards, one a horseman each (`js/horsemen.js`, `js/anvil.js`). A curse card sits
on the board, cannot be selected, played or discarded by hand, and a Sleight's discard or
Severance Package removes it.

| horseman | card | does |
|---|---|---|
| **War** | the boss stone (`isAnvil`), a sword | every 15s drops a row and crushes the card under it to the played pile; rests 30s at the bottom, then drops out. Swappable. |
| **Death** | curse card `death`, a spinning scythe with an arrow | every 30s flies the way the arrow points; every card in its path goes to the played pile (the deck editor's cut look); it embeds where it stops and rolls a new direction. Falls and can be swapped until its first flight, then neither. |
| **Famine** | curse card `famine` | a 30s clock, reset by swapping it. At 0 one of: a swap or a discard of stock, 20s off the clock, a Trick muted for 20s, every Sleight on the grid discarded (charges kept). |
| **Pestilence** | curse card `pest` | every 30s a neighbour becomes one (that card to the played pile, a temp Pestilence in its cell; at most 4 on the board). Playing it in a hand resets that clock: it can be selected, takes no Selection Size slot, scores nothing and stays on the grid. Every 15s it changes places with a neighbour. One that has not spread for 65s leaves. |

Bosses: **WAR** (the old Stone Lord), **THE REAPER** (one Death card at the start, another every
45s; cards the scythe takes cost half their rank in seconds), **THE PLAGUE** (two Pestilence cards
in opposite corners, another every minute), **THE SHORTAGE** (one Famine card at the start, another
every 45s). A boss's horseman is a temp card: never in the deck, gone at the round's end.

**Where they are met outside a boss (r726):** the Balance Sheet's curse tile, the Mystery tile's
bad roll, Pairs' penalty A and the Rehearsal event each put a random horseman curse card (Death,
Famine or Pestilence) into the deck; the Balance Sheet's War tile, the Mystery, Pairs' penalty B
and the 1-on-1 put War in. A deck horseman comes back every round until it is removed: the Cleanse
tile (a curse card first, then a card curse), Clean Up / Clean Slate, Severance Package, or a
Sleight's discard. The card curses (Leaden / Taxing / Snared) are no longer handed out anywhere;
they stay in the code for saved runs and the Cleanse tile.

**How long a deck horseman lasts (r728):** the difficulty tier's DRAWS (DIFFICULTY.md): 4 at
tiers 1-4, 6 at 5-6, until removed from 7. A draw is the card coming onto the grid; the card shows
its draws left. From tier 2 a run starts with one in the deck. Tier 8's last boss, THE FOUR
HORSEMEN, opens with one of each on the grid.

**Severance Package** (legendary Trick): double-tap a curse card or a stone to discard it for
1 swap and 1 discard. With it in the tray the double-tap lifts no stone for a swap (lift the
other card and tap the stone instead).

Every number is in `HM` (js/horsemen.js) and `ANVIL_CFG` (js/anvil.js).

### Pestilence: the owner picked option (c)

Of the three shapes raised (spread onto a still neighbour / play it to hold it / both), the owner
took both: it spreads on a 30s clock, and playing it in a hand resets the clock. Built in r726.

### The parked conditions (owner's four)

Named but not built: **Dead** (scores nothing, fires no Tricks), **Starved** (cannot form a hand:
a kicker), **Scarred**, **Spoiled**. The owner's note: Starved is the better fit for "becomes a
kicker"; Famine's starving carries the stock / time / Sleight loss; Spoiled as "discards cards
around it" is the weakest. Each would be given by its horseman. Leaden / Taxing / Snared stay in
the game until these replace them. Leech and Smog are retired (never drawn; a saved run keeps
them).

## The r722 survey (kept for the record)

Owner's direction: one or two more kinds of curse CARD, then remove the other
curse effects, so curse cards turn up often enough to build entities around
making and removing them.

## What exists today

Two separate systems both called "curse":

| system | what it is | kinds | where it comes from |
|---|---|---|---|
| **Curse cards** (`CURSE_CARD_DEFS`, js/boss.js, r590) | a board object: junk that carries a debuff. Cannot be selected, played, swapped or discarded. Back into the deck after 120s on the board. | **Leech** (a hand next to it costs 2s), **Smog** (hands next to it score ×0.8 mult) | Rehearsal event (`addCurseCardsToDeck`). Removed by Clean Up / Clean Slate (`clearCurseCards`). |
| **Card curses** (`CURSE_DEFS` / `cardCurses`, js/deck-grid.js) | a debuff on one of YOUR cards, lifted by scoring it N times | **Leaden** (0 pips, 3 scores), **Taxing** (-3s a score, 4 scores), **Snared** (no swap or discard, 2 scores) | reward grid curse tile, the Mystery tile, Pairs penalty A, Plinko, Rehearsal's chain. Lifted by the Cleanse tile. |

Since r722 two things already touch curse cards: a **Sleight's discard pierces
them** (Procrastinate, Magnet, Photocopier, Fresh Start, Bomb take them off the
board), and **the Anvil crushes them** like any card.

## Proposed consolidation

1. Keep curse cards as THE curse. Delete `CURSE_DEFS` / `cardCurses` (Leaden,
   Taxing, Snared) and their tooltip lines, card marks, Records row and save
   migration.
2. Every source that cursed one of your cards adds curse cards to the deck
   instead (reward grid tile, Mystery, Pairs A, Plinko, Rehearsal). The Cleanse
   tile removes curse cards.
3. Three or four kinds in total: Smog stays, Leech folds into Red Tape (idea 1),
   plus one or two from the list below.

## Ten ideas

Every one is a curse card: it sits on the board, cannot be played, swapped or
discarded by hand, goes back into the deck after its time, and a Sleight's
discard or an Anvil removes it.

| # | name | does | notes |
|---|---|---|---|
| 1 | **Red Tape** | Cards in its row and column cost +3s to swap or discard. | The owner's "costs time to interact with", refined. Selecting and playing stay free (a cost on a tap is invisible and feels like lag). A line reads at a glance; "touching" is the alternative. Could grow +1s each time it is paid in a round. Replaces Leech. |
| 2 | **Gossip** | Every 30s, a card touching it becomes another Gossip (at most 3 on the board). | The spreader. The one that makes removal urgent, so it is what removal entities are FOR. Old idea: CARD_MECHANICS.md's "escalation". |
| 3 | **Lien** | Cards touching it lose their buffs while they touch it. | Punishes a buffed build. Rides the existing "muted card" read (a muted card's x pips does not fire). |
| 4 | **NDA** | Cards touching it are face down: rank and suit hidden. | Reuses The Fog's face. Cheap to build. |
| 5 | **Timesheet** | -1s every 5s while it is on the board. | Pure pressure, from Arrears (CARD_MECHANICS.md) moved off the score onto the clock. Through `spendRoundTime`, never a raw write. |
| 6 | **Garnish** | A hand touching it costs 3 credits; with none, 5s. | Wage garnishment. A money curse, so the shop and interest feel it. |
| 7 | **Paper Jam** | Cards do not fall past it: a hole above it stays empty until it leaves. | Plays with the board's gravity (and the Anvil, which crushes it). |
| 8 | **Oversight** | Hands touching it make no Focus. | Hits the Focus builds. Reads `generateHandFocus` like the autoplay rule (r571). |
| 9 | **Lead Weight** | Cards above it in its column score half pips. | A column curse; pairs with the Anvil's columns. |
| 10 | **Probation** | When its time runs out, the cards touching it go with it to the played pile. | Worse the longer it is ignored, and removing it early is the answer. From the Notice list (CARD_MECHANICS.md). |

**Recommendation:** Red Tape (idea 1) and Gossip (idea 2), beside Smog. Red Tape
is the owner's and covers the clock; Gossip is the one that MAKES curse cards,
which is what entities that create and remove them need to push against.

## Entity hooks, for later

Not designed, just the shapes that fall out once curse cards are common:
a Trick that pays per curse card on the board; a Knack that pays credits for
each curse card removed; a Sleight that turns a curse card into a buffed card
instead of removing it; a Trick that makes Gossip spread onto YOUR side (a
curse card next to a Sleight charges it).

## Open questions for the owner (answered)

1. Which two (or more) to build? Answered by r723: the four horsemen.
2. Remove Leaden / Taxing / Snared outright, or keep one as a card curse?
   Owner (r752): not for good, leave them out for now. They are offered nowhere
   since r726; the code stays for saved runs and for bringing them back.
3. Should curse cards still leave after 120s? Answered by the difficulty tiers
   (r728, DIFFICULTY.md): a horseman in the deck leaves after 4 draws (tiers 1-4),
   6 draws (5-6), or stays until removed (7-8). The 120s return skips horsemen.
   A boss's horseman is temp and goes with the boss.
