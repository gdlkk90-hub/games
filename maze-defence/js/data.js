'use strict';
const C=21,R=21,S=48,MAX=10;
const mid=Math.floor(C/2), lanes=[{entry:mid,exit:(R-1)*C+mid,color:'#edb765',spawn:'NORTH SPAWN',keep:'SOUTH KEEP',shortSpawn:'N SPAWN',shortKeep:'S KEEP'},{entry:mid*C+C-1,exit:mid*C,color:'#8ed5f4',spawn:'EAST SPAWN',keep:'WEST KEEP',shortSpawn:'E SPAWN',shortKeep:'W KEEP'}];
const endpoints=new Set(lanes.flatMap(l=>[l.entry,l.exit]));
const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
const defs={
 wall:{name:'Stone Wall',cost:10,color:'#929b89',icon:'■',desc:'Blocks movement'},
 arrow:{name:'Arrow Tower',cost:45,range:144,damage:15,rate:.42,color:'#d5b77b',icon:'➶',element:'physical',desc:'Fast single target'},
 flamejet:{name:'Flamethrower',cost:100,range:88,damage:12,rate:.5,color:'#ff913c',icon:'≋',element:'fire',burn:[12,2.5],desc:'Wide flame cone + burn'},
 flame:{name:'Flame Tower',cost:75,range:132,damage:9,rate:.85,color:'#f05c39',icon:'◆',element:'fire',burn:[23,3.5],desc:'Strong single-target burn'},
 cannon:{name:'Cannon Tower',cost:85,range:145,damage:47,rate:1.25,color:'#b4a39b',icon:'●',element:'physical',splash:62,desc:'Explosive splash damage'},
 ice:{name:'Ice Tower',cost:65,range:120,damage:8,rate:.7,color:'#8ed9f2',icon:'✳',element:'ice',slow:[.48,1.8],desc:'Light damage + 48% slow'},
 poison:{name:'Poison Tower',cost:80,range:132,damage:5,rate:.85,color:'#9bd857',icon:'☣',element:'poison',poison:[17,5],desc:'Long-lasting poison'},
 shock:{name:'Shock Tower',cost:110,range:132,damage:31,rate:1.1,color:'#e2ceff',icon:'ϟ',element:'shock',stun:.32,desc:'Chains to 3 targets + stun'},
 flameTrap:{name:'Flame Trap',cost:15,trap:true,damage:8,rate:.75,color:'#ff7844',icon:'◆',element:'fire',burn:[14,3],desc:'Burns passing enemies'},
 poisonTrap:{name:'Poison Trap',cost:15,trap:true,damage:3,rate:.75,color:'#a5d661',icon:'☣',element:'poison',poison:[15,5],desc:'Poisons passing enemies'},
 iceTrap:{name:'Ice Trap',cost:10,trap:true,damage:5,rate:.75,color:'#8fe6fc',icon:'✳',element:'ice',slow:[.55,2],desc:'55% slow on contact'},
 shockTrap:{name:'Shock Trap',cost:20,trap:true,damage:32,rate:.9,color:'#e4c9ff',icon:'ϟ',element:'shock',stun:.45,desc:'Damage + short stun'}
};
const upgrades={
 arrow:[{name:'Archer Outpost',damage:23,rate:.36,range:158},[
 {name:'Repeater Tower',damage:35,rate:.27,range:172,desc:'Rapid single-target attacks'},
 {name:'Ballista Tower',damage:125,rate:1.05,range:220,pierce:.8,color:'#d9a363',desc:'Long range, ignores 80% of armor'}]],
 flamejet:[{name:'Inferno Tower',damage:18,rate:.45,range:100,burn:[18,3],cone:Math.PI/2.9},[
 {name:'Hellfire Tower',damage:26,rate:.4,range:116,burn:[27,4],cone:Math.PI/2.6,desc:'Wide cone and powerful burns'},
 {name:'Vulcan Tower',damage:36,rate:.22,range:105,burn:[14,2],cone:Math.PI/6,color:'#f9bd56',desc:'Narrow cone, rapid direct damage'}]],
 flame:[{name:'Fire Mage Tower',damage:14,range:146,burn:[34,4.5]},[
 {name:'Phoenix Tower',damage:23,range:162,burn:[43,6],splash:58,desc:'Spreads burning to nearby enemies'},
 {name:'Solar Tower',damage:12,range:178,burn:[82,7],color:'#ffd36c',desc:'Intense single-target burn'}]],
 cannon:[{name:'Heavy Cannon',damage:72,range:158,splash:76},[
 {name:'Siege Cannon',damage:145,range:174,splash:60,rate:1.12,pierce:.7,desc:'Heavy blast, ignores 70% of armor'},
 {name:'Mortar Tower',damage:95,range:245,splash:112,rate:1.7,color:'#98a7a5',desc:'Long range, enormous blast radius'}]],
 ice:[{name:'Frost Tower',damage:13,range:134,slow:[.58,2.3]},[
 {name:'Blizzard Tower',damage:20,range:150,slow:[.66,3],splash:48,desc:'Area damage and strong slow'},
 {name:'Permafrost Tower',damage:0,range:125,slow:null,auraSlow:.72,color:'#c4f3ff',desc:'Continuous 72% slow aura; no damage'}]],
 poison:[{name:'Venom Tower',damage:9,range:146,poison:[25,7]},[
 {name:'Plague Tower',damage:0,range:118,poison:null,auraDps:45,desc:'Continuous poison damage aura'},
 {name:'Corrosion Tower',damage:9,range:160,poison:[48,9],corrode:[.5,6],color:'#c2e06c',desc:'Strong poison; halves physical armor'}]],
 shock:[{name:'Tesla Tower',damage:45,range:146,stun:.42,chains:4,chainRange:102},[
 {name:'Thunderstorm Tower',damage:65,range:162,stun:.55,chains:5,chainRange:116,desc:'Chains to five enemies'},
 {name:'Static Tower',damage:32,range:110,rate:1.5,stun:.9,areaPulse:true,color:'#b2baff',desc:'Electrical pulse stuns every enemy in range'}]]
};
function stats(t){const u=upgrades[t.type],tier=t.tier||1;return {...defs[t.type],...(tier>=2?u?.[0]:{}),...(tier===3?u?.[1][t.branch]:{})}}
const costs={arrow:[35,50],flamejet:[70,110],flame:[55,85],cannon:[60,95],ice:[50,75],poison:[60,90],shock:[80,125]};
function upgradeCost(t){return costs[t.type]?.[(t.tier||1)-1]??Infinity}
const species={
 infantry:{name:'Infantry',hp:1,vel:1,color:'#c77b62',reward:10,desc:'Standard enemy; no resistance.'},
 runner:{name:'Runner',hp:.65,vel:1.75,color:'#e5bd6a',reward:9,desc:'Fast, low health.'},
 swarm:{name:'Swarm',hp:.48,vel:1.15,color:'#b5ad6b',reward:5,desc:'Many small enemies; vulnerable to area attacks.'},
 armored:{name:'Armored Knight',hp:1.6,vel:.72,color:'#a9b6c6',reward:17,res:{physical:.5},desc:'50% physical damage resistance.'},
 fire:{name:'Fire Elemental',hp:1.25,vel:.95,color:'#f87536',reward:15,res:{fire:.25},desc:'75% fire damage resistance.'},
 frost:{name:'Frost Golem',hp:1.55,vel:.76,color:'#82c8ed',reward:17,res:{ice:.4},slowRes:.8,desc:'60% ice damage resistance; slows are 80% weaker.'},
 venom:{name:'Venom Beast',hp:1.2,vel:1.12,color:'#9fce65',reward:15,res:{poison:.2},desc:'80% poison damage resistance.'},
 storm:{name:'Storm Wraith',hp:1.15,vel:1.25,color:'#c9a0f1',reward:16,res:{shock:.35},stunRes:.85,desc:'65% shock damage resistance; stuns are 85% shorter.'},
 troll:{name:'Troll',hp:1.6,vel:.85,color:'#7cb28c',reward:19,regen:.025,desc:'Regenerates 2.5% max HP per second.'},
 boss:{name:'Siege Lord',hp:7,vel:.58,color:'#d293d8',reward:85,slowRes:.55,stunRes:.85,leak:4,desc:'Massive health; reduced slow and stun; costs 4 lives.'}
};
const waves=[{infantry:9},{infantry:7,runner:5},{swarm:16,infantry:4},{armored:6,runner:6},{infantry:10,armored:5,boss:1},{fire:7,swarm:12},{frost:7,runner:8},{venom:8,troll:5,swarm:9},{storm:8,fire:5,armored:5},{infantry:5,armored:4,fire:4,frost:4,venom:4,storm:4,troll:3,boss:1}];
