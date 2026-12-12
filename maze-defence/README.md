# Maze Defence 2.0 — Asset Foundry

A static Three.js game served directly by GitHub Pages. No build step.

## Layout

- `index.html` — page markup and ordered deferred scripts.
- `styles.css` — all interface styling.
- `js/` — game state, data, pathfinding, construction, combat, controls, rendering and startup.
- `assets/models/tower/<family>/<variant>.js` — individual geometry instructions, with shared builder and materials.
- `assets/models/enemy/<species>.js` — individual articulated meshes and joint hierarchy.
- `assets/models/buildings/` — castle and cave geometry.
- `assets/models/environment/` — terrain, forest and river.
- `assets/animations/tower/<family>/<variant>.js` — muzzle location, flight timing, recoil and effect parameters.
- `assets/animations/enemy/<species>.js` — gait, turning and floating parameters.
- `assets/animations/effects.js` and `enemy/motion.js` — shared animation algorithms.
- `assets/textures/materials.js` — generated material textures.

All 28 combat towers and all 10 enemy species are individually editable. Assets are procedural JavaScript, not exported GLB files. Shared builders intentionally avoid duplicate geometry and animation code. Classic fallback models remain grouped separately.

## Run

Open the GitHub Pages URL or serve this folder with a local HTTP server. Three.js loads from its pinned CDN URL; the classic renderer is available if WebGL fails.

## Edit a model

Each tower file contains assembly/primitive/argument instructions. The builder dispatches these instructions into the existing Three.js geometry kit. Enemy files contain their joint hierarchy and model parts. To tune an attack, edit its matching animation file; gameplay damage and rates are in `js/data.js`. Add new script references in index.html when adding assets.

## Rollback

The original standalone V1.9 source remains in Git history at commit 5c04e21a7ff117e18765e9075cbbb43b2f215f5f.

## Combat Codex (2.1)
Every variant, wall, trap and enemy has an authoritative file under assets/stats/. Tower stats: physical/magic damage per hit, attackInterval (seconds), rangeTiles, splashTiles, armorPierce, magicPierce, criticalRate and criticalStrike (multiplier). Direct hits roll critical chance per target; damage-over-time and auras do not crit. Enemy stats: baseHP, movementSpeed (tiles/s), armor, magicResistance, elemental resistance and cylinder hitbox radius/height. Range, splash, trap and chain checks use the radius; projectiles remain visual, not physics collisions. Tower footprint is one tile as before. Wave scaling retained. General and elemental magic resistance multiply, with penetration applied to both.

## Command Deck (2.2)
The build palette and contextual inspector are HTML HUD overlays within the battlefield, not world-space meshes. Tap an empty tile to select it and open the palette, or use Build to arm a structure for repeat placement. Existing structures always take precedence when selected; tap them to inspect, upgrade or sell. Cancel/Escape clears the mode. Construction is locked during waves; inspection remains available. All camera gestures and both renderers remain supported.

## Iron Vanguard (2.3)
Four human rigs have tapered bodies, separate knees and ankles, distinct armour and weapon meshes. Their movement is driven by distance-based leg IK. Other species and combat stats remain unchanged.

## Bestiary (2.4)
Enemy Gallery shows every species using the battlefield geometry cache, separate preview scene and independent animation clock. Select a species, rotate or zoom, preview idle/movement/hit/death, and change the displayed wave statistics. Campaign simulation pauses while the Bestiary is open. A WebGL preview context is created on demand and reused. Stats stay available if WebGL is unavailable.

## Sculpted Legion (2.5)
Humanoids use custom cross-section geometry with smooth normals, sculpted body and limb contours, detailed helmets, separate cloth and metal materials, bevelled equipment and a folded articulated boss cape. The same assets are used in the battlefield and Bestiary. Existing hitboxes and stats are unchanged. Human gait hip height is adjusted for leg reach.

## Age of Siege (3.0)
50-wave campaign with boss encounters every five waves, endless and sandbox modes, four difficulties, eight special enemy types, ten bosses, summoned minions, market upgrades, six nonstacking support buffs, commander powers, and eight permanent blessings. New enemy visuals reuse tinted existing rigs; economic buildings have simple original geometry. The original closest-to-exit targeting remains. The dragon uses continuous flight to avoid path teleporting. Balance is provisional.

3.0.1: adds Hardcore and no-market Challenge modes, actual damage dealt tracking (including direct hits, status damage and shield absorption), and alternating dragon flight. Flight transition projects to the closest valid route point; this can cause a short position correction. No-target meteor cannot spend its cooldown. New maps and bespoke expansion rigs are not included in this release.

3.0.2: Removes all commander abilities, their controls, cooldowns and combat effects. Support structures, boss abilities and blessings remain.

