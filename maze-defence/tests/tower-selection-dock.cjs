'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
class Element{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.hidden=false;this.className='';this._text='';this.style={removeProperty(){}};this.attrs={};this.classList={contains:c=>this.className.split(' ').includes(c),toggle:(c,on)=>{const a=new Set(this.className.split(' ').filter(Boolean));on?a.add(c):a.delete(c);this.className=[...a].join(' ')}}}
 append(...nodes){for(const n of nodes){if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(x=>x!==n);n.parentNode=this;this.children.push(n)}}
 replaceChildren(){for(const x of this.children)x.parentNode=null;this.children=[];this._text=''}
 set textContent(t){this.replaceChildren();this._text=String(t)} get textContent(){return this._text+this.children.map(x=>x.textContent).join(' ')}
 get lastChild(){return this.children.at(-1)}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this);this.parentNode=null}
 get isConnected(){return true}
 getBoundingClientRect(){return {left:0,right:190,top:100,bottom:130}}
 querySelector(sel){for(const c of this.children){if(sel.startsWith('.')&&c.classList.contains(sel.slice(1)))return c;const hit=c.querySelector(sel);if(hit)return hit}return null}
 contains(n){return n===this||this.children.some(x=>x.contains(n))}
}
const nodes=Object.fromEntries(['battlefield','liveBattleLayout','beginnerDockSlot','towerContextMenu','inspect','buildDock','buildStats','buildToggle','fieldClose','fieldHint','parcelReadout'].map(k=>[k,new Element()]));
nodes.liveBattleLayout.append(nodes.battlefield,nodes.beginnerDockSlot);nodes.battlefield.append(nodes.towerContextMenu);nodes.beginnerDockSlot.hidden=true;nodes.beginnerDockSlot.append(nodes.buildDock,nodes.inspect);nodes.inspect.hidden=true;nodes.towerContextMenu.hidden=true;
let context=vm.createContext({console,document:{body:new Element(),createElement:t=>new Element(t),addEventListener(){},documentElement:{classList:{contains:()=>true}}},window:{addEventListener(){},innerWidth:390,innerHeight:740},$:id=>nodes[id]});
const run=s=>vm.runInContext(s,context);
run(`
let grid=[{type:'arrow',tier:1,damageDone:0}],selected=-1,lastParcel=-1,wallConvertTile=-1,fieldMultiMode=false,over=false,lobbyVisible=false,C=17,S=48,gold=500;
const upgrades={arrow:[{name:'Archer Outpost'},[{name:'Repeater'},{name:'Ballista'}]]};
function stats(t){return {name:['','Arrow Tower','Archer Outpost',t.branch?'Ballista':'Repeater'][t.tier],physicalDamage:10*t.tier,magicDamage:0,rate:1/t.tier,rangeTiles:2+t.tier,desc:'A ranged tower'}}
function fortressDirectPicker(){return true}function vsViewingOpponent(){return false}function mpCanAct(){return true}function coopActive(){return false}
function clearFieldSelection(){hideTowerContext();selected=-1;$('inspect').hidden=true;$('buildDock').hidden=false} // Reproduces the direct picker restore.
function fieldToolAllowed(){return true}function fieldToolTarget(){return true}function mpGuest(){return false}function upgradeCost(){return 60}
function sellRefund(){return 60}function upgrade(i,b){grid[i].tier++;grid[i].branch=b;gold-=60;return true}
function sellStructure(i){grid[i]=null;gold+=60;return true}function recalcSupport(){}function hud(){}function say(){}
`);
run(read('js/tower-context-menu.js'));
assert.equal(run('selectTowerContext(0)'),true);
assert.equal(nodes.buildDock.hidden,true);
assert.equal(nodes.towerContextMenu.hidden,false);
assert.equal(nodes.towerContextMenu.parentNode,nodes.liveBattleLayout);
assert.notEqual(nodes.towerContextMenu.parentNode,nodes.beginnerDockSlot,'Inspector must not inherit the hidden construction slot');
assert.match(read('themes/fortress-live-ui.css'),/#liveBattleLayout\.v6-overlay>#towerContextMenu\.v6-tower-inspector:not\(\[hidden\]\)/);
assert.match(nodes.towerContextMenu.textContent,/Arrow Tower/);
assert.match(nodes.towerContextMenu.textContent,/Sell · \+60G/);
assert.match(nodes.towerContextMenu.textContent,/Upgrade · 60G/);
assert.match(nodes.towerContextMenu.textContent,/Stats/);
assert.equal(nodes.towerContextMenu.querySelector('.tower-context-stats'),null,'No stat table in the normal card');
assert.match(nodes.towerContextMenu.textContent,/DPS/);
nodes.towerContextMenu.querySelector('.tower-context-compare').onclick();
assert.match(run('towerUpgradeTip.textContent'),/Physical \/ hit 10 20/);
assert.equal(nodes.towerContextMenu.querySelector('.tower-context-stats'),null,'Table stays separate');
run('towerContextUpgrade(0)');
assert.equal(run('grid[0].tier'),2);
assert.equal(run('gold'),440);
assert.equal(run('towerUpgradeTip'),null,'Upgrade closes optional comparison popup');
assert.match(nodes.towerContextMenu.textContent,/Upgraded/);
assert.match(nodes.towerContextMenu.textContent,/Repeater/);
assert.match(nodes.towerContextMenu.textContent,/Ballista/);
run('towerContextUpgrade(1)');
assert.equal(run('grid[0].tier'),3);
assert.match(nodes.towerContextMenu.textContent,/Maximum tier reached/);
assert.equal(nodes.towerContextMenu.querySelector('.tower-context-compare').attrs['aria-label'],'Current tower stats');
run('towerContextSell()');
assert.equal(run('grid[0]'),null);
assert.equal(nodes.towerContextMenu.hidden,true);
assert.equal(nodes.buildDock.hidden,false);
console.log('PASS selected tower replaces reopened construction, current/next stat comparison, upgrade result, tier III choices, maximum tier and sale restores construction.');

