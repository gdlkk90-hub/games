// Shared economy permissions, wallets, undo protection and action dispatch.
function economyEnabled(){return advanced.economy&&modeAllowsMarket()&&!versus}
function economyWallet(slot=coopActive()?(coop.actor??coop.slot):0){return !coopActive()?gold:coop.settings.economy==='shared'?coop.treasury:(coopPlayer(slot)?.wallet||0)}
function economyAdjust(delta,slot=coopActive()?(coop.actor??coop.slot):0){
 if(!coopActive()){gold+=delta;return}
 if(coop.settings.economy==='shared')coop.treasury+=delta;
 else{const p=coopPlayer(slot);if(p)p.wallet+=delta;else coop.treasury+=delta}
 coopRefreshGold();
}
function economyClearUndo(){undoHistory.length=0;if(typeof redoHistory!=='undefined')redoHistory.length=0;if(coopActive())coop.undo={}}
function economyChanged(){economyClearUndo();if(coopActive()){coopCheckpoint(true);mpBroadcast(true)}}
function economyCanUse(t){if(!t||!economyEnabled()||advanced.unlimitedGold||active||over||pendingBlessing||!challengeCanEdit()||!mpCanAct())return false;if(!coopActive())return true;const slot=coop.actor??coop.slot;return coopCanBuild(slot)&&(coop.settings.economy==='shared'||(t.owner??0)===slot)}
function weightedChoice(bands,weightIndex,random=Math.random){let roll=random()*bands.reduce((n,b)=>n+b[weightIndex],0);for(const b of bands){roll-=b[weightIndex];if(roll<0)return b}return bands.at(-1)}
function economyAction(i,action,amount){
 if(mpGuest()||!Number.isSafeInteger(amount)||amount<=0||!Number.isInteger(i)||i<0||i>=grid.length)return false;
 const t=grid[i];if(!economyCanUse(t))return false;const d=stats(t),wallet=economyWallet();
 const ok=d.bankInterest?bankTransaction(t,d,action,amount,wallet):d.casinoWager?casinoTransaction(t,d,action,amount,wallet):false;
 if(!ok)return false;
 economyChanged();return true;
}
