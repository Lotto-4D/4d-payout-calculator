'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const c = require('./index');

test('analyze: pattern and arrangement counts', () => {
  assert.deepEqual(c.analyze('1234'), { number: '1234', pattern: 'ABCD', ways: 24 });
  assert.equal(c.analyze('1123').ways, 12);
  assert.equal(c.analyze('1122').ways, 6);
  assert.equal(c.analyze('1112').ways, 4);
  assert.equal(c.analyze('8888').ways, 1);
  assert.equal(c.analyze('0000').pattern, 'AAAA');
});

test('permutations: count matches ways and values are unique', () => {
  for (const n of ['1234', '1123', '1122', '1112', '8888', '0012']) {
    const list = c.permutations(n);
    assert.equal(list.length, c.analyze(n).ways, n);
    assert.equal(new Set(list).size, list.length, n);
    assert.ok(list.includes(n));
  }
});

test('invalid input is rejected', () => {
  assert.throws(() => c.analyze('123'), TypeError);
  assert.throws(() => c.analyze('12a4'), TypeError);
  assert.throws(() => c.straightPayout('XX', 'big', 'first'), RangeError);
  assert.throws(() => c.straightPayout('MY', 'huge', 'first'), RangeError);
  assert.throws(() => c.straightPayout('MY', 'big', 'fourth'), RangeError);
});

test('MY straight prize table', () => {
  assert.equal(c.straightPayout('MY', 'big', 'first'), 2500);
  assert.equal(c.straightPayout('MY', 'small', 'first'), 3500);
  assert.equal(c.straightPayout('MY', 'small', 'special'), 0);
  assert.equal(c.straightPayout('MY', 'big', 'consolation'), 60);
});

test('MY iBox payouts (RM1 total stake)', () => {
  const row = (n, type) => c.TIERS.map((t) => c.iboxPayout(n, 'MY', type, t));
  assert.deepEqual(row('1234', 'big'), [104, 42, 21, 8, 3]);
  assert.deepEqual(row('1234', 'small'), [146, 83, 42, 0, 0]);
  assert.deepEqual(row('1123', 'big'), [208, 83, 42, 15, 5]);
  assert.deepEqual(row('1123', 'small'), [292, 167, 83, 0, 0]);
  assert.deepEqual(row('1122', 'big'), [417, 167, 83, 30, 10]);
  assert.deepEqual(row('1122', 'small'), [583, 333, 167, 0, 0]);
  assert.deepEqual(row('1112', 'big'), [625, 250, 125, 45, 15]);
  assert.deepEqual(row('1112', 'small'), [875, 500, 250, 0, 0]);
});

test('SG iBox examples', () => {
  assert.equal(c.iboxPayout('1234', 'SG', 'big', 'first'), 83);
  assert.equal(c.iboxPayout('1112', 'SG', 'big', 'first'), 500);
});

test('system cost equals arrangement count', () => {
  assert.equal(c.systemCost('1234'), 24);
  assert.equal(c.systemCost('1112'), 4);
  assert.equal(c.systemCost('8888'), 1);
  assert.equal(c.systemCost('1234', 2), 48);
});

test('theoretical return', () => {
  assert.equal(c.theoreticalReturn('MY', 'big'), 0.64);
  assert.equal(c.theoreticalReturn('MY', 'small'), 0.65);
});

test('hit probability', () => {
  assert.ok(Math.abs(c.hitProbability('big') - 0.0023) < 1e-12);
  assert.ok(Math.abs(c.hitProbability('small') - 0.0003) < 1e-12);
  assert.ok(Math.abs(c.hitProbability('big', 24) - 0.0538) < 0.0002);
});

test('prizeTable shape', () => {
  const rows = c.prizeTable('MY', 'big', '1234');
  assert.equal(rows.length, 5);
  assert.deepEqual(rows[0], { tier: 'first', winningNumbers: 1, straight: 2500, payout: 104 });
  assert.equal(c.prizeTable('MY', 'big')[0].payout, 2500);
});
