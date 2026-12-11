'use strict';
const towerStats=Object.create(null),enemyStats=Object.create(null);
function statKey(type,tier=1,branch=0){return type+':'+tier+':'+(tier===3?branch:0)}
function enemyRadius(e){return enemyStats[e.kind].hitbox.radius}
function inEnemyRange(x,y,e,r){return Math.hypot(e.x-x,e.y-y)<=r+enemyRadius(e)}
function damageMultiplier(e,element,penetration=0){
 const d=enemyStats[e.kind],p=Math.max(0,Math.min(1,penetration));
 if(element==='physical')return 1-d.armor*(1-p)*(1-(e.corrode?.value||0));
 return (1-d.magicResistance*(1-p))*(1-(d.elementResistance[element]||0)*(1-p));
}
function enemyHealth(kind,w){return enemyStats[kind].baseHP*(32+12*w+.85*w*w)/32}
function enemySpeed(kind,w){return enemyStats[kind].movementSpeed*(.85+.025*w)/.85}
function criticalMultiplier(d,roll=Math.random()){return roll<d.criticalRate?d.criticalStrike:1}
