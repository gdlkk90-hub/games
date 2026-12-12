// combat challenge definitions.
const combatChallenges={
 frontier25:challengeSpec('Frontier Trial','One entrance, 25 standard waves.'),
 horde25:challengeSpec('Horde Defence','Two fronts, 300% enemies, 75% mob HP and 160% gold.',{map:'crossroads',enemy:300,hp:75,gold:160}),
 citadel50:challengeSpec('Citadel Veteran','Four fronts, 250% mobs and HP. Survive 50 waves.',{map:'citadel',difficulty:'nightmare',enemy:250,hp:250,waves:50}),
 endlesshorde:challengeSpec('The Endless Horde','300% enemy count and 75% mob HP for 50 waves.',{enemy:300,hp:75,gold:160,waves:50}),
 bossrush:challengeSpec('Boss Rush','A boss joins every wave, including the first. Prepare for 25 waves.',{gold:200,rule:'bossrush',adv:{bossEvery:'1',divine:false}}),
 fast:challengeSpec('Too Fast, Too Furious','Enemies move at 200% speed.',{adv:{mobSpeed:200}}),
 immortal:challengeSpec('The Immortal Legion','300% mob HP and 2% HP regeneration per second.',{hp:300,gold:160,rule:'regen'}),
 skies:challengeSpec('Death from Above','Non-boss enemies are flying units. Build anti-air defences.',{gold:160,rule:'skies'})
};
