// A private static server gives the desktop game a stable HTTP origin, allowing
// WebGL modules, fetch(), localStorage, asset streaming and online APIs to work
// without Electron's file:// or Node integration exceptions.
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const HOST = '127.0.0.1';
const PORT = 47839;
const MIME = {
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif',
  '.gif':'image/gif','.bmp':'image/bmp','.ico':'image/x-icon','.glb':'model/gltf-binary','.gltf':'model/gltf+json',
  '.bin':'application/octet-stream','.ktx2':'image/ktx2','.wasm':'application/wasm','.mp3':'audio/mpeg','.ogg':'audio/ogg',
  '.wav':'audio/wav','.m4a':'audio/mp4','.aac':'audio/aac','.mp4':'video/mp4','.webm':'video/webm',
  '.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf'
};
function inside(root, file) {
  const rel=path.relative(root,file);
  return rel==='' || (!path.isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+path.sep));
}
function resolvePath(root, requestUrl, origin) {
  // Decode the raw path rather than trusting a URL parser's dot normalization.
  const raw=String(requestUrl||'').split('?')[0];
  if (!raw.startsWith('/') || raw.startsWith('//')) return null;
  let decoded;
  try { decoded=decodeURIComponent(raw); } catch { return null; }
  if (!decoded.startsWith('/games/') || /[\\\0:]/.test(decoded)) return null;
  const segments=decoded.slice('/games/'.length).split('/').filter(Boolean);
  if (segments.some(s=>s==='.'||s==='..'||s.startsWith('.'))) return null;
  const file=path.resolve(root,...segments);
  return inside(root,file)?file:null;
}
function byteRange(header,size) {
  if (!header) return null;
  const m=/^bytes=(\d*)-(\d*)$/.exec(header);
  if (!m||!size||(!m[1]&&!m[2])) return false;
  let start,end;
  if (!m[1]) {const count=Number(m[2]);if(!Number.isSafeInteger(count)||count<=0)return false;start=Math.max(0,size-count);end=size-1;}
  else {start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),size-1):size-1;}
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return false;
  return {start,end};
}
function startLocalServer(root,port=PORT) {
  root=path.resolve(root);
  return new Promise((resolve,reject)=>{
    const server=http.createServer(async(req,res)=>{
      const error=(code,msg)=>{if(!res.headersSent){res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:msg);}else res.destroy();};
      try {
        const expected=HOST+':'+server.address().port,origin='http://'+expected;
        if(req.headers.host!==expected) return error(403,'This server is private to Aetheris.');
        if(req.method!=='GET'&&req.method!=='HEAD')return error(405,'Method not allowed.');
        if(req.url==='/'||req.url==='/games'||req.url==='/games/') {res.writeHead(302,{Location:'/games/maze-defence/index.html'});return res.end();}
        let file=resolvePath(root,req.url,origin);if(!file)return error(403,'Invalid game asset path.');
        let stat;
        try{stat=await fsp.stat(file);if(stat.isDirectory()){file=path.join(file,'index.html');stat=await fsp.stat(file);}}catch{return error(404,'Game asset not found.');}
        const realRoot=await fsp.realpath(root),realFile=await fsp.realpath(file);
        if(!inside(realRoot,realFile)||!stat.isFile())return error(403,'Invalid game asset path.');
        const range=byteRange(req.headers.range,stat.size);
        if(range===false){res.writeHead(416,{'Content-Range':'bytes */'+stat.size});return res.end();}
        const headers={'Content-Type':MIME[path.extname(file).toLowerCase()]||'application/octet-stream',
          'Content-Length':range?range.end-range.start+1:stat.size,'Accept-Ranges':'bytes','Cache-Control':'no-cache',
          'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'};
        if(range)headers['Content-Range']='bytes '+range.start+'-'+range.end+'/'+stat.size;
        res.writeHead(range?206:200,headers);
        if(req.method==='HEAD')return res.end();
        const stream=fs.createReadStream(file,range||{});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
      }catch(err){console.error('Local asset server:',err);error(500,'Unable to read game asset.');}
    });
    server.on('error',reject);
    server.listen({host:HOST,port,exclusive:true},()=>resolve({server,origin:'http://'+HOST+':'+server.address().port}));
  });
}
module.exports={startLocalServer,resolvePath,byteRange,HOST,PORT};
