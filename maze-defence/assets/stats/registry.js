'use strict';
const towerStats=Object.create(null),enemyStats=Object.create(null);
function statKey(type,tier=1,branch=0){return type+':'+tier+':'+(tier===3?branch:0)}
function enemyRadius(e){return enemyStats[e.kind].hitbox.radius}
function inEnemyRange(x,y,e,r){return Math.hypot(e.x-x,e.y-y)<=r+enemyRadius(e)}
function damageMultiplier(e,element,penetration=0){
 const d=enemyStats[e.kind],p=Math.max(0,Math.min(1,penetration));const bonus=1+(d.elementWeakness?.[element]||0)+((e.soakedUntil>fxTime&&(element==='water'||element==='shock'))?.15:0)+((e.rootUntil>fxTime&&element==='physical')?.15:0)+((e.freezeUntil>fxTime&&element==='physical')?.15:0);
 if(element==='physical')return bonus*(1-Math.min(.95,e.kind==='archlich'&&e.phaseArmor?.85+(e.trialArmor||0):(earlyIronGuardian(e)?.30:d.armor)+(e.trialArmor||0))*(1-p)*(1-(e.corrode?.value||0)));
 return bonus*(1-Math.min(.95,e.kind==='archlich'&&!e.phaseArmor?.85+(e.trialMagic||0):d.magicResistance+(e.trialMagic||0))*(1-p))*(1-(d.elementResistance[element]||0)*(1-p));
}
// Smooth the early boss difficulty spike, including random Abyss bosses. Later waves are unchanged.
function bossWaveHealthScale(kind,w){return enemyStats[kind].boss&&w===15?(kind==='guardian'?3500/(enemyStats[kind].baseHP*(32+12*15+.85*10**2+5*15)/32):.88):1}
function earlyIronGuardian(e){return e.kind==='guardian'&&e.waveOrigin===15}
function enemyHealth(kind,w){return bossWaveHealthScale(kind,w)* (typeof abyssHP==='function'?abyssHP(w):1)*enemyStats[kind].baseHP*(32+12*w+.85*Math.min(w,10)**2+Math.max(0,w-10)*15)/32*(enemyStats[kind].boss?difficultySettings[typeof abyssScheduled==='function'&&abyssScheduled()?'normal':difficulty].hp*advScale('bossHP'):advScale('mobHP'))}
function enemySpeed(kind,w){return (typeof abyssSpeed==='function'?abyssSpeed():1)*enemyStats[kind].movementSpeed*(.85+.025*Math.min(w,30))/.85*difficultySettings[typeof abyssScheduled==='function'&&abyssScheduled()?'normal':difficulty].speed*advScale('mobSpeed')}
function criticalMultiplier(d,roll=Math.random()){return roll<d.criticalRate?d.criticalStrike:1}
