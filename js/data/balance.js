const BAL = {
  rich_soil: { mult: 12 },   // r810 (owner): the common mult-per-card average; r767 6, was 3
  court_of_leaves: { pips: 3 },
  low_tide: { pips: 6 },
  first_light: { worth: 31 },   // r817 (owner, the averages pass): was 42 (an Ace +20 over its 11)
  power_two: { pips: 4 },
  ten_strong: { pips: 7 },
  king_guard: { pips: 8, mult: 8 },
  dark_matter: { pips: 5 },
  face_value: { face_pips: 15 },   // r817 (owner, the averages pass): was 20
  humble_roots: { pip_mult: 3 },
  summit: { pips_per_level: 2 },
  before_the_tide: { max_rank: 5 },   // r625: ranks at or under this pay their rank in Focus (improvements raise it)
  knave_power: { per_jack: 1.5 },   // r539 owner: x2 per Jack was x16 with four
  rowcol_triple_pips: { flat_pips: 20 },   // r817 (owner, the averages pass): was 25
  rowcol_mult: { mult: 15 },              // r623: was 5, typed in scoring.js
  // r646 line Tricks (owner). The 5th improvement marks a SECOND line at the base value: line2 / chance2 hold it (0 = none yet).
  line_xpips:  { pip_mult: 1.25, line2: 0 },   // r923 (owner): x1.25, top x2.5 (r817 had x1.5)
  line_xmult:  { mult_mult: 1.5, line2: 0 },   // r817 (owner, the averages pass): was x1.2
  obligatory:  { chance: 0.25, chance2: 0 },
  suggestive:  { chance: 0.35, chance2: 0 },
  coin_sword:  { credit_chance: 0.1, mult_chance: 0.2, credit_pct: 0.25, line2: 0 },
  // r646 INSEPARABLE: Lie Down + Stand-Up. r828: per card, when the hand's shape bends no more than `bends` times (the 5th improvement: 3).
  lie_up:      { pips_per_card: 15, mult_per_card: 15, bends: 1 },   // r901 (owner): 15 / 15 and one bend (was 25 / 25, two bends);   // r828 (owner): was +24 mult a hand on one row or column
  // r651 (owner): the 21 fused Tricks. An `acts` row holds BOTH parts' keys (their code reads it through TB()).
  well_adjusted: { pips: 20, mult: 20 },
  right_place_time: { flat_pips: 20, pause_seconds: 2, flat_pips2: 0, pause2: 0 },   // r922 (owner): 20 like Right Place (r817 cut it, the fused row was left at 25)
  short_circuit: { mult: 15, pip_mult: 1.25, line2: 0, mult2: 0 },   // r923 (owner): x1.25 like Live Wire, top x2.5; r922 its parts' ladders
  advanced_interrogation: { mult_mult: 1.5, line2: 0, chance: 0.25, chance2: 0 },   // r901 (owner): x1.5 like High Voltage; r922 its parts' ladders
  love_of_money: { per_credits: 100, pip_mult_per_10_credits: 0.1, max_pip_mult: 3 },
  penny_perfect: { every: 9, pips: 5, mult: 3 },   // retired r708, kept for saved runs
  to_the_clouds: { mult_per_nine: 9, mult_per_3: 0, mult_per_6: 0, added: 9, add3: 0, add6: 0, add9: 0, s1: 1, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, double: 0, mult_per_milestone: 3 },   // r708: Cloud Nine + To The Nines
  cornery: { mult_mult: 2 },                                                       // r708: Ornery + Cornered
  hurricane: { pips_per_card: 20, mult_per_card: 10 },
  riptide: { mult_base: 1.25, mult_step: 0.5, pip_mult_base: 2, pip_mult_step: 0.5 },
  encore_bang: { pip_mult: 1.25, mult_mult: 1.5 },
  lidar: { chance: 2/3, chance2: 0, extra_line: 0 },
  erosion: { interval_seconds: 10, mult_per_interval: 6, pips_per_interval: 10 },
  seabird: { pips_per_second: 10, interval_seconds: 2, mult_per_interval: 8 },
  flood: { pause: 3, pause_per_set: 1 },
  relativity: { divisor: 2, chance: 0.5, interval_seconds: 60 },
  men_of_means: { pips: 30, mult: 20 },
  omega_prime: { pips_per_card: 29 },
  stranger_still: { mult_per_card: 7, mult_mult: 1.7, replay: 0 },
  can_even: { pips_per_card: 16, chance: 0.66, pip_mult: 2.25, replay: 0 },
  natural_20: { lo: 1, hi: 20, d6: 6, roll_min: 6, roll_max: 18, interval: 6, interval2: 20, roll2_min: 1, roll2_max: 20 },   // r880: D6 + 2d20; d6 = the extra die on each 2d20 roll, interval2 = the every-20th card
  inferno: { mult_per_streak: 8, focus: 5 },
  serenity: { mult: 50, focus: 25 },
  working_class: { base: 1, mult_per: 4 },
  separation_anxiety: { chance: 0.1 },
  tunnel_vision: { focus: 10 },           // r623: was 5, typed in level-up.js
  rhythm: { focus: 2 },                   // r623: was 1, typed in play-hand.js
  right_time:     { pause_seconds: 2 },
  study_hall:     { focus: 2, every: 2 },
  high_water:     { pause_per_set: 1 },
  rowcol_perm_double: { perm_mult: 6 },   // r817 (owner, the averages pass): was 2
  wide_span_mult: { mult: 50 },
  hidden_pair: { pips: 12 },
  twin_sprouts: { pips: 15 },
  enriched: { pips: 100 },   // r831 (owner): stays 100 (r817 had 60)
  overgrowth: { pips_per_card: 15 },   // r817 (owner, the averages pass): was 20
  triple_threat: { pips: 20 },
  early_bird: { pips_per_card: 15 },   // r817 (owner, the averages pass): was 20
  kindling: { mult_per_streak: 8 },
  spade_flood: { time_div: 1, time_mult: 1, suits: 0 },   // r625: suits 0 all spades / 1 all clubs or spades / 2 any club or spade; time_mult by IMPROVE_PLAN
  sands_of_time: { divisor: 2, flow_divisor: 3 },   // r831 (owner): in Flow the clock left is divided by 3
  discard_pips: { mult_per: 4 },   // r860 (owner): one rate; the count is the level's in Flow too
  landfill: { mult_per: 1 },   // r651 (owner): per swapped or discarded card THIS GAME (landfillCount)
  magician: { mult_per_sleight: 6, solo_pips: 50 },   // r635: solo_pips while you own no Sleight
  stand_up: { mult_per_card: 20 },   // r827 (owner): matches Lie Down; was 16 (r817), 12 before
  scalper: { mult_mult_per_missing: 0.25 },
  down_and_back_in: { coins: 5, grant: 2 },   // r635: grant swaps or discards, alternating
  short_change: { coins: 1 },
  scavenger: { coins: 10 },
  edge_pips: { pips_per_card: 15 },
  high_pair: { focus_per_card: 1 },   // r810 (owner): was 4, the rare per-card Focus rate is 1   // r624: any hand with a pair in it and a 2 or 4
  pair_pips: { pip_mult: 2 },
  heavy_hand: { pips_per_card: 20 },
  quick_draw: { window_ms: 3000, cap_gain: 1, cap: 10, focus_cut: 0.25, sell_bonus: 6 },   // r708 owner: costs 25% of your Focus; sells for more at max
  expanse: { cap_gain: 1, cap: 10, keep_fraction: 0.5, sell_bonus: 6 },
  flow_state: { pips_per_card: 20 },   // r814 (owner): was 15
  hyper_focus: { share: 0.5, extra: 1 },     // r817 (owner, the averages pass): reworked: Focus applies again while over half its limit
  club_double: { base: 1 },
  night_owl: { mult_per_card: 16 },   // r767 (owner): was 10
  wildfire: { focus: 5 },
  frozen_moment: { focus: 10 },
  swift: { mult_per_interval: 8, interval_seconds: 10 },   // r814 (owner): was 6   // r624: improvements alternate +2 mult / -2s (IMPROVE_PLAN)
  cuckoo: { hands_between: 2, per_replays: 5 },
  clean_sweep: { focus: 8, credits: 4 },
  obsessed:        { per_credits: 100 },
  relentless:      { mult_per_spade: 0.1, step: 0.01, floor: 0.01 },  // r844 (owner): a level's first spade adds 0.1, each after it 0.01 less, never under 0.01
  buried_treasure: { luck_share: 0.5, credit_mult: 1.25 },   // r817 (owner, the averages pass): was x1.1
  patient_rulers:  { mult_mult: 1.5, extra_ranks: 0 },           // r625: the 5th improvement adds 3 random ranks (rolled on the Trick)
  even_better:     { chance: 0.66, pip_mult: 2.25, replay: 0 },   // r625: replay 1 = even cards replay (5th improvement)
  what_odds:       { mult_mult: 1.7, replay: 0 },
  critical:        { mult_mult: 3.5, extra_family: 0 },   // r817 (owner, the averages pass): was x5
  twinners:        { pip_mult: 2, replay: 0 },   // r817 (owner, the averages pass): was x3
  feelin_lucky:    { mult_mult: 1.5, ranks: 5, sell_cost_share: 0.3, rerolls: 3 },   // r817 (owner, the averages pass): was x1.25
  double_jeopardy: { pause_seconds: 15, cells: 2, prime_random: 0 },   // r625: prime_random from the 3rd improvement (IMPROVE_PLAN)
  aces_absorb: { chance: 0.5 },
  queens_upgrade: { queen_seconds: 30 },
  woodpecker: { interval_seconds: 30, retrigger_count: 2, chance_extra: 0 },   // r624: the mark is never spent; r646 (owner): 2 replays (3 plays), improvements add replays and a Luck-free chance of one more
  hummingbird: { mult_per_pause: 3 },
  albatross: { pips_per_second: 10 },
  vulture: { pause_seconds: 3 },
  phoenix: {},
  metronome: { seconds: 5 },
  sundial: { seconds: 8 },
  long_pause: { multiplier: 1.5 },
  snooze: { seconds: 10 },
  kindred: { mult_per_card: 20 },   // r817 (owner, the averages pass): was 15
  tidal_force: { mult_per_card: 15 },
  rare_bloom: { perm_pips: 20 },   // r817 (owner, the averages pass): was 8
  two_pair_mult: { focus: 14, window_ms: 30000, need_count: 3 },   // r817 (owner, the averages pass): was 20
  threes_run: { mult: 9 },
  lucky_three: { mult: 2 },
  light_touch: { mult: 30 },
  patience_reward: { mult_per_second: 3 },   // r624: mult = this x the seconds since the last hand; r812 (owner): 3 (was 2)
  echo_hand: { streak: 3 },   // r812 (owner): the streak length (this hand included) that replays every card; was 2
  first_play: { focus: 5 },
  monochrome: { coins: 5, seconds: 10, mult: 40 },   // r817 (owner, the averages pass): mult was 25
  full_color: { mult_mult: 1.25 },   // r539 owner: x mult per card (was +16 pips +16 mult per card)
  balanced_diet: { mult_per_card: 15 },   // r817 (owner, the averages pass): was 10
  number_crunch: { mult_per_card: 18 },   // r817 (owner, the averages pass): was 14
  cull: { focus_per_stock: 2, per: 2 },
  even_score: { pips_per_card: 15 },   // r817 (owner, the averages pass): was 16
  odd_squad: { mult_per_card: 19 },   // r831 (owner): an odd number (r817 had 18)
  long_road: { mult_per_card: 10 },
  still_water: { mult_per_interval: 10, interval_seconds: 5 },   // r767 (owner): was 10; r814 (owner): back to 10 (15 was 3 a second)
  wild_heart: { primes: 1, extra_ranks: 0 },   // r625: primes per Ace; extra ranks are rolled on the Trick when improved
  same_kind: { mult_per_match: 2 },
  column_rush: { mult_per_card: 5 },
  row_power: { mult_per_card: 20 },   // r827 (owner): was 16 (r817), 12 before
  groove:        { focus_per_2: 1 },
  assembly_line: { mult_per_prior: 2, mult_per_flow: 1, lines: 1 },   // r646 (owner): per card played from the line LAST round (last quarter in Flow); lines 2 = the 5th improvement's second line
  overtime:      { seconds_per_5: 1 },   // r859 (owner): 1s per 5 cards (was per 3)
  shift_change:  { consolation_credits: 15 },   // Shift Change event, when you hold under 2 Tricks
  feng_shui:     { pips_per_hand: 3 },
  five_stack:    { pips: 25, mult: 20, focus_per_card: 1 },   // r817 (owner, the averages pass): pips were 15
  little_guys:   { cap_gain: 1, cap: 15 },
  five_fodder:   { credits_per_card: 1 },   // r623: any valid hand discarded pays its size in credits
  five_second:   { pause_seconds: 5 },
  life_lessons:  { cap_gain: 1 },
  wellspring:    { per_focus: 10, mult_per: 1 },   // r817 (owner, the averages pass): per 10 Focus (was 30); common
  third_down:    { focus: 5 },   // r814 (owner): was 3
  ready_set_go:  { mult: 18 },
  third_charm:   { extra_replays: 2 },
  four_eyes:     { mult: 24 },
  four_by_four:  { pips: 24, chance: 0.44, queens: 0 },   // r635: a Knack; pips is the retired Trick's (saved runs only)
  four_horseman: { pips: 40, mult: 40, focus: 13, pause: 8, picks: 1 },   // r817 (owner, the averages pass): pips and mult were 24, Focus 8
  wait_four_it:  { pause: 2 },
  shaky_foundation: { mult: 18 },
  wave_amp:      { pips_per_streak: 15 },
  dam_holding:   { pause: 3 },
  acorns:        { focus_per_card: 0.025 },
  plan_ahead:    { every: 3, times: 2 },   // r624: Focus = times x the average hands per round
  more_better:   { mult: 12, min_tiles: 3 },
  rain_check:    { seconds: 30 },
  temporal_rift: { chance_extra: 0 },   // r625: force-triggers the 3rd Trick per intersecting card; chance_extra = one more per tier

  // Shop multi-buy discount (js/shop-grid-preview.js): % off per ADDITIONAL item
  // in the connected group. Bulk Buyer raises the rate to bulk_per_item. No cap of
  // its own - Selection Size already caps the group.
  shop_discount: { per_item: 3, bulk_per_item: 5 },
  reward_skip:   { gold: 20 },   // gold paid for skipping the whole reward grid (shown on the SKIP button)
  wild_side:     { mult_per: 6 },       // +mult per negative reward tile taken this run
  rising_tide:   { mult: 5, xpips: 0 }, // r850: each level passed adds mult x the quarter; r851: v6 x pips = the quarter
  middle_man:    { mult_per: 3, anywhere: 0 },  // r649: mult per credit change in a round; anywhere = between rounds too (the 5th improvement)
  wait_for_it:   { chance_per: 0.03, flow_per: 0.05 },  // +replay chance per negative reward tile taken; in Flow per single-reward level-up, luck-free (r625, a knack)
  greedy_boi:    { selection: 2 },      // +reward-grid selection size (knack)
  combo_score: { mult_per_type: 8 },
  full_house_streak: { focus: 15 },
  blackjack_bonus: { pip_mult: 5 },   // r817 (owner, the averages pass): was x3
  double_bloom: { mult_mult: 2 },   // r817 (owner, the averages pass): was x1.5
  richter: { mult_mult: 3, focus: 10 },
  ripple: { chance: 0.66, chance2: 0 },   // r624: chance2 is a second replay rolled after a first success (improvements, IMPROVE_PLAN)
  river_run: { focus_per_card: 1 },
  deluge: { seconds: 5, any_size: 0 },   // r859 (owner): 5s, +2s an upgrade, v6 any flush (was 8)   // r817 (owner, the averages pass): was 15; still a 5-card Flush only
  perfect_storm: { pip_mult: 5 },
  extinction: { mult_mult: 2 },
  lucky_sevens: { focus: 5 },
  ninesong: { seconds: 9, mult: 40, focus: 13, all_chance: 0.2 },   // r817 (owner, the averages pass): mult was 27, Focus 9
  royal_trio: { mult_mult: 2 },
  prime_time: { pips_per_card: 29 },
  shape_square: { focus: 16, mult: 24 },
  shape_line: { buffs: 1, span6: 0 },   // r767 (owner): buffed pips count from v1         // r625: buffs = count buffed pips; span6 = 6 rows + columns in all count as a line
  perfect_timing: { chance2: 0, extra_line: 0 },   // r625: a second replay chance; a second marked line at the 5th
  kaleidoscope: { extra: 0 },                 // r625: applications past the suit count
  marathon: { extra: 1, flush: 0, sets: 0 },  // r625: extra applications on runs; flush / sets extend them
  employee_month: { discards: 0, swaps: 0, keep: 0, prime_chance: 0, every: 0 },   // r802: all five are switched on by its ladder (IMPROVE_PLAN)
  undue_influence: { faces: 0 },              // r625: 1 = also pays the face cards in the hand
  shape_cross: { focus: 25, mult: 25 },   // r831 (owner): Focus stays 25, the shape is hard to make
  two_corners: { mult_mult: 1.75 },   // r817 (owner, the averages pass): was x2
  correct_run: { pips: 80, mult: 20, focus: 10 },
  tide_table: { mult_base: 1.5, mult_step: 0.5 },   // r817 (owner, the averages pass): starts at x1.5 (was x1.25)
  undertow: { pip_mult_base: 2, pip_mult_step: 0.5 },
  // ── r179 multiplier batch: ×pips / ×mult on triggers the pools had never used ──
  // (replays, a paused clock, credits held, buffed cards on the grid, Focus level)
  rerun:       { pip_mult: 1.4 },   // r817 (owner, the averages pass): was x1.25
  deep_breath: { pip_mult: 2 },
  interest:    { pip_mult_per_10_credits: 0.1, max_pip_mult: 3 },
  chorus:      { mult_mult: 1.5 },   // r637: on each replay's beat
  portfolio:   { mult_mult_per_card: 0.25 },
  // Compound (legendary): every interval_seconds of round time the current round score
  // is banked; the next scored hand pays bank_fraction of it again. Repeats, so the
  // score compounds across a round rather than doubling once.
  // ── Upgrade events (r194) ──
  rehearsal: { consolation_credits: 12, encore_curses: 2, echo_curses: 4, chain_curses: 2, chain_cursed: 2 },   // r590: paid in curse cards
  forge: { pips: 8, mult: 5, both_price: 10, both_chance: 0.5 },   // r590 (owner): +8 pips / +5 mult a score
  reschedule: { price: 8, step: 1, rolls: 10, skip_pay: 10 },   // r590: 16, +2 a reroll, up to 10; skipping pays 20 (all through priceOf)
  luck_dice: { skip_cost: 10 },                                  // r590: skipping costs 20 through priceOf
  state_change: { common: 4, rare: 6, epic: 8, legendary: 12 },   // r580: by the state's tier, through priceOf
  licensing:    { common: 6, rare: 10, epic: 16, legendary: 24 },   // r706: a Trick license, by its tier, through priceOf (js/events-meta.js)
  editor: { price: 6 },                                            // r698: the Editor, through priceOf (12 on screen)
  rewire: { junk: 2 },                                             // r580: junk cards into the deck   // r579: through priceOf (16 on screen)
  flip_events: { reflip: 10, keep_cap: 15, ladder_focus: 5 },   // r578: reflip and keep_cap through priceOf (20 / 30 on screen)   // r576: scaling only; both_price runs through priceOf
  workshop:  { cap_bonus: 2, cap_pct: 0.2, consolation_credits: 12 },   // r576: +20% of the ceiling, never under cap_bonus
  // ── Card Market (r211) - buy cards INTO the deck, each carrying one effect ──
  // Three on offer, priced by how strong the effect is. The card itself is a copy
  // of one already in the deck, so the market can never hand out a rank or suit
  // the mode does not use (Spectrum has no courts, Six Suits has two extra suits).
  market: { card_price: 2.5, one_buff: 0.50, two_buffs: 0.05 },   // r576: shows as 5 at PRICE_MULT 2 (owner: "lets go with 5"); 45% plain
  // ── Deck Trim (r211) - the frequent-removal event ──
  // Three cuts of rising size and price. first_free makes the smallest cut cost
  // nothing, so the event always does something even at 0 credits.
  deck_trim: { step: 4, cap: 64, junk_each: 2,   // r590: card k costs 8k, capped at 128; junk 4 a card (all through priceOf)
               tiers: [ { cards: 1, price: 0 }, { cards: 2, price: 6 }, { cards: 4, price: 14 } ] },   // tiers: read only by the layouts lab's sample (js/event-grid-lab.js)
  // ── Guided (r219): what a slot costs to fill with something other than a round. ──
  guided: {
    price_shop: 12, price_reward: 10, price_event: 6,
  },
  clean_slate:  { consolation_credits: 14 },
  // ── r218 events ──
  gamble:       { price: 10 },   // r866 Stock Options: 20 credits through priceOf, or all you have (js/events-monte.js)
  reassignment: { consolation_credits: 12, price: 7.5 },   // r590: 15 credits through priceOf, or all you have
  the_draw:     { steps: 2, spin_ms: 3200, consolation_credits: 12 },
  // r775 (owner): both slot events. The first pull is free; a repull costs `first`, then
  // `step` more for the next `steps`, then `step2` more each (15 20 25 30 40 50...).
  // After `max_wins` winning pulls the machine takes no more.
  slot_pulls:   { first: 15, step: 5, steps: 3, step2: 10, max_wins: 4 },
  // ── Focus RATE batch (r180) - scale how fast Focus accrues, not the ceiling ──
  // complexity_mult scales HAND_FOCUS; speed_mult scales the speed bonus;
  // window_mult dilates the speed clock (2 = twice as long for the same bonus).
  overclock:      { speed_mult: 2 },
  long_fuse:      { window_mult: 2 },
  shorthand:      { complexity_mult: 1.5 },
  governor:       { window_mult: 1.5 },
  // ── play/round-side: accumulators & permanent gains ──
  first_fruits: { pips: 10, hands: 1 },   // r817 (owner, the averages pass): was 5
  heartwood: { pips: 10, mult: 10, cells: 1 },   // r817 (owner, the averages pass): was 5 / 5
  fours_perm: { pips: 16 },   // r817 (owner, the averages pass): was 8
  fives_discard: { pips_per_five: 5 },
  nines_mult: { mult_per_nine: 9, mult_per_3: 0, mult_per_6: 0, added: 9, add3: 0, add6: 0, add9: 0, s1: 1, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, double: 0 },   // r870: 3s and 6s scale too from v2 / v4 (s1..s6 pick the sentence, add3/6/9 are the cards that upgrade adds);   // r539 owner's rework: brings its own 9s; r625: no_delete at the 5th improvement
  tens_mult: { mult_per_milestone: 3 },   // r708 owner: To The Nines, +3 mult per 9 discarded or played
  two_d20: { lo: 1, hi: 20, d6: 0 },   // r880 (owner): each 4 6 8 10 scores a random lo-hi pips and lo-hi mult
  sixes_perm: { roll_min: 6, roll_max: 18, interval: 6, interval2: 0, roll2_min: 1, roll2_max: 20 },   // r831 (owner): 6-18 (was 1-6, r817 2-12)
  full_effort:   { mult_mult: 3, drop: 0.25, floor: 1 },   // r913 (owner): x3 mult, -x0.25 for good per hand under the Hand Limit
  compound_mult: { mult_per_hand: 0.4 },   // r919 (owner): common, 0.4 (r817: 0.3, before that 0.1)
  // ── clock-mark Tricks ──
  ticktock: { focus: 4 },
  quarter_chime: { pips: 60 },
  minute_hand: { mult_mult: 2, interval_seconds: 30 },
  understudy: { interval_seconds: 30 },
  hallmark:   { mult: 25, pips: 25, seconds: 3, force_scale: 1, force_cap_x: 8 },   // r817 (owner, the averages pass): the base buff (was 5 mult / 10 pips)
  turnover:   { idle_seconds: 45 },
  challenge_dial: { pct: 25 },   // r556: how far the dial turns the challenge chance, either way
  reserve: { open: 10, more: 5, cards: 3, buff_chance: 0.75 },   // r569: the Focus bar's double-tap (js/reserve.js)
  // r571: the Focus knacks (js/focus-knacks.js)
  free_hand:    { focus: 10, seconds: 20 },
  charged_card: { focus: 10 },
  shuffle_up:   { focus: 10 },
  double_down:  { focus: 10, hands: 3 },
  overdrive:    { focus_per_hand: 5, mult_step: 0.5, cooldown: 45 },
  // Card states (r278, js/card-states.js). Not an entity, so improve.js never
  // touches these - they are the states' own numbers, in one place.
  card_states: { review_up: 0.2, review_down: 0.5, roll_call_penalty: 15, fuse_seconds: 60 },
  payout_pick: { pips: 25 },
  second_hand: { pips: 30, mult: 20 },
  hourglass: { chance: 0.5, interval_seconds: 60 },
  sediment: { interval_seconds: 10, pips_per_interval: 10 },
  kingfisher: { interval_seconds: 2, mult_per_interval: 2 },
  magpie: { actions_per_second: 2 },
  // ── sleights ──
  idol: { interest_mult: 3 },
  lightning_rod: { pips: 10 },
  severance_package: { swaps: 1, discards: 1 },   // r723: what a double-tap on a curse card or stone costs
  bellhop: { swaps: 2, discards: 2 },   // r646 (owner): improvements alternate +2 swaps / +2 discards
  cash_out: { coins: 10 },
  // r675: the rule Sleights (js/rule-sleights.js)
  // r647 (owner): new Sleights. `charges` is the cap (sleightBaseCharges); `double_spend` the v6 chance a use spends 2.
  touch_up: { cards: 3, max: 0, kinds: 1 },   // r677 knack: cards buffed at a level clear; max = buffed cards allowed on the grid; kinds 1 / 2 / 3
  trophy_case: { epic: 0, legend: 0, starts: 1 },   // r685 knack: completed challenge cards become Sleights; starts = the version they arrive at
  stacked: { chance: 0.25, seconds: 30 },          // r685 knack: each Sleight on the grid may prime its column's Trick every N seconds
  // r722 (owner): money and selling (js/money.js, MONEY_AND_SELLING.md)
  small_change: { pay: 1, chance: 0, extra: 1, replays: 0, fours: 0, fives: 0 },   // 2s and 3s scored pay credits
  gold_standard: { pips: 1, per: 4 },          // a diamond scores +pips for every `per` credits held
  bonus_structure: { per10: 2, flat: 0 },      // a clear pays per10 for every 10% over the goal, plus flat
  expense_account: { mult_per: 1 },            // +mult per credit gained or spent this level and last
  insurance_policy: { per_credit: 3 },         // replay chance: 1% a credit of sell value + per_credit % a credit moved this level
  fire_sale: { mult_per: 0.25 },               // +mult per credit spent or lost, for the run
  trade_in: { cost: 10 },                      // the retired Trick (saved runs)
  trade_in_s: { charges: 5, per_landing: 2, sleights: 0, knacks: 0, up: 0, payoff: 0, luck: 10, payoff_n: 5 },   // r897 Sleight: trades per landing; upgrades open Sleights, Knacks, upgraded arrivals, the payoff                      // credits a trade costs
  four_oh_one: { step: 0.2, both: 0 },         // each sale: +x step mult or pips (both at v6)
  time_and_a_half: { window: 0.333, pay: 1, chance: 0, extra: 1, replays: 0 },   // knack (r722): late hands pay per card
  excursion_fund: { credits: 5 },              // knack: each event opened
  hedge_fund: { pct: 10 },                     // knack: a level cleared without a swap pays pct of credits held
  king_pawn: { pct: 100 },                     // knack: Tricks sell for pct of the shop price
  buyback: { pct: 100 },                       // knack: the sold Trick's buyback price, pct of what it sold for
  nest_egg: { gain: 5, bonus: 0.35, flat: 0 }, // Sleight: sell value + gain each landing; a mid-round sale pays bonus more
  loan_shark: { grant: 25, pips: 30, mult: 25, cost_add: 2 },   // Sleight: the loan; while on the grid; each landing takes levels held + cost_add
  bogo: { charges: 3, per_credits: 15, extra: 0 },               // Sleight: copies = max(credits / per_credits, credit gains this level) + extra
  very_rewarding: { times: 2, bonus: 0, hard: 0, stage: 0 },   // r685 knack: challenge rewards paid N times, then a bonus reward
  full_stack: { every: 2, favs: 0, fav_mult: 3, land_more: 0, sel: 0, sure: 0 },   // r885 knack: an extra card buff reward every other level; upgrades in IMPROVE_PLAN
  overchoice: { more: 1, free_opt: 0, free_type: 0, refund: 0, reskip: 0, take: 1 },   // r885 knack: one more option on reward picks
  deluxe_subscription: { chance: 0.15, chance2: 0 },   // knack: an offered Trick / Sleight comes improved; chance2 (5th improvement) rolls each further one
  yoked: { mult: 2 },   // knack: card buffs gained are x this (an x buff's bonus); js/yoked.js
  green_station: { chance: 0.3, chance2: 0 },   // r647 knack: a charge back per Sleight at round end; chance2 a second
  piggy_bank: { coins: 5 },
  // ── adjacency / position sleights (r120) ──
  // ── focus-payout entities (r123) ──
  // ── reward-grid penalties (r194) ──
  rider:        { seconds_per_proc: 2 },
  spot_check:   { plays_to_clear: 5 },   // r869: no Focus for 5 plays (was half mult for 3)
  hiring_freeze: { picks: 2 },
  interest_freeze: { rounds: 3 },
  power_cell:   { focus_on_enter: 10, focus_cap: 10 },
  release_valve:{ swaps: 1, discards: 1, focus_drop: 16 },   // r624: improvements cycle swap / discard / -4 drop (IMPROVE_PLAN)
  dividend:     { credits: 8, keep_fraction: 0.33 },
  trade_winds:  { cap_reduction: 10, payout_fraction: 0.5 },
  growth_spurt: { cap_reduction: 3 },   // r914: x the time it is (3, 6, 9...)
  // ── knacks ──
  tempo:    { limit: 2, interval_seconds: 15 },
  jury_rig: { chance: 0.5, charges: 1 },
  coin_toss: { chance: 0.5, charges: 1 },   // was hardcoded in js/level-up.js until r196
  rowcol_retrigger: { chance: 2/3, chance2: 0 },   // r624: chance2 like Ripple's (IMPROVE_PLAN)
  time_slip: { chance: 0.05 },   // r859 (owner): 5%, +2% an upgrade (was 10%)   // r771 (owner): was 0.25
  replay_rewind: { chance: 0.10, seconds: 2 },   // r859 (owner): 10% (was 25%); upgrades alternate +2% and +1s
  deja_vu: { seconds: 5 },   // r859 (owner): 5s, +1s an upgrade (was 15)
  clockmaker: { goal_fraction: 0.30, seconds: 15 },
  free_range_t: { swaps: 2, extra: 0, four: 0, three: 0 },   // r779 / r780 (owner): the limit set when taken; extra from improvements; 3- / 4-card swaps (IMPROVE_PLAN)
  time_bank: { seconds: 30 },
  inheritance: { coins: 5 },
  lucky_seven: { interval_hands: 7, swaps: 1 },
  steady_hand: { swap_mult: 2 },        // r727: a multiple of the tier's swap seconds (js/difficulty.js)
  hoarder: { discard_mult: 2 },         // r727: a multiple of the tier's discard seconds
  extra_swaps: { swaps: 2 },
  extra_discards: { discards: 2 },
  carry_swaps: { max: 8 },
  carry_discards: { max: 8 },
  carry_time: { max_seconds: 60 },
  // ── system: base resource time costs ──
  _resources: { unspent_credits: 2, unspent_cap: 10, interest_cap: 10 },   // play is free by default; swap and discard seconds are the difficulty tier's (r727, js/difficulty.js)
  // ── r739: the owner's Sleight triage. `charges` is the cap (sleightBaseCharges); ladders in IMPROVE_PLAN ──
  the_queen: { pips: 10, mult: 10, pause_seconds: 5, all_reach: 0 },
  warehouse: { charges: 5, counts: 2, wild: 0 },
  the_ringer: { charges: 10, life_seconds: 60, second: 0, inert: 1 },
  fight_power: { charges: 9, use_seconds: 180 },
  dazed: { cost_coins: 5, cost_seconds: 10, free: 0, played: 0 },
  pivot: { charges: 3, mult: 20, swaps: 1 },   // r817 (owner, the averages pass): was 8
  echo_play: { charges: 5, replays: 2 },
  the_naturalist: { pips: 10, chance: 0, adj: 0 },   // r817 (owner, the averages pass): was 5
  syncopation: { seconds: 3 },
  rewind: { seconds_per_card: 2 },
  retake: { charges: 6, copies_a: 0, perm_a: 0, copies_b: 0, perm_b: 0 },
  the_bomb: { charges: 3, pips: 3, rank_up: 0 },
  the_legacy: { charges: 5, pips_x: 3, mult_x: 0 },
  last_call: { charges: 5, seconds: 15 },   // r859 (owner): 15s (was 12)
  sandbag: { flat: 0, extra_per_member: 0.5 },
  procrastinate: { charges: 5, recharge: 0 },
  shredder: { charges: 3, deletes: 1 },
  the_catalyst: { charges: 6, mult: 20, pips: 20, cost_seconds: 10 },   // r817 (owner, the averages pass): was 10 / 10
  the_wanderer: { charges: 5 },
  amplifier: { charges: 5, mult_per_level: 5 },
  shady_tree: { charges: 15 },
  magnet: { charges: 5, copies: 0, perm: 0 },
  photocopier: { charges: 5, copies: 3, permanent: 0 },
  sequencer: { charges: 5, copies: 3, suit: 0 },
  logistics_assistant: { charges: 12, focus: 0, stock_per: 0, max_swaps: 12 },
  keeper: { modes: 1, inert: 1, pay: 0, improve: 0 },
  lockbox: { temp: 0, perm: 0, life_seconds: 90 },
  dealers_choice: { charges: 3, cards: 3, perm: 0 },
  all_hands: { charges: 3, focus: 0, applies: 1, boss: 0 },
  reflect: { extra_replays: 2, board_seconds: 60, arrows: 1 },
  soul_mirror: { flat: 0, cost_seconds: 5, arrows: 1 },
  autopilot: { charges: 15, delay_seconds: 30, focus_cost: 5, max_hands: 5, extra_applies: 0 },
  whetstone: { mult_per_event: 2, life_seconds: 90, per_card: 0 },
  entourage: { mult_per_sleight: 10, all: 0 },
  lighthouse: { mult: 20, falloff_per_column: 7, adj: 0 },
  capacitor: { charges: 5, seconds: 10, per: 1 },
  siphon: { charges: 4, focus_cost: 15, mult: 4 },
  rule_ranks: { charges: 6, ranks: 2, replays: 1 },
  rule_evens: { charges: 5, focus: 2, credits: 0 },
  // r841 (js/fall-sleights.js)
  franchised: { charges: 4, chance: 0.25, stacked: 0 },
  bogart: { charges: 4, chance: 0.2 },
  corp_ladder: { charges: 4, buff: 10, reach: 1 },
  identity_crisis: { charges: 5, chance: 0.3, entity: 0 },
  org_chart: { charges: 5, extra: 0, plus: 0 },
  rule_faces: { charges: 15, seconds: 1, life: 60, role: 0 },   // r859 (owner): 1s, 15 charges (one a face card played), leaves after 60s
  floater: { charges: 6 },
  slow_burn: { seconds_per: 30, cap: 15, per: 1, keep: 0 },
  recycler: { charges: 6, free: 3, anywhere: 0 },
  trickle_charge: { chance: 0.25, amount: 1, two: 0 },
  perpetual_motion: { chance: 0.04, amount: 1, time: 0, spend: 0 },
  rule_faces_k: { seconds: 3 },   // r859 (owner): was 4
};

