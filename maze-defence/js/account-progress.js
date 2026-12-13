// One private account-wide casual save. Legacy per-device snapshots remain recoverable.
const accountProgressKey='aetheris-account-progress-base-v1',accountRecoveryKey='aetheris-account-progress-recovery-v1';
let accountProgressJob=null,accountProgressAgain=false,accountProgressState='idle',accountProgressMessage='',accountProgressChoice=null;
function accountProgressSnapshot(){const p=profileLocalInit();profileLocalProgress(p);return guestValidateFull(guestFullBackup(p))}
function accountProgressCanonical(x){if(Array.isArray(x))return x.map(accountProgressCanonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,accountProgressCanonical(x[k])]));return x}
async function accountProgressHash(b){const bytes=new TextEncoder().encode(JSON.stringify(accountProgressCanonical(b)));const digest=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')}
function accountProgressMeaningful(b){const a=b.abyss,p=b.progress;return !!(a.runes.length||a.shards||a.runeDust||a.unlocked>1||a.runs.length||Object.values(a.chests||{}).some(Boolean)||Object.keys(a.coopMedals||{}).length||a.ascension||b.records.length||Object.keys(b.saves).length||Object.values(p.stats||{}).some(n=>Number(n)>0)||Object.keys(p.medals||{}).length)}
function accountProgressStatus(state,message){accountProgressState=state;accountProgressMessage=message;const bar=$('accountBarStatus');if(bar&&accountUser)bar.textContent=message;const el=$('accountProgressStatus');if(el)el.textContent=message;const controls=$('accountProgressConflict');if(controls)controls.hidden=state!=='conflict'}
function accountProgressMark(uid,revision,hash){if(!casualWrite(accountProgressKey,{uid,revision,hash}))throw Error('Browser storage unavailable')}
async function accountProgressRead(uid){const {data,error}=await accountClient.from('aetheris_account_progress').select('revision,snapshot,updated_at').eq('user_id',uid).maybeSingle();if(error)throw error;return data}
async function accountProgressLegacy(uid){const {data,error}=await accountClient.from('aetheris_casual_progress').select('snapshot,updated_at').eq('user_id',uid).order('updated_at',{ascending:false}).limit(20);if(error)throw error;for(const row of data||[]){try{const b=guestValidateFull(row.snapshot?.backup);if(accountProgressMeaningful(b))return b}catch{}}return null}
async function accountProgressWrite(uid,b,revision){if(accountUser?.id!==uid)throw Error('Account changed');if(new TextEncoder().encode(JSON.stringify(b)).length>1900000)throw Error('Account save exceeds the storage limit. Local progress is safe.');const table=accountClient.from('aetheris_account_progress');const request=revision===null?table.insert({user_id:uid,revision:1,snapshot:b}):table.update({revision:revision+1,snapshot:b}).eq('user_id',uid).eq('revision',revision);const {data,error}=await request.select('revision').maybeSingle();if(error){if(error.code==='23505'||error.message?.includes('revision conflict'))return null;throw error}return data?.revision??null}
function accountProgressRecover(b,uid){if(!accountProgressMeaningful(b))return;const all=casualStorage(accountRecoveryKey,[]);all.unshift({uid,date:new Date().toISOString(),backup:b});if(!casualWrite(accountRecoveryKey,all.slice(0,2)))throw Error('Unable to preserve local recovery copy. No progress was replaced.')}
function accountProgressApply(b,uid,revision,hash,local,keepRecovery=false){if(!lobbyVisible||accountUser?.id!==uid)throw Error('Return to the main menu to load account progress');guestValidateFull(b);if(keepRecovery)accountProgressRecover(local,uid);const entries=[[abyssKey,b.abyss],[profileLocalKey,b.progress],[recordKey,b.records],[runSaveKey,b.saves],[accountProgressKey,{uid,revision,hash}]],before=entries.map(([k])=>[k,localStorage.getItem(k)]);try{for(const [k,v] of entries)localStorage.setItem(k,JSON.stringify(v))}catch(e){for(const [k,v] of before)try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}throw Error('Local restore failed; previous progress preserved where possible.')}location.reload()}
function accountProgressConflict(uid,row,hash){accountProgressChoice={uid,revision:row?.revision??null,hash};accountProgressStatus('conflict','Cloud and device progress differ. Open Progress to choose which copy to keep. Both are preserved.')}
async function accountProgressCycle(uid,choice){
 if(accountUser?.id!==uid||!accountClient)return;
 accountProgressStatus('syncing','Syncing account progress…');
 let row=await accountProgressRead(uid);if(accountUser?.id!==uid)return;
 let local=accountProgressSnapshot(),hash=await accountProgressHash(local),base=casualStorage(accountProgressKey,null);
 if(accountUser?.id!==uid)return;
 if(!row){
  const legacy=await accountProgressLegacy(uid);if(accountUser?.id!==uid)return;
  if(legacy){await accountProgressWrite(uid,legacy,null);row=await accountProgressRead(uid);if(!row)throw Error('Account save initialization failed')}
  else{
   if(base?.uid&&base.uid!==uid&&accountProgressMeaningful(local)&&choice!=='local'){accountProgressConflict(uid,null,hash);return}
   const rev=await accountProgressWrite(uid,local,null);if(rev===null){accountProgressAgain=true;return}
   if(accountUser?.id!==uid)return;accountProgressMark(uid,rev,hash);accountProgressStatus('ready','Account progress synced');return
  }
 }
 const remote=guestValidateFull(row.snapshot);remote.abyss.chests=progressChestCounts(remote.abyss.chests);remote.abyss.runeDust??=0;remote.abyss.loadouts??=[];remote.abyss.favorites??=[];remote.abyss.coopMedals??={};remote.abyss.coopClaims??={};remote.abyss.ascension??=0;const remoteHash=await accountProgressHash(remote);
 if(accountUser?.id!==uid)return;
 if(choice){const c=accountProgressChoice;if(!c||c.uid!==uid||c.revision!==row.revision||c.hash!==hash){accountProgressConflict(uid,row,hash);return}}
 if(hash===remoteHash){accountProgressMark(uid,row.revision,hash);accountProgressChoice=null;accountProgressStatus('ready','Account progress synced');return}
 const clean=base?.uid===uid&&base.hash===hash,cloudUnchanged=base?.uid===uid&&base.revision===row.revision;
 if(choice==='cloud'||(!choice&&(clean||!accountProgressMeaningful(local)))){
  if(!lobbyVisible){accountProgressStatus('pending','Newer account progress available. Return to menu to sync.');return}
  const current=accountProgressSnapshot();if(await accountProgressHash(current)!==hash||JSON.stringify(accountProgressCanonical(accountProgressSnapshot()))!==JSON.stringify(accountProgressCanonical(current))){accountProgressAgain=true;return}
  if(accountUser?.id!==uid)return;
  accountProgressApply(remote,uid,row.revision,remoteHash,current,choice==='cloud');return
 }
 if(choice==='local'||(!choice&&cloudUnchanged&&base?.uid===uid)){
  if(choice==='local')accountProgressRecover(remote,uid);
  const rev=await accountProgressWrite(uid,local,row.revision);if(rev===null){accountProgressAgain=true;return}
  if(accountUser?.id!==uid)return;accountProgressMark(uid,rev,hash);accountProgressChoice=null;accountProgressStatus('ready','Account progress synced');return
 }
 accountProgressConflict(uid,row,hash)
}
function accountProgressSync(choice){if(!accountUser||!accountClient)return Promise.resolve();if(accountProgressJob){if(choice)return accountProgressJob.then(()=>accountProgressSync(choice));accountProgressAgain=true;return accountProgressJob}const uid=accountUser.id;accountProgressJob=accountProgressCycle(uid,choice).catch(e=>{if(accountUser?.id===uid)accountProgressStatus('error','Account sync pending: '+(e.message||'Connection unavailable')+'. Local progress is safe.')}).finally(()=>{accountProgressJob=null;if(accountProgressAgain){accountProgressAgain=false;if(accountUser)void accountProgressSync()}});return accountProgressJob}
function accountProgressControls(root){if(!accountUser)return;const box=profileNode('div',null,root,'profile-view');profileNode('small',accountProgressMessage||'Account progress syncs automatically.',box).id='accountProgressStatus';const refresh=profileNode('button','Sync account now',box);refresh.type='button';refresh.onclick=()=>accountProgressSync();const conflict=profileNode('div',null,root,'profile-view');conflict.id='accountProgressConflict';conflict.hidden=accountProgressState!=='conflict';const cloud=profileNode('button','Use cloud progress',conflict);cloud.type='button';cloud.disabled=!lobbyVisible;cloud.onclick=()=>{if(confirm('Load the account save onto this device? A local recovery copy is kept.'))void accountProgressSync('cloud')};const local=profileNode('button','Keep this device',conflict);local.type='button';local.disabled=!lobbyVisible;local.onclick=()=>{if(confirm('Replace the account save with this device’s progress? Other devices will receive this version. A recovery copy of the old account save is kept.'))void accountProgressSync('local')};const backups=casualStorage(accountRecoveryKey,[]).filter(x=>x.uid===accountUser.id);if(backups.length){const recovery=profileNode('button','Export recovery backup',box);recovery.type='button';recovery.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(backups,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='aetheris-recovery.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}}
window.addEventListener('focus',()=>{if(lobbyVisible&&accountUser)void accountProgressSync()});window.addEventListener('online',()=>{if(accountUser)void accountProgressSync()});
