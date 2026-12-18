// B5+ Abyssal director: deterministic, visible, bounded substitutions, never changes a launched queue.
function adaptiveEnabled(n){return n>30&&!versus&&!abyssVariantFinite()&&(abyssActive()&&abyssTier>=5||coopTrialActive()&&coopTrialFloor>=5)}
function adaptiveComposition(towers){
 const power={},total={damage:0,air:0,control:0,area:0};
 for(const t of towers){if(!t)continue;const d=stats(t);if(d.trap||d.buff||d.income)continue;
 const rate=Math.max(.15,d.rate||1),p=(d.physicalDamage||0)/rate,m=(d.magicDamage||0)/rate+(d.auraDps||0)+(d.burn?.[0]||0)+(d.poison?.[0]||0)+(d.bleedDps||0);
 const add=(k,v)=>power[k]=(power[k]||0)+v;add('physical',p);add(d.element==='physical'?'magic':d.element||'magic',m);const sum=p+m;total.damage+=sum;
 if(d.airOnly||['arrow','shock','flame','ice'].includes(t.type)&&!d.auraSlow&&!d.auraDps)total.air+=sum;
 if(d.groundTime)total.air+=10;
 if(d.slow||d.auraSlow||d.rootTime||d.stun||d.freezeChance)total.control+=sum;
 if(d.splash||d.cone||d.areaPulse||d.auraDps||t.type==='shock'||d.rootCount>1)total.area+=sum;
 }
 return {power,total};
}
function adaptiveThreat(d){return d.baseHP*d.movementSpeed*Math.max(1,Math.sqrt(d.leak||1))}
function adaptiveScore(d,profile,allowAir,id=''){
 const {power,total}=profile;if(!total.damage)return 0;let resistance=0;
 for(const [el,v] of Object.entries(power)){const mitig=el==='physical'?d.armor:(d.magicResistance||0)+(1-(d.magicResistance||0))*(d.elementResistance?.[el]||0);resistance+=v*(mitig-(d.elementWeakness?.[el]||0)*.5)/total.damage}
 const control=Math.min(1,total.control/total.damage),air=Math.min(1,total.air/total.damage),area=Math.min(1,total.area/total.damage),stage=profile.stage||3;
 return resistance+(stage>=2?.22*control*((d.slowRes||0)+(d.stunRes||0)):0)+(stage>=3?.10*(1-area)*Math.max(0,d.movementSpeed-.7)+(allowAir&&d.flying?.45*Math.max(0,.35-air)/.35:0)+(.6*(profile.history?.families[d.family]||0)+.4*(profile.history?.variants[id]||0)):0);
}
function adaptivePlan(counts,roster,profile,allowAir=false){
 const out={...counts},normal=Object.entries(counts).filter(([k,v])=>v>0&&!roster[k]?.boss&&!roster[k]?.siegeOnly&&roster[k]?.family),count=normal.reduce((n,[,v])=>n+v,0);
 if(count<4||profile.total.damage<=0)return {counts:out,changes:0,note:''};
 const share=profile.stage?Math.min(.25,.10+.15*Math.max(0,Math.min(1,(Math.max(...Object.values(profile.power),0)/profile.total.damage-.35)/.50))+(allowAir&&profile.stage>=3&&profile.total.air/profile.total.damage<.2?.05:0)):.25;const maxChanges=Math.floor(count*share),baseHP=normal.reduce((n,[k,v])=>n+roster[k].baseHP*v,0),baseThreat=normal.reduce((n,[k,v])=>n+adaptiveThreat(roster[k])*v,0);
 let hp=baseHP,threat=baseThreat,changed=0,airAdded=0;const maxAir=Math.max(0,Math.floor(count*.12)),baseAir=normal.reduce((n,[k,v])=>n+(roster[k].flying?v:0),0),added={};
 const candidates=Object.entries(roster).filter(([,d])=>!!d.family&&!d.boss&&!d.siegeOnly&&(!d.flying||allowAir));
 for(const [k,v] of normal.sort(([a],[b])=>adaptiveScore(roster[a],profile,allowAir,a)-adaptiveScore(roster[b],profile,allowAir,b)||a.localeCompare(b))){
  const from=roster[k];for(let j=0;j<v&&changed<maxChanges;j++){
   const eligible=candidates.filter(([id,d])=>id!==k&&(d.family===from.family||profile.stage>=3&&!d.flying&&!from.flying&&(profile.history?.families[d.family]||0)-(profile.history?.families[from.family]||0)>=.04||allowAir&&(!profile.stage||profile.stage>=3)&&!from.flying&&d.flying&&airAdded<maxAir&&baseAir+airAdded<Math.ceil(count*.35))&&(!from.flying||d.flying)&&d.leak<=from.leak&&d.baseHP<=from.baseHP*1.3&&adaptiveThreat(d)<=adaptiveThreat(from)*1.25&&hp+d.baseHP-from.baseHP<=baseHP*1.10&&threat+adaptiveThreat(d)-adaptiveThreat(from)<=baseThreat*1.10)
    .map(([id,d])=>[id,d,adaptiveScore(d,profile,allowAir,id)-adaptiveScore(from,profile,allowAir,k)]).filter(x=>x[2]>=.07).sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0]));
   if(!eligible.length)break;const [id,d]=eligible[0];out[k]--;out[id]=(out[id]||0)+1;added[id]=(added[id]||0)+1;hp+=d.baseHP-from.baseHP;threat+=adaptiveThreat(d)-adaptiveThreat(from);changed++;if(!from.flying&&d.flying)airAdded++;
  }
 }
 return {counts:Object.fromEntries(Object.entries(out).filter(([,v])=>v>0)),changes:changed,note:changed?'Adaptive counter · '+changed+' substitutions'+(airAdded?' · '+airAdded+' extra flyers':''):'',added};
}
function adaptiveWave(counts,n){
 if(!adaptiveEnabled(n))return {counts,changes:0,note:''};
 const floor=coopTrialActive()?coopTrialFloor:abyssTier,stage=floor>=9?3:floor>=7?2:1,profile=adaptiveComposition(grid);profile.stage=stage;
 if(stage===3&&typeof tacticalHistoryProfile==='function')profile.history=tacticalHistoryProfile(battleRecord?.tactical,enemyStats);
 const result=adaptivePlan(counts,enemyStats,profile,advanced.flying&&foundryAirWave(n));
 if(result.changes){const label=stage===1?'Damage counter':stage===2?'Damage / control counter':'Composition'+(profile.history?.waves?' + '+profile.history.waves+' cleared waves':'')+' counter';result.note=label+' · '+result.changes+' substitutions'+(result.note.includes('extra flyers')?' · '+result.note.split(' · ').at(-1):'')}
 return result;
}
