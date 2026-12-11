for(const [k,d] of Object.entries(defs)){const b=document.createElement('button');b.className='tower'+(k===choice?' active':'');b.dataset.type=k;b.style.setProperty('--accent',d.color);b.innerHTML=`<b>${d.icon} ${d.name}<span>${d.cost}G</span></b><small>${d.desc}</small>`;$(d.trap?'traps':'towers').appendChild(b)}
$('guide').innerHTML='<ul>'+Object.entries(species).map(([k,d])=>`<li><b style="color:${d.color}">${d.name}:</b> ${d.desc}<br><small>${enemyStatSummary(k,1)}</small></li>`).join('')+'</ul>';reset();
for(const b of document.querySelectorAll('.tower'))b.onclick=()=>{choice=b.dataset.type;selected=-1;$('inspect').hidden=true;document.querySelectorAll('.tower').forEach(x=>x.classList.toggle('active',x===b));say(choice==='upgrade'?'Click a combat tower to inspect or upgrade it.':choice==='sell'?'Click a structure to sell it.':'Click an empty tile to build '+defs[choice].name+(defs[choice].trap?' (walkable).':'.'))};

$('galleryOpen').onclick=()=>{buildGallery();$('gallery').showModal()};$('galleryClose').onclick=()=>$('gallery').close();
$('view').onclick=()=>{view=view==='iso'?'flat':'iso';$('view').textContent=view==='iso'?'View: 3D':'View: Top-down';resetCamera()};

function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;cameraStep(dt);for(let i=0;i<speed;i++)update(dt);draw();requestAnimationFrame(frame)}requestAnimationFrame(frame);initWebGL();
