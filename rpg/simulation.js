import * as W from './world.js?v=0.8';
export * from './world.js?v=0.8';
export const RANKS=['E','D','C','B','A','S','SS','SSS'];
export const THRESH=[0,500,2000,7500,25000,75000,200000,500000];
export const rankOf=rep=>RANKS[THRESH.reduce((n,t,i)=>rep>=t?i:n,0)];
export const rankIndex=r=>RANKS.indexOf(r);
// Recruitment weights are percentages per applicant, independent of roster caps.
export const RECRUIT_ODDS=[
 [75,18,5,1.5,.4,.09,.009,.001],
 [30,50,15,4,.8,.18,.019,.001],
 [10,25,45,15,4,.9,.09,.01],
 [5,10,25,40,15,4,.9,.1],
 [2,5,10,25,40,15,2.5,.5],
 [1,2,5,12,25,40,12,3],
 [.5,1,2.5,6,15,30,35,10],
 [.2,.8,2,5,10,22,35,25]
];
export const ELITE_CAPS=Object.freeze({S:3,SS:2,SSS:2});
export const rankCount=(s,rank)=>s.members.filter(m=>m.rank===rank).length;
export const rankHasSpace=(s,rank)=>rankCount(s,rank)<(ELITE_CAPS[rank]??Infinity);
export function rollApplicantRank(guildRank,rng=Math.random){
 let roll=rng()*100,weights=RECRUIT_ODDS[rankIndex(guildRank)];
 for(let i=0;i<weights.length;i++){roll-=weights[i];if(roll<0)return RANKS[i];}
 return RANKS[RANKS.length-1];
}
export const CLASSES={Warrior:{symbol:'⚔',hp:180,atk:24,def:16,role:'Tank'},Ranger:{symbol:'➶',hp:95,atk:38,def:6,role:'Ranged DPS'},Mage:{symbol:'✦',hp:90,atk:42,def:5,role:'Magic DPS'},Cleric:{symbol:'✚',hp:125,atk:19,def:10,role:'Healer'},Assassin:{symbol:'✧',hp:100,atk:43,def:6,role:'Melee DPS'}};
const names=['Cedric','Lyra','Alaric','Mira','Rowan','Selene','Garrick','Kael','Sylvara','Darian','Evelyn','Thalia','Ren','Orin','Liora','Veyra','Lucan','Arden','Kieran','Astra','Nolan','Freya','Corvin','Soren'];
const surnames=['Stoneward','Windveil','Ashford','Oakheart','Dawncrest','Moonfall','Ironwood','Ravenshade','Brightwater','Emberfall','Stargrove','Silverleaf'];
const traits=['Stalwart','Eagle Eye','Determined','Quick Learner','Lucky','Resilient','Devoted','Battleborn'];
const pick=a=>a[Math.floor(Math.random()*a.length)],random=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
export const fmt=n=>Math.round(n).toLocaleString('en-US');
export const getRank=s=>rankOf(s.rep);
export const partyLimit=s=>rankIndex(getRank(s))+2;
export const capacity=s=>partyLimit(s)*4+(s.facilities.hall-1)*2+(s.facilities.barracks||0);
export const equipmentTier=s=>Math.min(8,rankIndex(getRank(s))+1);
export const earnPower=m=>Math.round((m.hp*.24+m.atk*1.55+m.def*1.25)*(1+m.gear*.14)*(1+m.skill*.09)*(1-m.fatigue*.003)*((m.injury>0)?.8:1));
export function makeMember(rank='E',cls=null,starter=false){let ri=rankIndex(rank),level=ri*5+random(1,3),type=cls||pick(Object.keys(CLASSES)),c=CLASSES[type],potential=pick(['Common','Common','Uncommon','Rare','Rare','Legendary']),growth=1+ri*.38;return {id:uid(),name:pick(names)+' '+pick(surnames),class:type,rank,level,xp:0,hp:Math.round(c.hp*growth),atk:Math.round(c.atk*growth),def:Math.round(c.def*growth),trait:pick(traits),potential,loyalty:random(65,92),fatigue:0,injury:0,gear:0,skill:0,wallet:starter?45:random(20,100)+ri*40,salary:25+ri*45,fee:starter?0:45+ri*95,status:'idle',missions:0};}
const templates=[
 [['Rat infestation','Extermination','Clear vermin from the village granary.'],['Lost courier','Rescue','Locate a missing courier on the forest road.'],['Gather moonleaf','Gathering','Collect medicinal herbs near the river.'],['Cellar of bones','Dungeon','Investigate restless skeletons beneath an inn.']],
 [['Goblin encampment','Extermination','Drive raiders out of an abandoned camp.'],['Caravan escort','Escort','Protect a merchant wagon through the old road.'],['Hollow woodland','Exploration','Explore a grove plagued by corrupted wildlife.']],
 [['The Forgotten Crypts','Dungeon','Delve into the cursed crypt and defeat its guardians.'],['Iron Golem bounty','Bounty','Subdue a rogue construct at the quarry.'],['Frostpass rescue','Rescue','Recover trapped explorers from the mountain pass.']],
 [['The Broken Reliquary','Dungeon','Recover an ancient relic from a ruined sanctuary.'],['Oathbreaker’s Court','Dungeon','Challenge a band of fallen knights.']],
 [['Wyvern subjugation','Boss Hunt','Drive a dangerous wyvern from the highlands.'],['Molten Sanctum','Raid','Confront flame spirits at a volcanic citadel.']],
 [['Abyssal Dragon','Raid','Challenge the guardian of the Abyssal Ruins.'],['Fallen King','Boss Hunt','End the reign of an ancient cursed sovereign.']],
 [['The Shattered Realm','Raid','Defeat the champions of a fractured realm.']],
 [['Eternal Abyss','Legendary Raid','Descend where no guild has returned.']]
];
export function makeMission(ri,day){let [name,type,desc]=pick(templates[ri]);let pay=[130,340,950,2200,6500,25000,75000,180000][ri];let rep=[40,85,180,430,1000,2800,6700,15000][ri];let power=[105,250,520,850,1350,2300,3600,5600][ri];return {id:uid(),name,type,desc,rank:RANKS[ri],gold:Math.round(pay*random(90,118)/100),rep,days:ri<2?random(1,2):random(2,4),power,min:ri<2?1:ri<4?2:3,max:ri<2?3:4,posted:day,expires:day+4+Math.min(ri,3),status:'available'};}
export function log(s,text,type='info'){s.log.unshift({day:s.day,text,type});s.log=s.log.slice(0,80);}
export function initial(name='The Dawnward Guild'){let s={version:2,name,logo:'✦',color:'#c7a76d',master:'Guildmaster',house:'Timber Hall',parties:[],day:1,rep:0,gold:550,members:[],applicants:[],missions:[],expeditions:[],history:[],log:[],facilities:{hall:1,blacksmith:1,academy:1,infirmary:1,tavern:1},rivals:[{name:'Iron Vanguard',rep:32850,gold:24000},{name:'Crimson Oath',rep:12450,gold:10000},{name:'Silver Covenant',rep:10820,gold:7800},{name:'Ashen Wolves',rep:4820,gold:3300},{name:'Golden Gryphons',rep:850,gold:1300},{name:'Duskward Company',rep:60,gold:600}],completed:0,failed:0,share:30,autoGear:true,started:true};let warrior=makeMember('E','Warrior',true);warrior.name='Cedric Stoneward';let ranger=makeMember('E','Ranger',true);ranger.name='Lyra Windveil';s.members=[warrior,ranger];s.applicants=[makeVisitor('E','Cleric',5),makeVisitor(rollApplicantRank('E'),'Mage'),makeVisitor(rollApplicantRank('E'),'Assassin')];refreshMissions(s,true);log(s,'Your guild charter has been approved. Two founding adventurers await your orders.','good');W.normalizeWorld(s);return s;}
function refreshMissions(s,first=false){
 W.normalizeWorld(s);let ri=rankIndex(getRank(s));
 s.missions=s.missions.filter(m=>m.status==='available'&&m.expires>=s.day);
 let available=s.missions.filter(m=>!m.crisis&&!m.boss&&W.canAccessMission(s,m)).length;
 let unlocked=W.REGIONS.filter(r=>W.regionUnlocked(s,r.id));let target=Math.max(5,unlocked.length+2)+Math.min(3,s.facilities.intelligence||0);
 while(available<target){
  let n=ri?Math.max(0,ri-(Math.random()<.35?1:0)):0;
  let region=unlocked.find(r=>!s.missions.some(m=>m.region===r.id&&W.canAccessMission(s,m)))||pick(unlocked);
  if(region.id!=='greenvale'&&Math.random()<.35)n=random(0,Math.max(0,ri));
  s.missions.push(W.decorateMission(makeMission(n,s.day),s,region));available++;
 }
 if(first){s.missions[0]={...makeMission(0,s.day),region:'greenvale',resource:'herbs',site:'Oakheart village',slots:1,name:'Cellar of bones',type:'Dungeon',desc:'Clear the restless skeletons beneath the old tavern.',gold:180,rep:45,days:1,power:105};}
 if(!s.missions.some(m=>rankIndex(m.rank)===ri+1)&&ri<7)s.missions.push(W.decorateMission(makeMission(ri+1,s.day),s));
}
export const weeklyPayroll=s=>s.members.reduce((sum,m)=>sum+m.salary,0);
export const hiringFunds=(s,m)=>m.fee+weeklyPayroll(s)+m.salary;
export function recruit(s,id){let m=s.applicants.find(x=>x.id===id);if(!m||!visitorDays(m)||s.members.length>=capacity(s)||s.gold<hiringFunds(s,m)||!rankHasSpace(s,m.rank))return false;s.gold-=m.fee;s.members.push(m);s.applicants=s.applicants.filter(x=>x.id!==id);delete m.age;delete m.stayDays;log(s,m.name+' was hired at the tavern and joined your guild.','good');return true;}
export function partyPower(members){let sum=members.reduce((n,m)=>n+earnPower(m),0),types=new Set(members.map(m=>m.class));return Math.round(sum*(types.size>=3?1.15:types.size>=2?1.07:1)*(types.has('Cleric')?1.1:1));}
export function eligible(s,m){return m.status==='idle'&&m.injury===0&&m.fatigue<85;}
export const trainingCost=m=>80*(1+m.skill);
export const trainingDays=(s,m)=>Math.max(1,2+Math.floor(m.skill/2)-Math.floor((s.facilities.academy-1)/2));
export const fatigueRecovery=s=>11+s.facilities.infirmary*4;
export const injuryRecovery=s=>1+Math.floor((s.facilities.infirmary-1)/3);
export const recoveryDays=(s,m)=>Math.max(Math.ceil(m.fatigue/fatigueRecovery(s)),Math.ceil(m.injury/injuryRecovery(s)));
export const canTrain=(s,m)=>eligible(s,m)&&m.skill<s.facilities.academy*2&&s.gold>=trainingCost(m);
export const canRest=m=>m.status==='idle'&&(m.fatigue>0||m.injury>0);
function startRecovery(s,m){m.status='recovering';m.activityStart=s.day;log(s,m.name+' entered the infirmary to recover.','info');}
export function normalizeActivities(s){
 W.normalizeWorld(s);
 for(let m of s.members){if(m.status==='idle'&&(m.injury>0||m.fatigue>=85))startRecovery(s,m);}
}
export const activityDays=(s,m)=>m.status==='training'?Math.max(0,m.activityEnd-s.day):m.status==='recovering'?recoveryDays(s,m):0;
export const tavernCapacity=s=>Math.min(12,3+s.facilities.tavern);
export const tavernArrivals=s=>1+Math.floor((s.facilities.tavern-1)/3);
export const visitorDays=m=>Math.max(0,(m.stayDays??5)-(m.age||0));
export function makeVisitor(rank,cls=null,stay=null){let m=makeMember(rank,cls),ri=rankIndex(rank);m.age=0;m.stayDays=stay??(ri<=2?random(3,5):ri<=4?random(2,4):random(1,3));return m;}
export function launch(s,id,ids){W.normalizeWorld(s);let m=s.missions.find(x=>x.id===id),party=s.members.filter(x=>ids.includes(x.id));if(!m||W.activeSlots(s)+W.slotCost(m)>partyLimit(s)||!W.canAccessMission(s,m)||m.expires<s.day||party.length<m.min||party.length>m.max||party.some(x=>!eligible(s,x)))return false;let p=Math.round(partyPower(party)*(1+(s.facilities.blacksmith-1)*.03)*W.missionBonus(s,party,m));party.forEach(x=>x.status='mission');let ex={...m,id:uid(),party:party.map(x=>x.id),start:s.day,end:s.day+W.missionDuration(s,m),powerAtStart:p,status:'active',seed:Math.random()};W.setupExpedition(s,ex);s.expeditions.push(ex);s.missions=s.missions.filter(x=>x.id!==id);log(s,party.map(x=>x.name.split(' ')[0]).join(', ')+' departed on '+m.name+'.','info');return true;}
function resolve(s,e){let party=s.members.filter(m=>e.party.includes(m.id)),ratio=e.powerAtStart/e.power,chance=Math.min(.99,Math.max(.08,.3+ratio*.47+(e.chanceMod||0))),success=e.seed<chance;let payout=Math.round(e.gold*(e.rewardMod||1)),guildGold=success?Math.floor(payout*s.share/100):0,personal=success?Math.floor((payout-guildGold)/Math.max(1,party.length)):0;let before=getRank(s);if(success){s.rep+=e.rep;s.gold+=guildGold;s.completed++;}else{s.rep=Math.max(0,s.rep-Math.floor(e.rep*.1));s.failed++;}
for(let m of party){m.status='idle';m.wallet+=personal;m.fatigue=Math.min(100,m.fatigue+(success?random(17,28):random(35,50)));m.loyalty=Math.max(0,Math.min(100,m.loyalty+(success?3:-5)));if(!success&&Math.random()<.6)m.injury=random(1,3);if(success){m.missions++;m.xp+=30+rankIndex(e.rank)*15;while(m.xp>=m.level*20+40){m.xp-=m.level*20+40;m.level++;m.hp+=9;m.atk+=4;m.def+=2;}}}
W.settleExpedition(s,e,party,success);normalizeActivities(s);e.status=success?'success':'failed';e.reward=guildGold;e.personal=personal;e.gained=success?e.rep:0;e.completedDay=s.day;s.history.unshift(e);s.history=s.history.slice(0,50);log(s,e.name+(success?' completed! +'+guildGold+' G, +'+e.rep+' reputation.':' failed. The party returned to recover.'),success?'good':'bad');if(getRank(s)!==before)log(s,'Guild promoted to '+getRank(s)+' rank! New contracts and equipment unlocked.','good');}
// A level-qualified adventurer waits for an elite slot rather than bypassing a cap.
export function promoteMembers(s){
 for(let m of [...s.members].sort((a,b)=>rankIndex(b.rank)-rankIndex(a.rank)||b.level-a.level)){
   let target=Math.min(7,Math.floor((m.level-1)/5));
   while(rankIndex(m.rank)<target){
     let next=RANKS[rankIndex(m.rank)+1];
     if(!rankHasSpace(s,next))break;
     m.rank=next;log(s,m.name+' advanced to '+next+' rank!','good');
   }
 }
}
export function gearCost(t){return 90*t*t;}
export function buyGear(s,id,useGuild=false){let m=s.members.find(x=>x.id===id);if(!m||m.gear>=equipmentTier(s)||m.status!=='idle')return false;let cost=gearCost(m.gear+1);if(useGuild){if(s.gold<cost)return false;s.gold-=cost;}else{if(m.wallet<cost)return false;m.wallet-=cost;}m.gear++;log(s,m.name+' acquired tier '+m.gear+' equipment.','good');return true;}
export const FACILITIES={
 hall:{name:'Guild Hall',symbol:'♜',desc:'Increases member capacity by 2 per level.',resource:'timber',rank:'E'},
 blacksmith:{name:'Blacksmith',symbol:'⚒',desc:'Improves mission power and crafts gear at half the usual price.',resource:'ore',rank:'E'},
 academy:{name:'Training Grounds',symbol:'✦',desc:'Unlocks higher skill levels and reduces training time.',resource:'timber',rank:'E'},
 infirmary:{name:'Infirmary',symbol:'✚',desc:'Speeds up healing and fatigue recovery.',resource:'herbs',rank:'E'},
 tavern:{name:'Tavern',symbol:'♟',desc:'Attracts traveling adventurers and increases visitor capacity.',resource:'timber',rank:'E'},
 barracks:{name:'Barracks',symbol:'⚑',desc:'Adds reserve member space and improves party strength.',resource:'timber',rank:'D'},
 alchemy:{name:'Alchemy Lab',symbol:'⚗',desc:'Brew supplies that boost cleric-led expeditions.',resource:'herbs',rank:'C'},
 library:{name:'Library',symbol:'▤',desc:'Research ancient relics and improve expedition power.',resource:'relics',rank:'C'},
 intelligence:{name:'Intelligence Office',symbol:'◉',desc:'Reveals more contracts; level 3 permits one-rank-higher contracts in discovered regions.',resource:'ore',rank:'B'},
 treasury:{name:'Treasury Office',symbol:'◆',desc:'Generates 20 G per level every week.',resource:'ore',rank:'D'},
 portal:{name:'Portal Chamber',symbol:'◇',desc:'Reduces expedition duration by one day per two levels.',resource:'relics',rank:'S'},
 monument:{name:'Guild Monument',symbol:'♛',desc:'Permanent expedition power bonus of 2% per level.',resource:'relics',rank:'A'}
};
export const facilityMax=(s,key)=>5;
export const upgradeCost=(s,key)=>Math.floor(180*Math.pow(Math.max(1,s.facilities[key]||0),1.65));
export const upgradeMaterials=(s,key)=>2+2*(s.facilities[key]||0);
export const upgradeDays=(s,key)=>2+(s.facilities[key]||0);
export const constructionFor=(s,key)=>s.world.construction.find(x=>x.key===key);
export function canUpgrade(s,key){let f=FACILITIES[key];return !!f&&rankIndex(getRank(s))>=rankIndex(f.rank)&&s.gold>=upgradeCost(s,key)&&s.facilities[key]<facilityMax(s,key)&&!constructionFor(s,key)&&s.world.materials[f.resource]>=upgradeMaterials(s,key);}
export function upgrade(s,key){W.normalizeWorld(s);if(!canUpgrade(s,key))return false;let f=FACILITIES[key],level=s.facilities[key]+1;s.gold-=upgradeCost(s,key);s.world.materials[f.resource]-=upgradeMaterials(s,key);s.world.construction.push({key,name:f.name,level,end:s.day+upgradeDays(s,key)});log(s,f.name+' construction started; completes on Day '+(s.day+upgradeDays(s,key))+'.','info');return true;}
export function train(s,id){
 let m=s.members.find(x=>x.id===id);if(!m||!canTrain(s,m))return false;
 s.gold-=trainingCost(m);m.status='training';m.activityStart=s.day;m.activityEnd=s.day+trainingDays(s,m);
 log(s,m.name+' began skill training; completes on Day '+m.activityEnd+'.','info');return true;
}
export function restMember(s,id){let m=s.members.find(x=>x.id===id);if(!m||!canRest(m))return false;startRecovery(s,m);return true;}
export function advance(s){
 normalizeActivities(s);if(W.pendingEvents(s).length)return s;s.day++;
 for(let m of s.members){
  if(m.status==='training'&&s.day>=m.activityEnd){m.skill++;m.status='idle';delete m.activityStart;delete m.activityEnd;log(s,m.name+' completed skill training (rank '+m.skill+').','good');}
  else if(m.status==='recovering'||m.status==='idle'){
   m.fatigue=Math.max(0,m.fatigue-fatigueRecovery(s));m.injury=Math.max(0,m.injury-injuryRecovery(s));
   if(m.status==='recovering'&&!m.fatigue&&!m.injury){m.status='idle';delete m.activityStart;log(s,m.name+' fully recovered and is ready for missions.','good');}
  }
 }
for(let e of s.expeditions.filter(x=>x.end<=s.day))resolve(s,e);s.expeditions=s.expeditions.filter(e=>e.status==='active');promoteMembers(s);
if(s.autoGear)for(let m of s.members)if(m.status==='idle'&&m.wallet>=gearCost(m.gear+1)+m.salary&&m.gear<equipmentTier(s))buyGear(s,m.id);
if(s.day%7===0){let payroll=weeklyPayroll(s);if(s.gold>=payroll){s.gold-=payroll;s.members.forEach(m=>{m.wallet+=m.salary;m.loyalty=Math.min(100,m.loyalty+2)});log(s,'Weekly salaries paid: '+payroll+' gold.','info');}else{let cash=s.gold;s.gold=0;let per=Math.floor(cash/Math.max(1,s.members.length));s.members.forEach(m=>{m.wallet+=per;m.loyalty=Math.max(0,m.loyalty-8);m.morale=Math.max(0,m.morale-14)});log(s,'Treasury could not cover payroll. Member loyalty fell.','bad');}}
for(let a of s.applicants)a.age=(a.age||0)+1;
let departing=s.applicants.filter(a=>!visitorDays(a));for(let a of departing)log(s,a.name+' left the tavern.','info');
s.applicants=s.applicants.filter(a=>visitorDays(a)>0);
for(let n=0;n<tavernArrivals(s)&&s.applicants.length<tavernCapacity(s);n++){
 let a=makeVisitor(rollApplicantRank(getRank(s)));s.applicants.push(a);log(s,a.name+' ('+a.rank+'-rank '+a.class+') arrived at the tavern.','info');
}
for(let rival of s.rivals){const ri=rankIndex(rankOf(rival.rep));let gain=Math.random()<.32?random(1,6)*(ri+1):0;rival.rep+=gain;rival.gold+=gain*3;}
W.normalizeWorld(s);W.dailyWorld(s,makeMission);
refreshMissions(s);W.normalizeWorld(s);return s;}
export function leaderboard(s){return [...s.rivals.map(x=>({...x,rank:rankOf(x.rep)})),{name:s.name,rep:s.rep,rank:getRank(s),player:true}].sort((a,b)=>b.rep-a.rep);}

