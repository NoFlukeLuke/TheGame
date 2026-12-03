// ══════════════════════════════════════════════════════════════════════════
// PERSONAL DEVELOPMENT (r875, owner) - content, no logic. js/personal-dev.js
// reads it. A DRAFT: the nodes, costs and effects are the r715 sheet's
// (SELF_IMPROVEMENT.md / .xlsx) laid out as three trees. Nothing here changes a
// run yet.
//
// Three trees, drawn as columns with a shared column between each pair, under
// the r715 sheet's own headers and in its order (r877, owner):
//   WAKE UP | shared | DIET | shared | SELF DISCIPLINE
// A tree shares nodes only with the tree beside it, so Diet is in the middle:
// it shared nodes with both of the others on the sheet.
//
// A node:
//   id     frozen once anything is stored against it (lethe.personalDev.v1)
//   col    'wakeup' | 'wd' | 'diet' | 'ds' | 'discipline' ('wd' / 'ds' = shared)
//   row    0 is the top
//   name   what the node is called
//   cost   proposed tokens (shown only; picks are free while this is a draft)
//   does   proposed effect, one plain sentence
//   needs  ids; ANY ONE of them selected opens the node. [] = a root.
//   msg    the message typed the first time the node is confirmed, and read
//          again from its book. The owner writes these (the story notes in
//          UNLOCKS.md say how they fit). Without one, PD_MSG_DEFAULT is typed.
// ══════════════════════════════════════════════════════════════════════════

const PD_TREES = [
  { id: 'wakeup',     name: 'WAKE UP',         col: 1 },
  { id: 'wd',         name: '',                col: 2, shared: ['wakeup', 'diet'] },
  { id: 'diet',       name: 'DIET',            col: 3 },
  { id: 'ds',         name: '',                col: 4, shared: ['diet', 'discipline'] },
  { id: 'discipline', name: 'SELF DISCIPLINE', col: 5 },
];

const PD_MSG_DEFAULT = name => `Noted on your file: ${name}. Lethe Corp thanks you for your continued development.`;

const PD_NODES = [
  // ── SELF DISCIPLINE ──
  { id: 'make_a_list',  col: 'discipline', row: 0, name: 'Make a List',  cost: 1, needs: [],               does: 'Focus Limit +6.' },
  { id: 'stick_to_it',  col: 'discipline', row: 1, name: 'Stick to It',  cost: 1, needs: ['make_a_list'],  does: 'Focus Limit +6.' },
  { id: 'no_snooze',    col: 'discipline', row: 3, name: 'No Snooze',    cost: 1, needs: ['stick_to_it', 'intermittent_fasting'], does: 'Every level starts with 5 Focus.' },
  { id: 'deep_work',    col: 'discipline', row: 4, name: 'Deep Work',    cost: 1, needs: ['no_snooze'],    does: 'Hands make 15% more Focus.' },
  { id: 'iron_will',    col: 'discipline', row: 5, name: 'Iron Will',    cost: 1, needs: ['deep_work'],    does: 'Focus Limit +6.' },
  { id: 'habit_stack',  col: 'discipline', row: 6, name: 'Habit Stack',  cost: 2, needs: ['iron_will'],    does: 'Every level starts with 10 Focus. Focus fades 25% slower.' },
  { id: 'monk_mode',    col: 'discipline', row: 7, name: 'Monk Mode',    cost: 3, needs: ['habit_stack'],  does: 'Hands make 30% more Focus. Focus Limit +6.' },

  // ── shared: DIET and SELF DISCIPLINE ──
  { id: 'intermittent_fasting', col: 'ds', row: 2, name: 'Intermittent Fasting', cost: 1, needs: ['stick_to_it', 'three_square_meals'], does: 'Hands make 10% more Focus.' },

  // ── DIET ──
  { id: 'three_square_meals', col: 'diet', row: 0, name: 'Three Square Meals', cost: 1, needs: [],                     does: 'Trick Limit +1.' },
  { id: 'meal_prep',          col: 'diet', row: 3, name: 'Meal Prep',          cost: 1, needs: ['eat_breakfast', 'intermittent_fasting'], does: 'Lunch opens at the start of the third quarter: 2 shown, pick 1.' },
  { id: 'balanced_diet',      col: 'diet', row: 5, name: 'Balanced Diet',      cost: 1, needs: ['bigger_plates'],      does: 'Lunch: 3 shown, pick 1.' },
  { id: 'hearty_lunch',       col: 'diet', row: 7, name: 'Hearty Lunch',       cost: 3, needs: ['seconds'],            does: 'Lunch: 3 shown, pick 2.' },

  // ── shared: WAKE UP and DIET (the sheet's Breakfast nodes; Seconds was also Do Not Sleep) ──
  { id: 'eat_breakfast', col: 'wd', row: 2, name: 'Eat Breakfast', cost: 1, needs: ['three_square_meals', 'get_up_early'], does: 'Breakfast opens before each run: 2 shown, pick 1.' },
  { id: 'bigger_plates', col: 'wd', row: 4, name: 'Bigger Plates', cost: 1, needs: ['meal_prep', 'beat_the_alarm'],      does: 'Breakfast: 3 shown, pick 1.' },
  { id: 'seconds',       col: 'wd', row: 6, name: 'Seconds',       cost: 3, needs: ['balanced_diet', 'polyphasic_sleep'], does: 'Breakfast: 3 shown, pick 2.' },

  // ── WAKE UP ──
  { id: 'good_morning',     col: 'wakeup', row: 0, name: 'Good Morning',     cost: 0, needs: [],                 does: 'Before each run: 1 Morning Routine option, take it or not.' },
  { id: 'get_up_early',     col: 'wakeup', row: 1, name: 'Get Up Early',     cost: 1, needs: ['good_morning'],   does: 'Morning Routine: 2 shown, pick 1.' },
  { id: 'beat_the_alarm',   col: 'wakeup', row: 3, name: 'Beat the Alarm',   cost: 1, needs: ['eat_breakfast'],  does: 'Morning Routine: 3 shown, pick 1.' },
  { id: 'polyphasic_sleep', col: 'wakeup', row: 5, name: 'Polyphasic Sleep', cost: 3, needs: ['bigger_plates'],  does: 'Morning Routine: 3 shown, pick 2.' },
];
