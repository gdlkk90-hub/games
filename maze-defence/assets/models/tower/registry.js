const towerModels=Object.create(null);
function modelKey(type,tier,branch){return type+':'+tier+':'+(tier===3?branch:0)}
