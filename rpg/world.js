// The world expansion uses the campaign's existing day counter and JSON save.
export const REGIONS=[
 {id:'greenvale',name:'Greenvale',rank:'E',range:'E–D',terrain:'Woodlands & villages',capital:'Oakheart',resource:'herbs',symbol:'♣',x:28,y:66,color:'#8bb681',sites:['Oakheart village','Moonleaf forest','The old granary']},
 {id:'ironridge',name:'Ironridge',rank:'D',range:'D–C',terrain:'Mountain mines',capital:'Ironhold',resource:'ore',symbol:'▲',x:24,y:35,color:'#b7b8be',sites:['Ironhold quarry','Deepstone mines','The mountain pass']},
 {id:'silverwood',name:'Silverwood',rank:'C',range:'C–B',terrain:'Ancient elven forest',capital:'Silverbough',resource:'timber',symbol:'♠',x:49,y:48,color:'#6dbd9b',sites:['Silverbough','Whispering grove','Forgotten sanctuary']},
 {id:'ashen',name:'Ashen Wastes',rank:'B',range:'B–A',terrain:'Desert & ruined cities',capital:'Ashgate',resource:'relics',symbol:'☀',x:67,y:76,color:'#d9a46a',sites:['Ashgate','Sunken temple','The glass dunes']},
 {id:'frostmarch',name:'Frostmarch',rank:'A',range:'A–S',terrain:'Frozen wilderness',capital:'Winterwatch',resource:'ore',symbol:'❄',x:51,y:15,color:'#a4d4ee',sites:['Winterwatch','Frostpass','The ice citadel']},
 {id:'dragonreach',name:'Dragonreach',rank:'S',range:'S–SS',terrain:'Volcanic highlands',capital:'Emberhold',resource:'relics',symbol:'♨',x:77,y:38,color:'#e38c74',sites:['Emberhold','Molten sanctum','Dragonspire']},
 {id:'abyss',name:'The Abyss',rank:'SS',range:'SS–SSS',terrain:'Corrupted realm',capital:'Last Bastion',resource:'relics',symbol:'✦',x:88,y:12,color:'#c39ce0',sites:['Last Bastion','Shattered realm','The eternal rift']}
];
// Different regional economies attract different guild populations; any local guild can rise.
const REGIONAL_GUILDS={
 greenvale:[['E','Brookward Company'],['E','Moss Lanterns'],['E','Harvest Watch'],['D','Oakshield'],['D','River Scouts'],['C','Verdant Blades']],
 ironridge:[['E','Copper Trail'],['D','Stone Lanterns'],['D','Deepforge'],['C','Iron Wardens'],['C','Grey Peaks'],['B','Hammer Covenant']],
 silverwood:[['E','Green Seekers'],['D','Willow Circle'],['C','Silverbough Scouts'],['B','Moonlit Watch'],['B','Verdant Oath'],['A','Emerald Court']],
 ashen:[['E','Dune Wayfarers'],['D','Sun Lanterns'],['C','Sand Ward'],['B','Glass Jackals'],['B','Ashgate Order'],['A','The Gilded Sun']],
 frostmarch:[['E','Snowbound Scouts'],['D','White Lanterns'],['C','Frost Guard'],['A','Winter Covenant'],['A','Glacier Knights'],['A','Pale Aurora'],['S','Northern Crown']],
 dragonreach:[['E','Cinder Scouts'],['D','Ember Trail'],['C','Redstone Company'],['A','Molten Oath'],['A','Dragonwardens'],['A','Obsidian Order'],['S','Crimson Phoenix'],['SS','Wyrm Covenant']],
 abyss:[['E','Rift Surveyors'],['D','Bastion Watch'],['C','Silent Lanterns'],['B','Veil Seekers'],['A','Nullguard'],['S','Void Sentinels'],['SS','Eclipse Order'],['SSS','Last Horizon']]
};
const RANK_THRESH=[0,500,2000,7500,25000,75000,200000,500000];
// New charters can be registered by experienced adventurers at E–A rank.
// Distribution differs by region, but any founding rank is possible everywhere.
export const GUILD_FOUNDER_WEIGHTS=Object.freeze({
 greenvale:[55,28,12,4,1], ironridge:[35,35,20,8,2], silverwood:[20,30,33,14,3],
 ashen:[12,18,32,28,10], frostmarch:[8,12,20,28,32], dragonreach:[5,10,20,30,35], abyss:[5,10,20,25,40]
});
export const REGION_GUILD_CAP=18;
export function rollGuildFoundingRank(region,rng=Math.random){
 let roll=Math.max(0,Math.min(.999999999,rng()))*100;
 const weights=GUILD_FOUNDER_WEIGHTS[region]||GUILD_FOUNDER_WEIGHTS.greenvale;
 for(let i=0;i<weights.length;i++){roll-=weights[i];if(roll<0)return rankNames[i];}
 return 'A';
}
export const rankForRep=rep=>rankNames[RANK_THRESH.reduce((a,t,i)=>rep>=t?i:a,0)];
export const localRank=(s,id)=>rankForRep(s.world.regions[id]?.reputation||0);
export const regionalLeaderboard=(s,id)=>[...s.rivals.filter(g=>g.home===id).map(g=>({...g,rank:rankForRep(g.rep)})),{name:s.name,rep:s.world.regions[id]?.reputation||0,rank:localRank(s,id),player:true}].sort((a,b)=>b.rep-a.rep);
export const MATERIALS={timber:'Timber',ore:'Ore',stone:'Stone',herbs:'Herbs',relics:'Relics'};
export const rankNames=['E','D','C','B','A','S','SS','SSS'];
const ri=r=>rankNames.indexOf(r),clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
const rand=(a,b)=>Math.floor(a+Math.random()*(b-a+1)),pick=a=>a[rand(0,a.length-1)];
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const eventText=(s,text,type='info')=>{s.log.unshift({day:s.day,text,type});s.log=s.log.slice(0,80);};
const rank=s=>rankNames[[0,500,2000,7500,25000,75000,200000,500000].reduce((i,v,j)=>s.rep>=v?j:i,0)];
export const regionOf=id=>REGIONS.find(r=>r.id===id)||REGIONS[0];
export const regionUnlocked=(s,id)=>ri(rank(s))>=ri(regionOf(id).rank)||!!s.world?.regions?.[id]?.discovered;
export const suggestedRegion=r=>REGIONS[Math.min(6,Math.max(0,ri(r)))];
// Resource concessions: dedicated capture contracts secure them for the guild.
const RESOURCE_LAYOUT=[
 ['greenvale','Oakheart Logging Camp','timber','⚒','Moonleaf Herb Farm','herbs','✿'],
 ['ironridge','Deepstone Iron Mine','ore','⛏','Granite Quarry','stone','▲'],
 ['silverwood','Silverbough Logging Camp','timber','⚒','Whispering Herb Garden','herbs','✿'],
 ['ashen','Ashgate Sandstone Quarry','stone','▲','Sunken Relic Excavation','relics','◇'],
 ['frostmarch','Frostpass Silver Mine','ore','⛏','Glacier Stone Quarry','stone','▲'],
 ['dragonreach','Emberhold Obsidian Mine','ore','⛏','Molten Relic Excavation','relics','◇'],
 ['abyss','Bastion Crystal Quarry','stone','▲','Rift Relic Excavation','relics','◇']
];
export const RESOURCE_SITES=RESOURCE_LAYOUT.flatMap(([region,a,ar,ai,b,br,bi],i)=>[[a,ar,ai],[b,br,bi]].map(([name,material,icon],j)=>({id:region+'-resource-'+j,region,name,material,icon,rank:REGIONS[i].rank,x:j?87:12,y:j?49:30,capacity:i>=4?5:4,hireCost:60+40*i,gross:7+4*i,wage:4+2*i})));
export const resourceSite=id=>RESOURCE_SITES.find(p=>p.id===id);
export function siteState(s,id){return s.world.resourceSites[id]}
export const siteNet=(p)=>p.gross-p.wage;
export function siteActive(s,id){let p=resourceSite(id);return !!p&&!!s.world.resourceSites[id]?.owned&&s.world.regions[p.region].threat<85}
export function resourceEconomy(s){let gold=0,workers=0,owned=0;for(let p of RESOURCE_SITES){let st=siteState(s,p.id);if(!st?.owned)continue;owned++;workers+=st.workers;if(siteActive(s,p.id))gold+=siteNet(p)*st.workers;}return {gold,workers,owned}}
export function prepareCapture(s,id,makeMission){
 let p=resourceSite(id),st=p&&siteState(s,id);if(!p||!st||st.owned||!regionUnlocked(s,p.region)||ri(rank(s))<ri(p.rank)||s.expeditions.some(m=>m.poi===id))return null;
 let existing=s.missions.find(m=>m.poi===id&&m.expires>=s.day);if(existing)return existing;
 let n=ri(p.rank),m=makeMission(n,s.day);
 Object.assign(m,{poi:id,region:p.region,site:p.name,resource:p.material,type:'Capture',name:'Secure '+p.name,desc:'Clear the site of monsters and secure a permanent guild resource concession. Successful capture unlocks civilian workers and passive income.',gold:Math.round(m.gold*.5),rep:Math.round(m.rep*.5),days:2+Math.floor(n/2),expires:s.day+14,slots:1});
 s.missions.push(m);return m;
}
export function hireSiteWorker(s,id){let p=resourceSite(id),st=p&&siteState(s,id);if(!p||!st?.owned||st.workers>=p.capacity||s.gold<p.hireCost)return false;s.gold-=p.hireCost;st.workers++;return true}
export function releaseSiteWorker(s,id){let st=resourceSite(id)&&siteState(s,id);if(!st?.owned||st.workers<=0)return false;st.workers--;return true}
export function produceResources(s){
 let total=0,materials={};
 for(let p of RESOURCE_SITES){let st=siteState(s,p.id);if(!st?.owned||!st.workers||!siteActive(s,p.id))continue;
  let income=siteNet(p)*st.workers;s.gold+=income;total+=income;st.totalGold+=income;
  st.production+=st.workers;if(st.production>=3){let units=Math.floor(st.production/3);st.production%=3;s.world.materials[p.material]+=units;materials[p.material]=(materials[p.material]||0)+units;st.totalMaterials+=units;}
 }
 if(s.day%7===0&&total)worldLog(s,'Resource concessions produced '+total+' G net today after worker wages'+(Object.keys(materials).length?' and '+Object.entries(materials).map(([k,n])=>n+' '+MATERIALS[k]).join(', '):'')+'.','good');
}
export function sellMaterial(s,k){if(!(k in MATERIALS)||s.world.materials[k]<5)return false;s.world.materials[k]-=5;s.gold+=20;return true}
export const slotCost=m=>m.slots||Math.max(1,Math.ceil((m.party?.length||m.min||1)/4));
export const activeSlots=s=>s.expeditions.reduce((n,e)=>n+slotCost(e),0);
export const seasonOf=s=>['Spring','Summer','Autumn','Winter'][Math.floor((s.day-1)%120/30)];
export const buildingLevel=(s,k)=>s.facilities[k]||0;
export const potionCost=s=>Math.round(45*(s.world?.marketUntil>=s.day?1.3:1));
export const branchCost=r=>3000*(1+ri(r.rank));
export const allianceCost=500;
const personalities=['Brave','Cautious','Reckless','Diplomatic','Ambitious','Loyal'];
const ambitions=['Master their craft','Become a renowned adventurer','Defeat a legendary beast','Make a fortune','Protect the innocent'];
function hash(str){return [...String(str)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)}
// Portrait variants are saved on each NPC, not coupled to rank or the current UI.
// Preserve assigned portraits, including when a tavern visitor joins the roster.
export const PORTRAITS_PER_CLASS=12;
export function normalizePortraits(s){
 const npcs=[...(s.members||[]),...(s.applicants||[])],byClass=new Map();
 for(const m of npcs){
  let list=byClass.get(m.class);if(!list){list=[];byClass.set(m.class,list)}list.push(m);
 }
 for(const list of byClass.values()){
  const used=Array(PORTRAITS_PER_CLASS).fill(0),missing=[];
  for(const m of list){
   if(Number.isInteger(m.portraitId)&&m.portraitId>=0&&m.portraitId<PORTRAITS_PER_CLASS)used[m.portraitId]++;
   else missing.push(m);
  }
  // Prefer every unused face before reusing any; keep existing identities unchanged.
  for(const m of missing){
   let start=hash(m.id||m.name)%PORTRAITS_PER_CLASS,choice=start;
   for(let i=1;i<PORTRAITS_PER_CLASS;i++){
    let n=(start+i)%PORTRAITS_PER_CLASS;if(used[n]<used[choice])choice=n;
   }
   m.portraitId=choice;used[choice]++;
  }
 }
}
export function normalizeMember(m){
 const h=hash(m.id||m.name);
 m.personality??=personalities[h%personalities.length];m.ambition??=ambitions[(h>>>5)%ambitions.length];
 m.morale??=75;m.bonds??={};m.scars??=0;m.ambitionDone??=false;
}
export function normalizeWorld(s){
 s.facilities??={};s.parties??=[];s.history??=[];s.log??=[];s.rivals??=[];
 s.world??={};let w=s.world;
 w.regions??={};
 for(const r of REGIONS){w.regions[r.id]??={threat:15+ri(r.rank)*4,standing:0,discovered:r.id==='greenvale',branch:false,crisis:null};let rs=w.regions[r.id];rs.reputation??=0;if(ri(rank(s))>=ri(r.rank))rs.discovered=true;}
 w.materials??={timber:8,ore:6,herbs:8,relics:0};for(const k of Object.keys(MATERIALS))w.materials[k]??=0;
 w.resourceSites??={};for(const p of RESOURCE_SITES){let st=w.resourceSites[p.id]??={owned:false,workers:0,production:0,totalGold:0,totalMaterials:0};st.workers=Math.max(0,Math.min(p.capacity,Math.floor(st.workers||0)));st.production??=0;st.totalGold??=0;st.totalMaterials??=0;}
 w.guildEvents??=[];w.nextGuildEventDay??=s.day+rand(5,9);w.potions??=0;w.research??=0;w.construction??=[];w.alliances??=[];w.chronicle??=[];w.marketUntil??=0;w.bosses??=[];w.legacy??=false;
 for(const k of ['barracks','alchemy','library','intelligence','treasury','portal','monument'])s.facilities[k]??=0;
 for(const m of [...s.members,...s.applicants])normalizeMember(m);
 normalizePortraits(s);
 for(const m of [...s.missions,...s.expeditions,...s.history]){m.region??=suggestedRegion(m.rank).id;m.site??=regionOf(m.region).sites[0];m.slots??=Math.max(1,Math.ceil((m.party?.length||m.min||1)/4));}
 if(!w.localRepSeeded){for(const e of s.history){if(e.status==='success'&&w.regions[e.region])w.regions[e.region].reputation+=e.gained||e.rep||0;}w.localRepSeeded=true;}
 for(const [i,g] of s.rivals.entries()){g.id??='rival-'+i;g.region??=suggestedRegion(rankForRep(g.rep)).id;g.home??=g.region;g.members??=4+ri(rankNames[[0,500,2000,7500,25000,75000,200000,500000].reduce((a,t,j)=>g.rep>=t?j:a,0)])*4;g.completed??=0;g.recruitUntil??=0;g.job??=null;}
 if(!w.populationSeeded){
  for(const r of REGIONS){for(const [n,entry] of REGIONAL_GUILDS[r.id].entries()){let [grade,name]=entry,id=r.id+'-guild-'+n;if(s.rivals.some(g=>g.id===id))continue;let i=ri(grade),rep=RANK_THRESH[i]+Math.floor(((RANK_THRESH[i+1]||RANK_THRESH[i]*1.7)-RANK_THRESH[i])*.2);s.rivals.push({id,name,rep,gold:Math.round(rep*.65+200),home:r.id,region:r.id,members:4+i*3,completed:0,job:null,recruitUntil:0});}}
  w.populationSeeded=true;
 }
}
export function worldLog(s,text,type='info',region=''){s.world.chronicle.unshift({day:s.day,text,type,region});s.world.chronicle=s.world.chronicle.slice(0,70);eventText(s,text,type);}
const guildNameStarts={
 greenvale:['Dawn','Briar','Oak','Harvest','River','Hearth','Fox','Meadow'],
 ironridge:['Steel','Granite','Copper','Forge','Mountain','Iron','Grit','Anvil'],
 silverwood:['Moon','Willow','Emerald','Silver','Thorn','Star','Grove','Sylvan'],
 ashen:['Sun','Sable','Dune','Amber','Ash','Sand','Gilded','Oasis'],
 frostmarch:['Frost','Glacier','Northern','White','Winter','Snow','Pale','Ice'],
 dragonreach:['Ember','Crimson','Obsidian','Flame','Dragon','Cinder','Ruby','Wyrm'],
 abyss:['Void','Eclipse','Rift','Veil','Twilight','Silent','Onyx','Duskwatch']
};
const guildNameEnds=['Order','Vanguard','Company','Covenant','Guard','Circle','Sentinels','Wardens','Fellowship','Blades','Oath','Watch'];
function newGuildName(s,id){
 let starts=guildNameStarts[id]||guildNameStarts.greenvale;
 let used=new Set([s.name,...s.rivals.map(g=>g.name)]);
 for(let i=0;i<30;i++){let name=pick(starts)+' '+pick(guildNameEnds);if(!used.has(name))return name;}
 let base=pick(starts)+' '+pick(guildNameEnds),i=2;while(used.has(base+' '+i))i++;return base+' '+i;
}
export const guildPopulation=(s,id)=>s.rivals.filter(g=>g.home===id).length;
function validGuildRegion(s,id){return REGIONS.some(r=>r.id===id)&&guildPopulation(s,id)<REGION_GUILD_CAP;}
function recordGuildEvent(s,event,text){
 s.world.guildEvents.unshift({...event,day:s.day});
 s.world.guildEvents=s.world.guildEvents.slice(0,100);
 worldLog(s,text,'info',event.region);
}
// An independent charter begins with its own reputation, experienced members and treasury.
export function foundRivalGuild(s,id,forcedRank=null){
 if(!validGuildRegion(s,id))return null;
 let grade=forcedRank??rollGuildFoundingRank(id),i=ri(grade);if(i<0||i>4)return null;
 let rep=RANK_THRESH[i]+Math.floor((RANK_THRESH[i+1]-RANK_THRESH[i])*rand(5,30)/100);
 let g={id:'charter-'+uid(),name:newGuildName(s,id),rep,gold:Math.round(250+rep*.45),home:id,region:id,members:4+i*3+rand(0,4),completed:0,job:null,recruitUntil:0,origin:'founded',foundedDay:s.day,foundedRank:grade};
 s.rivals.push(g);
 recordGuildEvent(s,{kind:'charter',region:id,guildId:g.id,guild:g.name,rank:grade,members:g.members,rep:g.rep},'New guild charter: '+g.name+' entered '+regionOf(id).name+' at '+grade+' rank with '+g.members+' adventurers.');
 return g;
}
export function canSplitRival(s,g){return !!g&&validGuildRegion(s,g.home)&&!g.job&&g.members>=12&&g.rep>=500&&g.gold>=200&&s.day-(g.lastSplitDay??-10000)>=30&&s.day-(g.foundedDay??-10000)>=30;}
// Secession transfers existing members and assets rather than duplicating the parent's strength.
export function splitRivalGuild(s,parentId){
 let parent=s.rivals.find(g=>g.id===parentId);if(!canSplitRival(s,parent))return null;
 let oldRank=rankForRep(parent.rep),share=rand(25,45)/100;
 let members=Math.min(parent.members-6,Math.max(4,Math.floor(parent.members*share))),rep=Math.floor(parent.rep*share),gold=Math.floor(parent.gold*share);
 let g={id:'charter-'+uid(),name:newGuildName(s,parent.home),rep,gold,home:parent.home,region:parent.home,members,completed:0,job:null,recruitUntil:0,origin:'split',foundedDay:s.day,foundedRank:rankForRep(rep),parentId:parent.id,parentName:parent.name};
 parent.members-=members;parent.rep-=rep;parent.gold-=gold;parent.lastSplitDay=s.day;
 s.rivals.push(g);
 let newParentRank=rankForRep(parent.rep);
 let reason=pick(['a leadership dispute','a decision to operate independently','a disagreement over guild policy']);
 recordGuildEvent(s,{kind:'split',region:g.home,guildId:g.id,guild:g.name,rank:g.foundedRank,members,rep,parentId:parent.id,parent:parent.name,parentRankBefore:oldRank,parentRankAfter:newParentRank,reason},
  'Guild split: '+members+' adventurers left '+parent.name+' after '+reason+' to form '+g.name+' ('+g.foundedRank+' rank). '+parent.name+' is now '+newParentRank+' rank.');
 return g;
}
// A modest world-wide rate keeps the simulation lively without flooding the board.
export function runGuildPopulationEvent(s){
 let w=s.world;if(s.day<w.nextGuildEventDay)return null;
 w.nextGuildEventDay=s.day+rand(7,14);
 let regions=REGIONS.filter(r=>validGuildRegion(s,r.id));if(!regions.length)return null;
 let candidates=s.rivals.filter(g=>canSplitRival(s,g));
 // Prefer a split roughly 40% of the time where an established guild qualifies.
 if(candidates.length&&Math.random()<.4)return splitRivalGuild(s,pick(candidates).id);
 // More populous areas have fewer available charters; prefer roomier regions.
 let choices=regions.flatMap(r=>Array.from({length:Math.max(1,REGION_GUILD_CAP-guildPopulation(s,r.id))},()=>r));
 return foundRivalGuild(s,pick(choices).id);
}

