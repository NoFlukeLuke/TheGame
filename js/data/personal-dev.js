// ══════════════════════════════════════════════════════════════════════════
// PERSONAL DEVELOPMENT (r876; trees and nodes r880, owner) - content, no logic.
// js/personal-dev.js reads it. A DRAFT for the owner to cut and add to: nothing
// here changes a run yet.
//
// Three trees, drawn as columns with a shared column between each pair. The
// headers are 1970s personal priorities (owner, r880):
//   POSITIVE MENTAL ATTITUDE | shared | VITALITY | shared | HUMAN RELATIONS
// A tree shares nodes only with the tree beside it. Vitality is in the middle
// because it holds the most (every old Wake Up and Diet node is Vitality), so
// its overflow sits in both shared columns.
//
// The nodes are a mix (owner): the r715 sheet's 19, which carry the proposed
// effects, and 17 named after 1970s self-help books, tapes and diets, which
// have no effect yet (`does` says so). Some names are the owner's near-miss
// spellings of real titles and brands, on purpose.
//
// A node:
//   id     frozen once anything is stored against it (lethe.personalDev.v1)
//   col    'pma' | 'pv' | 'vitality' | 'vh' | 'relations' ('pv' / 'vh' = shared)
//   row    0 is the top
//   name   what the node is called
//   cost   proposed tokens (shown only; picks are free while this is a draft)
//   does   proposed effect, one plain sentence
//   needs  ids; ANY ONE of them selected opens the node. [] = a root.
//   ref    what the name comes from, for the owner (shown on the info line).
//          Written from memory: check a title or year before it ships.
//   msg    the message typed the first time the node is confirmed, and read
//          again from its book. The owner writes these (the story notes in
//          UNLOCKS.md say how they fit). Without one, PD_MSG_DEFAULT is typed.
// ══════════════════════════════════════════════════════════════════════════

const PD_TREES = [
  { id: 'pma',       name: 'POSITIVE MENTAL ATTITUDE', col: 1 },
  { id: 'pv',        name: '',                         col: 2, shared: ['pma', 'vitality'] },
  { id: 'vitality',  name: 'VITALITY',                 col: 3 },
  { id: 'vh',        name: '',                         col: 4, shared: ['vitality', 'relations'] },
  { id: 'relations', name: 'HUMAN RELATIONS',          col: 5 },
];

const PD_MSG_DEFAULT = name => `Noted on your file: ${name}. Lethe Corp thanks you for your continued development.`;
const PD_NO_EFFECT = 'No effect decided yet.';

