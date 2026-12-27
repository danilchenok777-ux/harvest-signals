import * as T from '../vendor/three/three.module.min.js'
import {random} from './world.js'
export const teal=0x138786,mint=0x40bcb1,white=0xfff3d5,dark=0x203b49,steel=0x466375,yellow=0xffb52e,red=0xe85834,copper=0xd2793c
const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,10),ball=new T.DodecahedronGeometry(.5),cone=new T.ConeGeometry(.5,1,7)
const mat=new T.MeshLambertMaterial({vertexColors:true})
export const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:30,specular:0x343333})
const v=new T.Vector3(),n=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),up=new T.Vector3(0,1,0),c=new T.Color()
export class Batch{
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 add(g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,custom=false){
  const {position:P,normal:A}=g.attributes,start=this.p.length/3
  c.set(color)
  if(!custom)q.setFromEuler(e.set(rx,ry,rz,'YXZ'))
  for(let i=0;i<P.count;i++){
   v.fromBufferAttribute(P,i)
   const ao=.92+v.y*.16
   v.set(v.x*w,v.y*h,v.z*d).applyQuaternion(q)
   n.fromBufferAttribute(A,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q)
   this.p.push(v.x+x,v.y+y,v.z+z);this.n.push(n.x,n.y,n.z);this.c.push(c.r*ao,c.g*ao,c.b*ao)
  }
  if(g.index)for(const i of g.index.array)this.i.push(start+i)
  else for(let i=0;i<P.count;i++)this.i.push(start+i)
 }
 box(...a){this.add(cube,...a)}
 cyl(col,x,y,z,r,h,rx=0,rz=0){this.add(rod,col,x,y,z,r,h,r,rx,0,rz)}
 rock(...a){this.add(ball,...a)}
 cone(col,x,y,z,r,h){this.add(cone,col,x,y,z,r,h,r)}
 beam(col,x,y,z,X,Y,Z,r,s=r){
  v.set(X-x,Y-y,Z-z);const len=v.length()
  if(!len)return
  q.setFromUnitVectors(up,v.normalize())
  this.add(cube,col,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,s,0,0,0,true)
 }
 face(col,a,b,d){
  const i=this.p.length/3
  c.set(col);v.fromArray(b).sub(n.fromArray(a));n.fromArray(d).sub(new T.Vector3(...a));v.cross(n).normalize()
  for(const p of [a,b,d]){this.p.push(...p);this.c.push(c.r,c.g,c.b);this.n.push(v.x,v.y,v.z)}
  this.i.push(i,i+1,i+2)
 }
 geo(){
  const g=new T.BufferGeometry()
  for(const [k,a] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
  g.setIndex(this.i)
  return g
 }
 mesh(parent,m=mat){const obj=new T.Mesh(this.geo(),m);parent?.add(obj);return obj}
}
export function texture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'))
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 return tex
}
function sign(scene,text,x,y,z,w,bg='#123b46',rot=0){
 const map=texture(512,112,g=>{
  g.fillStyle=bg;g.fillRect(0,0,512,112);g.fillStyle='#ffe8ac';g.font='900 62px Arial';g.textAlign='center'
  g.fillText(text,256,78,464)
 })
 const m=new T.Mesh(new T.PlaneGeometry(w,w*112/512),new T.MeshBasicMaterial({map}))
 m.position.set(x,y,z);m.rotation.y=rot;scene.add(m)
}
export function landscape(scene){
 const rng=random(819)
 const sky=new T.Mesh(new T.SphereGeometry(133,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 dir;void main(){vec3 v=normalize(dir);float f=smoothstep(-.12,.58,v.y);float a=distance(v,normalize(vec3(-.5,.35,-1.)));gl_FragColor=vec4(mix(vec3(1.,.917,.728),vec3(.216,.68,.887),pow(f,.58))+vec3(1.,.72,.24)*(.22*exp(-a*4.)+.66*(1.-smoothstep(.055,.057,a))),1.);}'
 }))
 sky.renderOrder=500;scene.add(sky)
 const rotors=[]
 for(let k=0;k<8;k++){
  const b=new Batch()
  for(let j=0;j<7;j++){
   const a=(k+j/7)*Math.PI/4,x=Math.sin(a),z=Math.cos(a),r=72+rng()*16,h=10+rng()*24
   b.cone(0x618698,x*r,h-25,z*r,52,50)
   b.cone(0xe5efe9,x*r,h-5.9,z*r,12.5,12)
   const dist=52+rng()*10,Y=-6+rng()*13
   for(let l=0;l<4;l++)b.rock([0x4b6571,0x6d8382,0xbb8d70,0x83a26a][l],x*dist,Y-19+l*4,z*dist,20-l*1.6,26-l*3,21-l*2,0,a,.08)
   for(let t=0;t<5;t++){
    const X=x*dist+rng()*6-3,Z=z*dist+rng()*6-3,H=1.6+rng()*5
    b.cone(t%2?0x225e57:0x33776a,X,Y+H*.5,Z,H*.5,H)
   }
   if(j%4===0){
    const X=x*dist,Z=z*dist,l=11+rng()*8
    b.cyl(white,X,Y+l/2,Z,.72,l)
    b.cyl(red,X,Y+l-2,Z,.74,.65)
    const rotor=new Batch()
    for(let i=0;i<3;i++){
     const t=i*Math.PI*2/3
     rotor.box(white,-Math.sin(t)*3,Math.cos(t)*3,0,.48,6,.22,0,0,t)
     rotor.box(red,-Math.sin(t)*5.8,Math.cos(t)*5.8,0,.49,.72,.23,0,0,t)
    }
    rotor.cyl(steel,0,0,0,1.1,1.8,Math.PI/2)
    const m=rotor.mesh(scene);m.position.set(X,Y+l,Z);m.rotation.y=-.38;rotors.push(m)
   }
   if(j%3===0)for(let t=0;t<5;t++)b.rock(0xfff9e9,x*74+t*4,21+8*j/7+rng()*2,z*74,14,2+rng()*4,9)
  }
  b.mesh(scene)
 }
 const ground=new Batch()
 ground.box(0x75bacc,0,-20,0,210,1,210)
 for(let i=0;i<39;i++){
  const x=i%2?i*1.48-17:i%4?42:-18,z=i%2?i%4===1?17:-17:i*.9-17
  ground.rock(0x735852,x,x>18?-17:-13,z,11,23,11,0,i)
 }
 ground.mesh(scene)
 return {sky,rotors}
}
function deck(scene,x,y,w){
 const map=texture(512,512,g=>{
  const r=random(247)
  g.fillStyle='#cdac85';g.fillRect(0,0,512,512)
  for(let i=0;i<16;i++){
   g.fillStyle=['#e3be8b','#eac896','#e1b784','#dfbc95'][r()*4|0];g.fillRect(0,i*32,512,30)
   for(let l=0;l<52;l++){
    g.fillStyle=r()<.5?'#542a0c12':'#ffffff22';g.fillRect(r()*512,i*32+r()*28,r()*98,1)
   }
   for(const X of [5,505]){g.fillStyle='#8d765d';g.fillRect(X,i*32+6,3,3);g.fillRect(X,i*32+22,3,3)}
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/4,9)
 const m=new T.Mesh(new T.PlaneGeometry(w,36),new T.MeshLambertMaterial({map}))
 m.position.set(x,y-.008,0);m.rotation.x=-Math.PI/2;scene.add(m)
}
export function station(scene){
 const b=new Batch(),sh=new Batch(),fabric=new Batch()
 deck(scene,0,0,36);deck(scene,30,-5,24)
 function rail(x,y,z,X,Y,Z){
  const count=Math.ceil(Math.hypot(X-x,Z-z)/2.4)
  for(let i=0;i<=count;i++){
   const f=i/count,u=x+(X-x)*f,v=y+(Y-y)*f,w=z+(Z-z)*f
   b.box(dark,u,v+.56,w,.105,1.12,.105)
   b.box(yellow,u,v+.93,w,.12,.16,.12)
   sh.beam(0xffffff,u,v+.01,w,u+1.27,v+.01,w-.65,.08,.025)
  }
  for(const h of [.42,1.08])b.beam(h>1?yellow:steel,x,y+h,z,X,Y+h,Z,.09)
 }
 for(const [x,y,w] of [[0,0,36],[30,-5,24]]){
  b.box(dark,x,y-.45,0,w,.86,36)
  for(const s of [-1,1]){
   rail(x-w/2,y,17.9*s,x+w/2,y,17.9*s)
   b.box(teal,x,y-.36,18*s,w,.42,.15)
  }
  rail(x===0?-17.9:41.9,y,-18,x===0?-17.9:41.9,y,18)
 }
 for(const [a,d] of [[-18,-14],[-10,10],[14,18]])rail(18,0,a,18,0,d)
 for(let i=0;i<20;i++){
  b.box(steel,18+i*.4+.2,-i*.25-.14,-12,.415,.24,4)
  b.box(yellow,18+i*.4+.39,-i*.25-.025,-12,.055,.04,4)
  b.box(teal,-14,4.86-i*.25,5.25+i*.5,3,.25,.51)
 }
 for(const s of [-1,1]){
  rail(18,0,-12+2*s,26,-5,-12+2*s)
  rail(-14+s*1.5,5,5,-14+s*1.5,0,15)
  rail(-14+s*1.5,5,-10,-14+s*1.5,5,5)
 }
 rail(-15.5,5,-10,-12.5,5,-10)
 b.box(steel,-14,4.85,-2.5,3,.3,15)
 for(let z=-10;z<=5;z+=5)for(const x of [-15.4,-12.6]){b.box(dark,x,2.5,z,.25,5,.25);b.beam(teal,x,1,z,x,4.9,z+4,.15)}
 // Open workshop
 for(const x of [-3,3]){
  b.box(teal,x,1.8,16.8,.22,3.6,2.4)
  b.box(teal,x,.48,14.4,.22,.96,2.4)
  b.box(teal,x,3.05,14.4,.22,1.1,2.4)
  b.box(dark,x,1.8,13.2,.28,3.6,.22)
  b.box(yellow,x,1.2,13.2,.3,.35,.24)
  for(const h of [1,2.48])b.box(white,x,h,14.4,.33,.09,2.4)
  for(const z of [14.4,15.6])b.box(dark,x,1.74,z,.14,1.5,.13)
 }
 b.box(steel,0,3.7,15,7,.24,6.8)
 b.box(teal,0,1.85,17.75,6,3.7,.15)
 for(let i=-3;i<=3;i++)b.box(mint,i,3.86,15,.1,.14,6.9)
 sign(scene,'МАСТЕРСКАЯ',0,3.35,11.55,3.3,'#103d43',Math.PI)
 // Tensioned triangular cloth panels and orange pennants
 const mast=(x,y,z)=>{
  b.cyl(white,x,y/2,z,.28,y);b.cyl(dark,x,1,z,.46,2)
  for(const h of [2,2.6,y-1])b.cyl(red,x,h,z,.31,.32)
  b.box(red,x+1,y-.24,z,2,.65,.08,0,0,-.08)
  sh.box(white,x+6,.012,z-3,13.4,.009,.23,0,.464)
  return [x,y-1,z]
 }
 const A=mast(-11,15,5),B=mast(11,16,5),C=mast(0,21,-11),D=mast(-11,12,-14),E=mast(11,13,-14)
 function sail(a,b,c){
  const point=(i,j)=>{
   const u=i/10,v=j/10,w=1-u-v
   return a.map((f,k)=>f*w+b[k]*u+c[k]*v-(k===1?6*(u*v+w*u+v*w):0))
  }
  for(let i=0;i<10;i++)for(let j=0;j<10-i;j++){
   const p=point(i,j),q=point(i+1,j),r=point(i,j+1),col=i===0?0xffd584:0xfffbed
   fabric.face(col,p,q,r)
   if(i+j<9)fabric.face(col,r,q,point(i+1,j+1))
  }
 }
 sail(A,D,C);sail(C,E,B);sail(A,C,[1,17.8,2]);sail(B,[1,17.8,2],C)
 for(const [a,d] of [[A,B],[A,D],[B,E],[D,C],[C,E]]){
  b.beam(dark,...a,...d,.047)
  if(a===A&&d===B)for(let i=1;i<18;i++){
   const x=-11+22*i/18,y=14+i/18
   fabric.face(i%3===0?red:i%3===1?yellow:teal,[x-.37,y,5],[x+.37,y,5],[x,y-.78,5.2])
  }
 }
 fabric.mesh(scene,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 for(const [x,z,title] of [[-3.5,9,'ПРИЁМНИК'],[-6,10,'ЛОТОК'],[4,14,'ОТГРУЗКА'],[36,0,'ОТГРУЗКА'],[14,0,'ВНИЗ'],[22,0,'НАВЕРХ']]){
  const y=x>18?-5:0
  sh.box(white,x+.62,y+.015,z-.37,2.8,.012,2,.0,.32)
  b.box(dark,x,y+.17,z,1.87,.34,1.76)
  b.box(teal,x,y+.76,z,1.7,1.2,1.5)
  b.box(mint,x,y+1.39,z,1.94,.19,1.78)
  b.box(dark,x,y+1.5,z,1.55,.06,1.4)
  b.box(yellow,x,y+1.54,z-.72,1.84,.09,.15)
  b.box(dark,x,y+1.83,z-.83,1.92,.57,.11)
  sign(scene,title,x,y+1.83,z-.765,1.9)
  sign(scene,title,x,y+1.83,z-.895,1.9,'#123b46',Math.PI)
  for(let i=-3;i<=3;i++)b.box(i%2?yellow:dark,x+i*.21,y+.42,z+.78,.15,.17,.05,0,0,-.4)
  b.cyl(copper,x-.8,y+1,z+.73,.13,1.62)
  b.cyl(white,x+.54,y+1,z+.755,.38,.09,Math.PI/2)
  b.beam(red,x+.54,y+1,z+.81,x+.63,y+1.11,z+.81,.03)
  b.box(0x8affde,x-.18,y+1,z+.765,.55,.2,.04)
 }
 for(const z of [9.9,14.1]){
  for(const x of [16.1,19.9])b.box(dark,x,-.6,z,.24,9,.24)
  b.box(yellow,18,3.9,z,4.3,.35,.28)
 }
 sign(scene,'ПОДЪЁМНИК',18,3.5,12,3,'#154950',-Math.PI/2)
 const lift=new Batch()
 lift.box(yellow,18,0,12,4,.14,4);lift.box(steel,18,.08,12,3.76,.08,3.76)
 for(const z of [10.1,13.9])lift.box(teal,18,.6,z,3.7,1,.12)
 // Pipes and drying silos
 for(let j=0;j<3;j++){
  const x=29+j*4
  b.cyl(teal,x,-1.7,-16,3.3,6.6);b.cone(white,x,2.3,-16,3.6,1.5)
  for(const y of [-4,0,1.45])b.cyl(copper,x,y,-16,3.41,.21)
  b.cyl(copper,x,-2,-14.25,.38,5)
  b.cyl(copper,x,.5,-15,.38,1.6,Math.PI/2)
 }
 for(const y of [-4,-3.35])b.cyl(copper,30,y,-13.92,.43,21,0,Math.PI/2)
 for(const z of [-.33,.33]){
  b.beam(copper,14,1,z,17,1,z,.28);b.beam(copper,17,1,z,20,-4,z,.28);b.beam(copper,20,-4,z,22,-4,z,.28)
 }
 for(const z of [8,10,12])for(const x of [3.09,4.91])b.box(white,x,.012,z,.065,.015,1.8)
 for(let j=0;j<5;j++){
  const z=12.4+j*1.13
  sh.box(white,4,.012,z-1,7,.01,.21,0,.4)
 }
 for(const x of [8.5,10.5,12.5]){
  for(let j=0;j<(x===10.5?3:2);j++){
   b.box(0xf3ae37,x,j*.89+.445,16.6,1.95,.88,1.24)
   for(const d of [-.54,.54])b.box(0x97622c,x+d,j*.89+.445,16.6,.077,.91,1.27)
  }
  sh.box(white,x+1,.012,16,3,.01,1.7,0,.35)
 }
 b.mesh(scene)
 sh.mesh(scene,new T.MeshBasicMaterial({color:0x241f32,transparent:true,opacity:.26,depthWrite:false}))
 return lift.mesh(scene,metal)
}