export const missionDuration=(s,m)=>Math.max(1,m.days-Math.floor(buildingLevel(s,'portal')/2)-(s.world.regions[m.region]?.branch?1:0));
export function decorateMission(m,s=null,forceRegion=null){
 let r=forceRegion||suggestedRegion(m.rank);m.region=r.id;m.resource=r.resource;m.site=pick(r.sites);m.slots=1;
 let n=ri(m.rank);
 // Expanded mission categories, with distinct durations and requirements.
 const types=[
 ['Gathering','Gather supplies',1,2],['Extermination','Monster infestation',1,3],['Escort','Protect a caravan',2,4],['Rescue','Search for missing travelers',1,3],
 ['Exploration','Explore a hidden ruin',3,6],['Dungeon','Delve into a dungeon',3,7],['Bounty','Hunt a dangerous beast',2,5],
 ['Defence','Defend a settlement',2,4],['Archaeology','Recover ancient knowledge',5,10],['Kingdom War','Kingdom campaign',7,14],['Legendary Raid','Legendary guardian',10,20]
 ];
 let opts=n<=1?types.slice(0,4):n<=3?types.slice(2,8):n<=4?types.slice(4,10):types.slice(6);
 if(n>=5&&Math.random()<.35)opts=[types[10]];
 if(Math.random()<.7||n>=5){let [type,title,lo,hi]=pick(opts);m.type=type;m.name=title+' · '+m.site;m.desc=title+' near '+m.site+' in '+r.name+'.';m.days=rand(lo,hi);}
 if(m.type==='Legendary Raid'||(m.type==='Kingdom War'&&n>=5)){m.slots=n>=6?3:2;m.min=m.slots*3;m.max=m.slots*4;m.power=Math.round(m.power*m.slots*.85);m.gold*=m.slots;m.rep*=m.slots;}
 // Pay scales with the expedition length so long contracts are economically viable.
 let mult=Math.max(1,m.days/(n<=1?2:4));m.gold=Math.round(m.gold*mult);m.rep=Math.round(m.rep*Math.sqrt(mult));
 return m;
}
export function canAccessMission(s,m){return (!m.poi||(!siteState(s,m.poi)?.owned&&!s.expeditions.some(e=>e.poi===m.poi)))&&regionUnlocked(s,m.region)&&ri(m.rank)<=ri(rank(s))+(buildingLevel(s,'intelligence')>=3?1:0);}
export function missionBonus(s,party,m){
 let p=1+(buildingLevel(s,'library')*.015)+(buildingLevel(s,'monument')*.02)+Math.min(.08,s.world.research*.01);
 p+=party.reduce((v,a)=>v+(a.morale-70)*.0015+(a.personality==='Brave'?.025:a.personality==='Cautious'?.01:0),0)/Math.max(1,party.length);
 const pairs=party.flatMap((a,i)=>party.slice(i+1).map(b=>a.bonds[b.id]||0));
 p+=pairs.length?Math.max(-.05,Math.min(.12,pairs.reduce((a,b)=>a+b,0)/pairs.length*.004)):0;
 if(party.some(a=>a.class==='Cleric')&&s.world.potions>0){s.world.potions--;p+=.08;}
 if(s.world.alliances.length&&ri(m.rank)>=5)p+=.04;
 p+=buildingLevel(s,'barracks')*.015;
 return p;
}
export const EVENT_OPTIONS={
 chamber:{title:'The Forgotten Chamber',text:'An ancient sealed door hides a relic, but a guardian may be waiting.',options:[
 {name:'Enter the chamber',desc:'More treasure, lower success chance',chance:-.10,reward:1.25},
 {name:'Investigate the seal',desc:'Mage required · +1 day · safer',requires:'Mage',days:1,chance:.12,reward:1.10},
 {name:'Continue the mission',desc:'No added risk',chance:0,reward:1}]},
 ambush:{title:'An unexpected ambush',text:'Scouts spot dangerous enemies ahead.',options:[
 {name:'Fight through',desc:'Extra bounty, greater risk',chance:-.08,reward:1.20},
 {name:'Scout an alternate route',desc:'Ranger required · +1 day',requires:'Ranger',days:1,chance:.12,reward:1},
 {name:'Take the safe road',desc:'Safe, but slower',days:1,chance:.04,reward:1}]},
 sanctuary:{title:'A wounded traveler',text:'The party finds a wounded stranger who knows a hidden path.',options:[
 {name:'Stop to help',desc:'Cleric required · +1 day · better odds',requires:'Cleric',days:1,chance:.13,reward:1.12},
 {name:'Give provisions',desc:'Minor reward and safety bonus',chance:.04,reward:1.05},
 {name:'Stay on schedule',desc:'No effect',chance:0,reward:1}]}
};
export function setupExpedition(s,e){e.eventAt=e.start+Math.max(1,Math.floor((e.end-e.start)/2));e.eventKey=(e.end-e.start>=3)?pick(Object.keys(EVENT_OPTIONS)):null;e.eventResolved=false;e.chanceMod=0;e.rewardMod=1;}
export function pendingEvents(s){return s.expeditions.filter(e=>e.eventKey&&!e.eventResolved&&s.day>=e.eventAt);}
export function resolveEvent(s,id,index){let e=pendingEvents(s).find(x=>x.id===id),ev=e&&EVENT_OPTIONS[e.eventKey],opt=ev?.options[index];if(!opt)return false;let party=s.members.filter(m=>e.party.includes(m.id));if(opt.requires&&!party.some(m=>m.class===opt.requires))return false;e.eventResolved=true;e.eventChoice=opt.name;e.chanceMod=(e.chanceMod||0)+opt.chance;e.rewardMod=opt.reward;e.end+=opt.days||0;worldLog(s,e.name+': '+opt.name+'.','info',e.region);return true;}
export function settleExpedition(s,e,party,success){let rs=s.world.regions[e.region]||s.world.regions.greenvale;
 if(success){
  if(e.poi){let p=resourceSite(e.poi),st=p&&siteState(s,e.poi);if(st&&!st.owned){st.owned=true;st.capturedDay=s.day;worldLog(s,p.name+' captured! Hire civilian workers to start production.','good',p.region);}}
  let count=2+ri(e.rank);let resource=e.resource||regionOf(e.region).resource;s.world.materials[resource]=(s.world.materials[resource]||0)+count;s.world.materials.timber+=1;
  rs.threat=clamp(rs.threat-(e.crisis?35:6));rs.reputation=(rs.reputation||0)+e.rep;rs.standing=clamp(rs.standing+4+ri(e.rank));
  if(e.crisis&&rs.crisis?.id===e.crisis){worldLog(s,regionOf(e.region).name+' crisis resolved!','good',e.region);rs.crisis=null;}
  if(e.boss&&!s.world.bosses.includes(e.boss)){s.world.bosses.push(e.boss);worldLog(s,'Legendary guardian defeated: '+e.name+'!','good',e.region);}
  if(e.type==='Archaeology')s.world.research++;
  if(e.type==='Gathering')s.world.materials.herbs+=3;
  if(e.type==='Kingdom War')rs.standing=clamp(rs.standing+12);
 }else{rs.threat=clamp(rs.threat+4);}
 for(const a of party){normalizeMember(a);a.morale=clamp(a.morale+(success?5:-12));if(!success&&a.injury&&Math.random()<.2){a.scars++;worldLog(s,a.name+' bears a lasting scar from '+e.name+'.','bad',e.region);}
  for(const b of party)if(b.id!==a.id){let delta=success?2:(a.personality==='Reckless'&&b.personality==='Cautious'?-3:-1);a.bonds[b.id]=clamp((a.bonds[b.id]||0)+delta,-20,30);}
  if(!a.ambitionDone&&success&&((a.ambition==='Defeat a legendary beast'&&e.boss)||(a.ambition==='Make a fortune'&&a.wallet>=4000)||(a.ambition==='Master their craft'&&a.skill>=4)||(a.ambition==='Become a renowned adventurer'&&a.missions>=15)||(a.ambition==='Protect the innocent'&&rs.standing>=70))){a.ambitionDone=true;a.loyalty=clamp(a.loyalty+15);a.morale=100;worldLog(s,a.name+' fulfilled their personal ambition.','good',e.region);}
 }
 if(s.world.bosses.length>=3&&!s.world.legacy&&rank(s)==='SSS'){s.world.legacy=true;worldLog(s,'Your guild has become a Legend of Aetheris. The world remembers your deeds.','good');}
}
export function buyMaterial(s,k){if(!(k in MATERIALS)||s.gold<40)return false;s.gold-=40;s.world.materials[k]+=5;return true;}
export function brewPotion(s){let cost=potionCost(s);if(!buildingLevel(s,'alchemy')||s.world.materials.herbs<2||s.gold<cost)return false;s.world.materials.herbs-=2;s.gold-=cost;s.world.potions+=2;return true;}
export function research(s){if(!buildingLevel(s,'library')||s.world.materials.relics<2||s.gold<120||s.world.research>=8)return false;s.world.materials.relics-=2;s.gold-=120;s.world.research++;return true;}
export function craftGear(s,m,maxTier){let cost=45*(m.gear+1)**2,ore=2+m.gear;if(!buildingLevel(s,'blacksmith')||m.status!=='idle'||m.gear>=maxTier||s.world.materials.ore<ore||s.gold<cost)return false;s.gold-=cost;s.world.materials.ore-=ore;m.gear++;return true;}
export function establishBranch(s,id){let r=regionOf(id),rs=s.world.regions[id],cost=branchCost(r);if(!rs||id==='greenvale'||!regionUnlocked(s,id)||ri(rank(s))<6||rs.branch||rs.standing<25||s.gold<cost)return false;s.gold-=cost;rs.branch=true;worldLog(s,'Guild branch established in '+r.capital+'.','good',id);return true;}
export function formAlliance(s,id){let g=s.rivals.find(x=>x.id===id);if(!g||ri(rank(s))<4||s.world.alliances.includes(id)||s.gold<allianceCost||s.world.alliances.length>=3)return false;s.gold-=allianceCost;s.world.alliances.push(id);worldLog(s,'Alliance signed with '+g.name+'.','good',g.region);return true;}
export function raiseSalary(s,id){let m=s.members.find(x=>x.id===id);if(!m||s.gold<m.salary||m.loyalty>=100&&m.morale>=100)return false;s.gold-=m.salary;m.wallet+=m.salary;m.salary+=Math.max(5,Math.round(m.salary*.1));m.loyalty=clamp(m.loyalty+15);m.morale=clamp(m.morale+15);eventText(s,'Improved '+m.name+'’s contract.','good');return true;}
export function dailyWorld(s,makeMission){
 let w=s.world;
 produceResources(s);
 for(const c of w.construction.filter(x=>x.end<=s.day)){s.facilities[c.key]=Math.max(s.facilities[c.key]||0,c.level);worldLog(s,c.name+' completed · Level '+c.level+'.','good');}
 w.construction=w.construction.filter(x=>x.end>s.day);
 for(const r of REGIONS){let rs=w.regions[r.id];if(!regionUnlocked(s,r.id))continue;rs.discovered=true;
  if(s.day%3===0)rs.threat=clamp(rs.threat+rand(1,5));
  if(!rs.crisis&&rs.threat>=50){rs.crisis={id:uid(),start:s.day};worldLog(s,'Emergency in '+r.name+' — a monster infestation is growing.','bad',r.id);}
  if(rs.crisis){if(s.day%4===0){rs.threat=clamp(rs.threat+8);if(rs.threat>=85){rs.standing=clamp(rs.standing-3);worldLog(s,r.name+' crisis escalated. Settlements are losing trust.','bad',r.id);}}
   if(![...s.missions,...s.expeditions].some(m=>m.crisis===rs.crisis.id)){let n=Math.min(ri(rank(s)),Math.max(ri(r.rank),ri(r.rank)+Number(rs.threat>=85)));let m=decorateMission(makeMission(n,s.day),s,r);m.crisis=rs.crisis.id;m.type='Defence';m.name=(rs.threat>=85?'Emergency siege':'Emergency extermination')+' · '+r.capital;m.desc='Protect '+r.capital+' before the regional threat escalates.';m.days=3;m.expires=s.day+7;m.gold=Math.round(m.gold*1.4);m.min=Math.min(m.min,4);m.max=4;m.slots=1;s.missions.push(m);}
  }
  if(rs.branch&&s.day%7===0){let income=75+ri(r.rank)*45;s.gold+=income;w.materials[r.resource]+=2;worldLog(s,r.capital+' branch sent '+income+' G and supplies.','good',r.id);}
 }
 if(s.day%7===0){let unlocked=REGIONS.filter(r=>regionUnlocked(s,r.id)),r=pick(unlocked),rs=w.regions[r.id],roll=Math.random();
  if(roll<.3){w.marketUntil=s.day+7;worldLog(s,'Potion shortage: prices are 30% higher for seven days.','bad');}
  else if(roll<.6){rs.threat=clamp(rs.threat+25);worldLog(s,'Monster activity increased in '+r.name+'.','bad',r.id);}
  else{let n=Math.min(ri(rank(s)),ri(r.rank)+1),m=decorateMission(makeMission(n,s.day),s,r);m.name='Newly discovered ruins · '+r.capital;m.type='Exploration';m.days=4;m.expires=s.day+8;s.missions.push(m);worldLog(s,'An ancient dungeon was discovered in '+r.name+'.','info',r.id);}
 }
 if(s.day%7===0&&buildingLevel(s,'treasury'))s.gold+=buildingLevel(s,'treasury')*20;
 // Three unique world guardians, available in progressively higher ranks.
 for(const [n,id,name] of [[5,'dragonreach','The Ember Dragon'],[6,'abyss','The Shattered Sovereign'],[7,'abyss','The Eternal Rift']]){
  let boss='guardian-'+n;if(ri(rank(s))<n||w.bosses.includes(boss)||[...s.missions,...s.expeditions].some(m=>m.boss===boss))continue;
  let m=decorateMission(makeMission(n,s.day),s,regionOf(id));m.name=name;m.type='Legendary Raid';m.desc='A world guardian threatens the realm; assemble multiple full parties.';m.boss=boss;m.slots=n===5?2:3;m.min=m.slots*3;m.max=m.slots*4;m.days=10+(n-5)*5;m.power=[0,0,0,0,0,3900,8500,14000][n];m.expires=s.day+30;s.missions.push(m);worldLog(s,'World guardian sighted: '+name+'!','bad',id);
 }
 let claimed=0;for(const g of [...s.rivals].sort(()=>Math.random()-.5)){
  if(g.job&&g.job.end<=s.day){let j=g.job;g.job=null;g.completed++;g.rep+=j.rep;g.gold+=j.gold;worldLog(s,g.name+' completed '+j.name+'.','info',g.region);}
  if(s.day%5===0&&Math.random()<.3){g.members++;g.recruitUntil=s.day+2;}
  if(claimed<2&&!g.job&&s.day%2===0&&Math.random()<.35){let candidates=s.missions.filter(m=>!m.poi&&!m.crisis&&!m.boss&&m.region===g.home&&ri(m.rank)<=ri(rankForRep(g.rep))&&regionUnlocked(s,m.region));if(candidates.length&&s.missions.filter(m=>!m.crisis&&!m.boss&&canAccessMission(s,m)).length>4){let m=pick(candidates);s.missions=s.missions.filter(x=>x.id!==m.id);g.job={name:m.name,end:s.day+m.days,rep:Math.floor(m.rep*.4),gold:Math.floor(m.gold*.3)};g.region=m.region;claimed++;worldLog(s,g.name+' accepted '+m.name+'.','info',m.region);}}
  if(s.world.alliances.includes(g.id)&&s.day%14===0){w.materials.ore+=2;w.materials.herbs+=2;}
 }
 runGuildPopulationEvent(s);
 for(const m of s.members){if(m.status==='idle')m.morale=clamp(m.morale+2);
  if(m.loyalty<=25&&s.day%5===0&&m.status==='idle'&&m.morale<40){let rival=pick(s.rivals.filter(g=>!w.alliances.includes(g.id)));if(rival&&Math.random()<.25){rival.members++;s.members=s.members.filter(x=>x.id!==m.id);s.parties.forEach(p=>p.members=p.members.filter(id=>id!==m.id));worldLog(s,m.name+' left to join '+rival.name+' after losing loyalty.','bad');}}
 }
}
