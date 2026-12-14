function createCraftedMaterials(THREE){
  function makeMaterialTexture(kind){
   const N=128, data=new Uint8Array(N*N*4);let seed=2718;
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){let n=random(),v;
    if(kind==='wood'){let grain=Math.sin(x*.34+Math.sin(y*.067)*1.7)+.4*Math.sin(x*.91+y*.026);v=203+grain*17+n*20;if(x%32===0)v*=.71}
    else if(kind==='cloth'){let warp=(x%4===0?-.08:.035),weft=(y%4===0?-.06:.025);v=220*(1+warp+weft)+n*17}
    else if(kind==='roof'){const row=Math.floor(y/16),u=(x+(row%2)*8)%16,edge=y%16;v=212+n*24+Math.sin(u/16*Math.PI)*15;if(edge<2||u<1)v*=.70;else if(edge<4)v*=1.05}
    else if(kind==='stone'){v=205+n*32+Math.sin(x*.14+y*.17)*8;if(n<.035)v-=34}
    else {v=215+n*30+Math.sin(y*.7)*3;if(n<.025)v-=35}
    let i=(y*N+x)*4;data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,v));data[i+3]=255;
   }
   const tex=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
  }
  const textures={stone:makeMaterialTexture('stone'),wood:makeMaterialTexture('wood'),metal:makeMaterialTexture('metal'),cloth:makeMaterialTexture('cloth'),roof:makeMaterialTexture('roof')};
  const craftedMaterials={};
  function craftMat(name,c,kind,metalness,roughness){craftedMaterials[name]=new THREE.MeshStandardMaterial({color:c,map:textures[kind],roughness,metalness});}
  craftMat('stone','#969081','stone',.04,.93);craftMat('stoneLight','#b7ad95','stone',.02,.91);craftMat('stoneDark','#65665e','stone',.04,.95);
  craftMat('mortar','#454b45','stone',0,1);craftMat('wood','#8c5d38','wood',0,.87);craftMat('woodLight','#b18353','wood',0,.78);craftMat('woodDark','#503a2c','wood',0,.94);
  craftMat('iron','#46565f','metal',.67,.48);craftMat('steel','#8b9ba1','metal',.62,.39);craftMat('bronze','#b18249','metal',.64,.47);craftMat('copper','#a16a46','metal',.54,.48);craftMat('black','#202a2d','metal',.25,.8);craftMat('red','#854332','metal',.23,.68);
  craftMat('rope','#d1b58b','wood',0,.97);craftMat('cloth','#783e30','wood',0,1);
  craftedMaterials.glow=new THREE.MeshStandardMaterial({color:'#ffb74b',emissive:'#ff6a19',emissiveIntensity:1.1,roughness:.55});
  craftMat('basalt','#50464a','stone',.04,.88);craftMat('sandstone','#b1926c','stone',.02,.9);craftMat('frozenStone','#7997a4','stone',.08,.86);
  craftMat('verdigris','#48685b','metal',.45,.62);craftMat('gold','#d6ae59','metal',.55,.38);craftMat('silver','#c3ccd1','metal',.5,.38);
  craftMat('ceramic','#6a4b65','stone',.06,.62);craftMat('obsidian','#3b444e','stone',.3,.56);
  function arcMat(name,color,emissive,energy,roughness=.34,metalness=.12){craftedMaterials[name]=new THREE.MeshStandardMaterial({color,emissive,emissiveIntensity:energy,roughness,metalness});}
  arcMat('ember','#df542b','#a6290c',.48);arcMat('fireCore','#ffb253','#ff590b',1.25,.49);arcMat('sunCore','#ffe0a0','#ff9e26',1.45);
  arcMat('iceCrystal','#74b6d2','#327b9f',.23,.23,.18);arcMat('iceCore','#c1ecfa','#6bb7e6',.65,.2,.12);
  arcMat('venomGlass','#669b42','#497a19',.24,.24,.1);arcMat('venomCore','#b9e861','#83ad2f',.67,.27);arcMat('electric','#c3baff','#7c64e6',1.0,.28);
  craftMat('moss','#647b37','stone',0,.97);craftMat('leafDark','#315c29','wood',0,.93);craftMat('leafGreen','#67933b','wood',0,.87);craftMat('leafLight','#b6d45c','wood',0,.82);craftMat('thornIvory','#bca36a','wood',0,.83);
  craftMat('leafMid','#82ac3f','wood',0,.84);craftMat('briarRed','#754137','wood',0,.88);craftMat('briarLeaf','#a13d46','wood',0,.83);
  craftMat('waterSlate','#46596b','stone',.05,.82);craftMat('waterSlateLight','#718395','stone',.06,.78);craftMat('waterSlateDark','#293746','stone',.08,.85);
  arcMat('waterJewel','#38dfff','#008edc',1.7,.23);
  arcMat('waterFoam','#c2f3ff','#68cde9',.75,.3);
  for(const k of ['leafDark','leafGreen','leafLight','leafMid','briarLeaf'])craftedMaterials[k].side=THREE.DoubleSide;
  arcMat('natureCore','#d8ff76','#9cfa34',1.65);arcMat('waterDeep','#256a9a','#175787',.3,.28);arcMat('waterFlow','#4cb8e5','#238fc4',.6,.22);arcMat('waterCore','#a8efff','#41bded',1.25,.2);
  arcMat('electricCore','#e9dcff','#b398ff',1.5,.22);

