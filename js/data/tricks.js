const TRICK_POOL = [
  // ── Runs ──
  { id:'overgrowth',     name:'Express Lane',             tier:'common',    desc:'Runs score +15 pips per card', tags:['pips','card','run','scores'] },
  { id:'long_road',      name:'Climb the Ladder',               tier:'common',    desc:'Runs score +10 mult per card', tags:['mult','card','run','scores'] },
  { id:'river_run',      name:'Baby Steps',             tier:'rare',      desc:'Runs add +1 Focus per card', tags:['focus','card','run'] },
  { id:'correct_run',    name:'Chain of Command',          tier:'rare',    desc:'Runs played in correct sequential order score one of the following: +80 pips, +20 mult, +10 Focus', tags:['pips','mult','focus','hand','run','scores','chance'] },
  { id:'tide_table',     name:'Growth curve',          tier:'epic',      desc:'Runs score ×1.5 mult, +×0.5 per Run scored this level', tags:['xmult','hand','run','scores'] },
  { id:'undertow',       name:'Better Bigger',            tier:'epic',      desc:'Runs score ×2 pips, +×0.5 per card beyond 3', tags:['xpips','hand','run','size','scores'] },
  { id:'high_water',     name:'One Twain',           tier:'epic',      desc:'Sets pause the clock for 1s for each Set played this level', tags:['time','hand','set'] },
  // ── Multiplier batch (r179) ──
  // ×pips and ×mult on triggers the pools had never covered: replays, a held clock,
  // credits, buffed cards on the grid, and the Focus level itself. Every one of them
  // reads in the PIPS or MULT chip, which a ×score never did.
  { id:'rerun',       name:'Rerun',       tier:'epic',   desc:'×1.4 pips each time a card is replayed', tags:['xpips','card','scores','replays'] },
  { id:'chorus',      name:'Sonic Logo',      tier:'epic',   desc:'×1.5 mult each time a card is replayed', tags:['xmult','card','scores','replays'] },
  { id:'deep_breath', name:'Deep Breath', tier:'rare',   desc:'Score ×2 pips while the clock is paused', tags:['xpips','hand','pause','scores'] },
  { id:'interest',    name:'Interest',    tier:'rare',   desc:'Score ×1 pips, +0.1 for every 10 credits you hold, up to ×3', tags:['xpips','hand','scores','held'] },
  { id:'portfolio',   name:'Portfolio',   tier:'epic',   desc:'Score ×1 mult, +×0.25 for every card on the grid with a buff', tags:['xmult','hand','buffed','scores'] },
  // ── Focus RATE batch (r180) - see focusRateMods() in js/focus-config.js ──
  { id:'overclock',     name:'Overclock',     tier:'epic', desc:'The Focus speed bonus is multiplied by 2.', tags:['focus','other'] },
  // ── Pairs / sets ──
  { id:'kindred',        name:'Esprit de Corps',               tier:'rare',    desc:'Sets score +20 mult per card in the largest set', tags:['mult','card','set','scores'] },
  { id:'double_bloom',   name:'Partnered',           tier:'epic',      desc:'Hands containing a pair (pair, 2 pair, full house) score ×2 mult', tags:['xmult','hand','set','scores','named'] },
  { id:'high_pair',      name:'Twynergy',           tier:'common',      desc:'Hands containing a pair and a 2 or 4 add +1 Focus per card', tags:['focus','card','set','rank','named'] },
  { id:'rare_bloom',     name:'Board of Directors',             tier:'epic',      desc:'Four of a Kind permanently buffs its 4 cards +20 pips each', tags:['deck','pips','hand','set','scaling','scores','named'] },
  { id:'full_house_streak', name:'Booked', tier:'epic',  desc:'Full Houses score +15 Focus', tags:['focus','hand','set'] },
  { id:'pair_pips',      name:'Joint Venture',          tier:'common',    desc:'Two Pair scores ×2 pips', tags:['xpips','hand','set','scores','named'] },
  { id:'two_pair_mult',  name:'Água mole, pedra dura',        tier:'epic',      desc:'Play 3 hands with a pair within 30s to add +14 Focus', tags:['focus','hand','set','clock','named'] },
  { id:'richter',        name:'Director\'s Cut',             tier:'epic',      desc:'Four of a Kind scores ×3 mult and +10 Focus', tags:['xmult','focus','hand','set','scores','named'] },
  { id:'eye_of_storm',   name:'Midlife Crisis',    tier:'epic',      desc:'Replay all non first or last cards 2x', tags:['replay','card','scores'] },
  { id:'ripple',         name:'关系',              tier:'rare',      desc:'Cards adjacent in rank to another card in the hand have a 66% chance to replay', tags:['replay','card','scores','chance','rank'] },
  // ── Flush / special hand types ──
  { id:'enriched',       name:'Enriched',            tier:'common',    desc:'Flushes score +100 pips', tags:['pips','hand','flush','scores'] },
  { id:'tidal_force',    name:'Vestir a Camisa',        tier:'common',    desc:'Flushes score +15 mult per card', tags:['mult','card','flush','scores'] },
  { id:'deluge',         name:'Company Time',              tier:'rare',      desc:'A 5-card Flush rewinds the clock 5s', tags:['time','hand','flush'] },
  { id:'summit',     name:'The Go-to Gal',   tier:'common', desc:'The highest-ranking card in each hand scores +(level x 2) pips.', tags:['pips','card','scores','scaling','rank'] },
  { id:'light_touch',    name:'Agile',              tier:'common',    desc:'2-card hands score +30 mult', tags:['mult','hand','size','scores'] },
  { id:'release_valve',  name:'Release Valve',       tier:'common',    desc:'Each time you hit your Focus Limit, gain +1 swap and +1 discard and lose 16 Focus.', tags:['stock','other','cost'] },
  { id:'heavy_hand',     name:'Full Load',           tier:'rare',      desc:'5-card hands score +20 pips per card', tags:['pips','card','size','scores'] },
  { id:'blackjack_bonus', name:'Blackjack',         tier:'legendary', desc:'If the face values of your cards total exactly 21, score ×5 pips', tags:['xpips','hand','rank','scores'] },
  // ── Rank-specific pips / mult ──
  { id:'first_light',    name:'Cash Cow',         tier:'common',    desc:'Aces score 31 pips', tags:['pips','card','rank','scores'] },
  { id:'wild_heart',     name:'Inspirato',           tier:'epic',      tags:['retrigger','card','rank','tricks'], desc:'When an Ace scores, prime your first and last Tricks' },
  { id:'face_value',     name:'Face Value',          tier:'common',    desc:'Face cards (J/Q/K) score +15 pips', tags:['pips','card','rank','scores'] },
  { id:'king_guard',     name:'Men of Means',       tier:'common',    desc:'Kings and Jacks score +8 pips and +8 mult', tags:['pips','mult','card','rank','scores'] },
  { id:'knave_power',    name:'Jackpot',              tier:'legendary', desc:'Score ×1.5 pips for each Jack on the grid', tags:['xpips','hand','rank','scores'] },
  { id:'humble_roots',   name:'Cogs and Counters', tier:'common',   desc:'Each rank 6 or lower card scores its rank ×3 pips', tags:['pips','card','rank','scores'] },
  { id:'before_the_tide', name:'The Grindset',             tier:'epic',      desc:'Each rank 5 or lower card scored adds its rank in Focus', tags:['focus','card','rank'] },
  { id:'royal_trio',     name:'Nepo, Baby',      tier:'epic',      desc:'A hand containing a King and one other Royal scores ×2 mult', tags:['xmult','hand','rank','scores'] },
  // ── Per-card pip bonuses ──
  { id:'rich_soil',      name:'Perk Package',           tier:'common',    desc:'All cards score +12 mult', tags:['mult','card','scores'] },
  { id:'first_fruits',   name:'First Impressions',        tier:'rare',      desc:'Each card in the first hand each level permanently gains +10 pips', tags:['deck','pips','card','scaling','scores','start'] },
  { id:'sapling',        name:'Sapling',             tier:'rare',      retired:true, desc:'Each level, 3 cards permanently gain +5 pips', tags:['deck','pips','other','level','scaling','scores'] },   // r624 (owner): out of the pool
  // ── Timing ──
  { id:'early_bird',     name:'Early Bird',          tier:'common',    desc:'Hands played in the first third of the level score +15 pips per card', tags:['pips','card','clock','scores'] },
  { id:'night_owl',      name:'Night Owl',           tier:'common',    desc:'Hands played in the last third of the level score +16 mult per card', tags:['mult','card','clock','scores'] },
  { id:'closing_time',   name:'Crunch',     tier:'common',    desc:'In the last third of a level, each scored card replays', tags:['replay','card','clock','scores'] },
  { id:'quick_draw',     name:'Quick Draw',          tier:'common',    desc:"Hands played within 3 seconds of the previous hand remove 25% of your Focus and add +1 to your Focus Limit (max +10). When max bonus is reached, +6 to sell value. If sold, keep half the bonus you've reached", tags:['focus','hand','clock','scaling','cost'] },
  { id:'patience_reward', name:'The Heron',          tier:'rare',      desc:'Adds mult equal to 3x the seconds passed since the last hand was played', tags:['mult','hand','clock','scores'] },
  { id:'first_play',     name:'Head Start',          tier:'rare',    desc:"The level's first hand adds +5 Focus; each hand after adds 1 less, down to 0", tags:['focus','hand'] },
  { id:'still_water',    name:'Eagle Eye',           tier:'rare',      desc:'Score +10 mult for every 5 seconds elapsed without using a swap', tags:['mult','hand','clock','scores'] },
  { id:'frozen_moment',  name:'The Falcon',          tier:'epic',      desc:'Hands played while the clock is paused add +10 Focus', tags:['focus','hand','pause'] },
  { id:'swift',          name:'The Swift',           tier:'rare',      desc:'+8 mult for every 10 seconds elapsed this level', tags:['mult','hand','clock','scores'] },
  { id:'cuckoo',         name:'The Cuckoo',          tier:'epic',      desc:'Every other hand pauses the clock for 1s for every 5 replays triggered this level', tags:['time','hand','replays'] },
  { id:'double_jeopardy', name:'Double Jeopardy',    tier:'epic',      desc:'2 cells are secretly marked at level start; the first time you score from those cells, pause the clock for 15s', tags:['time','card','position'] },
  { id:'woodpecker',     name:'The Woodpecker',      tier:'rare',      desc:'Marks a random cell every 30 seconds; a card scored from the marked cell replays 2x', tags:['replay','card','position','clock','scores'] },
  { id:'hummingbird',    name:'The Hummingbird',     tier:'rare',      desc:'Scales +3 mult every time the clock is paused or rewound this run', tags:['mult','hand','pause','scores','scaling'] },
  { id:'albatross',      name:'The Albatross',       tier:'rare',      desc:'+10 pips for every second the clock has spent paused this level', tags:['pips','hand','pause','scores'] },
  { id:'vulture',        name:'The Vulture',         tier:'epic',      retired:true, desc:'Cards discarded during a level’s first pause permanently gain a 3s pause (cannot stack from this source)', tags:['deck','time','card','discard','pause','scaling'] },
  // ── Clock-mark Tricks (fire as the round clock passes static timestamps) ──
  { id:'ticktock',       name:'Tick-Tock',           tier:'common',    tags:['focus','other','clock'],     desc:'Every time the clock ends in a 0, gain +4 Focus' },
  { id:'quarter_chime',  name:'Quarter Chime',       tier:'rare',      tags:['pips','hand','clock','scores'],      desc:'Every time the clock passes a multiple of 15s, your next hand scores +60 pips' },
  { id:'minute_hand',    name:'Minute Hand',         tier:'rare',      tags:['xmult','hand','clock','scores'],      desc:'Every time the clock passes a multiple of 30s, your next hand scores ×2 mult' },
  { id:'second_hand',    name:'Second Hand',         tier:'common',    tags:['pips','mult','hand','clock','scores','chance'],      desc:'Every time the clock passes a multiple of 10s, your next hand scores either +20 mult or +30 pips' },
  { id:'hourglass',      name:'Hourglass',           tier:'rare',      tags:['deck','replay','other','clock','scores','scaling','chance'], desc:'Each time the clock passes a 60s mark, there is a 50% chance to give a random card on the grid +1 replay (permanent buff)' },
  { id:'sediment',       name:'Seniority',            tier:'rare',      tags:['pips','hand','clock','scores'],      desc:'Scores +10 pips for every 10 seconds elapsed this level' },
  { id:'kingfisher',     name:'The Kingfisher',      tier:'rare',      tags:['mult','hand','pause','scores'],      desc:'+2 mult for every 2 seconds the clock has been paused or rewound this level' },
  { id:'magpie',         name:'Hyperphagia',       tier:'epic',      tags:['time','hand','held'],  desc:'Each hand rewinds the clock 1s for every 2 swaps + discards you hold' },
  { id:'mockingbird',    name:'Traveler',            tier:'rare',      retired:true, tags:['stock','hand','streak'],desc:'Every 4 hands you play without a same-type streak grants +1 swap' },
  { id:'starling',       name:'Type A',              tier:'rare',      tags:['stock','hand','streak'],desc:'Every 2nd hand of an unbroken streak grants +1 discard' },
  { id:'phoenix',        name:'The Phoenix',         tier:'legendary',    desc:'While the clock is paused, the Focus multiplier applies twice (hands that trigger a pause count)', tags:['focus','hand','pause','scores'] },
  // ── Streaks ──
  { id:'kindling',       name:'Tried and True',            tier:'common',    desc:'Same-hand streaks score +8 mult × the streak count', tags:['mult','hand','streak','scores'] },
  { id:'wildfire',       name:'加油',            tier:'rare',      desc:'Reaching a hand type streak of 3 adds +5 Focus, 6-streak +10, 9-streak +15, etc.', tags:['focus','hand','streak'] },
  { id:'echo_hand',      name:'Same Old',              tier:'common',    desc:'Same-hand streaks of 3 or more replay each card', tags:['replay','card','streak','scores'] },
  // ── Suit conditions ──
  { id:'club_double',    name:'Hard Labour',         tier:'legendary',    tags:['pips','card','suit','scores'], desc:'Each club scored this level adds more and more pips: doubles each time, starting at 1' },
  { id:'monochrome',     name:'Red Water Diamonds',      tier:'epic',      desc:'Hands containing exclusively hearts AND diamonds score +40 mult, grant +5 credits, and cost 10 seconds', tags:['mult','credits','hand','suit','scores','cost'] },
  { id:'full_color',     name:'DEI',             tier:'rare',      desc:'Hands with four unique suits score x1.25 mult per card', tags:['xmult','card','suit','scores'] },
  { id:'balanced_diet',  name:'Work-Life',             tier:'rare',    desc:'Hands with exactly 2 suits score +15 mult per card', tags:['mult','card','suit','scores'] },
  // ── Number magic ──
  { id:'lucky_sevens',   name:'Lucky Sevens',        tier:'rare',      desc:'+5 Focus for each 7 scored or discarded', tags:['focus','card','rank','discard'] },
  { id:'ninesong',       name:'Threepeat',           tier:'epic',      desc:"If the hand's pip total is divisible by 3, one of the following happens: rewind the clock 9s, +40 mult, +13 Focus, or all three", tags:['time','mult','focus','hand','scores','chance'] },
  { id:'prime_time',     name:'Prime Time',          tier:'rare',      desc:'Prime-ranked cards (A,2,3,5,7) score +29 pips', tags:['pips','card','rank','scores'] },
  { id:'even_score',     name:'Get Even',            tier:'common',    desc:'Even-ranked cards score +15 pips', tags:['pips','card','rank','scores'] },
  { id:'odd_squad',      name:'Odd One In',          tier:'rare',      desc:'Odd-ranked cards score +19 mult', tags:['mult','card','rank','scores'] },
  // ── Rank diversity ──
  { id:'number_crunch',  name:'Equal Opportunity',           tier:'rare',      desc:'Hands with 4+ different ranks score +18 mult per card', tags:['mult','card','rank','scores'] },
  // ── Position ──
  { id:'rowcol_triple_pips', name:'Right Place',     tier:'common',    tags:['pips','card','position','scores','line'], desc:'Cards scored in a marked row or column score +20 pips' },
  { id:'rowcol_mult',    name:'Power Line',          tier:'common',    tags:['mult','card','position','scores','line'], desc:'Cards scored in a marked row or column score +15 mult' },
  { id:'rowcol_retrigger', name:'Second Opinion',     tier:'rare',      tags:['replay','card','position','scores','chance','line'], desc:'Cards scored in a marked row or column have a 2 in 3 chance to replay' },
  { id:'perfect_timing', name:'Perfect Timing',      tier:'epic',      tags:['replay','card','position','scores','line'], desc:'Cards scored in a marked row or column replay once' },
  { id:'right_time',     name:'Right Time',          tier:'rare',      tags:['time','card','position','line'], desc:'Cards scored in a marked row or column pause the clock for 2s' },
  { id:'study_hall',     name:'Study Hall',          tier:'rare',      tags:['focus','card'], desc:'Every 2 cards scored adds +2 Focus' },
  { id:'rowcol_perm_double', name:'Matrix Management',        tier:'epic',      tags:['deck','mult','card','position','scaling','scores'], desc:'Cards scored at the intersection of a row effect and a column effect permanently gain +6 mult' },
  { id:'shape_square',   name:'Hands of Blue',       tier:'rare',      tags:['mult','focus','hand','position','scores'], desc:'A 2×2 shaped hand scores +24 mult and adds +16 Focus' },
  { id:'shape_cross',    name:'Crossroads',          tier:'rare',      tags:['mult','focus','hand','position','size','scores'], desc:'A 5 card + shaped hand adds +25 Focus and +25 mult' },
  { id:'shape_line',     name:'Straight Shot',       tier:'rare',      tags:['mult','hand','position','size','scores'], desc:"5-card hands played in a straight line add every card's pip value (including buffs) to mult" },
  { id:'corner_retrigger', name:'Cornered',          tier:'rare',      tags:['xpips','card','position','clock','scores'], desc:'Corner cards score ×pips equal to the whole minutes left on the clock' },
  { id:'two_corners',    name:'Ornery',              tier:'epic',      tags:['xmult','card','position','scores'], desc:'Corner cards score ×1.75 mult' },
  { id:'edge_pips',      name:'On the Edge',         tier:'common',    tags:['pips','card','position','scores'], desc:'Cards scored on an edge score +15 pips' },
  { id:'wide_span_mult', name:'Inclusive',           tier:'rare',      tags:['mult','hand','position','scores'], desc:'Hands spanning the full width or height of the grid score +50 mult' },
  { id:'column_rush',    name:'Stand Up',            tier:'common',    retired:true, desc:'Hands with cards from only one column score +5 mult per card', tags:['mult','card','position','scores'] },
  { id:'row_power',      name:'Lie Down',            tier:'rare',    desc:'Hands with cards from only one row score +20 mult per card', tags:['mult','card','position','scores'] },
  // ── New position tricks (owner batch) ──
  { id:'groove',         name:'Groove',              tier:'rare',      tags:['focus','hand','position','line'], desc:'This trick scales +1 Focus for every 2 cards scored from a marked row or column. Resets each level.' },
  { id:'assembly_line',  name:'Assembly Line',       tier:'epic',      tags:['mult','card','position','scores','line'],  desc:'Cards scored in a marked row or column score +2 mult for every card played from that line last level (+1 in Flow, counting the last quarter)' },
  // ── r646 line Tricks (owner): a marked line, x pips / x mult / a forced fire / a prime / credits, a second line at the 5th improvement ──
  { id:'line_xpips',     name:'Live Wire',           tier:'epic',      tags:['xpips','card','position','scores','line'], desc:'Cards scored in a marked row or column score ×1.25 pips' },
  { id:'line_xmult',     name:'High Voltage',        tier:'epic',      tags:['xmult','card','position','scores','line'], desc:'Cards scored in a marked row or column score ×1.5 mult' },
  { id:'obligatory',     name:'Obligatory',          tier:'epic',      tags:['retrigger','card','position','tricks','chance','line'], desc:"Cards scored in a marked row or column have a 25% chance to force-trigger the Trick in the tray slot of that line's number" },
  { id:'suggestive',     name:'根回し',          tier:'epic',      tags:['retrigger','card','position','tricks','chance','line'], desc:"Cards scored in a marked row or column have a 35% chance to prime the Trick in the tray slot of that line's number" },
  { id:'coin_sword',     name:'Coin and the Sword',  tier:'rare',      tags:['credits','mult','card','position','chance','scores','line'], desc:'Cards scored in a marked row or column have a 10% chance to pay credits equal to the hand size and a 20% chance to score mult equal to 25% of your credits' },
  // ── r646 INSEPARABLE (js/inseparable.js): two owned Tricks fuse into one. Never offered; fused: true. ──
  { id:'lie_up',         name:'Lie Up',              tier:'epic',      fused:true, tags:['pips','mult','card','position','scores'], desc:'Hands whose shape bends no more than once score +15 pips and +15 mult per card' },
  // r651 (owner): 21 more. `acts` = the fused Trick stands in for both parts (hasTrick, their BAL row through TB(), their line); the rest have their own scoring.
  { id:'well_adjusted',  name:'Well Adjusted',       tier:'rare',      fused:true, tags:['pips','mult','hand','scores'], desc:'Every hand scores +20 pips and +20 mult' },
  { id:'right_place_time', name:'Right Place & Time', tier:'epic',     fused:true, acts:['rowcol_triple_pips','right_time'], tags:['pips','time','card','position','scores','line'], desc:'Cards scored in a marked row or column score +20 pips and pause the clock for 2s' },
  { id:'short_circuit',  name:'Short Circuit',       tier:'epic',      fused:true, acts:['rowcol_mult','line_xpips'], tags:['mult','xpips','card','position','scores','line'], desc:'Cards scored in a marked row or column score +15 mult and ×1.25 pips' },
  { id:'advanced_interrogation', name:'Advanced Interrogation', tier:'epic', fused:true, acts:['line_xmult','obligatory'], tags:['xmult','retrigger','card','position','tricks','chance','scores','line'], desc:"Cards scored in a marked row or column score ×1.5 mult and have a 25% chance to force-trigger the Trick in the tray slot of that line's number" },
  { id:'love_of_money',  name:'Love of Money',       tier:'epic',      fused:true, acts:['obsessed','interest'], tags:['xmult','xpips','card','suit','held','scores'], desc:'Each heart applies x mult equal to 1 + (credits / 100); score ×1 pips, +0.1 for every 10 credits you hold, up to ×3' },
  { id:'penny_perfect',  name:'Penny Perfect',       tier:'epic',      fused:true, retired:true, tags:['pips','mult','hand','discard','scaling','scores'], desc:'Every 9 cards discarded or played permanently adds +5 pips and +3 mult to this trick' },
  { id:'to_the_clouds',  name:'To the Clouds',       tier:'epic',      fused:true, acts:['tens_mult','nines_mult'], tags:['deck','mult','hand','rank','discard','scores','scaling','cost'], desc:'Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. Scales +3 more mult every time you discard or play a 9. When no 9s are left, this trick deletes itself' },
  { id:'cornery',        name:'Cornery',             tier:'epic',      fused:true, acts:['two_corners','corner_retrigger'], tags:['xmult','xpips','card','position','clock','scores'], desc:'Corner cards score ×2 mult and ×pips equal to the whole minutes left on the clock' },
  { id:'hurricane',      name:'Hurricane',           tier:'epic',      fused:true, acts:['overgrowth','long_road'], tags:['pips','mult','card','run','scores'], desc:'Runs score +20 pips and +10 mult per card' },
  { id:'riptide',        name:'Riptide',             tier:'epic',      fused:true, acts:['tide_table','undertow'], tags:['xmult','xpips','hand','run','scores'], desc:'Runs score ×1.25 mult, +×0.5 per Run scored this level, and ×2 pips, +×0.5 per card beyond 3' },
  { id:'encore_bang',    name:'Encore!',             tier:'epic',      fused:true, acts:['rerun','chorus'], tags:['xpips','xmult','card','replays','scores'], desc:'×1.25 pips and ×1.5 mult each time a card is replayed' },
  { id:'lidar',          name:'Lidar',               tier:'epic',      fused:true, acts:['rowcol_retrigger','perfect_timing'], tags:['replay','card','position','chance','scores','line'], desc:'Cards scored in a marked row or column replay once, with a 67% chance of a second replay' },
  { id:'erosion',        name:'Erosion',             tier:'epic',      fused:true, acts:['swift','sediment'], tags:['mult','pips','hand','clock','scores'], desc:'+6 mult and +10 pips for every 10 seconds elapsed this level' },
  { id:'seabird',        name:'Seabird',             tier:'epic',      fused:true, acts:['albatross','kingfisher'], tags:['pips','mult','hand','pause','scores'], desc:'+10 pips for every second the clock has spent paused this level, and +8 mult for every 2 seconds paused or rewound' },
  { id:'flood',          name:'Flood',               tier:'epic',      fused:true, acts:['dam_holding','high_water'], tags:['time','hand','run','set'], desc:'Runs pause the clock for 3s; Sets pause the clock for 1s for each Set played this level' },
  { id:'relativity',     name:'Relativity',          tier:'epic',      fused:true, acts:['hourglass','sands_of_time'], tags:['pips','replay','hand','clock','chance','scores'], desc:'Score +pips equal to time remaining ÷ 2; each time the clock passes a 60s mark, 50% chance a random card on the grid gains +1 replay' },
  { id:'men_of_means',   name:'Old Money',        tier:'epic',      fused:true, tags:['pips','mult','card','rank','scores'], desc:'Face cards (J/Q/K) score +30 pips and +20 mult' },
  { id:'omega_prime',    name:'OmegaPrime',          tier:'epic',      fused:true, acts:['prime_time','prime_times'], tags:['pips','retrigger','card','rank','tricks','scores'], desc:'Prime-ranked cards (A,2,3,5,7) score +29 pips and prime your leftmost Trick' },
  { id:'stranger_still', name:'Stranger Still',      tier:'epic',      fused:true, acts:['odd_squad','what_odds'], tags:['mult','xmult','card','rank','scores'], desc:'Odd-ranked cards score +7 mult, then x1.7 mult' },
  { id:'can_even',       name:'Can Even',            tier:'epic',      fused:true, acts:['even_score','even_better'], tags:['pips','xpips','card','rank','chance','scores'], desc:'Even-ranked cards score +16 pips and have a 66% chance to score x2.25 pips' },
  { id:'natural_20',     name:'Natural 20',          tier:'epic',      fused:true, acts:['sixes_perm','two_d20'], tags:['deck','pips','mult','card','rank','scaling','scores','chance'], desc:'Each 4, 6, 8, 10 and Queen scores a random +1–20 pips and +1–20 mult, each plus a random 1–6. Every 6th card scored permanently gains a random +6–18 pips or mult, and every 20th a random +1–20' },   // r880: D6 + 2d20
  { id:'inferno',        name:'Inferno',             tier:'epic',      fused:true, acts:['kindling','wildfire'], tags:['mult','focus','hand','streak','scores'], desc:'Same-hand streaks score +8 mult × the streak count; reaching a streak of 3 adds +5 Focus, 6-streak +10, 9-streak +15, etc.' },
  { id:'serenity',       name:'Serenity',            tier:'epic',      fused:true, tags:['mult','focus','hand','position','scores'], desc:'A hand that is not a straight line scores +50 mult and adds +25 Focus' },
  { id:'working_class',  name:'Working Class',       tier:'epic',      fused:true, acts:['club_double','landfill'], tags:['pips','mult','card','suit','discard','swap','scaling','scores'], desc:'Each club scored this level adds more and more pips: doubles each time, starting at 1; score +4 mult for every swapped or discarded card this game' },
  { id:'overtime',       name:'Overtime',            tier:'rare',      tags:['time','hand','position','line'],  desc:'Every hand rewinds the clock 1s for every 5 cards you have scored from its marked row or column this level. The count resets each level.' },
  { id:'feng_shui',      name:'Feng Shui',           tier:'epic',      tags:['pips','hand','position','scores','scaling'],  desc:'Scales +3 pips every time you score a hand with a row or column effect' },
  { id:'clean_sweep',    name:'Clean Sweep',         tier:'rare',      tags:['focus','credits','hand','position'],           desc:'Use every cell of any row or column within two hands to add +8 Focus and +4 credits' },
  // ── Level scaling ──
  // r676 (owner; CHALLENGE_REWARDS.md section 7): becomes a random Trick each round (js/changing.js). Working name.
  { id:'changeling',     name:'Temp',                tier:'epic',    desc:'At the start of each level, becomes a random Trick of any rarity. Upgrades apply to the Trick it becomes.', tags:['other','chance','start'] },
  // r722: the money and selling Tricks (MONEY_AND_SELLING.md, owner). Descriptions from DESC_TEMPLATES.
  { id:'small_change',     name:'Small Change',     tier:'common', desc:'', tags:['credits','card','rank'] },
  { id:'gold_standard',    name:'Gold Standard',    tier:'common', desc:'', tags:['pips','card','suit','held','scores'] },
  { id:'bonus_structure',  name:'Bonus Structure',  tier:'rare',   desc:'', tags:['credits','other','level'] },
  { id:'expense_account',  name:'Expense Account',  tier:'epic',   desc:'', tags:['mult','hand','scores','scaling'] },
  { id:'insurance_policy', name:'Insurance Policy', tier:'epic',   desc:'', tags:['replay','card','scores','chance','held'] },
  { id:'fire_sale',        name:'Firesale',         tier:'rare',   desc:'Scales +0.25 mult for every credit lost or spent.', tags:['mult','hand','shop','scores','scaling'] },
  { id:'trade_in',         name:'Trade In',         tier:'rare',   retired:true, desc:'A Sleight since r897.', tags:['tricks','other','shop','cost'] },
  { id:'four_oh_one',      name:'401',              tier:'rare',   desc:'Scales ×0.2 mult or ×0.2 pips, at random, every time you sell a Trick, Knack or Sleight.', tags:['xmult','xpips','hand','shop','scores','scaling'] },
  { id:'middle_man',     name:'Middle Man',          tier:'rare',    desc:'Scales +3 mult every time you gain or lose credits during play', tags:['mult','hand','scores','scaling'] },
  { id:'rising_tide',    name:'inflation',         tier:'rare',    desc:'Scales +5 mult x the quarter every time you pass a level', tags:['mult','hand','level','scores','scaling'] },
  // ── Accumulating ──
  // r913 (owner): starts high, drops for good on every hand under the Hand Limit (fullEffortShort, js/trick-fx/hand-x.js). Working name.
  { id:'full_effort',    name:'Giving 110%',         tier:'epic',      desc:'Hands score x3 mult. Drops x0.25 every time you play a hand with fewer cards than your Hand Limit, never under x1', tags:['xmult','hand','size','scores'] },
  { id:'compound_mult',  name:'Compound',            tier:'common',    desc:'Scales +0.4 mult every time you play a hand', tags:['mult','hand','scores','scaling'] },
  { id:'acorns',         name:'Pé-de-Meia',              tier:'rare',      tags:['focus','hand','scaling'], desc:'Scales +0.025 Focus every time a card scores, starting at +0; adds its whole-number Focus each hand' },
  { id:'plan_ahead',     name:'Plan Ahead',          tier:'rare',      tags:['focus','hand'], desc:'Every 3rd hand adds Focus equal to 2x your average hands per level' },
  { id:'fives_discard',  name:'Nickel Saved',        tier:'rare',      tags:['pips','hand','rank','discard','scores','scaling'], desc:'Scales +5 pips every time you discard or play a 5' },
  { id:'nines_mult',     name:'Cloud Nine',          tier:'epic',      tags:['deck','mult','hand','rank','scores','scaling','cost'], desc:'Scales +9 mult every time a 9 scores, then destroys that card. When acquired, adds 9 9s to your deck. When no 9s are left, this trick deletes itself' },
  { id:'tens_mult',      name:'To The Nines',        tier:'rare',      tags:['mult','hand','rank','discard','scores','scaling'], desc:'Scales +3 mult every time you discard or play a 9' },
  { id:'sixes_perm',     name:'D6',                  tier:'epic',      tags:['deck','pips','mult','card','scaling','scores','chance'], desc:'Every 6th card scored permanently gains a random +6–18 pips or mult' },
  { id:'two_d20',        name:'2d20',                tier:'rare',      tags:['pips','mult','card','rank','scores','chance'], desc:'Each 4, 6, 8, 10 and Queen scores a random +1–20 pips and +1–20 mult' },   // r880 (owner)
  { id:'fours_perm',     name:'Middle Management',   tier:'common',    tags:['deck','pips','card','size','scaling','scores'], desc:'4-card hands permanently give the 4th card +16 pips' },
  { id:'twos_retrigger', name:'Double Take',         tier:'rare',      tags:['retrigger','card','rank','tricks'], desc:'Each 2 scored force triggers your rightmost Trick (other than this one)' },
  { id:'prime_times',    name:'Prime Times',         tier:'rare',      tags:['retrigger','card','rank','tricks'], desc:'Scoring prime-ranked cards (A,2,3,5,7) primes your leftmost Trick' },
  { id:'eights_retrigger', name:'Sideways Infinity', tier:'rare',   tags:['replay','card','rank','scores'], desc:'Each scored 8 replays once for each other 8 in the hand' },
  { id:'queens_upgrade', name:'Royal Favour',        tier:'epic',      tags:['deck','card','rank','position','clock','scaling','cost'], desc:"Scoring a card adjacent to a Queen permanently increases that card's rank (after it scores). Queens are automatically discarded after they've been on the grid for 30 seconds" },
  { id:'aces_absorb',    name:'Aceimilation',          tier:'legendary', tags:['deck','card','rank','scaling','chance','cost'], desc:'When an Ace scores, 50% chance to permanently remove one random unscoring card and add its buffs to the Ace (once per hand)' },
  { id:'monopoly',       name:'Monopoly',            tier:'legendary', tags:['deck','card','rank','position','scaling','cost'], modes:['spectrum'], desc:'When a 15 or a 20 scores, one random adjacent card is forgotten and its bonuses added to it (once per hand)' },
  // ── Situational pip ──
  { id:'sands_of_time',  name:'El Tiempo es Oro',       tier:'rare',      desc:'Score +pips equal to time remaining ÷ 2', tags:['pips','hand','clock','scores'] },
  { id:'discard_pips',   name:'Waste Specialist',             tier:'common',    tags:['mult','hand','discard','scores'], desc:'+4 mult per card discarded this level' },
  { id:'spade_flood',    name:'In the Black',         tier:'rare',      tags:['pips','hand','suit','clock','scores'], desc:'All-Spade hands add the remaining level time as pips' },
  { id:'mirror',         name:'Mirror',              tier:'rare',      tags:['retrigger','hand','tricks'], desc:'Tap to tilt left or right; mimics the effect of the Trick it reflects.' },
  // ── Diverse conditions ──
  { id:'combo_score',    name:'Hybrid Approach',         tier:'common',    desc:'+8 mult for every distinct hand type played this level', tags:['mult','hand','scores'] },
  { id:'move_as_one',    name:'Move as One',         tier:'epic',      retired:true, tags:['retrigger','hand','tricks'], desc:'If 2+ of your Tricks share a keyword, a random Trick sharing that keyword scores its effect a second time each time all of them are triggered' },
  // ── Reward-grid meta (r128) ──
  { id:'more_better',    name:'More Better',         tier:'rare',      tags:['mult','hand','reward','scores','scaling'], desc:'Scales +12 mult every time you select 3+ tiles on a Balance Sheet' },
  { id:'rain_check',     name:'Rain Check',          tier:'epic',      retired:true, tags:['time','other','reward'],           desc:'Skipping a reward: the next level starts with +30s (in Flow, rewind the clock 30s)' },
  // ── Time / position (r128) ──
  { id:'temporal_rift',  name:'Temporal Rift',       tier:'epic',      tags:['retrigger','card','position','tricks'], desc:'A card scored where a row and column effect intersect force triggers the Trick in position 3' },
  // ── Risk / negative-tile scaling (r129) ──
  { id:'wild_side',      name:'Wild Side',           tier:'common',      tags:['mult','hand','reward','scores','scaling'],    desc:'Scales +6 mult every time you take a negative reward tile' },
  { id:'wait_for_it',    name:'Wait For Iiiit',      tier:'epic',      retired:true, tags:['replay','card','reward','level','scores','scaling','chance'],  desc:'Each negative reward tile taken this run gives every scored card a +3% chance to replay. In Flow: each level-up that pays a single reward gives +5% instead, Luck aside' },
  // ── Focus ──
  { id:'meditation',     name:'Meditation',          tier:'rare',    retired:true, tags:['focus','other'], desc:'Focus decays 2 seconds slower' },
  { id:'tunnel_vision',  name:'Tunnel Vision',       tier:'common',    tags:['focus','other','start'], desc:'Start each level with 10 Focus' },
  { id:'first_wind',     name:'First Wind',          tier:'common',    tags:['focus','other','clock'], desc:'Focus does not decay for the first 45 seconds of a level' },
  { id:'rhythm',         name:'Rhythm',              tier:'common',    retired:true, tags:['focus','hand'], desc:'Each hand played adds 2 additional Focus' },
  { id:'cull',           name:'Downsizing',                tier:'common',    tags:['focus','other','discard','swap'], desc:'Discarding or swapping adds +2 Focus per 2 remaining swaps and discards' },
  { id:'expanse',        name:'Expansion',             tier:'common',    tags:['focus','other','scaling','cost'], desc:"Each time you hit your Focus Limit, increase it by 1 (max +10), then lose half your Focus. When max bonus is reached, +6 to sell value. If sold, keep half the bonus you've reached" },
  { id:'kaleidoscope',   name:'Kaleidoscope',        tier:'epic',      tags:['focus','hand','suit','scores'], desc:'Apply the Focus multiplier a number of times equal to the number of suits in the hand' },
  { id:'flow_state',     name:'Flow State',          tier:'rare',      tags:['pips','card','scores','held'], desc:'While focus is ×1.5 or higher, score +20 pips per card' },
  { id:'hyper_focus',    name:'Hyper Focus',         tier:'rare',      tags:['focus','hand','scores','held'], desc:'While your Focus is over 50% of its limit, the Focus multiplier applies a second time' },
  // ── Legendary ──
  { id:'heartwood',      name:'UVP',           tier:'epic',      desc:'When scored, the center-most card gains +10 pips & +10 mult', tags:['deck','pips','mult','card','position','scaling','scores'] },
  // ── Combo batch (r83): payoffs / sleight-charge synergies ──
  { id:'landfill',       name:'Paper Trail',            tier:'epic',    tags:['mult','card','discard','swap','scores'],  desc:'Score +1 mult for every swapped or discarded card this game' },
  { id:'old_growth',     name:'Equity Experience',          tier:'legendary',      tags:['mult','card','scores'],  desc:'Cards add their pip value to mult' },
  { id:'magician',       name:'Magician',            tier:'common',      tags:['pips','mult','hand','sleights','scores'],  desc:'+50 pips if you own no Sleights, or +6 mult for each Sleight you own' },
  { id:'stand_up',       name:'Stand-Up',            tier:'rare',      tags:['mult','card','position','scores'],  desc:'Hands with cards from only one column score +20 mult per card' },
  { id:'scalper',        name:'Scalper',             tier:'rare',      tags:['xmult','hand','sleights','scores'],  desc:'Score ×1 mult, +×0.25 per charge your Sleights are missing' },
  // ── 5-card-hand family (r103) ──
  { id:'five_stack',     name:'Five Stack',          tier:'legendary',    tags:['pips','mult','focus','card','size','scores'], desc:'Each card in a 5-card hand scores +25 pips, +20 mult, and +1 Focus' },
  { id:'little_guys',    name:'the little guys',     tier:'rare',      tags:['focus','hand','size','rank','scaling'],           desc:'A 5-card hand with no face cards increases your Focus Limit by 1 (max +15)' },
  { id:'five_fodder',    name:'Five for Fodder',     tier:'common',    retired:true, tags:['credits','other','discard'], desc:'Discarding a valid hand grants the hand size in credits' },
  { id:'five_second',    name:'Five Second Rule',    tier:'rare',      tags:['time','hand','size'],            desc:'5-card hands pause the clock for 5s' },
  // ── Focus-capacity & generation (r104) ──
  { id:'life_lessons',   name:'Life Lessons',        tier:'rare',      retired:true, tags:['focus','other','level','scaling'],           desc:'Each level you complete increases your Focus Limit by 1' },
  { id:'wellspring',     name:'生きがい',          tier:'common',      tags:['mult','hand','scores','scaling'], desc:'Scales +1 mult for every 10 Focus made this run' },
  // ── 3-card-hand family (r113) ──
  { id:'third_down',     name:'3rd Down',            tier:'rare',      tags:['focus','hand','size'],           desc:'3-card hands add +5 Focus' },
  { id:'ready_set_go',   name:'Ready, Set, Go',      tier:'common',    tags:['mult','hand','size','rank','scores'],            desc:'A 3-card hand containing a 3, 6 or 9 scores +18 mult' },
  { id:'third_charm',    name:"3rd Time's a Charm",  tier:'rare',      tags:['replay','card','scores'],          desc:'The 3rd card of a hand replays 2x' },
  // ── 4-card-hand family (r123) ──
  { id:'four_eyes',      name:'Four Eyes',           tier:'common',    tags:['mult','hand','size','scores'],            desc:'4-card hands score +24 mult' },
  { id:'four_by_four',   name:'4x4',                 tier:'common',    retired:true, tags:['pips','card','position','scores','line'], desc:'Cards scored in the 4th and 6th columns score +24 pips' },
  { id:'four_horseman',  name:'Four Times a Zombie',      tier:'epic',      tags:['pips','mult','focus','time','hand','size','scores','chance'], desc:'4-card hands grant a random bonus: +40 pips, +40 mult, +13 Focus, or pause the clock for 8s' },
  { id:'wait_four_it',   name:'Wait Four It',        tier:'rare',      tags:['deck','time','card','size','scaling'],            desc:'4-card hands permanently buff their 4th card with a 2s pause (cannot stack from this source)' },
  // ── Set add-ons (r124) ──
  { id:'undue_influence', name:'Undue Influence',    tier:'epic',      tags:['credits','hand','set','rank'],   desc:'A Set containing a face card grants credits equal to the number of Set hands you have played this level' },
  { id:'encore',          name:'Cringe On',             tier:'common',      tags:['replay','card','set','rank','scores'],    desc:'Odd-ranked cards in a set replay once' },
  { id:'shaky_foundation',name:'Semi-Dependable',   tier:'common',    tags:['mult','hand','set','scores'],      desc:'Every other Set scores +18 mult' },
  // ── r359: the 9.23 sheet's new Tricks ──
  { id:'obsessed',        name:'Obsessed',           tier:'legendary', tags:['xmult','card','suit','scores','held'], desc:'Each heart applies x mult equal to 1 + (credits / 100). 50 credits = x1.5' },
  { id:'buried_treasure', name:'Buried Treasure',    tier:'legendary', tags:['credits','card','suit','chance','held'], desc:'Each scored diamond has a chance equal to half your Luck to apply x1.25 to your credits' },
  { id:'relentless',      name:'Relentless',         tier:'legendary', tags:['xmult','card','suit','scores','scaling'], desc:'Scales +x0.1 mult every time a spade scores. That amount drops by 0.01 for each spade scored, never under 0.01, and resets to x0.1 each new level (replays count). Each spade scores x mult equal to the total' },
  { id:'patient_rulers',  name:'True Leader',     tier:'epic',      tags:['xmult','card','rank','pause','scores'],   desc:'If you have paused or rewound the clock this level, face cards score x1.5 mult' },
  { id:'even_better',     name:'Even Better',        tier:'epic',      tags:['xpips','card','rank','scores','chance'],   desc:'Even-ranked cards have a 66% chance to score x2.25 pips' },
  { id:'what_odds',       name:'Never Tell Me',  tier:'epic',      tags:['xmult','card','rank','scores'],          desc:'Odd-ranked cards score x1.7 mult' },
  { id:'critical',        name:'Corporate Culture',           tier:'epic',      tags:['xmult','hand','flush','scores'],          desc:'Flush type hands score x3.5 mult' },
  { id:'twinners',        name:'Twinners',           tier:'epic',      tags:['xpips','hand','set','scores'],            desc:'Set type hands score x2 pips' },
  { id:'feelin_lucky',    name:'Feelin Lucky',       tier:'epic',      tags:['xmult','card','rank','scores','chance','cost'],   desc:'Five randomly rolled ranks score x1.5 mult. Trying to sell this costs 30% of your credits and rerolls the ranks instead - 3 times, then it really sells' },
  { id:'marathon',        name:'Marathon',           tier:'epic',      tags:['focus','hand','run','scores'],           desc:'Run type hands apply the Focus multiplier 1 extra time(s)' },
  // r802 (owner): unlocked by a won run of the Agentic protocol (js/agentic.js; TRICK_UNLOCKS `pwin:agentic`).
  { id:'employee_month',  name:'Employee of the Month', tier:'epic',   tags:['focus','hand','streak','scores'],        desc:'Every hand played in a row with no swap or discard applies the Focus multiplier one more time: the 2nd hand twice, the 3rd 3 times, and so on. Starts over each level.' },
  // ── Run add-ons (r124) ──
  { id:'dam_holding',    name:'Please Hold',        tier:'rare',      tags:['time','hand','run'],            desc:'Runs pause the clock for 3s' },
  { id:'wave_amp',       name:'Upswing',  tier:'common',    tags:['pips','hand','run','streak','scores'],   desc:'Consecutively played Runs score +15 pips × the streak count' },
  // r723: the horsemen's Trick (js/horsemen.js). Last in the list on purpose: the golden test seeds a case by its place here.
  { id:'severance_package', name:'Severance Package', tier:'legendary', desc:'Double-tap a curse card or a stone: spend 1 swap and 1 discard to discard it.', tags:['board','other','swap','discard','cost'] },
];

