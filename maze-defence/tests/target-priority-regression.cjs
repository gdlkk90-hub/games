const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),ctx=vm.createContext({console,Math});
const run=s=>vm.runInContext(s,ctx);
run(read('js/target-priority.js'));
run(read('multiplayer/protocol.js'));
run(`let guest=false,team=false,active=true,over=false,pendingBlessing=false,versus=false,allowed=true,selected=0,coop={slot:0,started:true,settings:{ownership:'personal'},players:[{slot:0,connected:true}]};const species={normal:{},boss:{boss:true}},grid=[{type:'arrow',owner:0},{type:'arrow',owner:1},{type:'ice',aura:true}];function enemyPathLength(e){return e.length}function airborne(e){return e.flying&&!e.grounded}function stats(t){return {damage:10,auraSlow:t.aura?.4:0}}function mpGuest(){return guest}function mpCanAct(){return true}function coopActive(){return team}function coopPlayer(){return coop.players[0]}function coopCanEdit(slot,t){return slot===t.owner}function vsViewingOpponent(){return false}function vsPrep(){return !active}function challengeCanEdit(){return allowed}
let targets=[{id:'A',kind:'normal',progress:8,length:10,hp:10,x:10,y:0},{id:'B',kind:'boss',progress:12,length:20,hp:100,x:5,y:0},{id:'C',kind:'normal',progress:2,length:10,hp:5,flying:true,x:2,y:0}];function first(mode){return targets.slice().sort(priorityComparator({targetPriority:mode},0,0))[0].id}`);
for(const [mode,expected] of Object.entries({first:'A',last:'B',strongest:'B',weakest:'C',closest:'C',boss:'B',flying:'C',invalid:'A'}))assert.strictEqual(run(`first('${mode}')`),expected);
assert.strictEqual(run("setTargetPriority(0,'boss')"),true);
assert.strictEqual(run("setTargetPriority(2,'boss')"),false);
assert.strictEqual(run("team=true;setTargetPriority(1,'boss')"),false);
assert.strictEqual(run("guest=true;setTargetPriority(0,'last')"),false);
assert.strictEqual(run("mpCommandValid({id:1,tile:0,action:'priority',priority:'boss'},3,{})"),true);
assert.strictEqual(run("mpCommandValid({id:1,tile:0,action:'priority',priority:'bad'},3,{})"),false);
console.log('PASS target priority sorting, fallback, aura exclusion, co-op ownership, guest authority, protocol validation');
