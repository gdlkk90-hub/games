'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const css=fs.readFileSync(path.join(root,'themes/fortress-dock.css'),'utf8');
for(const page of ['index.html','expedition.html']){
 const html=fs.readFileSync(path.join(root,page),'utf8');
 assert(html.includes('themes/fortress-dock.css?v=20270102-portrait-dock'),page+' missing shared dock');
 assert(html.includes("shell.classList.add('live-battle-ui','fortress-ui')"),page+' missing fortress mount');
 assert(html.includes("if(waves.parentNode!==dock)dock.append(waves)"),page+' wave bar not docked');
 for(const id of ['reset','undo','toolSell'])assert(html.includes("move(get('"+id+"'),get('battleActions'))"),page+' missing '+id);
 console.log(page+': shared dock and fixed wave controls mounted');
}
assert(css.includes('grid-template-columns:repeat(4,minmax(0,1fr))!important'));
assert(css.includes('overflow-x:hidden!important;overflow-y:auto!important;touch-action:auto!important'));
assert(css.includes('order:3!important;flex:0 0 auto!important;position:static!important'));
console.log('Portrait dock regression checks passed');
