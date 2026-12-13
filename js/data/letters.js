// ══════════════════════════════════════════════
// LETTERS (r897, owner): content for the Letters protocol. No logic; js/letters.js reads it.
// ══════════════════════════════════════════════
// The deck is 75 letter tiles in Bananagrams' proportions (144 tiles scaled to 75,
// 41% vowels) plus 2 blanks (the game's wild card: stands for any letter, scores
// no pips, fires no Tricks). The nine letters Bananagrams gives 3 each (B C F H M
// P V W Y) scale to 1.56: five round up, and the five that make the most short
// words were chosen (B C H M P), so F V W Y have one tile each.
const LETTER_COUNTS = {
  A: 7, B: 2, C: 2, D: 3, E: 9, F: 1, G: 2, H: 2, I: 6, J: 1, K: 1, L: 3, M: 2,
  N: 4, O: 6, P: 2, Q: 1, R: 5, S: 3, T: 5, U: 3, V: 1, W: 1, X: 1, Y: 1, Z: 1,
};
const LETTER_BLANKS = 2;
const LETTERS = Object.keys(LETTER_COUNTS);
const LETTER_VOWELS = ['A', 'E', 'I', 'O', 'U'];
// A tile's pips are its Scrabble value x LETTER_PIP_MULT (owner).
const LETTER_PIP_MULT = 2;
const LETTER_SCRABBLE = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};
// Three colours, carried as three of the game's suits so every suit Trick keeps
// working. Each letter's tiles are spread across them (per tile, owner).
// r909 (owner): red, yellow, blue = hearts, diamonds, clubs. A tile shows no suit
// mark, only the colour (LETTER_COLOR_WORDS is what a sentence calls each).
const LETTER_SUITS = ['♥', '♦', '♣'];
const LETTER_COLOR_WORDS = { '♥': 'red', '♦': 'yellow', '♣': 'blue' };
const LETTER_MIN = 3, LETTER_MAX = 7;   // word lengths that count (owner: 3 at least)

// What the poker ranks mean here (owner): vowels are the face cards; Ace = A,
// King = O, Queen = E, Jack = I. Odd-ranked = A to M, even-ranked = N to Z.
const LETTER_FOR_RANK = { A: 'A', K: 'O', Q: 'E', J: 'I' };
const LETTER_ODD_LAST = 'M';

// The board: 5 x 5 from the start. Hand Limit raises are offered twice as often.
const LETTER_GRID = { rows: 5, cols: 5 };
const LETTER_HAND_LIMIT_WEIGHT = 2;
const LETTER_SLEIGHT_OFFER_MULT = 0.5;   // Sleights half as common (owner)
// The shuffle deals vowels and consonants in blocks of this many tiles, each block
// carrying the deck's own vowel share (js/letters.js lettersStratify).
const LETTER_SHUFFLE_BLOCK = 5;

// ── Entities that make no sense with letters (never offered in a Letters run) ──
const LETTER_BANNED = new Set([
  // Tricks: hands that cannot exist (no Pair, Two Pair or Full House in a word)
  'double_bloom', 'high_pair', 'full_house_streak', 'pair_pips', 'two_pair_mult',
  // Tricks: number ranks, rank arithmetic, rank order
  'summit', 'blackjack_bonus', 'humble_roots', 'before_the_tide', 'correct_run', 'lucky_sevens',
  'prime_time', 'prime_times', 'small_change', 'fives_discard', 'nines_mult', 'tens_mult', 'two_d20',
  'twos_retrigger', 'eights_retrigger', 'queens_upgrade', 'kings_downgrade', 'monopoly', 'ready_set_go',
  'little_guys', 'court_of_leaves', 'to_the_clouds', 'natural_20', 'omega_prime',
  // Tricks: a fourth suit, or spades (r909: the colours are hearts, diamonds, clubs)
  'full_color', 'spade_flood', 'relentless',
  // Knacks: kickers, flush unlocks, wild stand-ins, rank order, board searches
  'tagalong', 'kick_in', 'threes_crowd_k', 'stand_in', 'short_suit', 'high_and_mighty', 'low_and_behold',
  'down_and_back_in', 'four_by_four', 'overdrive', 'whiteout', 'the_ringer_k',
  // Sleights: a poker rank of their own, rank ladders, board searches
  'the_queen', 'warehouse', 'sandbag', 'sequencer', 'corp_ladder', 'soul_mirror',
  'autopilot', 'all_hands', 'logistics_assistant', 'the_ringer',
]);
// Events that read poker ranks or poker hands.
const LETTER_EVENTS_OUT = ['editor', 'the_floor'];

// ── Wording: what an entity's sentence says in a Letters run ──
// Applied to every Trick, Knack and Sleight sentence (lettersWordApply), reversibly.
const LETTER_PHRASES = [
  [/Face cards \(J\/Q\/K\)/g, 'Vowels'],
  [/Face cards \(J, Q, K\)/g, 'Vowels'],
  [/face cards \(J, Q, K\)/g, 'vowels'],
  [/\bFace cards\b/g, 'Vowels'], [/\bface cards\b/g, 'vowels'], [/\ba face card\b/g, 'a vowel'], [/\bface card\b/g, 'vowel'],
  [/\bKings and Jacks\b/g, 'O and I tiles'],
  [/\ba King and one other Royal\b/g, 'an O and one other vowel'],
  [/\beach Jack\b/g, 'each I'],
  [/\bWhen an Ace scores\b/g, 'When an A scores'], [/\bto the Ace\b/g, 'to the A'],
  [/\bAces score\b/g, 'A tiles score'],
  [/\bEven-ranked cards \(2, 4, 6, 8, 10\)/g, 'Letters N to Z'], [/\beven-ranked cards \(2, 4, 6, 8, 10\)/g, 'letters N to Z'],
  [/\bEven-ranked cards\b/g, 'Letters N to Z'], [/\beven-ranked cards\b/g, 'letters N to Z'],
  [/\bOdd-ranked cards\b/g, 'Letters A to M'], [/\bodd-ranked cards\b/g, 'letters A to M'],
  [/\badjacent in rank to\b/g, 'next in the alphabet to'],
  [/\b4\+ different ranks\b/g, '4+ different letters'],
  [/\bthe same ranks\b/g, 'the same letters'],
  [/\bof that rank\b/g, 'of that letter'], [/\bThe rank it faces\b/g, 'The letter it faces'],
  [/\b2 random ranks are\b/g, '2 random letters are'], [/\bthose ranks replay\b/g, 'those letters replay'],
  [/\bFive randomly rolled ranks\b/g, 'Five randomly rolled letters'], [/\brerolls the ranks\b/g, 'rerolls the letters'],
  [/\ba second rank one above its own\b/g, 'a second letter, the next in the alphabet'],
  [/\bof the last rank you scored\b/g, 'of the last letter you scored'],
  // r909 (owner): tiles show a colour and no suit mark, so a sentence names the colour
  [/\bhearts AND diamonds\b/g, 'red AND yellow tiles'],
  [/\bEach heart\b/g, 'Each red tile'], [/\bEach club\b/g, 'Each blue tile'],
  [/\bDiamonds score\b/g, 'Yellow tiles score'], [/\bEach scored diamond\b/g, 'Each scored yellow tile'],
  [/\bsuits\b/g, 'colours'], [/\bsuit\b/g, 'colour'],
];
// The any-order Knack reads differently here (see free_assoc in js/data/knacks.js).
const LETTER_FREE_ASSOC_DESC = 'Tap letters in any order. A word counts if its letters can be arranged to spell it. The letters must be connected when played.';
