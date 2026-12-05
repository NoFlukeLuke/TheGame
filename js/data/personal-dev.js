// ══════════════════════════════════════════════════════════════════════════
// PERSONAL DEVELOPMENT (r876; trees and nodes r881, owner) - content, no logic.
// js/personal-dev.js reads it. A DRAFT for the owner to cut and add to: nothing
// here changes a run yet.
//
// EDITED IN personal-dev-editor.html (r882): from the PD_TREES line down, this file is
// written by that page's COPY (tools/pd-export.js puts a copied block in). Hand edits
// are fine; run `node tools/pd-export.js` after one so the two stay byte-identical.
// PD_PARKED is the tray of unplaced nodes: the game never reads it.
//
// Three trees, drawn as columns with a shared column between each pair. The
// headers are 1970s personal priorities (owner, r881):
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
//   color  optional: gold | cream | coral | rose (amber when left out). The five
//          warm screen colours; PD_EDIT_COLORS in js/pd-editor.js has the inks.
//   ref    what the name comes from, for the owner (shown on the info line).
//          Written from memory: check a title or year before it ships.
//   msg    the message typed the first time the node is confirmed, and read
//          again from its book. The owner writes these (the story notes in
//          UNLOCKS.md say how they fit). Without one, PD_MSG_DEFAULT is typed.
// ══════════════════════════════════════════════════════════════════════════

const PD_TREES = [
  { id: 'pma', name: 'POSITIVE MENTAL ATTITUDE', col: 1 },
  { id: 'pv', name: '', col: 2, shared: ['pma', 'vitality'] },
  { id: 'vitality', name: 'VITALITY', col: 3 },
  { id: 'vh', name: '', col: 4, shared: ['vitality', 'relations'] },
  { id: 'relations', name: 'HUMAN RELATIONS', col: 5 },
];

const PD_MSG_DEFAULT = name => `Noted on your file: ${name}. Lethe Corp thanks you for your continued development.`;
const PD_NO_EFFECT = 'No effect decided yet.';

