const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),ctx=vm.createContext({console,Math});
const run=s=>vm.runInContext(s,ctx);
run(read('modes/abyss/runewords.js'));
const cfg=read('modes/abyss/config.js');run(cfg.slice(cfg.indexOf('function abyssRarityLimit('),cfg.indexOf('abyssProfile.equipped=abyssEquipped().map')));
run(`let abyssProfile={runes:[],equipped:[]},saveOK=true;function abyssSave(){return saveOK}
const byId=id=>abyssRunewords.find(w=>w.id===id);
function packageOf(ids,fill=false){const seq=ids.flatMap(id=>byId(id).seq);if(fill)seq.push('arrow:Common');return seq.map((code,i)=>{const [family,rarity]=code.split(':');return {id:'r'+i,family,rarity}})}
function inventory(ids,fill=false){abyssProfile={runes:packageOf(ids,fill),equipped:[]};saveOK=true}
function close(a,b){return Math.abs(a-b)<1e-8}
`);
for(const [ids,fill,key] of [
 [['quickdraw','venomfang','bloodletting'],false,'2+2+2'],
 [['executionersoath','siegebreaker'],false,'3+3'],
 [['deathmarch','firstvolley'],false,'2+4'],
 [['ironlegion'],true,'1+5']
])assert.strictEqual(run(`abyssWordPackage(packageOf(${JSON.stringify(ids)},${fill})).key`),key);
assert.strictEqual(run(`abyssWordPackage(packageOf(['judgementday']))`),null);
assert.strictEqual(run(`abyssWordPackage(packageOf(['quickdraw','venomfang']))`),null);
assert.strictEqual(run(`abyssWordPackage(packageOf(['ironlegion']))`),null);
assert.strictEqual(run(`let p=packageOf(['quickdraw','venomfang','bloodletting']);p[5].id=p[0].id;abyssWordPackage(p)`),null);
assert.strictEqual(run(`let q=packageOf(['judgementday']);q[4].rarity='Legendary';abyssWordPackage(q)`),null);
assert.strictEqual(run(`let r=packageOf(['quickdraw','venomfang','bloodletting']);close(abyssWordBonus('arrow',r).haste,byId('quickdraw').bonus.arrow.haste+abyssPackageBalance['2+2+2'].haste)&&close(abyssWordBonus('arrow',r).damage,abyssPackageBalance['2+2+2'].damage)&&Object.keys(abyssWordBonus('water',r)).length===0`),true);
assert.strictEqual(run(`let a=packageOf(['conductiverain','entanglingflame','frostbite']);close(abyssWordBonus('flamejet',a).damage,abyssPackageBalance['2+2+2'].damage)&&!abyssWordBonus('burning',a).damage`),true);
assert.strictEqual(run(`let b=packageOf(['skyhook','skywarden','watchtower']);close(abyssWordBonus('shackle',b).ground,.2+.12+abyssPackageBalance['2+2+2'].ground)&&!abyssWordBonus('shackle',b).haste`),true);
assert.strictEqual(run(`let g=packageOf(['goldenroad','foundations','goldenvault']);close(abyssWordBonus('prosperity',g).marketIncome,.14)&&!abyssWordBonus('prosperity',g).damage`),true);
// Sequential auto assembly retains existing exact words, uses distinct copies, and persists.
assert.strictEqual(run(`inventory(['quickdraw','venomfang','bloodletting']);abyssAssembleWord(byId('quickdraw'))&&abyssAssembleWord(byId('venomfang'))&&abyssAssembleWord(byId('bloodletting'))&&abyssEquipped().length===6&&abyssMatchWords(abyssEquipped()).map(x=>x.word.id).join(',')==='quickdraw,venomfang,bloodletting'`),true);
assert.strictEqual(run(`abyssAssembleWord(byId('quickdraw'))`),false);
assert.strictEqual(run(`inventory(['executionersoath','siegebreaker']);abyssAssembleWord(byId('executionersoath'))&&abyssAssembleWord(byId('siegebreaker'))&&abyssWordPackage(abyssEquipped()).key==='3+3'`),true);
assert.strictEqual(run(`inventory(['deathmarch','firstvolley']);abyssAssembleWord(byId('deathmarch'))&&abyssAssembleWord(byId('firstvolley'))&&abyssWordPackage(abyssEquipped()).key==='2+4'`),true);
assert.strictEqual(run(`inventory(['quickdraw','venomfang']);abyssAssembleWord(byId('quickdraw'));const before=abyssProfile.equipped.join(',');saveOK=false;!abyssAssembleWord(byId('venomfang'))&&abyssProfile.equipped.join(',')===before`),true);
assert.strictEqual(run(`inventory(['quickdraw','venomfang']);abyssAssembleWord(byId('quickdraw'));abyssAssembleWord(byId('venomfang'),true)&&abyssMatchWords(abyssEquipped()).map(x=>x.word.id).join(',')==='venomfang'`),true);
assert(read('modes/abyss/ui.js').includes("append?'Add recipe'"));
assert(read('modes/abyss/ui.js').includes('abyssWordPackageText(eq,activeWords)'));
// Audit every feasible ordered partition, count unique legal packages.
// Cross-boundary longer matches are not considered valid alternative recipes.
const counts=run(`(()=>{
 const bySize=n=>abyssRunewords.filter(w=>w.seq.length===n),result={};
 for(const sizes of [[2,2,2],[3,3],[4,2],[5]]){
  const seen=new Set();
  const walk=(prefix,i)=>{
   if(i===sizes.length){
    const ids=prefix.map(w=>w.id);if(new Set(ids).size!==ids.length)return;
    const runes=packageOf(ids,sizes.length===1);
    if(['Legendary','Unique'].some(r=>runes.filter(x=>x.rarity===r).length>2))return;
    const active=abyssMatchWords(runes).map(m=>m.word.id);if(active.join('/')!==ids.join('/'))return;
    const verified=abyssWordPackage(runes);if(!verified)throw Error('Package missed: '+ids);
    seen.add(ids.slice().sort().join('/'));return;
   }
   for(const w of bySize(sizes[i]))if(!prefix.includes(w))walk([...prefix,w],i+1);
  };walk([],0);result[sizes.join('+')+(sizes.length===1?'+1':'')]=seen.size;
 }
 return result;
})()`);
assert(Object.values(counts).every(n=>n>0));console.log('PASS legal full packages, family limits, single application, append/replace, persistence rollback:',counts);
