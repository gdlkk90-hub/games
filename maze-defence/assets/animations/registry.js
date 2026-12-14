const towerAnimations=Object.create(null), enemyAnimations=Object.create(null);
function animationKey(type,tier=1,branch=0){return type+':'+tier+':'+(tier===3?branch:0)}
function towerAnimation(type,tier=1,branch=0){return towerAnimations[animationKey(type,tier,branch)]||{z:20,reach:0,travel:0,speed:0,tail:0,arc:5,recoil:0,idleSpeed:0}}

for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){const k=animationKey('water',tier,branch);towerAnimations[k]={...towerAnimation('water',tier,branch),idleSpeed:tier===3&&!branch?1.15:.6,recoil:tier===3&&branch===1?2.5:0};}

// Elemental shot profiles; all values are visual only.
for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){
 const v=tier===3?2+branch:tier-1;
 towerAnimations[animationKey('nature',tier,branch)]={...towerAnimation('nature',tier,branch),z:[19,31,40,33][v],reach:0,travel:.06,speed:620,tail:.22,arc:[6,8,10,4][v],recoil:0,idleSpeed:.6};
 towerAnimations[animationKey('water',tier,branch)]={...towerAnimation('water',tier,branch),z:[22,35,40,34][v],reach:v===3?15:0,travel:.05,speed:v===3?850:700,tail:.24,arc:v===3?3:7,recoil:v===3?3.4:0,idleSpeed:v===2?1.15:.6};
}
