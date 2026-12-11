function build(i,k){if(i<0||endpoints.has(i)||grid[i]||gold<defs[k].cost||active||over)return false;grid[i]={type:k,cool:0,angle:0,tier:1,invested:defs[k].cost};const p=findRoutes();if(!p){grid[i]=null;return false}gold-=defs[k].cost;routes=p;return true}
function upgrade(i,branch=0){const t=grid[i];if(active||over||!t||!upgrades[t.type]||(t.tier||1)>=3||gold<upgradeCost(t)||![0,1].includes(branch)||(t.tier===1&&branch!==0))return false;const cost=upgradeCost(t);gold-=cost;t.invested=(t.invested||defs[t.type].cost)+cost;t.tier=(t.tier||1)+1;if(t.tier===3)t.branch=branch;return true}
function sellStructure(i){
 const t=grid[i];if(active||over||!t)return false;
 const oldRoutes=routes;grid[i]=null;const next=findRoutes();
 if(!next){grid[i]=t;routes=oldRoutes;return false}
 gold+=Math.floor((t.invested||defs[t.type].cost)*.7);routes=next;return true
}
function placeSelected(i,k){
 if(active||over){say('Construction is available between waves.',true);return false}
 if(i<0||i>=grid.length||endpoints.has(i)||grid[i]){say('Choose an empty buildable tile.',true);return false}
 if(!defs[k]||gold<defs[k].cost){say('Not enough gold.',true);return false}
 if(!build(i,k)){say('Blocked! Both routes must stay open.',true);return false}
 selected=-1;choice=k;showBuildDock();
 say(defs[k].name+' built. Tap another tile to repeat, or tap Cancel.');hud();return true
}
function interact(e){
 const i=tile(e);
 if(i<0){clearFieldSelection();return}
 if(grid[i]){choice=null;inspect(i);return}
 if(endpoints.has(i)){clearFieldSelection();say('Spawn and keep tiles cannot be built on.',true);return}
 if(active||over){clearFieldSelection();say('Construction is available between waves.',true);return}
 if(choice&&defs[choice]){placeSelected(i,choice);return}
 selected=i;choice=null;showBuildDock();
}
