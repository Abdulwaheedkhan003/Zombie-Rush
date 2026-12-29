import * as T from './vendor/three.module.js'
import {random} from './city.mjs'
import {paint} from './materials.js'
const flesh=paint(256,256,c=>{
 let r=random(65)
 c.fillStyle='#d6d0c8';c.fillRect(0,0,256,256)
 for(let j=0;j<6000;j++){c.fillStyle=j%12?'#29241737':'#690e0977';c.fillRect(r()*256,r()*256,r()*6,r()*12)}
})
const meshCache=new Map(),box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,10),rod=new T.CylinderGeometry(1,1,1,14)
function item(g,shape,c,x,y,z,w,h,d,dirty=false){
 let key=c+'-'+dirty
 if(!meshCache.has(key))meshCache.set(key,new T.MeshStandardMaterial({color:c,map:dirty?flesh:null,roughness:dirty?.95:.57,metalness:dirty?0:.29}))
 let o=new T.Mesh(shape,meshCache.get(key));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
function joint(g,x,y,z){let o=new T.Group();o.position.set(x,y,z);g.add(o);return o}
function sculpt(g,color,x,y,z,rows){
 let pos=[],indices=[],uv=[],segments=14
 for(let i=0;i<rows.length;i++)for(let j=0;j<=segments;j++){
  let a=j/segments*Math.PI*2,[h,w,d,v=0]=rows[i]
  pos.push(Math.sin(a)*w,h,Math.cos(a)*d+v);uv.push(j/segments,i/(rows.length-1))
  let k=i*(segments+1)+j
  if(i&&j)indices.push(k-1,k-segments-2,k,k,k-segments-2,k-segments-1)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals()
 return item(g,geo,color,x,y,z,1,1,1,true)
}
export function infected(a){
 let root=new T.Group(),r=random(a.id*7537+6),skin=0xa79b80,shirt=a.kind==='Runner'?0x994127:a.kind==='Screamer'?0xc8ae89:[0x596369,0x7c5a4a,0x686f54,0x9d9887][a.id%4],pants=0x393e44
 let body=joint(root,0,.87,0),head=joint(body,0,.68,.085),limbs=[]
 root.scale.set(.92+r()*.26,.97+r()*.065,.96+r()*.14)
 sculpt(body,shirt,0,0,0,[[-.1,.18,.14],[.04,.205,.135],[.2,.175,.13],[.45,.245,.16],[.54,.26,.136],[.6,.13,.091],[.63,.068,.063]])
 item(body,ball,skin,0,.63,.035,.076,.123,.079,true)
 sculpt(head,skin,0,0,0,[[-.065,.052,.066,.058],[-.02,.095,.11,.03],[.061,.119,.122,.012],[.14,.12,.135,0],[.206,.096,.114,-.008],[.244,.05,.056],[.254,.001,.002]])
 item(head,ball,0x301917,0,.012,.143,.067,.03,.015)
 item(head,ball,0x945f53,0,.071,.148,.021,.038,.023,true)
 item(head,ball,0x501415,.064,.029,.11,.044,.063,.023,true)
 if(a.id%3)item(head,ball,0x362c27,0,.185,-.027,.122,.085,.123,true)
 for(let j=0;j<9;j++)item(body,ball,0x6e1916,(r()-.5)*.29,.16+r()*.36,.132,r()*.06,.02+r()*.096,.023,true)
 for(let s of [-1,1]){
   item(head,ball,0x2e211e,s*.054,.104,.119,.044,.026,.025)
   item(head,ball,0xe7d1aa,s*.054,.103,.142,.014,.01,.009)
   item(head,ball,skin,s*.121,.065,0,.022,.042,.026,true)
   let arm=joint(body,s*.247,.51,0),elbow=joint(arm,0,-.32,0),leg=joint(root,s*.118,.9,0),knee=joint(leg,0,-.43,0)
   sculpt(arm,shirt,0,0,0,[[-.34,.063,.069],[-.22,.079,.076],[-.06,.103,.108],[.033,.078,.085],[.074,.002,.002]])
   sculpt(elbow,skin,0,0,0,[[-.32,.038,.037],[-.18,.06,.055],[-.065,.076,.068],[.036,.055,.063]])
   item(elbow,ball,skin,0,-.344,.016,.049,.081,.037,true)
   for(let f=-1;f<=2;f++)item(elbow,ball,skin,f*.02,-.42,.033,.011,.051,.013,true).rotation.x=-.33
   sculpt(leg,pants,0,0,0,[[-.47,.082,.086],[-.31,.091,.095],[-.11,.113,.132],[.07,.104,.106]])
   sculpt(knee,pants,0,0,0,[[-.386,.068,.075],[-.24,.079,.09],[-.12,.092,.104],[.06,.08,.084]])
   item(knee,ball,0x292627,0,-.383,.047,.088,.079,.159,true)
   limbs.push({arm,elbow,leg,knee,s})
 }
 let shadow=item(root,ball,0x090d10,0,.012,0,.42,.015,.28)
 function animate(t){
   let dead=a.hp<=0?Math.min(1,(t-a.dead)*1.44):0,lunge=a.swing==null?0:Math.max(0,1-Math.abs(t-a.swing-.32)*3)
   let phase=a.stride,walk=Math.min(1,a.speed*.61),chase=a.state==='CHASE'||a.state==='ATTACK'
   root.position.set(a.x,.08+dead*.11,a.z);root.rotation.set(-dead*1.57,a.angle,0,'YXZ');shadow.visible=!dead
   body.position.y=.87+Math.sin(phase*2)*walk*.036
   body.rotation.set(.16+Math.sin(phase*.5)*.06+lunge*.32-(a.stun>t?.46:0),Math.sin(phase)*.13,.08*Math.sin(t*2+a.id))
   head.rotation.set(-.15+.13*Math.sin(t*2),Math.sin(t+a.id)*.25,.18*Math.sin(t*3))
   for(let {s,leg,knee,arm,elbow} of limbs){
     let swing=s*Math.sin(phase)
     leg.rotation.x=swing*.62*walk-.075;knee.rotation.x=.11+Math.max(0,s*Math.cos(phase))*.69*walk
     arm.rotation.x=-(chase?1.4:.55)-swing*.37*walk-lunge*.66+s*.23;arm.rotation.z=s*(.2+lunge*.17);elbow.rotation.x=-.34+.21*Math.sin(phase+s)
   }
 }
 return {root,animate}
}
export function pistol(){
 let gun=new T.Group(),dark=0x202528,steel=0x535b61
 const part=(...args)=>item(gun,box,...args)
 part(dark,0,-.046,-.038,.061,.132,.087).rotation.x=-.22
 part(steel,0,.038,-.108,.062,.054,.231)
 part(dark,0,.056,-.118,.058,.031,.235)
 part(0x1b1e21,0,.002,-.168,.052,.037,.12)
 part(0x353b3e,0,.076,-.018,.055,.012,.018)
 for(let s of [-1,1]){
  part(dark,s*.022,.083,-.012,.011,.017,.015)
  part(0xb9d3b1,s*.022,.085,-.003,.005,.005,.002)
  for(let k=0;k<8;k++)part(dark,s*.031,.046,-.005-k*.007,.003,.04,.003).rotation.x=.22
 }
 part(dark,0,.079,-.219,.009,.016,.016)
 part(0x121516,0,.074,-.105,.031,.003,.064)
 part(0x62676a,0,.076,-.108,.021,.003,.048)
 item(gun,rod,0x151719,0,.04,-.235,.019,.026,.019).rotation.x=1.57
 item(gun,rod,0x292d30,0,.001,-.191,.022,.114,.022).rotation.x=1.57
 item(gun,ball,0x25282b,.014,-.064,.005,.053,.077,.064,true)
 for(let j=0;j<4;j++)item(gun,ball,0x343537,-.015,-.028-j*.022,-.059,.044,.016,.029,true)
 item(gun,ball,0x4d4b41,.075,-.155,.177,.075,.087,.213,true).rotation.set(-.46,.32,0)
 item(gun,ball,0x3a403d,-.075,-.14,.138,.062,.073,.19,true).rotation.set(-.4,-.46,0)
 return gun
}
export function pickup(o){
 let g=new T.Group(),color=o.goal!=null?0xd49a32:o.type==='Ammo'?0x536449:o.type==='Medkit'?0x9e2522:0x348e9c
 if(o.type==='Bottle'||o.type==='Battery')item(g,rod,color,0,.14,0,.086,.28,.086)
 else{
   item(g,box,color,0,.145,0,.58,.29,.38);item(g,box,0x333431,0,.19,0,.6,.052,.4)
   for(let i of [-1,1])item(g,box,0x232425,.19*i,.15,0,.044,.32,.394)
   if(o.type==='Medkit'){item(g,box,0xffffff,0,.298,0,.18,.02,.05);item(g,box,0xffffff,0,.298,0,.05,.02,.18)}
 }
 return g
}
