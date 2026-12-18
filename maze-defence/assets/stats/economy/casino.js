// Wagers use battle gold only; payout multipliers include the original wager.
for(const [tier,branch,name,cost,upgradeCost,casinoWager,casinoBets] of [
 [1,0,'Gambling Hall',125,175,100,1],[2,0,'Fortune House',175,275,250,1],
 [3,0,'Royal Casino',275,0,500,1],[3,1,'Gambler’s Den',275,0,250,2]
]){
 towerStats['casino:'+tier+':'+branch]=economicStat(name,cost,'#c89ce9','♢','Wager up to '+casinoWager+'G per bet. '+casinoBets+' bet'+(casinoBets===1?'':'s')+' per wave preparation. One gambling hall per battlefield.',{upgradeCost,casinoWager,casinoBets});
}