// ── Trick category → emoji ──
// One emoji per effect category (mirrors the section groupings in TRICK_POOL).
// Used on the reward-pick and shop cards so each Trick shows emoji + name, with
// the full description reserved for the tooltip. The emoji picks the Trick's
// pixel icon (tools/icons/manifest.js). r604 (owner): a theme in the NAME wins
// over the effect, so every bird is a bird and the Three / Four / Five Tricks
// wear their number; a Trick in no row falls back to the white sparkles.
const TRICK_CATEGORIES = [
  { emoji:'🪜', ids:['overgrowth','long_road','river_run','correct_run','tide_table','undertow','dam_holding','wave_amp'] }, // Runs
  { emoji:'👯', ids:['kindred','double_bloom','high_pair','rare_bloom','full_house_streak','pair_pips','two_pair_mult','richter','undue_influence','encore','shaky_foundation'] }, // Pairs / sets
  { emoji:'🎴', ids:['enriched','tidal_force','deluge','light_touch','heavy_hand','blackjack_bonus'] }, // Flush / special hands
  { emoji:'👑', ids:['face_value','king_guard','knave_power','royal_trio','queens_upgrade'] }, // Rank-specific
  { emoji:'🌱', ids:['rich_soil','first_fruits','sapling','old_growth'] }, // Per-card pips
  { emoji:'⏱️', ids:['closing_time','quick_draw','steady_pace','momentum','first_play','frozen_moment','ticktock','quarter_chime','minute_hand','second_hand','hourglass','sediment','magpie','mockingbird','rain_check','deep_breath'] }, // Timing
  { emoji:'🔥', ids:['kindling','wildfire','echo_hand','hot_streak','rerun','chorus','inferno','encore_bang','starling'] }, // Streaks
  { emoji:'🎨', ids:['club_double','monochrome','full_color','balanced_diet'] }, // Suit conditions
  { emoji:'🔢', ids:['ninesong','prime_time','even_score','odd_squad','prime_times'] }, // Number magic
  { emoji:'🌈', ids:['number_crunch'] }, // Rank diversity
  { emoji:'⚗️', ids:['well_adjusted','love_of_money','penny_perfect','to_the_clouds','cornery','hurricane','riptide','erosion','seabird','flood','relativity','men_of_means','omega_prime','stranger_still','can_even','working_class','natural_20'] }, // r651: the rest of the fused Tricks (their tiles draw both parts' icons, js/inseparable.js)
  { emoji:'📍', ids:['rowcol_triple_pips','rowcol_mult','rowcol_retrigger','perfect_timing','right_time','rowcol_perm_double','shape_square','shape_cross','shape_line','corner_retrigger','two_corners','edge_pips','wide_span_mult','column_rush','row_power','groove','assembly_line','overtime','feng_shui','clean_sweep','temporal_rift','stand_up','double_jeopardy','line_xpips','line_xmult','obligatory','suggestive','coin_sword','lie_up','right_place_time','short_circuit','advanced_interrogation','lidar','serenity'] }, // Position
  { emoji:'📈', ids:['rising_tide'] }, // Level scaling
  { emoji:'🪙', ids:['small_change','gold_standard'] }, // r722 money
  { emoji:'💵', ids:['bonus_structure'] },
  { emoji:'🧾', ids:['expense_account'] },
  { emoji:'🛡️', ids:['insurance_policy'] },
  { emoji:'💸', ids:['fire_sale'] },
  { emoji:'🔄', ids:['trade_in'] },
  { emoji:'🏦', ids:['four_oh_one'] },
  { emoji:'🧮', ids:['middle_man','interest','portfolio','compound_mult','acorns','fives_discard'] }, // Accumulating
  { emoji:'🎲', ids:['sixes_perm'] }, // Situational pip
  { emoji:'⏳', ids:['sands_of_time'] }, // r880 (owner): time, not a die
  { emoji:'🔮', ids:['two_d20'] }, // r880: a twenty-sided die
  { emoji:'🔀', ids:['combo_score','move_as_one'] }, // Diverse conditions
  { emoji:'🎯', ids:['study_hall','meditation','tunnel_vision','first_wind','rhythm','cull','expanse','kaleidoscope','flow_state','hyper_focus','overclock','release_valve','life_lessons','wellspring'] }, // Focus
  { emoji:'⭐', ids:['heartwood'] }, // Legendary misc
  { emoji:'🏆', ids:['employee_month'] }, // r802: the name's theme (an award); the Trophy Case knack's trophy
  { emoji:'💎', ids:['full_effort','obsessed','buried_treasure','relentless','patient_rulers','even_better','what_odds','critical','twinners','marathon','feelin_lucky'] }, // r359 multipliers
  { emoji:'🐦', ids:['swift','cuckoo','woodpecker','hummingbird','albatross','vulture','phoenix','early_bird','night_owl','patience_reward','still_water','kingfisher'] }, // Birds (by name)
  { emoji:'3️⃣', ids:['third_down','ready_set_go','third_charm'] }, // 3-card hands
  { emoji:'4️⃣', ids:['four_eyes','four_horseman','wait_four_it','fours_perm'] }, // 4-card hands
  { emoji:'5️⃣', ids:['five_stack','five_fodder','five_second','little_guys'] }, // 5-card hands
  { emoji:'🪄', ids:['magician','scalper'] }, // Sleights
  { emoji:'🗑️', ids:['landfill','severance_package','discard_pips'] }, // Discards and swaps
  { emoji:'♠️', ids:['spade_flood'] }, // r895 (owner): an icon that fits
  { emoji:'🪞', ids:['mirror'] }, // r895 (owner): an icon that fits
  { emoji:'😈', ids:['wild_side','wait_for_it'] }, // r895 (owner): an icon that fits
  { emoji:'2️⃣', ids:['twos_retrigger'] }, // r895 (owner): an icon that fits
  { emoji:'♾️', ids:['eights_retrigger'] }, // r895 (owner): an icon that fits
  { emoji:'🅰️', ids:['first_light','wild_heart','aces_absorb'] }, // r895 (owner): an icon that fits
  { emoji:'🎩', ids:['monopoly'] }, // r895 (owner): an icon that fits
  { emoji:'☁️', ids:['nines_mult'] }, // r895 (owner): an icon that fits
  { emoji:'9️⃣', ids:['tens_mult'] }, // r895 (owner): an icon that fits
  { emoji:'7️⃣', ids:['lucky_sevens'] }, // r895 (owner): an icon that fits
  { emoji:'📋', ids:['more_better'] }, // r895 (owner): an icon that fits
  { emoji:'🗓️', ids:['plan_ahead'] }, // r895 (owner): an icon that fits
  { emoji:'⏸️', ids:['high_water'] }, // r895 (owner): an icon that fits
  { emoji:'🔁', ids:['eye_of_storm'] }, // r895 (owner): an icon that fits
  { emoji:'🔗', ids:['ripple'] }, // r895 (owner): an icon that fits
  { emoji:'🔩', ids:['humble_roots'] }, // r895 (owner): an icon that fits
  { emoji:'🍖', ids:['before_the_tide'] }, // r895 (owner): an icon that fits
  { emoji:'🥇', ids:['summit'] }, // r895 (owner): an icon that fits
  { emoji:'🦎', ids:['changeling'] }, // r676: changes every round (its tile shows the form's icon while it has one)
];
const TRICK_EMOJI = {};
TRICK_CATEGORIES.forEach(cat => cat.ids.forEach(id => { TRICK_EMOJI[id] = cat.emoji; }));
function trickEmoji(trick) {
  if (trick && trick.id === 'changeling' && trick._form) return TRICK_EMOJI[trick._form] || '✦';   // r676: Temp wears its form's icon
  return (trick && TRICK_EMOJI[trick.id]) || '✦';
}

