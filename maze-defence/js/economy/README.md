# Economy modules
- shared.js: shared permission, wallet and transaction helpers.
- market.js: passive income and kill bounty calculations.
- banking.js: deposit and withdrawal logic and wave-end randomized interest.
- gambling.js: wager odds and per-wave state, including sell/rebuild protection.

Building stats live in assets/stats/economy; model configurations live in assets/models/tower/market, bank and casino. Classic geometry supplies shared primitives to family-specific models. Rune modifiers remain in modes/abyss. The game loads all economy scripts before battle startup.
