const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),ctx=vm.createContext({console,Math,Date});const run=s=>vm.runInContext(s,ctx);
run(read('js/abyss-adaptation.js'));
run(`let abyssTier=5,coopTrialFloor=5,solo=true,trial=false,finite=false,versus=false,guest=false,over=false,wave=30,mapId='triad',lives=20,grid=[],coop={slot:0,started:true,runId:'test',settings:{economy:'hybrid'},treasury:100,players:[{slot:0,name:'A',wallet:500,connected:true},{slot:1,name:'B',wallet:200,connected:true}]};
function abyssActive(){return solo}function coopTrialActive(){return trial}function abyssVariantFinite(){return finite}function mpGuest(){return guest}function mpCanAct(){return true}function coopPlayer(s){return coop.players.find(p=>p.slot===s)}function coopRefreshGold(){}function hud(){}function mpBroadcast(){}function campaignLimit(){return 50}
const roster={basic:{family:'knight',baseHP:50,movementSpeed:.7,leak:1,armor:.1,magicResistance:.1},heavy:{family:'knight',baseHP:55,movementSpeed:.7,leak:1,armor:.6,magicResistance:.1},magic:{family:'knight',baseHP:50,movementSpeed:.7,leak:1,armor:.1,magicResistance:.6},fly:{family:'bat',baseHP:45,movementSpeed:.8,leak:1,flying:true,armor:.2,magicResistance:.2},boss:{boss:true,baseHP:900,leak:4,movementSpeed:.5}};
const sample={basic:20,boss:1},phys={power:{physical:100},total:{damage:100,air:0,control:0,area:0}},magic={power:{magic:100},total:{damage:100,air:100,control:0,area:0}};`);
assert.strictEqual(run('adaptiveEnabled(30)'),false);assert.strictEqual(run('adaptiveEnabled(31)'),true);
assert.strictEqual(run('abyssTier=4;adaptiveEnabled(40)'),false);assert.strictEqual(run('solo=false;trial=true;adaptiveEnabled(31)'),true);assert.strictEqual(run('finite=true;adaptiveEnabled(40)'),false);
assert.strictEqual(run('adaptivePlan(sample,roster,phys,false).counts.heavy'),5);assert.strictEqual(run('adaptivePlan(sample,roster,magic,false).counts.magic'),5);
assert.strictEqual(run('adaptivePlan(sample,roster,phys,false).counts.boss'),1);
assert.strictEqual(run('Object.values(adaptivePlan(sample,roster,phys,true).counts).reduce((a,b)=>a+b,0)'),21);
assert.strictEqual(run('adaptivePlan(sample,roster,phys,false).counts.fly'),undefined);
assert.strictEqual(run('JSON.stringify(adaptivePlan(sample,roster,phys,true))===JSON.stringify(adaptivePlan(sample,roster,phys,true))'),true);
assert.strictEqual(run('sample.basic'),20);
run(read('js/team-command.js'));
assert.strictEqual(run('coopFundRequest(1,0,150)'),true);assert.strictEqual(run('coop.players[1].wallet'),200);
assert.strictEqual(run('coopShareGold(0,1,100)'),true);assert.strictEqual(run('coop.players[1].goldRequest.amount'),50);assert.strictEqual(run('coopShareGold(0,1,50)'),true);assert.strictEqual(run('coop.players[1].goldRequest'),null);
assert.strictEqual(run('coopShareGold(0,-1,100)'),true);assert.strictEqual(run('coop.treasury'),200);assert.strictEqual(run('coop.players.reduce((n,p)=>n+p.wallet,0)+coop.treasury'),800);
assert.strictEqual(run('coopShareGold(0,1,100000)'),false);assert.strictEqual(run('coopShareGold(0,1,-1)'),false);
assert.strictEqual(run('guest=true;coopShareGold(0,1,1)'),false);assert.strictEqual(run('guest=false;coop.settings.economy="shared";coopFundRequest(1,0,10)'),false);
assert.strictEqual(run('over=true;coop.cleared=30;coopResultRecord().players[0].sent'),250);
console.log('PASS adaptive thresholds, counter direction, substitutions, count/boss/air guarantees, deterministic composition, consensual transfers, gold conservation, requests and final stats');

run(read('js/wave-intelligence.js'));
run(`let active=false,gameMode='campaign',sandboxKind='basic',sandboxCount=3,advanced={fog:false,flying:true},advancedSeed=1,gameOptions={enemyPercent:100,randomTrials:false},abyssBoons={},abyssVariant={kind:'standard'},challengeKey='',species=roster;
function coopActive(){return trial}function trialCounts(n){return n%5===0?{basic:8,boss:1}:n%6===0?{basic:8,fly:1}:{basic:8}}function waveTrial(){return null}function adaptiveWave(counts){return {counts,note:''}}
wave=32;guest=false;over=false;trial=false;solo=false;`);
assert.strictEqual(run('waveForecast().map(r=>r.n).join(",")'),'33,34,35');
assert.strictEqual(run('waveForecast()[2].boss'),true);
assert.strictEqual(run('wave=35;waveForecast()[0].flying'),true);
assert.strictEqual(run('wave=49;waveForecast().length'),1);
assert.strictEqual(run('advanced.fog=true;waveForecast().length'),0);
assert.strictEqual(run('advanced.fog=false;guest=true;trial=true;remoteWaveForecast=[{n:99,counts:{basic:2}}];waveForecast()[0].n'),99);
console.log('PASS next-three preview, campaign boundary, boss/flying badges, fog, host-authoritative co-op preview');