// r624 (owner): what a Trick needs before it can pay. `size` is the hand size it
// asks for; `hand` a hand type that has to be unlocked. offerWeightMult (js/luck.js)
// halves the offer weight of one you cannot play yet.
const TRICK_NEEDS = {
  four_eyes: { size: 4 }, four_horseman: { size: 4 }, wait_four_it: { size: 4 }, fours_perm: { size: 4 },
  number_crunch: { size: 4 }, full_color: { size: 4 }, kaleidoscope: { size: 4 },
  heavy_hand: { size: 5 }, five_stack: { size: 5 }, five_second: { size: 5 }, little_guys: { size: 5 },
  shape_cross: { size: 5 }, shape_line: { size: 5 },
  enriched: { hand: 'Flush' }, tidal_force: { hand: 'Flush' }, deluge: { hand: 'Flush' }, critical: { hand: 'Flush' },
};

// ── Mode entity filter (Spectrum) ─────────────────────────────────────────────
// Spectrum's deck has no Ace, no J/Q/K and no ♠♥♦♣, so a handful of Tricks are
// simply dead there (or, worse, free - "little guys" wants a 5-card hand with no
// face cards, which is EVERY hand). They're pulled out of the pool for that mode
// so the player is never offered one.
//
// Rather than patch the dozen places that draw from TRICK_POOL (reward grid,
// events, shop, Mart, wheel, survival, dev panel…), the pool ARRAY ITSELF is
// re-filled in place at startGame: every reader shares the one array reference,
// so they all see the mode's pool with no call-site changes. TRICK_POOL_ALL keeps
// the pristine list so switching back to a classic mode restores it.
const TRICK_POOL_ALL = [...TRICK_POOL];
const NUMERIC_BANNED_TRICKS = new Set([
  // Ace / court-card dependent - those ranks don't exist in Spectrum
  'first_light', 'wild_heart', 'face_value', 'king_guard', 'knave_power',
  'royal_trio', 'queens_upgrade', 'aces_absorb', 'undue_influence', 'little_guys',
  // Named-suit dependent - Spectrum has colours, not ♠♥♦♣
  'club_double', 'monochrome', 'spade_flood', 'obsessed', 'buried_treasure', 'relentless', 'patient_rulers',
]);
// Colour-COUNT tricks (Rainbow = 4 distinct, Balance = exactly 2, Kaleidoscope =
// 4+) still work as written, so they stay in.
// A Trick may also be EXCLUSIVE to a mode via `modes:['spectrum']` - Monopoly is
// Spectrum's stand-in for Ace Absorb (same effect, on 15s and 20s), so it must not
// leak into the classic pools.
// Which mode ids an entity's `modes` list should be matched against. It is the
// running mode's own id, PLUS a tag for the deck it is playing on (r234).
//
// A Trick gated to 'spectrum' is gated to the SPECTRUM DECK, not to the mode that
// happens to be named after it - Monopoly triggers on the 15 and the 20, which any
// numeric deck has. Matching on the bare id made a picker-built run on the colour
// deck the one place in the game those Tricks are unobtainable.
function modeEntityTags() {
  const m = (typeof ACTIVE_MODE !== 'undefined' && ACTIVE_MODE) ? ACTIVE_MODE : null;
  const tags = new Set([m ? m.id : 'normal']);
  if (m && m.numeric) tags.add('spectrum');
  if (m && (typeof runSuitCount === 'function' ? runSuitCount() : m.suitCount) === 6) tags.add('sixsuits');
  return tags;
}

