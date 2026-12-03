# Personal Development, the meta progression (draft)

The r715 "Self-Improvement" sheet (`SELF_IMPROVEMENT.xlsx`, yellow columns still the owner's to
fill) is now a screen: main menu, **PERSONAL DEVELOPMENT** (r875, `js/personal-dev.js`,
`css/personal-dev.css`, content in `js/data/personal-dev.js`).

## What is built (r875)

- **Three trees** as columns, **MENTAL | PHYSICAL | SPIRITUAL**, with a column of **shared**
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

The sheet's three columns became the trees: Self Discipline is MENTAL, Diet is PHYSICAL, Wake Up
is SPIRITUAL. A tree shares nodes only with the tree beside it, and the sheet's Diet column
shared nodes with both others, so PHYSICAL sits in the middle.

| row | MENTAL | shared | PHYSICAL | shared | SPIRITUAL |
|---|---|---|---|---|---|
| 0 | Make a List (1) | | Three Square Meals (1) | | Good Morning (free) |
| 1 | Stick to It (1) | | | | Get Up Early (1) |
| 2 | | Intermittent Fasting (1) | | Eat Breakfast (1) | |
| 3 | No Snooze (1) | | Meal Prep (1) | | Beat the Alarm (1) |
| 4 | Deep Work (1) | | | Bigger Plates (1) | |
| 5 | Iron Will (1) | | Balanced Diet (1) | | Polyphasic Sleep (3) |
| 6 | Habit Stack (2) | | | Seconds (3) | |
| 7 | Monk Mode (3) | | Hearty Lunch (3) | | |

- Intermittent Fasting needs Stick to It **or** Three Square Meals, and opens No Snooze and
  Meal Prep. The sheet had it deep in Diet (after Balanced Diet); it moved up so the lines
  read top to bottom and the bridge works both ways.
- Eat Breakfast, Bigger Plates and Seconds are the sheet's Breakfast nodes that Wake Up and
  Diet shared (Get Up Earlier, Up Before Dawn, Do Not Sleep were their Wake Up names).
- Effects are the sheet's, in today's words ("level" for "round", "Focus Limit" for "Focus Cap", "Trick Limit" for "Trick Slot").

## Still the owner's to decide

1. **The node list, costs and effects.** The table above is the sheet's first draft.
2. **The currency.** Win tokens (r709: 1 a won run, 3 a mode, spent on Trick unlocks)? The tree
   costs 27 and a player can hold 9 today.
3. **Mental and Physical share one node; Physical and Spiritual share three.** More bridges on
   the left if both sides should be equal.
4. **The layout is a row**, so Mental and Spiritual share nothing. A ring would let them.
5. **The 19 messages** (TODO.md, "How the story is told").
6. **Respec:** free today. The sheet priced it (Therapy, 2 tokens) and barred it while a run is
   saved.
7. Still unbuilt from the sheet: the Morning Routine, Breakfast and Lunch screens the Spiritual
   and Physical nodes open (their option lists are tabs of the sheet), and the base nerfs
   (Focus Cap 30 to 15, Trick Slots 5 to 4) the first nodes buy back.

## Going live

Effects are read through `pdOwned(id)` (one reader per effect, at the site that already owns
that number: `LIMITS_DEF` for the caps, `resetFocusMeter` for start-of-level Focus,
`generateHandFocus` for Focus from hands). The cost is charged in `pdConfirm` and refunded in
`pdRespec`. Nothing else on the screen has to change.
