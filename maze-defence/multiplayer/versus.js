// 1v1: the host runs two isolated boards; either can be rendered read-only.
const versus=mpRoom?.mode==='versus'&&mpSession();
const vs={side:0,opponent:null,ready:[false,false],round:false,result:null,barracks:[{},{}],guestOther:null,guestSelf:null,roundSends:[[],[]]};
const vsUnits={
 infantry:{name:'Skeleton Barracks',cost:35,income:1,first:1,desc:'Skeleton Warrior'},
 runner:{name:'Hound Kennel',cost:50,income:2,first:1,desc:'Grave Hound'},
 armored:{name:'Knight Barracks',cost:85,income:3,first:4,desc:'Armoured Knight'},
 electro:{name:'Electro Hatchery',cost:110,income:4,first:6,desc:'Electro Bug'},
 duskbat:{name:'Bat Roost',cost:120,income:4,first:6,desc:'Dusk Bat'},
 iron:{name:'Iron Hatchery',cost:155,income:5,first:10,desc:'Iron Beetle'},
 troll:{name:'Troll Den',cost:200,income:7,first:15,desc:'Troll'},
 ram:{name:'Ram Workshop',cost:180,income:6,first:6,desc:'Battering Ram',siege:true}
};
function vsIndex(){return mpGuest()?1:vs.side}
function vsSilent(){return versus&&vs.side===1&&!mpGuest()}
function vsOwn(){return vs.barracks[vsIndex()]}
function vsIncome(roster=vsOwn()){return Object.entries(roster).reduce((sum,[k,n])=>sum+(vsUnits[k]?.income||0)*n,0)}
function vsCount(roster=vsOwn()){return Object.values(roster).reduce((a,b)=>a+b,0)}
function vsAvailable(k){const d=vsUnits[k];return !!d&&(!d.siege||mapId==='siege')&&wave+1>=d.first}
function vsPrep(){return !versus||mpCanAct()&&!vs.result&&!vs.round&&!vs.ready[vsIndex()]&&!active&&!over}
function vsBuy(k){if(!versus||!vsPrep()||!vsAvailable(k)||vsCount()>=20||gold<vsUnits[k].cost)return false;gold-=vsUnits[k].cost;const own=vsOwn();own[k]=(own[k]||0)+1;return true}
function vsIncoming(side=vsIndex()){return Object.entries(vs.barracks[1-side]).flatMap(([k,n])=>Array.from({length:n},()=>k))}
function vsCapture(){return {grid,gold,lives,wave,routes,active,over,enemies,shots,queue,spawned,spawnClock,speed,blessings,pendingBlessing,damageTotals,fxTime,fxSerial,fallen,currentTrial,trialRolls,mapRunes,floatingNotices,siegeRubble,siegeStrikes}}
function vsRestore(b){({grid,gold,lives,wave,routes,active,over,enemies,shots,queue,spawned,spawnClock,speed,blessings,pendingBlessing,damageTotals,fxTime,fxSerial,fallen,currentTrial,trialRolls,mapRunes,floatingNotices,siegeRubble,siegeStrikes}=b)}
function vsInitialize(){if(!versus||mpGuest()||vs.opponent)return;
 const b=vsCapture();const blank=Array(C*R).fill(null);grid=blank;const initialRoutes=findRoutes();grid=b.grid;vs.opponent={...b,grid:blank,routes:initialRoutes,gold:resourceGold(difficultySettings[difficulty].gold),lives:difficultySettings[difficulty].lives,wave:0,active:false,over:false,spawned:0,spawnClock:0,fxTime:0,fxSerial:0,enemies:[],shots:[],queue:[],blessings:{},damageTotals:{},fallen:[],floatingNotices:[],siegeRubble:[],siegeStrikes:[],mapRunes:new Map(b.mapRunes)};}
function vsOther(fn){if(!vs.opponent)throw Error('Versus board missing');const own=vsCapture();vs.side=1;vsRestore(vs.opponent);try{return fn()}finally{vs.opponent=vsCapture();vsRestore(own);vs.side=0}}
function vsSummary(b){return {gold:b.gold,lives:b.lives,wave:b.wave,active:b.active,over:b.over}}
function vsMeta(){return {ready:vs.ready.slice(),round:vs.round,result:vs.result,barracks:vs.barracks.map(b=>({...b})),other:vsSummary(vsCapture())}}
function vsGuestMeta(v){if(!versus||!v.vs)return;vs.ready=v.vs.ready;vs.round=v.vs.round;vs.result=v.vs.result;vs.barracks=v.vs.barracks;vs.guestOther=v.vs.other;vsAcceptField(v.vs.field)}
function vsSnapshot(){const own=vsSummary(vsCapture()),field=mpSnapshot(),v=vsOther(()=>mpSnapshot());v.vs={ready:vs.ready.slice(),round:vs.round,result:vs.result,barracks:vs.barracks.map(b=>({...b})),other:own,field};return v}
function vsStartReady(side){if(!versus||mpGuest()||!mpCanAct()||mp.roster!==2||vs.round||vs.result||vs.ready[side])return false;const board=side===0?vsCapture():vs.opponent;if(board.active||board.over)return false;vs.ready[side]=true;
 if(vs.ready.every(Boolean)){vs.round=true;vs.roundSends=[vsIncoming(0),vsIncoming(1)];startWave(true);vsOther(()=>startWave(true));}
 hud();mpBroadcast(true);return true}
