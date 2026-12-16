const KNACK_POOL = [
  // ── r625 (owner): three Tricks became Knacks. Same ids, so BAL and the templates carry over. ──
  { id:'move_as_one',   emoji:'🔀',  name:'Move as One',      rarity:'epic',   desc:'If 2+ of your Tricks share a keyword, a random Trick sharing that keyword scores its effect a second time each time all of them are triggered', tags:['retrigger','hand','tricks'] },
  { id:'rain_check',    emoji:'⏱️',  name:'Rain Check',       rarity:'epic',   desc:'Skipping a reward: the next level starts with +30s (in Flow, rewind the clock 30s)', tags:['time','other','reward'] },
  { id:'wait_for_it',   emoji:'😈',  name:'Wait For Iiiit',   rarity:'epic',   desc:'Each negative reward tile taken this run gives every scored card a +3% chance to replay. In Flow: each level-up that pays a single reward gives +5% instead, Luck aside', tags:['replay','card','reward','level','scores','scaling','chance'] },
  // ── r708 (owner): four more. Same ids; the retired Trick rows stay so a saved run keeps them. ──
  { id:'five_fodder',   emoji:'🗑️',  name:'Burn the Books',       rarity:'common', desc:'Discarding a valid hand grants the hand size in credits', tags:['credits','other','discard'] },
  { id:'life_lessons',  emoji:'🎯',  name:'改善',     rarity:'rare',   desc:'Each level you complete increases your Focus Limit by 1', tags:['focus','other','level','scaling'] },
  { id:'meditation',    emoji:'🕊️',  name:'ध्यान',       rarity:'rare',   desc:'Focus decays 2 seconds slower', tags:['focus','other'] },
  // r767 (owner): The Vulture is a Knack. Same id; the retired Trick row stays so a saved run keeps it.
  { id:'vulture',       emoji:'🐦',  name:'The Vulture',      rarity:'epic',   desc:'Cards discarded during a level’s first pause permanently gain a 3s pause (cannot stack from this source)', tags:['deck','time','card','discard','pause','scaling'] },
  { id:'mockingbird',   emoji:'🎓',  name:'Well-Rounded',         rarity:'rare',   desc:'Every 4 hands you play without a same-type streak grants +1 swap and +1 discard', tags:['stock','hand','streak'] },
  // ── Queue-view knacks (r329, js/queue-views.js) ──
  { id:'head_count',      emoji:'🔢',  name:'Head Count',       rarity:'common', desc:'When taken, restores all charges to all Sleights. The Sleight queue (the button on your Trick tray) shows how many cards sit in front of each Sleight.', tags:['info','charges','other','sleights'] },
  { id:'card_counter',    emoji:'🂠',  name:'看板',     rarity:'rare',   desc:'Double-tap the hand preview tray to see the draw queue: the next cards in draw order, left to right.', tags:['info','other'] },
  { id:'advance_notice',  emoji:'📋',  name:'Advance Notice',   rarity:'rare',   desc:'While you hold it, its tooltip names the boss waiting at the end of the NEXT quarter. Sell it and a different boss takes that slot.', tags:['info','other','boss'] },
  { id:'contingency',     emoji:'🛡️',  name:'Contingency Plan', rarity:'rare',   desc:'Boss effects are 10% weaker - timed effects tick 10% less often, and everything else is 10% smaller.', tags:['shield','other','boss'] },
  { id:'free_swaps',      emoji:'🎙️',  name:'Politicians',       rarity:'common', desc:'Swapping cards costs no time.', tags:['stock','other','swap'] },
  { id:'free_discards',   emoji:'🧑‍⚖️',  name:'Decisiveness',    rarity:'common', desc:'Discarding costs no time.', tags:['stock','other','discard'] },
  { id:'steady_hand',     emoji:'♾️',  name:'Steady Hand',      rarity:'common', desc:'Swaps no longer count against the Swap Limit, but cost 2x the time.', tags:['stock','other','swap','cost'] },
  { id:'hoarder',         emoji:'🗑️',  name:'Spoiled',          rarity:'common', desc:'Discards no longer count against the Discard Limit, but cost 2x the time.', tags:['stock','other','discard','cost'] },
  { id:'time_bank',       emoji:'⏳',  name:'Punctuality',        rarity:'rare',   desc:'Every level starts with +30s.', tags:['time','other','start'] },
  { id:'inheritance',     emoji:'💰',  name:'Inheritance',      rarity:'rare',   desc:'Start each level with +5 credits.', tags:['credits','other','start'] },
  { id:'short_change',    emoji:'🤏',  name:'Frugality',     rarity:'common', desc:'Each hand you play with fewer cards than your Hand Limit earns 1 credit.', tags:['credits','hand','size'] },
  { id:'bulk_buyer',      emoji:'🛒',  name:'Bulk Buyer',       rarity:'rare',   desc:'The shop multi-buy discount is 5% per extra item instead of 3%.', tags:['credits','other','shop'] },
  { id:'haggler',         emoji:'🤝',  name:'Haggler',          rarity:'rare',   desc:'Shop prices are 5% lower.', tags:['credits','other','shop'] },
  { id:'time_and_a_half', emoji:'🕰️',  name:'Time and a Half',  rarity:'rare',   desc:'', tags:['credits','card','clock'] },   // r722: late hands pay (js/money.js)
  { id:'gross_pay',       emoji:'🧾',  name:'Gross Pay',        rarity:'rare',   desc:'Your payout lines are uncapped. Interest and unused stock pay in full.', tags:['credits','other','level'] },
  { id:'high_roller',     emoji:'🎰',  name:'High Roller',      rarity:'epic',   desc:'Each scored card has a chance to replay equal to your credits plus your Luck, as a percent. Over 100% guarantees a replay and rolls the remainder for another.', tags:['replay','card','scores','chance','held'] },
  { id:'combo_keeper',    emoji:'🔥',  name:'Consistency',     rarity:'rare',   desc:'Streaks survive one non-streak hand. Re-arms after 2 streak hands.', tags:['other','streak'] },
  { id:'lucky_seven',     emoji:'7️⃣',  name:'Lucky Seven',      rarity:'common', desc:'Every 7th hand played gives +1 swap.', tags:['stock','hand'] },
  { id:'extra_swaps',     emoji:'🔄',  name:'Swap Shop',        rarity:'common', desc:`Start each level with +2 extra swaps. After each boss you beat, ${KNACK_BOSS_GROW_PCT}% chance it gives 1 more.`, tags:['stock','other','boss','scaling','chance','start'] },
  { id:'extra_discards',  emoji:'🌾',  name:'Harvest',          rarity:'common', desc:`Start each level with +2 extra discards. After each boss you beat, ${KNACK_BOSS_GROW_PCT}% chance it gives 1 more.`, tags:['stock','other','boss','scaling','chance','start'] },
  { id:'carry_swaps',     emoji:'🎒',  name:'Pack Rat',         rarity:'common', desc:'Unused swaps carry over to the next level (max 8).', tags:['stock','other','level'] },
  { id:'carry_discards',  emoji:'📦',  name:'Collector',        rarity:'common', desc:'Unused discards carry over to the next level (max 8).', tags:['stock','other','level'] },
  { id:'carry_time',      emoji:'🕰️',  name:'Comp Time',      rarity:'rare',   desc:'The next level starts with the seconds this level ends with (max 60s).', tags:['time','other','level','clock'] },
  { id:'safety_net',      emoji:'🪢',  name:'Safety Net',       rarity:'rare',   desc:'Once per game: if you miss the level quota, the level goes on with 30s on the clock instead of failing.', tags:['shield','time','other','level'] },
  { id:'last_swap',       emoji:'🔀',  name:'Last Swap',        rarity:'rare',   desc:'End a level with exactly one swap left and you can trade two touching tiles on the ' + gridName('reward') + '. Double-tap a tile, then tap its neighbour. Uses the swap.', tags:['other','reward','level','cost'] },
  { id:'free_range_t',    emoji:'🔀',  name:'Jeitinho',       rarity:'rare',   desc:'Can swap any two non-adjacent cards. When taken, sets your Swap Limit to 2.', tags:['stock','other','swap','cost'] },
  // r897 (owner; working name): tap cards in any order. In a Letters run a word may also be spelled in any order (js/letters.js).
  { id:'free_assoc',      emoji:'🧩',  name:'Free Association', rarity:'rare',   desc:'Tap cards in any order. They only have to be connected when you play or discard them.', tags:['board','other','position'] },
  { id:'understudy',      emoji:'🎭',  name:'Understudy',       rarity:'rare',   desc:'Every 30 seconds one of your Tricks is primed.', tags:['retrigger','other','clock','tricks'] },
  { id:'hallmark',        emoji:'🔖',  name:'Hallmark',         rarity:'rare',   desc:'Once a level a card on the board is marked. Score it and it takes a random buff: +25 mult, +25 pips, an extra replay, rewind the clock 3s, pause the clock for 3s, or a trick primed or forced.', tags:['deck','card','position','scaling','chance'] },
  { id:'turnover',        emoji:'♻️',  name:'Turnover',         rarity:'rare',   desc:'Any card you leave alone for 45 seconds becomes Fodder until it leaves the board: swapping or discarding it, or a card beside it, costs no time and no stock.', tags:['stock','other','clock','swap','discard'] },
  // r556 (owner): a dial you turn by double-tapping the chip. challengeDial (js/challenge-round.js) holds its direction.
  { id:'challenge_dial',  emoji:'🎚️',  name:'Juggernaut',   rarity:'rare',   desc:'Challenge cards show up 25% more often. Double-tap this to make them 25% rarer instead, and back.', tags:['luck','other','challenge'] },
  // ── Focus knacks (r571): what a double-tap on the Focus bar does. One at a time (js/focus-knacks.js). ──
  { id:'free_hand',       emoji:'🖐️',  name:'Free Hand',        rarity:'rare',   desc:'Double-tap the Focus bar: spend 10 Focus and swaps and discards cost no time and no stock for 20 seconds. Replaces the Reserve.', tags:['stock','other','swap','discard','cost'] },
  { id:'charged_card',    emoji:'☕',  name:'Morning Brew',     rarity:'rare',   desc:'Double-tap the Focus bar: spend 10 Focus and the first card of your next hand takes a random buff. Replaces the Reserve.', tags:['deck','other','scaling','chance','cost'] },
  { id:'shuffle_up',      emoji:'🔀',  name:'Shuffle Up',       rarity:'common', desc:'Double-tap the Focus bar: spend 10 Focus and every card on the board changes place. Replaces the Reserve.', tags:['board','other','cost'] },
  { id:'double_down',     emoji:'✌️',  name:'Double Down',      rarity:'epic',   desc:'Double-tap the Focus bar: spend 10 Focus and Focus applies twice for your next 3 hands. Replaces the Reserve.', tags:['focus','other','cost','scores'] },
  { id:'overdrive',       emoji:'⚡',  name:'Overdrive',        rarity:'epic',   desc:'Double-tap the Focus bar: the board plays its best hand for 5 Focus, again and again until Focus runs out. Hand 1 scores x1.5 mult, hand 2 x2, and so on. These hands make no Focus of their own. Then 45 seconds to cool down. Replaces the Reserve.', tags:['xmult','focus','other','scores','cost'] },
  { id:'long_pause',      emoji:'⏸️',  name:'Long Pause',       rarity:'common', desc:'All clock pauses last 1.5× as long.', tags:['time','other','pause'] },
  { id:'sundial',         emoji:'🌇',  name:'Vertical Thinking',          rarity:'common', desc:'Hands where every card shares a column pause the clock for 8s.', tags:['time','hand','position'] },
  { id:'metronome',       emoji:'🥁',  name:'Metronome',        rarity:'common', desc:'Each level a hand type that takes your whole Hand Limit is chosen; playing that hand type pauses the clock for 5s.', tags:['time','hand','chance','start'] },
  // ── Rewind knacks ──
  { id:'time_slip',       emoji:'⏮️',  name:'Time Slip',        rarity:'common', desc:'Whenever the clock would pause, 5% chance to rewind the clock that many seconds instead.', tags:['time','other','pause','chance'] },
  { id:'replay_rewind',   emoji:'🔂',  name:'eeruh eeruh',     rarity:'common', desc:'Any time a card replays, 10% chance to rewind the clock 2s.', tags:['time','card','chance','replays'] },
  { id:'time_theft',      emoji:'⏪',  name:'Time Theft',       rarity:'epic',   desc:'Rewinds can take the clock past where it stood when the level started.', tags:['time','other'] },   // r859 (owner): lifts the rewind cap (js/discard.js)
  { id:'deja_vu',         emoji:'🔁',  name:'Déjà Vu',          rarity:'rare',   desc:'Playing the same ranks in two hands in a row rewinds the clock 5s.', tags:['time','hand','rank'] },
  { id:'clockmaker',      emoji:'⏱️',  name:'Clockmaker',       rarity:'rare',   retired:true,  // r767 (owner): removed from the game; the row stays for saved runs
    desc:'Any time a single hand scores at least 30% of the level quota, rewind the clock 15s.', tags:['time','hand'] },
  // ── Combo batch (r83) ──
  { id:'high_and_mighty', emoji:'👑',  name:'High and Mighty',  rarity:'rare',   desc:'The highest-ranked cards in each scored hand replay once.', tags:['replay','card','scores','rank'] },
  { id:'low_and_behold',  emoji:'🐛',  name:'Low and Behold',   rarity:'rare',   desc:'Any played hand containing the grid’s lowest rank replays the whole hand once.', tags:['replay','hand','scores','rank'] },
  { id:'down_and_back_in',emoji:'🔁',  name:'Down and Back In', rarity:'common', desc:'Discarding a card of the grid’s highest rank grants +2 discards or +2 swaps (alternating) and +5 credits.', tags:['stock','credits','other','discard','rank'] },
  { id:'undersight',      emoji:'🚫',  name:'Undersight',       rarity:'epic',   desc:'Removes all QRLs.', tags:['limit','other'] },   // r783 (owner): a Knack; locked until 20 QRL notices (undersightEarned, js/qrl.js)
  { id:'standing_order',  emoji:'🔁',  name:'Standing Order',   rarity:'legendary', desc:'Primes go off every time their Trick triggers in the hand, not only the first.', tags:['retrigger','other','tricks'] },   // r781 (owner; working name)
  { id:'muscle_memory',   emoji:'🤝',  name:'Buddy System',     rarity:'common', desc:'Whenever a Trick is primed, a different Trick is primed too.', tags:['retrigger','other','tricks'] },
  { id:'curator',         emoji:'✦',   name:'Curator',          rarity:'rare',   desc:`+1 Trick Limit. After each boss you beat, ${KNACK_BOSS_GROW_PCT}% chance it gives 1 more.`, tags:['limit','other','boss','scaling','chance'] },
  { id:'short_suit',      emoji:'🃏',  name:'Short Suit',       rarity:'rare',   desc:'Flush of 3 and Flush of 4 become scorable hands.', tags:['other','flush','size'] },
  // ── Natural Scaling knack (r198) ──
  // Natural Scaling is per HAND TYPE now, so a family's growth sits in whichever
  // hand you actually play. This pools it: every hand in a family reads the best
  // bonus in that family. It REPLACES the hand's own bonus, never adds to it.
  { id:'old_tricks',      emoji:'🎩',  name:'Old Tricks',       rarity:'epic',   desc:'Tricks, Knacks and Sleights you already own can be offered in the company store and in reward picks. Taking one upgrades the original, or adds a second copy.', tags:['other','shop','reward'] },   // r799: reworked (js/owned-offers.js)
  // ── Passenger knack (r201) ──
  // A hand normally has to use every card you select; a spare makes it not a hand,
  // and the spare is billed as a penalty card. This lifts that.
  { id:'threes_crowd_k', emoji:'👥',  name:"Three's a Crowd", rarity:'rare',   desc:'Hands count as 1 card bigger than they are for your entities: a Pair is a 3-card hand, Two Pair a 5-card hand. Cards carried along do not count. Natural Scaling is unaffected.', tags:['hand','size'] },
  { id:'tagalong',       emoji:'🧳',  name:'Tagalong',        rarity:'rare',   desc:'Your hands may carry any number of kickers, and kickers cost nothing.', tags:['hand'] },
  { id:'stand_in',       emoji:'🃏',  name:'Stand-In',       rarity:'rare',   desc:'Wilds score as the card they stand in for: in a set, that rank; in a run, the lowest card; in a flush alone, a 2 of the flush suit.', tags:['card','wild','scores'] },
  { id:'kick_in',        emoji:'🪙',  name:'Pip In',         rarity:'rare',   desc:'Kickers cost nothing, and score their pips and fire Tricks as though they were in the hand. They do not change the hand type.', tags:['pips','card','scores'] },
  // ── Reward-grid / risk knacks (r129) ──
  { id:'shady_stimulants',emoji:'💊',  name:'Shady Stimulants', rarity:'rare',   desc:'Every negative reward tile you take raises your Focus Limit by 1.', tags:['focus','other','reward','scaling'] },
  { id:'greedy_boi',      emoji:'🤑',  name:'Greedy Boi',       rarity:'rare',   desc:`+2 Hand Limit on the ${gridName('reward')} - grab more tiles at once.`, tags:['other','reward'] },
  { id:'scavenger',       emoji:'🦴',  name:'Scavenger',        rarity:'common', desc:'Whenever a curse lifts, gain +10 coins and +1 discard next level.', tags:['credits','stock','other'] },
  { id:'coin_toss',       emoji:'🪙',  name:'Coin Toss',        rarity:'common', desc:'At the start of each level, every Sleight has a 50% chance to restore 1 charge.', tags:['other','sleights','chance','charges','start'] },
  // r677 (owner; named r685): buffs cards on the grid when a level is cleared (js/touch-up.js)
  { id:'touch_up',        emoji:'🖌️',  name:'Finishing Touch',  rarity:'rare',   desc:'If there are no buffed cards on the grid when you complete a level, 3 random cards on the grid take a buff: +pips or +mult.', tags:['deck','card','buffed','level'] },
  // r685 (owner): Trophy Case is a working name. js/challenge-knacks.js, js/stacked.js
  { id:'trophy_case',     emoji:'🏆',  name:'Trophy Case',      rarity:'rare',   desc:'Completed challenge cards turn into a random Sleight (common or rare) instead of paying their reward.', tags:['deck','other','challenge','sleights'] },
  { id:'stacked',         emoji:'📚',  name:'Stacked',          rarity:'rare',   desc:'Every 30s, each Sleight on the grid has a 25% chance to prime the Trick in the tray slot of its column.', tags:['retrigger','other','sleights','position','clock','chance'] },
  { id:'very_rewarding',  emoji:'🎁',  name:'Very Rewarding',   rarity:'rare',   desc:'Challenge cards pay their reward twice.', tags:['other','challenge'] },
  { id:'green_station',   emoji:'🔌',  name:'Resourcefulness',    rarity:'rare',   desc:'Sleights have a 30% chance to get a charge back at the end of each level. A Sleight at 0 charges is not destroyed: it sits out of the deck until it has a charge again.', tags:['other','sleights','chance','charges','level'] },
  { id:'deluxe_subscription', emoji:'🎁', name:'Deluxe Subscription', rarity:'common', desc:'Tricks and Sleights you are offered have a 15% chance to come upgraded.', tags:['luck','other','reward','shop','chance'] },
  { id:'yoked',           emoji:'🐂',  name:'Overachiever',            rarity:'epic',   desc:'Buffs your cards gain are twice as strong. Upgrading this makes every buff your cards hold 25% stronger; the 5th upgrade doubles them.', tags:['pips','mult','xpips','xmult','card','buffed','scores'] },
  { id:'martyr',          emoji:'⚰️',  name:'Martyr',           rarity:'common', desc:'Discarding a non-discard Sleight restores 1 charge to all Sleights on the grid.', tags:['other','sleights','discard','charges'] },
  // ── Position knacks (r102) - control which line a position Trick marks ──
  // r830 (owner): ONE Knack. Surveyor chooses a row or a column; Leveler is retired (a saved run keeps it).
  { id:'surveyor',        emoji:'📐',  name:'Surveyor',         rarity:'common', desc:'When you gain a position Trick, you choose which row or column it marks.', tags:['other','tricks','position','line'] },
  { id:'leveler',         emoji:'📏',  name:'Leveler',          rarity:'common', retired:true, desc:'When you gain a position Trick, you choose which row it marks.', tags:['other','tricks','position','line'] },
  { id:'separation_anxiety', emoji:'🔗', name:'Separation Anxiety', rarity:'rare', desc:'When an inseparable Trick triggers, 10% chance to prime the Tricks beside it.', tags:['retrigger','other','tricks','chance'] },   // r651: offered only with a fused Trick in the tray
  { id:'district',        emoji:'🏙️',  name:'Undistricted',          rarity:'common', desc:'Position Tricks may share a row or column instead of spreading onto separate lines.', tags:['other','tricks','position','line'] },
  // ── Tempo / repair knacks (r120) ──
  { id:'tempo',           emoji:'⏲️',  name:'Tempo',            rarity:'rare', desc:'When acquired, sets your Swap Limit and Discard Limit to 2. Every 15 seconds, gain 1 back - alternating swap, then discard.', tags:['stock','other','clock','cost'] },
  { id:'jury_rig',        emoji:'🔧',  name:'जुगाड़',         rarity:'rare', desc:'Swapping or discarding a card adjacent to a Sleight has a 50% chance to restore 1 charge to it. Rolls separately for each adjacent Sleight.', tags:['other','sleights','position','swap','discard','chance','charges'] },
  // ── Focus-payout knacks (r123): fire when you reach max Focus ──
  // r722 (owner): money and selling Knacks. Descriptions from DESC_TEMPLATES.
  { id:'excursion_fund', emoji:'🎟️', name:'Excursion Fund', rarity:'common', desc:'', tags:['credits','other','reward'] },
  { id:'hedge_fund',     emoji:'⚖️', name:'Hedge Fund',     rarity:'rare',   desc:'', tags:['credits','other','level','swap','held'] },
  { id:'king_pawn',      emoji:'♟️', name:'King Pawn',      rarity:'rare',   desc:'', tags:['credits','other','shop'] },
  { id:'buyback',        emoji:'🛒', name:'Buyback',        rarity:'rare',   desc:'', tags:['tricks','other','shop'] },
  { id:'dividend',     emoji:'🏦',  name:'Dividend',      rarity:'rare', desc:'Each time you hit your Focus Limit, gain 8 credits, then Focus resets to a third of the limit.', tags:['credits','other','cost'] },
  { id:'trade_winds',  emoji:'⛵',  name:'Trade Winds',   rarity:'rare', desc:'Your Focus Limit is 10 lower. At the end of each level, gain credits equal to half your current Focus.', tags:['credits','focus','other','level','cost'] },
  { id:'knock_on',     emoji:'🔗',  name:'Knock-On',      rarity:'rare', desc:'Whenever a limit other than the Focus Limit goes up, another random limit goes up too.', tags:['limit','other'] },
  { id:'four_by_four', emoji:'4️⃣',  name:'4x4',           rarity:'rare', desc:'Scored 4s have a 44% chance to force trigger the Trick in slot 4', tags:['retrigger','card','rank','chance','tricks'] },
  { id:'growth_spurt', emoji:'🌱',  name:'Stretch Goal',  rarity:'rare', desc:'Once per level when you hit your Focus Limit: earn a Limit Break reward at the end of the level. Lose all Focus and decrease your Focus Limit by a scaling -3. A reward is not earned if the Focus Limit cannot decrease sufficiently.', tags:['limit','focus','other','level','cost'] },
  // ── Focus-capacity knacks (r104) ──
  { id:'stimulants',      emoji:'💊',  name:'Stimulants',       rarity:'rare', desc:'+10 to your Focus Limit.', tags:['focus','other'] },
  // ── Focus RATE batch (r180) - these scale how fast Focus ACCRUES. Every knack
  // above raises the ceiling; nothing raised the rate. See focusRateMods().
  { id:'long_fuse',       emoji:'🧨',  name:'Long Fuse',        rarity:'rare', desc:'You have 2× as long to earn the same Focus speed bonus.', tags:['focus','other'] },
  { id:'shorthand',       emoji:'✍️',  name:'Shorthand',        rarity:'rare', desc:'Hands generate 1.5× their listed Focus.', tags:['focus','other'] },
  { id:'core_memories',   emoji:'🧠',  name:'Core Memories',    rarity:'rare', desc:'Each Event you attend raises your Focus Limit by 2.', tags:['focus','other','scaling'] },
  // ── r739 (owner's Sleight triage). Syncopation is a Knack now (same id; the retired Sleight row stays for saved runs).
  // Trickle Charge and Perpetual Motion are working names. Descriptions from DESC_TEMPLATES (js/sleight-roles.js runs them). ──
  { id:'syncopation',      emoji:'🎼', name:'Syncopation',      rarity:'rare', desc:'', tags:['time','hand','streak','pause'] },
  { id:'trickle_charge',   emoji:'🔌', name:'Trickle Charge',   rarity:'rare', desc:'', tags:['charges','other','sleights','chance'] },
  { id:'perpetual_motion', emoji:'🔄', name:'Perpetual Motion', rarity:'rare', desc:'', tags:['charges','card','sleights','replays','chance'] },
  // ── r748: the PROTOCOL Knacks (js/protocols.js). Locked until a run of the protocol is won. ──
  { id:'ambidextrous',  emoji:'🃏',  name:'Ambidextrous',     rarity:'rare',   desc:'Every Sleight is dealt a rank and a suit. Sleights count as cards in a hand and do their thing when played. Sleights are twice as common in rewards', tags:['board','other','sleights'] },
  { id:'attention_to_detail', emoji:'🔍', name:'Attention to Detail', rarity:'rare', startOnly:true, desc:'Tricks that pay for a card\'s rank, suit, buffs or position pay 50% more', tags:['pips','mult','other','rank','suit','position'] },
  // r805 (owner): Whiteout. The hook is whiteoutAugment (js/play-hand.js), after Roll Call.
  { id:'whiteout',       emoji:'🖍️',  name:'Whiteout',         rarity:'rare',   desc:'When you play a hand, if one more card touching it would make a better hand, that card is played too.', tags:['board','hand','size'] },
  { id:'full_stack',     emoji:'🗂️',  name:'Full Stack',       rarity:'common', desc:'Every other level, you get an extra card buff reward.', tags:['deck','other','reward','level'] },
  { id:'overchoice',     emoji:'🧾',  name:'Overchoice',       rarity:'rare',   desc:'Reward picks show one more option.', tags:['info','other','reward'] },
  { id:'curio',          emoji:'🏺',  name:'Curio',            rarity:'rare',   desc:'At the start of each level, a card of the last rank you scored joins your deck, in a random suit with a random buff.', tags:['deck','other','start','rank'] },
  { id:'rewards_member', emoji:'💳',  name:'Rewards Member',   rarity:'rare',   desc:'Events are 3 times as common in rewards.', tags:['other','reward'] },   // r795 (owner): locked until 15 events are filed (js/event-files.js)
  { id:'growth_mindset', emoji:'📈',  name:'Insatiable',       rarity:'rare',   desc:'Limit rewards are twice as common', tags:['limit','other','reward'] },
  { id:'adhd',          emoji:'🧠',  name:'ADHD',             rarity:'rare',   desc:'Focus holds 3x as long at each whole multiplier (x2.0, x3.0...) before it fades', tags:['focus','other'] },   // r789: Hyperfocus's unlock
  { id:'measure_twice', emoji:'📏',  name:'Measure Twice',    rarity:'rare',   desc:'The speed bonus is half as strong, but stays the same for 10 seconds after a hand, then fades over 20 seconds', tags:['focus','other','clock'] },
  // ── r739: ROLE CHANGES. A Sleight's 5th improvement turns it into one of these (sleightRoleChange). Never offered
  // (roleOnly: knackOfferable). Each reads the Sleight's own BAL row at its 5th tier. ──
  { id:'rule_faces_k',  emoji:'🫅', name:'In Your Face',    rarity:'rare',      roleOnly:true, desc:'', tags:['time','card','rank','scores'] },
  { id:'fight_power_k', emoji:'⚔️', name:'Fight the Power', rarity:'legendary', roleOnly:true, desc:'Boss effects are nullified, and curses discard themselves when drawn.', tags:['shield','other','boss'] },
  { id:'the_wanderer_k',emoji:'🧭', name:'Wanderer',        rarity:'rare',      roleOnly:true, desc:'You may swap any two cards regardless of position.', tags:['stock','other','swap'] },
  { id:'the_ringer_k',  emoji:'🎩', name:'The Ringer',      rarity:'epic',      roleOnly:true, desc:'A hand you submit pulls up to two more cards off the grid (from anywhere) when that makes a better hand. Ignores your Hand Limit.', tags:['board','hand','scores'] },
];
// r739: a role-change Knack exists only through its Sleight's 5th improvement.
// r748: a protocol Knack is not offered (nor listed in Builds) while locked.
// r749: a startOnly Knack (Precision's Attention to Detail) is never offered.
// r753: a retired Knack is never offered; a saved run keeps it.
function knackOfferable(k) { return !!k && !k.roleOnly && !k.startOnly && !k.retired && !(typeof protoKnackLocked === 'function' && protoKnackLocked(k.id)) && !(k.id === 'undersight' && typeof undersightEarned === 'function' && !undersightEarned())
    && !(k.id === 'rewards_member' && typeof rewardsMemberBanned === 'function' && rewardsMemberBanned()); }
// ── SLEIGHT POOL ──
// Sleights live in the deck as special cards (_isSleight:true). They fall onto the grid,
// can be swapped/discarded/selected/played like normal cards.
// activation describes HOW the sleight's effect fires:
//   'wildcard'    - participates in hand detection (rank/suit flexible)
//   'on_play'     - fires when the sleight is part of a played hand
//   'on_discard'  - fires when the sleight is discarded
//   'on_swap'     - fires when the sleight is moved by a swap (either direction)
//   'on_draw'     - fires when the sleight is dealt onto the grid
//   'round_start' - fires at the start of each round while on the grid
//   'round_end'   - fires at round end / interest calc while on the grid
//   'passive'     - effect always active while on the grid
//   'double_tap'  - fires when the sleight is double-tapped
// wild: 'rank' | 'suit' | 'both' (only for activation:'wildcard')
// durability: number of charges (per GAME), or 'infinite'
// defaultRank/defaultSuit: optional fixed identity (most sleights leave these null)
// TBD: tags marked needsResolve have simplified placeholder behavior pending design
