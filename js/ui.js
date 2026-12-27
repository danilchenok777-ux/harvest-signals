import {X,Z,scale,found,tray,clamp} from './world.js'
import {capacity,cost,upgrades,forecasts,items,price,radius} from './economy.js'
import {types,key,docks,ports,at,snap,base,validCell} from './build.js'
export const $=id=>document.getElementById(id)
const paths={
 start:'M5 3l15 9-15 9z',settings:'M4 7h4m4 0h8M4 17h10m4 0h2M8 4h4v6H8zM14 14h4v6h-4z',
 help:'M2 5h20v14H2zM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 15h8',
 bag:'M5 10a7 7 0 0114 0v10H5zM9 5V2h6v3M5 13h14M14 13v3',
 coin:'M12 2a10 10 0 100 20 10 10 0 100-20M12 8l3 4-3 4-3-4z',
 cap:'M7 7a5 5 0 0110 0v10a5 5 0 01-10 0zM7 9h10M7 15h10',
 new:'M4 12h16M12 4v16'
}
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(k==='start'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
export const btn=(k,name,primary=false)=>'<button data-id="'+k+'" class="'+(primary?'primary':'')+'">'+(paths[k]?icon(k):'')+name+'</button>'
export function menu(has){
 $('buttons').innerHTML=btn('start',has?'Продолжить':'Начать игру',true)+(has?btn('new','Новая игра'):'')+btn('settings','Настройки')+btn('help','Как играть')
}
let timeout
export function toast(str){
 $('toast').textContent=str;$('toast').hidden=false
 clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,3000)
}
function production(s){
 const n=found(s),rate=Array.from(s.flow,(v,i)=>Math.round(v+s.history.reduce((a,b,j)=>a+b[i]*(j===5?1-s.tick%100/100:1),0)))
 const rows=items.map((k,i)=>'<tr><td>'+k+' · '+price[i]+' ₽</td><td>'+rate[i]+'</td><td>'+([rate[1]*4,rate[2]*2,0][i])+'</td><td>'+rate[i+3]+'</td></tr>').join('')
 let grid='',blocked=[]
 for(let z=-16;z<=16;z+=2)for(let x=-16;x<=40;x+=2){
  const m=s.machines.get(key(x,z)),player=snap(s.p.x)===x&&snap(s.p.z)===z
  if(m?.status)blocked.push(types[m.t][0]+' ('+x+', '+z+') · '+m.status)
  const text=player?'●':m?['↓','←','↑','→'][m.r]:at(docks,x,z)?'₽':at(ports,x,z)?'⇅':''
  const bg=player?'#fff':m?m.status?'#ff8052':'#65dcc4':text?'#ffbe44':validCell(x,z)?'':'#132327'
  grid+='<i style="background-color:'+bg+'" title="'+x+', '+z+(m?' · '+types[m.t][0]+' · '+m.status:'')+'">'+text+'</i>'
 }
 const stats=[capacity(s)+' ед.',(7+5*s.up[1])+' м',100+40*s.up[2]+'%',radius(s)+' м']
 return '<div class="cols"><div><div class="diagram">'+grid+'</div><small>● Вы　 ₽ Отгрузка　 ⇅ Труба　 <span class="bad">■ Остановка</span><br>Верхняя терраса слева. Наведите на клетку для деталей.</small></div><div><table><tr><th>За минуту</th><th>Выпуск</th><th>Расход</th><th>Продано</th></tr>'+rows+'</table><small>Автолинии · склад '+s.stock.join(' / ')+' · лоток '+tray(s)+'</small><h3>Задержки · '+blocked.length+'</h3><div style="max-height:80px;overflow:auto;font-size:14px">'+(blocked.join('<br>')||'Заторов нет')+'</div><small>4 травы → 1 брикет　 2 брикета → 1 фильтр</small></div></div><div class="upgrades">'+upgrades.map((name,i)=>'<button data-id="up'+i+'" '+(s.up[i]===3||s.money<cost(s,i)?'disabled':'')+'>'+name+' · '+stats[i]+'<br><strong>'+(s.up[i]===3?'Максимум':cost(s,i)+' ₽')+'</strong></button>').join('')+'</div><h3>Сводки метеостанции · '+n+' / 12</h3><small>'+ (forecasts.slice(0,n/3|0).map(([a,b,c])=>'<b>'+a+' · '+c+'</b>　'+b).join('<br>')||'Найдите три капсулы, чтобы расшифровать первый прогноз.')+'</small>'
}
const files='<div class="row">'+btn('export','Экспорт JSON')+btn('import','Импорт JSON')+'</div>'
const back=btn('back','Назад')
export function panel(mode,s){
 $('modal').hidden=!mode
 if(!mode)return
 let title,body
 switch(mode){
 case 'pause':
  title='Пауза';body=btn('start','Продолжить',true)+btn('factory','Схема и улучшения')+'<div class="row">'+btn('settings','Настройки')+btn('help','Как играть')+'</div>'+files+btn('home','Вернуться к мастерской')+btn('exit','Главное меню');break
 case 'new':
  title='Новая игра';body='<p>Заменить текущую станцию? Прогресс можно сохранить в файл.</p>'+btn('export','Экспорт JSON')+btn('reset','Начать заново',true)+back;break
 case 'settings':{
  const {fov,fps,sound,sens}=s.opt
  title='Настройки';body='<div class="cap">Графика · Low　 /　 Масштаб 60–100%</div><label>Поле зрения <output>'+fov+'°</output><input id="fov" type="range" min="55" max="85" value="'+fov+'"></label><label>Чувствительность <output>'+sens+'</output><input id="sens" type="range" min=".25" max="2" step=".05" value="'+sens+'"></label><label>Частота кадров<select id="fps"><option>30</option><option '+(fps===60?'selected':'')+'>60</option></select></label><label>Звуковые сигналы<input id="sound" type="checkbox" '+(sound?'checked':'')+'></label>'+files+back;break}
 case 'help':
  title='Как играть';body='<p>Старая метеостанция замолчала. Извлеките 12 капсул из насыпи и передайте прогноз через антенну.</p><div class="cols"><div><h3>Поиск</h3><p>Идите к метке. Удерживайте ЛКМ, глядя на траву. Встаньте над сигналом и смотрите вниз для точной выемки. Соберите капсулу клавишей E. Автоматические находки ждут в лотке рядом с приёмником.</p><p>Продайте две полные сумки по 20 монет. Откройте строительство и нажмите F для первой линии.</p></div><div><h3>Фабрика</h3><p>Выход отмечен жёлтым, вход голубым. Поверните выход к соседней клетке. Подавайте траву в отгрузку либо на пресс, затем в сушилку. Развилка делит поток прямо и вправо.</p><p>Труба «Вниз» доставляет груз на клетку (24, 0) нижней террасы. Обратный выход на (12, 0). Подъёмник справа от мастерской.</p></div></div><p><strong>WASD</strong> ходьба　 <strong>Shift</strong> бег　 <strong>Space</strong> прыжок　 <strong>E</strong> действие　 <strong>Tab</strong> схема и улучшения　 <strong>F3</strong> показатели　 <strong>Esc</strong> пауза</p><p><strong>B</strong> стройка　 <strong>1–8 / колесо</strong> выбор　 <strong>R</strong> поворот　 <strong>ЛКМ</strong> установить　 <strong>8</strong> демонтаж　 <strong>ПКМ</strong> отмена</p>'+back;break
 case 'factory':title='Производство　·　'+s.money+' ₽';body=production(s)+btn('start','Вернуться в игру',true);break
 case 'win':
  title='Прогноз передан';body='<p>Все 12 сигналов приняты. Станция снова в эфире. Перевал успеют закрыть до тумана.</p>'+[['Время смены',Math.floor(s.tick/600)+' мин '+Math.floor(s.tick%600/10)+' с'],['Добыто травы',s.dug],['Автоматических продаж',s.auto],['Станков и секций',s.machines.size],['Общая выручка',s.sold.reduce((a,v,i)=>a+v*price[i],0)+' ₽']].map(([a,b])=>'<div class="stat">'+a+'<b>'+b+'</b></div>').join('')+btn('start','Продолжить на станции',true)+btn('exit','Главное меню');break
 }
 $('card').className=['factory','help'].includes(mode)?'wide':''
 $('card').innerHTML='<div class="cap">Сигналы жатвы　 /　 07</div><h2>'+title+'</h2>'+body
}
const last={}
function html(k,str){if(last[k]!==str){$(k).innerHTML=str;last[k]=str}}
export function hud(s,v,scan,b,action,aim){
 const n=found(s),full=s.bag>=capacity(s),waiting=tray(s),c=scan.c
 const antenna=Array.from(s.machines.values()).find(m=>m.t===6)
 let goal='Ищите капсулы по импульсам сканера',point,label=''
 if(s.won)goal='Станция в эфире · развивайте производство'
 else if(n===12){
  goal=antenna?'Запустите антенну клавишей E':'Постройте антенну · B → 7 · 120 ₽'
  if(antenna){point=[antenna.x,base(antenna.x)+3,antenna.z];label='Антенна'}
 }else if(waiting){point=[-6,2.35,10];label='Лоток · '+waiting;goal='Заберите находки сборщика из лотка'}
 else if(full||s.stock.some(Boolean)){point=[-3.5,2.23,9];label='Приёмник';goal='Сдайте груз в приёмник клавишей E'}
 else if(!s.auto&&s.money>=40&&!s.bonus){goal='B → F · поставить первую линию за 40 ₽';point=[4,.35,8];label='Место сборщика'}
 else if(!s.auto&&s.bonus&&s.machines.size)goal='Соедините сборщик с отгрузкой · Tab для схемы'
 else if(!s.auto)goal='Наберите траву и продайте её · '+s.money+' / 40 ₽'
 if(!point&&c&&scan.d<=scan.range){
  point=[X(c.i),s.h[c.i]/scale+.33,Z(c.i)];label=c.state?'Капсула':'Сигнал'
 }
 html('goal','<div class="cap">Задача</div>'+goal)
 html('wallet',icon('bag')+s.bag+' / '+capacity(s)+'<b></b>'+icon('coin')+s.money+'<b></b>'+icon('cap')+n+' / 12')
 const d=scan.d,pct=Math.round(clamp(1-d/scan.range,0,1)*100)
 let dir=''
 if(c){
  const a=Math.atan2(-(X(c.i)-s.p.x),-(Z(c.i)-s.p.z))-s.p.yaw
  dir=['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(a*4/Math.PI)%8+8)%8]
 }
 html('radar','Сканер　'+(c?dir+'　'+(pct?d.toFixed(1)+' м · '+(c.state?'открыта':'слой '+(s.h[c.i]-c.at)):'вне зоны'):'поиск завершён')+'<div><i style="width:'+pct+'%"></i></div>')
 $('marker').hidden=true
 if(point&&!b){
  const pos=v.project(...point)
  if(pos.z<1&&pos.z>0&&Math.abs(pos.x)<.92&&Math.abs(pos.y)<.82){
   const m=$('marker');m.hidden=false;m.style.left=(50+50*pos.x)+'%';m.style.top=(47-50*pos.y)+'%'
   html('marker',label+'<b>⌄</b>')
  }else if(!action){
   const a=Math.atan2(-(point[0]-s.p.x),-(point[2]-s.p.z))-s.p.yaw
   const m=$('marker'),left=Math.sin(a)>0
   m.hidden=false;m.style.left=left?'9%':'91%';m.style.top='50%'
   html('marker',left?'◀　'+label:label+'　▶')
  }
 }
 let hint=action?'<kbd>E</kbd>　'+action.title:full?'Сумка заполнена':aim.hit&&s.h[aim.i]?'<kbd>ЛКМ</kbd>　Удерживайте, чтобы копать':'Подойдите к насыпи'
 $('hotbar').hidden=!b;$('help').hidden=$('radar').hidden=!!b
 if(b){
  html('hotbar',types.map(([name,p,need],i)=>'<div class="'+(b.t===i?'active':'')+'">'+(i+1)+' · '+name+'<br><small>'+(need>n?need+' капс.':i===1&&s.free?s.free+' беспл.':p?p+' ₽':'Возврат')+'</small></div>').join(''))
  hint=(b.error?'<span class="bad">'+b.error+'</span>':types[b.t][3])+'　·　'+b.x+', '+b.z+'　 <kbd>R</kbd> Поворот　 <kbd>ПКМ</kbd> Отмена'
  if(!s.bonus)hint+='<br><strong>F　Первая линия · 40 ₽</strong>'
 }else if(!action){
  const m=s.machines.get(key(snap(aim.x),snap(aim.z)))
  if(antenna&&!s.won)hint='Подойдите к антенне и нажмите E'
  else if(m)hint=types[m.t][0]+' · '+m.q.length+' ед. · '+(m.status||'Готов')
 }
 html('task',hint)
}

