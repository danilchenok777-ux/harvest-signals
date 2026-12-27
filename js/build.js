import {height,found} from './world.js'
export const types=[
 ['Сборщик',40,0,'Добывает траву в радиусе сбора'],
 ['Лента',5,0,'Принимает сзади и сбоку'],
 ['Отгрузка',15,0,'Продаёт любой груз'],
 ['Пресс',55,3,'4 травы → 1 брикет · 2 с'],
 ['Сушилка',90,6,'2 брикета → 1 фильтр · 3 с'],
 ['Развилка',25,9,'Прямо и направо по очереди'],
 ['Антенна',120,12,'Активируйте рядом клавишей E'],
 ['Демонтаж',0,0,'Возврат цены и груза на склад']
]
export const dx=[0,-2,0,2],dz=[2,0,-2,0],key=(x,z)=>x*64+z
export const snap=x=>2*Math.round(x/2)
export const docks=[[4,14],[36,0]], ports=[[14,0],[22,0]]
export const fixed=[[-3.5,9],[-6,10],...docks,...ports]
export const at=(a,x,z)=>a.some(v=>x===v[0]&&z===v[1])
export const base=x=>x>18?-5:0
export function validCell(x,z){
 if(x%2||z%2||x< -16||x>40||Math.abs(z)>16||x===18||at(fixed,x,z))return false
 if(Math.abs(x)===4&&z>=14||x>=28&&z<=-14||x>=8&&x<=14&&z===16||x<=-12&&z>=-10||Math.abs(x)<=2&&z>=8||x<0&&x>=-8&&z>=8||x>=14&&x<=22&&z>=10||x>=16&&x<=26&&Math.abs(z+12)<=2)return false
 return x>18||Math.hypot(x*1.05,z+4)>12.35
}
export function reason(s,t,x,z){
 const m=s.machines.get(key(x,z))
 if(t===7)return m?'':'Наведите на свою постройку'
 if(m)return 'Место занято'
 if(!validCell(x,z)||height(s,x,z)>0)return 'Нужна свободная площадка'
 if(Math.abs(s.p.x-x)<1.25&&Math.abs(s.p.z-z)<1.25)return 'Отойдите от клетки'
 if(found(s)<types[t][2])return 'Нужно капсул: '+types[t][2]
 if(t===6&&Array.from(s.machines.values()).some(v=>v.t===6))return 'Антенна уже установлена'
 if(s.money<types[t][1]&&!(t===1&&s.free))return 'Не хватает монет'
 return ''
}
export function place(s,t,x,z,r){
 const error=reason(s,t,x,z)
 if(error)return error
 const id=key(x,z)
 if(t===7){
  const m=s.machines.get(id)
  if(m.paid)s.money+=m.paid;else s.free++
  for(const a of m.q)s.stock[a.k]++
  s.machines.delete(id)
  return 'Возврат · '+(m.paid?m.paid+' мон.':'1 лента')+(m.q.length?' · груз на складе':'')
 }
 const paid=t===1&&s.free?0:types[t][1]
 if(!paid)s.free--
 s.money-=paid
 if(!t&&!s.bonus){s.bonus=true;s.free+=2}
 s.machines.set(id,{x,z,t,r,paid,q:[],timer:0,turn:0,status:'',source:-1})
 return types[t][0]+' · установлено'
}

