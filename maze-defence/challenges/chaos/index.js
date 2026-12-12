// chaos challenge definitions
const chaosChallenges={
 power:challengeSpec('Unlimited Power','500% starting gold, 300% tower damage and 300% enemy count.',{category:'Chaos',enemy:300,adv:{startGold:500,towerDamage:300}}),
 jack:challengeSpec('Jack of All Trades','One of each structure type, except unlimited walls.',{category:'Chaos',rule:'jack',gold:160}),
 fire:challengeSpec('Fire Nation','Only fire offensive towers and fire traps; walls and support allowed. No flying enemies.',{category:'Chaos',rule:'fire',adv:{flying:false}}),
 iceage:challengeSpec('Ice Age','Only ice towers and ice traps; walls and support allowed. No flying enemies.',{category:'Chaos',rule:'ice',adv:{flying:false}}),
 lottery:challengeSpec('Tower Lottery','Start with Arrow and Anti-air. A random new offensive tower unlocks after each wave.',{category:'Chaos',rule:'lottery',gold:140}),
 chaos:challengeSpec('Chaos Theory','Every wave has a random modifier, including bosses.',{category:'Chaos',rule:'chaos'}),
 inflation:challengeSpec('Inflation','Construction and upgrade costs rise by 5% for each launched wave.',{category:'Chaos',rule:'inflation',gold:140}),
 glass:challengeSpec('Glass Cannon','300% tower damage, but only one life.',{category:'Chaos',adv:{towerDamage:300,lives:'1'}}),
 millionaire:challengeSpec('The Millionaire','Finish 50 waves with at least 100,000 gold in the bank.',{category:'Chaos',rule:'millionaire',waves:50,adv:{incomeGold:300,killGold:300,waveGold:300},gold:200}),
 tiny:challengeSpec('Death by a Thousand Cuts','20% tower damage but 300% attack speed. Cheap construction, 25 waves.',{category:'Chaos',gold:160,adv:{towerDamage:20,towerSpeed:300,buildPrice:60}}),
 rich:challengeSpec('Gold Rush','500% starting gold, 300% kill rewards and 300% enemies.',{category:'Chaos',enemy:300,adv:{startGold:500,killGold:300}}),
 fog:challengeSpec('Blind Defence','No wave preview; enemy composition and bosses are randomized.',{category:'Chaos',adv:{fog:true,randomMobs:true,randomBoss:true}}),
 traps:challengeSpec('It’s a Trap!','Offensive structures must be single-use floor traps. No flying enemies. Double gold.',{category:'Chaos',gold:200,rule:'traps',adv:{flying:false,buildPrice:60}}),
 sniper:challengeSpec('Across the Map','200% tower range but 50% movement speed for enemies.',{category:'Chaos',adv:{towerRange:200,mobSpeed:50}}),
 twins:challengeSpec('Double Trouble','Two bosses on every fifth wave. Double rewards to build your defence.',{category:'Chaos',gold:200,rule:'twins'}),
 cheap:challengeSpec('Everything Must Go','20% building cost, 50% tower range and 300% enemies.',{category:'Chaos',enemy:300,adv:{buildPrice:20,towerRange:50}}),
 panic:challengeSpec('Panic at the Citadel','Four fronts, 200% enemy speed, 200% enemies and automatic waves every 30 seconds after wave one.',{category:'Chaos',map:'citadel',enemy:200,gold:200,rule:'clock',adv:{mobSpeed:200,divine:false}})
};
