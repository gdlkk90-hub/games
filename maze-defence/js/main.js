initExpansionModels();initExpansionUI();initFieldUI();initEnemyGallery();
$('guide').innerHTML='<ul>'+Object.entries(species).map(([k,d])=>`<li><b style="color:${d.color}">${d.name}:</b> ${d.desc}<br><small>${enemyStatSummary(k,1)}</small></li>`).join('')+'</ul>';reset();
$('galleryOpen').onclick=()=>{buildGallery();$('gallery').showModal()};$('galleryClose').onclick=()=>$('gallery').close();
$('view').onclick=()=>{view=view==='iso'?'flat':'iso';$('view').textContent=view==='iso'?'View: 3D':'View: Top-down';resetCamera()};

function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if($('blessingDialog').open){draw();requestAnimationFrame(frame);return}if($('enemyGallery').open){renderEnemyGallery(dt);requestAnimationFrame(frame);return}cameraStep(dt);for(let i=0;i<speed;i++)update(dt);draw();requestAnimationFrame(frame)}requestAnimationFrame(frame);initWebGL();
