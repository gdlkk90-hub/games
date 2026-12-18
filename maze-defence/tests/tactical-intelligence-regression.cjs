const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),ctx=vm.createContext({console,Math});
const run=s=>vm.runInContext(s,ctx);
run(read('js/tactical-intelligence.js'));run(read('js/abyss-adaptation.js'));run(read('js/target-priority.js'));run(read('js/tactical-guide.js'));run(read('multiplayer/protocol.js'));
run(`let battleRecord={},guest=false,versus=false,wave=35,fxTime=0;function mpGuest(){return guest}
const species={a:{name:'A',family:'knight',baseHP:50,movementSpeed:.7,leak:1,armor:.1,magicResistance:.1},b:{name:'B',family:'golem',baseHP:52,movementSpeed:.7,leak:1,armor:.1,magicResistance:.1},armored:{name:'Armoured',family:'knight',baseHP:50,movementSpeed:.7,leak:1,armor:.6,magicResistance:.1},fly:{name:'Flyer',family:'bat',baseHP:40,movementSpeed:1.1,leak:1,flying:true,armor:.05,magicResistance:.1}};
function enemyPathLength(){return 10}function airborne(e){return e.flying&&!e.grounded}function enemy(kind,hp=50,progress=0){return {kind,hp,max:50,progress,x:progress*10,y:0,waveOrigin:wave,flying:species[kind].flying}}
for(let i=0;i<5;i++){const e=enemy('b',50,0);fxTime=i;tacticalSpawn(e);e.progress=10;e.hp=40;fxTime=i+20;tacticalOutcome(e,true,1);tacticalOutcome(e,true,1)}
for(let i=0;i<5;i++){const e=enemy('a',50,0);tacticalSpawn(e);e.hp=0;e.progress=2;fxTime+=2;tacticalOutcome(e)}
tacticalCompleteWave(wave);const hist=tacticalHistoryProfile(battleRecord.tactical,species);
const power={physical:100},total={damage:100,air:0,control:0,area:0};
`);
assert.strictEqual(run('battleRecord.tactical.livesLost'),5);assert.strictEqual(run('battleRecord.tactical.leaks.b.count'),5);assert.strictEqual(run('hist.waves'),1);assert(run('hist.families.golem>hist.families.knight'));
assert.strictEqual(run("adaptivePlan({a:20},species,{power,total,stage:1,history:hist},true).counts.fly"),undefined);
assert(run("adaptivePlan({a:20},species,{power,total,stage:3,history:hist},false).changes")<=5);
assert(run("adaptivePlan({a:20}, {a:species.a,b:species.b}, {power,total,stage:3,history:hist},false).counts.b")>0);
assert.strictEqual(run("adaptivePlan({a:20},{a:species.a,b:species.b},{power,total,stage:1,history:hist},false).changes"),0);
run(`let x=enemy('a',50,5),y=enemy('armored',50,4),z=enemy('fly',50,3);x.poison={value:20,ttl:3};x.burn={value:15,ttl:2};x.slow={value:.3,ttl:2};let targets=[x,y,z];function first(mode,d={},a=targets){return a.slice().sort(priorityComparator({type:'arrow',targetPriority:mode},0,0,d,a))[0].kind}`);
assert.strictEqual(run("first('highArmor')"),'armored');assert.strictEqual(run("first('lowArmor')"),'fly');assert.strictEqual(run("first('unpoisoned')"),'armored');assert.strictEqual(run("first('unburned')"),'armored');assert.strictEqual(run("first('unslowed')"),'armored');assert.strictEqual(run("first('unbound')"),'fly');assert.strictEqual(run("first('smart',{poison:[10,3]})"),'armored');
assert.strictEqual(run("priorityComparator({type:'flame',targetPriority:'smart',solarTarget:z},0,0,{solarRamp:true},targets)(z,x)<0"),true);
assert.strictEqual(run("mpCommandValid({id:1,tile:0,action:'priority',priority:'smart'},10,{})"),true);
assert.strictEqual(run("counterRecommendations({fly:10},species)[0].title"),'Air coverage');
assert(run("counterRecommendations({armored:10},species).some(x=>x.title==='Armoured enemies')"));
console.log('PASS rolling completed-wave history, bounded historical counters, floor-stage gates, measured leak recap, smart status/armour targeting, protocol and counter advice');
