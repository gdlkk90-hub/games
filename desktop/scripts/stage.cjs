// Copies only the Tower Defence game and its shared assets into the desktop app.
// The GitHub Pages source is never modified.
const fs=require('node:fs');
const path=require('node:path');
const desktop=path.resolve(__dirname,'..');
const repo=path.resolve(process.env.AETHERIS_REPO_ROOT||path.join(desktop,'..'));
const target=path.join(desktop,'game');
const nodeModules=path.join(desktop,'node_modules');
function copy(from,to){
 if(!fs.existsSync(from))throw new Error('Missing required desktop asset: '+from);
 fs.mkdirSync(path.dirname(to),{recursive:true});
 fs.cpSync(from,to,{recursive:true,dereference:false});
}
function patchText(text){
 // Match the game's existing dependency URLs. Align the older esm.sh GLTF
 // fallback with the same Three release as the core renderer and import map.
 return text
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\//g,'/games/vendor/three/')
  .replace(/https:\/\/esm\.sh\/three@0\.160\.1\//g,'/games/vendor/three/')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2\.49\.4\/dist\/umd\/supabase\.js/g,'/games/vendor/supabase.js')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/peerjs@1\.5\.5\/dist\/peerjs\.min\.js/g,'/games/vendor/peerjs.min.js');
}
function walk(dir,fn){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,entry.name);
  if(entry.isDirectory())walk(p,fn);else if(entry.isFile())fn(p);
 }
}
function stage({source=repo,dest=target,deps=nodeModules}={}){
 // Only delete the staging folder (not the source repo).
 const rel=path.relative(path.resolve(dest),path.resolve(source));
 if(rel===''||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep))||path.resolve(dest)===path.resolve(source,'maze-defence'))throw new Error('Unsafe staging location');
 fs.rmSync(dest,{recursive:true,force:true});fs.mkdirSync(dest,{recursive:true});
 copy(path.join(source,'maze-defence'),path.join(dest,'maze-defence'));
 if(fs.existsSync(path.join(source,'assets')))copy(path.join(source,'assets'),path.join(dest,'assets'));
 if(fs.existsSync(path.join(source,'test1.html')))copy(path.join(source,'test1.html'),path.join(dest,'test1.html'));
 let patched=0;
 walk(dest,file=>{
  if(!/\.(html?|js|mjs|css)$/i.test(file))return;
  const input=fs.readFileSync(file,'utf8');let out=patchText(input);
  if(file.endsWith(path.join('expedition','expedition-runtime.js')))out=out.replace("location.href='../test1.html'","location.href='index.html'");
  if(out!==input){fs.writeFileSync(file,out);patched++;}
 });
 const vendor=path.join(dest,'vendor');fs.mkdirSync(vendor,{recursive:true});
 copy(path.join(deps,'three','build'),path.join(vendor,'three','build'));
 copy(path.join(deps,'three','examples','jsm'),path.join(vendor,'three','examples','jsm'));
 copy(path.join(deps,'three','LICENSE'),path.join(vendor,'three','LICENSE'));
 copy(path.join(deps,'@supabase','supabase-js','dist','umd','supabase.js'),path.join(vendor,'supabase.js'));
 copy(path.join(deps,'peerjs','dist','peerjs.min.js'),path.join(vendor,'peerjs.min.js'));
 for(const [pkg,name] of [['@supabase/supabase-js','supabase-LICENSE'],['peerjs','peerjs-LICENSE']]){
  const dir=path.join(deps,pkg),license=fs.readdirSync(dir).find(n=>/^licen[cs]e(?:\.|$)/i.test(n));
  if(license)copy(path.join(dir,license),path.join(vendor,name));
 }
 for(const relative of ['maze-defence/index.html','maze-defence/expedition.html','maze-defence/expedition-playtest.html','maze-defence/js/renderer.js',
  'maze-defence/assets/branding/aetheris-crest.webp','vendor/three/build/three.module.js',
  'vendor/three/examples/jsm/loaders/GLTFLoader.js','vendor/three/examples/jsm/utils/SkeletonUtils.js','vendor/supabase.js','vendor/peerjs.min.js']){
  if(!fs.existsSync(path.join(dest,relative)))throw new Error('Incomplete desktop game: '+relative);
 }
 const remaining=new Set();
 walk(path.join(dest,'maze-defence'),file=>{
  if(!/\.(html?|js|mjs)$/i.test(file))return;
  for(const match of fs.readFileSync(file,'utf8').matchAll(/https:\/\/(?:cdn\.jsdelivr\.net\/npm|esm\.sh|unpkg\.com)\/[^"'\x60\s<>]+/g))remaining.add(match[0]);
 });
 if(remaining.size)console.warn('Other web CDN references (check offline functionality):',...remaining);
 console.log('Staged local Aetheris game; patched '+patched+' files for local dependencies.');
 return {patched,remaining:[...remaining]};
}
if(require.main===module)stage();
module.exports={stage,patchText};
