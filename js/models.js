import * as T from '../vendor/three/three.module.min.js'
import {Batch,metal,white,dark,teal,mint,steel,copper,yellow,red} from './art.js'
export function model(t,low=false){
 const b=new Batch()
 b.box(dark,0,.17,0,1.78,.3,1.78)
 if(t===1||t===5){
  b.box(steel,0,.4,0,1.48,.2,1.98)
  for(const x of [-.78,.78])b.box(t===1?teal:yellow,x,.48,0,.12,.25,1.98)
  if(!low)for(let j=-3;j<=3;j++)b.box(0x2d4550,0,.504,j*.28,1.35,.013,.045)
 }else{
  b.box(teal,0,.67,0,1.58,.87,1.55)
  b.box(mint,0,1.13,0,1.8,.13,1.69)
  b.box(dark,0,.79,.786,1,.48,.05)
  if(!low)for(const x of [-.75,.75])b.cyl(copper,x,.7,.7,.12,1.1)
  if(t===0){
   b.cyl(dark,0,1.32,0,1.32,.3);b.cyl(yellow,0,1.6,0,.83,.33)
  }else if(t===2){
   b.box(dark,0,1.22,0,1.42,.2,1.38)
   for(let j=-2;j<=2;j++)b.box(yellow,j*.27,1.36,0,.13,.05,1)
  }else if(t===3){
   for(const x of [-.68,.68])b.box(steel,x,1.81,0,.2,1.35,.8)
   b.box(yellow,0,2.52,0,1.67,.27,1.44);b.cyl(copper,0,2.22,0,.52,.57)
  }else if(t===4){
   b.cyl(red,0,1.76,0,1.46,1.12)
   b.cyl(white,0,2.32,0,1.55,.15)
   b.cyl(copper,0,2.66,0,.53,.6)
   if(!low)for(let j=0;j<4;j++)b.cyl(copper,0,1.37+j*.23,0,1.54,.065)
  }else if(t===6){
   b.cyl(white,0,3.4,0,.28,4.6)
   for(let j=0;j<7;j++)b.cyl(red,0,1.7+j*.62,0,.29,.28)
   b.cyl(white,0,5.25,0,2.9,.24,1.14);b.beam(dark,0,5,0,0,5.8,1.5,.11)
   b.rock(red,0,5.8,1.5,.34,.34,.34)
  }
 }
 if(t!==6&&t!==2)for(const sign of [-1,1]){
  b.beam(yellow,sign*.35,t===1||t===5?.53:.53,.44,0,.53,.8,.083)
  if(t===5)b.beam(yellow,-.35,.53,sign*.32,-.66,.53,0,.08)
 }
 if(t!==1&&t!==5&&t!==6)b.box(yellow,0,.53,.84,1,.065,.25)
 return b.geo()
}
export function shovel(cam){
 const b=new Batch()
 b.cyl(0xbe6230,0,0,0,.065,.81)
 for(const y of [.28,.36,-.14])b.cyl(dark,0,y,0,.082,.047)
 b.box(steel,0,.56,0,.38,.42,.065)
 b.box(teal,0,.56,.034,.32,.37,.025)
 b.box(white,0,.78,0,.405,.055,.082)
 for(const x of [-.18,.18]){
  b.box(mint,x,.55,.055,.036,.41,.112,0,0,-x*.48)
  b.cyl(white,x*.72,.42,.055,.026,.03,Math.PI/2)
 }
 b.box(yellow,0,.41,.057,.24,.045,.014)
 b.cyl(dark,0,-.04,0,.125,.24)
 b.cyl(yellow,0,-.04,0,.13,.03)
 b.box(teal,.035,-.145,.026,.17,.23,.18,0,.26,-.27)
 for(let i=0;i<4;i++)b.box(dark,-.026,-.07-i*.044,.082,.105,.04,.1)
 const obj=b.mesh(cam,new T.MeshPhongMaterial({vertexColors:true,depthTest:false,depthWrite:false,shininess:22,fog:false}))
 obj.renderOrder=900
 return obj
}
export function capsule(){
 const b=new Batch()
 b.cyl(dark,0,0,0,.33,.63)
 b.cyl(0x62fff2,0,0,0,.36,.32)
 for(const y of [-.27,.27])b.cyl(red,0,y,0,.37,.14)
 b.cyl(white,0,.34,0,.27,.05)
 return b.geo()
}
export function mechanism(t){
 const b=new Batch()
 if(!t){
  b.beam(yellow,0,0,0,0,.66,-.72,.22)
  b.beam(copper,0,.66,-.72,0,.18,-1.35,.17)
  b.cyl(steel,0,.66,-.72,.32,.37,0,Math.PI/2)
  b.box(dark,0,.11,-1.35,.61,.38,.4)
 }else b.box(red,0,0,0,1.13,.24,1.3)
 return b.geo()
}

