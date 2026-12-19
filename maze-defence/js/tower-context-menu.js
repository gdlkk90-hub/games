// Click-to-select actions anchored to the battlefield, independent of the build picker.
let towerContextTile=-1,towerContextBranch=false,towerContextSignature='';
function towerContextMenu(){return $('towerContextMenu')}
function hideTowerContext(){towerContextTile=-1;towerContextBranch=false;towerContextSignature='';const menu=towerContextMenu();if(menu)menu.hidden=true}
function selectTowerContext(i){
 if(!grid[i]||vsViewingOpponent()||!mpCanAct())return false;
 clearFieldSelection();selected=i;lastParcel=i;towerContextTile=i;
 $('inspect').textContent='';$('fieldClose').hidden=false;$('fieldHint').textContent='Selected structure';
 const read=$('parcelReadout');if(read){read.hidden=false;read.textContent='Tile '+(i%C+1)+', '+(Math.floor(i/C)+1)}
 if(coopActive()&&coop.started)coopPointAt(i);
 updateTowerContext();return true
}
function towerContextChoices(t){const tier=t.tier||1,up=upgrades[t.type];return up&&tier<3?(tier===1?[up[0]]:up[1]):[]}
function towerContextEditable(t){return fieldToolAllowed()&&fieldToolTarget(t)&&(!mpGuest()||!mp.pending)}
function towerContextUpgrade(branch){
 const i=towerContextTile,t=grid[i];if(!t||!towerContextEditable(t))return;
 if(t.type==='wall'){beginWallConversion(i);return}
 const choices=towerContextChoices(t);if(!choices.length||gold<upgradeCost(t))return;
 if(choices.length>1&&branch===undefined){towerContextBranch=true;updateTowerContext();return}
 const b=branch??0;if(!choices[b])return;
 if(mpGuest()){mpCommand('upgrade',i,{branch:b});return}
 if(upgrade(i,b)){towerContextBranch=false;recalcSupport();hud();say(stats(grid[i]).name+' upgraded!');updateTowerContext()}
 else say('Cannot upgrade now.',true)
}
function towerContextSell(){
 const i=towerContextTile,t=grid[i];if(!t||!towerContextEditable(t))return;
 if(mpGuest()){mpCommand('sell',i);return}
 const refund=sellRefund(t),name=stats(t).name;
 if(sellStructure(i)){clearFieldSelection();recalcSupport();hud();say(name+' sold. +'+refund+'G')}
 else say('Cannot sell now.',true)
}
function towerContextPosition(x,y,w,h,fieldW,fieldH,gap=10){
 const margin=5,left=x+gap+w<=fieldW-margin?x+gap:x-gap-w;
 return [Math.max(margin,Math.min(left,fieldW-w-margin)),Math.max(margin,Math.min(y-h/2,fieldH-h-margin))]
}
function updateTowerContext(){
 if(towerContextTile<0)return;
 const i=towerContextTile,t=grid[i],menu=towerContextMenu();
 if(!menu)return;
 if(!t||selected!==i||!$('buildDock').hidden||!$('inspect').hidden||fieldMultiMode||wallConvertTile>=0||over||lobbyVisible||vsViewingOpponent()){hideTowerContext();return}
 const choices=towerContextChoices(t),editable=towerContextEditable(t),wall=t.type==='wall',cost=choices.length?upgradeCost(t):0,refund=sellRefund(t),name=stats(t).name;
 if(choices.length!==2)towerContextBranch=false;
 const signature=JSON.stringify([name,t.tier,choices.map(c=>c.name),cost,refund,editable,gold>=cost,towerContextBranch]);
 if(signature!==towerContextSignature){
  towerContextSignature=signature;menu.replaceChildren();
  const button=(label,fn,disabled=false,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.className=cls;b.onclick=fn;return b};
  const head=document.createElement('div');head.className='tower-context-head';const label=document.createElement('strong');label.textContent=name;head.append(label,button('×',()=>clearFieldSelection(),false,'tower-context-close'));head.lastChild.setAttribute('aria-label','Close tower actions');menu.append(head);
  const row=document.createElement('div');row.className='tower-context-actions';
  if(towerContextBranch){
   for(let b=0;b<choices.length;b++)row.append(button(choices[b].name+' · '+cost+'G',()=>towerContextUpgrade(b),!editable||gold<cost,'tower-context-up'));
   row.append(button('Back',()=>{towerContextBranch=false;updateTowerContext()}));
  }else{
   if(wall||choices.length)row.append(button(wall?'↑ Upgrade':('↑ Upgrade · '+cost+'G'),()=>towerContextUpgrade(),!editable||(!wall&&gold<cost),'tower-context-up'));
   row.append(button('− Sell · +'+refund+'G',towerContextSell,!editable,'tower-context-sell'));
   row.append(button('Details',()=>{hideTowerContext();inspect(i)},false,'tower-context-details'));
  }
  menu.append(row)
 }
 const rect=canvas.getBoundingClientRect(),field=$('battlefield').getBoundingClientRect();
 const [wx,wy]=center(i),[px,py]=view==='iso'?P(wx,wy,0):[FX+wx*FS,FY+wy*FS];
 const x=rect.left-field.left+(IW/2+cam.x+(px-IW/2)*cam.zoom)*rect.width/IW;
 const y=rect.top-field.top+(IH/2+cam.y+(py-IH/2)*cam.zoom)*rect.height/IH;
 if(!rect.width||!rect.height||x<0||x>field.width||y<0||y>field.height){menu.hidden=true;return}
 menu.hidden=false;
 const gap=Math.max(10,Math.min(50,S*(view==='iso'?SX:FS)*cam.zoom*rect.width/IW*.7));
 const [left,top]=towerContextPosition(x,y,menu.offsetWidth,menu.offsetHeight,field.width,field.height,gap);
 menu.style.left=left+'px';menu.style.top=top+'px';
}
