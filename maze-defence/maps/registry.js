// Shared map API. Maps register their own layout factories before js/data.js.
const mapFactories=Object.create(null);
function registerMap(id,size,factory){mapFactories[id]={size,factory}}
function mapLane(entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation){return {entry,exit,color,spawn,keep,shortSpawn,shortKeep,direction,rotation}}
function centralTiles(n){const m=Math.floor(n/2);return new Set(Array.from({length:9},(_,i)=>(m-1+Math.floor(i/3))*n+m-1+i%3))}
const mapParams=new URLSearchParams(location.search);
