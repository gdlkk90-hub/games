initMobInspector();initExpansionModels();initExpansionUI();initFieldUI();initUndoUI();initEnemyGallery();
$('guide').innerHTML='<ul>'+Object.entries(species).map(([k,d])=>`<li><b style="color:${d.color}">${d.name}:</b> ${d.desc}<br><small>${enemyStatSummary(k,1)}</small></li>`).join('')+'</ul>';reset();mpInit();
$('galleryOpen').onclick=()=>{gallerySelect(galleryCategory);$('gallery').showModal()};for(const b of $('galleryTabs').querySelectorAll('button'))b.onclick=()=>gallerySelect(b.dataset.category);$('galleryClose').onclick=()=>$('gallery').close();
$('view').onclick=()=>{view=view==='iso'?'flat':'iso';$('view').textContent=view==='iso'?'View: 3D':'View: Top-down';resetCamera()};

initLobby();initBeginner();initRecords();initAbyss();runRestore();initRunSaves();initPlayerProfile();initAccount();initGuestMigration();initMobileScroll();
function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(mpGuest())mpRenderStep(dt);else mpBroadcast();if($('battleResults').open&&!mpSession()){requestAnimationFrame(frame);return}if($('beginnerGuide').open&&!mpSession()){requestAnimationFrame(frame);return}if($('gallery').open){requestAnimationFrame(frame);return}if($('blessingDialog').open){vsDraw();requestAnimationFrame(frame);return}if($('enemyGallery').open){renderEnemyGallery(dt);requestAnimationFrame(frame);return}if(lobbyVisible){requestAnimationFrame(frame);return}cameraStep(dt);if(!mpGuest()&&mpCanAct())for(let i=0;i<speed;i++){if(versus)vsUpdate(dt);else {update(dt);advancedAutoStep(dt)}}challengeStep(dt);recordStep(dt);beginnerUpdate();refreshMobInspector(now);vsDraw();requestAnimationFrame(frame)}requestAnimationFrame(frame);initWebGL();

void abyssPactLoad();
