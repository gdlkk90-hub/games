const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
class Node {constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.value='';this.checked=false;this.open=false;this.classList={toggle:()=>{}}}append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=nodes}setAttribute(k,v){this.attributes[k]=v}addEventListener(k,fn){this[k]=fn}showModal(){this.open=true}close(){this.open=false}}
const ids={};const document={body:new Node(),getElementById(id){return ids[id]??=new Node()},createElement(tag){return new Node(tag)}};
for(const [id,v] of Object.entries({category:'',rarity:'',search:'',rank:'1',tier:'0',draftType:'blessing'}))document.getElementById(id).value=v;
document.getElementById('econ').checked=true;document.getElementById('foil').checked=true;
const ctx=vm.createContext({document,console,Math});const run=s=>vm.runInContext(s,ctx);for(const f of ['modes/abyss/extended-progression.js','js/blessing-cards.js','js/card-foundry.js'])run(fs.readFileSync(path.join(__dirname,'..',f),'utf8'));
const eq=(s,v)=>assert.deepEqual(JSON.parse(JSON.stringify(run(s))),v,s);
eq("blessingCards.length",136);eq("$('cards').children.length",139);
eq(" $('category').value='Offensive';$('rarity').value='0';renderCatalogue();$('cards').children.length",5);
eq("cardDesc(blessingById.steel,2)",'Physical damage +13.2%.');
eq("cardDesc(blessingById.steel,3)",'Physical damage +16.8%.');
eq("rankOf(blessingById.echo,3)",1);
for(let r=1;r<=3;r++){const gems=run('cardNode(blessingById.steel,'+r+').children.at(-1).children.at(-1).children.at(-1)');assert.equal(gems.dataset.rank,String(r));assert.deepEqual(Array.from(gems.children,x=>x.className.includes('is-filled')),[1,2,3].map(i=>i<=r));}
const rareGems=run('cardNode(blessingById.overkill,1).children.at(-1).children.at(-1).children.at(-1)');assert.equal(rareGems.dataset.rank,'1');
eq("openDetail(blessingById.steel,2);$('detail').open",true);
eq("draw();offers.length",5);eq("new Set(offers.map(c=>c.id)).size",5);
eq("$('reroll').onclick();[offers.length,rerolls,usedReroll]",[5,1,true]);
eq("$('draftCards').children[0].onclick();$('draftCards').children[1].onclick();$('draftCards').children[2].onclick();selected.size",2);
eq("$('confirm').onclick();[confirmed,Object.keys(blessingDeck().ranks).length]",[true,2]);
eq("$('resetDraft').onclick();$('draftType').value='pact';draw();[offers.length,offers.every(c=>c.pact.length===2),$('reroll').disabled]",[5,true,true]);
eq("$('draftCards').children[0].onclick();$('draftCards').children[1].onclick();$('confirm').onclick();pactHistory.length",2);
for(const name of ['offensive','elemental','construction','economy','defensive','tower','pact'])assert.ok(fs.statSync(path.join(__dirname,'../assets/blessing-cards',name+'.webp')).size>1000);
console.log('PASS: 136 cards + 3 pact previews; filtering, rank scaling, rank caps, details, five-card draw, reroll, select two, pact simulation and 7 assets');
