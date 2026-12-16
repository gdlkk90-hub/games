function createForest(kit){const {THREE,halfField,tileWidth,worldHalf,landHeight,clearOfEndpoints,riverClear,cylinder,pineGeo,sphereGeo,rockGeo,mat,scenery}=kit;
  // Forest belt: instancing keeps the dozens of trees and their shadows affordable.
  function buildForest(){
    let state=94013;const rng=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
    const list={trunk:[],dark:[],mid:[],light:[],oakDark:[],oakLight:[],rock:[],bush:[],grass:[],flower:[],stump:[],log:[],farPine:[],farOak:[],farTrunk:[]};
    const add=(k,x,y,z,w,h,d,rot=0,tilt=0)=>list[k].push([x,y,z,w,h,d,rot,tilt]);
    const positions=[];
    function clearOfStructures(x,y,pad=0){
      let e=halfField-24+60;if(mapId==='labyrinth'&&Math.abs(Math.abs(x)-halfField)<285+pad&&Math.abs(Math.abs(y)-halfField)<285+pad)return false;
      // Clear the actual cave and keep footprints on every compass side.
      if(Math.max(Math.abs(x),Math.abs(y))>worldHalf-38-pad)return false;if(!clearOfEndpoints(x,y,pad))return false;
      return Math.max(Math.abs(x),Math.abs(y))>halfField+20+pad&&riverClear(x,y,15+pad);
    }
    function plant(x,y,far=false){
      if(!clearOfStructures(x,y,far?5:10))return false;
      if(!far&&positions.some(p=>Math.hypot(p[0]-x,p[1]-y)<24))return false;
      if(!far)positions.push([x,y]);
      let base=landHeight(x,y)+.5,h=42+rng()*55,r=12+rng()*12,rot=rng()*Math.PI*2,oak=rng()<.17;
      if(far){
        h*=1.12;r*=1.13;add('farTrunk',x,y,base+h*.24,3,h*.48,3,rot);
        add(oak?'farOak':'farPine',x,y,base+h*.64,r,h*.68,r,rot);
        if(!oak)add('farPine',x,y,base+h*.91,r*.59,h*.47,r*.59,rot+.4);
        return true;
      }
      if(oak){
        add('trunk',x,y,base+h*.25,3.4,h*.50,3.4,rot);
        add('oakDark',x,y,base+h*.56,r*1.12,h*.30,r*1.0,rot);
        add('oakLight',x-r*.36,y+r*.27,base+h*.72,r*.70,h*.25,r*.76,rot);
        add('oakLight',x+r*.48,y-r*.21,base+h*.66,r*.74,h*.25,r*.68,rot);
        add('oakDark',x+r*.15,y,base+h*.85,r*.60,h*.19,r*.60,rot);
      }else{
        add('trunk',x,y,base+h*.27,2.8,h*.54,2.8,rot);
        for(let layer=0;layer<3;layer++){let ratio=1-layer*.20;add(['dark','mid','light'][layer],x,y,base+h*(.42+layer*.21),r*ratio,h*.54,r*ratio,rot+layer*.13)}
      }
      if(rng()<.38)add('bush',x+9,y-8,base+4,8+rng()*4,5,7,rot);
      if(rng()<.2)add('rock',x-11,y+12,base+4,6+rng()*4,4+rng()*4,8,rot);
      if(rng()<.07){add('stump',x+13,y+12,base+3,4,6,4,rot);add('log',x+20,y+14,base+2.5,3,17,3,rot,Math.PI/2)}
      return true;
    }
    // Dense mixed forest around all sides, including the corners and the land behind the caves.
    const nearLimit=Math.min(worldHalf-40,halfField+360);for(let y=-nearLimit;y<=nearLimit;y+=43)for(let x=-nearLimit;x<=nearLimit;x+=43){
      if(Math.max(Math.abs(x),Math.abs(y))<halfField+15)continue;
      if(rng()<.88)plant(x+(rng()-.5)*30,y+(rng()-.5)*30);
    }
    // Broader woods across the ENTIRE surrounding landscape, using cheaper low-poly trees.
    for(let y=-worldHalf+36;y<worldHalf;y+=75)for(let x=-worldHalf+36;x<worldHalf;x+=75){
      if(Math.max(Math.abs(x),Math.abs(y))<nearLimit+20)continue;
      if(rng()<.79)plant(x+(rng()-.5)*48,y+(rng()-.5)*48,true);
    }
    // Woodland floor and flowers, without blocking the river or the endpoints.
    for(let j=0;j<750;j++){let side=j%4,along=(rng()-.5)*(tileWidth+300),out=halfField+10+rng()*180,sign=side===0||side===3?-1:1;let x=side%2===0?along:sign*out,y=side%2===0?sign*out:along;if(!clearOfStructures(x,y,1))continue;
      let base=landHeight(x,y)+.5;add('grass',x,y,base+2,1.8,3+rng()*4,1.8,rng()*6);
      if(j%4===0)add('flower',x,y,base+3.2,1.8,1.1,1.8,rng()*6);
      if(j%9===0)add('bush',x,y,base+3,6,4,5,rng()*6);
    }
    const farCone=new THREE.ConeGeometry(1,1,6),farBall=new THREE.IcosahedronGeometry(1,0),farStem=new THREE.CylinderGeometry(.8,1,1,5);
    const assets={trunk:[cylinder,mat('#654b35')],dark:[pineGeo,mat('#214b35')],mid:[pineGeo,mat('#315d37')],light:[pineGeo,mat('#4b7440')],oakDark:[sphereGeo,mat('#426e42')],oakLight:[sphereGeo,mat('#779950')],rock:[rockGeo,mat('#737c6d')],bush:[sphereGeo,mat('#65854b')],grass:[pineGeo,mat('#78964f')],flower:[sphereGeo,mat('#edcb76')],stump:[cylinder,mat('#916b43')],log:[cylinder,mat('#79593e')],farPine:[farCone,mat('#395f40')],farOak:[farBall,mat('#537849')],farTrunk:[farStem,mat('#654b35')]};
    // Spatial batches allow the GPU to cull the woods outside the camera view.
    const dummy=new THREE.Object3D();for(let [k,items] of Object.entries(list)){
      if(!items.length)continue;let [geo,material]=assets[k],groups=new Map();
      for(let item of items){let key=Math.floor(item[0]/440)+':'+Math.floor(item[1]/440);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item)}
      for(let group of groups.values()){
        let m=new THREE.InstancedMesh(geo,material,group.length);group.forEach(([x,y,z,w,h,d,rot,tilt],i)=>{dummy.position.set(x,z,y);dummy.scale.set(w,h,d);dummy.rotation.set(0,rot,tilt);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});
        m.userData.forestCount=group.length;m.userData.forestDetail=k.startsWith('far')?'far':['grass','flower','bush'].includes(k)?'ground':'near';m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.castShadow=!k.startsWith('far')&&!['grass','flower','bush'].includes(k);m.receiveShadow=!k.startsWith('far');scenery.add(m)
      }
    }
    return Object.fromEntries(Object.entries(list).map(([k,v])=>[k,v.length]));
  }
  const forestCounts=buildForest();

return forestCounts;
}
