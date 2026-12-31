const path=require('node:path');
const fs=require('node:fs');
const { app, BrowserWindow, Menu, dialog, shell, session, ipcMain }=require('electron');
const {startLocalServer}=require('./server.cjs');

const smoke=process.argv.includes('--smoke-test');
const GAME_PATH='/games/maze-defence/index.html';
const EXPEDITION_PATH='/games/maze-defence/expedition.html?v=1';
let win=null,local=null,smokeTimer=null;
const webEntry='https://gdlkk90-hub.github.io/games/maze-defence/';
const externalHosts=new Set(['gdlkk90-hub.github.io','github.com','discord.com','www.discord.com','mdknntielanpgoozwlpm.supabase.co']);

if(smoke)app.setPath('userData',path.join(app.getPath('temp'),'aetheris-desktop-smoke-'+process.pid));
app.setName('Aetheris TD');
if(process.platform==='win32')app.setAppUserModelId('com.squirrel.aetheris.Aetheris');

function isLocal(url){
 try{const u=new URL(url);return !!local&&u.origin===local.origin&&u.pathname.startsWith('/games/');}catch{return false;}
}
function openExternal(url){
 // Only route known web destinations out to the browser. No file://, custom
 // schemes, or arbitrary untrusted commands are passed to the OS.
 try{const u=new URL(url);if(u.protocol==='https:'&&externalHosts.has(u.hostname)&&!u.username&&!u.password)shell.openExternal(u.href).catch(console.error);}catch{}
}
async function navigate(target){
 if(!win||win.isDestroyed())return;
 const current=new URL(win.webContents.getURL()||local.origin);
 const next=new URL(target,local.origin);
 if(current.pathname===next.pathname)return;
 const result=await dialog.showMessageBox(win,{type:'question',title:'Change game screen',message:'Return to another game screen?',detail:'Any unsaved battle may be lost.',buttons:['Stay here','Continue'],defaultId:0,cancelId:0});
 if(result.response===1)await win.loadURL(next.href);
}
function setupMenu(){
 const template=[
  {label:'Game',submenu:[
   {label:'Main menu',click:()=>navigate(GAME_PATH)},
   {label:'Expedition',click:()=>navigate(EXPEDITION_PATH)},
   {type:'separator'},
   {label:'Open browser edition',click:()=>openExternal(webEntry)},
   {type:'separator'},{role:'quit',label:'Exit Aetheris'}
  ]},
  {label:'View',submenu:[
   {label:'Toggle fullscreen',accelerator:'F11',click:()=>{if(win)win.setFullScreen(!win.isFullScreen())}},
   {label:'Maximize / restore',click:()=>{if(win){if(win.isMaximized())win.unmaximize();else win.maximize();}}},
   {role:'resetZoom'},
   ...(!app.isPackaged?[{type:'separator'},{role:'toggleDevTools'}]:[])
  ]}
 ];
 Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}
