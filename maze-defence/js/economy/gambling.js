// Per-wave wager limits, weighted outcomes and casino transactions.
// One shared wager counter per battlefield, preserved even if the hall is sold/rebuilt.
let casinoRound={wave:-1,count:0,last:''};
const casinoOdds=[[10,.5],[5,2.5],[3,8],[2,19],[1,20],[0,50]];
function casinoPayoutBands(){const boost=Math.min(.20,Math.max(0,abyssEconomy('casinoOdds',true)));return casinoOdds.map(([mult,weight])=>[mult,weight*(mult>1?1+boost:1)])}
function casinoUsed(){return casinoRound.wave===wave?casinoRound.count:0}
function casinoTransaction(t,d,action,amount,wallet){
 if(action==='wager'&&d.casinoWager){if(amount>wallet||amount>d.casinoWager||casinoUsed()>=d.casinoBets)return false;const used=casinoUsed(),[mult]=weightedChoice(casinoPayoutBands(),1);const payout=amount*mult+(mult===0?Math.floor(amount*Math.min(.15,Math.max(0,abyssEconomy('casinoLossGuard',true)))):0);casinoRound={wave,count:used+1,last:mult+'× payout · '+(payout-amount>=0?'+':'')+(payout-amount)+'G'};economyAdjust(payout-amount);if(typeof wordTrackCasino==='function')wordTrackCasino(amount,payout,mult);if(typeof economyLogCasino==="function")economyLogCasino(amount,payout,mult)}

 else return false;
 return true;
}
