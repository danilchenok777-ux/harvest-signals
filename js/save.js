import {fresh} from './economy.js'
import {key,validCell,types} from './build.js'
import {limits} from './factory.js'
import {found,size} from './world.js'
const slot='harvest-signals-v1'
export function pack(s){
 const {dirty,history,h,machines,flow,...rest}=s
 return JSON.stringify({...rest,v:1,h:Array.from(h),machines:Array.from(machines.values())})
}
function check(ok){if(!ok)throw Error('Повреждённое сохранение или другая версия')}
const num=(n,min=0,max=1e10,int=true)=>{check(Number.isFinite(n)&&n>=min&&n<=max&&(!int||Number.isInteger(n)));return n}
const arr=(a,n)=>{check(Array.isArray(a)&&a.length===n);return a}
const bool=b=>{check(typeof b==='boolean');return b}
export function unpack(text){
 check(text.length<2000000)
 const o=JSON.parse(text)
 check(o.v===1)
 const s=fresh(num(o.seed,0,4294967295))
 for(const k of ['money','dug','tick','bag','auto','free'])s[k]=num(o[k])
 s.won=bool(o.won);s.bonus=bool(o.bonus)
 s.up=arr(o.up,4).map(x=>num(x,0,3))
 check(s.bag<=20+s.up[0]*20&&s.free<=2)
 for(const k of ['stock','sold'])s[k]=arr(o[k],3).map(x=>num(x))
 const total=s.h.reduce((a,b)=>a+b,0)
 arr(o.h,size).forEach((v,i)=>{s.h[i]=num(v,0,s.h[i])})
 check(s.h.reduce((a,b)=>a+b,0)+s.dug===total)
 arr(o.caps,12).forEach(({i,at,state},j)=>{
  const c=s.caps[j];check(c.i===i&&c.at===at)
  c.state=num(state,0,3);check((s.h[i]<=at)===(state!==0))
 })
 const n=found(s);check(!s.won||n===12)
 const {fov,fps,sound,sens}=o.opt
 check(fps===30||fps===60)
 s.opt={fov:num(fov,55,85),fps,sound:bool(sound),sens:num(sens,.25,2,false)}
 const {x,y,z,yaw,pitch,vy}=o.p
 s.p={x:num(x,-17.65,41.65,false),y:num(y,-5,22,false),z:num(z,-17.65,17.65,false),yaw:num(yaw,-1e8,1e8,false),pitch:num(pitch,-1.55,1.55,false),vy:num(vy??0,-50,7,false)}
 s.lift=num(o.lift,-5,0,false);check(o.dest===0||o.dest===-5);s.dest=o.dest
 check(Array.isArray(o.machines)&&o.machines.length<540)
 let antennas=0,free=s.free
 for(const {x,z,t,r,paid,timer,turn,q} of o.machines){
  num(x,-16,40);num(z,-16,16);num(t,0,6);num(r,0,3);num(timer,0,[4,0,2,19,29,0,0][t]);num(turn,0,+(t===5))
  check(validCell(x,z)&&!s.machines.has(key(x,z))&&n>=types[t][2])
  if(t===6)check(++antennas===1)
  if(t===1&&paid===0)free++;else check(paid===types[t][1])
  check(Array.isArray(q)&&q.length<=limits[t])
  const queue=q.map(({k,u},j)=>{
   num(k,0,2);num(u,-.000001,1,false)
   check(t!==0||k===0)
   if(t===3||t===4)check(k===t-3||(!j&&k===t-2))
   if(j&&(t===1||t===5))check(q[j-1].u-u>.15999)
   return {k,u}
  })
  s.machines.set(key(x,z),{x,z,t,r,paid,timer,turn,q:queue,status:'',source:-1})
 }
 check(free===(s.bonus?2:0))
 return s
}
export function save(s){try{localStorage.setItem(slot,pack(s));return true}catch{return false}}
export function load(){const str=localStorage.getItem(slot);return str?unpack(str):null}

