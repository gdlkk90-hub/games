const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),ctx=vm.createContext({console,Math,URLSearchParams,crypto:require('crypto').webcrypto});
const run=s=>vm.runInContext(s,ctx);
run(read('modes/abyss/rune-balance.js'));
const cfg=read('modes/abyss/config.js');run(cfg.split('function abyssRead()')[0]);run('function abyssEquipped(){return []} function abyssCombatActive(){return enabled} function coopTrialActive(){return false} function abyssRuneLevel(r){return r.level||1} function runeLevelAttribute(f){return "damage"}');
run(cfg.slice(cfg.indexOf('function abyssDescribe('),cfg.indexOf('function abyssMergeMaterials(')));
run(cfg.slice(cfg.indexOf('function abyssBonuses('),cfg.indexOf('const abyssLootTable=')));
run(read('modes/abyss/runewords.js'));run(read('modes/abyss/engine.js').split('const abyssBoonPool=')[0]);
run(read('js/runeword-tracking.js'));
run(`let enabled=true,team=false,guest=false,battleRecord={},coop={players:[],slot:0},fxTime=0;
function coopActive(){return team} function mpGuest(){return guest}
function makeRunes(word){return word.seq.map((code,i)=>({id:'r'+i,family:code.split(':')[0],rarity:code.split(':')[1],name:'Test rune '+i,level:1,affixes:[]}))}
function loadOf(runes){return Object.fromEntries(Object.keys(abyssFamilies).map(k=>[k,abyssBonuses(k,runes)]))}
function equip(runes){Object.assign(abyssLoadout,loadOf(runes),{__runes:runes});battleRecord={}}
`);
assert.strictEqual(run(`abyssRunewords.every(w=>{equip(makeRunes(w));const rows=Object.values(wordTrackSnapshot().rows);return rows.filter(r=>r.kind==='Runeword').length===1&&rows[0].name===w.name&&rows[0].effects.length>0&&rows.filter(r=>r.kind==='Rune').length===w.seq.length})`),true);
assert.strictEqual(run(`let w=abyssRunewords.find(w=>w.id==='quickdraw');equip(makeRunes(w));wordTrackActivity({type:'arrow'});battleRecord.wordTracking.rows['0:quickdraw'].attacks`),1);
assert.strictEqual(run(`wordTrackActivity({type:'cannon'});battleRecord.wordTracking.rows['0:quickdraw'].attacks`),1);
assert.strictEqual(run(`let v=abyssRunewords.find(w=>w.id==='venomfang');equip(makeRunes(v));wordTrackDamage({type:'arrow'},{hp:100},100,100,100,{combo:{poisoned:true}});battleRecord.wordTracking.rows['0:venomfang'].damage`),20);
assert.strictEqual(run(`let rs=makeRunes(w);team=true;coop.players=[{slot:0,name:'Host',runes:rs,loadout:loadOf(rs)},{slot:1,name:'Guest',runes:rs,loadout:loadOf(rs)}];battleRecord={};wordTrackActivity({type:'arrow',owner:1});wordTrackSnapshot();battleRecord.wordTracking.rows['1:quickdraw'].attacks===1&&battleRecord.wordTracking.rows['0:quickdraw'].attacks===0`),true);
assert.strictEqual(run(`guest=true;wordTrackActivity({type:'arrow',owner:1});battleRecord.wordTracking.rows['1:quickdraw'].attacks`),1);
assert.strictEqual(run(`guest=false;enabled=false;wordTrackActivity({type:'arrow',owner:1});battleRecord.wordTracking.rows['1:quickdraw'].attacks`),1);
console.log('PASS all 100 named recipes, individual rune rows, family relevance, damage estimate, co-op ownership, guest and disabled-mode guards');
