import * as T from '../vendor/three/three.module.min.js'
import {N,X,Z,height,scale,random,chunk,clamp} from './world.js'
import {Batch,texture,landscape,station,metal,yellow,teal,white} from './art.js'
import {shovel,capsule,mechanism,model} from './models.js'
import {dx,dz,base} from './build.js'
function straw(){
 const rng=random(343)
 const map=texture(512,512,g=>{
  g.fillStyle='#e49e31';g.fillRect(0,0,512,512)
  for(let i=0;i<18000;i++){
   const x=rng()*512,y=rng()*512,a=rng()*Math.PI*2,l=5+rng()*24
   g.strokeStyle=['#fff194','#ffce4b','#a4541a','#ffdd7b','#8b4718','#ffb634'][rng()*6|0]
   g.lineWidth=.75+1.45*rng();g.globalAlpha=.4+.56*rng()
   g.beginPath()
   for(let u=x>482?-512:0;u<=(x<30?512:0);u+=512)
   for(let v=y>482?-512:0;v<=(y<30?512:0);v+=512){
    g.moveTo(x+u,y+v);g.lineTo(x+u+l*Math.cos(a),y+v+l*Math.sin(a))
   }
   g.stroke()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshLambertMaterial({map,vertexColors:true})
}
function pile(scene){
 const mat=straw(),tiles=[],rng=random(932)
 const tuft=new Batch()
 for(let j=0;j<8;j++){
  const x=rng()*.44-.22,z=rng()*.44-.22
  tuft.beam([0xffe391,0xe18c15,0xffb62a][j%3],0,-.08,0,x,.12+rng()*.33,z,.024)
 }
 const grass=tuft.geo(),tmp=new T.Matrix4()
 for(let k=0;k<16;k++){
  const a=k%4*chunk,b=(k>>2)*chunk,geo=new T.PlaneGeometry(6,6,chunk,chunk),g=geo.attributes
  geo.rotateX(-Math.PI/2);geo.translate(a/2-9,0,b/2-13)
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(g.position.count*3),3))
  const mesh=new T.Mesh(geo,mat);scene.add(mesh)
  const blades=new T.InstancedMesh(grass,metal,24);scene.add(blades)
  const seeds=Array.from({length:24},()=>[a*.5-12+rng()*6,b*.5-16+rng()*6,rng()*6])
  tiles.push({mesh,blades,a,b,g,seeds})
 }
 return (s,p)=>{
  for(let k=0;k<16;k++){
   const {mesh,blades,a,b,g,seeds}=tiles[k]
   blades.visible=(p.x-(a/2-9))**2+(p.z-(b/2-13))**2<13**2
   if(!s.dirty.has(k))continue
   let max=0
   for(let z=0,j=0;z<=chunk;z++)for(let x=0;x<=chunk;x++,j++){
    const i=a+x+(b+z)*N,H=s.h,h=H[i]/scale
    g.position.setY(j,h||-.02)
    max=Math.max(h,max)
    const nx=(H[i-1]||0)-(H[i+1]||0),nz=(H[i-N]||0)-(H[i+N]||0),f=1/Math.hypot(nx,scale,nz)
    g.normal.setXYZ(j,nx*f,scale*f,nz*f)
    const u=X(i),v=Z(i)
    g.uv.setXY(j,u*.37,v*.37)
    const light=(u>0&&v<5?Math.max(.65,1-.54*Math.exp(-((u-10+v*.42)**2))):1)*(.88+.12*Math.cos(1.5*u+v)*Math.sin(v*.84)+.06*Math.sin(v*3+u*2))
    g.color.setXYZ(j,light,light,.88*light)
   }
   for(const name of ['position','normal','color','uv'])g[name].needsUpdate=true
   mesh.visible=max>0;mesh.geometry.computeBoundingSphere()
   blades.count=0
   for(const [x,z,angle] of seeds){
    const y=height(s,x,z)
    if(y>.15)blades.setMatrixAt(blades.count++,tmp.makeRotationY(angle).setPosition(x,y,z))
   }
   blades.instanceMatrix.needsUpdate=true;blades.computeBoundingSphere()
  }
  s.dirty.clear()
 }
}
export function view(canvas,gl){
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.04,190)
 scene.add(cam);scene.fog=new T.FogExp2(0xc3e0e4,.011)
 scene.add(new T.HemisphereLight(0xfff9f0,0xe3c5b3,1.74))
 const sun=new T.DirectionalLight(0xfff1d2,2.12);sun.position.set(-23,25,13);scene.add(sun)
 const {sky,rotors}=landscape(scene),lift=station(scene),update=pile(scene),scoop=shovel(cam)
 const tmp=new T.Object3D(),vec=new T.Vector3(),col=new T.Color(),frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),2.4)
 const groups=[]
 function batch(geo,count,mat=metal){
  const m=new T.InstancedMesh(geo,mat,count);m.count=0;m.frustumCulled=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);groups.push(m);return m
 }
 function put(m,x,y,z,rot=0,rx=0,color){
  tmp.position.set(x,y,z);tmp.rotation.set(rx,rot,0,'YXZ');tmp.updateMatrix()
  if(color!==undefined)m.setColorAt(m.count,col.set(color))
  m.setMatrixAt(m.count++,tmp.matrix)
 }
 const models=Array.from({length:7},(_,t)=>[batch(model(t),540),batch(model(t,true),540)])
 const press=batch(mechanism(3),540),arm=batch(mechanism(0),540),caps=batch(capsule(),12)
 const crates=batch(new T.BoxGeometry(.245,.24,.245),4320,new T.MeshLambertMaterial())
 const lamps=batch(new T.BoxGeometry(.26,.1,.09),540,new T.MeshBasicMaterial())
 const spots=batch(new T.PlaneGeometry(2.04,1.91),540,new T.MeshBasicMaterial({color:0x392122,transparent:true,opacity:.31,depthWrite:false}))
 const grid=new T.GridHelper(20,10,0xffe797,0xfffbd3)
 grid.material.transparent=true;grid.material.opacity=.55;scene.add(grid)
 const ghostMat=new T.MeshBasicMaterial({transparent:true,opacity:.56,depthWrite:false})
 const ghost=new T.Mesh(models[0][0].geometry,ghostMat);scene.add(ghost)
 const arrows=[0,1,2].map(i=>{const a=new T.ArrowHelper(new T.Vector3(0,0,1),new T.Vector3(),1.35,i===1?0x56eaff:0xffc32c,.6,.56);scene.add(a);return a})
 const dust=batch(new T.BoxGeometry(.028,.087,.04),26,new T.MeshBasicMaterial({color:0xffdd82}))
 const glass=new T.Mesh(new T.SphereGeometry(.156,16,8),new T.MeshPhongMaterial({color:0x76fbef,transparent:true,opacity:.34,shininess:90}))
 glass.position.set(-3.68,1,9.77);glass.scale.set(1.85,.71,.5);scene.add(glass)
 const info=renderer.info.render
 let ratio=1,clock=0,step=0
 function resize(value=ratio){
  ratio=clamp(value,.6,1);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  renderer.setSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio),false)
 }
 resize()
 function draw(s,dt,alpha,menu,build,digging,moving){
  const p=s.p
  clock+=dt
  if(moving)step+=dt*10
  const fov=menu?48:s.opt.fov
  if(fov!==cam.fov){cam.fov=fov;cam.updateProjectionMatrix()}
  if(menu){
   cam.position.set(30+Math.sin(clock*.06)*2.7,13.7,31)
   cam.lookAt(-9,5.8,4)
  }else{
   cam.position.set(p.x,p.y+1.7+(moving?Math.sin(step)*.035:0),p.z)
   cam.rotation.set(p.pitch,p.yaw,0,'YXZ')
  }
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  sky.position.copy(cam.position);lift.position.y=s.lift
  for(const r of rotors)r.rotation.z=clock*.38+r.position.x
  update(s,cam.position)
  scoop.visible=!menu&&!build
  const wave=digging?Math.sin(clock*15):0
  scoop.position.set(.31+.04*wave,-.53+.045*wave+(moving?.018*Math.cos(step):.01*Math.sin(clock*2)),-.55)
  scoop.rotation.set(-1.03+.27*wave,-.22,-.38+.14*wave,'YXZ')
  if(digging){
   for(let j=0;j<18;j++){
    const f=(clock*2.7+j*.214)%1
    put(dust,digging.x+Math.cos(j*8)*f*.47,height(s,digging.x,digging.z)+1.8*f*(1-f),digging.z+Math.sin(j*8)*f*.55,j,f*7)
   }
  }
  for(const c of s.caps)if(c.state===1)put(caps,X(c.i),s.h[c.i]/scale+.43+.06*Math.sin(clock*4),Z(c.i),clock,.25)
  let n=0
  for(const c of s.caps)if(c.state===2){put(caps,-6+(n%4-1.5)*.37,1.88,9.68+(n/4|0)*.36,clock);n++}
  for(const m of s.machines.values()){
   const {x,z,r,t,q,timer}=m,y=base(x),rot=-r*Math.PI/2
   sphere.center.set(x,y+1,z)
   if(t!==6&&!frustum.intersectsSphere(sphere))continue
   const far=cam.position.distanceToSquared(sphere.center)>400
   put(models[t][+far],x,y,z,rot)
   put(spots,x+.24,y+.025,z-.15,.12,-Math.PI/2)
   if(t===0)put(arm,x,y+1.76,z,rot,m.status?0:Math.sin((s.tick+alpha)*Math.PI/5)*.41)
   if(t===3)put(press,x,y+2.05-(timer?.62*Math.sin((timer+alpha)*Math.PI/20):0),z,rot)
   if(t!==1&&t!==5)put(lamps,x+dx[r]*.41,y+.86,z+dz[r]*.41,rot,0,m.status?0xff5526:0x55ffaf)
   for(let i=0;i<q.length;i++){
    const a=q[i],u=(a.prev??a.u)*(1-alpha)+a.u*alpha-.5,b=t===1||t===5
    put(crates,x+(b?u*dx[r]:i%3*.31-.31),y+(b?.66:1.32+(i/3|0)*.26),z+(b?u*dz[r]:.46),rot,0,[yellow,0xce6032,0xc1fff2][a.k])
   }
  }
  grid.visible=ghost.visible=!!build
  for(const a of arrows)a.visible=false
  if(build){
   const {x,z,r,t,error}=build,y=base(x)
   grid.position.set(x,y+.04,z)
   ghost.geometry=models[t===7?1:t][0].geometry;ghost.position.set(x,y,z);ghost.rotation.y=-r*Math.PI/2
   ghostMat.color.set(error||t===7?0xff4427:0x46ffaf)
   arrows.forEach((a,i)=>{
    a.visible=i===0?t!==2&&t<6:i===1?t!==0&&t<6:t===5
    const d=i===2?(r+1)%4:r
    a.position.set(x+dx[d]*(i===1?-1.17:.5),y+.87,z+dz[d]*(i===1?-1.17:.5))
    a.setDirection(vec.set(dx[d]/2,0,dz[d]/2))
   })
  }
  for(const m of groups){
   m.visible=!!m.count
   if(!m.visible)continue
   m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true
   if(m.instanceColor){m.instanceColor.clearUpdateRanges();m.instanceColor.addUpdateRange(0,m.count*3);m.instanceColor.needsUpdate=true}
  }
  renderer.render(scene,cam)
  for(const m of groups)m.count=0
 }
 function project(x,y,z){
  vec.set(x,y,z).project(cam)
  return vec
 }
 return {draw,resize,project,info,get ratio(){return ratio}}
}

