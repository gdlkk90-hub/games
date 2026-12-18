# Complete six-slot loadout balance
Baseline: `6c35101fd644e8d38819d076c8f8c4175b5ce748`. All 100 recipe IDs and ordered sequences remain unchanged.

## Intent
A six-slot recipe can be stronger when correctly supported, but a six-slot loadout made of several smaller recipes must remain competitive. An approximate 100 / 105 / 108 / 112 / 120 power budget is a design direction, not a blanket damage multiplier or a guaranteed outcome on every map.

A modest complete-loadout coordination bonus activates only when six distinct, rarity-legal runes are equipped and the exact matched recipe partition qualifies. Participating damage tower families receive the following additional damage and attack-speed attributes, once per family. Binding instead receives the grounding duration bonus. Economy/support-only packages keep their original effects and caps. Legacy Combustion and Flamethrower are treated as one family, not two bonuses.

| Loadout | Damage | Haste | Binding duration |
|---|---:|---:|---:|
| 2+2+2 | +6% | +6% | +8% |
| 3+3 | +5% | +5% | +7% |
| 4+2 | +3.5% | +3.5% | +4% |
| 5+1 | +1.5% | +1.5% | +2% |
| 6 | No extra | No extra | No extra |

A five-slot recipe requires a sixth equipped rune for its coordination bonus. The loose rune retains its normal affixes, which are not included in these recipe-only benchmarks. Incomplete loadouts do not receive coordination bonuses, preserving early progression. The 6-slot capstone has its own distinctive mechanics; Judgement Day and Celestial Dominion were tuned up to retain their intended edge, and Heaven's Fall was incrementally adjusted. All original rune-level and stat caps still apply.

The recipe catalogue's Add recipe action now preserves already equipped runes, uses distinct available copies, tries both ends of the equipped sequence, and verifies existing matched recipes survive longest-match parsing. If adding is impossible, Replace loadout requires confirmation and never discards owned items. Active package effects are displayed in the rune summary.

## Reproduce
```sh
node tests/runeword-package-regression.cjs
node tests/runeword-strategy-regression.cjs
node tests/economy-regression.cjs
node tests/economy-rune-regression.cjs
node tests/runeword-balance-benchmark.cjs --packages --json /tmp/packages.json
node tests/runeword-balance-benchmark.cjs --extended --json /tmp/full.json
```

The package test validates 4,060 distinct legal 2+2+2 combinations, 267 distinct legal 3+3 combinations, 600 distinct legal 4+2 combinations (in that tested direction), and all 15 5+1 recipes with the benchmark's common filler rune. This is recipe legality coverage, not a combat simulation of each combination.

## Same-board damage results
Rounded mean recipe-only whole-board damage increase versus the same no-recipe board, using actual tier-3 branch-B combat across the same three seeded stress scenarios:
| Loadout | Physical lineup | Elemental lineup | Anti-air lineup |
|---|---:|---:|---:|
| 2+2+2 | +7% | +14% | +9% |
| 3+3 | +10% | +11% | +13% |
| 4+2 | +6% | +6% | +17% |
| 5+1 | +11% | +10% | +13% |
| 6 (Judgement Day, Abyssal Reign, Celestial Dominion respectively) | +11% | +19% | +20% |

These are selected legal examples, not the strongest possible combinations or a guaranteed ranking. Some control-based alternatives trade damage for delay and leak prevention. Six-slot advantages remain scenario-specific; e.g. the 5+1 Iron Legion ties Judgement Day in this particular physical setup while Tempest Sovereign reaches +27% on the tested anti-air lineup. The whole-board damage difference is not the same as the percentage improvement in recipe bonus alone. Ordinary rune affixes, signatures, levels, actual full campaign economy, all maps and live co-op playthroughs are still outside the benchmark.

Economy remains specialized: 3+3 Merchant's Dominion + Gilded Throne models 480G Market income and 139G average Royal Bank interest at full deposit; the 6-slot Empire's Ledger models 488G and 146G with improved Casino odds as well. Single-economy five-slot specialists still lead their own categories. These are fictional in-game gold, not guaranteed individual round outcomes.
