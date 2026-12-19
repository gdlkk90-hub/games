// Named rune telemetry. No RNG calls or changes to combat outcomes.
// Attribution is proportional within the capped effective rune pool, never a second combat simulation.
const wordTrackingCache=new WeakMap();
const wordTrackReactionStats={wordShatter:['word_shatter'],shieldSunder:['word_sunderShield','word_shieldPulse'],reactionStun:['word_conduct','word_thermal','word_rootshock'],fracture:['word_fracture','word_caustic'],poisonSpread:['word_sepsis','word_contagion'],burnSpread:['word_wildfire','word_cinderlink'],bleedSpread:['word_hemorrhage'],reactionSlow:['word_rime','word_resonance'],backwash:['word_backwash'],entangle:['word_entangle'],groundExtend:['word_drag']};
function wordTrackEnabled(){return typeof battleRecord!=='undefined'&&!!battleRecord&&abyssCombatActive()&&!mpGuest()}
function wordTrackPlan(load,runes){
 if(!load||!Array.isArray(runes))return [];
 const cached=wordTrackingCache.get(load);if(cached?.runes===runes)return cached.parts;
 const copies=runes.map((r,i)=>({...r,id:r.id||'snapshot-'+i})),matches=abyssMatchWords(copies);
 const parts=matches.map(({word})=>({id:word.id,name:word.name,kind:'Runeword',bonus:word.bonus}));
 const pack=abyssWordPackage(copies,matches);if(pack)parts.push({id:'coordination',name:pack.name,kind:'Coordination',bonus:Object.fromEntries(pack.families.map(f=>[f,f==='shackle'?{ground:pack.ground}:{damage:pack.damage,haste:pack.haste}]))});
 if(copies.every(r=>Array.isArray(r.affixes))){for(const [i,r] of copies.entries())parts.push({id:'rune-'+i,name:r.name+' · '+r.rarity+' T'+(r.level||1),kind:'Rune',bonus:{[r.family]:abyssBonuses(r.family,[r])}})}
 else {const bonus={};for(const [f,stats] of Object.entries(load)){if(!abyssFamilies[f])continue;bonus[f]={};for(const [k,v] of Object.entries(stats)){const remaining=v-parts.reduce((n,p)=>n+(p.bonus[f]?.[k]||0),0);if(remaining>1e-8)bonus[f][k]=remaining}}if(Object.values(bonus).some(b=>Object.keys(b).length))parts.push({id:'legacy-runes',name:'Individual runes (older snapshot)',kind:'Rune',bonus})}
 for(const p of parts){p.stats={};p.general=abyssGeneralBonus(p.bonus);for(const f of Object.keys(abyssFamilies))if(!abyssGeneral(f))p.stats[f]=abyssEffectiveFamilyLoadout(p.bonus,f)}
 // Allocate capped stats to their contributing sources once. This avoids counting the same shared cap twice.
 for(const f of Object.keys(abyssFamilies).filter(f=>!abyssGeneral(f)).concat('general')){
  const effective=f==='general'?abyssGeneralBonus(load):abyssEffectiveFamilyLoadout(load,f);
  for(const k of Object.keys(effective)){const total=parts.reduce((n,p)=>n+Math.max(0,(f==='general'?p.general:p.stats[f])?.[k]||0),0),scale=total?Math.min(1,Math.max(0,effective[k]||0)/total):0;for(const p of parts){const s=f==='general'?p.general:p.stats[f];if(s[k])s[k]*=scale}}
 }
 wordTrackingCache.set(load,{runes,parts});return parts;
}
function wordTrackOwners(team=false,slot=null){
 if(coopActive()){const players=coop.players||[];return (team?players:players.filter(p=>p.slot===(slot??coop.actor??coop.slot??0))).map(p=>({slot:p.slot,name:p.name||'Player '+(p.slot+1),parts:wordTrackPlan(p.loadout,p.runes||[]),share:team?1/Math.max(1,players.length):1}))}
 return [{slot:0,name:'You',parts:wordTrackPlan(abyssLoadout,abyssLoadout.__runes||[]),share:1}];
}
function wordTrackRow(owner,p){
 const ledger=battleRecord.wordTracking??={rows:{}};const id=owner.slot+':'+p.id;
 return ledger.rows[id]??={name:p.name,kind:p.kind,player:owner.name,effects:Object.entries(p.bonus).flatMap(([f,b])=>Object.entries(b).filter(([,v])=>v>0).map(([k,v])=>(abyssFamilies[f]?.[0]||f)+': '+abyssDescribe(k,v))),hits:0,attacks:0,auraSeconds:0,damage:0,reactions:{},gold:0,economyEvents:0,economyNotes:{}};
}
function wordTrackSnapshot(){if(wordTrackEnabled()){const ids=new Set();for(const owner of wordTrackOwners(true))for(const p of owner.parts){ids.add(owner.slot+':'+p.id);wordTrackRow(owner,p)}for(const id of Object.keys(battleRecord.wordTracking?.rows||{}))if(!ids.has(id))delete battleRecord.wordTracking.rows[id]}return battleRecord?.wordTracking||null}
function wordTrackCombatParts(t){return wordTrackOwners(false,t.owner).flatMap(o=>o.parts.map(p=>({o,p,s:p.stats[t.type]||{}}))).filter(x=>Object.values(x.s).some(v=>v>0))}
function wordTrackActivity(t,seconds=0){if(!wordTrackEnabled())return;for(const {o,p} of wordTrackCombatParts(t)){const r=wordTrackRow(o,p);if(seconds)r.auraSeconds+=seconds;else r.attacks++}}
function wordTrackConditional(s,e,combo){return combo?Math.max(0,abyssWordHit(s,e,combo)-1):0}
function wordTrackDamage(t,e,actual,dealt,pool,meta){
 if(!wordTrackEnabled()||actual<=0)return;
 const parts=wordTrackCombatParts(t);if(!parts.length)return;
 const weights=parts.map(({s})=>Math.max(0,s.damage||0)+(meta?.dot?Math.max(0,s.dot||0):0)+(e.boss?Math.max(0,s.bossDamage||0):0)+(e.flying?Math.max(0,s.flyingDamage||0):0)+wordTrackConditional(s,e,meta?.combo));
 // Only direct damage multipliers are estimated here. Crit, speed, range, penetration and extra targets are exposure metrics, not guessed DPS.
 const sum=weights.reduce((a,b)=>a+b,0),factor=1+sum,benefit=meta?.reaction?0:Math.max(0,actual-Math.min(pool,dealt/factor));
 parts.forEach(({o,p},i)=>{const r=wordTrackRow(o,p);if(!meta?.dot)r.hits++;if(sum)r.damage+=benefit*weights[i]/sum});
}
function wordTrackReaction(key,t,d,s){
 if(!wordTrackEnabled()||!t)return;
 const keys=(wordTrackReactionStats[key]||[]).filter(k=>({word_conduct:s?.soaked,word_thermal:s?.chilled,word_rootshock:s?.rooted,word_fracture:s?.stunned,word_caustic:s?.soaked&&s?.poisoned,word_sepsis:s?.bleeding||s?.corroded,word_contagion:s?.burning,word_wildfire:s?.rooted,word_cinderlink:s?.poisoned,word_rime:s?.frozen,word_resonance:s?.count>=3})[k]!==false);
 const parts=wordTrackCombatParts(t),weights=parts.map(({s:a})=>keys.reduce((n,k)=>n+(a[k]||0),0)),total=weights.reduce((n,v)=>n+v,0);
 if(total)parts.forEach(({o,p},i)=>{if(weights[i]){const r=wordTrackRow(o,p);r.reactions[key]=(r.reactions[key]||0)+weights[i]/total}});
}
// For economy events, compute the joint benefit without rune stats using the same realized outcome.
// Allocate that benefit once among eligible sources. Odds and capacity are logged as exposure only.
function wordTrackEconomy(label,keys,benefit,team=true,slot=null){
 if(!wordTrackEnabled())return [];
 const parts=wordTrackOwners(team,slot).flatMap(o=>o.parts.map(p=>({o,p,w:keys.reduce((n,k)=>n+Math.max(0,p.general[k]||0),0)*o.share}))).filter(x=>x.w>0),total=parts.reduce((n,x)=>n+x.w,0),entries=[];
 for(const {o,p,w} of parts){const r=wordTrackRow(o,p),delta=total?Math.max(0,benefit||0)*w/total:0;r.gold+=delta;r.economyEvents++;r.economyNotes[label]=(r.economyNotes[label]||0)+1;entries.push({id:o.slot+':'+p.id,label,gold:delta})}return entries;
}
function wordTrackTeamStat(k,team=true,slot=null){return wordTrackOwners(team,slot).reduce((n,o)=>n+o.share*o.parts.reduce((a,p)=>a+(p.general[k]||0),0),0)}
function wordTrackRatio(k,team=true,slot=null){const full=abyssEconomy(k,team),rune=wordTrackTeamStat(k,team,slot);return (1+Math.max(0,full-rune))/(1+Math.max(0,full))}
function wordTrackWave(trial,n,pay,reward){
 if(!wordTrackEnabled())return;
 const dividend=n%5===0?Math.min(.5,abyssEconomy('word_marketdividend',true)):0,market=abyssEconomy('marketIncome',true),base=grid.reduce((v,t)=>v+(t?.type==='market'?(stats(t).income||0):0),0),all=grid.reduce((v,t)=>v+(t?(stats(t).income||0):0),0);
 const marketShare=all?base*(1+market)*(1+dividend)/(all-base+base*(1+market)*(1+dividend)):0;
 const marketRatio=wordTrackRatio('marketIncome')*(1+Math.max(0,dividend-(n%5===0?wordTrackTeamStat('word_marketdividend'):0)))/(1+dividend);
 const scale=coopActive()?coopScale('reward'):1;
 if(pay>0)wordTrackEconomy('Passive income',['goldIncome',...(base?['marketIncome',...(n%5===0?['word_marketdividend']:[])]:[])],pay*scale*(1-wordTrackRatio('goldIncome')*(1-marketShare+marketShare*marketRatio)));
 wordTrackEconomy('Wave reward',['goldWave'],reward*scale*(1-wordTrackRatio('goldWave')));
}
function wordTrackBank(t,d,rate,principal,delta,n){
 if(!wordTrackEnabled())return;
 wordTrackEconomy('Interest roll',['bankOdds','bankCapacity'],0);
 if(rate<0){const guard=Math.min(.25,Math.max(0,abyssEconomy('bankLossGuard',true))),floor=n%5===0?Math.min(1,Math.max(0,abyssEconomy('word_bankfloor',true))):0;
 const base=Math.trunc(Math.min(principal,d.bankCapacity)*rate/100*(1-Math.max(0,guard-wordTrackTeamStat('bankLossGuard')))*(1-Math.max(0,floor-(n%5===0?wordTrackTeamStat('word_bankfloor'):0))));
 wordTrackEconomy('Bank loss protection',['bankLossGuard',...(n%5===0?['word_bankfloor']:[])],delta-base)}
}
function wordTrackCasino(amount,payout,mult){if(!wordTrackEnabled())return;wordTrackEconomy('Wager odds / limit',['casinoOdds','casinoWagerLimit'],0);if(mult===0){const nonRune=Math.max(0,abyssEconomy('casinoLossGuard',true)-wordTrackTeamStat('casinoLossGuard'));wordTrackEconomy('Casino loss rebate',['casinoLossGuard'],payout-Math.floor(amount*nonRune))}}
function wordTrackBounty(e,reward){if(!wordTrackEnabled()||!reward)return;const keys=['goldBounty',...(grid.some(t=>t?.type==='market')&&economyEnabled()?['marketBounty']:[])];const market=keys.includes('marketBounty')?abyssEconomy('marketBounty',true):0,base=1+(blessings.wealth||0)+market+grid.reduce((n,t)=>n+(t?(stats(t).bounty||0):0),0);wordTrackEconomy('Enemy bounty',keys,reward*(1-wordTrackRatio('goldBounty')*(1-(keys.includes('marketBounty')?wordTrackTeamStat('marketBounty')/base:0))))}

