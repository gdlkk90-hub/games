const fs=require('fs'),vm=require('vm'),assert=require('assert');const read=p=>fs.readFileSync(require('path').join(__dirname,'..',p),'utf8');const ctx=vm.createContext({console,URLSearchParams,Math,crypto:require('crypto').webcrypto});const run=s=>vm.runInContext(s,ctx);
for(const f of [...read('index.html').matchAll(/<script[^>]*src="(assets\/stats\/[^"?]+)[^"]*"/g)].map(x=>x[1]))run(read(f));
run(read('modes/abyss/rune-balance.js'));const conf=read('modes/abyss/config.js');run(conf.split('function abyssRead()')[0]);run('function abyssEquipped(){return []} function abyssCombatActive(){return true} function coopTrialActive(){return false} function abyssRuneLevel(r){return r.level||1}');run(conf.slice(conf.indexOf('function runeLevelAttribute('),conf.indexOf('const abyssLootTable=')));run(read('modes/abyss/runewords.js'));run(read('modes/abyss/engine.js').split('const abyssBoonPool=')[0]);
const ok=run(`(()=>{
 const old=[
 {id:'a',family:'prosperity',rarity:'Legendary',archetype:'power',level:4,affixes:[['goldBounty',.18],['bossBounty',.18],['bonusGoldChance',.18],['proc_prosperity',1]],locked:['goldBounty']},
 {id:'b',family:'prosperity',rarity:'Rare',archetype:'finesse',level:3,affixes:[['goldIncome',.13],['marketIncome',.14],['interest',.06]]},
 {id:'c',family:'prosperity',rarity:'Unique',archetype:'specialisation',level:5,affixes:[['goldWave',.24],['startGold',.25],['goldBounty',.24],['proc_treasury',1]]}
 ];
 const p={runes:old,equipped:['a','b','c'],loadouts:[{ids:['a','b','c']}]};runeMigrateProfile(p);
 if(p.runes.some((r,i)=>r.id!==old[i].id||r.level!==old[i].level||r.rarity!==old[i].rarity||!runeRecordValid(r)))throw Error('migration');
 if(JSON.stringify(p.runes.map(runeMigrateCopy))!==JSON.stringify(p.runes))throw Error('idempotence');
 if(p.equipped.length!==3||p.loadouts[0].ids.length!==3||p.runes[0].locked.length!==1)throw Error('equipped/lock');
 for(const [i,r] of p.runes.entries()){
 const out=abyssGeneralBonus({prosperity:abyssBonuses('prosperity',[r])}),prefix=['casino','market','bank'][i];
 if(!Object.entries(out).some(([k,v])=>k.startsWith(prefix)&&v>0))throw Error('missing '+prefix);
 if(Object.entries(out).some(([k,v])=>['casino','market','bank'].some(x=>x!==prefix&&k.startsWith(x))&&v>0))throw Error('cross contamination');
 for(const k of ['goldBounty','goldIncome','goldWave','interest'])if(out[k])throw Error('old affix active '+k);
 }
 const cap=abyssGeneralBonus({prosperity:{bankOdds:9,casinoOdds:9,marketIncome:9,bankLossGuard:9,casinoLossGuard:9}});
 if(cap.bankOdds!==.5||cap.casinoOdds!==.2||cap.marketIncome!==.6||cap.bankLossGuard!==.25||cap.casinoLossGuard!==.15)throw Error('caps');
 return p.runes.map(r=>[r.id,r.archetype,r.name,r.affixes]);
})()`);console.log('PASS rune migration, exclusivity, caps, equipment and locks',JSON.stringify(ok));
