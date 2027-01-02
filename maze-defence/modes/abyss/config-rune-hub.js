// Abyss-only progression and loot
const abyssFloors=[
 ['Forgotten Crypt',1.5,100,'#656672','#494956','#171820','#81b5e5','#c4d4f2','#3e414a'],
 ['Hollow Catacombs',2,110,'#555568','#353342','#100e19','#a881e9','#c0a5ed','#322d40'],
 ['Corrupted Depths',2.7,120,'#51435d','#372b43','#140c20','#d04de9','#d2a1e9','#392743'],
 ['Infernal Vault',3.4,130,'#5a393a','#43292e','#1d090c','#ff702e','#ffba83','#442626'],
 ['Heart of the Abyss',4.2,140,'#47313b','#281e2b','#100408','#ff343b','#ff8b88','#301b24'],
 ['Ashen Dominion',5,150,'#443034','#292024','#10080a','#ff8b31','#ffae80','#332025'],
 ['Obsidian Hell',6,160,'#302d38','#1d1b26','#09060e','#e34cff','#bd91e2','#221827'],
 ['Crimson Purgatory',7,170,'#492730','#27171e','#110306','#ff2546','#ff8690','#35151e'],
 ['The Devouring Void',8,180,'#332536','#1c1324','#09030d','#c321ff','#d57df4','#201025'],
 ['Eternal Damnation',9,190,'#3d2428','#211316','#0e0204','#ff371b','#ff947c','#2b1117']
].map(([name,hp,count,floor,stone,voidColor,glow,light,ground],i)=>({name,hp,count,startingGold:500+50*i,bounty:1+.05*i,floor,stone,void:voidColor,glow,light,ground}));
// Tower name and random rune affix pool (no permanent skill tree).
const abyssFamilies={water:['Water Tower',[]],nature:['Nature Tower',[]],
 "arrow": [
  "Arrow Tower",
  [
   "haste",
   "crit",
   "multi"
  ]
 ],
 "cannon": [
  "Cannon",
  [
   "damage",
   "splash",
   "haste"
  ]
 ],
 "flame": [
  "Sun Tower",
  [
   "damage",
   "dot",
   "haste"
  ]
 ],
 "flamejet": [
  "Flamethrower",
  [
   "damage",
   "cone",
   "dot",
   "haste"
  ]
 ],
 "ice": [
  "Ice Tower",
  [
   "slow",
   "damage",
   "range",
   "haste"
  ]
 ],
 "poison": [
  "Poison Tower",
  [
   "dot",
   "magicPierce",
   "range",
   "haste"
  ]
 ],
 "shock": [
  "Shock Tower",
  [
   "chains",
   "damage",
   "haste"
  ]
 ],
 "antiair": [
  "Skyward Crossbow",
  [
   "haste",
   "damage",
   "range"
  ]
 ],
 "blade": [
  "Blade Tower",
  [
   "damage",
   "haste",
   "crit"
  ]
 ],
 "burning": [
  "Combustion (Flamethrower)",
  [
   "damage",
   "dot",
   "haste"
  ]
 ],
 "shackle": [
  "Binding Totem",
  [
   "ground",
   "range",
   "haste"
  ]
 ]
};
const abyssGeneralFamilies={"prosperity":["Prosperity",["goldBounty","goldWave","goldIncome"]],"artificer":["Artificer",["buildDiscount","upgradeDiscount"]],"command":["Command",["range","duration","haste"]],"tactics":["Tactics",["crit","pierce","magicPierce"]]};Object.assign(abyssFamilies,abyssGeneralFamilies);for(const [k,pool] of Object.entries(runeActivePools))abyssFamilies[k][1]=pool.slice();
function abyssGeneral(k){return Object.hasOwn(abyssGeneralFamilies,k)}
function abyssFamilyRarities(k){return abyssRarities}
function abyssTypeCount(){return Object.keys(abyssFamilies).reduce((n,k)=>n+abyssFamilyRarities(k).length*runeArchetypes[k].length,0)}
const ABYSS_SIEGE_WAVE=300,ABYSS_LEGENDARY_FLOOR=5,ABYSS_UNIQUE_FLOOR=7;
const abyssRarities=['Common','Uncommon','Rare','Legendary','Unique'],abyssColors=['#b7b5b2','#82bd88','#8baee9','#efb85d','#d4a0ff'],abyssKey='aetheris-abyss-v1';
const abyssRunePowers={"arrow":[["Echo Volley","proc_echo",4,"Every 4s, fire bonus arrows at up to 3 additional targets in range, each dealing 100% attack damage."],["Eye of the Abyss","proc_ricochet",5,"Every 5s, a phantom arrow hits the target and ricochets to up to 7 other enemies within 3 tiles of it, dealing 150% attack damage per target."]],"cannon":[["Thunder Shell","proc_shell",5,"Every 5s, bombard the target area (2.5 tiles, up to 10 enemies) for 150% attack damage."],["Worldbreaker","proc_quake",8,"Every 8s, unleash an earthquake within 3.5 tiles of the target: up to 15 enemies take 200% attack damage and are stunned for 1.2s."]],"flame":[["Ember Covenant","proc_embers",4,"Every 4s, ignite up to 5 enemies around the target within 2.5 tiles for 100% of the tower's burn DPS over 4s."],["Eternal Ember","proc_combust",6,"Every 6s, detonate a burning enemy in range, dealing 4 seconds of its burn DPS as fire damage to up to 12 enemies within 3 tiles."]],"flamejet":[["Wildfire Jet","proc_wildfire",5,"Every 5s, unleash a 360° fire burst around the tower, dealing 150% attack damage and applying its burn to up to 12 enemies in range."],["Dragon Breath","proc_dragon",7,"Every 7s, breathe a wider, 1.75× range cone of dragon fire, hitting up to 16 enemies for 250% attack damage and applying double burn DPS."]],"ice":[["Glacial Prison","proc_prison",5,"Every 5s, freeze up to 5 enemies in range for 1s, then slow them by 50% for 3s after thawing. Freeze resistance and boss reduction apply."],["Heart of Winter","proc_winter",8,"Enemies frozen by this tower shatter on death, slowing enemies within 0.5 tiles by 50% for 2s. Shatter does not freeze. Freeze chance is independent of this power."]],"poison":[["Venom Bloom","proc_bloom",5,"Every 5s, infect up to 8 enemies within 2.5 tiles of the target with poison for 5s, using 150% of the tower's poison DPS."],["Plagueheart","proc_plague",7,"Every 7s, an infected enemy in range spreads 200% of this tower's poison DPS to up to 15 enemies within 3.5 tiles for 6s, reducing their armour by 25% for 5s."]],"shock":[["Thunder Fork","proc_fork",4,"Every 4s, strike up to 5 enemies in range with lightning for 125% attack damage."],["Stormheart","proc_storm",7,"Every 7s, summon a lightning storm on up to 14 enemies within 4 tiles of the target, dealing 200% attack damage and stunning for 0.8s."]],"antiair":[["Flak Barrage","proc_flak",5,"Every 5s, blast up to 6 airborne enemies within 2.5 tiles of the target for 150% attack damage."],["Starfall","proc_starfall",8,"Every 8s, rain down 250% attack damage on up to 12 airborne enemies within 1.5× tower range."]],"blade":[["Reaper's Edge","proc_reaper",4,"Every 4s, strike up to 5 enemies below 50% HP in range for 250% attack damage."],["Bloodmoon Edge","proc_bloodmoon",7,"Every 7s, a bloodmoon slash strikes up to 12 enemies in range for 200% attack damage, ignoring physical armour."]],"burning":[["Cinder Nova","proc_cinder",5,"Every 5s, release a nova within 1.5× range, dealing 150% attack damage and applying burn to up to 12 enemies."],["Sun Eater","proc_sun",8,"Every 8s, detonate nearby burning enemies' flames: up to 15 enemies within 1.5× range take 5 seconds of their current burn DPS as fire damage."]],"shackle":[["Thunder Chains","proc_bindshock",5,"Every 5s, shock up to 4 airborne enemies in range for 5% of their maximum HP (1% for bosses, before resistance)."],["Chains of Oblivion","proc_oblivion",8,"Every 8s, bind up to 8 airborne enemies in 1.5× range for the tower's binding duration and deal 8% max HP as magic damage (2% for bosses, before resistance)."]]};
Object.assign(abyssRunePowers,{"prosperity":[["Golden Covenant","proc_prosperity",0,"Legendary: +5% to this economy specialization’s primary attribute."],["Royal Treasury","proc_treasury",0,"Unique: +8% to this economy specialization’s primary attribute."]],"artificer":[["Master Builder","proc_builder",0,"Additional 8% construction and upgrade discount."],["Grand Architect","proc_architect",0,"Additional 12% construction and upgrade discount."]],"command":[["War Banner","proc_banner",0,"Owned towers gain +8% range and +10% effect duration."],["High Command","proc_command",0,"Owned towers gain +12% range, attack speed and effect duration."]],"tactics":[["Battle Instinct","proc_instinct",0,"Owned towers gain +5 percentage points crit chance and physical penetration."],["Tactical Supremacy","proc_tactics",0,"Owned towers gain +8 percentage points crit chance, physical and magic penetration."]]});
Object.assign(abyssRunePowers,{"water":[["Tidal Surge","proc_tidal",5,"Every 5s, hit up to 6 eligible enemies within 2.5 tiles for 100% attack damage and Soak them."],["Leviathan's Wrath","proc_leviathan",8,"Every 8s, hit up to 10 eligible enemies within 3 tiles for 150% attack damage, Soak and push non-boss ground enemies back 0.5 tiles."]],"nature":[["Thorn Eruption","proc_thorns",5,"Every 5s, hit up to 5 ground enemies within 2.5 tiles for 100% attack damage and Entangle them."],["Gaia's Embrace","proc_gaia",8,"Every 8s, hit up to 12 ground enemies within 3 tiles for 150% attack damage and Entangle them. Boss reduction and root immunity apply."]]});
// Keep the legacy flame keys for saved runes; the powers now enhance the solar beam.
abyssRunePowers.flame=[['Solar Flare','proc_embers',5,'Every 5s, a solar flare deals 120% beam damage to up to 4 enemies within 2 tiles of the target.'],['Helios Ascendant','proc_combust',7,'Every 7s, focus a solar burst on the target and up to 5 nearby enemies for 150% beam damage; the current focus bonus applies to the primary target.']];
const abyssPowerByKey=Object.fromEntries(Object.values(abyssRunePowers).flat().map(p=>[p[1],p]));
const abyssUnique=Object.fromEntries(Object.entries(abyssRunePowers).map(([k,p])=>[k,[p[1][0],p[1][1],1]]));

