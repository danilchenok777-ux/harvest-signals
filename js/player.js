import {clamp,floor,spawn} from './world.js'
import {key,snap,fixed} from './build.js'
export function canWalk(s,x,z){
 if(x< -17.65||x>41.65||Math.abs(z)>17.65||Math.abs(x)>2.7&&Math.abs(x)<3.3&&z>12.98)return false
 if(x>26.8&&z< -13.45||x>7.25&&x<13.8&&z>15.7)return false
 if(x>16&&x<20&&Math.abs(z-12)<2&&Math.abs(s.lift-s.p.y)>1.6)return false
 if(x>17.65&&x<18.35&&Math.abs(z-12)>1.8&&Math.abs(z+12)>1.8)return false
 for(const [a,b] of fixed)if(Math.abs(x-a)<1.12&&Math.abs(z-b)<1.12)return false
 const m=s.machines.get(key(snap(x),snap(z)))
 if(m&&m.t!==1&&m.t!==5&&Math.abs(m.x-x)<.95&&Math.abs(m.z-z)<.95)return false
 return true
}
export function walk(s,k,dt){
 const p=s.p,run=k.ShiftLeft||k.ShiftRight
 const a=(+!!k.KeyW)-(+!!k.KeyS),b=(+!!k.KeyD)-(+!!k.KeyA)
 const v=(run?7:4)*dt/Math.max(1,Math.hypot(a,b)),si=Math.sin(p.yaw),co=Math.cos(p.yaw)
 const x=p.x+v*(b*co-a*si),z=p.z-v*(a*co+b*si)
 if(s.dest!==s.lift){
  const dy=clamp(s.dest-s.lift,-dt*2.5,dt*2.5)
  if(Math.abs(p.x-18)<=2&&Math.abs(p.z-12)<=2)p.y+=dy
  s.lift+=dy
 }
 if(canWalk(s,x,p.z)&&floor(s,x,p.z)<p.y+.62)p.x=x
 if(canWalk(s,p.x,z)&&floor(s,p.x,z)<p.y+.62)p.z=z
 const belt=s.machines.get(key(snap(p.x),snap(p.z)))
 const y=floor(s,p.x,p.z)+((belt?.t===1||belt?.t===5)?.49:0)
 p.vy=(p.vy||0)-dt*17
 if(k.Space&&p.y<=y+.01){p.vy=6.1;k.Space=false}
 p.y=Math.max(y,p.y+p.vy*dt)
 if(p.y===y)p.vy=0
}
export function ride(s){
 if(s.lift!==s.dest)return
 s.dest=s.lift===0?-5:0
 Object.assign(s.p,{x:18,z:12,y:s.lift,vy:0,yaw:s.dest===0?Math.PI/2:-Math.PI/2,pitch:-.18})
}
export function home(s){s.p=spawn()}