// ── Description templates - keep tooltip text in sync with BAL numbers ──
// {param} tokens are filled from BAL[id] at load (applyBalDescriptions), so a
// value change via the balance sheet updates the in-game description too. Only
// entities whose wording maps unambiguously to their params are listed.
// ══════════════════════════════════════════════
// THE RARITY TABLE (r195) - one copy, read by every offer path
// ══════════════════════════════════════════════
// How likely each tier is when the game offers you an entity. It was written out
// FOUR times before this - js/shop.js for sleights, js/mart-shop.js for the Mart
// shelves and the wheel, and two in js/reward-grid.js - and the reward grid's
// trick/knack copy had drifted to its own numbers. One table now, so tuning the
// game's generosity is editing one line and so that a future Luck stat has a
// single place to reach.
//
// The prize grid has its own table, PRIZE_TIER_W, below.
//
// FOUR tiers, not five (r226). `mythic` was merged into `legendary` when the
// data pools were re-tiered, so the fifth slot matched NOTHING: every mythic
// roll - 1% of all draws - cascaded down into legendary anyway, and the tiles
// that hard-coded tier:'mythic' (the Limit Break) asked for a `rar-mythic`
// colour no stylesheet defines. Its weight is folded into legendary, so the
// effective spread is unchanged.
const ENTITY_TIERS   = ['common', 'rare', 'epic', 'legendary'];
// r706 (owner): legendaries are found 1% of the time or less (was 1.5). The meta
// unlock "Legendaries are easier to find" (metaFlag('legendary_find'), js/unlocks.js;
// parked with the meta shop, dev toggle only) puts back META_LEGENDARY_W.
const ENTITY_TIER_W  = [71, 22, 5.5, 0.45];   // r855 (owner): legendaries halved (was 0.9)
const META_LEGENDARY_W = 1.5;

