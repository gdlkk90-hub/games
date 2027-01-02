const assert=require('node:assert/strict');
// Run with Playwright installed and the repo root served on port 8768:
 // python -m http.server 8768
 // node maze-defence/tests/mobile-ui-browser.cjs
const {chromium}=require('playwright');
const base=process.env.AETHERIS_TEST_URL||'http://127.0.0.1:8768/';
const origin=new URL(base).origin;
(async()=>{
 const binary=process.env.AETHERIS_CHROMIUM_MODULE?(await import(process.env.AETHERIS_CHROMIUM_MODULE)).default:null;
 const browser=await chromium.launch({headless:true,...(binary?{executablePath:await binary.executablePath(),args:binary.args}:{}),...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 15; Mobile) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36'});
 // Offline browser exercise of the supported tactical renderer: external services are not part of this UI regression.
 await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 const page=await context.newPage();page.on('pageerror',e=>console.log('PAGEERROR',e.message));
 const cdp=await context.newCDPSession(page);
 const swipe=async (x,y,dx,dy)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=12;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/12,y:y+dy*i/12}]});await page.waitForTimeout(8)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(100)};
 const layout=()=>page.evaluate(()=>{const board=$('board').getBoundingClientRect(),dock=$('liveBattleDock').getBoundingClientRect();return {w:board.width,h:board.height,y:board.y,bottom:board.bottom,dockY:dock.y,dockH:dock.height,viewportH:innerHeight,viewportW:innerWidth,canvasW:IW,canvasH:IH,mobile:document.documentElement.classList.contains('aetheris-mobile'),quality:graphicsChoice,damage:damageNumbersEnabled,choice,view}});
 for(const mode of ['campaign','abyss','coop']){
 await page.goto(base+'maze-defence/?map=citadel&battle=1&mode='+(mode==='coop'?'campaign&mp=host&room=22AAAAAAEE0':mode),{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>document.querySelector('#towers .tower'));
 await page.evaluate(()=>{graphicsDrawDue=()=>false}); // UI/picking test, not a GPU benchmark
 // Simulate an active host locally; no signalling or remote multiplayer mutation.
 if(mode==='coop')await page.evaluate(()=>{mp.phase='online';coop.started=true;coop.teamSize=2;coop.treasury=350;coopHUD();hud()});
 await page.waitForFunction(()=>document.getElementById('gameShell').classList.contains('live-battle-ui'));
 for(const [width,height] of [[390,844],[844,390]]){
 await page.setViewportSize({width,height});await page.waitForFunction(()=>{const r=$('board').getBoundingClientRect();return Math.abs(r.width/r.height-IW/IH)<.02});
 await page.waitForTimeout(100);
 let a=await layout();console.log(mode,width,height,'normal',a);assert(a.mobile);assert(a.h/height>.65);assert(Math.abs(a.w/a.h-a.canvasW/a.canvasH)<.02);assert.equal(a.quality,'low');assert.equal(a.damage,false);
 await page.locator('#mobileBattleInfoToggle').tap();assert(await page.locator('#liveBattleInfo').isVisible());await page.locator('#mobileBattleInfoToggle').tap();assert(!(await page.locator('#liveBattleInfo').isVisible()));
 await page.locator('#buildToggle').tap(); await page.waitForTimeout(150);
 let b=await layout();console.log(mode,width,height,'building',b);assert(b.h>height*.40);assert(b.bottom<=b.dockY+1);
 const list=page.locator('#towers');let rect=await list.boundingBox();let before=await list.evaluate(el=>({scroll:el.scrollLeft,max:el.scrollWidth-el.clientWidth,action:getComputedStyle(el).touchAction}));console.log('list',rect,before);assert(before.max>0);assert.equal(before.action,'pan-x');
 await swipe(rect.x+rect.width-28,rect.y+rect.height/2,-Math.min(rect.width-55,250),0);
 let after=await list.evaluate(el=>el.scrollLeft);console.log('scroll',after);assert(after>before.scroll);assert.equal(await page.evaluate(()=>choice),null);
 await list.evaluate(el=>el.scrollLeft=0); await page.locator('#towers button[data-type="arrow"]').tap();assert.equal(await page.evaluate(()=>choice),'arrow');assert(await page.locator('#buildDock').evaluate(el=>el.classList.contains('mobile-picker-collapsed')));
 await page.locator('.mobile-placement-option').filter({hasText:'Stats'}).tap();assert(await page.locator('#buildStats').isVisible());await page.locator('.mobile-placement-option').filter({hasText:'Stats'}).tap();assert(!(await page.locator('#buildStats').isVisible()));
 await page.waitForTimeout(200); const pt=await page.evaluate(()=>{let i=Array.from({length:grid.length},(_,i)=>i).filter(i=>!grid[i]&&canBuildTile(i)).sort((a,b)=>Math.hypot(a%C-C*.25,Math.floor(a/C)-R*.35)-Math.hypot(b%C-C*.25,Math.floor(b/C)-R*.35))[0];let [x,y]=center(i),r=canvas.getBoundingClientRect();return {i,x:r.x+(FX+x*FS)*r.width/IW,y:r.y+(FY+y*FS)*r.height/IH}});
 const old=await page.evaluate(()=>grid.filter(Boolean).length);console.log('tap target',pt,await page.evaluate(p=>({hit:tile({clientX:p.x,clientY:p.y}),target:document.elementFromPoint(p.x,p.y)?.id,choice,gold}),pt));await page.touchscreen.tap(pt.x,pt.y);await page.waitForTimeout(100);console.log('after tap',await page.evaluate(()=>({lastParcel,choice,msg:$('message').textContent,gold})));assert.equal(await page.evaluate(()=>grid.filter(Boolean).length),old+1);assert.equal(await page.evaluate(i=>grid[i]?.type,pt.i),'arrow');
 const camBefore=await page.evaluate(()=>cam.x);let board=await page.locator('#board').boundingBox();await swipe(board.x+board.width*.5,board.y+board.height*.5,35,10);
 assert.notEqual(await page.evaluate(()=>cam.x),camBefore);assert.equal(await page.evaluate(()=>grid.filter(Boolean).length),old+1);
 const bx=board.x+board.width/2,by=board.y+board.height/2,zoom=await page.evaluate(()=>cam.zoom);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bx-20,y:by,id:1},{x:bx+20,y:by,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:bx-45,y:by,id:1},{x:bx+45,y:by,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.waitForFunction(()=>fingers.size===0);
 assert(await page.evaluate(()=>cam.zoom)>zoom);assert.equal(await page.evaluate(()=>grid.filter(Boolean).length),old+1);
 await page.evaluate(()=>resetCamera());await page.waitForFunction(()=>{const r=$('board').getBoundingClientRect();return Math.abs(r.width/r.height-IW/IH)<.02});
 const built=await page.evaluate(i=>{const [x,y]=center(i),r=canvas.getBoundingClientRect();return {x:r.x+(FX+x*FS)*r.width/IW,y:r.y+(FY+y*FS)*r.height/IH}},pt.i);
 console.log('tower context tap',built,await page.evaluate(p=>({hit:tile({clientX:p.x,clientY:p.y}),target:document.elementFromPoint(p.x,p.y)?.id,fingers:fingers.size}),built));await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:built.x,y:built.y,id:1}]});await page.waitForTimeout(70);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.locator('#towerContextMenu').waitFor({state:'visible',timeout:5000}).catch(async e=>{console.log(await page.evaluate(()=>({lastParcel,choice,selected,towerContextTile,hidden:$('towerContextMenu').hidden,msg:$('message').textContent})));throw e});await page.locator('#towerContextMenu .tower-context-close').tap();
 if(mode==='campaign'){
  if(!(await page.locator('#buildDock').isVisible()))await page.locator('#buildToggle').tap();await page.locator('#towers button[data-type="wall"]').tap();assert.equal(await page.locator('#mobileWallDraw').count(),0);
  await page.waitForFunction(()=>{const r=$('board').getBoundingClientRect();return Math.abs(r.width/r.height-IW/IH)<.02});
  const wall=await page.evaluate(()=>{let i=Array.from({length:grid.length},(_,i)=>i).find(i=>i%C>10&&i%C<C-12&&Math.floor(i/C)>10&&Math.floor(i/C)<R-10&&[i,i+1,i+2].every(j=>!grid[j]&&canBuildTile(j)));let [x,y]=center(i),r=canvas.getBoundingClientRect();return {x:r.x+(FX+x*FS)*r.width/IW,y:r.y+(FY+y*FS)*r.height/IH,dx:Math.max(10,3*S*FS*r.width/IW)}});
  let walls=await page.evaluate(()=>grid.filter(t=>t?.type==='wall').length);await page.touchscreen.tap(wall.x,wall.y);assert.equal(await page.evaluate(()=>grid.filter(t=>t?.type==='wall').length),walls+1);const wallCam=await page.evaluate(()=>cam.x);await swipe(wall.x,wall.y,wall.dx,0);assert.equal(await page.evaluate(()=>grid.filter(t=>t?.type==='wall').length),walls+1);assert.notEqual(await page.evaluate(()=>cam.x),wallCam);
  await page.locator('#fieldClose').tap();
 }assert(!(await page.locator('#buildDock').isVisible()));
 }
 }
 console.log('PASS mobile portrait/landscape tap, swipe, build, pan, pinch, tower context, layout, defaults');
 await context.close();
 const desktop=await browser.newContext({viewport:{width:1366,height:900}});
 await desktop.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const desktopPage=await desktop.newPage();
 await desktopPage.goto(base+'maze-defence/?map=citadel&battle=1',{waitUntil:'domcontentloaded'});
 await desktopPage.waitForFunction(()=>document.querySelector('#towers .tower')&&$('gameShell').classList.contains('live-battle-ui'));
 await desktopPage.evaluate(()=>graphicsDrawDue=()=>false);
 const d=await desktopPage.evaluate(()=>({mobile:document.documentElement.classList.contains('aetheris-mobile'),quality:graphicsChoice,damage:damageNumbersEnabled,board:$('board').getBoundingClientRect().toJSON(),dock:$('liveBattleDock').getBoundingClientRect().toJSON(),info:getComputedStyle($('liveBattleInfo')).display,build:getComputedStyle($('towers')).display}));
 assert(!d.mobile);assert.equal(d.quality,'high');assert(d.damage);assert(d.dock.left>=d.board.right);assert.equal(d.info,'flex');assert.equal(d.build,'grid');assert(!(await desktopPage.locator('#mobileBattleInfoToggle').isVisible()));
 await desktopPage.locator('#towers button[data-type="arrow"]').click();assert.equal(await desktopPage.evaluate(()=>choice),'arrow');assert(!(await desktopPage.locator('#buildDock').evaluate(el=>el.classList.contains('mobile-picker-collapsed'))));
 console.log('PASS desktop sidebar, graphics defaults and mouse selection');
 await desktop.close();
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
