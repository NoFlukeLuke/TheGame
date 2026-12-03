# Personal Development, the meta progression (draft)

The r715 "Self-Improvement" sheet (`SELF_IMPROVEMENT.xlsx`, yellow columns still the owner's to
fill) is now a screen: main menu, **PERSONAL DEVELOPMENT** (r875, `js/personal-dev.js`,
`css/personal-dev.css`, content in `js/data/personal-dev.js`).

## What is built (r875)

- **Three trees** as columns, **WAKE UP | DIET | SELF DISCIPLINE**, with a column of **shared**
  nodes between each pair. Thin amber lines join a node to what it needs.
- **A node opens when any ONE of the nodes it needs is selected**, so a shared node is a way
  into the tree beside it without that tree's first nodes.
- Tap a node to select it (pending), **CONFIRM** to commit, **RESPEC** (two presses) to clear
  every selection.
- **Messages:** the first time a node is ever confirmed its message is typed. Not again after a
  respec. A **book icon** beside the node reads it again. No message is written yet; each node
  types one stand-in line.
- **It is a preview.** A selection costs nothing and changes nothing in a run. Each node shows
  the cost and effect the sheet proposes; the foot totals the proposed cost against the win
  tokens held. Store: `lethe.personalDev.v1` `{ own, seen }`.

## The draft layout (19 nodes, 27 tokens)

The trees carry the sheet's own headers, in its order (r877, owner; r876 had called them
Mental, Physical and Spiritual). A tree shares nodes only with the tree beside it, and Diet
shared nodes with both others, so DIET sits in the middle.

| row | WAKE UP | shared | DIET | shared | SELF DISCIPLINE |
|---|---|---|---|---|---|
| 0 | Good Morning (free) | | Three Square Meals (1) | | Make a List (1) |
| 1 | Get Up Early (1) | | | | Stick to It (1) |
| 2 | | Eat Breakfast (1) | | Intermittent Fasting (1) | |
| 3 | Beat the Alarm (1) | | Meal Prep (1) | | No Snooze (1) |
| 4 | | Bigger Plates (1) | | | Deep Work (1) |
| 5 | Polyphasic Sleep (3) | | Balanced Diet (1) | | Iron Will (1) |
| 6 | | Seconds (3) | | | Habit Stack (2) |
| 7 | | | Hearty Lunch (3) | | Monk Mode (3) |

- Intermittent Fasting needs Stick to It **or** Three Square Meals, and opens No Snooze and
  Meal Prep. The sheet had it deep in Diet (after Balanced Diet); it moved up so the lines
  read top to bottom and the bridge works both ways.
- Eat Breakfast, Bigger Plates and Seconds are the sheet's Breakfast nodes that Wake Up and
  Diet shared (Get Up Earlier, Up Before Dawn, Do Not Sleep were their Wake Up names).
- Effects are the sheet's, in today's words ("level" for "round", "Focus Limit" for "Focus Cap", "Trick Limit" for "Trick Slot").

## Still the owner's to decide

1. **The node list, costs and effects.** The table above is the sheet's first draft. Owner (r877):
   all of it needs work; node names may come from dated 1970s success habits.
2. **The currency.** Win tokens (r709: 1 a won run, 3 a mode, spent on Trick unlocks)? The tree
   costs 27 and a player can hold 9 today.
3. **Diet and Self Discipline share one node; Wake Up and Diet share three.** More bridges on
   the right if both sides should be equal.
4. **The layout is a row**, so Wake Up and Self Discipline share nothing. A ring would let them.
5. **The 19 messages** (TODO.md, "How the story is told").
6. **Respec:** free today. The sheet priced it (Therapy, 2 tokens) and barred it while a run is
   saved.
7. Still unbuilt from the sheet: the Morning Routine, Breakfast and Lunch screens the Wake Up
   and Diet nodes open (their option lists are tabs of the sheet), and the base nerfs
   (Focus Cap 30 to 15, Trick Slots 5 to 4) the first nodes buy back.

## Going live

Effects are read through `pdOwned(id)` (one reader per effect, at the site that already owns
that number: `LIMITS_DEF` for the caps, `resetFocusMeter` for start-of-level Focus,
`generateHandFocus` for Focus from hands). The cost is charged in `pdConfirm` and refunded in
`pdRespec`. Nothing else on the screen has to change.
