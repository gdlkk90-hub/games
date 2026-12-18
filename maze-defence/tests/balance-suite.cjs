// Repeatable balance validation. Default: regressions, all recipes and the tower matrix.
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,quick=process.argv.includes('--quick'),output=process.argv.indexOf('--out');
const dir=output>=0?path.resolve(process.argv[output+1]):null;if(dir)fs.mkdirSync(dir,{recursive:true});
function run(file,args=[]){const r=spawnSync(process.execPath,[path.join(root,file),...args],{stdio:'inherit'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1)}
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('-regression.cjs')).sort())run(f);
run('runeword-balance-benchmark.cjs',[...(quick?['--packages']:[]),...(dir?['--json',path.join(dir,'runewords.json')]:[])]);
run('runeword-balance-benchmark.cjs',['--tower-matrix',...(dir?['--json',path.join(dir,'towers.json')]:[])]);
console.log('Aetheris balance suite passed. A passing suite is not evidence of universal campaign viability.');
