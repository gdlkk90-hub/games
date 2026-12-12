// Opponent display only. Authoritative state and all input remain attached to the player's own board.
const vsView={opponent:false,remote:null,objects:new Map(),seen:-1,serverTime:0,lastMini:0};
function vsViewingOpponent(){return versus&&vsView.opponent}
function vsDisplayBoard(){return !versus?null:mpGuest()?vsView.remote:vs.opponent}
function vsAcceptField(v){
 if(!versus||!mpGuest()||!mpWireSnapshotValid(v,vsView.seen,mapId,C*R))return false;
 const nextGrid=Array(C*R).fill(null);
 for(const pair of v.buildings){if(!Array.isArray(pair)||!Number.isInteger(pair[0])||pair[0]<0||pair[0]>=nextGrid.length||!pair[1]||!Object.hasOwn(defs,pair[1].type))return false;nextGrid[pair[0]]=pair[1]}
 if(v.routes.length!==lanes.length||!v.routes.every(r=>Array.isArray(r)&&r.length>=2&&r.every(i=>Number.isInteger(i)&&i>=0&&i<C*R)))return false;
 const old=vsView.remote,routeList=old&&JSON.stringify(old.routes)===JSON.stringify(v.routes)?old.routes:v.routes,seen=new Set();
 function decode(list,dead){return list.filter(e=>e&&Number.isInteger(e.id)&&Object.hasOwn(species,e.kind)&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.progress)&&Number.isFinite(e.heading)).map(e=>{
 seen.add(e.id);let obj=vsView.objects.get(e.id);if(!obj){obj={...e};vsView.objects.set(e.id,obj)}
 const {x,y,progress,heading}=obj;Object.assign(obj,e);obj._target={x:e.x,y:e.y,progress:e.progress,heading:e.heading};
 if(!dead)Object.assign(obj,{x,y,progress,heading});return obj;
 })}
 const visibleEnemies=decode(v.enemies,false),visibleFallen=decode(v.fallen,true);for(const id of vsView.objects.keys())if(!seen.has(id))vsView.objects.delete(id);
 // Never insert opponent objects into the player's simulation; the rendering state is swapped only for a synchronous draw.
 vsView.remote={grid:nextGrid,gold:v.gold,lives:v.lives,wave:v.wave,routes:routeList,active:!!v.active,over:!!v.over,enemies:visibleEnemies,shots:v.shots||[],queue:[],spawned:0,spawnClock:0,speed:v.speed||1,blessings:v.blessings||{},pendingBlessing:!!v.pendingBlessing,damageTotals:v.damageTotals||{},fxTime:v.time,fxSerial:0,fallen:visibleFallen,currentTrial:v.currentTrial,trialRolls:new Map(v.trials),mapRunes:new Map(v.runes.filter(r=>Array.isArray(r)&&Object.hasOwn(runeTypes,r[1]))),floatingNotices:v.notices||[],siegeRubble:v.rubble||[],siegeStrikes:v.strikes||[]};
 vsView.seen=v.seq;vsView.serverTime=v.time;return true;
}
function vsSpectatorStep(dt){if(!versus||!mpGuest()||!vsView.remote||mp.phase!=='online')return;
 const b=vsView.remote,f=1-Math.exp(-dt*16);
 for(const e of b.enemies){const t=e._target;if(!t)continue;e.x+=(t.x-e.x)*f;e.y+=(t.y-e.y)*f;e.progress+=(t.progress-e.progress)*f;e.heading+=Math.atan2(Math.sin(t.heading-e.heading),Math.cos(t.heading-e.heading))*f}
 b.fxTime=Math.min(vsView.serverTime+.22,b.fxTime+dt*b.speed);for(const shot of b.shots)shot.ttl-=dt*b.speed;b.shots=b.shots.filter(s=>s.ttl>0)
}
function vsSwitchView(opponent){if(!versus)return false;if(opponent&&(!vsDisplayBoard()||mp.roster!==2||!mpCanAct()))return false;
 vsView.opponent=!!opponent;clearFieldSelection();hud();vsViewHUD();return true;
}
function vsViewHUD(){if(!versus)return;const available=!!vsDisplayBoard()&&mp.roster===2&&mpCanAct();
 if(!available&&vsView.opponent)vsView.opponent=false;
 $('vsOwnView').setAttribute('aria-pressed',String(!vsView.opponent));$('vsEnemyView').setAttribute('aria-pressed',String(vsView.opponent));$('vsOwnView').classList.toggle('active',!vsView.opponent);$('vsEnemyView').classList.toggle('active',vsView.opponent);
 $('vsEnemyView').disabled=!available;$('vsMiniButton').disabled=!available;
 $('vsViewLabel').textContent=vsView.opponent?'Opponent battlefield · Spectating only':'Your battlefield · Your controls';
 $('battlefield').classList.toggle('vs-spectating',vsView.opponent);
 if(vsView.opponent){$('buildToggle').disabled=true;$('undo').disabled=true;$('fieldHint').textContent='Spectating · Switch to your battlefield to build';}
}
function vsInitSpectator(){if(!versus)return;$('vsViewPanel').hidden=false;
 $('vsOwnView').onclick=()=>vsSwitchView(false);$('vsEnemyView').onclick=()=>vsSwitchView(true);$('vsMiniButton').onclick=()=>vsSwitchView(!vsView.opponent);
 vsViewHUD();
}
function vsMinimap(now=performance.now()){
 if(!versus||now-vsView.lastMini<100)return;vsView.lastMini=now;
 const canvas=$('vsMiniMap'),g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,b=vsDisplayBoard(),visible=b&&mp.roster===2;
 g.clearRect(0,0,w,h);g.fillStyle='#1b2a20';g.fillRect(0,0,w,h);
 if(!visible){g.fillStyle='#a9bba6';g.font='12px system-ui';g.textAlign='center';g.fillText('Awaiting opponent',w/2,h/2);return}
 const k=Math.min(w/C,h/R),ox=(w-C*k)/2,oy=(h-R*k)/2;
 const pos=i=>[ox+(i%C+.5)*k,oy+(Math.floor(i/C)+.5)*k];
 g.fillStyle='#38523a';g.fillRect(ox,oy,C*k,R*k);
 g.lineWidth=Math.max(.8,k*.25);g.strokeStyle='#d4be8b';g.globalAlpha=.75;
 for(const r of b.routes){g.beginPath();r.forEach((i,j)=>{const [x,y]=pos(i);if(j)g.lineTo(x,y);else g.moveTo(x,y)});g.stroke()}g.globalAlpha=1;
 for(const i of endpoints){const [x,y]=pos(i);g.fillStyle='#9a9278';g.fillRect(x-k*.42,y-k*.42,k*.84,k*.84)}
 for(const l of lanes){const [x,y]=pos(l.entry),[u,v]=pos(l.exit);g.fillStyle=l.color;g.fillRect(x-k*.5,y-k*.5,k,k);g.fillStyle='#eee0b1';g.fillRect(u-k*.45,v-k*.45,k*.9,k*.9)}
 for(let i=0;i<b.grid.length;i++){const t=b.grid[i];if(!t)continue;const [x,y]=pos(i);g.fillStyle=t.type==='wall'?'#b6b5a1':defs[t.type]?.color||'#9aafd0';g.fillRect(x-k*.39,y-k*.39,k*.78,k*.78);if(t.structureMax&&t.structureHP/t.structureMax<.5){g.fillStyle='#e9795e';g.fillRect(x-k*.39,y+k*.24,k*.78,Math.max(1,k*.15))}}
 for(const e of b.enemies){g.fillStyle=e.raid?'#f6cb72':'#f28f85';g.beginPath();g.arc(ox+e.x/S*k,oy+e.y/S*k,Math.max(1.25,k*.32),0,Math.PI*2);g.fill()}
}
function vsDraw(){
 if(!versus){draw();return}
 vsMinimap();
 const b=vsDisplayBoard();if(!vsViewingOpponent()||!b||mp.roster!==2){draw();return}
 const own=vsCapture(),oldSelected=selected,oldHover=hover,oldChoice=choice;
 try{vsRestore(b);selected=-1;hover=-1;choice=null;draw()}finally{vsRestore(own);selected=oldSelected;hover=oldHover;choice=oldChoice}
}
