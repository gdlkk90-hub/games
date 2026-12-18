// V3.2.1 economy tuning. Loaded after all original stat definitions.
// Prices: construction, Tier II upgrade, Tier III upgrade (either branch).
const economyPrices={
  "arrow": [
    60,
    60,
    90
  ],
  "flamejet": [
    125,
    90,
    140
  ],
  "flame": [
    95,
    75,
    115
  ],
  "cannon": [
    110,
    85,
    130
  ],
  "ice": [
    85,
    65,
    100
  ],
  "poison": [
    100,
    80,
    120
  ],
  "shock": [
    140,
    105,
    165
  ],
  "antiair": [
    110,
    140,
    270
  ],
  "shackle": [
    125,
    175,
    295
  ],
  "blade": [
    90,
    115,
    190
  ],
  "burning": [
    100,
    120,
    200
  ],
  "market": [
    125,
    180,
    360
  ]
};
for(const [type,[base,second,third]] of Object.entries(economyPrices)){
 const a=towerStats[statKey(type,1)],b=towerStats[statKey(type,2)],c=towerStats[statKey(type,3,0)],d=towerStats[statKey(type,3,1)];
 if(!a||!b||!c||!d)throw Error('Missing economy family: '+type);
 a.cost=base;a.upgradeCost=second;b.cost=second;b.upgradeCost=third;c.cost=d.cost=third;
}
// Keep maze walls and traps affordable.
for(const [type,cost] of Object.entries({banner:125,shrine:135,watch:140,clock:165,sacred:125,guild:165})){towerStats[statKey(type)].cost=cost;supportBuildings[type][1]=cost}
for(const [tier,branch,income,bounty,desc] of [
 [1,0,15,0,'15G per completed wave. Maximum four Markets per battlefield.'],
 [2,0,40,0,'40G per completed wave.'],
 [3,0,100,0,'100G per completed wave.'],
 [3,1,60,.05,'60G per completed wave +5% enemy bounty income.']
])Object.assign(towerStats[statKey('market',tier,branch)],{income,bounty,desc});
