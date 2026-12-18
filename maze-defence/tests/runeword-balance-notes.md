# Runeword balance pass (100 recipes)
Baseline commit: `838664a0d6d3fefea5d6f4495ad2cf25bb0c2acc`.
All 100 IDs, rune sequences and slot counts remain unchanged: 30 / 25 / 20 / 15 / 10. Changes tune 36 recipes plus shared combat mechanics.

## Reproduce the tests
From the maze-defence directory:
```sh
node tests/runeword-strategy-regression.cjs
node tests/economy-regression.cjs
node tests/economy-rune-regression.cjs
node tests/runeword-balance-benchmark.cjs --extended --json /tmp/runeword-balance.json
```

The benchmark uses the production tower profiles, damage and resistance calculations, targeting, movement, attack logic, status reactions and support strength. It compares a recipe-only loadout with the same six towers and no recipe in three seeded 22-second stress scenarios (mixed ground, shielded boss/armour, and flying). It also checks already-legal alternative six-slot packages on identical branch-B lineups and tier-1 versions of all 55 early/specialization recipes. Economy is compared using the actual Market income, Royal Bank interest bands and Royal Casino payout weights.

The benchmark intentionally excludes ordinary rune affixes/signatures, mastery/veterancy, tower/mob special abilities beyond the combat/status path, map-specific pathfinding, whole-campaign gold budgets, and multiplayer. Recipe-only damage is measured across the entire six-tower board (not the percentage printed for an individual tower). Accumulated movement delay is secondary: faster kills can lower aggregate delay. These are controlled balance signals, not win rates or evidence of full campaign balance.

## Design adjustments
- Reduce exceptional two-slot flat bonuses and provide clearer useful three-slot specializations.
- Strengthen the conditional payoffs of weaker four- and five-slot builds, especially water and shield control; do not simply inflate every recipe.
- Abyssal Reign: +16% hits against two distinct afflictions, +50% total against three, retaining its slow propagation.
- Tempest Sovereign: rewards Soak, chill and stun; adds Cannon shatter synergy.
- Event Horizon: two-second shared shield-fracture cooldown and conditional shield-carrier damage; shield fracture scales with remaining shield up to three times base attack before potency/resistance.
- Judgement Day and Heaven's Fall: lower excessive damage/control stacking, retain their execution and anti-air identities.
- Empire's Ledger: diversification rather than superiority over every five-slot economy specialist.
- Poison aura reactions now see the actual aura source, respect existing coverage and avoid propagating its poison inside the same aura. Frost shatter also triggers on a lethal frozen-target hit.

## Results
Recipe-only median whole-board damage improvements versus the identical no-recipe lineup (stress benchmark, tier 3 branch A):
| Slots | Before | After |
|---|---:|---:|
| 2 | 1.1% | 1.2% |
| 3 | 1.7% | 1.7% |
| 4 | 3.0% | 2.9% |
| 5 | 4.3% | 4.9% |
| 6 | 3.5% | 5.7% |

Selected same-board branch-B recipe package comparisons, rounded average damage gain across three stress scenarios:
- Physical: 3 two-slot package +3%; 2 three-slot package +6%; Judgement Day +9%.
- Elemental: tested 3 two-slot package +11%; Abyssal Reign +19%; Event Horizon +15%. Ragnarok +6% on this lineup, which lacks Nature and Cannon for its full setup.
- Anti-air/control: 2 three-slot package +11%; Heaven's Fall (five slots) +11%; Celestial Dominion +17%; Tempest Sovereign +27%. These values are scenario and lineup dependent. The specialist's air advantage is deliberately situational.

Economy normalized at tier 3:
- Mercantile Dynasty: 550G average income per round for four Royal Treasuries (vs Empire's Ledger 488G).
- Royal Treasury: 2,600G bank deposit capacity, ~6.45% mean interest before rounding (vs Empire's Ledger 2,440G, ~5.98%). Interest varies each round; protection applies every fifth cleared wave.
- Fortune's Court: ~11.04% modeled net wager expectation, cap 625G (vs Empire's Ledger ~7.75%, cap 575G). This is fictional game gold, not guaranteed payout.

Outstanding: gameplay verification of all maps, late Abyssal floors, exact rolled-rune configurations, and co-op; re-evaluate control-heavy builds that trade raw damage for delaying enemies.