const PD_NODES = [
  // ── POSITIVE MENTAL ATTITUDE ──
  { id: 'deep_work', col: 'pma', row: 0, name: 'Deep Work', cost: 2, needs: [], does: 'Hands make more Focus.', msg: '"When employees commit their entire being to their work, their output and their life satisfaction increases by a staggering amount."' },
  { id: 'think_and_grow_richard', col: 'pma', row: 1, name: 'Think and Grow Richard', cost: 2, needs: ['deep_work', 'no_snooze'], does: 'Earn 5% Interest at the end of Each Level.', ref: 'Think and Grow Rich, Napoleon Hill (1937)' },
  { id: 'strangest_secret', col: 'pma', row: 2, name: 'A Strangest Secret', cost: 3, needs: ['think_and_grow_richard', 'intermittent_fasting'], does: '+5 Starting Luck', ref: 'The Strangest Secret, Earl Nightingale (record, 1956; on cassette through the 70s)', msg: 'Think it and it will be.' },
  { id: 'psycho_cybernetic', col: 'pma', row: 3, name: 'Psycho-Cybernetic', cost: 3, needs: ['strangest_secret', 'intermittent_fasting'], does: '+5 Starting Luck', ref: 'Psycho-Cybernetics, Maxwell Maltz (1960)' },
  { id: 'monk_mode', col: 'pma', row: 4, name: 'Monk Mode', cost: 4, needs: ['psycho_cybernetic', 'polyphasic_sleep'], does: 'Focus fades 25% slower.', msg: "We encourage our employees to be like monks, completely devoted with singleness of mind to get the work done. This may cause slight time dilation, but Lethe Employees don't mind, they embrace it." },
  { id: 'institute', col: 'pma', row: 5, name: 'The Institute of Succeeding and Motivation', cost: 4, needs: ['monk_mode', 'polyphasic_sleep'], does: '+5% Interest Earned. Interest is now earned after events and/or any node in Schedule.', ref: 'Success Motivation Institute, Paul J. Meyer (cassette courses)', msg: '"Whatever you vividly imagine, ardently desire, sincerely believe, and enthusiastically act upon... must inevitably come to pass!"\n\n— Pal J. Mayer' },
  { id: 'habit_stack', col: 'pma', row: 6, name: 'Habit Stack', cost: 5, needs: ['institute', 'alpha_level', 'good_morning'], does: 'Start Each Level with 5 Focus.' },
  { id: 'iron_will', col: 'pma', row: 7, name: 'Iron Will', cost: 8, needs: ['habit_stack', 'alpha_level'], does: 'When Focus is at Maximum, Time moves at half the rate it normally would (time dilation).' },

  // ── shared: POSITIVE MENTAL ATTITUDE and VITALITY ──
  { id: 'no_snooze', col: 'pv', row: 0, name: 'No Snooze', cost: 2, needs: ['deep_work', 'good_morning'], does: '+5 Focus Limit' },
  { id: 'intermittent_fasting', col: 'pv', row: 2, name: 'Intermittent Fasting', cost: 4, needs: ['think_and_grow_richard', 'three_square_meals'], does: 'Focus decay pauses on each whole number for 5 seconds. This also delays the speed bonus timer.' },
  { id: 'polyphasic_sleep', col: 'pv', row: 4, name: 'Polyphasic Sleep', cost: 3, needs: ['psycho_cybernetic', 'cider_vinegar'], does: "Unlocks 5 Entities(we'll decide which ones later)" },
  { id: 'alpha_level', col: 'pv', row: 6, name: 'Alpha Level', cost: 4, needs: ['institute', 'last_chance_diet'], does: 'Hands require 1 less play to move up the mult ladder.', ref: 'the Silva Mind Control Method and alpha-wave biofeedback', msg: "Alpha: a measure of internal consistency reliability.\n\n-Cronbach\n\nLethe Corp. expects a minimum A-value of .713 from each of its employees. Ask your supervisor for your current ranking before it's too late." },
  { id: 'self_hypnosis', col: 'pv', row: 8, name: 'Self Hypnosis', cost: 10, needs: ['iron_will', 'aydz'], does: 'During the first reward of each quarter, take up to two options.', ref: 'self-hypnosis records and tapes (quit smoking, lose weight)' },

  // ── VITALITY ──
  { id: 'good_morning', col: 'vitality', row: 0, name: 'Morning Routine', cost: 2, needs: [], does: 'At the start of each run, receive a knack reward.' },
  { id: 'three_square_meals', col: 'vitality', row: 1, name: 'Three Square Meals', cost: 2, needs: ['good_morning', 'no_snooze', 'drinking_mans_diet'], does: '+1 to Starting Discard Limit' },
  { id: 'get_up_early', col: 'vitality', row: 2, name: 'Get Up Early', cost: 3, needs: ['three_square_meals', 'intermittent_fasting', 'win_friends'], does: 'Starting Trick Limit +1' },
  { id: 'cider_vinegar', col: 'vitality', row: 3, name: 'Cider Vinegar', cost: 2, needs: ['get_up_early', 'intermittent_fasting', 'win_friends'], does: 'Entities sell for 3/4 their shop value.', ref: 'the kelp, lecithin, B6 and cider vinegar diet (1970s)', msg: 'Things which taste disgusting are almost always the healthiest.\n\n-Arnold S.' },
  { id: 'beat_the_alarm', col: 'vitality', row: 4, name: 'Beat the Alarm', cost: 2, needs: ['cider_vinegar', 'polyphasic_sleep', 'bigger_plates'], does: '+3 Trick Limit Maximum ', msg: 'Lethe Corp. does not have medical authority to claim which meal is the most important. But our employees have shown increases in productivity when breakfast is consistently consumed. Hence why it is obligatory.' },
  { id: 'last_chance_diet', col: 'vitality', row: 5, name: 'Last Chance Diet', cost: 3, needs: ['beat_the_alarm', 'polyphasic_sleep', 'bigger_plates'], does: 'Rerolls increase in cost by 2c less. (e.g. 3, 6, 9, etc.)', ref: 'The Last Chance Diet, Robert Linn (1976): liquid protein' },
  { id: 'meal_prep', col: 'vitality', row: 6, name: 'Meal Prep', cost: 3, needs: ['last_chance_diet', 'alpha_level', 'power_lunch'], does: "Flow: Quarters are now 9 minutes long\nSchedule: +10% to each level's time limit " },
  { id: 'aydz', col: 'vitality', row: 7, name: 'Aydz', cost: 5, needs: ['meal_prep', 'alpha_level', 'power_lunch'], does: 'Start with a Hand limit of 4', ref: 'Ayds, the appetite-suppressant candy' },

  // ── shared: VITALITY and HUMAN RELATIONS ──
  { id: 'drinking_mans_diet', col: 'vh', row: 0, name: "Drinking Man's Diet", cost: 2, needs: ['good_morning', 'networking'], does: 'Start each game with 3 free rerolls. (Before swap/discard stock is consumed)', ref: "The Drinking Man's Diet (1964) and the three-martini lunch" },
  { id: 'win_friends', col: 'vh', row: 2, name: 'How to Win Friends and Influence Persons', cost: 3, needs: ['three_square_meals', 'soft_skills'], does: 'Tricks can be upgraded up to 5 times.', ref: 'How to Win Friends and Influence People, Dale Carnegie (1936)' },
  { id: 'bigger_plates', col: 'vh', row: 4, name: 'Bigger Plates', cost: 4, needs: ['cider_vinegar', 'rolodecks'], does: '\nHands start on the 3rd rung of the mult ladder (i.e. +3,+4,+5)', msg: 'The American Dinner plate has increased in size by roughly 1in per decade this century. This metric tracks closely with obesity rates. \n\nLethe Corp. lunchroom plate sizes track the American average to show solidarity with the American home-owner. \n\nLethe Corp. does not support obesity. ' },
  { id: 'power_lunch', col: 'vh', row: 6, name: 'Power Lunch', cost: 6, needs: ['last_chance_diet', 'salesmanship', 'three_square_meals'], does: 'Games start with an additional row OR column.', ref: 'the power lunch (the phrase is from 1979)', msg: "\"She wore a suit, spoke in short sentences, and rarely looked at the menu. It wasn't about the food—it was about being seen.”\n\n-Lonnie Bangdijk\n\nLethe Corp. strongly encourages efficient lunching. Close the deal before you open your mouth. " },
  { id: 'company_bowling_league', col: 'vh', row: 8, name: 'Company Bowling League', cost: 10, needs: ['aydz', 'see_you_at_the_top'], does: 'Increase the chance a Legendary appears by 50% ' },

  // ── HUMAN RELATIONS ──
  { id: 'networking', col: 'relations', row: 0, name: 'Networking', cost: 2, needs: [], does: 'Unlocks 5 rare entitites', ref: 'the Rolodex, the country club' },
  { id: 'soft_skills', col: 'relations', row: 1, name: 'Soft Skills', cost: 2, needs: ['networking', 'drinking_mans_diet'], does: '+1 to Starting Swap Limit', ref: 'the Dale Carnegie Course' },
  { id: 'good_grooming', col: 'relations', row: 2, name: 'Body Language', cost: 2, needs: ['soft_skills', 'win_friends'], does: 'Layering 2 hand types causes each card in a valid hand to replay (i.e. playing 2,3,4 in Diamonds) Replays each card twice.\n\n*Any hand type that is also a flush (even if flush 3 and 4 are not valid hands in the run) triggers this development.', ref: 'Dress for Success, John T. Molloy (1975)' },
  { id: 'rolodecks', col: 'relations', row: 3, name: 'Rolodecks', cost: 4, needs: ['good_grooming', 'win_friends'], does: 'Inseparable Pairs can now unite.', ref: 'the Rolodex rotary card file', msg: "Forget loyalty. Or at least loyalty to one's corpo-{{{'';;;-CORRUPTion. --- rewriting)=[apprvd/trm]. \nForget loyalty. Or at least loyalty to one's /network/. Try loyalty to your /CORPORATEAPPROVED/ Rolodecks contacts-instead." },
  { id: 'executive_washroom_key', col: 'relations', row: 4, name: 'Executive Washroom Key', cost: 4, needs: ['rolodecks', 'bigger_plates'], does: 'Knacks can be upgraded up to 3 times.', ref: 'the key to the executive washroom' },
  { id: 'salesmanship', col: 'relations', row: 5, name: 'Salesmanship', cost: 3, needs: ['executive_washroom_key', 'bigger_plates', 'think_and_grow_richard'], does: 'Vendors can be upgrades up to 5 times.', ref: 'The Greatest Salesman in the World, Og Mandino (1968)' },
  { id: 'firm_handshake', col: 'relations', row: 6, name: 'Firm Handshake', cost: 3, needs: ['salesmanship', 'power_lunch'], does: '+3 Hand Limit Maximum', ref: 'every sales manual of the decade' },
  { id: 'see_you_at_the_top', col: 'relations', row: 7, name: 'See You, at the Top', cost: 7, needs: ['firm_handshake', 'power_lunch', 'institute'], does: 'Legendary Tricks can now appear in normal rewards. ', ref: 'See You at the Top, Zig Ziglar (1975)' },
];

