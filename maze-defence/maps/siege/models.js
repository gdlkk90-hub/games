(function(){
 const p=(shape,x,y,z,w,d,h,c,rx=0,ry=0,rz=0)=>({shape,x,y,z,w,d,h,c,rx,ry,rz,metal:false});
 const j=(name,parent,x,z,y,parts)=>({name,parent,pos:[x,z,y],parts});
 const wood='#89623f',iron='#59686e',gold='#c6a66c';
 for(const k of ['ram','catapult']){
 const body=[p('box',0,0,7,30,16,4,wood)],specs=[j('body',null,0,0,0,body)];
 for(const x of [-11,11])for(const side of [-1,1]){
 const name='wheel'+(x<0?'B':'F')+(side<0?'L':'R');
 const parts=[p('cyl',0,0,0,6,6,3,wood,Math.PI/2),p('cyl',0,side*1.7,0,6.2,6.2,1,iron,Math.PI/2),p('cyl',0,side*2.3,0,1.4,1.4,1.4,gold,Math.PI/2)];
 for(let n=0;n<6;n++){let a=n*Math.PI/3;parts.push(p('box',Math.cos(a)*3,side*2.1,Math.sin(a)*3,5.5,.5,.75,gold,0,0,a));}
 specs.push(j(name,'body',x,6,side*9,parts));
 }
 if(k==='ram'){
 for(const x of [-10,10])for(const y of [-6,6])body.push(p('box',x,y,15,3,3,15,wood));
 body.push(p('box',0,-4,24,30,11,2,wood,.53));
 body.push(p('box',0,4,24,30,11,2,wood,-.53));
 const weapon=[p('cyl',0,0,0,3.5,3.5,34,wood,0,0,Math.PI/2),p('cyl',15,0,0,4,4,5,iron,0,0,Math.PI/2),p('gem',19,0,0,4,4,5,iron)];
 specs.push(j('weapon','body',0,14,0,weapon));
 }else{
 for(const y of [-5,5]){body.push(p('box',-4,y,15,3,3,15,wood,0,0,-.45));body.push(p('box',4,y,15,3,3,15,wood,0,0,.45));}
 const weapon=[p('box',-7,0,4,22,3,3,wood,0,0,-.5),p('box',-16,0,9,8,8,2,iron),p('round',-16,0,12,3.4,3.4,3.4,'#8b8e85'),p('box',5,0,-3,6,7,6,iron)];
 specs.push(j('weapon','body',-1,20,0,weapon));
 }
 enemyModels[k]={style:'siegeMachine',specs,human:false,isBug:false,floating:false};
 enemyAnimations[k]={style:'siegeMachine',phase:12,turn:.24};
 }
 const troll=JSON.parse(JSON.stringify(enemyModels.breaker));
 const golem=JSON.parse(JSON.stringify(enemyModels.arcane));
 const gob=JSON.parse(JSON.stringify(enemyModels.berserker));
 for(const rig of troll.specs)for(const x of rig.parts){if(x.c==='#70634f')x.c='#89754d';if(x.c==='#858b88')x.c='#746855';}
 const club=troll.specs.find(rig=>rig.name==='weapon');
 club.parts=[p('cyl',0,0,3,.9,.9,18,wood),p('box',0,0,13,7,7,8,'#503e2e'),p('cyl',0,0,15,4.2,4.2,2,iron)];
 for(const rig of golem.specs){
 for(const x of rig.parts){if(x.c==='#55536a')x.c='#79837a';if(x.c==='#b18be4')x.c='#829b8b';if(x.c==='#e0c5ff')x.c='#e9bb71';}
 if(rig.name.startsWith('fore'))rig.parts.push(p('box',1,0,-5,7,7,6,'#8b9388'));
 }
 for(const rig of gob.specs){
 rig.pos=rig.pos.map(v=>v*.55);
 for(const x of rig.parts){for(const field of ['x','y','z','w','d','h'])x[field]*=.55;if(x.c==='#806647')x.c='#98ac61';}
 if(rig.name==='weapon'||rig.name==='axeR')rig.parts=[];
 if(rig.name==='torso')rig.parts.push(p('cyl',-4,0,2,3.4,3.4,7,wood),p('cyl',-4,0,4,3.6,3.6,1,iron),p('cone',-4,0,6,1,1,2,'#f7a34c'));
 if(rig.name==='head')rig.parts.push(p('cone',0,-2.5,1,1,1,4,'#98ac61',-Math.PI/2),p('cone',0,2.5,1,1,1,4,'#98ac61',Math.PI/2));
 }
 enemyModels.siegetroll=troll;enemyModels.siegegolem=golem;enemyModels.demolition=gob;
 for(const k of ['siegetroll','siegegolem','demolition'])enemyAnimations[k]={style:'heavy',phase:k==='demolition'?20:13,turn:.24};
})();