function wordTrackConstruction(label,before,after,delta){
 if(!wordTrackEnabled()||!delta)return [];
 const kind=label.split(' ')[0],t=kind==='Convert'?after:before||after;if(!t)return [];let keys=[],benefit=0;
 if(kind==='Build'||kind==='Convert'||kind==='Upgrade'){
  const building=kind!=='Upgrade';keys=[building?'buildDiscount':'upgradeDiscount'];if(building&&t.type==='wall')keys.push('wallDiscount');else if(building&&defs[t.type].trap)keys.push('trapDiscount');else if(t.type==='market')keys.push('marketDiscount');
  const full=keys.reduce((n,k)=>n+abyssEconomy(k),0),rune=keys.reduce((n,k)=>n+wordTrackTeamStat(k,false),0);benefit=-delta*(Math.min(.45,full)-Math.min(.45,Math.max(0,full-rune)))/(1-Math.min(.45,full));
 }else if(kind==='Sell'){keys=['sellRefund'];const full=abyssEconomy('sellRefund'),rune=wordTrackTeamStat('sellRefund',false);if(!(advanced.refund===70&&t.builtWave===wave&&!active))benefit=(t.invested||defs[t.type].cost)*(Math.min(1,advScale('refund')+full)-Math.min(1,advScale('refund')+full-rune))}
 else if(kind==='Repair'){keys=['repairDiscount','repairEfficiency'];const disc=abyssEconomy('repairDiscount'),eff=abyssEconomy('repairEfficiency');benefit=-delta*((1-Math.max(0,disc-wordTrackTeamStat('repairDiscount',false)))/(1-disc)*(1+eff)/(1+Math.max(0,eff-wordTrackTeamStat('repairEfficiency',false)))-1)}
 return wordTrackEconomy(kind+' structure',keys,benefit,false);
}
function wordTrackUndo(entries){for(const e of entries||[]){const r=battleRecord?.wordTracking?.rows[e.id];if(r){r.gold=Math.max(0,r.gold-e.gold);r.economyEvents=Math.max(0,r.economyEvents-1);r.economyNotes[e.label]=Math.max(0,(r.economyNotes[e.label]||0)-1)}}}
function renderWordTracking(root,ledger){
 const add=(tag,label,parent=root)=>{const el=document.createElement(tag);el.textContent=label;parent.append(el);return el},num=v=>Math.round(v||0).toLocaleString();
 add('h3','Activated runewords');
 const rows=Object.values(ledger?.rows||{});if(!rows.length){add('p','No tracked rune loadout in this battle. Rune-disabled modes have no contributions.');return}
 add('small','Measured: attacks, hit events, aura-active tower seconds, reaction cooldown activations and economy events. Estimated: shared direct damage and gold benefit (capped rune shares, not a counterfactual replay). Odds, extra targets, range, support, control and other indirect effects are shown as effects/exposure, not invented damage. Rows may share activity counts.');
 const renderRows=(parent,items)=>{const table=add('table','',parent),head=table.createTHead().insertRow();for(const h of ['Source / effects','Activity','Est. damage','Reactions','Est. gold'])add('th',h,head);
 const body=table.createTBody();for(const r of items.sort((a,b)=>a.player.localeCompare(b.player)||['Runeword','Coordination','Rune'].indexOf(a.kind)-['Runeword','Coordination','Rune'].indexOf(b.kind))){const tr=body.insertRow();const cell=tr.insertCell(),detail=add('details','',cell);add('summary',r.name+' · '+r.kind+' · '+r.player,detail);for(const effect of r.effects)add('div',effect,detail);for(const [k,v] of Object.entries(r.economyNotes||{}))add('div',k+': '+num(v)+' events',detail);tr.insertCell().textContent=num(r.attacks)+' attacks · '+num(r.hits)+' hits · '+num(r.auraSeconds)+'s aura · '+num(r.economyEvents)+' economy';tr.insertCell().textContent=num(r.damage);tr.insertCell().textContent=Object.entries(r.reactions||{}).map(([k,v])=>(analyticsLabels[k]||k)+' '+Number(v.toFixed(1))).join(' · ')||'—';tr.insertCell().textContent=num(r.gold)+'G'}};
 const words=rows.filter(r=>r.kind==='Runeword');if(words.length)renderRows(root,words);else add('p','No activated runewords in this loadout.');
 const other=rows.filter(r=>r.kind!=='Runeword');if(other.length){const detail=add('details','');add('summary','Individual runes & coordination bonuses',detail);renderRows(detail,other)}
}
