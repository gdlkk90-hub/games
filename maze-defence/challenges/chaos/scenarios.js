// chaos challenge definitions.
const chaosChallenges={
 power:challengeSpec('Unlimited Power','500% starting gold, 300% tower damage and 300% enemy count.',{category:'Chaos',enemy:300,adv:{startGold:500,towerDamage:300}}),
 jack:challengeSpec('Jack of All Trades','One of each structure type, except unlimited walls.',{category:'Chaos',rule:'jack',gold:160}),
 fire:challengeSpec('Fire Nation','Only fire offensive towers and fire traps; walls and support allowed. No flying enemies.',{category:'Chaos',rule:'fire',adv:{flying:false}}),
 iceage:challengeSpec('Ice Age','Only ice towers and ice traps; walls and support allowed. No flying enemies.',{category:'Chaos',rule:'ice',adv:{flying:false}}),
 lottery:challengeSpec('Tower Lottery','Start with Arrow and Anti-air. A random new offensive tower unlocks after each wave.',{category:'Chaos',rule:'lottery',gold:140}),
 chaos:challengeSpec('Chaos Theory','Every wave has a random modifier, including bosses.',{category:'Chaos',rule:'chaos'}),
 inflation:challengeSpec('Inflation','Construction and upgrade costs rise by 5% for each launched wave.',{category:'Chaos',rule:'inflation',gold:140}),
 glass:challengeSpec('Glass Cannon','300% tower damage, but only one life.',{category:'Chaos',adv:{towerDamage:300,lives:'1'}}),
 millionaire:challengeSpec('The Millionaire','Finish 50 waves with at least 100,000 gold in the bank.',{category:'Chaos',rule:'millionaire',waves:50,adv:{incomeGold:300,killGold:300,waveGold:300},gold:200})
};
