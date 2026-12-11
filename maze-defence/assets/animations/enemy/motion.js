function animateEnemy(e,o){
    const {root,joints:j,def}=o,dead=e.deadAt!==undefined,age=dead?Math.max(0,fxTime-e.deadAt):0,fall=Math.min(1,age/.55),fade=dead?Math.max(.02,1-Math.max(0,age-.8)/.65):1;
    const motion=enemyAnimations[e.kind];let scale=enemyScale(e),phase=e.progress*motion.phase,sw=Math.sin(phase),co=Math.cos(phase),impact=Math.max(0,1-(fxTime-(e.hitAt??-10))/.19)*(e.hitPower||0);
    if(!dead){let delta=Math.atan2(Math.sin(e.heading-o.heading),Math.cos(e.heading-o.heading));o.heading+=delta*motion.turn}
    root.position.set(e.x-WX,0,e.y-WY);root.rotation.set(0,-o.heading,0);root.scale.setScalar(scale*fade);
    j.body.position.y=def.floating?5+Math.sin(fxTime*4+e.progress)*2.2:Math.abs(co)*.65;
    j.body.rotation.set(0,0,-impact*.22);
    if(dead){j.body.rotation.x=def.isBug?fall*1.3:0;j.body.rotation.z=def.floating?fall*.35:-fall*1.45;j.body.position.y=def.floating?Math.max(0,6*(1-fall)):fall*3.5}
    if(j.head){j.head.rotation.y=Math.sin(phase*.5)*.09;j.head.rotation.z=impact*.13}
    if(def.isBug){
      for(let side of ['L','R'])for(let n=0;n<3;n++){let p=phase+n*1.9+(side==='L'?Math.PI:0),a=Math.sin(p),b=Math.cos(p),sign=side==='L'?-1:1;j['leg'+side+n].rotation.y=a*.34*(dead?1-fall:1);j['leg'+side+n].rotation.x=sign*(b*.18+fall*.6);j['foot'+side+n].rotation.x=sign*(Math.max(0,b)*.45+fall*.9)}
    }else{
      if(j.torso){j.torso.rotation.y=dead?0:sw*.065;j.torso.rotation.z=dead?0:motion.lean-impact*.12}
      for(let side of ['L','R']){let sign=side==='L'?-1:1,p=phase+(sign<0?Math.PI:0),a=Math.sin(p),lift=Math.max(0,Math.cos(p)),swing=motion.swing;
        if(j['leg'+side]){j['leg'+side].rotation.z=dead?sign*.17:a*swing;j['foot'+side].rotation.z=dead?.4:lift*.65}
        if(j['arm'+side]){j['arm'+side].rotation.z=dead?sign*.4:-a*.44+impact*.18;j['arm'+side].rotation.x=def.floating?sign*(.16+Math.sin(fxTime*3+sign)*.18):sign*.06;j['fore'+side].rotation.z=dead?.45:.18+lift*.22}
      }
      if(def.floating)for(let n=0;n<4;n++){j['orb'+n].rotation.y=fxTime*motion.orbitSpeed;j['orb'+n].position.y=Math.sin(fxTime*3+n)*2.4}
    }
  }
