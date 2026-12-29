// Optional PeerJS mode. Only the host ever runs combat or mutates the authoritative board.
const mpRole=mapParams.get('mp'),mpRoom=mpDecodeRoom(mapParams.get('room'));
const mp={role:mpRole==='host'||mpRole==='join'?mpRole:'solo',phase:'idle',peer:null,connections:new Map(),conn:null,seq:0,seen:-1,nextId:0,enemyId:0,enemyObjects:new Map(),lastSend:0,lastReceive:0,routeSig:'',pending:0,pendingAt:0,frameAt:0,serverTime:0,roster:1,closing:false};
function mpSession(){return mp.role!=='solo'}
function mpGuest(){return mp.role==='join'}
function mpCanAct(){return !mpSession()||mp.phase==='online'&&(!mpGuest()||mp.seen>=0)}
function mpStatus(text){$('mpStatus').textContent=text}
function mpUrl(role,room){const u=new URL(location.href);u.searchParams.delete('mp');u.searchParams.delete('room');if(role){u.searchParams.set('mp',role);u.searchParams.set('room',room.code);u.searchParams.set('map',room.map);u.searchParams.set('difficulty',room.difficulty);u.searchParams.set('mode',room.mode==='coop'&&role==='join'&&mpSession()&&!versus?gameMode:'campaign');u.searchParams.set('enemies',room.enemyPercent);u.searchParams.set('resources',room.resourcePercent);u.searchParams.set('base',room.baseDirection);u.searchParams.set('trials',room.randomTrials?'1':'0')}return u.href}
function mpLaunch(role,mode='coop'){const room=role==='host'?mpDecodeRoom(mpRoomCode(mapId,difficulty,undefined,mode,{...gameOptions,baseDirection:mapLayouts[mapId].baseDirection||'N'})):mpDecodeRoom($('mpJoinCode').value);if(!room||room.mode!=='coop'){mpStatus('Enter a valid Co-op room code.');return}location.assign(mpUrl(role,room))}
function mpLoad(){if(window.Peer)return Promise.resolve(window.Peer);return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';script.onload=()=>window.Peer?resolve(window.Peer):reject(Error('PeerJS unavailable'));script.onerror=()=>reject(Error('PeerJS could not load'));document.head.appendChild(script)})}
function mpSend(conn,msg,skipIfBusy=false){if(!conn?.open)return false;try{if(skipIfBusy&&(conn.dataChannel?.bufferedAmount||0)>256000)return false;conn.send(msg);return true}catch(_){return false}}
function mpFail(text){if(mp.closing)return;mp.phase='failed';mp.pending=0;mpStatus(text+' · Leave room to return to solo.');hud()}
function mpRoster(){if(coopActive())coopRosterChanged();const count=1+[...mp.connections.values()].filter(c=>c.open&&c._joined).length;mp.roster=count;for(const c of mp.connections.values())if(c._joined)mpSend(c,{type:'roster',count});mpStatus('Hosting '+mpRoom.code+' · '+count+'/'+(versus?2:4)+' players · '+(versus?'Versus':coop.settings.economy+' gold'));}
function mpAttachHost(c){
 if(mp.connections.size>=(versus?1:3)||mp.connections.has(c.peer)||versus&&!!vs.result){c.on('open',()=>{mpSend(c,{type:'reject',reason:'Room full or duplicate connection'});setTimeout(()=>c.close(),500)});return}
 mp.connections.set(c.peer,c);c._joined=false;c._lastId=0;c._lastCommand=0;
 const timer=setTimeout(()=>{if(!c._joined)c.close()},10000);
 c.on('data',msg=>{
 if(mp.connections.get(c.peer)!==c||mp.closing||!msg||typeof msg!=='object')return;
 if(!c._joined){if(msg.type!=='hello'||msg.protocol!==MP_PROTOCOL||msg.room!==mpRoom.code){mpSend(c,{type:'reject',reason:'Incompatible room or game version'});c.close();return}if(coopActive()&&!coopHello(c,msg)){clearTimeout(timer);return}c._joined=true;clearTimeout(timer);mpRoster();mpSend(c,versus?vsSnapshot():mpSnapshot());hud();return}
 if(msg.type==='ready'&&versus){vsStartReady(1);return}if(coopActive()&&coopMessage(c,msg))return;if(msg.type!=='command')return;
 const now=performance.now(),cmd=msg.command;
 if(!mpCommandValid(cmd,grid.length,defs)||cmd.id<=c._lastId)return;
 c._lastId=cmd.id;if(now-c._lastCommand<100){mpSend(c,{type:'ack',id:cmd.id,ok:false,error:'Too many requests'});return}
 c._lastCommand=now;lastRouteFailure='';const ok=versus?vsOther(()=>mpApply(cmd)):coopActive()?coopAs(c._slot,()=>mpApply(cmd)):mpApply(cmd);
 mpSend(c,{type:'ack',id:cmd.id,ok,error:ok?'':lastRouteFailure||'Host rejected: insufficient gold, invalid tile, construction limit, ownership or wave active.'});
 if(ok){hud();mpBroadcast(true);}
 });
 const drop=()=>{clearTimeout(timer);if(mp.connections.get(c.peer)===c){mp.connections.delete(c.peer);if(coopActive())coopDrop(c);mpRoster();if(versus&&c._joined)vsDisconnected()}};
 c.on('close',drop);c.on('error',()=>{drop();try{c.close()}catch{}});
}
function mpApply(c){
 if(mp.role!=='host'||!mpCanAct()||!mpCommandValid(c,grid.length,defs)||(active&&c.action!=='priority'&&(!['build','convert','upgrade','sell'].includes(c.action)||!liveConstructionAllowed()))||over||pendingBlessing||versus&&!vsPrep())return false;
 let ok=false;switch(c.action){case 'priority':ok=setTargetPriority(c.tile,c.priority);break;case 'build':ok=build(c.tile,c.kind);break;case 'convert':ok=convertWall(c.tile,c.kind);break;case 'upgrade':ok=upgrade(c.tile,c.branch);break;case 'sell':ok=sellStructure(c.tile);break;case 'repair':ok=repairStructure(c.tile);break;case 'barracks':ok=versus&&vsBuy(c.kind);break;case 'deposit':case 'withdraw':case 'wager':ok=economyAction(c.tile,c.action,c.amount);break}
 if(ok){recalcSupport();if(!vsSilent()&&selected===c.tile&&!$('inspect').hidden){if(grid[selected])inspect(selected);else clearFieldSelection()}hud()}return ok;
}
function mpCommand(action,tile,extra={}){
 if(!mpGuest()||!mpCanAct()||mp.pending||vsViewingOpponent()&&action!=='barracks')return false;
 const c={id:++mp.nextId,action,tile,...extra};if(!mpCommandValid(c,grid.length,defs))return false;
 if(!mpSend(mp.conn,{type:'command',command:c})){mpFail('Connection lost');return false}
 mp.pending=c.id;mp.pendingAt=performance.now();say('Request sent to host…');return true;
}
function mpSnapshot(){
 const buildings=[];grid.forEach((t,i)=>{if(t)buildings.push([i,{...t}])});
 const encode=e=>{if(!e._networkId)e._networkId=++mp.enemyId;return mpCleanEnemy(e,e._networkId)};
 // No engine objects, functions, source references or local camera state cross the wire.
 return {type:'state',protocol:MP_PROTOCOL,coop:coopActive()?coopMeta():null,wordTracking:coopActive()&&typeof wordTrackSnapshot==='function'?wordTrackSnapshot():null,waveForecast:coopActive()&&typeof waveForecast==='function'?waveForecast():null,tactical:coopActive()&&typeof tacticalRecap==='function'?tacticalRecap(battleRecord?.tactical):null,map:mapId,seq:++mp.seq,time:fxTime,wave,gold,lives,active,over,speed,casinoRound,paused:battlePaused,autoWave:battleAutoWave,pendingBlessing,blessings:{...blessings},currentTrial,damageTotals:{...damageTotals},damageBreakdown:{...damageBreakdown},buildings,routes,runes:[...mapRunes],trials:[...trialRolls],enemies:enemies.map(encode),fallen:fallen.map(encode),shots:shots.slice(-80),notices:floatingNotices.slice(-60),rubble:siegeRubble.slice(-60),strikes:siegeStrikes.slice(-40)}
}
function mpBroadcast(force=false){
 if(mp.role!=='host'||mp.phase!=='online')return;
 if(coopActive())coopCheckpoint(false);
 const now=performance.now();if(!force&&now-mp.lastSend<((active||versus&&vs.round)?150:450))return;
 const peers=[...mp.connections.values()].filter(c=>c.open&&c._joined);if(!peers.length)return;
 mp.lastSend=now;const state=versus?vsSnapshot():mpSnapshot();for(const c of peers)mpSend(c,state,!force);
}
function mpAccept(v){
 if(!mpWireSnapshotValid(v,mp.seen,mapId,grid.length))return;
 const previous=grid[selected],oldType=previous?.type,oldTier=previous?.tier,oldBranch=previous?.branch,phaseChanged=wave!==v.wave||active!==v.active||over!==v.over;
 const nextGrid=Array(C*R).fill(null);
 for(const pair of v.buildings){if(!Array.isArray(pair)||!Number.isInteger(pair[0])||pair[0]<0||pair[0]>=nextGrid.length||!pair[1]||!Object.hasOwn(defs,pair[1].type))return;nextGrid[pair[0]]=pair[1]}
 const routeSig=JSON.stringify(v.routes);
 if(routeSig!==mp.routeSig){routes=v.routes;mp.routeSig=routeSig}
 vsGuestMeta(v);grid=nextGrid;casinoRound=v.casinoRound||{wave:-1,count:0,last:""};if(coopActive()){coopAccept(v.coop);if(typeof remoteWaveForecast!=='undefined')remoteWaveForecast=Array.isArray(v.waveForecast)?v.waveForecast:[];if(battleRecord){battleRecord.wordTracking=v.wordTracking||null;battleRecord.tacticalRemote=v.tactical||null}}gold=coopActive()?coopAvailable(coop.slot):v.gold;lives=v.lives;wave=v.wave;active=v.active;over=v.over;speed=v.speed||1;battlePaused=!!v.paused;battleAutoWave=!!v.autoWave;pendingBlessing=!!v.pendingBlessing;blessings=v.blessings||{};currentTrial=v.currentTrial;damageTotals=v.damageTotals||{};damageBreakdown=v.damageBreakdown||{physical:0,magic:0,dot:0};mapRunes=new Map(v.runes);trialRolls=new Map(v.trials);
 const current=new Set();
 function decode(list,dead){return list.filter(e=>e&&Number.isInteger(e.id)&&Object.hasOwn(species,e.kind)&&Number.isFinite(e.x)&&Number.isFinite(e.y)).map(e=>{
 current.add(e.id);let obj=mp.enemyObjects.get(e.id);if(!obj){obj={...e};mp.enemyObjects.set(e.id,obj)}
 const x=obj.x,y=obj.y,p=obj.progress,heading=obj.heading;Object.assign(obj,e);
 obj._target={x:e.x,y:e.y,progress:e.progress,heading:e.heading};obj.x=x;obj.y=y;obj.progress=p;obj.heading=heading;
 if(dead){obj.x=e.x;obj.y=e.y;obj.progress=e.progress;obj.heading=e.heading}
 return obj;
 })}
 enemies=decode(v.enemies,false);fallen=decode(v.fallen,true);for(const id of mp.enemyObjects.keys())if(!current.has(id))mp.enemyObjects.delete(id);
 fxTime=v.time;mp.serverTime=v.time;shots=v.shots||[];floatingNotices=v.notices||[]; if(!damageNumbersEnabled)floatingNotices=floatingNotices.filter(n=>n.kind!=='damage');siegeRubble=v.rubble||[];siegeStrikes=v.strikes||[];
 const first=mp.seen<0;mp.seen=v.seq;mp.lastReceive=performance.now();mp.phase='online';
 if(previous&&!$('inspect').hidden){const t=grid[selected];if(!t)clearFieldSelection();else if(t.type!==oldType||t.tier!==oldTier||t.branch!==oldBranch)inspect(selected);else if(typeof refreshTargetPriority==='function')refreshTargetPriority()}
 if(first||phaseChanged)preview();if(typeof blessingSyncGuest==='function')blessingSyncGuest();hud();
 if(first)mpStatus('Connected to '+mpRoom.code+(versus?' · Versus':' · Shared team gold'));
}
function mpRenderStep(dt){
 if(!mpGuest()||mp.phase!=='online')return;
 const now=performance.now();if(mp.pending&&now-mp.pendingAt>5000){mp.pending=0;say('Request timed out; check connection.',true)}
 if(now-mp.lastReceive>12000){mpFail('No updates from host');if(coopActive()){try{mp.conn?.close()}catch{}coopRetry()}return}
 if(battlePaused)return;
 const f=1-Math.exp(-dt*16);
 for(const e of enemies){const t=e._target;if(!t)continue;e.x+=(t.x-e.x)*f;e.y+=(t.y-e.y)*f;e.progress+=(t.progress-e.progress)*f;e.heading+=Math.atan2(Math.sin(t.heading-e.heading),Math.cos(t.heading-e.heading))*f}
 fxTime=Math.min(mp.serverTime+.22,fxTime+dt*speed);for(const shot of shots)shot.ttl-=dt*speed;shots=shots.filter(s=>s.ttl>0);vsSpectatorStep(dt);
}
function mpHUD(){
 if(!mpSession())return;
 $('mapSelect').disabled=true;$('modeSelect').disabled=true;$('difficultySelect').disabled=true;$('reset').disabled=true;
 $('undo').disabled=true;
 if(mpGuest()||!mpCanAct()){$('start').disabled=true;$('speed').disabled=true}
 if(!mpCanAct()){$('buildToggle').disabled=true;for(const b of $('buildDock').querySelectorAll('button[data-type]'))b.disabled=true;for(const b of $('inspect').querySelectorAll('button'))b.disabled=true}
 if(mpGuest()&&pendingBlessing)$('start').textContent='Host choosing team blessing…';vsHUD();if(coopActive())coopHUD();
}
async function mpInit(){
 $('mpHost').onclick=()=>mpLaunch('host');$('mpVersus').onclick=()=>mpLaunch('host','versus');$('mpJoin').onclick=()=>mpLaunch('join');
 $('mpJoinCode').addEventListener('keydown',e=>{if(e.key==='Enter')mpLaunch('join')});
 $('battleOnlinePanel').hidden=!mpSession();if(!mpSession())return;
 vsInitUI();if(coopActive())coopInit();$('mpSetup').hidden=true;$('mpRoomPanel').hidden=false;$('mpLeave').onclick=()=>{const u=new URL(location.pathname,location.href);u.searchParams.set('realm','aeternum');location.assign(u.href)};
 if(!mpRoom||(!mapParams.has('roomMap')&&mpRoom.map!==mapId)||mpRoom.difficulty!==difficulty||(!mapParams.has('roomMap')&&!coopTrialActive()&&(mpRoom.enemyPercent!==gameOptions.enemyPercent||mpRoom.resourcePercent!==gameOptions.resourcePercent||mpRoom.randomTrials!==gameOptions.randomTrials))||!mapParams.has('roomMap')&&['frontier','crossroads','triad'].includes(mapId)&&mpRoom.baseDirection!==mapLayouts[mapId].baseDirection||!(versus?gameMode==='campaign':['campaign','endless'].includes(gameMode))){mpFail('Invalid room settings');return}
 $('mpCode').textContent=mpRoom.code;
 $('mpInvite').hidden=mpGuest();$('mpInvite').onclick=async()=>{try{await navigator.clipboard.writeText(mpUrl('join',mpRoom));say('Invitation link copied.')}catch(_){$('mpLink').hidden=false;$('mpLink').value=mpUrl('join',mpRoom);$('mpLink').select()}};
 mp.phase='connecting';mpStatus(mpGuest()?'Connecting to host…':'Opening room…');hud();
 try{
 const Peer=await mpLoad();if(mp.closing)return;
 const options={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}};
 const peer=mp.peer=mpGuest()?new Peer(options):new Peer(mpPeerId(mpRoom.code),options);
 peer.on('error',e=>{if(mp.phase==='online'&&e.type==='network'){mpStatus('Signalling interrupted; existing peer connections may continue.');return}if(coopActive()&&mpGuest()&&e.type==='peer-unavailable'){mpFail('Host unavailable');coopRetry();return}mpFail(e.type==='unavailable-id'?'Room code collision; create a new room':e.type==='peer-unavailable'?'Room not found or host unavailable':e.message||'Peer connection error')});
 peer.on('open',()=>{
 if(!mpGuest()){mp.phase='online';mpRoster();hud();return}
 if(coopActive()){coopConnect();return}
 const c=mp.conn=peer.connect(mpPeerId(mpRoom.code),{reliable:true,label:'maze-defence-v4'});
 c.on('open',()=>mpSend(c,{type:'hello',protocol:MP_PROTOCOL,room:mpRoom.code}));
 c.on('data',v=>{if(!v||typeof v!=='object')return;if(v.type==='state')mpAccept(v);else if(v.type==='roster'){mp.roster=v.count;mpStatus('Room '+mpRoom.code+' · '+v.count+'/'+(versus?2:4)+' players · '+(versus?'Versus':'Team gold'))}else if(v.type==='reject'){mpFail(v.reason);c.close()}else if(v.type==='ack'&&v.id===mp.pending){mp.pending=0;if(!v.ok)say(v.error,true);else say('Construction confirmed.')}});
 c.on('close',()=>mpFail('Host disconnected'));c.on('error',()=>mpFail('Connection to host failed'));
 });
 if(!mpGuest())peer.on('connection',mpAttachHost);
 else peer.on('connection',c=>c.close());
 setTimeout(()=>{if(mp.phase==='connecting')mpFail('Connection timed out; direct WebRTC may be blocked')},25000);
 }catch(e){mpFail(e.message||'Could not connect')}
}
window.addEventListener('pagehide',()=>{if(coopActive()&&!mpGuest())coopCheckpoint(true);mp.closing=true;try{mp.peer?.destroy()}catch(_){}});
