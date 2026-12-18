// Shared non-combat building stat template (also used by support structures).
function economicStat(name,cost,color,icon,desc,extra={}){return {...towerStats['wall:1:0'],name,cost,color,icon,desc,element:'physical',...extra}}
