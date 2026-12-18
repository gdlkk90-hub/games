// Interest bands: [minimum rate %, maximum rate %, probability weight].
for(const [tier,branch,name,cost,upgradeCost,income,bankCapacity,bankBands] of [
 [1,0,'Bank',150,200,0,1000,[[-5,-1,40],[0,0,10],[1,5,35],[6,10,15]]],
 [2,0,'Savings Bank',200,350,0,1400,[[-10,-6,15],[-5,-1,25],[0,0,10],[1,10,35],[11,20,15]]],
 [3,0,'Royal Bank',350,0,0,2000,[[-15,-10,10],[-9,-1,25],[0,0,10],[1,10,30],[11,25,18],[26,50,7]]],
 [3,1,'Merchant Bank',350,0,30,1800,[[-5,-1,30],[0,0,10],[1,7,45],[8,15,15]]]
]){
 const lo=bankBands[0][0],hi=bankBands.at(-1)[1];
 const desc=lo+'% to +'+hi+'% interest on deposited gold per completed wave.'+(income?' Also '+income+'G fixed income per wave.':'')+' One bank per battlefield.';
 towerStats['bank:'+tier+':'+branch]=economicStat(name,cost,branch?'#b4c98b':'#d9bd79','¤',desc,{upgradeCost,income,bankInterest:true,bankCapacity,bankBands});
}