function vsReadyClick(){if(!versus)return;if(mpGuest()){if(mpCanAct()&&!vs.ready[1]&&!vs.round&&!vs.result)mpSend(mp.conn,{type:'ready'});return}vsStartReady(0)}
function vsQueue(q){if(!versus)return q;return q.concat(vs.roundSends[vs.side].map(kind=>({kind,raid:true})))}
function vsUpdate(dt){if(!versus||mpGuest()||!vs.opponent||vs.result)return;
 // Lock round transitions until both battlefields have been evaluated for this tick.
 update(dt);vsOther(()=>update(dt));
 const b=vs.opponent;if(lives<=0||b.lives<=0){vs.result=lives<=0&&b.lives<=0?'draw':lives<=0?'guest':'host';vs.round=false;active=false;b.active=false;over=true;b.over=true;hud();mpBroadcast(true);return}
 if(vs.round&&!active&&!b.active){vs.round=false;vs.ready=[false,false];if(over&&b.over)vs.result=lives===b.lives?'draw':lives>b.lives?'host':'guest';hud();mpBroadcast(true)}
}
function vsDisconnected(){if(!versus||mpGuest())return;if(vs.round||wave>0){vs.result='host';vs.round=false;active=false;over=true;if(vs.opponent){vs.opponent.active=false;vs.opponent.over=true}}else{vs.ready=[false,false];vs.barracks[1]={};vs.opponent=null;vsInitialize()}hud()}
function vsBuyClick(k){if(!vsPrep())return;if(mpGuest()){mpCommand('barracks',0,{kind:k});return}if(vsBuy(k)){hud();mpBroadcast(true);say(vsUnits[k].name+' purchased.')}else say('Cannot purchase barracks.',true)}
function vsHUD(){if(!versus||vsSilent())return;const el=$('vsPanel');el.hidden=false;const i=vsIndex(),other=mpGuest()?vs.guestOther:vs.opponent;
 $('vsOpponent').textContent=other?'Opponent · '+other.lives+' lives · Wave '+other.wave+' · '+other.gold+'G':'Waiting for opponent';
 $('vsIncome').textContent='Barracks income +'+resourceGold(vsIncome())+'G / round · '+vsCount()+'/20 barracks';
 $('vsIncoming').textContent='Incoming next round: '+(vsIncoming().map(k=>species[k]?.name||k).join(', ')||'None');
 const readyText=vs.ready[i]?'Ready — waiting for opponent':vs.ready[1-i]?'Opponent ready':'Both players prepare';
 $('vsState').textContent=vs.result?(vs.result==='draw'?'Draw':vs.result===(mpGuest()?'guest':'host')?'Victory!':'Defeat'):vs.round?'Round in progress':readyText;
 $('start').disabled=mp.roster!==2||!vsPrep();$('start').textContent=vs.result?$('vsState').textContent:vs.round?'Round in progress…':vs.ready[i]?'Waiting for opponent…':'Ready for wave '+(wave+1);
 $('speed').disabled=true;$('blessReadout').textContent='Versus · No blessings';
 if(!vsPrep()){$('buildToggle').disabled=true;for(const b of $('buildDock').querySelectorAll('button[data-type]'))b.disabled=true;for(const b of $('inspect').querySelectorAll('button'))b.disabled=true}
 for(const b of $('vsBarracks').querySelectorAll('button')){const k=b.dataset.kind,d=vsUnits[k];b.disabled=!vsPrep()||!vsAvailable(k)||gold<d.cost||vsCount()>=20;b.querySelector('small').textContent=d.cost+'G · +'+d.income+'G/round · Owned '+(vsOwn()[k]||0)+(wave+1<d.first?' · Wave '+d.first:'')}
 vsViewHUD();
}
function vsInitUI(){if(!versus)return;const panel=$('vsPanel');panel.hidden=false;for(const [k,d] of Object.entries(vsUnits)){if(d.siege&&mapId!=='siege')continue;const b=document.createElement('button');b.className='action';b.dataset.kind=k;const title=document.createElement('b'),detail=document.createElement('small');title.textContent=d.name+' → '+d.desc;detail.textContent=d.cost+'G · +'+d.income+'G/round';b.append(title,detail);b.onclick=()=>vsBuyClick(k);$('vsBarracks').appendChild(b)}const market=$('buildDock').querySelector('button[data-type="market"]');if(market)market.hidden=true;if(!mpGuest())vsInitialize();$('start').onclick=vsReadyClick;vsInitSpectator();hud()}
