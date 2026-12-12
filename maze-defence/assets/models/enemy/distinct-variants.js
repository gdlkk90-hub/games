// Unique low-poly Three.js enemy assets. Coordinates: X forward, Y lateral, Z up.
// Rig definitions share animation infrastructure, not recoloured model geometry.
(function(){
 const p=(shape,x,y,z,w,d,h,c,rx=0,ry=0,rz=0,metal=false)=>({shape,x,y,z,w,d,h,c,rx,ry,rz,metal});
 const o=(...a)=>p('round',...a),g=(...a)=>p('gem',...a),b=(...a)=>p('bevel',...a),c=(...a)=>p('cyl',...a),t=(...a)=>p('cone',...a);
 const j=(name,parent,x,z,y,parts=[])=>({name,parent,pos:[x,z,y],parts});
 const body=(parts=[])=>j('body',null,0,0,0,parts);
 const save=(k,style,specs,extra={})=>enemyModels[k]={style,specs,human:false,isBug:false,floating:false,...extra};
 const copy=k=>JSON.parse(JSON.stringify(enemyModels[k]));
 const by=m=>Object.fromEntries(m.specs.map(x=>[x.name,x]));
 const signs=[-1,1],side=s=>s<0?'L':'R';
 function insect(k,mode){
  const spider=mode==='spider'||mode==='venom',queen=mode==='scorpion',iron=mode==='iron',electro=mode==='electric'||queen;
  const shell=iron?'#62737b':electro?'#345b79':mode==='spider'?'#514431':'#526b36',edge=iron?'#bec9ce':electro?'#70d4f8':'#a9c665',dark='#253034';
  const parts=[o(-4,0,8,8.2,6,5.4,shell),o(5,0,8,5,4,4,dark)];
  if(spider){parts.push(o(-8,0,10,8,7,6.5,shell));for(let n=0;n<5;n++)for(const s of signs)parts.push(g(-12+n*2.6,s*3.6,13.9,1.4,1.3,1.5,edge))}
  else if(queen){for(let n=0;n<4;n++)parts.push(b(-8+n*3,0,12.5,3.3,9-n*.7,2,shell))}
  else{for(const s of signs)parts.push(p('pauldron',-4,s*2.9,11,8.5,3.2,7.7,shell,s*.13));parts.push(b(-4,0,14,15,.7,.7,edge));for(let n=0;n<4;n++)for(const s of signs)parts.push(g(-10+n*3.6,s*4,13.2,1.2,.7,1,edge))}
  const head=[o(0,0,0,3.9,3.5,3.3,shell)];for(const s of signs){head.push(o(2.8,s*2.2,1,.9,.9,.9,edge),t(4.2,s*2.2,-.7,1.1,1.1,iron?7:4.5,edge,0,0,-1.57))}
  if(iron)head.push(t(5,0,2.1,2.1,1.8,9,edge,0,0,-1.0));
  const specs=[body(parts),j('head','body',9,8.5,0,head)],legs=spider?4:3;
  for(let n=0;n<legs;n++)for(const s of signs){const id=side(s)+n,len=spider?8.0:5.5;
   specs.push(j('leg'+id,'body',6-n*(spider?4:5),8,s*4,[o(0,s*len*.48,1.2,1.6,len*.56,1.5,dark),o(0,s*len,1.2,1.6,1.6,1.6,shell)]));
   specs.push(j('foot'+id,'leg'+id,0,1,s*len,[o(0,s*1.4,-3.8,1.25,2.3,4.6,shell),t(.8,s*2.4,-7,.7,.7,2,edge,0,0,1.35)]));
  }
  if(electro&&!queen)for(const s of signs)specs.push(j('antenna'+side(s),'head',-.5,2.8,s*2,[c(0,s*.8,2.4,.4,.4,5,edge,s*.3),o(0,s*1.5,5,1,1,1,'#d9faff')]));
  if(queen){
   specs.push(j('tail0','body',-10,10,0,[o(-3,0,3,4,3,4,shell)]));
   specs.push(j('tail1','tail0',-5,5,0,[o(-1.8,0,3.8,3,2.8,4.5,shell)]));
   specs.push(j('tail2','tail1',-2.5,7,0,[o(1.3,0,1.2,3.3,2.3,2.8,edge),t(3.8,0,-1,1.3,1.3,5,'#e2faff',0,0,-2.2)]));
   for(const s of signs)specs.push(j('claw'+side(s),'head',1,0,s*3,[o(2,s*2.8,0,3.5,2.2,2,shell),o(5,s*3.5,0,3.3,2.6,2.4,shell),t(7.8,s*2.1,0,1.3,1.3,4,edge,0,0,-1.3),t(7.8,s*5,0,1.3,1.3,4,edge,0,0,-1.9)]));
  }
  save(k,'insect',specs,{legs});
 }
 insect('electro','electric');insect('iron','iron');insect('queen','scorpion');insect('brood','spider');insect('venom','venom');
 for(const k of ['slime','slimelet']){
  const parts=[p('blob',0,0,6.7,10,8.2,13.4,k==='slime'?'#56a650':'#89c969'),o(-3,-2,8,4.1,3.5,3.3,'#80c861'),o(-2,3,5.8,2.8,2.6,2.9,'#a0d877'),o(3,0,6.5,3.2,3,3.6,'#458f44'),b(7.6,0,5.8,.5,2.5,.65,'#28572d')];
  for(const s of signs)parts.push(o(7.4,s*2.3,8.1,1.1,1,1.4,'#172f25'),o(8.1,s*2.3,8.6,.42,.42,.42,'#e9f3d0'));
  if(k==='slime')parts.push(o(-5,0,11.7,2.7,2.6,2.8,'#a3d67b'));
  save(k,'slime',[body(parts)]);
 }
 function flyer(k,dragon){
  const skin=dragon?'#913e31':'#80838c',dark=dragon?'#41292b':'#464e58',mem=dragon?'#bd624b':'#676c77',horn=dragon?'#d2ab67':'#b4b5b9',eye=dragon?'#ffcb55':'#d2e4f8';
  const parts=[o(-2,0,14,8.4,4.8,5.8,skin),o(3,0,16,5.4,4.1,5.6,dark),o(3,0,12.8,5,3.4,2.8,horn)];
  for(let n=0;n<5;n++)parts.push(t(-8+n*3.3,0,19.4,1.25,1.25,3.6,horn,0,0,.23));
  const head=[o(0,0,0,3.9,3.2,3.2,skin),o(3.4,0,-1,4.3,2.9,2,dark),b(4,0,-2.1,5.8,4.7,1.1,horn)];
  for(const s of signs)head.push(o(1.5,s*2.6,.8,.85,.85,.85,eye),t(-1.9,s*2.1,2.6,1.1,1.1,5.2,horn,s*.25,0,.7),t(4.2,s*1.9,-2.3,.65,.65,1.8,horn,0,0,Math.PI));
  const specs=[body(parts),j('neck','body',5.5,16,0,[o(2.1,0,2.9,3.9,2.9,4.6,skin),o(3,0,1.4,3.4,2.6,3.2,horn)]),j('head','neck',4.6,5.2,0,head)];
  for(const s of signs){
   specs.push(j('wing'+side(s),'body',0,17,s*3.8,[p('batwing',0,0,0,dragon?13:10,dragon?14:10,1,mem,s<0?Math.PI:0),o(-1,s*2,0,3,3.5,1.15,dark)]));
   for(let n=0;n<2;n++){const lp=[o(0,s*.9,-2.8,2.7,2.6,3.5,skin),o(1,s,-5.6,2.6,1.7,1.9,dark)];for(let i=-1;i<=1;i++)lp.push(t(3,s+i*.8,-6.1,.55,.55,2.3,horn,0,0,-1.57));specs.push(j('leg'+side(s)+n,'body',n===0?3.8:-6.2,11,s*3.5,lp))}
  }
  specs.push(j('tail0','body',-9,13,0,[o(-3,0,-.5,4.2,2.5,2.5,skin)]));
  specs.push(j('tail1','tail0',-6,-.7,0,[o(-2.9,0,0,3.7,1.8,1.8,skin)]));
  specs.push(j('tail2','tail1',-5.6,0,0,[o(-2.6,0,.5,3.5,1.15,1.2,dark),t(-5,0,.6,1.8,1.1,4,horn,0,0,1.57)]));
  save(k,'flyer',specs);
 }
 flyer('dragon',true);flyer('gargoyle',false);
 function spirit(k,kind){
  const fire=kind==='fire',storm=kind==='storm',lich=kind==='lich',elem=fire||storm;
  const dark=fire?'#633529':storm?'#413c66':lich?'#383342':'#302b40',cloth=fire?'#e36532':storm?'#8274bb':lich?'#74558a':'#524269',trim=fire?'#f3a34a':storm?'#9eaff4':lich?'#c3a96e':'#846bb6',hot=fire?'#ffdb82':storm?'#d4edff':'#e3c6ff';
  const parts=[p('wraithRobe',0,0,13,4.9,5.8,21,cloth),p(elem?'gem':'tunic',0,0,23,elem?6.8:3.7,elem?6.1:4.9,elem?7:10,dark),g(3.8,0,23,elem?2.7:1.1,elem?3.2:1.8,2.7,hot)];
  if(elem){for(let n=0;n<6;n++){const a=n*Math.PI/3;parts.push(t(Math.cos(a)*4,Math.sin(a)*4,25,1.6,1.6,7+2*(n%2),trim,Math.sin(a)*.3,0,Math.cos(a)*.3))}}
  else{for(const s of signs)parts.push(p('foldedCape',-2.1,s*2.7,19,1.8,3.2,21,cloth,s*.12))}
  const hp=[p(elem?'gem':'helm',-.5,0,1.8,3.5,3.5,elem?4.8:7,dark),o(1.3,0,.7,2.4,2.4,2.8,'#171c25')];
  for(const s of signs)hp.push(o(3.45,s*1.1,1.1,.5,.68,.46,hot));
  if(lich||elem)for(let i=-1;i<=1;i++)hp.push(t(-.4,i*1.8,5.5,.7,.7,3.4,trim));
  const specs=[body(parts),j('head','body',.2,30,0,hp)];
  for(const s of signs){const n=side(s);specs.push(j('arm'+n,'body',0,27,s*4.6,[p(elem?'gem':'upperarm',0,s*.8,-3.3,elem?3:1.65,elem?3.5:1.85,elem?4:7,cloth)]));specs.push(j('fore'+n,'arm'+n,0,-6.2,s*1.2,[p(elem?'gem':'forearm',.2,0,-2.5,elem?3:1.45,elem?3:1.6,elem?4:5.5,dark),g(.9,0,-5.6,elem?2:1,elem?2:1,elem?2:1.4,trim)]))}
  if(lich)specs.push(j('staff','foreL',1,-5.2,0,[c(0,0,3,.42,.42,24,trim),g(0,0,16,1.9,1.9,2.4,hot)]));
  else if(elem)for(let i=0;i<4;i++){const a=i*Math.PI/2;specs.push(j('orb'+i,'body',0,0,0,[g(Math.cos(a)*8,Math.sin(a)*8,8,1.8,1.8,3.7,hot)]))}
  else for(const s of signs)specs.push(j('blade'+side(s),'fore'+side(s),1,-5,0,[p('blade',5,0,-2,1.2,.65,11,trim,0,0,-1.9)]));
  save(k,'spirit',specs);
 }
 spirit('shadow','shadow');spirit('archlich','lich');spirit('fire','fire');spirit('storm','storm');
 function heavy(k,kind){
  const ice=kind==='ice',arcane=kind==='arcane',orc=kind==='orc',breaker=kind==='breaker';
  const skin=ice?'#6b9bb1':arcane?'#55536a':orc?'#806647':'#70634f',accent=ice?'#c4f4ff':arcane?'#b18be4':orc?'#a24738':'#858b88',dark=ice?'#3e647c':arcane?'#343040':'#36342e',hot=ice?'#e5fbff':arcane?'#e0c5ff':'#dfb16b';
  const chest=[p(orc?'tunic':'cuirass',0,0,6,6,orc?6.3:7.2,14,skin),g(3.8,0,7,2.7,3.4,3.6,accent),b(0,0,-.1,9,12,1.8,dark)];
  if(arcane)chest.push(g(6,0,7,1.4,2.4,3.4,hot));
  if(breaker)chest.push(b(5.5,0,6,1.5,11,10,accent));
  const hp=[p(orc?'face':'helm',0,0,2,3.4,3.1,6.2,skin),b(3.1,0,2.6,.75,4.5,.8,dark)];
  for(const s of signs)hp.push(o(3.6,s*1.4,2.7,.6,.62,.6,hot),t(-.3,s*2.8,4.8,1.2,1.2,orc?3:5,accent,s*.28));
  const specs=[body(),j('torso','body',0,14,0,chest),j('head','torso',.9,13,0,hp)];
  for(const s of signs){const n=side(s),ap=[g(0,s*.7,0,4.1,4.2,3.8,accent),p('upperarm',0,0,-4,3.1,3.2,8.1,skin)];for(let i=0;i<(ice?3:arcane?2:1);i++)ap.push(t(-1.8+i*1.8,s*2.2,2.1,1.1,1.2,ice?8-i:4.5,accent,s*.28));
   specs.push(j('leg'+n,'body',0,13,s*3.6,[p('thigh',0,0,-3.5,2.8,2.8,7.1,dark),g(1.3,0,-3.4,2.2,2.5,3.1,skin)]));
   specs.push(j('foot'+n,'leg'+n,0,-6.3,0,[p('calf',0,0,-2.2,2.6,2.6,6.8,skin),b(1.1,0,-5.7,6.7,5.1,2.1,dark)]));
   specs.push(j('arm'+n,'torso',0,11,s*7,ap));
   specs.push(j('fore'+n,'arm'+n,0,-7.5,0,[p('forearm',.4,0,-2.8,3.1,3.2,6.6,skin),g(1.4,0,-5.2,3.1,3.1,3,accent)]));
  }
  if(orc||breaker){const weapon=breaker?[c(0,0,3,.7,.7,19,dark),b(0,0,12,10,6.5,5.6,accent),b(0,0,12,7.7,7,6.8,dark)]:[c(0,0,3,.55,.55,15,dark),p('axe',0,0,9,4.4,1.1,7.2,'#a3a4a1')];specs.push(j('weapon','foreL',1,-5,0,weapon));if(orc)specs.push(j('axeR','foreR',1,-5,0,weapon))}
  save(k,'heavy',specs);
 }
 heavy('arcane','arcane');heavy('titan','ice');heavy('berserker','orc');heavy('breaker','breaker');
 for(const k of ['skeleton','drummer','guardian','fallenking']){
  const m=copy(k==='guardian'?'armored':k==='fallenking'?'boss':'infantry'),v=by(m);
  if(k==='skeleton'){
   const bone='#d0c9ae',dark='#343a35';v.pelvis.parts=[o(0,0,0,2.3,3,1.35,bone),b(0,0,1,2.4,4.3,1.4,bone)];v.torso.parts=[c(-.8,0,5,.65,.65,10,bone),b(2.2,0,5.4,.6,.75,6,bone),o(0,0,10.5,1,1,1.2,bone)];for(let i=0;i<5;i++)v.torso.parts.push(p('rib',.15,0,3+i*1.3,2.6,3.4,.55,bone));v.head.parts=[p('face',0,0,2.1,1.8,1.65,4.5,bone),b(1.2,0,.85,2,2.6,1,bone),g(1.78,0,1.9,.25,.36,.45,dark)];for(const s of signs)v.head.parts.push(o(1.5,s*.68,2.65,.42,.55,.52,dark));for(const n of ['L','R']){v['leg'+n].parts=[c(0,0,-3.7,.63,.66,6.8,bone),o(0,0,-.1,.92,.95,.9,bone)];v['shin'+n].parts=[o(0,0,0,.86,.82,.85,bone),c(.4,-.38,-3.6,.38,.38,6.8,bone),c(-.25,.4,-3.6,.35,.35,6.8,bone)];v['foot'+n].parts=[b(.65,0,-.25,2.9,1.7,1.1,bone)];v['arm'+n].parts=[o(0,0,-.25,.85,.85,.9,bone),c(0,0,-3,.6,.62,5.6,bone)];v['fore'+n].parts=[o(0,0,0,.72,.72,.7,bone),c(.2,-.32,-2.5,.34,.34,4.5,bone),c(-.2,.32,-2.5,.34,.34,4.5,bone),o(.3,0,-5,.82,.78,.9,bone)]}v.shield.parts=[p('kite',0,0,0,.6,2.35,5.8,'#685843'),p('kite',.3,0,0,.18,2.06,5.2,'#a09271')];
  }
  if(k==='drummer'){
   v.head.parts=v.head.parts.slice(0,9);v.head.parts.push(p('helm',-.1,0,3.5,2.15,1.9,2.7,'#805137'),c(0,0,3,2.2,2,.5,'#c5ae76'),t(0,0,5,.65,.65,3.4,'#ae7440'));v.torso.parts.push(c(5.4,0,3.4,3.9,4.4,4.6,'#89572f',Math.PI/2),c(5.4,2.2,3.4,4,4,.55,'#e5c89a',Math.PI/2),c(5.4,-2.2,3.4,4,4,.55,'#e5c89a',Math.PI/2));v.weapon.parts=[c(1,0,1,.28,.28,5.4,'#7c5e39',0,0,-1),o(3.1,0,2.6,.68,.68,.68,'#e1c892')];m.specs=m.specs.filter(x=>x.name!=='shield');m.specs.push(j('malletR','foreR',.4,-5,0,v.weapon.parts));
  }
  if(k==='guardian'){v.shield.parts=[p('towerShield',0,0,0,1.5,4.2,12.4,'#c5d0d0'),p('towerShield',.87,0,.15,.4,3.65,11.1,'#385563'),b(1.18,0,0,.55,.75,9.5,'#d9bd72'),b(1.18,0,1.4,.55,5.8,.8,'#d9bd72'),g(1.5,0,1.4,.72,1.1,1.2,'#acd9eb')];v.weapon.parts=[c(0,0,2,.5,.5,10,'#4b4037'),b(0,0,6,5.7,3.5,4.1,'#9da9ad')];v.head.parts.push(b(1.9,0,4.4,.9,4,1.1,'#c5d0d0'),t(-.7,0,6.1,1.5,1.2,2.5,'#375765'));for(const s of signs)v['arm'+side(s)].parts.push(b(.1,s*.7,.7,4.5,4.3,1.5,'#c5d0d0'))}
  if(k==='fallenking'){for(const x of m.specs)for(const y of x.parts){if(y.c==='#5b656b')y.c='#373942';if(y.c==='#652d3a')y.c='#501d2d'}for(const s of signs)v.head.parts.push(t(-.2,s*2.1,6.6,.65,.65,4,'#c5a261',s*.3),o(2.7,s*.75,2.9,.25,.54,.24,'#f4a75f'));v.weapon.parts.push(g(3.5,0,-2.4,1.1,.85,1.5,'#d98f55'));v.torso.parts.push(g(4.1,0,8.2,.8,1.5,1.5,'#d98f55'))}
  save(k,'human',m.specs,{human:true});
 }
// The original infantry slot is now an equipped skeleton warrior.
// Apply after generating the other variants so the drummer retains its human anatomy.
 const warrior=copy('skeleton'),w=by(warrior);
 w.head.parts.push(p('helm',-.3,0,3.9,1.95,1.9,2.55,'#777c78',0,0,0,true),c(0,0,3.3,2.04,1.99,.35,'#a18a66'));
 w.torso.parts.push(p('cuirass',-.4,0,6.6,1.8,3.35,5.6,'#73746b',0,0,0,true),b(2.3,0,5,.4,1.15,6.3,'#826348'));
 w.pelvis.parts.push(p('foldedCape',2.05,0,-2.65,.65,1.2,5.2,'#75493e'));
 for(const s of signs)w['arm'+side(s)].parts.push(p('pauldron',0,s*.22,-.45,1.35,1.55,2.3,'#8e8d80',0,0,0,true));
 save('infantry','human',warrior.specs,{human:true});
 // Necromancer summons remain visibly bare-boned, rather than equipped warriors.
 const summoned=enemyModels.skeleton;
 const sv=by(summoned);sv.shield.parts=[];sv.weapon.parts=[c(1.1,0,-.9,.35,.35,5,'#71604b',0,0,-1.9),p('blade',4.7,0,-2.9,.64,.34,7.6,'#a2a29a',0,0,-2.1)];
 // Grave Hound: lean canine anatomy, long muzzle, ears, four articulated legs and tail.
 const hide='#414348',ridge='#272d32',bone='#b9b8a3',eye='#94e6b2';
 const hs=[body([o(-2.5,0,10.2,7.3,3.05,3.25,hide),o(3.8,0,11.3,4.8,3.6,4.6,ridge),o(-6.1,0,10,3.1,3.0,3.2,hide),o(.6,0,9,4.3,2.65,2.6,'#5c5d57')])];
 for(let n=0;n<5;n++)hs[0].parts.push(g(-6+n*2.15,0,13.1,1.2,.68,.72,bone));
 hs.push(j('neck','body',5.6,12,0,[p('taper',1.25,0,1.3,2.7,2.6,5.8,ridge,0,0,-.58),o(1.8,0,1.5,2.5,2.5,3.1,hide)]));
 const hp=[o(1,0,.6,3.2,2.25,2.5,hide),o(4.2,0,-.7,3.05,1.7,1.25,ridge),o(6.5,0,-.5,.75,1.15,.72,'#1d2529'),b(3.9,0,-1.8,4.1,2.5,.6,'#66675e')];
 for(const s of signs)hp.push(t(-.5,s*1.5,3.15,1.05,.9,3.5,ridge,s*.22,0,.3),o(2.25,s*1.75,.85,.6,.42,.58,eye),t(4.6,s*1.1,-1.75,.35,.35,1.5,bone,0,0,Math.PI),t(2.8,s*1.14,-1.7,.3,.3,1.1,bone,0,0,Math.PI));
 hs.push(j('head','neck',3.7,3.1,0,hp));
 for(const s of signs)for(let n=0;n<2;n++){
  const id=side(s)+n,front=n===0;
  hs.push(j('leg'+id,'body',front?4.3:-6.1,10.3,s*2.35,[o(front?0:-.7,0,-2,front?1.35:1.85,1.25,2.7,hide),o(0,0,-4,.95,.92,.95,ridge)]));
  hs.push(j('shin'+id,'leg'+id,front?0:-.8,-4.1,0,[p('calf',front?0:.55,0,-2.2,.82,.84,4.4,ridge,0,0,front?0:.20),o(front?.65:1.15,0,-4.55,1.6,1.03,.69,hide)]));
 }
 hs.push(j('tail0','body',-8.6,11.1,0,[p('taper',-2.1,0,.9,.72,.72,4.8,ridge,0,0,1.13)]));
 hs.push(j('tail1','tail0',-4,1.8,0,[p('taper',-1.6,0,.3,.46,.46,3.8,hide,0,0,1.39)]));
 save('runner','hound',hs);

 const bat=copy('gargoyle'),bv=by(bat);
 bv.body.parts=[o(-1,0,10,4.6,2.6,3.1,'#41374f'),o(3,0,11,2.9,2.5,3.2,'#51455d')];bv.neck.parts=[o(1,0,0,2.4,2,2.2,'#51455d')];bv.neck.pos=[2,11,0];bv.head.pos=[1.5,1.2,0];bv.head.parts=[o(0,0,0,2.5,2.1,2.2,'#51455d'),o(1.8,0,-.5,1.6,1.4,1.2,'#342c3e')];
 for(const sign of signs){const sideName=side(sign);bv.head.parts.push(t(-.4,sign*1.45,2,1,1.15,4.5,'#51455d',sign*.3),o(1.75,sign*1.4,.65,.45,.42,.45,'#e7a6d2'));bv['wing'+sideName].pos=[0,12,sign*2.1];bv['wing'+sideName].parts=[p('batwing',0,0,0,10,13,1,'#65536f',sign<0?Math.PI:0)];for(let n=0;n<2;n++)bv['leg'+sideName+n].parts=n===0?[]:[o(0,0,-1.5,.65,.65,1.8,'#342c3e')]}for(let n=0;n<3;n++)bv['tail'+n].parts=[];save('duskbat','flyer',bat.specs);
 const wy=copy('dragon'),wv=by(wy);for(const joint of wy.specs)for(const part of joint.parts)part.c=part.shape==='batwing'?'#6c6660':part.c==='#ffcb55'?'#96ebd9':'#bcb59a';wv.body.parts=[c(-1,0,14,1.1,1.1,17,'#a59c86',0,0,Math.PI/2)];for(let n=0;n<5;n++)wv.body.parts.push(p('rib',-7+n*3,0,14,3.7,4,.7,'#c9c3ad',0,0,Math.PI/2));save('wyvern','flyer',wy.specs);
 const har=copy('gargoyle'),hv=by(har);hv.body.parts=[o(0,0,15,3.7,3.7,5.8,'#a4866b'),p('tunic',0,0,16,3.1,3.3,9,'#665748'),p('robe',0,0,9,3,3.5,5.5,'#6c5947')];hv.neck.pos=[0,20,0];hv.neck.parts=[o(0,0,1,1.4,1.5,2,'#be9677')];hv.head.pos=[0,2.5,0];hv.head.parts=[p('face',0,0,1.8,1.9,1.7,4.5,'#be9677'),p('helm',-.4,0,2.5,2,1.9,3.5,'#563e35')];for(const sign of signs){const sideName=side(sign);hv.head.parts.push(o(1.5,sign*.65,2,.3,.38,.3,'#222326'));hv['wing'+sideName].pos=[0,19,sign*3];hv['wing'+sideName].parts=[o(0,sign*3,0,4,4,1.5,'#765c49')];for(let n=0;n<7;n++)hv['wing'+sideName].parts.push(p('blade',-1-n*.45,sign*(4+n*1.4),-.3,.85,.5,6+n*.55,'#b19a7c',sign*1.2,0,.35));hv['leg'+sideName+0].parts=[];hv['leg'+sideName+1].pos=[0,8,sign*1.8];hv['leg'+sideName+1].parts=[o(0,0,-2.5,1.2,1.1,2.8,'#9c7957'),t(1,0,-5,.8,.8,2.5,'#5b4936',0,0,-1.7)]}for(let n=0;n<3;n++)hv['tail'+n].parts=[];save('harpy','flyer',har.specs);
})();
