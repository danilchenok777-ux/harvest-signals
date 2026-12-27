export const N=49, size=N*N, chunk=12, scale=6
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function random(seed) {
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
export const X=i=>(i%N-24)/2, Z=i=>((i/N|0)-24)/2-4
export const index=(x,z)=>clamp(Math.round(24+x*2),0,48)+N*clamp(Math.round(32+z*2),0,48)
export function terrain(seed){
 const rng=random(seed), h=new Uint16Array(size)
 for(let i=0;i<size;i++){
  const x=X(i),z=Z(i)+4,r=Math.hypot(x*1.06,z)
  const shape=15.9-1.39*r+.48*Math.sin(x+seed%11)*Math.sin(.9*z)+.3*Math.cos(z+x*.55)+.2*rng()
  h[i]=r>=11.8?0:Math.max(0,Math.round(shape*scale))
 }
 const caps=[]
 for(let k=0;k<12;k++){
  const a=k*2.4+rng()*.5,r=9-k*.51+rng()*1.2
  const i=k? index(r*Math.sin(a),r*Math.cos(a)-4):index(0,6)
  caps.push({i,at:Math.max(0,h[i]-(k?4+Math.floor(k*1.35+rng()*4):1)),state:0})
 }
 return {seed,h,caps,dirty:new Set(Array.from({length:16},(_,i)=>i))}
}
export function height(s,x,z){
 if(Math.abs(x)>=12||Math.abs(z+4)>=12)return 0
 const u=x*2+24,v=z*2+32,i=Math.floor(u)+N*Math.floor(v),a=u%1,b=v%1,h=s.h
 return (a+b<=1?h[i]*(1-a-b)+h[i+1]*a+h[i+N]*b:h[i+N+1]*(a+b-1)+h[i+N]*(1-a)+h[i+1]*(1-b))/scale
}
function mark(s,i,auto){
 const x=i%N,z=i/N|0
 for(let a=Math.max(0,(x-2)/chunk|0);a<=Math.min(3,(x+1)/chunk|0);a++)
 for(let b=Math.max(0,(z-2)/chunk|0);b<=Math.min(3,(z+1)/chunk|0);b++)s.dirty.add(a+b*4)
 for(const c of s.caps)if(!c.state&&i===c.i&&s.h[i]<=c.at)c.state=auto?2:1
}
// Each extraction removes exactly one unit. A downhill transfer propagates the hole uphill.
export function dig(s,i,auto=false){
 const h=s.h
 if(!h[i])return false
 h[i]--; s.dug++
 for(let n=0;n<48;n++){
  let j=i
  if(h[i+1]>h[j])j=i+1
  if(h[i-1]>h[j])j=i-1
  if(h[i+N]>h[j])j=i+N
  if(h[i-N]>h[j])j=i-N
  if(h[j]-h[i]<=7)break
  h[i]++;h[j]--;i=j
 }
 mark(s,i,auto)
 return true
}
export function floor(s,x,z){
 if(x>=16&&x<=20&&Math.abs(z-12)<=2)return s.lift
 if(x>18)return Math.abs(z+12)<2&&x<26?(18-x)*.625:-5
 if(Math.abs(x+14)<1.5&&z>=-10&&z<15)return Math.min(5,(15-z)*.5)
 return height(s,x,z)
}
export function target(s,range){
 const p=s.p,dx=-Math.sin(p.yaw)*Math.cos(p.pitch),dz=-Math.cos(p.yaw)*Math.cos(p.pitch),dy=Math.sin(p.pitch)
 let x=p.x,z=p.z,y=p.y+1.7
 for(let t=0;t<range;t+=.09){
  x+=.09*dx;z+=.09*dz;y+=.09*dy
  if(y<=floor(s,x,z)+.035)return {x,z,i:index(x,z),hit:true}
 }
 return {x,z,i:index(x,z),hit:false}
}
export function scan(s){
 let d=Infinity,c=null
 for(const a of s.caps)if(a.state<2){
  const dist=Math.hypot(X(a.i)-s.p.x,Z(a.i)-s.p.z)
  if(dist<d){d=dist;c=a}
 }
 return {c,d,range:7+s.up[1]*5}
}
export const found=s=>s.caps.filter(c=>c.state===3).length
export const tray=s=>s.caps.filter(c=>c.state===2).length
export const spawn=()=>({x:0,z:12.65,y:0,yaw:0,pitch:-.12})

