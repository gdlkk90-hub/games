# Targeted runeword viability pass
Baseline: a6ec2eadde1f3c71e6eeb89f0329e62cdd4be7ce. All 100 names, IDs, ordered recipes, rarity requirements and slot counts preserved. Economy and complete-loadout coordination bonuses unchanged.

12 recipes tuned:
- Marksman: critical damage and armour penetration make the critical build distinct from Quickdraw.
- First Volley: accessible two-Common early recipe gets modest attack speed and damage; Quickdraw retains its higher haste.
- Conductive Rain: more persistent Soak and stronger conditional Shock payoff.
- Pandemic: an additional poison-spread trigger on burning poisoned enemies, so the poison/fire build no longer requires an unrelated Blade or armour-corrosion tower. It shares the existing per-enemy poison spread cooldown, target count, radius, potency cap and no-recursion rules.
- Thorned Path: more reliable root/bleed setup.
- Sky Anchor: stronger anti-air focus and grounding synergy.
- Rootstorm: stronger planted/soaked target payoffs across Nature, Water, Shock and Ice.
- Riptide: deeper Soak/control interaction and pushback, still excludes bosses and flyers.
- Drowned Legion: corrosion beneficiaries across Cannon, Arrow and Blade with longer Soak.
- Prismatic Arsenal: all five elements contribute to dual-affliction payoff; Sun retains triple-affliction finisher.
- Ragnarok: more reliable cold/fire synergy and Cannon shatter setup without changing shared cooldown.
- Event Horizon: retains shield specialty while rewarding elemental setups against unshielded enemies.

## Reproduce
From maze-defence:
```sh
git show a6ec2eadde1f3c71e6eeb89f0329e62cdd4be7ce:maze-defence/modes/abyss/runewords.js > /tmp/previous-runewords.js
node tests/runeword-balance-benchmark.cjs --viability --word-source /tmp/previous-runewords.js --json /tmp/before.json
node tests/runeword-balance-benchmark.cjs --viability --json /tmp/after.json
node tests/runeword-balance-benchmark.cjs --extended --json /tmp/all.json
node tests/runeword-strategy-regression.cjs
node tests/runeword-package-regression.cjs
node tests/economy-regression.cjs
node tests/economy-rune-regression.cjs
```

Targeted panel averages recipe-only whole-board damage gain across three scenarios, two tier-3 branch/seed pairs. Both baseline and new version run the same boards and RNG seeds; five-slot examples use the same Common filler rune and coordination bonus. Tier-1 results are measured separately for two/three-slot recipes. Arrow-focused tests run three Arrow towers plus Cannon, Ice and Poison. Not a win-rate test.

| Recipe | Before | After |
|---|---:|---:|
| Marksman | +0.3% | +0.5% |
| First Volley | +0.3% | +0.5% |
| Conductive Rain | +0.8% | +2.0% |
| Pandemic | +1.4% | +4.0% |
| Thorned Path | +0.8% | +3.5% |
| Sky Anchor | +3.5% | +4.8% |
| Rootstorm | -0.8% | +1.5% |
| Riptide | -1.5% | +4.4% |
| Drowned Legion | +4.1% | +7.9% |
| Prismatic Arsenal | +7.7% | +15.1% |
| Ragnarok | +6.6% | +16.8% |
| Event Horizon | +10.3% | +13.3% |

Marksman on the Arrow-focused tier-1 board: +5.1% to +7.7%; both advanced branches also improve. First Volley on the same early board: +0.9% to +2.2%, mixed advanced results, appropriate for a two-Common starter rather than an endgame specialist. Drowned Legion's accumulated movement delay improved but its average leak outcome became slightly worse; control is not reliably equivalent to leak prevention. Rootstorm remains modest in raw damage.

No guarantee of all recipes being viable in every situation. Need full campaign/Abyssal playthroughs, multiple layouts, rarity/affixes, tower mastery, player strategies, actual gold budget and co-op verification. No new recipe IDs or art required.
