// Passive wave income and enemy bounty multipliers.
function bountyMultiplier(trialKind=currentTrial?.[0],n=wave){return (abyssCombatActive()?abyssBattleFloor().bounty:1)*(abyssCombatActive()?Math.max(.2,1-abyssWaveCurse('bounty',n)):1)*gameOptions.resourcePercent/100*advScale('killGold')*(trialKind==='golden'?2:1)*(1+abyssEconomy('goldBounty',true))*(1+(blessings.wealth||0)+(typeof blessingBonus==='function'?blessingBonus('bounty'):0)+(grid.some(t=>t?.type==='market')&&economyEnabled()?abyssEconomy('marketBounty',true):0)+grid.reduce((n,t)=>n+(t?stats(t).bounty||0:0),0))}
function incomeReward(trial=currentTrial,pending=0,clearedWave=0){
 if(versus)return resourceGold(vsIncome());
 const multiplier=(abyssCombatActive()?1+(abyssBoons.income||0):1)*advScale('incomeGold')*(1+abyssEconomy('goldIncome',true)+(typeof blessingBonus==='function'?blessingBonus('income'):0))*(trial?.[0]==='famine'?.5:1);
 const dividend=clearedWave>0&&clearedWave%5===0?Math.max(0,Math.min(.5,abyssEconomy('word_marketdividend',true))):0;
 let fixed=0;for(const t of grid){if(!t)continue;const d=stats(t);if(['bank','casino'].includes(t.type)&&!economyEnabled())continue;fixed+=(d.income||0)*(t.type==='market'?(1+abyssEconomy('marketIncome',true))*(1+dividend+(typeof blessingBonus==='function'?blessingBonus('market'):0)+(grid.filter(t=>t?.type==='market').length===4?(typeof blessingBonus==='function'?blessingBonus('empire'):0):0)+(clearedWave>0&&clearedWave%5===0?(typeof blessingBonus==='function'?blessingBonus('dividend'):0):0)):1)}
 return resourceGold(fixed*multiplier);
}
