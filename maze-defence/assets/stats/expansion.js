// Expansion balance: values are before wave and difficulty scaling.
const expansionEnemies={
 electro:['Electro Bug','swarm',34,.96,.12,.30,'#72cbff','Stuns towers within 3 tiles for 0.5s every 4s.',9,1,1.15],
 iron:['Iron Beetle','swarm',80,.62,.75,.05,'#7f939d','75% armor; weak to magic.',14,1,1.55],
 shadow:['Shadow Stalker','storm',42,1.12,.1,.25,'#a78bdc','Untargetable for 1.5s every 6s; area damage still works.',14,1,1],
 slime:['Splitting Slime','swarm',55,.72,.05,.1,'#74c86e','Splits into three small slimes on death.',12,1,1.45],
 slimelet:['Small Slime','swarm',13,.94,0,.05,'#a9de79','Spawned by splitting slimes.',0,1,.65],
 berserker:['Berserker','troll',68,.78,.18,.08,'#bb624b','Moves 75% faster below 30% HP.',15,1,1],
 drummer:['War Drummer','infantry',57,.76,.12,.1,'#d1a35d','Nearby enemies move 25% faster within 3 tiles.',17,1,1.1],
 duskbat:['Dusk Bat','swarm',22,1.28,.02,.08,'#988fb6','Fast flying bat; bypasses maze and ground traps.',10,1,1.05],
 harpy:['Harpy','storm',54,1.04,.10,.15,'#bd9c83','Winged hunter; bypasses maze and ground traps.',17,2,.85],
 wyvern:['Bone Wyvern','fire',100,.88,.24,.16,'#c9c4aa','Armoured undead flyer; bypasses maze and ground traps.',24,2,1.15],
 gargoyle:['Gargoyle','storm',65,.83,.22,.12,'#8d9ba7','Flies directly to the keep; ignores traps.',17,2,1.15],
 arcane:['Arcane Golem','frost',84,.62,.08,.8,'#9a76d7','80% magic resistance; weak to physical damage.',18,1,1],
 skeleton:['Skeleton','infantry',25,.88,.06,.06,'#d4d1bd','Summoned by necromancers.',0,1,.85],
 cleric:['High Cleric','infantry',220,.57,.12,.25,'#eee0a2','Heals allies for 5% max HP within 4 tiles every 3s.',90,4,1],
 necromancer:['Necromancer','infantry',280,.54,.12,.35,'#6bb992','Summons 4 skeletons every 6s; revives up to 2 slain enemies per cast.',125,5,1.02],
 guardian:['Iron Guardian','armored',430,.47,.55,.20,'#a2b6c4','Refreshes shields equal to 25% max HP within 4 tiles every 4s (Wave 15: 30% armor; 10% shields every 7s, lasting up to 10s).',150,5,1.16],
 queen:['Storm Queen','venom',390,.55,.15,.38,'#6dbdff','Stuns towers within 5 tiles for 2s every 8s; summons Electro Bugs.',175,5,1.48],
 titan:['Frost Titan','frost',490,.43,.25,.30,'#a6e2f7','Halves attack speed within 4 tiles; immune to slow.',200,6,1.4],
 brood:['Broodmother','venom',520,.5,.22,.18,'#75b556','Summons venom beasts every 5s; releases a final swarm.',225,6,1.53],
 breaker:['Siege Breaker','troll',620,.48,.4,.12,'#bb906c','Disables towers within 2 tiles for 2s every 5s.',250,7,1.32],
 archlich:['Archlich','storm',590,.52,.18,.32,'#a88be8','Alternates physical and magic resistance every 8s.',275,7,1.15],
 dragon:['Infernal Dragon','fire',700,.54,.27,.3,'#e66b42','Flies over the maze; scorches nearby towers. Can be temporarily grounded.',300,8,1.55],
 fallenking:['Fallen King','boss',950,.46,.35,.30,'#d9b36a','Summons, shields, then disables towers as HP falls.',400,10,0.89]
};
const bossOrder=['cleric','necromancer','guardian','queen','titan','brood','breaker','archlich','dragon','fallenking'];
for(const [k,[name,model,baseHP,movementSpeed,armor,magicResistance,color,desc,reward,leak,scale]] of Object.entries(expansionEnemies)){const d=enemyStats[model];enemyStats[k]={...d,name,model,baseHP,movementSpeed,armor,magicResistance,color,desc,reward,leak,scale,flying:['duskbat','harpy','wyvern','gargoyle','dragon'].includes(k),boss:bossOrder.includes(k),slowRes:k==='titan'?1:bossOrder.includes(k)?.55:d.slowRes,stunRes:bossOrder.includes(k)?.65:d.stunRes,regen:0,hitbox:{...d.hitbox,radius:d.hitbox.radius*scale,height:d.hitbox.height*scale}}}
const supportBuildings={
 banner:['War Banner',100,'#d9a36b','⚑',3,'Physical damage +15%', 'physical',.15],
 shrine:['Arcane Shrine',110,'#aa98de','✦',3,'Magic damage +15%','magic',.15],
 watch:['Watchtower',110,'#c5b88c','◉',3,'Attack range +1 tile','range',1],
 clock:['Clockwork Station',130,'#b9ad83','⚙',3,'Attack speed +20%','haste',.20],
 sacred:['Sacred Shrine',100,'#a7d9c5','✚',4,'Tower stun duration -50%','ward',.50],
 guild:['Assassin’s Guild',130,'#ac91b4','✧',3,'Critical chance +10 percentage points','crit',.10]
};
function economicStat(name,cost,color,icon,desc,extra={}){return {...towerStats['wall:1:0'],name,cost,color,icon,desc,element:'physical',...extra}}
towerStats['market:1:0']=economicStat('Market',100,'#d2ad68','¤','20G per completed wave. Maximum four income buildings.',{income:20,upgradeCost:150});
towerStats['market:2:0']=economicStat('Trading House',150,'#d4b57a','¤','55G per completed wave.',{income:55,upgradeCost:300});
towerStats['market:3:0']=economicStat('Royal Treasury',300,'#f0cd77','¤','140G per completed wave.',{income:140});
towerStats['market:3:1']=economicStat('Merchant Guild',300,'#b9c98b','¤','80G per wave +10% enemy bounty income.',{income:80,bounty:.1});
for(const [k,[name,cost,color,icon,rangeTiles,desc,buff,value]] of Object.entries(supportBuildings))towerStats[k+':1:0']=economicStat(name,cost,color,icon,desc,{rangeTiles,buff,value});
const difficultySettings={easy:{gold:500,lives:30,hp:.8,speed:.9},normal:{gold:350,lives:20,hp:1,speed:1},hard:{gold:300,lives:15,hp:1.3,speed:1.1},nightmare:{gold:250,lives:10,hp:1.7,speed:1.25}};
let difficulty='normal',gameMode='campaign';
const campaignLimit=()=>modeWaveLimit();
// Freeplay uses normal enemies and economy, but leaks never end the game.
function applyLeak(amount){if(unlimitedLives()){freeplayLeaks+=amount;return}if(gameMode!=='sandbox')lives=Math.max(0,lives-amount)}
function campaignCounts(n){
 if(n===1)return {infantry:9};if(n===2)return {infantry:7,runner:5};if(n===3)return {swarm:16,infantry:4};if(n===4)return {armored:6,runner:6};
 const pool=['infantry','runner','swarm','armored','fire','frost','electro','venom','iron','storm','troll','shadow','slime','berserker','drummer','arcane','gargoyle'];
 const available=pool.slice(0,Math.min(pool.length,5+Math.floor(n/2))),counts={};let count=Math.min(45,10+Math.floor(n*.70));
 for(let j=0;j<count;j++){let k=available[(j*7+n*3+Math.floor(j/available.length))%available.length];counts[k]=(counts[k]||0)+1}
 if(n>=6&&n%3===0)counts.duskbat=2+Math.floor(n/10);if(n>=12&&n%4===0)counts.harpy=2+Math.floor(n/15);if(n>=21&&n%5===1)counts.wyvern=2+Math.floor(n/20);
 if(isBossWave(n)){if(abyssCombatActive()&&abyssVariant.kind==='hunt'&&n===30){counts[abyssVariant.boss]=1;return counts}const candidates=(abyssCombatActive()?bossOrder.slice(0,Math.min(bossOrder.length,2+Math.floor(n/5))):bossOrder).filter(k=>advanced.flying||!enemyStats[k].flying);counts[candidates[advanced.randomBoss?Math.floor(advRoll(n,999)*candidates.length):(Math.floor(n/Number(advanced.bossEvery))-1)%candidates.length]]=1;}return counts
}

