import {clamp,scan,target,dig,X,Z,tray,found,scale} from './world.js'
import {fresh,unload,collect,capacity,upgrade} from './economy.js'
import {walk,home,ride} from './player.js'
import {step} from './factory.js'
import {reason,snap,place,key,base} from './build.js'
import {save,load,pack,unpack} from './save.js'
import {view} from './render.js'
import {$,toast,menu,panel,hud} from './ui.js'

const canvas=$('screen')
if(!matchMedia('(any-pointer:fine)').matches||!canvas.requestPointerLock){
 $('loading').textContent='Для игры нужны ПК, мышь и клавиатура'
}else{
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!gl)$('loading').textContent='Не удалось включить WebGL2. Проверьте аппаратное ускорение браузера и драйвер видеокарты.'
 else run(gl)
}
function run(gl){
 const v=view(canvas,gl)
 let s,has=false,warned=false
 try{s=load();has=!!s}catch{toast('Сохранение недоступно. Можно импортировать JSON в настройках.')}
 s??=fresh()
 let title=true,mode='',keys={},hold=false,build=false,t=0,r=0,acc=0,digTime=0,last=0,next=0,uiTime=0,saveTime=0,pulse=0,ctx
 let frames=0,start=0,stable=0,prevTray=tray(s)
 const active=()=>!title&&!mode&&document.pointerLockElement===canvas
 function sound(f,d=.08,volume=.035){
  if(!s.opt.sound||!ctx)return
  const osc=ctx.createOscillator(),g=ctx.createGain()
  osc.frequency.value=f;g.gain.setValueAtTime(volume,ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d)
  osc.connect(g).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+d)
 }
 function persist(){
  if(!save(s)&&!warned){toast('Хранилище недоступно. Используйте экспорт JSON.');warned=true}
  saveTime=0
 }
 function open(id){
  $('toast').hidden=true
  mode=id;keys={};hold=false;build=false;acc=0
  $('hud').hidden=true;$('menu').hidden=!title
  if(document.pointerLockElement)document.exitPointerLock()
  if(!title)persist()
  panel(id,s)
  if(title)menu(has)
 }
 function resume(){
  $('toast').hidden=true;title=false;has=true;mode='';panel('',s);$('menu').hidden=true;$('hud').hidden=false
  if(!ctx&&window.AudioContext)ctx=new AudioContext()
  ctx?.resume().catch(()=>{})
  last=next=start=frames=uiTime=0
  if(!document.pointerLockElement){
   try{canvas.requestPointerLock()?.catch(()=>{if(!mode)open('pause')})}catch{open('pause')}
  }
 }
 function action(signal){
  const {x,z,y}=s.p,near=(a,b,d=3)=>Math.hypot(a-x,b-z)<d
  for(const c of s.caps)if(c.state===1&&near(X(c.i),Z(c.i),3.5))return {title:'Взять капсулу',do:()=>toast(collect(s,c))}
  if(tray(s)&&near(-6,10))return {title:'Забрать из лотка · '+tray(s),do:()=>{
   let note=''
   for(const c of s.caps)if(c.state===2){const str=collect(s,c);if(!note||found(s)%3===0)note=str}
   toast(note)
  }}
  if(near(-3.5,9,3.5)&&(s.bag||s.stock.some(Boolean)))return {title:'Продать груз и содержимое склада',do:()=>{
   const amount=unload(s);toast(amount?'Продано · +'+amount+' ₽':'Сумка и склад пусты')
  }}
  if(near(18,12,3.8))return {title:y< -2?'Подняться':'Спуститься',do:()=>{
   if(s.dest===s.lift&&Math.abs(s.lift-y)>2){s.dest=y< -2?-5:0;toast('Подъёмник вызван')}
   else ride(s)
  }}
  for(const m of s.machines.values())if(m.t===6&&near(m.x,m.z,3.2))return {title:s.won?'Посмотреть итоги':'Передать прогноз',do:()=>{s.won=true;open('win')}}
 }
 function preview(){
  const hit=target(s,9),x=snap(hit.x),z=snap(hit.z)
  const side=x>s.p.x?3:-3,f=(side-s.p.x)/(x-s.p.x)
  const wall=f>=0&&f<=1&&s.p.z+f*(z-s.p.z)>13
  return {x,z,t,r,error:wall?'Мешает стена мастерской':!hit.hit?'Наведите на настил':reason(s,t,x,z)}
 }
 function starter(){
  if(s.bonus)return
  for(const z of [8,10,12]){
   const e=reason(s,z===8?0:1,4,z)
   if(e){toast(e);return}
  }
  for(const z of [8,10,12])place(s,z===8?0:1,4,z,0)
  build=false;sound(490);toast('Линия запущена · сборщик → две ленты → отгрузка')
 }
 document.addEventListener('pointerlockchange',()=>{
  if(!document.pointerLockElement&&!title&&!mode)open('pause')
 })
 document.addEventListener('pointerlockerror',()=>{if(!title){open('pause');toast('Нажмите «Продолжить» для захвата мыши')}})
 document.addEventListener('mousemove',e=>{
  if(!active())return
  s.p.yaw-=e.movementX*.002*s.opt.sens
  s.p.pitch=clamp(s.p.pitch-e.movementY*.002*s.opt.sens,-1.54,1.54)
 })
 canvas.addEventListener('mousedown',e=>{
  if(!active())return
  if(e.button===2){build=hold=false;return}
  if(e.button!==0)return
  if(build){
   const b=preview()
   toast(b.error||place(s,t,b.x,b.z,r));sound(b.error?140:510)
  }else{hold=true}
 })
 document.addEventListener('mouseup',()=>hold=false)
 document.addEventListener('contextmenu',e=>e.preventDefault())
 document.addEventListener('wheel',e=>{if(active()&&build)t=(t+8+Math.sign(e.deltaY))%8})
 document.addEventListener('keyup',e=>keys[e.code]=false)
 document.addEventListener('keydown',e=>{
  const k=e.code
  if(['F3','Tab'].includes(k)&&!title)e.preventDefault()
  if(e.repeat)return
  if(k==='F3')$('perf').hidden=!$('perf').hidden
  if(mode&&k==='Escape'){if(mode!=='pause')open(title?'':'pause');return}
  if(k==='Tab'&&mode==='factory'){resume();return}
  if(!active())return
  keys[k]=true
  if(k==='Escape')open('pause')
  if(k==='Tab')open('factory')
  if(k==='KeyE'){const a=action(scan(s));if(a){a.do();sound(720,.17)}}
  if(k==='KeyB'){build=!build;hold=false}
  if(build){
   if(k==='KeyR')r=(r+1)%4
   if(k==='KeyF')starter()
   if(/^Digit[1-8]$/.test(k))t=+k[5]-1
  }
 })
 document.addEventListener('click',e=>{
  const id=e.target.closest('button')?.dataset.id
  if(!id)return
  if(id==='start')resume()
  else if(id==='back')open(title?'':'pause')
  else if(id==='exit'){persist();title=true;open('');v.draw(s,0,0,true)}
  else if(id==='reset'){const opt=s.opt;s=fresh();s.opt=opt;persist();resume()}
  else if(id==='home'){home(s);resume()}
  else if(id.startsWith('up')){if(upgrade(s,+id[2]))sound(620);open('factory')}
  else if(id==='export'){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([pack(s)],{type:'application/json'}));a.download='harvest-'+s.seed+'.json';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }else if(id==='import')$('file').click()
  else open(id)
 })
 $('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   if(file.size>2000000)throw Error()
   const candidate=unpack(await file.text())
   s=candidate;has=true;title=true;persist();open('');toast('Станция восстановлена')
  }catch{toast('Файл отклонён. Проверьте версию и данные.')}
  e.target.value=''
 }
 $('card').oninput=e=>{
  const el=e.target
  if(!['fov','fps','sens','sound'].includes(el.id))return
  s.opt[el.id]=el.type==='checkbox'?el.checked:+el.value
  if(el.type==='range')el.previousElementSibling.value=el.value+(el.id==='fov'?'°':'')
  if(has)persist()
 }
 function frame(time){
  requestAnimationFrame(frame)
  if(document.hidden||mode||!title&&!active()||time<next-1.5)return
  const fps=title?24:s.opt.fps,period=1000/fps
  if(!next||time-next>period)next=time
  next+=period
  const dt=last?Math.min(.25,(time-last)/1000):0
  last=time
  let b=null,digging=null,moving=false
  if(!title){
   const parts=Math.max(1,Math.ceil(dt*60))
   for(let i=0;i<parts;i++)walk(s,keys,dt/parts)
   moving=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD
   acc+=dt
   while(acc>=.1){
    const sold=s.auto;step(s);acc-=.1
    if(!sold&&s.auto)toast('Первая автопродажа! Tab · схема и улучшения')
   }
   const signal=scan(s),aim=target(s,7.3)
   if(build)b=preview()
   if(!hold)digTime=Math.min(.17,digTime+dt)
   if(hold&&!build&&s.bag<capacity(s)&&aim.hit){
    let i=aim.i
    for(const c of s.caps)if(!c.state&&Math.hypot(X(c.i)-aim.x,Z(c.i)-aim.z)<1.24){i=c.i;break}
    if(s.h[i]&&Math.abs(aim.x)<12&&Math.abs(aim.z+4)<12){
     digging={x:X(i),z:Z(i)}
     digTime+=dt
     while(digTime>=.2&&s.bag<capacity(s)){
      if(dig(s,i)){s.bag++;sound(115,.075,.023)}
      digTime-=.2
     }
    }
   }
   if(signal.c&&signal.d<signal.range&&time>pulse){
    sound(640+390*(1-signal.d/signal.range),.095,.018)
    pulse=time+390+signal.d/signal.range*1800
   }
   if(prevTray<tray(s))toast('Новый сигнал · проверьте лоток')
   prevTray=tray(s)
   if(time>uiTime){hud(s,v,signal,b,action(signal),aim);uiTime=time+65}
   saveTime+=dt;if(saveTime>=30)persist()
  }
  v.draw(s,dt,acc*10,title,b,digging,moving)
  if(!start)start=time
  else frames++
  if(time-start>=1000){
   const hz=frames*1000/(time-start)
   $('perf').textContent='Low  '+hz.toFixed(1)+' FPS  '+(1000/hz).toFixed(1)+' мс\n'+v.info.triangles+' треуг.  '+v.info.calls+' выз.  '+Math.round(v.ratio*100)+'%'
   if(!title){
    if(hz<fps*.89&&v.ratio>.601){v.resize(v.ratio-.1);stable=0}
    else if(hz>fps*.96&&v.ratio<.999&&++stable>=8){v.resize(v.ratio+.05);stable=0}
   }
   frames=0;start=time
  }
 }
 addEventListener('resize',()=>{v.resize();v.draw(s,0,0,title)})
 addEventListener('pagehide',()=>{if(has)persist()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!title&&!mode)open('pause');last=next=0})
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(has)persist();$('loading').textContent='Связь с видеокартой прервана. Обновите страницу.';$('loading').hidden=false})
 menu(has);$('loading').hidden=true;requestAnimationFrame(frame)
}

