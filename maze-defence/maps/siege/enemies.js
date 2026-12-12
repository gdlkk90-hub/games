// Siege-exclusive campaign units; HP scales with wave, structural damage is fixed.
const siegeEnemies={
 ram:{name:'Battering Ram',baseHP:120,movementSpeed:.55,armor:.25,magicResistance:0,color:'#aa8967',reward:20,leak:2,desc:'Breaks nearby walls towards the fortress, opening shortcuts.',damage:90,interval:1.2,range:1.15,first:6,radius:18,height:28},
 demolition:{name:'Demolition Goblin',baseHP:42,movementSpeed:1.45,armor:0,magicResistance:0,color:'#b0b56b',reward:11,leak:1,desc:'Sacrifices itself in a 1.5-tile structure-damaging blast. No bounty if it detonates.',damage:140,interval:1,range:1.05,splash:1.5,first:11,radius:8,height:18},
 siegetroll:{name:'Siege Troll',baseHP:220,movementSpeed:.72,armor:.20,magicResistance:.15,color:'#92795c',reward:28,leak:3,desc:'Smashes adjacent towers and support buildings with a heavy club.',damage:120,interval:1.5,range:1.15,first:16,radius:13,height:34},
 catapult:{name:'Siege Catapult',baseHP:150,movementSpeed:.42,armor:.10,magicResistance:.10,color:'#aa8862',reward:32,leak:2,desc:'Bombards structures from up to 7 tiles away, with 1.25-tile splash damage.',damage:110,interval:2.8,range:7,splash:1.25,first:26,radius:16,height:29},
 siegegolem:{name:'Siege Golem',baseHP:450,movementSpeed:.60,armor:.35,magicResistance:.30,color:'#8d9991',reward:65,leak:5,desc:'Crushes structures with mighty fists; deals 50% extra damage to walls.',damage:220,interval:1.8,range:1.2,first:36,radius:16,height:40}
};
for(const [k,d] of Object.entries(siegeEnemies))enemyStats[k]={...d,elementResistance:{},slowRes:k==='siegegolem'?.35:0,stunRes:k==='siegegolem'?.35:0,regen:0,scale:1,model:k,flying:false,boss:false,siegeOnly:true,hitbox:{radius:d.radius,height:d.height}};
function siegeCounts(c,n){if(mapId!=='siege'||n<6)return c;const eligible=Object.entries(siegeEnemies).filter(([,d])=>n>=d.first),count=Math.min(4,1+Math.floor((n-6)/12));
 for(let j=0;j<count;j++){const normal=Object.keys(c).filter(k=>!enemyStats[k]?.boss&&!enemyStats[k]?.siegeOnly&&c[k]>0).sort((a,b)=>c[b]-c[a])[0];if(!normal)break;const key=eligible[(n+j)%eligible.length][0];if(--c[normal]===0)delete c[normal];c[key]=(c[key]||0)+1}return c}