/* Elemental expansion — keep the legacy flame ID for saved games. */
for(const [id,weak] of Object.entries({fire:'water',frost:'fire',storm:'nature',venom:'fire'})){
 const d=enemyStats[id];for(const k of Object.keys(d.elementResistance))d.elementResistance[k]=.15;
 d.elementWeakness={[weak]:.15};
 d.desc=id==='frost'?'15% ice resistance; slows are 80% weaker. +15% fire damage received.':id==='storm'?'15% shock resistance; stuns are 85% shorter. +15% nature damage received.':id==='fire'?'15% fire resistance; +15% water damage received.':'15% poison resistance; +15% fire damage received.';
}
for(const [id,d] of Object.entries(enemyStats)){d.elementResistance=Object.fromEntries(Object.keys(d.elementResistance||{}).map(k=>[k,.15]));}
const elementalBranches=[
 [1,0,'Sun Tower',75,55,12,.35,3.5,0],
 [2,0,'Solar Spire',55,95,22,.30,4,0],
 [3,0,'Helios Obelisk',95,0,40,.27,4.5,0],
 [3,1,'Dawnbringer',95,0,27,.30,4,1.2]
];
for(const [tier,branch,name,cost,upgradeCost,magicDamage,attackInterval,rangeTiles,solarSplash] of elementalBranches){
 const d=towerStats['flame:'+tier+':'+branch];Object.assign(d,{name,cost,upgradeCost,magicDamage,attackInterval,rangeTiles,solarSplash,solarRamp:true,color:'#f4ce65',icon:'☀',desc:'Solar beam ramps to +100% damage over 5 seconds'+(solarSplash?'; radiates heat to nearby enemies.':'.'),splashTiles:0,magicPierce:tier===3&&branch===0?.25:0});delete d.burn;delete d.auraDps;delete d.auraSlow;
}
for(const [type,element,color,icon,rows] of [
 ['nature','nature','#79c88a','❧',[[1,0,'Nature Tower',85,70,10,1.2,3,.8,1,0,0],[2,0,'Grove Sentinel',70,120,20,1.1,3.5,1,2,0,0],[3,0,'Ancient Heart',120,0,30,1.1,4,1.3,4,0,0],[3,1,'Thornwood',120,0,18,.4,3.5,0,1,0,14]]],
 ['water','water','#65c9ef','≈',[[1,0,'Water Tower',90,70,20,.9,3,0,1,0,0],[2,0,'Tidal Spire',70,125,34,.85,3.5,0,1,1,0],[3,0,'Maelstrom',125,0,47,.8,4,0,1,1.6,0],[3,1,'Tidal Cannon',125,0,85,1.15,4.5,0,1,0,0]]]
]){
 for(const [tier,branch,name,cost,upgradeCost,damage,attackInterval,rangeTiles,rootTime,rootCount,splashTiles,bleedDps] of rows){
 const physical=bleedDps>0;
 towerStats[type+':'+tier+':'+branch]={...towerStats['arrow:1:0'],name,cost,upgradeCost,element,color,icon,physicalDamage:physical?damage:0,magicDamage:physical?0:damage,attackInterval,rangeTiles,splashTiles,rootTime,rootCount,bleedDps,soak:element==='water'?4:0,slow:name==='Maelstrom'?[.25,2]:undefined,knockback:name==='Tidal Cannon'?.35:0,desc:element==='water'?'Soaks for 4s: +15% water and shock damage received.'+(name==='Tidal Cannon'?' Pushes non-boss enemies back.':name==='Maelstrom'?' Slowing splash.':''):physical?'Physical thorns inflict bleeding.':'Roots ground enemies; entangled targets take +15% physical damage.'};
 }
}
