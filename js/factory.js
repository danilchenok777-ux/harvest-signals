import {N,X,Z,dig,index} from './world.js'
import {sell,radius} from './economy.js'
import {dx,dz,key,docks,ports,at} from './build.js'
export const limits=[5,6,8,8,6,6,0]
export const speed=s=>.1+.04*s.up[2]
const distance=(i,m)=>(X(i)-m.x)**2+(Z(i)-m.z)**2
function harvest(s,m){
 const r=radius(s)**2
 let i=m.source
 if(s.tick%10===0||i<0||!s.h[i]){
  i=-1
  let best=r
  for(const c of s.caps)if(!c.state&&distance(c.i,m)<=best){best=distance(c.i,m);i=c.i}
  if(i<0){
   const min=index(m.x-radius(s),m.z-radius(s)),max=index(m.x+radius(s),m.z+radius(s))
   for(let row=min;row<=max;row+=N)for(let j=row;j<=row+max%N-min%N;j++)
    if(s.h[j]&&distance(j,m)<=best){best=distance(j,m);i=j}
  }
  m.source=i
 }
 return i>=0&&dig(s,i,true)
}
function transfer(s,m,r){
 const a=m.q[0],x=m.x+dx[r],z=m.z+dz[r]
 if(at(docks,x,z)){sell(s,a.k,1,true);return true}
 const port=at(ports,x,z)
 const v=s.machines.get(key(port?(x===14?24:12):x,z))
 if(!v){m.status=port?'Нет выхода с переправы':'Нет приёмника';return false}
 if(v.t===0||v.t===6||(!port&&v.t!==2&&(v.r+2)%4===r)||
    v.t===3&&a.k!==0||v.t===4&&a.k!==1){
  m.status='Неверный вход';return false
 }
 const tail=v.q.at(-1)
 if(v.q.length>=limits[v.t]||tail&&((v.t===1||v.t===5)&&tail.u<.16||(v.t===3||v.t===4)&&v.q[0].k!==v.t-3)){
  m.status='Выход занят';return false
 }
 v.q.push({k:a.k,u:0})
 return true
}
export function step(s){
 s.tick++
 if(s.tick%100===0){
  s.history.unshift(Array.from(s.flow));s.history.length=Math.min(s.history.length,6);s.flow.fill(0)
 }
 for(const m of s.machines.values()){
  const {t,q}=m
  m.status=''
  if(t===6)continue
  if(t===0){
   if(q.length<5&&++m.timer>=5){
    if(harvest(s,m)){q.push({k:0,u:1});s.flow[0]++}
    else m.status='Нет травы в радиусе'
    m.timer=0
   }else if(!q.length&&m.source<0)m.status='Нет травы в радиусе'
  }else if(t===2){
   if(q.length&&++m.timer>=3){sell(s,q.shift().k,1,true);m.timer=0}
   continue
  }else if(t===3||t===4){
   const n=t===3?4:2
   if(!q.length||q[0].k===t-3){
    if(q.length<n){m.status='Ожидание сырья';continue}
    if(++m.timer<(t===3?20:30))continue
    q.splice(0,n,{k:t-2,u:1});s.flow[t-2]++;m.timer=0
   }
  }else{
   for(let j=0;j<q.length;j++){
    const a=q[j];a.prev=a.u;a.u=Math.min(j?q[j-1].u-.16:1,a.u+speed(s))
   }
  }
  if(!q.length||q[0].u<.99999)continue
  if(transfer(s,m,(m.r+m.turn)%4)||t===5&&transfer(s,m,(m.r+1-m.turn)%4)){
   q.shift();m.status=''
   if(t===5)m.turn=1-m.turn
  }
 }
}

