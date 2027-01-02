// Verify the live entry pages don't swallow defer scripts with malformed src attributes.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
for(const page of ['index.html','expedition.html','test-map.html']){
 const html=fs.readFileSync(path.join(root,page),'utf8');
 const scripts=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]*)"[^>]*>/g)].map(m=>m[1]);
 assert(scripts.length>0,page+' has no external scripts');
 for(const src of scripts)assert(!/[<>\s]/.test(src),page+' malformed script URL: '+src);
 const paths=scripts.map(s=>s.split('?')[0]);
 const required=page==='test-map.html'?['maps/registry.js']:['maps/registry.js','js/data.js','js/pathfinding.js','assets/models/tower/economy-registry.js',...(page==='expedition.html'?['expedition/expedition-map-runes.js','expedition/expedition-canvas.js','expedition/expedition-terrain-runes.js','expedition/expedition-main.js']:['js/main.js'])];
 for(const src of required)assert(paths.includes(src),page+' missing required script '+src);
 assert(required.slice(0,3).every((p,i)=>!i||paths.indexOf(required[i-1])<paths.indexOf(p)),page+' core script order changed');
 console.log(page+': '+scripts.length+' external script tags verified');
}
