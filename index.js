'use strict';

/**
 * 4d-payout-calculator
 * Dependency-free helpers for 4-digit (4D) number maths: permutations, iBox/mBox splits,
 * published prize tables, theoretical return and hit probability.
 *
 * Informational use only. Always confirm exact amounts with the official operator.
 */

/** Prize tiers in draw order, and how many winning numbers each tier has per draw. */
const TIERS = Object.freeze(['first', 'second', 'third', 'special', 'consolation']);
const SLOTS = Object.freeze({ first: 1, second: 1, third: 1, special: 10, consolation: 10 });
const TOTAL_SLOTS = 23;
const SPACE = 10000; // 0000-9999

/**
 * Published straight-bet prize tables for a 1-unit stake.
 * MY = Malaysia (RM1), SG = Singapore Pools (S$1). Small does not cover special/consolation.
 */
const PRIZE_TABLES = Object.freeze({
  MY: Object.freeze({
    currency: 'RM',
    big: Object.freeze({ first: 2500, second: 1000, third: 500, special: 180, consolation: 60 }),
    small: Object.freeze({ first: 3500, second: 2000, third: 1000, special: 0, consolation: 0 }),
  }),
  SG: Object.freeze({
    currency: 'S$',
    big: Object.freeze({ first: 2000, second: 1000, third: 490, special: 250, consolation: 60 }),
    small: Object.freeze({ first: 3000, second: 2000, third: 800, special: 0, consolation: 0 }),
  }),
});

function assertNumber(number) {
  const s = String(number);
  if (!/^\d{4}$/.test(s)) throw new TypeError('A 4D number must be exactly 4 digits, e.g. "0123". Got: ' + JSON.stringify(number));
  return s;
}

function assertMarket(market) {
  if (!PRIZE_TABLES[market]) throw new RangeError('Unknown market "' + market + '". Use "MY" or "SG".');
  return PRIZE_TABLES[market];
}

function assertType(type) {
  if (type !== 'big' && type !== 'small') throw new RangeError('type must be "big" or "small".');
  return type;
}

function assertTier(tier) {
  if (!TIERS.includes(tier)) throw new RangeError('tier must be one of: ' + TIERS.join(', '));
  return tier;
}

/** Half-up rounding to a whole currency unit (2.5 -> 3). */
function roundHalfUp(n) {
  return Math.floor(n + 0.5 + 1e-9);
}

/**
 * Describe the digit pattern of a number.
 * @returns {{ number: string, pattern: string, ways: number }}
 *  ways = count of unique arrangements (24, 12, 6, 4 or 1).
 */
function analyze(number) {
  const s = assertNumber(number);
  const counts = {};
  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;
  const shape = Object.values(counts).sort((a, b) => b - a).join('');
  const map = {
    1111: ['ABCD', 24],
    211: ['AABC', 12],
    22: ['AABB', 6],
    31: ['AAAB', 4],
    4: ['AAAA', 1],
  };
  const [pattern, ways] = map[shape];
  return { number: s, pattern, ways };
}

/** All unique arrangements of the number, sorted ascending. */
function permutations(number) {
  const s = assertNumber(number);
  const out = new Set();
  const walk = (prefix, rest) => {
    if (!rest.length) { out.add(prefix); return; }
    for (let i = 0; i < rest.length; i++) walk(prefix + rest[i], rest.slice(0, i).concat(rest.slice(i + 1)));
  };
  walk('', s.split(''));
  return [...out].sort();
}

/** Straight (exact order) payout for a 1-unit stake. */
function straightPayout(market, type, tier) {
  const t = assertMarket(market);
  return t[assertType(type)][assertTier(tier)];
}

/**
 * iBox / mBox payout for a 1-unit total stake: the straight prize split across all
 * unique arrangements, rounded half-up to a whole currency unit.
 * (Operators' own rounding can differ by a unit - verify with the operator.)
 */
function iboxPayout(number, market, type, tier) {
  const { ways } = analyze(number);
  return roundHalfUp(straightPayout(market, type, tier) / ways);
}

/** Cost of buying every arrangement as separate straight (system / permutation) entries. */
function systemCost(number, unit = 1) {
  return analyze(number).ways * unit;
}

/** Full prize rows for one market/type, optionally split for an iBox number. */
function prizeTable(market, type, number) {
  assertMarket(market); assertType(type);
  const ways = number === undefined ? 1 : analyze(number).ways;
  return TIERS.map((tier) => ({
    tier,
    winningNumbers: SLOTS[tier],
    straight: straightPayout(market, type, tier),
    payout: ways === 1 ? straightPayout(market, type, tier) : iboxPayout(number, market, type, tier),
  }));
}

/** Expected return per 1 unit staked (all prize slots, straight bet). */
function theoreticalReturn(market, type) {
  assertMarket(market); assertType(type);
  let total = 0;
  for (const tier of TIERS) total += straightPayout(market, type, tier) * SLOTS[tier];
  return total / SPACE;
}

/**
 * Chance that a single number (or all its arrangements for iBox) hits at least one
 * covered prize slot in one draw. Independent-slot approximation.
 */
function hitProbability(type, ways = 1) {
  assertType(type);
  const slots = type === 'big' ? TOTAL_SLOTS : 3;
  return 1 - Math.pow(1 - slots / SPACE, ways);
}

module.exports = {
  TIERS, SLOTS, TOTAL_SLOTS, PRIZE_TABLES,
  analyze, permutations, straightPayout, iboxPayout, systemCost,
  prizeTable, theoreticalReturn, hitProbability,
};
