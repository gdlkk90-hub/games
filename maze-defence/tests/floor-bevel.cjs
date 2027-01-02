const assert=require('node:assert/strict');
require('../assets/models/environment/floor-bevel.js');
class Color {constructor(n){this.r=(n>>16)/255;this.g=((n>>8)&255)/255;this.b=(n&255)/255}clone(){return Object.assign(Object.create(Color.prototype),this)}lerp(c,a){for(const k of ['r','g','b'])this[k]+=(c[k]-this[k])*a;return this}}
class BufferGeometry{constructor(){this.attributes={}}setAttribute(k,v){this.attributes[k]=v}computeBoundingSphere(){this.bounded=true}}
class Float32BufferAttribute{constructor(a,n){this.array=Float32Array.from(a);this.count=a.length/n}}
class MeshBasicMaterial{constructor(p){Object.assign(this,p)}}
class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.userData={}}}
const T={Color,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Mesh,DoubleSide:2};
for(const columns of [17,21,25,41,61]){
 const parent={children:[],add(m){this.children.push(m)}},size=48;
 const m=globalThis.AetherisFloorBevel.addGrid(T,{parent,columns,size,valid:i=>i!==0,height:()=>2});
 const pos=m.geometry.attributes.position.array;
 assert.equal(m.userData.tileCount,columns*columns-1);
 assert.equal(m.geometry.attributes.position.count,24*(columns*columns-1));
 assert.equal(m.geometry.attributes.color.count,m.geometry.attributes.position.count);
 assert.equal(parent.children.length,1);assert.equal(m.material.depthWrite,false);assert.equal(m.raycast(),undefined);
 for(let i=0;i<pos.length;i+=3){assert.ok(Math.abs(pos[i])<columns*size/2);assert.ok(Math.abs(pos[i+2])<columns*size/2);assert.ok(pos[i+1]>2&&pos[i+1]<3)}
}
const m=globalThis.AetherisFloorBevel.addGrid(T,{parent:{add(){}},columns:3,rows:2,size:1,originX:8.5,originZ:-4.5,valid:i=>i===4,theme:'abyss'});
assert.equal(m.userData.tileCount,1);const p=m.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3){assert.ok(p[i]>9.5&&p[i]<10.5);assert.ok(p[i+2]>-3.5&&p[i+2]<-2.5)}
console.log('Floor bevel geometry, grid alignment, obstacle exclusion, and non-interactive rendering passed.');
