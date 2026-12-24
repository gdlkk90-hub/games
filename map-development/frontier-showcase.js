import {createStudioFactory} from './studio-towers.js?v=3';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';

// Positions are fractional or whole battlefield tiles. All art stays outside
// the simulation and uses the same scale as the playable test.
export const FRONTIER_ART_TOWERS=Object.freeze([
 ['arrow',1,-3,-7],['arrow',3,-3,-4],
 ['cannon',1,3,-7],['cannon',3,3,-4],
 ['ice',1,-3,0],['ice',3,-3,3],
 ['shock',1,3,0],['shock',3,3,3],
]);
export const FRONTIER_ART_ENEMIES=Object.freeze([
 // The 34, 41 and 43 unit heights are the Foundry base hitbox heights in
 // infantry.js, troll.js and frost-golem.js (48 world units per tile).
 ['skeleton',34,-.55,-8],['skeleton',34,.55,-6.5],
 ['orc',41,-.55,-4],['orc',41,.55,-1],
 ['golem',43,0,2],['skeleton',34,-.6,5]
]);
export function createFrontierShowcase(T,{parent,unit=2.6,onStatus=()=>{}}){
 const group=new T.Group();group.name='Frontier battle art preview';parent.add(group);
 const scale=unit/48,mixers=[],factory=createStudioFactory(T);
 for(const [kind,tier,x,z] of FRONTIER_ART_TOWERS){
  const tower=factory(kind,tier);tower.name=kind+' · Tier '+tier;tower.position.set(x*unit,0,z*unit);tower.scale.setScalar(scale);group.add(tower);
  const head=tower.getObjectByName('Weapon_Head');if(head)head.rotation.y=x<0?-Math.PI/2:Math.PI/2;
 }
 const loader=new GLTFLoader(),jobs=new Map(),failed=new Set(),count=FRONTIER_ART_ENEMIES.length;
 let loaded=0;
 function asset(family){
  if(!jobs.has(family))jobs.set(family,loader.loadAsync(new URL('../maze-defence/assets/models/enemy/rigged/'+family+'-base.glb',import.meta.url).href));
  return jobs.get(family);
 }
 onStatus('8 towers · loading Foundry enemies…');
 const ready=Promise.allSettled(FRONTIER_ART_ENEMIES.map(async([family,height,x,z])=>{
  try{
   const gltf=await asset(family),model=cloneSkeleton(gltf.scene);model.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   if(!(size.y>0))throw new Error('Empty '+family+' model');
   model.position.sub(center);model.position.y+=size.y/2;
   const root=new T.Group();root.name=family;root.add(model);root.position.set(x*unit,0,z*unit);root.rotation.y=Math.PI/2;root.scale.setScalar(height*scale/size.y);
   group.add(root);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
   const clip=gltf.animations?.find(c=>/idle|stand/i.test(c.name))||gltf.animations?.find(c=>/walk|run|move|march/i.test(c.name))||gltf.animations?.[0];
   if(clip){const mixer=new T.AnimationMixer(model);mixer.clipAction(clip).play();mixers.push(mixer)}
   loaded++;
  }catch(error){failed.add(family);console.warn('Frontier showcase model unavailable:',family,error)}
 })).then(()=>{
  onStatus(failed.size?'8 towers · '+loaded+'/'+count+' enemies loaded · unavailable: '+Array.from(failed).join(', '):'8 towers · '+loaded+' Foundry enemies · gameplay scale');
  return {loaded,failed:[...failed]};
 });
 let last=null;
 return {group,ready,tick(t){const dt=last===null?0:Math.min(.075,Math.max(0,(t-last)*.001));last=t;for(const mixer of mixers)mixer.update(dt)}};
}
