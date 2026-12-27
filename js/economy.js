import {terrain,spawn,found} from './world.js'
export const price=[1,7,19], items=['Трава','Брикет','Фильтр']
export const upgrades=['Сумка','Сканер','Ленты','Радиус сбора']
export const capacity=s=>20+s.up[0]*20
export const radius=s=>[7,13,23,40][s.up[3]]
export const cost=(s,i)=>[25,30,40,45][i]*(s.up[i]+1)
export const forecasts=[
 ['Северный склон','Ветер стихает. Соберите траву до восхода тумана.','Пресс'],
 ['Точка росы','В долину идёт влажный фронт. Берегите брикеты от росы.','Сушилка'],
 ['Два потока','Над перевалом ветер разделился. Восточный поток несёт пыльцу.','Развилка'],
 ['Окно связи','Облака рассеются на несколько минут. Время передать прогноз.','Антенна']
]
export function fresh(seed=crypto.getRandomValues(new Uint32Array(1))[0]){
 return {...terrain(seed),p:spawn(),money:0,bag:0,up:[0,0,0,0],stock:[0,0,0],free:0,bonus:false,dug:0,sold:[0,0,0],auto:0,tick:0,won:false,lift:0,dest:0,machines:new Map(),opt:{fov:68,fps:30,sound:true,sens:1},flow:new Uint32Array(6),history:[]}
}
export function collect(s,c){
 if(!c||![1,2].includes(c.state))return ''
 c.state=3
 const n=found(s)
 return n%3?'Капсула '+n+' / 12':'Прогноз '+n/3+' / 4  ·  '+forecasts[n/3-1][0]+'  ·  Открыто: '+forecasts[n/3-1][2]
}
export function sell(s,k,n=1,auto=false){
 s.money+=price[k]*n;s.sold[k]+=n
 if(auto){s.auto+=n;s.flow[3+k]+=n}
}
export function unload(s){
 const old=s.money
 for(let k=0;k<3;k++){
  sell(s,k,s.stock[k]+(k?0:s.bag));s.stock[k]=0
 }
 s.bag=0
 return s.money-old
}
export function upgrade(s,i){
 const v=cost(s,i)
 if(s.up[i]===3||s.money<v)return false
 s.money-=v;s.up[i]++;return true
}