// The post-boss PRIZE (boss) grid. It used to cut commons out of every pool and
// draw the remaining three tiers, which is a different thing from a table: the
// filters decided the floor and the weights only shared out what was left.
// It is a real four-tier table now (owner's numbers), so the prize grid's
// generosity is one line here rather than a filter in three pool builders, and
// what it says is what it draws. A common is a third of the tiles and the
// middle of the ladder is where a prize grid pays: RARE is more than half.
const PRIZE_TIER_W   = [30, 55, 12, 3];
// r716 (owner): which of YOUR OWN things an improvement lands on. It rolled on
// ENTITY_TIER_W, so the one common in a tray of rares took 71% of improvements.
// Read by pickImproveTarget and Flow's Improve screen.
const IMPROVE_TIER_W = [40, 30, 20, 10];

// r870: Cloud Nine's sentence, one per version (the owner's words). s1..s6 are flags in its BAL
// row: exactly one is 1. To the Clouds reads the same text.
const _C9_SC = 'every time a 3/9 scores, then destroys those cards';
const _C9_SC3 = 'every time a 3/6/9 scores, then destroys those cards';
const _C9_END = 'When no scalers are left, this trick deletes itself';
function cloudNineDescT(mid) {   // mid: a sentence set before each version's last one (To the Clouds, r873)
  const m = mid ? mid + '. ' : '';
  return '[[s1:Scales +{mult_per_nine} mult every time a 9 scores, then destroys that card. When acquired, adds {added} 9s to your deck. ' + m + 'When no 9s are left, this trick deletes itself]]' +
  '[[s2:Scales +{mult_per_3}/+{mult_per_nine} mult ' + _C9_SC + '. Add {add3} 3s and {add9} 9s to your deck. ' + m + _C9_END + ']]' +
  '[[s3:Scales +{mult_per_3}/+{mult_per_nine} mult ' + _C9_SC + '. ' + m + _C9_END + ']]' +
  '[[s4:Scales +{mult_per_3}/+{mult_per_6}/+{mult_per_nine} mult ' + _C9_SC3 + '. Add {add3} 3s, {add6} 6s, and {add9} 9s to your deck. ' + m + _C9_END + ']]' +
  '[[s5:Scales +{mult_per_3}/+{mult_per_6}/+{mult_per_nine} mult ' + _C9_SC3 + '. ' + m + _C9_END + ']]' +
  '[[s6:Scales +{mult_per_3}/+{mult_per_6}/+{mult_per_nine} mult ' + _C9_SC3 + '. ' + m + 'When no scalers remain the +mult bonus doubles, then can no longer scale]]';
}
const CLOUD_NINE_DESC = cloudNineDescT('');
const DESC_TEMPLATES = {
  understudy: 'Every {interval_seconds} seconds one of your Tricks is primed.',
  hallmark:   'Once a level a card on the board is marked. Score it and it takes a random buff: +{mult} mult, +{pips} pips, an extra replay, rewind the clock {seconds}s, pause the clock for {seconds}s, or a trick primed or forced.',
  turnover:   'Any card you leave alone for {idle_seconds} seconds becomes Fodder until it leaves the board: swapping or discarding it, or a card beside it, costs no time and no stock.',
  challenge_dial: 'Challenge cards show up {pct}% more often. Double-tap this to make them {pct}% rarer instead, and back.',
  free_hand:    'Double-tap the Focus bar: spend {focus} Focus and swaps and discards cost no time and no stock for {seconds} seconds. Replaces the Reserve.',
  charged_card: 'Double-tap the Focus bar: spend {focus} Focus and the first card of your next hand takes a random buff. Replaces the Reserve.',
  shuffle_up:   'Double-tap the Focus bar: spend {focus} Focus and every card on the board changes place. Replaces the Reserve.',
  double_down:  'Double-tap the Focus bar: spend {focus} Focus and Focus applies twice for your next {hands} hands. Replaces the Reserve.',
  overdrive:    'Double-tap the Focus bar: the board plays its best hand for {focus_per_hand} Focus, again and again until Focus runs out. Hand 1 scores x1.5 mult, hand 2 x2, and so on. These hands make no Focus of their own. Then {cooldown} seconds to cool down. Replaces the Reserve.',
  tempo: 'When acquired, sets your Swap Limit and Discard Limit to {limit}. Every {interval_seconds} seconds, gain 1 back - alternating swap, then discard.',
  release_valve: 'Each time you hit your Focus Limit, gain +{swaps} swap[[swaps>1:s]] and +{discards} discard[[discards>1:s]] and lose {focus_drop} Focus.',
  dividend: 'Each time you hit your Focus Limit, gain {credits} credits, then Focus resets to a third of the limit.',
  growth_spurt: 'Once per level when you hit your Focus Limit: earn a Limit Break reward at the end of the level. Lose all Focus and decrease your Focus Limit by a scaling -{cap_reduction}. A reward is not earned if the Focus Limit cannot decrease sufficiently.',
  overclock: 'The Focus speed bonus is multiplied by {speed_mult}.',
  long_fuse: 'You have {window_mult}× as long to earn the same Focus speed bonus.',
  shorthand: 'Hands generate {complexity_mult}× their listed Focus.',
  governor: 'While on the grid, you have {window_mult_pctover}% longer to earn the Focus speed bonus.',
  overgrowth: 'Runs score +{pips_per_card} pips per card',
  long_road: 'Runs score +{mult_per_card} mult per card',
  river_run: 'Runs add +{focus_per_card} Focus per card',
  correct_run: 'Runs played in correct sequential order score one of the following: +{pips} pips, +{mult} mult, +{focus} Focus',
  perfect_storm: 'A Straight that is also a Flush scores ×{pip_mult} pips',
  summit: 'The highest-ranking card in each hand scores +(level x {pips_per_level}) pips.',
  light_touch: '2-card hands score +{mult} mult',
  heavy_hand: '5-card hands score +{pips_per_card} pips per card',
  blackjack_bonus: 'If the face values of your cards total exactly 21, score ×{pip_mult} pips',
  face_value: 'Face cards (J/Q/K) score +{face_pips} pips',
  court_of_leaves: 'Face cards (J/Q/K) score +{pips} pips',
  ten_strong: 'Tens score +{pips} pips each',
  power_two: 'Cards ranked 2 score +{pips} pips each',
  lucky_three: 'Any 3 in a hand adds +{mult} mult',
  rich_soil: 'All cards score +{mult} mult',
  number_crunch: 'Hands with 4+ different ranks score +{mult_per_card} mult per card',
  shape_square: 'A 2×2 shaped hand scores +{mult} mult and adds +{focus} Focus',
  shape_cross: 'A 5 card + shaped hand adds +{focus} Focus and +{mult} mult',
  two_corners: 'Corner cards score ×{mult_mult} mult',
  edge_pips: 'Cards scored on an edge score +{pips_per_card} pips',
  column_rush: 'Hands with cards from only one column score +{mult_per_card} mult per card',
  row_power: 'Hands with cards from only one row score +{mult_per_card} mult per card',
  right_time: 'Cards scored in a marked row or column pause the clock for {pause_seconds}s',
  study_hall: 'Every {every} cards scored adds +{focus} Focus',
  cull: 'Discarding or swapping adds +{focus_per_stock} Focus per {per} remaining swaps and discards',
  rowcol_perm_double: 'Cards scored at the intersection of a row effect and a column effect permanently gain +{perm_mult} mult',
  groove:        'Scales +{focus_per_2} Focus for every 2 cards scored from a marked row or column. Resets each level.',
  assembly_line: 'Cards scored in a marked row or column score +{mult_per_prior} mult for every card played from that line last level (+{mult_per_flow} in Flow, counting the last quarter)[[lines>1:; a second line counts and pays too]]',
  // r646 line Tricks (owner). `line2` / `chance2` are the 5th improvement's second line, at the base value; 0 = no second line yet.
  line_xpips: 'Cards scored in a marked row or column score ×{pip_mult} pips[[line2:; a second line scores ×{line2} pips]]',
  line_xmult: 'Cards scored in a marked row or column score ×{mult_mult} mult[[line2:; a second line scores ×{line2} mult]]',
  obligatory: "Cards scored in a marked row or column have a {chance_pct}% chance to force-trigger the Trick in the tray slot of that line's number[[chance2:; a second line at {chance2_pct}%]]",
  suggestive: "Cards scored in a marked row or column have a {chance_pct}% chance to prime the Trick in the tray slot of that line's number[[chance2:; a second line at {chance2_pct}%]]",
  coin_sword: 'Cards scored in a marked row or column have a {credit_chance_pct}% chance to pay credits equal to the hand size and a {mult_chance_pct}% chance to score mult equal to {credit_pct_pct}% of your credits[[line2:; a second line at the base odds]]',
  lie_up: '[[bends<50:Hands whose shape bends no more than once]][[bends>50:Hands of any shape]] score +{pips_per_card} pips and +{mult_per_card} mult per card',
  overtime:      "Every hand rewinds the clock {seconds_per_5}s for every 5 cards you have scored from this Trick's marked row or column. Resets each level.",
  feng_shui: 'Scales +{pips_per_hand} pips every time you score a hand with a row or column effect',
  sands_of_time: 'Score +pips equal to time remaining ÷ {divisor}[[flow_divisor: (÷ {flow_divisor} in Flow)]]',
  discard_pips: '+{mult_per} mult per card discarded this level',
  dark_matter: 'Corrupted cards in a hand add +{pips} pips each',
  combo_score: '+{mult_per_type} mult for every distinct hand type played this level',
  flow_state: 'While focus is ×1.5 or higher, score +{pips_per_card} pips per card',
  hyper_focus: 'While your Focus is over {share_pct}% of its limit, the Focus multiplier applies [[extra<2:a second time]][[extra>1:{extra} more times]]',
  low_tide: 'Cards below 6 score +{pips} pips',
  rowcol_triple_pips: 'Cards scored in a marked row or column score +{flat_pips} pips',
  first_fruits: 'Each card in the first [[hands>1:{hands} ]]hand[[hands>1:s]] each level permanently gains +{pips} pips',
  relentless: 'Scales +x{mult_per_spade} mult every time a spade scores. That amount drops by {step} for each spade scored, never under {floor}, and resets to x{mult_per_spade} each new level (replays count). Each spade scores x mult equal to the total',
  full_effort: 'Hands score x{mult_mult} mult. Drops x{drop} every time you play a hand with fewer cards than your Hand Limit, never under x{floor}',
  compound_mult: 'Scales +{mult_per_hand} mult every time you play a hand',
  quick_draw: 'Hands played within 3 seconds of the previous hand remove {focus_cut_pct}% of your Focus and add +{cap_gain} to your Focus Limit (max +{cap}). When max bonus is reached, +{sell_bonus} to sell value. If sold, keep half the bonus you\'ve reached',
  expanse: 'Each time you hit your Focus Limit, increase it by {cap_gain} (max +{cap}), then lose half your Focus. When max bonus is reached, +{sell_bonus} to sell value. If sold, keep half the bonus you\'ve reached',
  tens_mult: 'Scales +{mult_per_milestone} mult every time you discard or play a 9',
  heartwood: 'When scored, the center-most card gains +{pips} pips & +{mult} mult',
  bellhop: 'Play this: gain +{swaps} swaps and +{discards} discards. (5 charges)',
  severance_package: 'Double-tap a curse card or a stone: spend {swaps} swap and {discards} discard to discard it.',
  cash_out: 'Discard this: gain {coins} credits. (3 charges)',
  lightning_rod: 'When swapped, the card it traded with permanently gains +{pips} pips.',
  time_bank: 'Every level starts with +{seconds}s.',
  inheritance: 'Start each level with +{coins} credits.',
  lucky_seven: 'Every {interval_hands}th hand played gives +{swaps} swap.',
  extra_swaps: `Start each level with +{swaps} extra swaps. After each boss you beat, ${KNACK_BOSS_GROW_PCT}% chance it gives 1 more.`,
  extra_discards: `Start each level with +{discards} extra discards. After each boss you beat, ${KNACK_BOSS_GROW_PCT}% chance it gives 1 more.`,
  carry_swaps: 'Unused swaps carry over to the next level (max {max}).',
  carry_discards: 'Unused discards carry over to the next level (max {max}).',
  carry_time: 'The next level starts with the seconds this level ends with (max {max_seconds}s).',
  fives_discard: 'Scales +{pips_per_five} pips every time you discard or play a 5',
  nines_mult: CLOUD_NINE_DESC,
  fours_perm: '4-card hands permanently give the 4th card +{pips} pips',
  interest: 'Score ×1 pips, +{pip_mult_per_10_credits} for every 10 credits you hold, up to ×{max_pip_mult}',
  idol: 'Finish the level with this on your board to earn {interest_mult}× interest. (Once)',
  touch_up: '[[max<1:If there are no buffed cards]][[max:If no more than {max} buffed cards are]] on the grid when you complete a level, {cards} random cards on the grid take a buff: [[kinds<2:+pips or +mult]][[kinds>1:+pips, +mult, ×pips[[kinds<3: or ×mult]][[kinds>2:, ×mult, a second rank or a second suit]]]].[[max: Unbuffed cards first.]]',
  trophy_case: 'Completed challenge cards turn into a random Sleight ([[legend<1:[[epic<1:common or rare]][[epic:common, rare or epic]]]][[legend:any rarity]]) instead of paying their reward.[[starts>1: It arrives at v{starts}.0.]]',
  stacked: 'Every {seconds}s, each Sleight on the grid has a {chance_pct}% chance to prime the Trick in the tray slot of its column.',
  small_change: '2s[[fours<1: and 3s]][[fours:, 3s[[fives<1: and 4s]][[fives:, 4s and 5s]]]] scored pay {pay} credit[[pay>1:s]] each[[chance:, with a {chance_pct}% chance of 1 more]].[[replays<1: Replays do not pay.]][[replays: Replays pay too.]]',
  gold_standard: 'Diamonds score +{pips} pips for every {per} credits you hold.',
  bonus_structure: 'Clearing a quota pays {per10} credits for every 10% your score is over it[[flat:, plus {flat}]].',
  expense_account: 'Each hand scores +{mult_per} mult for every credit gained or spent this level and last.',
  insurance_policy: 'Each card scored may replay: a 1% chance for every credit your Tricks and Sleights would sell for, +{per_credit}% for every credit gained or lost this level. Up to 100%.',
  fire_sale: 'Scales +{mult_per} mult for every credit lost or spent.',
  trade_in_s: 'While on the grid, selling a Trick[[sleights:[[knacks<1: or Sleight]]]][[knacks:, Sleight or Knack]] puts a random one a rarity higher in its place[[up:, upgraded [[up<2:once]][[up>1:twice]]]]. An epic gives another epic. The sale pays nothing. Each trade spends a charge. After {per_landing} trades it is discarded.[[payoff: When it runs out of charges, +{luck} Luck and {payoff_n} random entities are upgraded.]]',
  four_oh_one: 'Scales ×{step} [[both<1:mult or ×{step} pips, at random,]][[both:mult and ×{step} pips]] every time you sell a Trick, Knack or Sleight.',
  time_and_a_half: 'Hands played in the last [[window<0.4:third]][[window>0.4:[[window<0.6:half]][[window>0.6:two thirds]]]] of the level pay {pay} credit[[pay>1:s]] a card[[chance:, with a {chance_pct}% chance of 1 more]].[[replays<1: Replays do not pay.]][[replays: Replays pay too.]]',
  excursion_fund: 'Each event you go to pays {credits} credits.',
  hedge_fund: 'Clearing a level without a swap pays {pct}% of the credits you hold.',
  king_pawn: 'Tricks sell for [[pct<101:the price the shop asks for them]][[pct>101:{pct}% of the price the shop asks for them]].',
  buyback: 'The last Trick you sold waits on the next shop\'s first shelf, upgrades kept, for [[pct>99:what it sold for]][[pct<99:{pct}% of what it sold for]].',
  nest_egg: 'Each time it is drawn, it sells for {gain} more. While it is on the grid, selling a Trick or Knack mid-level pays {bonus_pct}% more.[[flat: Sells for {flat} more.]] Inert: it cannot be swapped or discarded, only played.',
  loan_shark: 'Pays {grant} credits when you take it. While it is on the grid, every hand scores +{pips} pips and +{mult} mult. Each time it is drawn it takes {cost_add} credits, +1 for every level you have held it. Sells for nothing. Inert: it cannot be swapped or discarded, only played.',
  bogo: 'Double-tap: copies of a random card beside it replace cards in its row, one for every {per_credits} credits you hold or one for each time you gained credits this level, whichever is more[[extra:, plus {extra}]]. The copies are temp. ({charges} charges)',
  very_rewarding: 'Challenge cards pay their reward [[times<3:twice]][[times>2:{times} times]][[bonus:, plus a random [[hard<1:easy]][[hard:hard]] card’s stage [[stage<1:1]][[stage:2]] reward]].',
  full_stack: 'Every other level, you get an extra card buff reward.[[favs: [[favs<2:A card buff you choose is]][[favs>1:Two card buffs you choose are]] {fav_mult}x as common.]][[sure<1:[[land_more: Card buffs land {land_more_pct}% more often.]]]][[sel: Card buff selectors take {sel} more card.]][[sure: Every card buff lands.]]',
  overchoice: 'Reward picks show {more} more option.[[free_opt: One more free options reroll each level.]][[free_type: One more free reward type reroll each level.]][[refund: A paid reroll has a {refund_pct}% chance to cost nothing.]][[reskip: Skipping a pick replaces it once with new options of the same type.]][[take>1: Take {take} rewards from each pick.]]',
  deluxe_subscription: 'Tricks and Sleights you are offered have a {chance_pct}% chance to come upgraded[[chance2:, then a {chance2_pct}% chance of each further upgrade]].',
  green_station: 'Sleights have a {chance_pct}% chance to get a charge back at the end of each level[[chance2:, then a {chance2_pct}% chance of one more]]. A Sleight at 0 charges is not destroyed: it sits out of the deck until it has a charge again.',
  power_cell: 'When it enters the grid: +{focus_on_enter} Focus. While it remains on the grid: +{focus_cap} to your Focus Limit.',
  rowcol_retrigger: 'Cards scored in a marked row or column have a {chance_pct}% chance to replay[[chance2:, then a {chance2_pct}% chance to replay again]]',
  coin_toss: 'At the start of each level, every Sleight has a {chance_pct}% chance to restore {charges} charge.',
  short_change: 'Each hand you play with fewer cards than your Hand Limit earns {coins} credit.',
  deluge: '[[any_size:Any Flush]][[any_size<1:A 5-card Flush]] rewinds the clock {seconds}s',
  // r550: time wording. A rewind reads "rewind(s) the clock Ns", a pause "pause(s) the clock
  // for Ns", a card's buff adds "when scored". Templated so an improvement shows its number.
  high_water: 'Sets pause the clock for {pause_per_set}s for each Set played this level',
  dam_holding: 'Runs pause the clock for {pause}s',
  five_second: '5-card hands pause the clock for {pause_seconds}s',
  four_horseman: '4-card hands grant [[picks>1:{picks} of these]][[picks<2:a random bonus]]: +{pips} pips, +{mult} mult, +{focus} Focus, [[picks<2:or ]]pause the clock for {pause}s',
  double_jeopardy: '{cells} cells are secretly marked at level start; the first time you score from those cells, pause the clock for {pause_seconds}s[[prime_random: and prime a random Trick]]',
  rain_check: 'Skipping a reward: the next level starts with +{seconds}s (in Flow, rewind the clock {seconds}s)',
  temporal_rift: 'A card scored where a row and column effect intersect force triggers the Trick in position 3[[chance_extra:, with a {chance_extra_pct}% chance of a second trigger]]',
  vulture: 'Cards discarded during a level’s first pause permanently gain a {pause_seconds}s pause (cannot stack from this source)',
  wait_four_it: '4-card hands permanently buff their 4th card: it pauses the clock for {pause}s when scored (time buffs do not stack)',
  sundial: 'Hands where every card shares a column pause the clock for {seconds}s.',
  metronome: 'Each level a hand type that takes your whole Hand Limit is chosen; playing that hand type pauses the clock for {seconds}s.',
  replay_rewind: 'Any time a card replays, {chance_pct}% chance to rewind the clock {seconds}s.',
  snooze: 'Double-tap: pause the clock for {seconds}s, then Snooze returns to your deck. (5 charges)',
  monochrome: 'Hands containing exclusively hearts AND diamonds score +{mult} mult, grant +{coins} credits, and cost {seconds} seconds',
  ninesong: "If the hand's pip total is divisible by 3, one of the following happens: rewind the clock {seconds}s, +{mult} mult, +{focus} Focus, or all three",
  time_slip: 'Whenever the clock would pause, {chance_pct}% chance to rewind the clock that many seconds instead.',
  deja_vu: 'Playing the same ranks in two hands in a row rewinds the clock {seconds}s.',
  clockmaker: 'Any time a single hand scores at least 30% of the level quota, rewind the clock {seconds}s.',
  free_range_t: 'Can swap any two non-adjacent cards. When taken, sets your Swap Limit to {swaps}[[extra: (+{extra} from upgrades)]].[[four: SWAP takes 4 selected cards: the 1st and 3rd trade places, and the 2nd and 4th.]][[three: SWAP takes 3 selected cards: each moves to the cell of the card picked before it, the 1st to the last one\'s.]]',
  mockingbird: 'Every 4 hands you play without a same-type streak grants +1 swap and +1 discard',
  piggy_bank: 'Double-tap: gain {coins} credits, once per level. Becomes inert on use: it can no longer be swapped or discarded. (5 charges)',
  steady_hand: 'Swaps no longer count against the Swap Limit, but cost {swap_mult}x the time.',
  hoarder: 'Discards no longer count against the Discard Limit, but cost {discard_mult}x the time.',
  king_guard: 'Kings and Jacks score +{pips} pips and +{mult} mult',
  full_color: 'Hands with four unique suits score x{mult_mult} mult per card',
  knave_power: 'Score ×{per_jack} pips for each Jack on the grid',
  wellspring: 'Scales +{mult_per} mult for every {per_focus} Focus made this run',
  second_hand: 'Every time the clock passes a multiple of 10s, your next hand scores either +{mult} mult or +{pips} pips',
  sediment: 'Scores +{pips_per_interval} pips for every {interval_seconds} seconds elapsed this level',
  rising_tide: 'Scales +{mult} mult x the quarter every time you pass a level[[xpips:. Hands score x pips equal to the quarter]]',
  middle_man: 'Scales +{mult_per} mult every time you [[anywhere<1:gain or lose credits during play]][[anywhere:gain or spend credits, anywhere]]',
  ready_set_go: 'A 3-card hand containing a 3, 6 or 9 scores +{mult} mult',
  minute_hand: 'Every time the clock passes a multiple of {interval_seconds}s, your next hand scores ×{mult_mult} mult',
  // r623: the common Tricks the owner's sheet renumbered, so an improvement prints its number
  first_light: 'Aces score {worth} pips',
  tidal_force: 'Flushes score +{mult_per_card} mult per card',
  early_bird: 'Hands played in the first third of the level score +{pips_per_card} pips per card',
  night_owl: 'Hands played in the last third of the level score +{mult_per_card} mult per card',
  ticktock: 'Every time the clock ends in a 0, gain +{focus} Focus',
  kindling: 'Same-hand streaks score +{mult_per_streak} mult × the streak count',
  wildfire: 'Reaching a hand type streak of 3 adds +{focus} Focus, 6-streak +{focus_x2}, 9-streak +{focus_x3}, etc.',
  even_score: 'Even-ranked cards score +{pips_per_card} pips',
  rowcol_mult: 'Cards scored in a marked row or column score +{mult} mult',
  more_better: 'Scales +{mult} mult every time you select {min_tiles}+ tiles on a ' + gridName('reward'),
  tunnel_vision: 'Start each level with {focus} Focus',
  rhythm: 'Each hand played adds {focus} additional Focus',
  down_and_back_in: 'Discarding a card of the grid’s highest rank grants +{grant} discards or +{grant} swaps (alternating) and +{coins} credits.',
  magician: '+{solo_pips} pips if you own no Sleights, or +{mult_per_sleight} mult for each Sleight you own',
  four_eyes: '4-card hands score +{mult} mult',
  four_by_four: 'Scored 4s[[queens: and Queens]] have a {chance_pct}% chance to force trigger the Trick in slot 4',
  shaky_foundation: 'Every other Set scores +{mult} mult',
  wave_amp: 'Consecutively played Runs score +{pips_per_streak} pips × the streak count',
  // r624: the rare Tricks the owner's sheet renumbered or reworked
  kindred: 'Sets score +{mult_per_card} mult per card in the largest set',
  high_pair: 'Hands containing a pair and a 2 or 4 add +{focus_per_card} Focus per card',
  ripple: 'Cards adjacent in rank to another card in the hand have a {chance_pct}% chance to replay[[chance2:, then a {chance2_pct}% chance to replay again]]',
  patience_reward: 'Adds mult equal to {mult_per_second}x the seconds passed since the last hand was played',
  echo_hand: 'Same-hand streaks of {streak} or more replay each card',
  first_play: "The level's first hand adds +{focus} Focus; each hand after adds 1 less, down to 0",
  still_water: 'Score +{mult_per_interval} mult for every {interval_seconds} seconds elapsed without using a swap',
  swift: '+{mult_per_interval} mult for every {interval_seconds} seconds elapsed this level',
  woodpecker: 'Marks a random cell every {interval_seconds} seconds; a card scored from the marked cell replays {retrigger_count}x[[chance_extra:, with a {chance_extra_pct}% chance of one more every time]]',
  wild_side: 'Scales +{mult_per} mult every time you take a negative reward tile',
  hummingbird: 'Scales +{mult_per_pause} mult every time the clock is paused or rewound this run',
  albatross: '+{pips_per_second} pips for every second the clock has spent paused this level',
  quarter_chime: 'Every time the clock passes a multiple of 15s, your next hand scores +{pips} pips',
  kingfisher: '+{mult_per_interval} mult for every {interval_seconds} seconds the clock has been paused or rewound this level',
  balanced_diet: 'Hands with exactly 2 suits score +{mult_per_card} mult per card',
  lucky_sevens: '+{focus} Focus for each 7 scored or discarded',
  prime_time: 'Prime-ranked cards (A,2,3,5,7) score +{pips_per_card} pips',
  odd_squad: 'Odd-ranked cards score +{mult_per_card} mult',
  wide_span_mult: 'Hands spanning the full width or height of the grid score +{mult} mult',
  plan_ahead: 'Every 3rd hand adds Focus equal to {times}x your average hands per level',
  stand_up: 'Hands with cards from only one column score +{mult_per_card} mult per card',
  wait_four_it: '4-card hands permanently buff their 4th card with a {pause}s pause (cannot stack from this source)',
  // r625: the epic Tricks the owner's sheet renumbered or reworked
  tide_table: 'Runs score ×{mult_base} mult, +×{mult_step} per Run scored this level',
  undertow: 'Runs score ×{pip_mult_base} pips, +×{pip_mult_step} per card beyond 3',
  rerun: '×{pip_mult} pips each time a card is replayed',
  chorus: '×{mult_mult} mult each time a card is replayed',
  portfolio: 'Score ×1 mult, +×{mult_mult_per_card} for every card on the grid with a buff',
  double_bloom: 'Hands containing a pair (pair, 2 pair, full house) score ×{mult_mult} mult',
  full_house_streak: 'Full Houses score +{focus} Focus',
  two_pair_mult: 'Play {need_count} hands with a pair within 30s to add +{focus} Focus',
  wild_heart: 'When an Ace[[extra_ranks: or [[extra_ranks<2:a rolled rank]][[extra_ranks>1:one of {extra_ranks} rolled ranks]]]] scores, prime your first and last Tricks[[primes>1: {primes} times]]',
  before_the_tide: 'Each rank {max_rank} or lower card scored adds its rank in Focus',
  royal_trio: 'A hand containing a King and one other Royal scores ×{mult_mult} mult',
  frozen_moment: 'Hands played while the clock is paused add +{focus} Focus',
  perfect_timing: 'Cards scored in a marked row or column replay [[chance2<0.995:once[[chance2>0:, with a {chance2_pct}% chance of a second replay]]]][[chance2>0.995:twice]][[extra_line:. A second line is marked, that line replays once]]',
  sixes_perm: 'Every {interval}th card scored permanently gains a random +{roll_min}–{roll_max} pips or mult',
  hourglass: 'Each time the clock passes a {interval_seconds}s mark: {chance_pct}% chance a random card on the grid gains +1 replay (permanent buff)',
  clean_sweep: 'Use every cell of any row or column within two hands to add +{focus} Focus and +{credits} credits',
  acorns: 'Scales +{focus_per_card} Focus every time a card scores, starting at +0; adds its whole-number Focus each hand',
  queens_upgrade: "Scoring a card adjacent to a Queen permanently increases that card's rank (after it scores). Queens are automatically discarded after they've been on the grid for {queen_seconds} seconds",
  spade_flood: '[[suits<1:All-Spade hands]][[suits>0:[[suits<2:Hands of only clubs and/or spades]]]][[suits>1:Hands with a spade or a club]] add the remaining level time[[time_mult>1: ×{time_mult}]] as pips',
  wait_for_it: 'Each negative reward tile taken this run gives every scored card a +{chance_per_pct}% chance to replay. In Flow: each level-up that pays a single reward gives +{flow_per_pct}% instead, Luck aside',
  kaleidoscope: 'Apply the Focus multiplier a number of times equal to the number of suits in the hand[[extra: +{extra}]]',
  landfill: 'Score +{mult_per} mult for every swapped or discarded card this game',
  // r651 fused Tricks
  well_adjusted: 'Every hand scores +{pips} pips and +{mult} mult',
  right_place_time: 'Cards scored in a marked row or column score +{flat_pips} pips and pause the clock for {pause_seconds}s[[flat_pips2:; on a second line +{flat_pips2} pips and {pause2}s]]',
  short_circuit: 'Cards scored in a marked row or column score +{mult} mult and ×{pip_mult} pips[[line2:; on a second line +{mult2} mult and ×{line2} pips]]',
  advanced_interrogation: "Cards scored in a marked row or column score ×{mult_mult} mult and have a {chance_pct}% chance to force-trigger the Trick in the tray slot of that line's number[[line2:; on a second line ×{line2} mult and a {chance2_pct}% chance]]",
  love_of_money: 'Each heart applies x mult equal to 1 + (credits / {per_credits}); score ×1 pips, +{pip_mult_per_10_credits} for every 10 credits you hold, up to ×{max_pip_mult}',
  penny_perfect: 'Every {every} cards discarded or played permanently adds +{pips} pips and +{mult} mult to this trick',
  to_the_clouds: cloudNineDescT('Scales +{mult_per_milestone} more mult every time you discard or play a 9'),
  cornery: 'Corner cards score ×{mult_mult} mult and ×pips equal to the whole minutes left on the clock',
  hurricane: 'Runs score +{pips_per_card} pips and +{mult_per_card} mult per card',
  riptide: 'Runs score ×{mult_base} mult, +×{mult_step} per Run scored this level, and ×{pip_mult_base} pips, +×{pip_mult_step} per card beyond 3',
  encore_bang: '×{pip_mult} pips and ×{mult_mult} mult each time a card is replayed',
  lidar: 'Cards scored in a marked row or column replay [[chance<0.995:once, with a {chance_pct}% chance of a second replay]][[chance>0.995:twice]][[chance2:, then roll twice at {chance2_pct}% for one more]][[extra_line:. On a second line cards replay once]]',
  erosion: '+{mult_per_interval} mult and +{pips_per_interval} pips for every {interval_seconds} seconds elapsed this level',
  seabird: '+{pips_per_second} pips for every second the clock has spent paused this level, and +{mult_per_interval} mult for every {interval_seconds} seconds paused or rewound',
  flood: 'Runs pause the clock for {pause}s; Sets pause the clock for {pause_per_set}s for each Set played this level',
  relativity: 'Score +pips equal to time remaining ÷ {divisor}; each time the clock passes a {interval_seconds}s mark, {chance_pct}% chance a random card on the grid gains +1 replay',
  men_of_means: 'Face cards (J/Q/K) score +{pips} pips and +{mult} mult',
  omega_prime: 'Prime-ranked cards (A,2,3,5,7) score +{pips_per_card} pips and prime your leftmost Trick',
  stranger_still: 'Odd-ranked cards score +{mult_per_card} mult, then x{mult_mult} mult[[replay: and replay once]]',
  two_d20: 'Each 4, 6, 8, 10 and Queen scores a random +{lo}–{hi} pips and +{lo}–{hi} mult',
  natural_20: 'Each 4, 6, 8, 10 and Queen scores a random +{lo}–{hi} pips and +{lo}–{hi} mult, each plus a random 1–{d6}. Every {interval}th card scored permanently gains a random +{roll_min}–{roll_max} pips or mult, and every {interval2}th a random +{roll2_min}–{roll2_max}',
  can_even: 'Even-ranked cards score +{pips_per_card} pips and have a {chance_pct}% chance to score x{pip_mult} pips[[replay: and replay once]]',
  inferno: 'Same-hand streaks score +{mult_per_streak} mult × the streak count; reaching a streak of 3 adds +{focus} Focus, 6-streak +{focus_x2}, 9-streak +{focus_x3}, etc.',
  serenity: 'A hand that is not a straight line scores +{mult} mult and adds +{focus} Focus',
  working_class: 'Each club scored this level adds more and more pips: doubles each time, starting at {base}; score +{mult_per} mult for every swapped or discarded card this game',
  separation_anxiety: 'When an inseparable Trick triggers, {chance_pct}% chance to prime the Tricks beside it.',
  undue_influence: 'A Set containing a face card grants credits equal to the number of Set hands you have played this level[[faces:. Also pays credits equal to the number of face cards in the hand]]',
  patient_rulers: 'If you have paused or rewound the clock this level, face cards[[extra_ranks: and {extra_ranks} rolled ranks]] score x{mult_mult} mult',
  even_better: 'Even-ranked cards have a {chance_pct}% chance to score x{pip_mult} pips[[replay: and replay once]]',
  what_odds: 'Odd-ranked cards score x{mult_mult} mult[[replay: and replay once]]',
  critical: 'Flush type hands[[extra_family: and one rolled family]] score x{mult_mult} mult',
  twinners: 'Set type hands score x{pip_mult} pips[[replay: and every card replays once]]',
  feelin_lucky: 'Five randomly rolled ranks score x{mult_mult} mult. Trying to sell this costs 30% of your credits and rerolls the ranks instead - 3 times, then it really sells',
  employee_month: 'Every hand played in a row with no swap or discard applies the Focus multiplier one more time: the 2nd hand twice, the 3rd 3 times, and so on. [[keep<1:Starts over each level.]][[keep:Carries over between levels.]][[discards:[[swaps<1: One discard between hands is allowed.]]]][[swaps: One discard and one swap between hands are allowed.]][[prime_chance:[[every<1: Every other hand has]][[every: Each hand from the 2nd has]] a {prime_chance_pct}% chance to prime a random Trick.]]',
  marathon: 'Run type hands[[flush: and flushes]][[sets: and sets]] apply the Focus multiplier [[extra<2:one extra time]][[extra>1:{extra} extra times]]',
  shape_line: '5-card hands [[span6>0:that include 6 total rows and/or columns (e.g. 3 rows + 3 columns, 4 rows + 2 columns)]][[span6<1:played in a straight line]] add every card\'s pip value[[buffs: (including buffs)]] to mult',
  // ── r739: the owner's Sleight triage ──
  the_queen: 'The rank of this sleight is Queen. It scores +{pips} pips, +{mult} mult, and pauses the clock for {pause_seconds}s. Has royal reach.[[all_reach: While it is on the grid, every card on the grid has royal reach.]]',
  warehouse: 'Play this: counts as {counts} cards of any suit for the purpose of completing a flush.[[wild: It is also a wild card that completes a set or a run.]][[wild<1: Has no rank.]] ({charges} charges)',
  the_ringer: 'While on the grid, a hand you submit pulls an additional card off the grid (from anywhere) if doing so makes a better hand.[[second>0.99: It pulls a second card the same way.]][[second>0:[[second<1: {second_pct}% of the time it pulls a second card the same way.]]]] Ignores your Hand Limit.[[inert: Play only.]] Discards itself after {life_seconds} seconds. ({charges} charges)',
  fight_power: 'While on the grid, all boss effects are nullified, and all curses discard themselves when drawn. ({use_seconds} seconds of use, each 20 seconds count as 1 charge)',
  dazed: 'When discarded, shuffles all cards on the grid[[played: and the played pile]] into the deck and redeals.[[free<1: Costs {cost_coins} credits and {cost_seconds}s.]]',
  pivot: 'Cards touching Pivot swap for free. Swap two of its neighbours together and both gain +{mult} permanent mult, then Pivot leaves the board[[swaps>1: after {swaps} such swaps]]. ({charges} charges)',
  echo_play: 'Play this in any hand: each card replays {replays}x. ({charges} charges)',
  the_naturalist: 'Play this: each other scored card in the hand permanently gains +{pips} pips.[[chance>0.99: Each also gains a random second buff.]][[chance>0:[[chance<1: Each has a {chance_pct}% chance of a random second buff.]]]][[adj: Cards touching it get the same.]]',
  syncopation: 'Playing a hand of a different family than your previous hand pauses the clock for {seconds}s.',
  rewind: 'Play this in a hand to rewind the clock {seconds_per_card}s for each card in the hand, this Sleight included. (5 charges)',
  retake: 'Play this in a hand: it and the cards played with it go back into the deck instead of the played pile.[[copies_a: Adds {copies_a} [[perm_a<1:temp ]]copies of one of the cards played to the deck.]][[copies_b: And {copies_b} [[perm_b<1:temp ]]copies of another.]] ({charges} charges)',
  the_bomb: 'Discard this: every card on the grid permanently gains +{pips} pips, then every card on the grid is discarded with it, Sleights, curse cards and War stones too.[[rank_up: Double-tap it instead: every card on the grid goes up a rank.]] ({charges} charges)',
  the_legacy: 'Discard this: the next hand played scores ×{pips_x} pips[[mult_x: and ×{mult_x} mult]]. ({charges} charges)',
  last_call: 'Discard this: rewind the clock {seconds}s. ({charges} charges)',
  sandbag: 'Discard this with a pair to rewind the clock by that pair’s rank in seconds[[flat:, plus {flat}s]], +{extra_per_member_pct}% more time for every additional member of the set. (3 charges)',
  procrastinate: 'Discard this: the 8 cards around it go with it, costing no time. Counts as 2 discards for Tricks and Knacks.[[recharge: Every other Sleight on the grid gets {recharge} charge[[recharge>1:s]] back.]] ({charges} charges)',
  shredder: 'Discard this: deletes [[deletes<99:{deletes} of the cards]][[deletes>98:every card]] discarded with it, for good. ({charges} charges)',
  the_catalyst: 'When swapped, the card it swaps with permanently gains +{mult} mult and +{pips} pips. Costs {cost_seconds} seconds. ({charges} charges)',
  the_wanderer: 'While on grid: allows any two cards to be swapped regardless of position. ({charges} charges)',
  amplifier: 'Double-tap: the next hand scores mult equal to the current level x{mult_per_level}. ({charges} charges)',
  shady_tree: 'Play this from column x (changes each level) to rewind the clock 1s per charge left ({charges} → 1), −1 each use; destroyed at 0.',
  magnet: 'Double-tap, then tap any card: pull every card of that rank in to replace the Magnet and the cards beside it (they are discarded).[[copies: {copies} temp cop[[copies>1:ies]][[copies<2:y]] of that rank replace[[copies<2:s]] more cards beside them.]][[perm: Adds {perm} permanent copies of that rank to the deck.]] ({charges} charges)',
  photocopier: 'Double-tap: picks an adjacent card at random and makes {copies} temp copies of it, buffs and all. They replace cards in its row and the row below; any that do not fit go into the deck.[[permanent: Also adds {permanent} permanent copies to the deck.]] ({charges} charges)',
  sequencer: 'Double-tap: picks an adjacent card at random. {copies} temp cards running up from its rank replace cards in its column and the next column over; any that do not fit go into the deck.[[suit: They take its suit.]] ({charges} charges)',
  logistics_assistant: 'Double-tap: finds swaps that make a playable hand and makes them one by one, left to right, for free. Each swap spends a charge.[[focus: Each swap gives +{focus} Focus.]][[stock_per: Every {stock_per} swaps give +1 swap.]] Then it discards itself. ({charges} charges)',
  keeper: 'If on the grid, [[modes<2:cards remain in place]][[modes>1:the board can stay as it is]] between levels instead of being redealt.[[modes>1: Double-tap to choose what stays: the cards or the Sleights[[modes>2:, everything or nothing]].]][[pay: Pays 1 credit for each card and Sleight it keeps.]][[upgrade: At the end of a level it upgrades a random Sleight on the grid.]][[inert: Play only.]]',
  lockbox: 'Double-tap: take out the cards you bought at the Card Market[[temp:, plus {temp} new temp cards with a random buff]][[perm: and {perm} new permanent ones]]. Tap a card on the board to put one in its place; it joins your deck. Cards you do not place stay in the box. Discards itself after {life_seconds} seconds on the grid.',
  dealers_choice: 'Double-tap: adds {cards} temp cards to your hand (like the Reserve). Tap a cell to place a held card in that cell.[[perm: Cards you place are permanent.]] ({charges} charges)',
  all_hands: 'Double-tap: plays every hand on the board, one after another, left to right, top to bottom. The board falls after the last one. No cost.[[focus<0.01: The hands generate no Focus.]][[focus>0:[[focus<1: The hands make half their Focus, no speed bonus.]]]][[focus>0.99: The hands make their Focus, no speed bonus.]][[applies>1: Focus applies twice.]][[boss<1: Not in a boss level.]] ({charges} charges)',
  reflect: 'Tap to rotate its aim. The rank it faces replays {extra_replays}x when scored.[[arrows>1: It also aims the opposite way, at a second rank.]] Fixed. Discards itself after {board_seconds}s.',
  soul_mirror: 'Tap to rotate its aim. When the rank it faces is scored, it replays once for each count of that rank in the deck[[flat:, plus {flat}]].[[arrows>1: It also aims the opposite way, at a second rank.]] Fixed. Costs {cost_seconds}s when its rank is scored (once a hand).',
  autopilot: 'Costs {focus_cost} Focus when it lands on the board. {delay_seconds}s later it plays the best hand on the board, waits for the cards to fall, and repeats, up to {max_hands} hands or until no hand is left. Hand 2 applies Focus twice, hand 3 three times, and so on[[extra_applies:, {extra_applies} more each]]. Each hand it plays spends a charge. Then it discards itself. ({charges} charges)',
  whetstone: 'Whenever an adjacent card is played, swapped or discarded, Whetstone gains +{mult_per_event} mult permanently. Hands that score a card adjacent to Whetstone score that mult[[per_card: once for each such card]]. Discards itself after {life_seconds}s on the board.',
  entourage: 'Hands score +{mult_per_sleight} mult for every other Sleight [[all<1:on the grid]][[all:you own]].',
  lighthouse: 'Each level Lighthouse picks either the first or last column. All hands score +{mult} mult when Lighthouse is in that column, −{falloff_per_column} per column away (minimum 0).[[adj: Each scored card beside it scores that mult again.]]',
  capacitor: 'Every {seconds} seconds this stays on the grid, adds +{per} credit[[per>1:s]] to its bonus. Discard it to receive the bonus. Discard only. ({charges} charges)',
  siphon: 'Double-tap to spend {focus_cost} Focus: your next scored hand gets ×{mult} mult. Discards on use. ({charges} charges)',
  rule_ranks: 'When it is drawn, {ranks} random ranks are chosen from the deck. While it is on the grid, those ranks replay [[replays<2:once]][[replays>1:{replays}x]]. Play only. ({charges} charges)',
  franchised: 'Play this in a hand: each other card in the hand has a {chance_pct}% chance to become a copy of the first card selected.[[stacked: A temp copy of this fills its cell.]] ({charges} charges)',
  bogart: 'When it falls, each card it passes on its left and right has a {chance_pct}% chance to become the suit of the card that was below it. Leaves the grid at the bottom row. ({charges} charges) Dragging.',
  corp_ladder: 'When it falls, the cards it passes on [[reach<2:either side]][[reach>1:the 2 columns either side]] are replaced with temp cards in ascending or descending ranks from the rank of the card that was below it, each +{buff} pips +{buff} mult. Leaves the grid at the bottom row. ({charges} charges) Dragging.',
  identity_crisis: 'Swap it with a card: {chance_pct}% chance that card gains a second rank one above its own, a second suit, or both.[[entity: The suit is the one your oldest Trick, Knack or Sleight names.]] ({charges} charges)',
  org_chart: 'Cards scored in its row or column replay once for each Sleight on the grid, this one included[[plus:, plus 1]].[[extra: {extra_pct}% chance of one more replay.]] ({charges} charges)',
  rule_evens: 'While it is on the grid, even-ranked cards (2, 4, 6, 8, 10) score +{focus} Focus[[credits: and {credits} credits]]. Play only. ({charges} charges)',
  rule_faces: 'While it is on the grid, face cards (J, Q, K) rewind the clock {seconds}s when scored. Each face card played spends a charge. Leaves the grid after {life}s. Play only.[[role: Preparing for role change.]] ({charges} charges)',
  floater: 'Each time it is drawn it becomes a random Sleight. The Sleight it becomes has unlimited charges. Each draw spends a charge. Upgrades apply to the Sleight it becomes. ({charges} charges)',
  slow_burn: '+{per} to your Focus Limit for every {seconds_per} seconds this sleight spends on the grid (max +{cap}).[[keep: Sell it to keep what it has earned.]]',
  recycler: 'Scoring the hand named on its face[[anywhere<1: next to this]] makes your next {free} swaps or discards free (no time or stock cost). Then it discards itself. ({charges} charges)',
  trickle_charge: 'Every time a Sleight spends a charge, {chance_pct}% chance to restore [[amount<2:a charge]][[amount>1:{amount} charges]] to a random Sleight on the grid[[two: and to another]].',
  perpetual_motion: 'Passive Sleights on the grid (the ones that work by being there) have a {chance_pct}% chance to get [[amount<2:a charge]][[amount>1:{amount} charges]] back each time a card replays[[time: or the clock is paused or rewound]].[[spend: Each time a Sleight spends a charge, {spend_pct}% chance it gets one back.]]',
  rule_faces_k: 'Face cards (J, Q, K) rewind the clock {seconds}s when scored.',
};
// {key} prints the raw value; {key_pct} prints it as a percentage, which is how
// every chance entity wants to read ("a 50% chance", not "a 0.5 chance").
// [[key:text]] keeps the text only while p[key] > 0; [[key>N:text]] only while
// p[key] > N, [[key<N:text]] only while p[key] < N (r624: a second replay chance
// that is 0 until improved, a plural). Inner [[ ]] resolve first, so a block
// may nest one level.
function fillDescTemplate(t, p) {
  const cond = (k, op, n) => { const v = p[k] || 0, lim = n == null ? 0 : +n; return op === '<' ? v < lim : v > lim; };
  const re = /\[\[(\w+)(?:([<>])(-?\d+(?:\.\d+)?))?:((?:[^\[\]]|\[(?!\[)|\](?!\]))*)\]\]/g;
  for (let i = 0; i < 3; i++) t = t.replace(re, (m, k, op, n, txt) => (cond(k, op || '>', n) ? txt : ''));
  return t.replace(/\{(\w+)\}/g, (m, k) => {
    if (k in p) return p[k];
    if (k.endsWith('_pctover')) { const b = k.slice(0, -8); if (b in p) return Math.round((p[b] - 1) * 100); }
    { const mx = /^(\w+)_x(\d)$/.exec(k); if (mx && mx[1] in p) return p[mx[1]] * +mx[2]; }   // r897: {focus_x2} = twice the number
    if (k.endsWith('_pct')) { const b = k.slice(0, -4); if (b in p) return Math.round(p[b] * 100); }
    return m;
  });
}
function applyBalDescriptions() {
  [typeof TRICK_POOL_ALL !== 'undefined' ? TRICK_POOL_ALL : TRICK_POOL, SLEIGHT_POOL, KNACK_POOL].forEach(pool => pool.forEach(e => {   // r831: every Trick row (a locked one can be owned)
    if (DESC_TEMPLATES[e.id] && BAL[e.id]) e.desc = fillDescTemplate(DESC_TEMPLATES[e.id], BAL[e.id]);
  }));
}
applyBalDescriptions();


