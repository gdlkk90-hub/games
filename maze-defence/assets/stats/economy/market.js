towerStats['market:1:0']=economicStat('Market',100,'#d2ad68','¤','20G per completed wave. Maximum four income buildings.',{income:20,upgradeCost:150});
towerStats['market:2:0']=economicStat('Trading House',150,'#d4b57a','¤','55G per completed wave.',{income:55,upgradeCost:300});
towerStats['market:3:0']=economicStat('Royal Treasury',300,'#f0cd77','¤','140G per completed wave.',{income:140});
towerStats['market:3:1']=economicStat('Merchant Guild',300,'#b9c98b','¤','80G per wave +10% enemy bounty income.',{income:80,bounty:.1});
// Current construction prices and wave income (formerly overridden in economy-balance.js).
{
 const a=towerStats[statKey('market',1)],b=towerStats[statKey('market',2)],c=towerStats[statKey('market',3,0)],d=towerStats[statKey('market',3,1)];
 a.cost=125;a.upgradeCost=180;b.cost=180;b.upgradeCost=360;c.cost=d.cost=360;
}
for(const [tier,branch,income,bounty,desc] of [
 [1,0,15,0,'15G per completed wave. Maximum four Markets per battlefield.'],
 [2,0,40,0,'40G per completed wave.'],
 [3,0,100,0,'100G per completed wave.'],
 [3,1,60,.05,'60G per completed wave +5% enemy bounty income.']
])Object.assign(towerStats[statKey('market',tier,branch)],{income,bounty,desc});