const PD_NODES = [
  // ── POSITIVE MENTAL ATTITUDE (the sheet's Self Discipline nodes, plus the tapes and books) ──
  { id: 'make_a_list',       col: 'pma', row: 0, name: 'Make a List',        cost: 1, needs: [],                                  does: 'Focus Limit +6.' },
  { id: 'stick_to_it',       col: 'pma', row: 1, name: 'Stick to It',        cost: 1, needs: ['make_a_list'],                     does: 'Focus Limit +6.' },
  { id: 'strangest_secret',  col: 'pma', row: 2, name: 'A Strangest Secret', cost: 1, needs: ['stick_to_it'],                     does: PD_NO_EFFECT, ref: 'The Strangest Secret, Earl Nightingale (record, 1956; on cassette through the 70s)' },
  { id: 'deep_work',         col: 'pma', row: 3, name: 'Deep Work',          cost: 1, needs: ['strangest_secret', 'no_snooze'],   does: 'Hands make 15% more Focus.' },
  { id: 'psycho_cybernetic', col: 'pma', row: 4, name: 'Psycho-Cybernetic',  cost: 1, needs: ['deep_work'],                       does: PD_NO_EFFECT, ref: 'Psycho-Cybernetics, Maxwell Maltz (1960)' },
  { id: 'iron_will',         col: 'pma', row: 5, name: 'Iron Will',          cost: 1, needs: ['psycho_cybernetic', 'intermittent_fasting'], does: 'Focus Limit +6.' },
  { id: 'institute',         col: 'pma', row: 6, name: 'The Institute of Succeeding and Meditating', cost: 1, needs: ['iron_will'], does: PD_NO_EFFECT, ref: 'Success Motivation Institute, Paul J. Meyer (cassette courses)' },
  { id: 'habit_stack',       col: 'pma', row: 7, name: 'Habit Stack',        cost: 2, needs: ['institute', 'self_hypnosis'],      does: 'Every level starts with 10 Focus. Focus fades 25% slower.' },
  { id: 'think_and_grow_richard', col: 'pma', row: 8, name: 'Think and Grow Richard', cost: 1, needs: ['habit_stack'],            does: PD_NO_EFFECT, ref: 'Think and Grow Rich, Napoleon Hill (1937)' },
  { id: 'monk_mode',         col: 'pma', row: 9, name: 'Monk Mode',          cost: 3, needs: ['think_and_grow_richard', 'alpha_level'], does: 'Hands make 30% more Focus. Focus Limit +6.' },

  // ── shared: POSITIVE MENTAL ATTITUDE and VITALITY ──
  { id: 'no_snooze',            col: 'pv', row: 2, name: 'No Snooze',            cost: 1, needs: ['stick_to_it', 'get_up_early'],   does: 'Every level starts with 5 Focus.' },
  { id: 'intermittent_fasting', col: 'pv', row: 4, name: 'Intermittent Fasting', cost: 1, needs: ['deep_work', 'eat_breakfast'],    does: 'Hands make 10% more Focus.' },
  { id: 'self_hypnosis',        col: 'pv', row: 6, name: 'Self Hypnosis',        cost: 1, needs: ['iron_will', 'beat_the_alarm'],   does: PD_NO_EFFECT, ref: 'self-hypnosis records and tapes (quit smoking, lose weight)' },
  { id: 'sleeping_beauty_diet', col: 'pv', row: 7, name: 'Sleeping Beauty Diet', cost: 1, needs: ['self_hypnosis'],                 does: PD_NO_EFFECT, ref: 'the Sleeping Beauty Diet: sleep through the hunger' },
  { id: 'alpha_level',          col: 'pv', row: 8, name: 'Alpha Level',          cost: 1, needs: ['habit_stack', 'aydz'],           does: PD_NO_EFFECT, ref: 'the Silva Mind Control Method and alpha-wave biofeedback' },
  { id: 'polyphasic_sleep',     col: 'pv', row: 9, name: 'Polyphasic Sleep',     cost: 3, needs: ['alpha_level'],                   does: 'Morning Routine: 3 shown, pick 2.' },

  // ── VITALITY (the sheet's Wake Up and Diet nodes, plus the diets) ──
  { id: 'good_morning',       col: 'vitality', row: 0, name: 'Good Morning',       cost: 0, needs: [],                                    does: 'Before each run: 1 Morning Routine option, take it or not.' },
  { id: 'get_up_early',       col: 'vitality', row: 1, name: 'Get Up Early',       cost: 1, needs: ['good_morning'],                      does: 'Morning Routine: 2 shown, pick 1.' },
  { id: 'three_square_meals', col: 'vitality', row: 2, name: 'Three Square Meals', cost: 1, needs: ['get_up_early', 'good_grooming'],     does: 'Trick Limit +1.' },
  { id: 'eat_breakfast',      col: 'vitality', row: 3, name: 'Eat Breakfast',      cost: 1, needs: ['three_square_meals', 'no_snooze'],   does: 'Breakfast opens before each run: 2 shown, pick 1.' },
  { id: 'cider_vinegar',      col: 'vitality', row: 4, name: 'Cider Vinegar',      cost: 1, needs: ['eat_breakfast', 'drinking_mans_diet'], does: PD_NO_EFFECT, ref: 'the kelp, lecithin, B6 and cider vinegar diet (1970s)' },
  { id: 'beat_the_alarm',     col: 'vitality', row: 5, name: 'Beat the Alarm',     cost: 1, needs: ['cider_vinegar', 'intermittent_fasting'], does: 'Morning Routine: 3 shown, pick 1.' },
  { id: 'meal_prep',          col: 'vitality', row: 6, name: 'Meal Prep',          cost: 1, needs: ['beat_the_alarm', 'bigger_plates'],   does: 'Lunch opens at the start of the third quarter: 2 shown, pick 1.' },
  { id: 'aydz',               col: 'vitality', row: 7, name: 'Aydz',               cost: 1, needs: ['meal_prep', 'self_hypnosis'],        does: PD_NO_EFFECT, ref: 'Ayds, the appetite-suppressant candy' },
  { id: 'balanced_diet',      col: 'vitality', row: 8, name: 'Balanced Diet',      cost: 1, needs: ['aydz', 'seconds'],                   does: 'Lunch: 3 shown, pick 1.' },
  { id: 'last_chance_diet',   col: 'vitality', row: 9, name: 'Last Chance Diet',   cost: 1, needs: ['balanced_diet', 'alpha_level'],      does: PD_NO_EFFECT, ref: 'The Last Chance Diet, Robert Linn (1976): liquid protein' },

  // ── shared: VITALITY and HUMAN RELATIONS ──
  { id: 'good_grooming',      col: 'vh', row: 1, name: 'Good Grooming',       cost: 1, needs: ['good_morning', 'networking'],          does: PD_NO_EFFECT, ref: 'Dress for Success, John T. Molloy (1975)' },
  { id: 'drinking_mans_diet', col: 'vh', row: 3, name: "Drinking Man's Diet", cost: 1, needs: ['three_square_meals', 'soft_skills'],   does: PD_NO_EFFECT, ref: "The Drinking Man's Diet (1964) and the three-martini lunch" },
  { id: 'bigger_plates',      col: 'vh', row: 5, name: 'Bigger Plates',       cost: 1, needs: ['cider_vinegar', 'poise'],              does: 'Breakfast: 3 shown, pick 1.' },
  { id: 'seconds',            col: 'vh', row: 7, name: 'Seconds',             cost: 3, needs: ['meal_prep', 'salesmanship'],           does: 'Breakfast: 3 shown, pick 2.' },
  { id: 'hearty_lunch',       col: 'vh', row: 9, name: 'Hearty Lunch',        cost: 3, needs: ['balanced_diet', 'see_you_at_the_top'], does: 'Lunch: 3 shown, pick 2.' },

  // ── HUMAN RELATIONS (all new: the sheet had nothing for it) ──
  { id: 'networking',         col: 'relations', row: 0, name: 'Networking',           cost: 1, needs: [],                                    does: PD_NO_EFFECT, ref: 'the Rolodex, the country club' },
  { id: 'soft_skills',        col: 'relations', row: 2, name: 'Soft Skills',          cost: 1, needs: ['networking', 'good_grooming'],       does: PD_NO_EFFECT, ref: 'the Dale Carnegie Course' },
  { id: 'poise',              col: 'relations', row: 4, name: 'Poise',                cost: 1, needs: ['soft_skills', 'drinking_mans_diet'], does: PD_NO_EFFECT, ref: 'charm school and assertiveness training' },
  { id: 'salesmanship',       col: 'relations', row: 6, name: 'Salesmanship',         cost: 1, needs: ['poise', 'bigger_plates'],            does: PD_NO_EFFECT, ref: 'The Greatest Salesman in the World, Og Mandino (1968)' },
  { id: 'see_you_at_the_top', col: 'relations', row: 8, name: 'See You, at the Top',  cost: 1, needs: ['salesmanship', 'seconds'],           does: PD_NO_EFFECT, ref: 'See You at the Top, Zig Ziglar (1975)' },
];