craftMat('roofRed','#944c3f','roof',.03,.86);craftMat('roofBlue','#3f6577','roof',.05,.83);craftMat('roofGreen','#416459','roof',.04,.87);craftMat('roofEdge','#60443a','wood',0,.86);craftMat('plaster','#d5c5a6','stone',0,.95);craftMat('linen','#e7d8b5','cloth',0,1);craftMat('clothRed','#a04438','cloth',0,1);craftMat('clothGreen','#47794e','cloth',0,1);craftMat('clothPurple','#67517b','cloth',0,1);craftMat('clothBlue','#4b7191','cloth',0,1);craftMat('clothBlack','#303740','cloth',0,1);craftMat('glassBlue','#4c798c','metal',.12,.3);craftMat('glassGold','#c6a55e','metal',.16,.35);
// Separate animated fabric; its UV-based wave keeps the hanging top edge anchored.
  const flagN=128,flagPixels=new Uint8Array(flagN*flagN*4);
  for(let y=0;y<flagN;y++)for(let x=0;x<flagN;x++){let i=(y*flagN+x)*4;let border=x<5||x>122||y<5||y>122,cross=(Math.abs(x-64)<5&&y>26&&y<102)||(Math.abs(y-69)<5&&x>39&&x<89),shade=.91+.04*Math.sin(x*Math.PI/2)+.03*Math.sin(y*Math.PI/2);const rgb=border||cross?[214,174,89]:[160,53,44];for(let k=0;k<3;k++)flagPixels[i+k]=rgb[k]*shade;flagPixels[i+3]=255}
  const flagTex=new THREE.DataTexture(flagPixels,flagN,flagN,THREE.RGBAFormat);flagTex.colorSpace=THREE.SRGBColorSpace;flagTex.magFilter=THREE.LinearFilter;flagTex.minFilter=THREE.LinearMipmapLinearFilter;flagTex.generateMipmaps=true;flagTex.needsUpdate=true;
  const bannerTime={value:0};const banner=new THREE.MeshStandardMaterial({map:flagTex,roughness:1,metalness:0,side:THREE.DoubleSide});
  banner.userData.waveTime=bannerTime;banner.onBeforeCompile=shader=>{shader.uniforms.bannerTime=bannerTime;shader.vertexShader='uniform float bannerTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z += sin(position.x * 0.31 + bannerTime * 2.8 + position.y * 0.17) * clamp((46.0 - position.y)/20.0,0.0,1.0) * 1.5;');};banner.customProgramCacheKey=()=> 'civil-banner-wave-v1';craftedMaterials.bannerFabric=banner;
  return craftedMaterials;
}
