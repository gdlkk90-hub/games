// Foot stance uses travelled distance rather than a time-driven in-place shuffle.
function animateHuman(e,o,p,dead,age,impact){
 const j=o.joints,scale=enemyScale(e),walk=e.progress*S/(p.stride/p.stance*scale),phase=walk-Math.floor(walk),swing=Math.sin(phase*Math.PI*2);
 const bob=(1-Math.cos(phase*Math.PI*4))*.5*p.bob, f=dead?Math.min(1,age/p.death):0,fall=f*f*(3-2*f),collapse=Math.min(1,fall*2.5),settle=Math.max(0,(fall-.26)/.74);
 const crouch=Math.max(.25,p.hip-p.ankle-Math.sqrt(Math.max(1,Math.pow(p.thigh+p.shin-.10,2)-Math.pow(p.stride*.5,2))))+.12;
 j.body.position.set(0,dead?bob*(1-fall)-collapse*2.2+settle*8:bob-crouch,0);j.body.rotation.set(dead?settle*1.43:0,0,dead?-settle*.26:0);
 j.pelvis.rotation.set(0,dead?0:swing*.035,0);j.torso.rotation.set(0,dead?0:-swing*.045,dead?-.30*collapse:p.lean-impact*.15);j.head.rotation.set(0,dead?0:-swing*.035,dead?.17*collapse:impact*.08-p.lean*.30);
 for(const side of ['L','R']){
  const sign=side==='L'?-1:1,q=(phase+(side==='L'?.5:0))%1;let x,lift;
  if(q<p.stance){x=p.stride*(.5-q/p.stance);lift=0}else{let u=(q-p.stance)/(1-p.stance);x=p.stride*(u*u*(3-2*u)-.5);lift=Math.sin(Math.PI*u)*p.lift}
  if(dead){x*=1-collapse;lift=0}
  const down=p.hip+(dead?-collapse*2.2:bob-crouch)-p.ankle-lift,L=p.thigh,M=p.shin;
  const r=Math.max(.1,Math.min(L+M-.025,Math.hypot(x,down))),a=Math.atan2(x,down);
  const hip=a+Math.acos(Math.max(-1,Math.min(1,(L*L+r*r-M*M)/(2*L*r)))),knee=-Math.acos(Math.max(-1,Math.min(1,(r*r-L*L-M*M)/(2*L*M))));
  j['leg'+side].rotation.set(0,0,hip);j['shin'+side].rotation.set(0,0,knee);j['foot'+side].rotation.set(0,0,-hip-knee+(lift?(p.runner?.13:.06):0));
  const arm=j['arm'+side],fore=j['fore'+side],carry=p.shield&&side==='R';
  arm.rotation.set(-sign*(carry?.055:.12),0,dead?sign*.23+fall*.32:carry?.24+swing*.05:-Math.cos(q*Math.PI*2)*p.arm+(p.boss?.15:0)+impact*.10);
  fore.rotation.set(0,0,dead?.28:carry?.83:p.staff&&side==='L'?.68:p.runner?.90:p.boss?.35:.25+Math.max(0,Math.sin(q*Math.PI*2))*.16);if(p.staff&&side==='L'&&!dead)arm.rotation.z=.18+swing*.06;
 }
 if(j.shield){j.shield.rotation.y=-.15;j.shield.rotation.z=dead?0:-(j.armR.rotation.z+j.foreR.rotation.z+p.lean)}if(j.weapon){j.weapon.rotation.z=p.staff&&!dead?-(j.armL.rotation.z+j.foreL.rotation.z+j.torso.rotation.z):p.boss?.18:0;if(p.staff)j.weapon.rotation.x=dead?0:-j.armL.rotation.x}
 if(j.cape){j.cape.rotation.x=dead?0:swing*.035;j.cape.rotation.z=dead?.08:-.055-Math.abs(swing)*.035}
}
function animateEnemy(e,o,clock=fxTime){
    const {root,joints:j,def}=o,dead=e.deadAt!==undefined,age=dead?Math.max(0,clock-e.deadAt):0,fall=Math.min(1,age/.55),fade=dead?Math.max(.02,1-Math.max(0,age-.8)/.65):1;
    const motion=enemyAnimations[e.kind];let scale=enemyScale(e),phase=e.progress*motion.phase,sw=Math.sin(phase),co=Math.cos(phase),impact=Math.max(0,1-(clock-(e.hitAt??-10))/.19)*(e.hitPower||0);
    const renderNow=performance.now(),visualDt=Math.min(.1,Math.max(0,(renderNow-(o.visualTurnTime??renderNow-16.67))/1000));o.visualTurnTime=renderNow;
    if(!dead){let delta=Math.atan2(Math.sin(e.heading-o.heading),Math.cos(e.heading-o.heading));const turn=1-Math.pow(1-Math.min(1,Math.max(0,motion.turn)),visualDt*60);o.heading+=delta*turn}
    root.position.set(e.x-WX,terrainHeight(e.x,e.y),e.y-WY);root.rotation.set(0,-o.heading,0);root.scale.setScalar(scale*fade);
    if(o.updateImported?.(e,clock,dead,fall,impact))return;
    if(motion.human){animateHuman(e,o,motion,dead,age,impact);if(j.malletR&&!dead){j.armL.rotation.z=.43+Math.sin(phase*2)*.17;j.armR.rotation.z=.43-Math.sin(phase*2)*.17;j.foreL.rotation.z=.68;j.foreR.rotation.z=.68}return}
    if(motion.style){animateDistinct(e,o,motion,dead,fall,impact,clock,phase);return}
    j.body.position.y=def.floating?5+Math.sin(clock*4+e.progress)*2.2:Math.abs(co)*.65;
    j.body.rotation.set(0,0,-impact*.22);
    if(dead){j.body.rotation.x=def.isBug?fall*1.3:0;j.body.rotation.z=def.floating?fall*.35:-fall*1.45;j.body.position.y=def.floating?Math.max(0,6*(1-fall)):fall*3.5}
    if(j.head){j.head.rotation.y=Math.sin(phase*.5)*.09;j.head.rotation.z=impact*.13}
    if(def.isBug){
      for(let side of ['L','R'])for(let n=0;n<3;n++){let p=phase+n*1.9+(side==='L'?Math.PI:0),a=Math.sin(p),b=Math.cos(p),sign=side==='L'?-1:1;j['leg'+side+n].rotation.y=a*.34*(dead?1-fall:1);j['leg'+side+n].rotation.x=sign*(b*.18+fall*.6);j['foot'+side+n].rotation.x=sign*(Math.max(0,b)*.45+fall*.9)}
    }else{
      if(j.torso){j.torso.rotation.y=dead?0:sw*.065;j.torso.rotation.z=dead?0:motion.lean-impact*.12}
      for(let side of ['L','R']){let sign=side==='L'?-1:1,p=phase+(sign<0?Math.PI:0),a=Math.sin(p),lift=Math.max(0,Math.cos(p)),swing=motion.swing;
        if(j['leg'+side]){j['leg'+side].rotation.z=dead?sign*.17:a*swing;j['foot'+side].rotation.z=dead?.4:lift*.65}
        if(j['arm'+side]){j['arm'+side].rotation.z=dead?sign*.4:-a*.44+impact*.18;j['arm'+side].rotation.x=def.floating?sign*(.16+Math.sin(clock*3+sign)*.18):sign*.06;j['fore'+side].rotation.z=dead?.45:.18+lift*.22}
      }
      if(def.floating)for(let n=0;n<4;n++){j['orb'+n].rotation.y=clock*motion.orbitSpeed;j['orb'+n].position.y=Math.sin(clock*3+n)*2.4}
    }
  }