## 3.0.3 — Guilds & Kingdoms
Ten independent architecture assets: market, trading house, royal treasury, merchant guild and six support buildings. Same merged, textured Three.js tower asset system and gallery, plus animated arcane shrine, clockwork mechanism and sacred shrine. Combat and economy statistics unchanged. Classic fallback retains simplified geometry.

3.0.4: Woven fabric and staggered roof-tile textures, GPU-waved War Banner anchored at its crossbar, separate Combat/Economy/Support gallery tabs with larger clickable model previews, responsive support cards, colored selected support radius and paused battle simulation while the tower gallery is open. No gameplay balancing changes.

3.0.5: Structures constructed during the current build phase refund 100% of actual invested gold (including same-phase upgrades) until the next wave starts. Existing structures retain the 70% refund, including any upgrades. The inspector shows the live refund rate and value.

3.0.6: Fixes reward mistakenly used as render scale for expansion enemies. Named model/scale properties now drive size. Human-sized Cleric and Necromancer with unique robed Three.js rigs and staffs; adjusts oversized bosses and hitboxes. Original HP, abilities and rewards unchanged; classic fallback retains base silhouettes. Other expansion bosses retain existing recolored rigs.

3.0.7: Unique procedural silhouettes for all expansion enemies, including true winged dragon/gargoyle, slime, scorpion, spiders, golems, robed spirits, skeleton and distinctive human equipment. Distinct creature movement and rebuilt fire, storm and venom models. Combat stats unchanged. Classic fallback retains legacy silhouettes.

3.0.8: Infantry renamed Skeleton Warrior and rebuilt as an armoured skeletal swordsman; Runner replaced by four-legged Grave Hound with canine muzzle, pointed ears, tail and gallop. Original enemy IDs, health, speed, resistances, reward and wave composition preserved. Grave Hound hitbox height reduced to match its low profile; summoned Skeleton remains an unarmoured minion. Classic fallback retains old silhouettes.

3.1.2: Removed the entire Flak Cannon family (all four variants). Shackle Tower renamed Binding Totem, with existing upgrades, grounding mechanics, costs and stats unchanged. Skyward Crossbow remains the dedicated damage-dealing aerial defence.

3.1.3: Enlarged and differentiated the Skyward Crossbow and Binding Totem families. Crossbow limbs span 26/30/34/38 world units against a 38-unit roof; stock length 30/34/36/46. Binding rings and crystals grow with tier; reinforced anchors, chain links, secondary rings and a multi-target cage for Prison of Chains. Projectile origins updated; gameplay stats unchanged. Classic fallback scaled to match.

## V3.2 — Trials of the Horde
12 announced, cached random wave modifiers on eligible non-boss waves from wave 6; sandbox excluded. Two new 1-tile fixed-range ground area tower families (Blade and Burning), four models each. Floating effective damage (batched for readability), actual gold rewards, bone collapse and golem fragments, persistent magical grounding links, Veteran/Elite promotion rings and labels. Existing targeting retained. Modifiers and new tower values are provisional; browser playtesting outstanding.

3.2.1 — Economy balance: higher construction and upgrade prices, support costs increased, market tiers yield 15/40/100 or 60G plus 5% bounty. Wall/trap prices, initial gold, refunds, enemy combat stats and all tower damage unchanged. Initial tuning, not full campaign playtested.

## V3.3 — The Citadel
Selectable second 21×21 battlefield: four cardinal spawn caves, one central 3×3 fortified castle with four reserved gates and shared lives. All four ground paths must remain open; flying units follow direct paths. Spawns rotate through lanes; boss approach rotates every fifth wave. Separate static 3D scenery groups and flat/classic representations. Original Crossroads retains its routes and economy. Map selection is available before wave 1 (reset first after starting). Same wave sizes, starting resources and enemy statistics; Citadel has shorter initial routes and is not fully balance-tested.

3.3.1 — Citadel enlarged to 31×31; Crossroads remains 21×21. Four symmetric 14-tile direct approaches and a compact central castle (85% width/depth, 80% height, same protected 3×3 footprint). Map changes reload page to rebuild dimension-dependent GPU buffers and camera, preserving mode/difficulty. Default camera fits both grids; combat stats and starting resources unchanged.

## V3.4 — The Labyrinth
Map definitions now live in maps/crossroads, maps/citadel and maps/labyrinth; map-specific scenery is separate from shared assets. maps/siege documents the planned destructive-combat map (not playable yet). Labyrinth: 31×31, four corner spawns, central sanctuary, permanent ruins and 24 random rune tiles (four of each type, one per quadrant), fixed until reset. Blade and Burning families now have a fixed two-tile radius at all tiers; no range buffs extend it. Costs and damage otherwise unchanged.

3.4.1 — Multi-step construction Undo button and Ctrl/Cmd+Z. Reverses successful builds, upgrades and sales in reverse order, restoring exact gold deltas, tower state and paths. History clears when starting a wave or resetting; unavailable during combat or blessing selection. Other gold changes are not undone.