function applyModeEntityFilter() {
  const tags  = modeEntityTags();
  const banned = isNumericMode() ? NUMERIC_BANNED_TRICKS
               : (typeof climbActive === 'function' && climbActive()) ? CLIMB_BANNED_TRICKS : null;
  // `retired` (r539): kept in TRICK_POOL_ALL so a saved run that owns it still
  // draws and scores it, never offered again (Stand Up duplicated Stand-Up).
  const keep = TRICK_POOL_ALL.filter(t =>
    !t.retired && !(banned && banned.has(t.id)) && (!t.modes || t.modes.some(id => tags.has(id)))
    && !(typeof lettersEntityBanned === 'function' && lettersEntityBanned(t.id))   // r897
    && !(typeof trickLocked === 'function' && trickLocked(t.id))   // r706: a locked Trick is never offered
  );
  TRICK_POOL.length = 0;
  keep.forEach(t => TRICK_POOL.push(t));
}
function trickBannedInMode(id) {
  if (typeof lettersEntityBanned === 'function' && lettersEntityBanned(id)) return true;   // r897
  if (typeof climbActive === 'function' && climbActive()) return CLIMB_BANNED_TRICKS.has(id);
  return isNumericMode() && NUMERIC_BANNED_TRICKS.has(id);
}
// Climb (r398) has real suits but no Aces and no courts, so only the rank half
// of Spectrum's list applies.
const CLIMB_BANNED_TRICKS = new Set([
  'first_light', 'wild_heart', 'face_value', 'king_guard', 'knave_power',
  'royal_trio', 'queens_upgrade', 'aces_absorb', 'undue_influence', 'little_guys',
  'court_of_leaves', 'patient_rulers',
]);

// ══════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════
let gridData = [];        // gridData[row][col] = { rank, suit, permPips, permMult }
let selected = [];        // array of [row,col] in order
let animating = false;
let falling = false;   // true during card fall animations - allows selection, queues play/discard
let pendingAction = null; // 'play' | 'discard' - queued while falling
let pendingDiscardCards = null; // the cards a queued discard was pressed on (runQueuedDiscard)
let dealPhase = false; // true while deal anims are running - suppresses render() card placement

let score = 0;      // current round's score - resets to 0 at the start of every round
let totalScore = 0; // lifetime total banked from completed rounds; display-only (end-of-run screens)
// The round just finished, and the goal it was measured against. Written by
// triggerLevelUp at the moment it banks and zeroes `score`, read by the
// between-rounds score panel (js/hud.js). Display-only; nothing scores off them.
let lastRoundScore = 0;
let lastRoundGoal  = 0;
let roundGoal = BASE_GOAL;      // this round's score target, from zero
let level = 1;

// ── Focus Meter (formerly Fate Meter) ──
let focusNodes      = 0;   // current accumulated focus (resets each round)
