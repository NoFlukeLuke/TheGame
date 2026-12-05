# Personal Development, the meta progression (draft)

The r715 "Self-Improvement" sheet (`SELF_IMPROVEMENT.xlsx`, yellow columns still the owner's to
fill) is now a screen: main menu, **PERSONAL DEVELOPMENT** (r875, `js/personal-dev.js`,
`css/personal-dev.css`, content in `js/data/personal-dev.js`).

## What is built (r875)

- **Three trees** as columns, **POSITIVE MENTAL ATTITUDE | VITALITY | HUMAN RELATIONS**, with a column of **shared**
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

The headers are 1970s personal priorities (r881, owner): **POSITIVE MENTAL ATTITUDE | VITALITY |
HUMAN RELATIONS** (r876 had Mental / Physical / Spiritual, r877 the sheet's Wake Up / Diet / Self
Discipline). Vitality sits in the middle because it holds the most: every old Wake Up and Diet node
is Vitality, so its overflow goes into both shared columns. 36 nodes, proposed cost 44: the sheet's
19 (they carry the proposed effects) and 17 the owner named after 1970s self-help books, tapes and
diets (no effect yet; marked *). Some names are near-miss spellings of real titles on purpose.

| row | POSITIVE MENTAL ATTITUDE | shared | VITALITY | shared | HUMAN RELATIONS |
|---|---|---|---|---|---|
| 0 | Make a List | | Good Morning (free) | | Networking * |
| 1 | Stick to It | | Get Up Early | Good Grooming * | |
| 2 | A Strangest Secret * | No Snooze | Three Square Meals | | Soft Skills * |
| 3 | Deep Work | | Eat Breakfast | Drinking Man's Diet * | |
| 4 | Psycho-Cybernetic * | Intermittent Fasting | Cider Vinegar * | | Poise * |
| 5 | Iron Will | | Beat the Alarm | Bigger Plates | |
| 6 | The Institute of Succeeding and Meditating * | Self Hypnosis * | Meal Prep | | Salesmanship * |
| 7 | Habit Stack (2) | Sleeping Beauty Diet * | Aydz * | Seconds (3) | |
| 8 | Think and Grow Richard * | Alpha Level * | Balanced Diet | | See You, at the Top * |
| 9 | Monk Mode (3) | Polyphasic Sleep (3) | Last Chance Diet * | Hearty Lunch (3) | |

- Where the sheet's 19 went: Self Discipline's seven are Positive Mental Attitude (No Snooze and
  Intermittent Fasting in its shared column); Wake Up's four, Diet's four and the three Breakfast
  nodes are all Vitality (Polyphasic Sleep, Bigger Plates, Seconds and Hearty Lunch in shared
  columns). **Human Relations has none of the old nodes** and five new ones: it is the thin tree.
- Each node needs the one above it in its column, or a shared node a row up beside it. Since any
  one need opens a node, a path through a shared column can reach a late node (Hearty Lunch) without
  the earlier node of its effect chain (Meal Prep): the effects need a pass once the list settles.
- **INDIVIDUAL VALUE** (owner): a bar along the foot, one square a node, lit once confirmed, with
  the percent, and the win tokens earned out of all there are to earn.

## The editor (r882)

`personal-dev-editor.html` on the live site: move, add, rename, recolour, re-cost and relink nodes, park
spare ones in the tray, then COPY and hand the text back. 15 more Human Relations names wait in the
tray (`PD_PARKED`). CLAUDE.md r882 has the details.

## Still the owner's to decide

1. **The node list, costs and effects.** The table above is the sheet's first draft. Owner (r877):
   all of it needs work; node names may come from dated 1970s success habits.
2. **The currency.** Win tokens today (r709): 1 a won run, 3 a mode, 9 in all, also spent on Trick
   unlocks. Owner's idea (r881, not built): a first win pays 5, a second 2, later wins nothing,
   counted per mode and / or difficulty. What "per" means sets the total: per mode (Flow, the
   Schedule) 14 tokens; per protocol (11) 77; per protocol and difficulty tier (11 x 8) 616; per
   mode, protocol and tier (21 x 8) 1,176. The draft tree costs 44.
3. **Human Relations is thin** (5 nodes and 3 shared against Vitality's 10 and 11). Positive Mental
   Attitude and Vitality are full at ten rows.
4. **The layout is a row**, so Positive Mental Attitude and Human Relations share nothing.
5. **The 36 messages** (TODO.md, "How the story is told").
6. **Respec:** free today. The sheet priced it (Therapy, 2 tokens) and barred it while a run is
   saved.
7. Still unbuilt from the sheet: the Morning Routine, Breakfast and Lunch screens the Vitality
   nodes open (their option lists are tabs of the sheet), and the base nerfs
   (Focus Cap 30 to 15, Trick Slots 5 to 4) the first nodes buy back.

## Going live

Effects are read through `pdOwned(id)` (one reader per effect, at the site that already owns
that number: `LIMITS_DEF` for the caps, `resetFocusMeter` for start-of-level Focus,
`generateHandFocus` for Focus from hands). The cost is charged in `pdConfirm` and refunded in
`pdRespec`. Nothing else on the screen has to change.

## r883: the owner's layout and the link rule
The tree in the game is the owner's editor layout (34 nodes, 128 tokens, 8 parked). Links are built from
position by AUTO LINK (see CLAUDE.md r883), plus five word-relevance cross links. Respec is free but
refused while a run is saved. Token maths for the owner: Flow has 10 protocols and the Schedule 11, so
21 mode and protocol pairs; at 8 difficulty tiers that is 168 first clears.