// Parked: written for the owner to place (personal-dev-editor.html). The game never reads it.
const PD_PARKED = [
  { id: 'dress_for_succeeding', tree: 'relations', name: 'Dress for Succeeding', cost: 1, needs: [], does: PD_NO_EFFECT, ref: 'Dress for Success, John T. Molloy (1975); Good Grooming already points at it' },
  { id: 'im_ok', tree: 'relations', name: "I'm OK, You're So-So", cost: 1, needs: [], does: PD_NO_EFFECT, ref: "I'm OK, You're OK, Thomas A. Harris (1967; a bestseller in 1972)" },
  { id: 'games_persons_play', tree: 'relations', name: 'Games Persons Play', cost: 1, needs: [], does: PD_NO_EFFECT, ref: 'Games People Play, Eric Berne (1964)' },
  { id: 'winning_through_intimidating', tree: 'relations', name: 'Winning Through Intimidating', cost: 1, needs: [], does: PD_NO_EFFECT, ref: 'Winning Through Intimidation, Robert J. Ringer (1973)' },
  { id: 'body_languages', tree: 'relations', name: 'Body Languages', cost: 1, needs: [], does: PD_NO_EFFECT, ref: 'Body Language, Julius Fast (1970)' },
  { id: 'eest_weekend', tree: 'relations', name: 'Eest Weekend', cost: 1, needs: [], does: PD_NO_EFFECT, ref: 'est, Erhard Seminars Training (1971): two weekends in a hotel ballroom' },
  { id: 'cb_handle', tree: 'relations', name: 'CB Handle', cost: 1, needs: [], does: PD_NO_EFFECT, ref: 'the CB radio craze (1975 to 1977)' },
  { id: 'peter_principal', tree: 'relations', name: 'The Peter Principal', cost: 1, needs: [], does: PD_NO_EFFECT, ref: 'The Peter Principle, Laurence J. Peter (1969)' },
];
