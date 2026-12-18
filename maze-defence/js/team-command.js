// Team logistics are host-owned and never debit another player's wallet without their consent.
function coopCanFund(slot){const p=coopPlayer(slot);return coop.started&&!over&&mpCanAct()&&!!p?.connected&&coop.settings.economy!=='shared'}
function coopFundRequest(slot,to,amount){
 if(mpGuest()||!coopCanFund(slot)||!Number.isSafeInteger(amount)||amount<=0||amount>100000000||slot===to||!coopPlayer(to)?.connected)return false;
 const p=coopPlayer(slot);if(p.goldRequest&&Date.now()-(p.goldRequest.time||0)<1500)return false;
 p.goldRequest={to,amount,wave,time:Date.now()};hud();mpBroadcast(true);return true;
}
function coopCancelRequest(slot){if(mpGuest()||!coopPlayer(slot)?.connected)return false;coopPlayer(slot).goldRequest=null;hud();mpBroadcast(true);return true}
function coopShareGold(slot,to,amount){
 if(mpGuest()||!coopCanFund(slot)||!Number.isSafeInteger(amount)||amount<=0)return false;
 const p=coopPlayer(slot),q=coopPlayer(to),treasury=to===-1&&coop.settings.economy==='hybrid';
 if(amount>p.wallet||!treasury&&(!q?.connected||p===q))return false;
 p.wallet-=amount;p.goldSent=(p.goldSent||0)+amount;
 if(treasury){coop.treasury+=amount;p.goldDonated=(p.goldDonated||0)+amount}
 else{q.wallet+=amount;q.goldReceived=(q.goldReceived||0)+amount;if(q.goldRequest?.to===slot){q.goldRequest.amount-=amount;if(q.goldRequest.amount<=0)q.goldRequest=null}}
 // Direct transfers are never rolled back as construction undo.
 coopRefreshGold();hud();mpBroadcast(true);return true;
}
function coopTeamAction(action,to,amount){
 let ok=false;if(mpGuest())ok=mpSend(mp.conn,{type:action,to,amount});else if(action==='coop-request-gold')ok=coopFundRequest(coop.slot,to,amount);else if(action==='coop-cancel-request')ok=coopCancelRequest(coop.slot);else ok=coopShareGold(coop.slot,to,amount);
 if(!ok)say('Gold action unavailable. Check amount, wallet and recipient.',true);return ok;
}
let coopResultDates={};function coopResultDate(){return coopResultDates[coop.runId]??=new Date().toISOString()}
function coopResultRecord(){
 if(!coop.started||!over||!coop.runId)return null;
 return {id:coop.runId,date:coopResultDate(),map:mapId,cleared:coop.cleared||0,wave,lives,won:lives>0&&wave>=campaignLimit(),treasury:coop.treasury,tactical:typeof guideRecap==='function'?guideRecap():null,players:coop.players.map(p=>({slot:p.slot,name:p.name,damage:p.damage||0,kills:p.kills||0,bossKills:p.bossKills||0,spent:p.netSpent||0,sent:p.goldSent||0,received:p.goldReceived||0,donated:p.goldDonated||0,wallet:p.wallet||0,towers:grid.filter(t=>t&&(t.owner??0)===p.slot).length}))};
}
let coopResultSeen='';
function saveCoopResult(r){if(!r||coopResultSeen===r.id)return;coopResultSeen=r.id;try{const key='aetheris-coop-results-v1',old=coopLocalGet(key)||[];coopLocalPut(key,[r,...old.filter(x=>x.id!==r.id)].slice(0,30))}catch{}}
function coopTeamTable(root,players,final=false){
 const table=document.createElement('table');table.className='econ-table';const head=table.createTHead().insertRow();for(const name of ['Player','Damage','Kills','Bosses','Structures','Net spent','Sent','Received','Wallet']){const cell=document.createElement('th');cell.textContent=name;head.append(cell)}
 for(const p of players){const tr=table.createTBody().insertRow();for(const value of [p.name,Math.round(p.damage||0).toLocaleString(),p.kills||0,p.bossKills||0,p.towers??grid.filter(t=>t&&(t.owner??0)===p.slot).length,Math.round(p.spent??p.netSpent??0),p.sent??p.goldSent??0,p.received??p.goldReceived??0,p.wallet||0])tr.insertCell().textContent=value}
 root.append(table);
}
function initTeamCommand(){
 const button=document.createElement('button');button.type='button';button.className='field-button';button.id='teamCommandOpen';button.textContent='Team';button.hidden=true;$('toolInspect').after(button);
 const d=document.createElement('dialog');d.id='teamCommandDialog';d.className='economy-dashboard';d.innerHTML='<header><h2>Team command</h2><button class="action" type="button">Close</button></header><div id="teamSummary"></div><section id="teamFund"><label>Recipient <select id="teamRecipient" class="action"></select></label><label>Gold <input id="teamAmount" type="number" min="1" step="1" value="100"></label><div class="qol-actions"><button class="action" id="teamSend">Send gold</button><button class="action" id="teamAsk">Request gold</button><button class="action" id="teamCancel">Cancel request</button></div><div id="teamRequests"></div></section><div id="teamStats" style="overflow:auto"></div>';
 document.body.append(d);d.querySelector('header button').onclick=()=>d.close();button.onclick=()=>{refreshTeamCommand(true);d.showModal()};const recipient=()=>Number($('teamRecipient').value),amount=()=>Number($('teamAmount').value);
 $('teamSend').onclick=()=>coopTeamAction('coop-transfer',recipient(),amount());$('teamAsk').onclick=()=>coopTeamAction('coop-request-gold',recipient(),amount());$('teamCancel').onclick=()=>coopTeamAction('coop-cancel-request');$('teamRecipient').onchange=()=>refreshTeamCommand(true);
}
function refreshTeamCommand(force=false){
 const b=$('teamCommandOpen'),d=$('teamCommandDialog');if(!b||!d)return;b.hidden=!coopActive();if(!coopActive())return;const incoming=coop.players.filter(p=>p.connected&&p.goldRequest?.to===coop.slot).length;b.textContent=incoming?'Team ('+incoming+' gold request'+(incoming===1?'':'s')+')':'Team';
 const result=coopResultRecord();if(result){const unseen=coopResultSeen!==result.id;saveCoopResult(result);if(unseen&&!document.querySelector('dialog[open]')){refreshTeamCommand(true);d.showModal()}}
 if(!force&&!d.open)return;
 const me=coopPlayer(coop.slot),fund=coopCanFund(coop.slot),select=$('teamRecipient'),ids=coop.players.filter(p=>p.connected&&p.slot!==coop.slot).map(p=>p.slot);if(coop.settings.economy==='hybrid')ids.push(-1);
 const previous=select.value;if(JSON.stringify(ids.map(String))!==JSON.stringify([...select.options].map(o=>o.value))){select.replaceChildren();for(const id of ids){const o=document.createElement('option');o.value=id;o.textContent=id===-1?'Team treasury':coopName(id);select.append(o)}if(ids.map(String).includes(previous))select.value=previous}
 $('teamSummary').textContent=result?(result.won?'Victory':'Battle ended')+' · '+result.cleared+' waves cleared · '+result.lives+' lives remaining':coop.settings.economy==='shared'?'Shared treasury: '+coop.treasury+'G · Everyone already draws from the same pool.':'Your wallet: '+(me?.wallet||0)+'G'+(coop.settings.economy==='hybrid'?' · Treasury: '+coop.treasury+'G':'');
 $('teamFund').hidden=!fund;$('teamSend').disabled=!fund||!ids.length;$('teamAsk').disabled=!fund||!ids.length||Number(select.value)===-1;$('teamCancel').disabled=!me?.goldRequest;
 const requests=$('teamRequests'),sig=JSON.stringify(coop.players.map(p=>[p.slot,p.goldRequest,p.connected,me?.wallet]));if(requests.dataset.sig!==sig){requests.dataset.sig=sig;requests.replaceChildren();for(const p of coop.players){const r=p.goldRequest;if(!r||!p.connected)continue;const line=document.createElement('div');line.className='detail';line.textContent=p.name+' requests '+r.amount+'G from '+coopName(r.to);if(r.to===coop.slot&&p.slot!==coop.slot){const pay=document.createElement('button');pay.className='action';pay.textContent='Send '+Math.min(r.amount,me?.wallet||0)+'G';pay.disabled=!(me?.wallet>0);pay.onclick=()=>coopTeamAction('coop-transfer',p.slot,Math.min(r.amount,coopPlayer(coop.slot)?.wallet||0));line.append(pay)}requests.append(line)}}
 const statsRoot=$('teamStats'),statsSig=JSON.stringify(result||coop.players.map(p=>[p.name,Math.floor(p.damage),p.kills,p.bossKills,p.netSpent,p.goldSent,p.goldReceived,p.wallet,grid.filter(t=>t&&(t.owner??0)===p.slot).length]));if(statsRoot.dataset.sig!==statsSig){statsRoot.dataset.sig=statsSig;statsRoot.replaceChildren();coopTeamTable(statsRoot,result?.players||coop.players,!!result);if(result&&typeof renderDeathRecap==='function')renderDeathRecap(statsRoot,result.tactical,!result.lives)}
}
