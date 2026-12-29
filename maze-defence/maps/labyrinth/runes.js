// Four of each type, one in each quadrant. Locations roll only on reset.
const runeTypes={
 might:{name:'Rune of Might',desc:'+30% physical damage',icon:'M',color:'#e7aa64'},
 sorcery:{name:'Rune of Sorcery',desc:'+30% magic damage (including damage over time)',icon:'S',color:'#c7a3ff'},
 haste:{name:'Rune of Haste',desc:'+25% attack speed',icon:'H',color:'#85dce8'},
 reach:{name:'Rune of Reach',desc:'+1.5 tiles attack range (not fixed-range towers)',icon:'R',color:'#91d8a2'},
 precision:{name:'Rune of Precision',desc:'+15 percentage points critical chance',icon:'P',color:'#f1df83'},
 fortune:{name:'Rune of Fortune',desc:'+30% income from market buildings',icon:'F',color:'#e8b86c'}
};
const labyrinthRuneTypes=runeTypes; // shared palette for the promoted 3D rune meshes
let mapRunes=new Map();
function rollMapRunes(rng=Math.random){mapRunes=new Map();if(mapId!=='labyrinth')return;
 const m=Math.floor(C/2);for(let q=0;q<4;q++){const pool=[];
 for(let y=2;y<R-2;y++)for(let x=2;x<C-2;x++){const i=y*C+x;if(x===m||y===m||((x>m?1:0)+(y>m?2:0))!==q||!canBuildTile(i))continue;pool.push(i)}
 for(const k of Object.keys(runeTypes)){let j=Math.min(pool.length-1,Math.floor(rng()*pool.length)),i=pool.splice(j,1)[0];if(i!==undefined)mapRunes.set(i,k)}
 }}
function runeAt(i){return runeTypes[mapRunes.get(i)]||null}
// Keep the displayed activation state aligned with the actual bonus.
function runeApplies(k,d){if(!k||!d||d.trap)return false;
 const combat=!!(d.damage||d.physicalDamage||d.magicDamage||d.auraDps||d.auraSlow||d.groundTime);
 if(k==='fortune')return !!d.income;if(!combat)return false;
 if(k==='might')return !!d.physicalDamage;
 if(k==='sorcery')return !!(d.magicDamage||d.burn||d.poison||d.auraDps);
 if(k==='haste')return !!((d.rate||d.attackInterval)&&!d.auraDps&&!d.auraSlow);
 if(k==='reach')return !d.fixedRange;
 if(k==='precision')return !!(d.damage||d.physicalDamage||d.magicDamage)&&d.criticalRate<1;
 return false;
}
function runeText(i,d=null){const r=runeAt(i);return r?r.name+' · '+r.desc+(d?' · '+(runeApplies(mapRunes.get(i),d)?'Compatible':'No bonus for this structure'):''):''}
function applyRune(d,t){const k=mapRunes.get(t.tileIndex);if(!runeApplies(k,d))return d;
 const combat=!!(d.damage||d.auraDps||d.auraSlow||d.groundTime);if(k==='fortune'&&d.income)return {...d,income:d.income*1.3};if(!combat)return d;
 let a={...d};if(k==='might')a.physicalDamage*=1.3;if(k==='sorcery'){a.magicDamage*=1.3;if(a.burn)a.burn=[a.burn[0]*1.3,a.burn[1]];if(a.poison)a.poison=[a.poison[0]*1.3,a.poison[1]];if(a.auraDps)a.auraDps*=1.3}
 if(k==='haste'&&a.rate&&!a.auraDps&&!a.auraSlow){a.rate/=1.25;a.attackInterval=a.rate;a.attackSpeed*=1.25}
 if(k==='reach'&&!a.fixedRange){a.rangeTiles+=1.5;a.range+=1.5*S}
 if(k==='precision'&&a.damage)a.criticalRate=Math.min(1,a.criticalRate+.15);
 a.damage=a.physicalDamage+a.magicDamage;return a;
}
function drawRunes(flat,occupiedOnly=false){for(const [i,key] of mapRunes){if(occupiedOnly&&!grid[i])continue;const base=runeTypes[key],[x,y]=center(i),t=grid[i],occupied=!!t,enabled=!t||runeApplies(key,towerStats[statKey(t.type,t.tier||1,t.branch||0)]),r=enabled?base:{...base,color:'#879095'},radius=occupied?7:17;let xx=x+(occupied?16:0),yy=y+(occupied?16:0);
 if(flat){ctx.strokeStyle=r.color;ctx.lineWidth=2;ctx.strokeRect(xx-radius,yy-radius,radius*2,radius*2);ctx.fillStyle=r.color+'33';ctx.fillRect(xx-radius,yy-radius,radius*2,radius*2);text(r.icon,xx,yy+4,r.color,'bold 13px system-ui')}
 else{poly(square(xx,yy,radius*2,radius*2,2),r.color+'33',r.color,1.3);let [a,b]=P(xx,yy,3);text(r.icon,a,b+4,r.color,'bold 10px system-ui')}
 }}