function abyssRead(){try{const p=JSON.parse(localStorage.getItem(abyssKey)||'{}');const refund=abyssLegacySkillRefund(p.skills),out={shards:Math.max(0,Math.floor(Number(p.shards)||0))+refund,unlocked:Math.max(1,Math.min(abyssFloors.length,Math.floor(Number(p.unlocked)||1))),runes:Array.isArray(p.runes)?p.runes.filter(r=>r&&abyssFamilies[r.family]&&(abyssFamilyRarities(r.family).includes(r.rarity)||r.rarity==='Ascended')&&Array.isArray(r.affixes)):[],equipped:Array.isArray(p.equipped)?p.equipped:[],runs:Array.isArray(p.runs)?p.runs.slice(0,100):[],chests:progressChestCounts(p.chests),loadouts:forgeNormalizeLoadouts(p.loadouts),runeDust:Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(p.runeDust)||0))),favorites:Array.isArray(p.favorites)?p.favorites.filter(id=>typeof id==='string'&&Array.isArray(p.runes)&&p.runes.some(r=>r?.id===id)):[],coopMedals:progressObject(p.coopMedals),coopClaims:progressObject(p.coopClaims),ascension:Math.max(0,Math.min(100000,Math.floor(Number(p.ascension)||0)))};runeMigrateProfile(out);Object.assign(out,{wishlist:p.wishlist,autoSalvage:p.autoSalvage,weeklyDungeons:p.weeklyDungeons,dailyDungeons:p.dailyDungeons,levelClaims:p.levelClaims,masteryClaims:p.masteryClaims});runeEconomyNormalize(out);if(Object.hasOwn(p,'skills')){try{localStorage.setItem(abyssKey,JSON.stringify(out))}catch{/* preserve old stored data if migration cannot save */}}return out}catch{return {shards:0,unlocked:1,runes:[],equipped:[],runs:[],chests:{},loadouts:[],runeDust:0,favorites:[],coopMedals:{},coopClaims:{},ascension:0}}}
let abyssProfile=runeEconomyNormalize(abyssRead());
function abyssSave(){if(typeof isMapTestBattle==='function'&&isMapTestBattle())return true;try{localStorage.setItem(abyssKey,JSON.stringify(abyssProfile));return true}catch{return false}}
let coopTrialFloor=mapParams.has('mp')&&!String(mapParams.get('room')||'').startsWith('V')&&mapParams.get('mode')==='endless'?Math.max(0,Math.min(10,Math.floor(Number(mapParams.get('coopFloor'))||0))):0;
let coopTrialAscension=coopTrialFloor===10?Math.max(0,Math.min(100000,Math.floor(Number(mapParams.get('coopAsc'))||0))):0;
let coopTrialCursed=coopTrialFloor>=3&&mapParams.get('coopVariant')==='cursed';
function coopTrialActive(){return coopTrialFloor>0}
function abyssCombatActive(){return abyssActive()||coopTrialActive()||(typeof coop!=='undefined'&&coopActive()&&coop.personalRunes===true)}
function abyssActive(){return mapParams.get('mode')==='abyss'&&mapParams.has('battle')&&!mapParams.has('mp')&&mapParams.get('lobby')!=='1'}
function progressObject(x){return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}
function progressChestCounts(x){return Object.fromEntries(['normal','quality','high','legendary'].map(k=>[k,Math.max(0,Math.min(1000000,Math.floor(Number(x?.[k])||0)))]))}
const abyssTier=Math.max(1,Math.min(typeof isMapTestBattle==='function'&&isMapTestBattle()?abyssFloors.length:abyssProfile.unlocked,Math.floor(Number(mapParams.get('abyssTier'))||1))),abyssFloor=abyssFloors[abyssTier-1];
const abyssAscension=abyssTier===10?Math.max(0,Math.min(abyssProfile.ascension||0,Math.floor(Number(mapParams.get('ascension'))||0))):0;
let abyssVariant=abyssVariantConfig(mapParams,abyssTier,abyssProfile.unlocked,abyssActive());if(coopTrialCursed)abyssVariant={kind:'cursed'};else if(coopTrialFloor&&abyssScheduled(mapParams.get('coopVariant'))){const kind=mapParams.get('coopVariant'),week=kind==='daily'?abyssDailyKey():abyssWeekKey();abyssVariant={kind,week,valid:mapParams.get('map')===scheduledDungeonPreset(kind,week).map}}
function abyssBattleFloor(){return coopTrialActive()?abyssFloors[coopTrialFloor-1]:abyssFloor}
if(abyssCombatActive()){gameOptions.enemyPercent=abyssScheduled()?scheduledDungeonPreset(abyssVariant.kind).count:abyssBattleFloor().count;gameOptions.resourcePercent=abyssScheduled()?scheduledDungeonPreset(abyssVariant.kind).resources:100;gameOptions.randomTrials=true}
// Refund legacy purchases once, before removing the old skill field from storage.
function abyssLegacySkillRefund(skills){let refund=0;for(const k of Object.keys(abyssFamilies)){const a=skills?.[k];if(!a)continue;const ranks=Array.from({length:3},(_,i)=>Math.max(0,Math.min(2,Math.floor(Number(a.ranks?.[i])||0))));refund+=ranks.reduce((s,r)=>s+(r===2?30:r===1?10:0),0);if(Number.isInteger(a.ultimate)&&a.ultimate>=0&&a.ultimate<6&&ranks[Math.floor(a.ultimate/2)]===2)refund+=40}return refund}
function forgeNormalizeLoadouts(v){return Array.isArray(v)?v.slice(0,5).map(x=>x&&typeof x.name==='string'&&Array.isArray(x.ids)?{name:x.name.slice(0,32),ids:x.ids.filter(id=>typeof id==='string').slice(0,6)}:null):[]}
function forgePresetProtected(id){return (abyssProfile.loadouts||[]).some(x=>x?.ids.includes(id))}
function abyssRarityLimit(r){return ['Unique','Legendary'].includes(r)?2:6}
function runeModePresetIds(){if(!mapParams.has('battle'))return abyssProfile.equipped;const name=mapParams.get('map')==='expedition'?'expedition':abyssActive()?'abyssal':mapParams.has('mp')?'aeternum':null;if(!name)return abyssProfile.equipped;const loadouts=abyssProfile.loadouts||[],names=name==='expedition'?['aventara','expedition']:[name];const preset=names.map(n=>loadouts.find(x=>x?.name?.trim().toLowerCase()===n)).find(Boolean);return preset?.ids||abyssProfile.equipped}
function abyssEquipped(ids=runeModePresetIds()){const out=[],seen=new Set();for(const id of ids){const r=abyssProfile.runes.find(x=>x.id===id);if(!r||seen.has(id)||out.length>=6||out.filter(x=>x.rarity===r.rarity).length>=abyssRarityLimit(r.rarity))continue;out.push(r);seen.add(id)}return out}
abyssProfile.equipped=abyssEquipped().map(r=>r.id);
function abyssEquipError(r){const a=abyssEquipped();if(!r)return 'Rune missing';if(a.some(x=>x.id===r.id))return '';if(a.length>=6)return 'Six slots full';if(a.filter(x=>x.rarity===r.rarity).length>=abyssRarityLimit(r.rarity))return 'Max '+abyssRarityLimit(r.rarity)+' '+r.rarity;return ''}
function abyssEquip(id){const r=abyssProfile.runes.find(x=>x.id===id);if(!r||abyssEquipError(r))return false;if(!abyssProfile.equipped.includes(id))abyssProfile.equipped.push(id);return abyssSave()}
function abyssDescribe(k,v){if(abyssPowerByKey[k])return abyssPowerByKey[k][3];if(k.startsWith('word_'))return abyssWordDescribe(k,v);const n={haste:'attack speed',damage:'damage',crit:'crit chance (pp)',pierce:'armour penetration (pp)',magicPierce:'magic penetration (pp)',range:'range',splash:'blast radius',dot:'damage over time',duration:'effect duration',slow:'slow strength (pp)',cone:'cone width',chainRange:'chain range',ground:'binding duration',income:'income',goldBounty:'kill bounty',goldWave:'wave reward',goldIncome:'passive income',buildDiscount:'construction discount',upgradeDiscount:'upgrade discount'};if(k==='multi')return '+'+v+' extra targets';if(k==='chains')return '+'+v+' chain targets';if(k==='bindCount')return '+'+v+' bound targets';if(k==='execute')return 'Every fifth attack deals '+v+'× damage';if(k==='critPierce')return 'Critical hits ignore armour';if(k==='stun')return '+'+v+'s stun';if(k==='critDamage')return '+'+v+'× critical multiplier';return '+'+Math.round(v*100)+'% '+(n[k]||runeBalance[k]?.label||k)}
const ABYSS_MAX_RUNE_LEVEL=5;
function abyssRuneLevel(r){return Math.max(1,Math.min(5,Math.floor(Number(r?.level)||1)))}
function abyssMergeMaterials(r){return !r||abyssRuneLevel(r)>=5?[]:abyssProfile.runes.filter(x=>x.id!==r.id&&x.family===r.family&&x.rarity===r.rarity&&x.archetype===r.archetype&&abyssRuneLevel(x)===abyssRuneLevel(r)&&!abyssProfile.equipped.includes(x.id)&&!abyssProfile.favorites?.includes(x.id)&&!forgePresetProtected(x.id)).slice(0,2)}
function abyssMergeRune(id){const r=abyssProfile.runes.find(x=>x.id===id),m=abyssMergeMaterials(r);if(!r||m.length!==2)return false;const old=abyssProfile.runes,level=r.level,ids=new Set(m.map(x=>x.id));r.level=abyssRuneLevel(r)+1;abyssProfile.runes=old.filter(x=>!ids.has(x.id));if(abyssSave())return true;r.level=level;abyssProfile.runes=old;return false}
function runeLevelAttribute(family,archetype){return family==='prosperity'?(runeArchetype(family,archetype)?.keys[0]||'marketIncome'):abyssGeneral(family)?abyssFamilies[family][1][0]:family==='shackle'?'ground':'damage'}
function abyssBonuses(k,runes=abyssEquipped()){
 if(!abyssFamilies[k])return {};const out={},add=(key,v)=>out[key]=key.startsWith('proc_')?Math.max(out[key]||0,v):(out[key]||0)+v;
 for(const r of runes)if(r.family===k){for(const [key,v] of r.affixes)if(typeof key==='string'&&Number.isFinite(v)){
  if(k==='prosperity'&&['proc_prosperity','proc_treasury'].includes(key)){const ar=runeInferArchetype(r);if(ar)add('proc_economy_'+ar.id+'_'+(key==='proc_prosperity'?'legendary':'unique'),1);}
  else add(key,v);
 }
 add(runeLevelAttribute(k,r.archetype),(abyssRuneLevel(r)-1)*(abyssGeneral(k)?.01:.03))}
 for(const [key,v] of Object.entries(abyssWordBonus(k,runes)))add(key,v);return out;
}
const abyssLootTable=[[0,72,23,5,0,0],[10,55,30,13,2,0],[20,38,35,20,7,0],[30,24,31,30,14,1],[50,10,20,38,28,4],[75,4,12,34,40,10],[100,1,6,28,48,17],[200,1,4,23,49,23],[300,1,3,16,50,30]];
function abyssOdds(depth,tier=1){
 const d=Math.max(0,depth+(tier-1)*5),hi=abyssLootTable.findIndex(r=>r[0]>=d);
 let odds;if(hi<=0)odds=(hi===0?abyssLootTable[0]:abyssLootTable.at(-1)).slice(1);else{const a=abyssLootTable[hi-1],b=abyssLootTable[hi],t=(d-a[0])/(b[0]-a[0]);odds=a.slice(1).map((v,i)=>v+(b[i+1]-v)*t)}
 // Hard floor gates. Redirect locked rarity probability to the highest eligible rarity.
 if(tier<ABYSS_LEGENDARY_FLOOR){odds[2]+=odds[3]+odds[4];odds[3]=odds[4]=0}
 else if(tier<ABYSS_UNIQUE_FLOOR){odds[3]+=odds[4];odds[4]=0}
 return odds
}
function abyssDrop(depth,tier,rng=Math.random,customOdds=null,specializedOnly=false){const odds=customOdds||abyssOdds(depth,tier);let roll=Math.max(0,Math.min(1-Number.EPSILON,rng()))*100,i=0;for(let j=0;j<odds.length;j++){if(odds[j]<=0)continue;i=j;if(roll<odds[j])break;roll-=odds[j]}const ks=Object.keys(abyssFamilies).filter(k=>!specializedOnly||!abyssGeneral(k)),family=ks[Math.floor(rng()*ks.length)],f=abyssFamilies[family],archetype=runeArchetypes[family][Math.min(2,Math.floor(rng()*3))],pool=[...archetype.keys],affixes=[];for(let j=0,count=Math.min(i>=3?3:i+1,pool.length);j<count;j++){const k=pool.splice(Math.floor(rng()*pool.length),1)[0],v=runeRoll(k,abyssRarities[i],rng);affixes.push([k,v])}if(i>=3){const p=abyssRunePowers[family][i-3];affixes.push([p[1],1])}return {id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random(),family,archetype:archetype.id,level:1,rarity:abyssRarities[i],name:runeNamed(family,abyssRarities[i],archetype.id,i>=3?abyssRunePowers[family][i-3][0]:''),affixes,depth,tier}}