## V3.5 — The Siege
Fourth playable 31×31 map: Ironhold, three approaches. Siege enemies replace a few normal units from waves 6, 11, 16, 26 and 36. Fixed structural damage; wave-scaled enemy HP initially tuned lower than proposals. Walls 500 HP, towers 750/1250/2000, supports 650, markets 550/900/1400; traps untargetable. Repair price up to 40% invested cost proportional to damage, min 1G. Upgrade retains health fraction; repairs undoable. Destruction removes structures and recomputes enemy future route suffix without teleportation. Five rigs, structural HP, smoke, hit feedback, rubble. Siege units exclusive to Siege campaigns and sandbox spawning. Logic tested with fixtures, full browser playtest outstanding.

3.5.1 — Ironhold moved to the southern edge (column 16, row 30 of 31; protected 3×3 footprint). North, east and west spawn positions unchanged, with equal 28-tile initial ground routes. All renderers use the registered objective tile; other maps unchanged.

## V4.0 — PeerJS co-op alpha
Host or join a fresh 2–4 player campaign on any of the four maps. Room codes encode battlefield and difficulty, and invitations load the matching map. PeerJS 1.5.5 connects through its public signalling service; explicit public STUN configuration, no paid TURN or API keys. Host alone runs the simulation, validates guest construction commands, and broadcasts full authoritative snapshots (about 6.7 Hz in combat, 2.2 Hz in prep). Guests interpolate movement and can build, sell, upgrade and repair. Shared team gold/lives/blessings; solo balancing unchanged. Host controls waves, speed and blessings; multiplayer undo and reset disabled. Disconnect ends a guest session; no migration or reconnect persistence. No Discord integration yet. Singleplayer never loads PeerJS. Network fixture tests, actual two-browser internet test required.

## V4.1 — 1v1 Versus
Separate host-authoritative battlefields, independent gold/lives, same map and initial rune locations, shared wave trials, ready check. No markets or blessings. Barracks are off-board permanent purchases; one additional enemy per owned barracks per round, with +1 to +7G income upon clearing a round, 20 total cap, no bounty for sent enemies. Match ends when either side falls; both clearing wave 50 compares remaining lives, equal lives draws. PeerJS connection unchanged; protocol v2. No reconnect or migration.

## V4.2 — Live rival view
Versus players can toggle their own and opponent's 3D/top-down battlefield and click the live minimap. Both simulations stay on the host; guest receives a separate rival snapshot and interpolates enemy positions. Rendering swaps board references synchronously and restores them in finally; spectator clicks cannot construct, upgrade, sell or repair. Own gold, lives, readiness and barracks remain visible and independent. All four maps supported. Multiplayer protocol v3; both clients need the updated version. No live internet/browser test yet.

## V4.3 — Field intelligence and early waves
Click a build card for a persistent inline stat panel, including unaffordable structures. The early-wave button starts the next ordinary wave immediately while the original wave's unspawned enemies keep spawning at original scaling. At most two waves overlap; both must clear before their combined base/income rewards are paid. No skipping past boss waves or across special trials, no early waves in Sandbox or Versus, co-op host controls early waves. No enemy deletion or free income. Multiplayer protocol v4.

## V4.4 — Freeplay
Singleplayer Freeplay is an unlimited-wave, unlimited-life mode with ordinary starting gold, construction costs, income, blessings, enemy scaling and boss rounds. Leaks are recorded but never decrease lives or end a run; escaped enemies pay no bounty. Supports all four maps and all four difficulties. Endless remains a survival challenge with finite lives, Sandbox retains custom enemy spawning and extra gold. Online rooms remain campaign-based; no protocol change.

## V4.5 — Wave Rush
Repeatedly click Send Wave while combat is active to launch every successive wave up to the mode's limit, including boss and trial rounds. Earlier spawn queues keep their original stats, lane assignment and modifiers. Gold for all launched rounds is paid once the field clears, with one blessing selection per cleared boss round (unless campaign ends). A Spellstorm affects towers for the overlapping combat period. Normal spawns wait at 220 live enemies to protect performance; queued enemies are not discarded. Singleplayer and host-controlled co-op; Versus retains its synchronized ready checks. Protocol v5.

## V4.6 — Custom Battle
Options before wave one: Frontier (1 side), Crossroads (2), Triad (3, random cardinal edge fortress), Citadel (4). Labyrinth and Siege remain available. Enemy count and gold sliders 20–300% in 20-point steps. Regular enemy counts rounded proportionally; bosses retained. Resources scale initial gold, kill bounty, round rewards and income, not prices. Sandbox manual spawning and extra gold unchanged. Multiplayer codes encode options and castle orientation (11 characters or 12 for Versus). Protocol v6; apply before hosting. Settings locked mid-match.
