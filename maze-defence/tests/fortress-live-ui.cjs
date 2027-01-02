'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
for(const page of ['index.html','expedition.html']){
 const html=read(page);
 assert(html.includes('themes/fortress-live-ui.css?v=20270102-tower-compact'));
 assert(html.includes('js/fortress-live-ui.js?v=20270102-tower-dock'));
 for(const id of ['buildDock','battleActions','start','reset','undo','toolSell','liveNativeFullscreen','battlePause','liveBattleSettings'])assert(html.includes('id="'+id+'"'),page+' missing '+id);
}
const css=read('themes/fortress-live-ui.css'),js=read('js/fortress-live-ui.js');
assert(css.includes('grid-template-rows:auto minmax(0,1fr) auto!important'));
assert(css.includes('grid-template-columns:minmax(0,1.65fr) repeat(3,minmax(0,1fr))!important'));
assert(css.includes('#liveBattleDock#liveBattleDock>.field-hud{display:none!important}'));
assert(js.includes('original.click()'));
assert(js.includes("layout.classList.toggle('v6-immersive',live)"),'overlay outside fullscreen');
assert(css.includes('@media (orientation:landscape)'));
assert(css.includes('left:50%!important;right:auto!important;transform:translateX(-50%)!important'),'centered landscape dock');
assert(css.includes('position:absolute!important;inset:0!important;border:0!important;border-radius:0!important'),'canvas fills viewport');
assert(read('test-map.html').includes('portrait-preview'));
assert(css.includes('.stats>.stat.route-stat{display:none!important}'));
assert(css.includes('inset:0!important;display:grid!important;place-items:center!important'));
assert(css.includes('.dock-tabs{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important'));
assert(!js.includes('v6BuildCategory'),'No replacement dropdown');
console.log('V6 shell: route hidden, centered icons, original category tabs, live controls and phone preview verified.');
