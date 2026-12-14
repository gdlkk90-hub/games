const towerAnimations=Object.create(null), enemyAnimations=Object.create(null);
function animationKey(type,tier=1,branch=0){return type+':'+tier+':'+(tier===3?branch:0)}
function towerAnimation(type,tier=1,branch=0){return towerAnimations[animationKey(type,tier,branch)]||{z:20,reach:0,travel:0,speed:0,tail:0,arc:5,recoil:0,idleSpeed:0}}

for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){const k=animationKey('water',tier,branch);towerAnimations[k]={...towerAnimation('water',tier,branch),idleSpeed:tier===3&&!branch?1.15:.6,recoil:tier===3&&branch===1?2.5:0};}
