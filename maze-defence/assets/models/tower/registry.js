const towerModels=Object.create(null);
function modelKey(type,tier,branch){return type+':'+tier+':'+(tier===3?branch:0)}

for(const type of ['nature','water'])for(const [tier,branch] of [[1,0],[2,0],[3,0],[3,1]]){
 const green=type==='nature',core=green?'venomCore':'iceCore',shell=green?'venomGlass':'iceCrystal',h=22+tier*6;
 towerModels[type+':'+tier+':'+branch]=[['base','foundation'],['base','octBase',7,15,10,'sandstone'],['base','C',0,0,15,8,h-15,'basalt',7,8],['base','bowl',0,0,h,13,shell],['idle','faceted',0,0,h+8,5+tier,core],...Array.from({length:4+tier},(_,j)=>{const a=j*Math.PI*2/(4+tier);return ['base','R',[Math.cos(a)*12,Math.sin(a)*12,10],[Math.cos(a)*7,Math.sin(a)*7,h+5],1.7,shell]})];
}