// ══════════════════════════════════════════════════════════════════════════
// GLOBAL PRICE MULTIPLIER (r234)
//
// One knob over every credit SINK in the game, so the economy can be retuned
// (and un-retuned) without editing a dozen price tables. It is applied in two
// different ways depending on where the number lives:
//
//   - a plain `const` table (shop.js) is scaled ONCE at load, so everything
//     derived from it - sell values, the +5 limit step - scales with it for
//     free and cannot drift out of step with the buy price.
//   - anything read out of BAL is scaled at the READ SITE, because
//     applyEntityTiers() rewrites BAL in place from BAL_BASE whenever a tier
//     changes and would throw away a load-time edit.
//
// Persisted so a tuning session survives a reload. Set to 1 for the shipped
// pre-r234 economy.
// ══════════════════════════════════════════════════════════════════════════
let PRICE_MULT = parseFloat(localStorage.getItem('lethe.priceMult'));
if (!isFinite(PRICE_MULT) || PRICE_MULT <= 0) PRICE_MULT = 2;

// Scale one price. Always at least 1 - a sink that rounds to zero stops being a
// cost at all, which is a different game rather than a cheaper one.
function priceOf(n) {
  if (typeof n !== 'number' || !isFinite(n) || n <= 0) return n;
  return Math.max(1, Math.round(n * PRICE_MULT));
}

// Scale every numeric value of a price table in place.
function scalePriceTable(tbl) {
  for (const k in tbl) if (typeof tbl[k] === 'number') tbl[k] = priceOf(tbl[k]);
  return tbl;
}

function setPriceMult(v) {
  v = parseFloat(v);
  if (!isFinite(v) || v <= 0) return PRICE_MULT;
  localStorage.setItem('lethe.priceMult', String(v));
  PRICE_MULT = v;     // tables already scaled this session; takes full effect on reload
  return PRICE_MULT;
}
