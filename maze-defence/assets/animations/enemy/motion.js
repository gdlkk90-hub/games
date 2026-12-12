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
    if(!dead){let delta=Math.atan2(Math.sin(e.heading-o.heading),Math.cos(e.heading-o.heading));o.heading+=delta*motion.turn}
    root.position.set(e.x-WX,0,e.y-WY);root.rotation.set(0,-o.heading,0);root.scale.setScalar(scale*fade);
    if(motion.human){animateHuman(e,o,motion,dead,age,impact);return}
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
