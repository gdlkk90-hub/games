const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({console,Math});
const run=s=>vm.runInContext(s,ctx);
for(const m of read('index.html').matchAll(/<script[^>]*src="(assets\/stats\/[^"?]+)[^"]*"/g))run(read(m[1]));
run(read('js/abyss-adaptation.js'));
run(`const mixes=[
 {power:{physical:100},total:{damage:100,air:5,control:0,area:20}},
 {power:{magic:100},total:{damage:100,air:0,control:50,area:70}},
 {power:{fire:100},total:{damage:100,air:10,control:0,area:80}},
 {power:{ice:100},total:{damage:100,air:40,control:100,area:10}},
 {power:{shock:50,physical:50},total:{damage:100,air:70,control:40,area:50}},
 {power:{nature:25,water:25,physical:25,poison:25},total:{damage:100,air:35,control:50,area:50}}];
 const baseKeys=Object.keys(enemyStats).filter(k=>enemyStats[k].family&&!enemyStats[k].boss&&!enemyStats[k].flying);
 let cases=0,adapted=0;
 for(let seed=0;seed<30;seed++)for(const mix of mixes)for(const allowAir of [false,true])for(const stage of [1,2,3]){
 const counts={};for(let j=0;j<40;j++){const k=baseKeys[(j*7+seed*3)%baseKeys.length];counts[k]=(counts[k]||0)+1}counts['golem-boss']=1;
 const p=adaptivePlan(counts,enemyStats,{...mix,stage,history:{families:{golem:.18,treant:.12},variants:{'golem-frost':.16}}},allowAir);let count=0,hp=0,threat=0,origHP=0,origThreat=0,air=0;
 for(const [k,v] of Object.entries(p.counts)){if(!Number.isInteger(v)||v<1)throw Error('invalid count');const d=enemyStats[k];count+=v;if(d.boss)continue;hp+=d.baseHP*v;threat+=adaptiveThreat(d)*v;if(d.flying)air+=v}
 for(const [k,v] of Object.entries(counts)){const d=enemyStats[k];if(!d.boss){origHP+=d.baseHP*v;origThreat+=adaptiveThreat(d)*v}}
 if(count!==41||p.counts['golem-boss']!==1||p.changes>10||hp>origHP*1.10+1e-8||threat>origThreat*1.10+1e-8||air>(allowAir&&stage===3?4:0))throw Error('adaptive bound failure '+JSON.stringify(p));
 if(p.changes)adapted++;cases++;
 }
`);
assert.strictEqual(run('cases'),1080);assert(run('adapted')>0);
console.log('PASS '+run('cases')+' real-roster adaptive stress cases; '+run('adapted')+' produced substitutions; count, boss, flying and threat bounds preserved');
