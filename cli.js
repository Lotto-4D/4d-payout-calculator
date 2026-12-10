#!/usr/bin/env node
'use strict';

const c = require('./index');

const [num, marketArg = 'MY', typeArg = 'big'] = process.argv.slice(2);
if (!num || num === '-h' || num === '--help') {
  console.log('Usage: 4d-payout <number> [MY|SG] [big|small]\nExample: 4d-payout 1234 MY big');
  process.exit(num ? 0 : 1);
}

try {
  const market = marketArg.toUpperCase();
  const type = typeArg.toLowerCase();
  const info = c.analyze(num);
  const cur = c.PRIZE_TABLES[market].currency;
  console.log(`Number ${info.number}  pattern ${info.pattern}  ${info.ways} unique arrangement(s)`);
  console.log(`System (permutation) cost: ${cur}${c.systemCost(num)}   iBox/mBox cost: ${cur}1`);
  console.log(`Theoretical return (${market} ${type}): ${(c.theoreticalReturn(market, type) * 100).toFixed(1)}%\n`);
  console.log('Tier          Numbers  Straight   iBox/mBox');
  for (const r of c.prizeTable(market, type, num)) {
    console.log(`${r.tier.padEnd(13)} ${String(r.winningNumbers).padStart(5)}  ${(cur + r.straight).padStart(9)}  ${(cur + r.payout).padStart(9)}`);
  }
} catch (e) {
  console.error('Error: ' + e.message);
  process.exit(1);
}