function animateDistinct(e,o,m,dead,fall,impact,clock,phase){
 const j=o.joints,body=j.body,sw=Math.sin(phase),co=Math.cos(phase),style=m.style;
 body.rotation.set(dead?fall*.9:0,0,dead?-fall*1.1:-impact*.13);body.position.set(0,0,0);body.scale.set(1,1,1);
 if(style==='siegeMachine'){for(const key of ['wheelBL','wheelBR','wheelFL','wheelFR'])j[key].rotation.z=phase*.6;const strike=Math.max(0,1-(clock-(e.siegeAttackAt??-10))/.55);j.weapon.position.x=e.kind==='ram'?strike*7:-1;j.weapon.rotation.z=e.kind==='catapult'?strike*1.4:0;return}
 if(style==='hound'){
  const gallop=phase*1.35;
  body.position.y=dead?0:.35+Math.abs(Math.sin(gallop))*.55;
  body.rotation.z=dead?-fall*1.1:Math.sin(gallop)*.055-impact*.08;
  j.neck.rotation.z=-Math.sin(gallop)*.08;j.head.rotation.z=Math.cos(gallop)*.055;
  for(const side of ['L','R'])for(let n=0;n<2;n++){const q=gallop+(n?Math.PI:0)+(side==='L'?.55:0),leg=j['leg'+side+n],shin=j['shin'+side+n];leg.rotation.z=dead?.32:Math.sin(q)*.62;shin.rotation.z=dead?-.45:-Math.max(0,Math.cos(q))*.65}
  j.tail0.rotation.y=Math.sin(gallop*.6)*.24;j.tail1.rotation.y=Math.sin(gallop*.6+.8)*.31;
  return
 }
 if(style==='slime'){const bounce=dead?0:(1-Math.cos(phase))*.5;body.scale.set(1+bounce*.10,1-bounce*.18,1+bounce*.10);body.position.y=dead?0:bounce*2.2;return}
 if(style==='insect'){body.position.y=dead?0:Math.abs(co)*.3;j.head.rotation.y=sw*.07;for(let n=0;n<(m.legs||3);n++)for(const side of ['L','R']){const sign=side==='L'?-1:1,v=phase+n*1.7+(sign<0?Math.PI:0);j['leg'+side+n].rotation.set(sign*(.1*Math.cos(v)+fall*.4),Math.sin(v)*.3,0);j['foot'+side+n].rotation.x=sign*Math.max(0,Math.cos(v))*.38}for(const side of ['L','R']){const sign=side==='L'?-1:1;if(j['antenna'+side])j['antenna'+side].rotation.z=sw*.12;if(j['claw'+side])j['claw'+side].rotation.y=sign*(.1+co*.15)}if(j.tail0){j.tail0.rotation.z=.09*sw;j.tail1.rotation.z=-.14*co;j.tail2.rotation.z=.22*sw}return}
 if(style==='flyer'){const fly=(e.flying??true)&&!(e.groundedUntil>clock),flap=Math.sin(clock*(fly?6.2:3.1)+phase*.23);body.position.y=dead?Math.max(0,9*(1-fall)):fly?9+flap*1.4:0;body.rotation.z=dead?-fall*1.2:fly?.06*flap:sw*.035;for(const side of ['L','R']){const sign=side==='L'?-1:1;j['wing'+side].rotation.x=sign*(dead?.7:fly?flap*.67:.65+flap*.12);j['wing'+side].rotation.y=sign*(fly?.08:.58);for(let n=0;n<2;n++)j['leg'+side+n].rotation.z=dead?.3:fly?-.35:Math.sin(phase+n*Math.PI+(sign<0?Math.PI:0))*.36}j.neck.rotation.z=.05*sw;j.head.rotation.y=sw*.07;for(let n=0;n<3;n++)j['tail'+n].rotation.y=Math.sin(phase*.6+n*.9)*.18;return}
 if(style==='spirit'){body.position.y=dead?Math.max(0,3*(1-fall)):3+Math.sin(clock*3+phase)*1.4;j.head.rotation.y=sw*.08;for(const side of ['L','R']){const sign=side==='L'?-1:1;j['arm'+side].rotation.x=sign*(.09+Math.sin(clock*2+sign)*.15);j['arm'+side].rotation.z=dead?.55:sw*.13;j['fore'+side].rotation.z=dead?.3:.38+co*.12}if(j.staff)j.staff.rotation.z=-(j.armL.rotation.z+j.foreL.rotation.z);for(let i=0;i<4;i++)if(j['orb'+i]){j['orb'+i].rotation.y=clock*1.6;j['orb'+i].position.y=Math.sin(clock*3+i)*1.8}return}
 if(style==='heavy'){body.position.y=dead?fall*3:Math.abs(co)*.5;j.torso.rotation.y=sw*.045;j.head.rotation.y=-sw*.045;for(const side of ['L','R']){const sign=side==='L'?-1:1,q=phase+(sign<0?Math.PI:0),s=Math.sin(q);j['leg'+side].rotation.z=dead?.2:s*.35;j['foot'+side].rotation.z=dead?.25:Math.max(0,Math.cos(q))*.35;j['arm'+side].rotation.z=dead?.5:-s*.25;j['fore'+side].rotation.z=.35+Math.max(0,Math.cos(q))*.2}if(j.weapon)j.weapon.rotation.z=.15;if(j.axeR)j.axeR.rotation.z=.15;if(siegeEnemies[e.kind]){const strike=Math.max(0,1-(clock-(e.siegeAttackAt??-10))/.55);if(!dead){j.armL.rotation.z-=strike*1.4;j.foreL.rotation.z+=strike*.6;if(e.kind==='siegegolem'){j.armR.rotation.z-=strike*1.4;j.foreR.rotation.z+=strike*.6}}}}
}
