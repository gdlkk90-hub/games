const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
const stats=[...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(p=>p.startsWith('assets/stats/'));
const data='function profile('+read('js/data.js').split('function profile(')[1].split('function stats(t)')[0]+'const species=enemyStats;';
const summaries='function pct(n)'+read('js/ui.js').split('function pct(n)')[1].split('function enemyStatSummary')[0];
const rank=read('js/expansion.js').match(/const veteranRanks=.*?;/)[0];
const config=read('modes/abyss/config.js');
const progression=config.match(/const abyssRarities=.*?;/)[0]+config.match(/const ABYSS_MAX_RUNE_LEVEL=.*?;/)[0];
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.style={};this.value='';this.open=false;this.text=''}
 set textContent(v){this.text=String(v);this.children=[]}
 get textContent(){return this.text+this.children.map(x=>typeof x==='string'?x:x.textContent).join(' ')}
 append(...nodes){this.children.push(...nodes)}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this['on'+k]=fn}
 replaceChildren(...nodes){this.children=nodes;this.text=''}
 querySelector(q){if(q==='.beginner-guide-list')return {remove(){}}}
 close(){this.open=false}
 showModal(){this.open=true}
}
const ids=Object.fromEntries(['beginnerGuide','beginnerGuideClose','beginnerGuideTitle','codexMenuOpen','codexBattleOpen','quickGuide','beginnerHelp'].map(x=>[x,new Element('div')]));
ids.beginnerGuideTitle.nextElementSibling=new Element('p');
const context=vm.createContext({console,document:{getElementById:id=>ids[id],createElement:tag=>new Element(tag),createTextNode:s=>s}});
vm.runInContext('const S=48,$=id=>document.getElementById(id);const abyssCombatActive=()=>false;',context);
for(const file of stats)vm.runInContext(read(file),context,{filename:file});
vm.runInContext(data+summaries+rank+progression,context);
vm.runInContext(read('js/codex.js'),context,{filename:'js/codex.js'});
for(const id of Object.keys(ids))assert.ok(html.includes('id="'+id+'"'),id+' missing from live page');
assert.ok(html.includes('src="js/codex.js?'),'Codex missing from live page');
const dialog=ids.beginnerGuide,nav=dialog.children[0],search=dialog.children[1],body=dialog.children[2];
const select=i=>nav.children[i].onclick();
ids.codexMenuOpen.onclick();assert.ok(dialog.open);
assert.match(body.textContent,/Before building · 8 steps/);assert.match(body.textContent,/After building · 16 steps/);
assert.equal(body.children.filter(x=>x.tagName==='section').length,1);
select(1);assert.match(body.textContent,/Skyward Crossbow/);assert.ok(!body.textContent.includes('Burning Tower'));
search.value='skyward';search.oninput();assert.match(body.textContent,/Sky Piercer/);assert.doesNotMatch(body.textContent,/Cannon/);
select(2);search.value='flying';search.oninput();assert.match(body.textContent,/Flying/);assert.match(body.textContent,/Base HP/);
search.value='thisisnotanenemy';search.oninput();assert.match(body.textContent,/No enemies match/);
select(3);assert.match(body.textContent,/Legendary/);assert.match(body.textContent,/Elite · 3,000 damage dealt/);
ids.beginnerGuideClose.onclick();assert.equal(dialog.open,false);
ids.codexBattleOpen.onclick();assert.equal(dialog.open,true);assert.match(body.textContent,/you create the path/);
for(const key of ['quickGuide','beginnerHelp']){ids.beginnerGuideClose.onclick();ids[key].onclick();assert.equal(dialog.open,true)}
console.log('PASS: actual stat catalogues, maze path lengths, all four tabs, tower/enemy search, empty search results, all four entry points and close');
