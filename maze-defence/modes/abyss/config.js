// Abyss-only progression and loot
const abyssFloors=[
 ['Forgotten Crypt',1.5,100,'#656672','#494956','#171820','#81b5e5','#c4d4f2','#3e414a'],
 ['Hollow Catacombs',2,120,'#555568','#353342','#100e19','#a881e9','#c0a5ed','#322d40'],
 ['Corrupted Depths',3,150,'#51435d','#372b43','#140c20','#d04de9','#d2a1e9','#392743'],
 ['Infernal Vault',4.5,180,'#5a393a','#43292e','#1d090c','#ff702e','#ffba83','#442626'],
 ['Heart of the Abyss',6,200,'#47313b','#281e2b','#100408','#ff343b','#ff8b88','#301b24'],
 ['Ashen Dominion',8,220,'#443034','#292024','#10080a','#ff8b31','#ffae80','#332025'],
 ['Obsidian Hell',11,240,'#302d38','#1d1b26','#09060e','#e34cff','#bd91e2','#221827'],
 ['Crimson Purgatory',15,260,'#492730','#27171e','#110306','#ff2546','#ff8690','#35151e'],
 ['The Devouring Void',20,280,'#332536','#1c1324','#09030d','#c321ff','#d57df4','#201025'],
 ['Eternal Damnation',27,300,'#3d2428','#211316','#0e0204','#ff371b','#ff947c','#2b1117']
].map(([name,hp,count,floor,stone,voidColor,glow,light,ground])=>({name,hp,count,floor,stone,void:voidColor,glow,light,ground}));
const abyssFamilies={
 arrow:['Arrow Tower',['Attack speed','haste',.10,.30,'Machine Gun','haste',.50,'Executioner','execute',3],['Critical chance','crit',.05,.15,'Deadeye','critDamage',.50,'Armour Breaker','critPierce',1],['Multishot','multi',1,2,'Arrow Storm','multi',2,'Piercing Volley','pierce',.45]],
 cannon:['Cannon',['Heavy shells','damage',.10,.30,'Earthshatter','damage',.55,'Armour Breaker','pierce',.50],['Blast radius','splash',.10,.30,'Siege Master','splash',.55,'Cluster Power','damage',.35],['Quick reload','haste',.10,.30,'Rapid Barrage','haste',.50,'Long Bombardment','range',.35]],
 flame:['Fire Tower',['Flame power','damage',.10,.30,'Hellfire','damage',.55,'Arcane Flame','magicPierce',.45],['Burn intensity','dot',.15,.45,'Eternal Flame','dot',.65,'Fire Reach','range',.35],['Casting speed','haste',.10,.30,'Firestorm','haste',.50,'Twin Flames','multi',1]],
 flamejet:['Flamethrower',['Intensity','damage',.10,.30,'Infernal Jet','damage',.55,'Melting Flame','magicPierce',.45],['Cone coverage','cone',.10,.30,'Wall of Fire','cone',.45,'Long Jet','range',.35],['Burn power','dot',.15,.45,'Incinerator','dot',.65,'Rapid Ignition','haste',.50]],
 ice:['Ice Tower',['Slow strength','slow',.05,.15,'Permafrost','slow',.20,'Deep Winter','duration',.60],['Ice power','damage',.10,.30,'Glacial Spike','damage',.55,'Brittle Armour','magicPierce',.45],['Frost reach','range',.05,.15,'Frozen Expanse','range',.35,'Rapid Freeze','haste',.50]],
 poison:['Poison Tower',['Toxin power','dot',.15,.45,'Pandemic','dot',.65,'Deadly Dose','damage',.55],['Magic pierce','magicPierce',.05,.15,'Corrosive Plague','magicPierce',.45,'Lingering Toxin','duration',.60],['Toxin reach','range',.05,.15,'Contagion','multi',2,'Plague Master','range',.35]],
 shock:['Lightning Tower',['Chain targets','chains',1,2,'Lightning Storm','chains',4,'Wide Arc','chainRange',.60],['Voltage','damage',.10,.30,'Thunder Master','damage',.55,'Overcharge','magicPierce',.45],['Discharge speed','haste',.10,.30,'Rapid Discharge','haste',.50,'Paralysis','stun',.35]],
 antiair:['Anti-air Tower',['Fire rate','haste',.10,.30,'Sky Shredder','haste',.50,'Air Executioner','execute',3],['Missile power','damage',.10,.30,'Skybreaker','damage',.55,'Penetrator','pierce',.50],['Tracking range','range',.05,.15,'Air Supremacy','range',.35,'Twin Missiles','multi',2]],
 blade:['Blade Tower',['Blade power','damage',.10,.30,'Bloodblade','damage',.55,'Razor Edge','pierce',.50],['Strike rate','haste',.10,.30,'Whirlwind','haste',.50,'Critical Blade','crit',.20],['Critical chance','crit',.05,.15,'Deadly Edge','critDamage',.50,'Relentless Blade','damage',.35]],
 burning:['Burning Tower',['Heat','damage',.10,.30,'Solar Core','damage',.55,'Magic Melt','magicPierce',.45],['Burn power','dot',.15,.45,'Wildfire','dot',.65,'Lingering Heat','duration',.60],['Pulse speed','haste',.10,.30,'Fast Burn','haste',.50,'Solar Flare','damage',.35]],
 shackle:['Shackle Tower',['Binding time','ground',.10,.30,'Eternal Chains','ground',.60,'Mass Shackles','bindCount',2],['Reach','range',.05,.15,'Sky Snare','range',.35,'Double Bind','bindCount',1],['Recovery','haste',.10,.30,'Rapid Binding','haste',.50,'Strong Chains','ground',.45]]
};
const ABYSS_SIEGE_WAVE=300,ABYSS_LEGENDARY_FLOOR=5,ABYSS_UNIQUE_FLOOR=7;
const abyssRarities=['Common','Uncommon','Rare','Legendary','Unique'],abyssColors=['#b7b5b2','#82bd88','#8baee9','#efb85d','#d4a0ff'],abyssKey='aetheris-abyss-v1';
function abyssRead(){try{const p=JSON.parse(localStorage.getItem(abyssKey)||'{}');return {shards:Math.max(0,Math.floor(Number(p.shards)||0)),unlocked:Math.max(1,Math.min(abyssFloors.length,Math.floor(Number(p.unlocked)||1))),skills:p.skills||{},runes:Array.isArray(p.runes)?p.runes.filter(r=>r&&abyssFamilies[r.family]&&abyssRarities.includes(r.rarity)&&Array.isArray(r.affixes)):[],equipped:Array.isArray(p.equipped)?p.equipped:[],runs:Array.isArray(p.runs)?p.runs.slice(0,100):[]}}catch{return {shards:0,unlocked:1,skills:{},runes:[],equipped:[],runs:[]}}}
let abyssProfile=abyssRead();
function abyssSave(){try{localStorage.setItem(abyssKey,JSON.stringify(abyssProfile));return true}catch{return false}}
function abyssActive(){return mapParams.get('mode')==='abyss'&&mapParams.has('battle')&&!mapParams.has('mp')&&mapParams.get('lobby')!=='1'}
const abyssTier=Math.max(1,Math.min(abyssProfile.unlocked,Math.floor(Number(mapParams.get('abyssTier'))||1))),abyssFloor=abyssFloors[abyssTier-1];
if(abyssActive()){gameOptions.enemyPercent=abyssFloor.count;gameOptions.resourcePercent=100;gameOptions.randomTrials=true}
function abyssSkill(k){const a=abyssProfile.skills[k]||{},ranks=Array.from({length:3},(_,i)=>Math.max(0,Math.min(2,Math.floor(Number(a.ranks?.[i])||0))));return {ranks,ultimate:Number.isInteger(a.ultimate)&&a.ultimate>=0&&a.ultimate<6&&ranks[Math.floor(a.ultimate/2)]===2?a.ultimate:-1}}
function abyssBuy(k,i,t){if(!abyssFamilies[k]||!Number.isInteger(i)||i<0||i>2||![1,2].includes(t))return false;const a=abyssSkill(k),cost=t===1?10:20;if(a.ranks[i]!==t-1||abyssProfile.shards<cost)return false;a.ranks[i]=t;abyssProfile.shards-=cost;abyssProfile.skills[k]=a;return abyssSave()}
function abyssChoose(k,i){if(!abyssFamilies[k]||!Number.isInteger(i)||i<0||i>=6)return false;const a=abyssSkill(k);if(a.ultimate!==-1||a.ranks[Math.floor(i/2)]!==2||abyssProfile.shards<40)return false;a.ultimate=i;abyssProfile.shards-=40;abyssProfile.skills[k]=a;return abyssSave()}
function abyssRespec(k){const a=abyssSkill(k);abyssProfile.shards+=a.ranks.reduce((s,r)=>s+(r===2?30:r===1?10:0),0)+(a.ultimate!==-1?40:0);delete abyssProfile.skills[k];return abyssSave()}
function abyssEquipped(){const out=[],seen=new Set();for(const id of abyssProfile.equipped){const r=abyssProfile.runes.find(x=>x.id===id);if(!r||seen.has(id)||out.length>=6||(['Unique','Legendary'].includes(r.rarity)&&out.filter(x=>x.rarity===r.rarity).length>=2))continue;out.push(r);seen.add(id)}return out}
abyssProfile.equipped=abyssEquipped().map(r=>r.id);
function abyssEquipError(r){const a=abyssEquipped();if(!r)return 'Rune missing';if(a.some(x=>x.id===r.id))return '';if(a.length>=6)return 'Six slots full';if(['Unique','Legendary'].includes(r.rarity)&&a.filter(x=>x.rarity===r.rarity).length>=2)return 'Max two '+r.rarity;return ''}
function abyssEquip(id){const r=abyssProfile.runes.find(x=>x.id===id);if(!r||abyssEquipError(r))return false;if(!abyssProfile.equipped.includes(id))abyssProfile.equipped.push(id);return abyssSave()}
function abyssDescribe(k,v){const n={haste:'attack speed',damage:'damage',crit:'crit chance (pp)',pierce:'armour penetration (pp)',magicPierce:'magic penetration (pp)',range:'range',splash:'blast radius',dot:'damage over time',duration:'effect duration',slow:'slow strength (pp)',cone:'cone width',chainRange:'chain range',ground:'binding duration',income:'income'};if(k==='multi')return '+'+v+' extra targets';if(k==='chains')return '+'+v+' chain targets';if(k==='bindCount')return '+'+v+' bound targets';if(k==='execute')return 'Every fifth attack deals '+v+'× damage';if(k==='critPierce')return 'Critical hits ignore armour';if(k==='stun')return '+'+v+'s stun';if(k==='critDamage')return '+'+v+'× critical multiplier';return '+'+Math.round(v*100)+'% '+(n[k]||k)}
function abyssBonuses(k){const f=abyssFamilies[k];if(!f)return {};const a=abyssSkill(k),out={};const add=(key,v)=>out[key]=(out[key]||0)+v;f.slice(1).forEach((b,i)=>{if(a.ranks[i])add(b[1],a.ranks[i]===2?b[3]:b[2])});if(a.ultimate!==-1){const b=f[1+Math.floor(a.ultimate/2)],j=4+3*(a.ultimate%2);add(b[j+1],b[j+2])}for(const r of abyssEquipped())if(r.family===k)for(const [key,v] of r.affixes)if(typeof key==='string'&&Number.isFinite(v))add(key,v);return out}
const abyssLootTable=[[0,72,23,5,0,0],[10,55,30,13,2,0],[20,38,35,20,7,0],[30,24,31,30,14,1],[50,10,20,38,28,4],[75,4,12,34,40,10],[100,1,6,28,48,17],[200,1,4,23,49,23],[300,1,3,16,50,30]];
function abyssOdds(depth,tier=1){
 const d=Math.max(0,depth+(tier-1)*5),hi=abyssLootTable.findIndex(r=>r[0]>=d);
 let odds;if(hi<=0)odds=(hi===0?abyssLootTable[0]:abyssLootTable.at(-1)).slice(1);else{const a=abyssLootTable[hi-1],b=abyssLootTable[hi],t=(d-a[0])/(b[0]-a[0]);odds=a.slice(1).map((v,i)=>v+(b[i+1]-v)*t)}
 // Hard floor gates. Redirect locked rarity probability to the highest eligible rarity.
 if(tier<ABYSS_LEGENDARY_FLOOR){odds[2]+=odds[3]+odds[4];odds[3]=odds[4]=0}
 else if(tier<ABYSS_UNIQUE_FLOOR){odds[3]+=odds[4];odds[4]=0}
 return odds
}
const abyssUnique={arrow:['Eye of the Abyss','multi',3],cannon:['Worldbreaker','splash',.70],flame:['Eternal Ember','dot',.85],flamejet:['Dragon Breath','cone',.65],ice:['Heart of Winter','slow',.20],poison:['Plagueheart','dot',.85],shock:['Stormheart','chains',5],antiair:['Starfall','multi',3],blade:['Bloodmoon Edge','critPierce',1],burning:['Sun Eater','dot',.85],shackle:['Chains of Oblivion','bindCount',3]};
function abyssDrop(depth,tier,rng=Math.random){const odds=abyssOdds(depth,tier);let roll=Math.max(0,Math.min(1-Number.EPSILON,rng()))*100,i=0;for(let j=0;j<odds.length;j++){if(odds[j]<=0)continue;i=j;if(roll<odds[j])break;roll-=odds[j]}const ks=Object.keys(abyssFamilies),family=ks[Math.floor(rng()*ks.length)],f=abyssFamilies[family],pool=[...new Set(f.slice(1).map(b=>b[1]).concat('haste'))],affixes=[];for(let j=0;j<Math.min(i===4?3:i+1,pool.length);j++){const k=pool.splice(Math.floor(rng()*pool.length),1)[0],v=['multi','chains','bindCount'].includes(k)?1+(i>=3?1:0):Math.round((.035+i*.035+rng()*.035)*100)/100;affixes.push([k,v])}if(i===4){const u=abyssUnique[family];affixes.push([u[1],u[2]])}return {id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random(),family,rarity:abyssRarities[i],name:i===4?abyssUnique[family][0]:['Faint','Tempered','Runed','Abyssal'][i]+' '+f[0].replace(' Tower','')+' Rune',affixes,depth,tier}}
