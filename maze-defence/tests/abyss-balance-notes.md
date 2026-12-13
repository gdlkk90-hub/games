# Abyssal floor balance pass

Baseline: 25d3a46012798fcb9137efdb6ccdb7eef2b35919.

Floor HP and mob counts: B1 1.5x HP / 100% mobs / 500G / +0% kill bounty; B2 2x HP / 110% mobs / 550G / +5% kill bounty; B3 2.7x HP / 120% mobs / 600G / +10% kill bounty; B4 3.4x HP / 130% mobs / 650G / +15% kill bounty; B5 4.2x HP / 140% mobs / 700G / +20% kill bounty; B6 5x HP / 150% mobs / 750G / +25% kill bounty; B7 6x HP / 160% mobs / 800G / +30% kill bounty; B8 7x HP / 170% mobs / 850G / +35% kill bounty; B9 8x HP / 180% mobs / 900G / +40% kill bounty; B10 9x HP / 190% mobs / 950G / +45% kill bounty.

Boss selection in Abyssal and Co-op trials unlocks stronger boss candidates as waves advance; existing non-Abyss modes, rarity gates, wave 30 unlocks, and +20% HP per Ascension remain unchanged.

Headless tests used the original game battle logic with rendering, UI and network services stubbed; tower profile caching per wave/tier/branch; one deterministic Frontier maze and a greedy construction/upgrade strategy. These were independent floor attempts with fixture rune loadouts, not an earned-inventory progression campaign. Seed 12345: B1 without runes and B2–B10 with selected rarity-appropriate max-roll fixtures all cleared wave 30 (remaining lives 15,15,15,15,15,15,15,15,9,15). Alternate seed 76543 and mid-range rolls: B1/B3/B5/B7/B9/B10 cleared wave 30 (12,20,20,20,20,16 lives). Ascension I/III/V with midpoint rolls and levels 3/3/5 cleared wave 30 (13/9/1 lives). Results indicate improved viability, not a guarantee of optimal balance. Full browser rendering, multiplayer, other maps, earned progression and later waves remain untested. Existing checkpoints retain gold and structures; new enemy scaling applies to future spawns.
