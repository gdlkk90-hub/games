let waveForecastCache=null,remoteWaveForecast=null;
function waveForecastSignature(){
 const comp={};if(wave>=27&&(abyssActive()||coopTrialActive()))for(const [i,t] of grid.entries()){if(!t)continue;const k=[i,t.type,t.tier,t.branch,t.owner,t.masteryStyle].join(':');comp[k]=(comp[k]||0)+1}
 return JSON.stringify([wave,active,over,gameMode,sandboxKind,sandboxCount,mapId,advanced.fog,advancedSeed,advanced.flying,gameOptions.enemyPercent,coopActive()?coop.teamSize:0,advanced.randomMobs,advanced.bossEvery,advanced.randomBoss,gameOptions.randomTrials,abyssBoons,comp,coopActive()?coop.started:false,abyssTier,coopTrialFloor,abyssVariant.kind,challengeKey,typeof battleRecord!=='undefined'?battleRecord?.tactical?.version||0:0]);
}
function waveForecast(){
 if(mpGuest()&&coopActive())return remoteWaveForecast||[];
 if(over)return [];if(advanced.fog)return [];
 const sig=waveForecastSignature();if(waveForecastCache?.sig===sig)return waveForecastCache.rows;
 const rows=[];for(let n=wave+1;n<=Math.min(campaignLimit(),wave+3);n++){
 const base=gameMode==='sandbox'?{[sandboxKind]:sandboxCount}:trialCounts(n,true),plan=gameMode==='sandbox'?{counts:base,note:''}:adaptiveWave(base,n);
 rows.push({n,counts:plan.counts,note:plan.note,added:plan.added||{},trial:waveTrial(n)?.[1]||'',boss:Object.keys(plan.counts).some(k=>species[k]?.boss),flying:Object.keys(plan.counts).some(k=>species[k]?.flying)});
 if(gameMode==='sandbox')break;
 }waveForecastCache={sig,rows};return rows;
}
function renderWaveForecast(){
 const root=$('preview'),title=$('previewTitle');if(!root||!title)return;
 title.textContent=over?'Battle complete':gameMode==='sandbox'?'Sandbox wave':'Next three waves';
 const rows=waveForecast(),sig=JSON.stringify([over,advanced.fog,rows]);if(root.dataset.forecast===sig)return;root.dataset.forecast=sig;root.replaceChildren();
 if(over)return;if(advanced.fog){root.textContent='Enemy composition hidden by fog modifier.';return}
 for(const row of rows){
  const line=document.createElement('details');line.open=row===rows[0]&&(!document.documentElement?.classList?.contains('aetheris-mobile')||row.boss||row.flying);line.style.cssText='min-width:0;flex:1 1 135px;border:1px solid #ffffff20;padding:4px 6px;border-radius:5px';
  const header=document.createElement('summary');header.style.cssText='cursor:pointer;font-weight:600;color:#e7d3ab';header.textContent='Wave '+row.n+' · '+Object.values(row.counts).reduce((n,v)=>n+v,0)+' enemies';line.append(header);
  for(const [on,label,color] of [[row.boss,'BOSS','#f7a257'],[row.flying,'FLYING','#76caff'],[!!row.note,'ADAPTIVE','#d2a5ff']])if(on){const tag=document.createElement('span');tag.textContent=' '+label;tag.style.cssText='color:'+color+';font-size:.85em;margin-left:5px';header.append(tag)}
  const chips=document.createElement('div');chips.style.cssText='display:flex;flex-wrap:wrap;gap:3px;margin-top:4px;max-height:78px;overflow:auto';
  for(const [k,v] of Object.entries(row.counts)){const e=species[k];if(!e)continue;const chip=document.createElement('span');chip.className='chip';chip.textContent=(e.boss?'★ ':e.flying?'▲ ':'')+e.name+' ×'+v;chip.title=e.desc+' · '+enemyStatSummary(k,row.n);if(e.boss||e.flying)chip.style.cssText='border-color:'+(e.boss?'#f7a257':'#76caff')+';color:'+(e.boss?'#f7a257':'#76caff');chips.append(chip)}
  line.append(chips);if(row.trial||row.note){const info=document.createElement('small');info.textContent=[row.trial,row.note].filter(Boolean).join(' · ');line.append(info)}if(row.note){const note=document.createElement('small');note.style.display='block';note.textContent='Projected from current tower composition; locks when sent.';line.append(note)}root.append(line);
 }
}
