// Pure protocol helpers: room codes encode the map and difficulty so a guest loads the right board.
const MP_PROTOCOL=1,MP_MAPS=['crossroads','citadel','labyrinth','siege'],MP_DIFFICULTIES=['easy','normal','hard','nightmare'];
const MP_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function mpRoomCode(map,diff,rng=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296){
 return String(MP_MAPS.indexOf(map)+1)+String(MP_DIFFICULTIES.indexOf(diff)+1)+Array.from({length:6},()=>MP_ALPHABET[Math.floor(rng()*MP_ALPHABET.length)]).join('');
}
function mpDecodeRoom(input){const code=String(input||'').trim().toUpperCase().replace(/[-\s]/g,'');if(!/^[1-4][1-4][A-HJ-NP-Z2-9]{6}$/.test(code))return null;return {code,map:MP_MAPS[Number(code[0])-1],difficulty:MP_DIFFICULTIES[Number(code[1])-1]}}
function mpPeerId(code){return 'maze-defence-v4-'+code.toLowerCase()}
function mpCommandValid(c,size,defs){return !!c&&typeof c==='object'&&Number.isSafeInteger(c.id)&&c.id>0&&Number.isInteger(c.tile)&&c.tile>=0&&c.tile<size&&['build','upgrade','sell','repair'].includes(c.action)&&(c.action!=='build'||typeof c.kind==='string'&&Object.hasOwn(defs,c.kind))&&(c.action!=='upgrade'||[0,1].includes(c.branch))}
function mpCleanEnemy(e,id){const o={id};for(const [k,v] of Object.entries(e)){if(k==='path'||k==='plagueSource'||k==='_networkId')continue;if(v===null||typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'||typeof v==='string')o[k]=v;else if(v&&['burn','poison','slow','corrode'].includes(k))o[k]={value:v.value,ttl:v.ttl,pierce:v.pierce||0}}return o}
function mpWireSnapshotValid(v,prev,map,size){return !!v&&v.type==='state'&&v.protocol===MP_PROTOCOL&&v.map===map&&Number.isSafeInteger(v.seq)&&v.seq>prev&&Array.isArray(v.buildings)&&v.buildings.length<=size&&Array.isArray(v.enemies)&&v.enemies.length<=250&&Array.isArray(v.fallen)&&v.fallen.length<=100&&Array.isArray(v.routes)&&Array.isArray(v.runes)&&Array.isArray(v.trials)&&Number.isFinite(v.time)&&Number.isFinite(v.gold)&&Number.isFinite(v.lives)&&Number.isInteger(v.wave)}
