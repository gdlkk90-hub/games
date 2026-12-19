// Deposit balances, weighted interest settlements and bank transactions.
function bankPrincipal(t){return Math.max(0,Math.floor(Number(t?.bankDeposit)||0))}
function bankRate(d,random=Math.random){
 // Bank-specialized Prosperity boosts positive interest weight only.
 const boost=Math.max(0,Math.min(.5,abyssEconomy('bankOdds',true)));
 const bands=d.bankBands.map(b=>[b[0],b[1],b[2]*(b[0]>0?1+boost:1)]);
 const [lo,hi]=weightedChoice(bands,2,random);return lo+Math.floor(random()*(hi-lo+1));
}
function settleBankInterest(trial=currentTrial,clearedWave=0){
 if(!economyEnabled()||advanced.unlimitedGold)return;
 for(const t of grid){if(t?.type!=='bank'||!bankPrincipal(t))continue;const d=stats(t),rate=bankRate(d),principal=bankPrincipal(t);
 const guard=typeof blessingBonus==='function'?blessingBonus('bankGuard'):0,gain=typeof blessingBonus==='function'?blessingBonus('bankGain'):0;
 const delta=Math.trunc(Math.min(principal,d.bankCapacity)*rate/100*(rate<0?(1-Math.min(.65,Math.min(.25,Math.max(0,abyssEconomy('bankLossGuard',true)))+guard))*(1-(clearedWave>0&&clearedWave%5===0?Math.min(1,Math.max(0,abyssEconomy('word_bankfloor',true))):0)):(trial?.[0]==='famine'?.5:1)*(1+gain)));
 if(typeof wordTrackBank==='function')wordTrackBank(t,d,rate,principal,delta,clearedWave);t.bankDeposit=Math.max(0,principal+delta);t.bankLastRate=rate;t.bankLastDelta=delta;if(typeof economyLogBank==="function")economyLogBank(t,rate,delta,clearedWave);
 }
}
function bankTransaction(t,d,action,amount,wallet){
 if(action==='deposit'&&d.bankInterest){if(amount>wallet||bankPrincipal(t)+amount>d.bankCapacity)return false;t.bankDeposit=bankPrincipal(t)+amount;economyAdjust(-amount)}
 else if(action==='withdraw'&&d.bankInterest){if(amount>bankPrincipal(t))return false;t.bankDeposit=bankPrincipal(t)-amount;economyAdjust(amount)}

 else return false;
 return true;
}
