# 4d-payout-calculator

Tiny, dependency-free JavaScript library for **4D (4-digit) number maths** used in Malaysia and Singapore: unique arrangements, iBox / mBox splits, published prize tables, theoretical return and hit probability.

Maintained by [Lotto 4D](https://lotto4d.org). Try the interactive version: [4D Payout & iBox Calculator](https://lotto4d.org/tools/4d-calculator).

> **Informational and educational use only.** This library does not place bets, sell tickets or connect to any operator. Prize tables change; always confirm exact amounts with the official operator. 18+ · Play responsibly.

## Install

```bash
npm install 4d-payout-calculator   # once published; or copy index.js, it has no dependencies
```

Requires Node.js 16+.

## Quick start

```js
const c = require('4d-payout-calculator');

c.analyze('1234');
// { number: '1234', pattern: 'ABCD', ways: 24 }

c.systemCost('1234');                       // 24  (RM1 x 24 separate entries)
c.iboxPayout('1234', 'MY', 'big', 'first'); // 104 (RM2,500 / 24, rounded half-up)
c.straightPayout('MY', 'small', 'first');   // 3500
c.theoreticalReturn('MY', 'big');           // 0.64
c.hitProbability('big', 24);                // ~0.0538 (24 arrangements, any prize)
```

### Command line

```bash
node cli.js 1234 MY big
```

```
Number 1234  pattern ABCD  24 unique arrangement(s)
System (permutation) cost: RM24   iBox/mBox cost: RM1
Theoretical return (MY big): 64.0%

Tier          Numbers  Straight   iBox/mBox
first             1     RM2500      RM104
second            1     RM1000       RM42
third             1      RM500       RM21
special          10      RM180        RM8
consolation      10       RM60        RM3
```

## How 4D works (short version)

Each draw selects **23 winning numbers** from `0000`-`9999`: 1st, 2nd, 3rd, 10 Special and 10 Consolation. Every number has the same **1 in 10,000** chance for any single slot, whatever it did in earlier draws.

- **Big** covers all 23 slots. **Small** covers only 1st, 2nd and 3rd, with higher top prizes.
- **System / permutation**: one separate straight entry per unique arrangement, so the cost is `ways x stake`.
- **iBox / mBox**: one stake covers every arrangement and the straight prize is split by `ways`.

| Digit pattern | Example | Unique arrangements |
| --- | --- | --- |
| ABCD | `1234` | 24 |
| AABC | `1123` | 12 |
| AABB | `1122` | 6 |
| AAAB | `1112` | 4 |
| AAAA | `8888` | 1 |

### Malaysia straight prize table (RM1)

| Tier | Winning numbers | Big | Small |
| --- | --- | --- | --- |
| 1st | 1 | RM2,500 | RM3,500 |
| 2nd | 1 | RM1,000 | RM2,000 |
| 3rd | 1 | RM500 | RM1,000 |
| Special | 10 | RM180 | - |
| Consolation | 10 | RM60 | - |

Theoretical return is `64.0%` for Big and `65.0%` for Small: no strategy changes the long-run house edge.

### Malaysia iBox / mBox (RM1 total stake)

| Tier | 24-way Big / Small | 12-way Big / Small | 6-way Big / Small | 4-way Big / Small |
| --- | --- | --- | --- | --- |
| 1st | 104 / 146 | 208 / 292 | 417 / 583 | 625 / 875 |
| 2nd | 42 / 83 | 83 / 167 | 167 / 333 | 250 / 500 |
| 3rd | 21 / 42 | 42 / 83 | 83 / 167 | 125 / 250 |
| Special | 8 / 0 | 15 / 0 | 30 / 0 | 45 / 0 |
| Consolation | 3 / 0 | 5 / 0 | 10 / 0 | 15 / 0 |

Amounts are the straight prize divided by the number of arrangements and **rounded half-up to a whole unit**. Operators may round differently by a unit, so treat these as close estimates.

## API

| Function | Returns |
| --- | --- |
| `analyze(number)` | `{ number, pattern, ways }` |
| `permutations(number)` | Sorted array of all unique arrangements |
| `straightPayout(market, type, tier)` | Straight prize for a 1-unit stake |
| `iboxPayout(number, market, type, tier)` | iBox / mBox prize for a 1-unit total stake |
| `systemCost(number, unit = 1)` | Cost of buying every arrangement separately |
| `prizeTable(market, type, [number])` | Rows `{ tier, winningNumbers, straight, payout }` |
| `theoreticalReturn(market, type)` | Expected return per unit staked (`0.64`) |
| `hitProbability(type, ways = 1)` | Chance to hit at least one covered slot in one draw |

`market` is `"MY"` (RM) or `"SG"` (S$). `type` is `"big"` or `"small"`. `tier` is one of `first`, `second`, `third`, `special`, `consolation`. Invalid input throws `TypeError` or `RangeError`.

`hitProbability` uses an independent-slot approximation: `1 - (1 - slots / 10000) ^ ways`.

## Tests

```bash
npm test
```

## Related guides

- [How 4D payouts and odds work](https://lotto4d.org/guides/4d-payouts-odds)
- [How to play 4D](https://lotto4d.org/guides/how-to-play-4d)
- [4D number history checker](https://lotto4d.org/tools/4d-checker)
- [2026 Malaysia Special Draw calendar](https://lotto4d.org/tools/special-draw-2026)

## License

[MIT](LICENSE)