function setupSecurity(){
 const ses=session.defaultSession;
 const allowed=new Set(['fullscreen','pointerLock']);
 ses.setPermissionRequestHandler((wc,permission,cb,details)=>cb(allowed.has(permission)&&isLocal(details?.requestingUrl||wc?.getURL())));
 ses.setPermissionCheckHandler((wc,permission,requestingOrigin)=>allowed.has(permission)&&(isLocal(wc?.getURL())||requestingOrigin===local.origin));
}
// Expose only the desktop exit action, with main-frame/origin checks and native confirmation.
ipcMain.handle('aetheris:exit-game',async event=>{
 if(!win||win.isDestroyed()||event.sender!==win.webContents||event.senderFrame!==win.webContents.mainFrame||!isLocal(event.senderFrame?.url))return false;
 const url=new URL(event.senderFrame.url);
 if(!['/games/maze-defence/','/games/maze-defence/index.html'].includes(url.pathname))return false;
 const result=await dialog.showMessageBox(win,{type:'question',title:'Exit Aetheris',message:'Exit the game?',detail:'Any unsaved progress may be lost.',buttons:['Stay here','Exit Game'],defaultId:0,cancelId:0});
 if(result.response===1){app.quit();return true}return false;
});
function createWindow(){
 win=new BrowserWindow({
  title:'Aetheris TD',width:1440,height:900,minWidth:800,minHeight:540,show:false,
  backgroundColor:'#0b1017',icon:path.join(__dirname,'icons','aetheris.ico'),
  autoHideMenuBar:false,
  webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,webviewTag:false}
 });
 win.webContents.setWindowOpenHandler(({url})=>{if(isLocal(url))win.loadURL(url).catch(console.error);else openExternal(url);return {action:'deny'};});
 win.webContents.on('will-navigate',(event,url)=>{if(!isLocal(url)){event.preventDefault();openExternal(url);}});
 win.webContents.on('will-redirect',(event,url)=>{if(!isLocal(url)){event.preventDefault();openExternal(url);}});
 win.webContents.on('will-attach-webview',event=>event.preventDefault());
 win.webContents.on('render-process-gone',(_,details)=>{console.error('Game renderer stopped:',details.reason);if(smoke)app.exit(1);});
 win.webContents.on('did-fail-load',(_,errorCode,errorDescription,url,isMainFrame)=>{
  if(!isMainFrame||errorCode===-3)return;console.error('Game page failed:',errorCode,errorDescription,url);if(smoke)app.exit(1);
  else dialog.showErrorBox('Unable to load Aetheris',errorDescription+'\nTry relaunching the app.');
 });
 win.on('closed',()=>{win=null;});
 if(!smoke)win.once('ready-to-show',()=>win.show());
 return win;
}
async function validatePage(target,expectExpedition=false){
 await win.loadURL(local.origin+target);
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const three=await import('/games/vendor/three/build/three.module.js');
  const loader=await import('/games/vendor/three/examples/jsm/loaders/GLTFLoader.js');
  const crest=await fetch('/games/maze-defence/assets/branding/aetheris-crest.webp');
  const required=Boolean(document.getElementById('board'))&&Boolean(document.getElementById('realmMainMenu'));
  return {title:document.title,three:three.REVISION,loader:typeof loader.GLTFLoader,crest:crest.ok,required,expedition:!!document.getElementById('expeditionMarkers'),desktopExit:typeof window.aetherisDesktop?.exitGame==='function',headerSettings:!!document.querySelector('#realmToolbar #hubSettingsOpen'),shortcuts:document.querySelectorAll('#realmMainMenu .rune-hub-tools > button').length};
 })()`,true);
 if(result.three!=='170'||result.loader!=='function'||!result.crest||!result.required||result.expedition!==expectExpedition||!result.desktopExit||(!expectExpedition&&(!result.headerSettings||result.shortcuts!==5)))throw Error('Unexpected game smoke result: '+JSON.stringify(result));
 console.log('DESKTOP SMOKE PASS',target,result);
}
async function boot(){
 try{
  if(smoke)smokeTimer=setTimeout(()=>{console.error('Desktop smoke test timed out');app.exit(1)},60000);
  const game=path.join(__dirname,'game');
  if(!fs.existsSync(path.join(game,'maze-defence','index.html')))throw Error('Game assets have not been staged. Run npm run stage first.');
  local=await startLocalServer(game);
  setupSecurity();setupMenu();createWindow();
  if(smoke){await validatePage(GAME_PATH,false);await validatePage(EXPEDITION_PATH,true);clearTimeout(smokeTimer);app.exit(0);}
  else await win.loadURL(local.origin+GAME_PATH);
 }catch(err){
  console.error(err);if(smoke)app.exit(1);else{dialog.showErrorBox('Aetheris could not start',err.code==='EADDRINUSE'?'The local Aetheris port is already in use. Close any other Aetheris instance and try again.':err.message);app.quit();}
 }
}
if(process.platform==='win32'&&require('electron-squirrel-startup'))app.quit();
else if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
 app.whenReady().then(boot);
 app.on('window-all-closed',()=>app.quit());
 app.on('before-quit',()=>{if(smokeTimer)clearTimeout(smokeTimer);if(local){local.server.close();local.server.closeAllConnections?.();}});
}
