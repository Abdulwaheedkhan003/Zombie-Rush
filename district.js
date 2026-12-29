import * as T from './vendor/three.module.js'
import {random,dist} from './city.mjs'
import {paint,urbanMaterial} from './materials.js'
const cube=new T.BoxGeometry(),tmp=new T.Object3D(),signs=new Map()
const glow=paint(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [k,a] of [[0,1],[.07,.8],[.23,.34],[.55,.10],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
export function flare(parent,x,y,z,size,color,opacity=.75){
 let o=new T.Sprite(new T.SpriteMaterial({map:glow,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 o.position.set(x,y,z);o.scale.set(size,size,1);parent.add(o);return o
}
function sign(text,hue){
 let key=text+hue
 if(!signs.has(key)){
   let t=paint(768,128,c=>{
     c.fillStyle='#14191a';c.fillRect(0,0,768,128);c.fillStyle=hue;c.fillRect(0,5,768,3);c.fillRect(0,120,768,3)
     c.font='88px Impact,Arial';c.textAlign='center';c.shadowColor=hue;c.shadowBlur=7;c.fillText(text,384,97,707)
     c.shadowBlur=0
     let r=random(122)
     for(let i=0;i<1400;i++){c.fillStyle='#12141470';c.fillRect(r()*768,r()*128,r()*8,r()*4)}
   });t.colorSpace=T.SRGBColorSpace
   signs.set(key,new T.MeshBasicMaterial({map:t}))
 }
 return new T.Mesh(new T.PlaneGeometry(7.75,1.28),signs.get(key))
}
function batch(group,mat){
 let matrices=[],attrs=[]
 function add(x,y,z,w,h,d,tile=0,color=0xffffff,ry=0,rz=0,rx=0){
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix()
   matrices.push(...tmp.matrix.elements);attrs.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255,tile)
 }
 add.finish=()=>{
   let g=cube.clone();g.setAttribute('paint',new T.InstancedBufferAttribute(new Float32Array(attrs),4))
   let mesh=new T.InstancedMesh(g,mat,attrs.length/4)
   mesh.instanceMatrix.array.set(matrices);mesh.computeBoundingSphere();group.add(mesh);return mesh
 }
 return add
}
function building(group,b,o,close){
 let {x,z,w,d,side,dir,local,floors,style,ruin}=o,r=random(o.seed*51573),pick=a=>a[Math.floor(r()*a.length)]
 let angle=(side?Math.PI/2:0)+(dir<0?Math.PI:0),height=floors*3.32+4.6
 let stone=[0xb48670,0xbab6a4,0x928a7e,0xa5aaa4,0x926450][style],tile=[1,2,4,2,1][style]
 function unit(u,y,v,a,h,e,t=tile,c=stone,turn=0,roll=0){
   let p=local(u,v);b(p.x,y,p.z,a,h,e,t,c,angle+turn,roll)
 }
 if(!close){
   unit(0,height/2,0,w,height,d)
 }else{
   unit(0,.06,0,w,.12,d,10,0x767771)
   unit(0,4.25,0,w+.36,.56,d+.36,2,0x999789)
   unit(0,3.63,0,w,1.02,d)
   for(let s of [-1,1]){
     unit(s*w/2,1.59,0,.42,3.18,d)
     for(let f of [-1,1]){
       unit(s*(w/4+.6),1.62,f*d/2,w/2-1.2,3.24,.42)
       unit(s*(w/4+.6),1.69,f*(d/2+.22),w/2-2,2.32,.085,f===-1?7:pick([5,6,7,14]),0xabaca4)
       for(let l of [-1,0,1])unit(s*(w/4+.6)+l*1.5,1.69,f*(d/2+.31),.08,2.39,.13,0,0x292e2d)
       unit(s*1.28,1.54,f*d/2,.18,3.1,.64,0,0x40382c)
       if(ruin||r()<.43)for(let j=0;j<3;j++)unit(s*(w/4+.6),.76+j*.67,f*(d/2+.47),w/2-1.45,.2,.085,8,0x976d48,0,(r()-.5)*.41)
     }
     for(let j=-1;j<2;j++)unit(s*(w/2+.23),1.85,j*5,.08,1.7,2.9,14,0x909692)
     unit(s*(w/2-.48),2,0,.19,4,d,2,0x69675c)
     unit(s*(w/2-.32),2.1,d/2+.42,.16,4.2,.16,0,0x342f29)
   }
   unit(0,2.92,d/2,2.4,.54,.46)
   unit(0,2.92,-d/2,2.4,.54,.46)
   unit(0,3.57,d/2+.38,8.1,1.46,.32,0,0x171817)
   const tint=o.goal===0?'#ff5439':o.goal>=0?'#83ffbf':pick(['#a28765','#738f92','#897569','#9c988d'])
   let s=sign(o.sign,tint),p=local(0,d/2+.56)
   s.position.set(p.x,3.58,p.z);s.rotation.y=angle;group.add(s)
   if(o.goal>=0)flare(group,p.x,3.62,p.z,10,o.goal===0?0xff240c:0x25ffab,.38)
   if(o.goal===0||r()<.38){
     unit(0,2.93,d/2+1.32,9,.16,2.1,7,0x724439)
     for(let n=-4;n<=4;n++)unit(n,2.72,d/2+2.34,.97,.34,.1,0,n%2?0x943729:0xbab58f)
   }
   for(let f of o.furniture){
     let {u,v,type}=f
     if(type==='shelf'){
       for(let j=0;j<5;j++)unit(u,.14+j*.45,v,1.12,.08,6,0,0x82807a)
       for(let n of [-1,0,1])unit(u,.99,v+n*2.92,1.08,1.98,.075,7,0x636665)
       for(let j=0;j<15;j++)unit(u+(r()-.5)*.8,.33+Math.floor(r()*4)*.45,v+(r()-.5)*5,.23,.29,.26,0,pick([0xa23925,0xb09c66,0x657e6b]))
     }else if(type==='bed'){
       for(let i of [-1,1]){
         unit(u,.54,v+i*1.21,1.14,1.05,.082,0,0x688984)
         unit(u+i*.56,.79,v,.04,.048,2.46,0,0x999d95)
       }
       unit(u,.61,v,1.14,.22,2.36,0,0xb9b9a8)
       unit(u,.79,v-.87,.87,.12,.42,0,0xc4bbab)
       unit(u,.74,v+.38,1.16,.07,1.27,0,0x64766f)
       if(u<0)unit(u,.785,v+.28,.38,.012,.51,13,0xb2624f,.4)
     }else if(type==='rack'){
       unit(u,1.27,v,2.65,2.54,1.2,7,0x333738)
       for(let i of [-1,0,1]){
         unit(u+i*.84,1.28,v+.62,.055,2.49,.08,0,0x191d1b)
         for(let j=0;j<4;j++)unit(u+i*.84+.16,1.65+j*.16,v+.619,.049,.038,.025,12,j===2?0x483226:0x71bf83)
       }
     }else if(type==='desk'){
       unit(u,.81,v,2.7,.12,1.32,8,0x85654a)
       for(let i of [-1,1])unit(u+i*1.09,.4,v,.16,.8,1.24,2,0x514638)
       unit(u,1.12,v,.86,.51,.18,0,0x252827,.2,-.12)
       unit(u-.16,.89,v+.4,.57,.04,.21,7,0x2f302e)
       unit(u+.7,.883,v+.12,.38,.02,.5,0,0xbbb29b,.27)
     }else if(type==='post')unit(u,2,v,.65,4,.65,2)
     else if(type==='counter'){unit(u,.5,v,4,1,1,8,0x784f39);unit(u,1.04,v,4.1,.11,1.1,2)}
     else if(type==='fallen'){unit(u,.4,v,2.4,.8,1.29,8,0x805940,0,.17);unit(u,.9,v,1.1,.21,.86,7)}
     else{
       unit(u,1.18,v,1.2,2.36,1.4,0,0x43716d)
       unit(u+.61,1.91,v,.03,.44,1,7,0x1d2e2a)
       unit(u+.65,1.13,v+.44,.1,.33,.07,0,0x999999)
     }
   }
   for(let j=0;j<2;j++){unit(0,3.93,4*j-2,2.2,.075,.3,0,0x444444);unit(0,3.87,4*j-2,1.96,.05,.13,12,o.goal>=0?0xb3dfc9:0x465559)}
   // Broken utility boxes, conduit, a damaged downspout and a street notice.
   for(let side of [-1,1]){
     let u=side*(w/2-1.07)
     unit(u,2.06,d/2+.36,.18,4.06,.18,0,0x413a30)
     unit(u,1.4,d/2+.49,.6,.82,.32,7,0x515243)
     unit(u,1.52,d/2+.66,.42,.14,.023,11,0xf5b057)
     unit(u,4.34,d/2+.29,.16,.73,.16,0,0x55463b,0,side*.38)
   }
   let warning=sign(ruin?'DANGER':'QUARANTINE','#e5a453'),warningP=local(-w*.29,d/2+.58)
   warning.scale.set(.28,.36,1);warning.position.set(warningP.x,1.68,warningP.z)
   warning.rotation.set(0,angle,.115,'YXZ');group.add(warning)
   if(o.goal===1||o.sign==='PHARMACY'){
     unit(0,6,d/2+.53,.71,2.66,.37,12,0xe54c3a)
     unit(0,6,d/2+.53,2.53,.71,.4,12,0xe54c3a)
   }
   if(floors)unit(0,4.5+floors*1.66,0,w,floors*3.32,d)
 }
 unit(0,height+.12,0,w+.48,.38,d+.48,2,0x746f65)
 unit(w*.2,height+.85,-2,5,1.6,4,7,0x77746b)
 if(o.seed%4===0){
   unit(-3,height+3,2,.16,6,.16,0,0x141414)
   for(let j=0;j<3;j++)unit(-3,height+4+j*.74,2,2.8,.07,.07,0,0x1d2124)
 }
 if(ruin){
   for(let j=0;j<17;j++)unit((r()-.5)*w,height+r()*.6,(r()-.5)*d,1+r()*3,.5+r()*2,1.4,2,0x7f8079,r()*3,r()*2)
   for(let j=0;j<3;j++){
     unit(-w*.39+j*3.4,height+1.5,d/2-.4,.65,3+r()*2,.72,2,0x807c73)
     for(let n=0;n<4;n++)unit(-w*.39+j*3.4+n*.12,height+3.88,d/2-.4,.047,2.33,.05,0,0x4c342b,0,r()*.43)
   }
   unit(-w*.21,height+3.25,d/2-1.47,10,.5,3.5,2,0x76716a,0,-.21)
 }else if(o.seed%5===1){
   for(let i of [-1,1])for(let j of [-1,1])unit(i*1.3,height+1.75,j*1.3,.2,3.5,.2,0,0x403831)
   for(let n=0;n<8;n++){
     let rot=n*Math.PI/8
     unit(0,height+5,0,4.1,3.55,.82,8,0x684732,rot)
     for(let k of [-1,1])unit(0,height+5+k*1.24,0,4.26,.12,.87,0,0x2c2926,rot)
   }
 }
 for(let face=0;face<4;face++){
   const a=face*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a),width=face%2?d:w,depth=face%2?w:d
   const front=(u,y,v,sw,sh,sd,t,c,roll=0)=>unit(cs*u+sn*(v+depth/2),y,cs*(v+depth/2)-sn*u,sw,sh,sd,t,c,a,roll)
   const cols=Math.floor(width/3.5)
   if(close){
     front(-width/2+.52,height/2,.31,.16,height,.16,0,0x3e382e)
     front(0,4.55,.19,width+.3,.18,.42,2,0x91908a)
   }
   for(let f=0;f<floors;f++){
     if(style===3||style===2)front(0,4.56+f*3.32,.1,width,.26,.34,2,0x555654)
     for(let j=0;j<cols;j++){
       const u=(j+.5)*width/cols-width/2,y=6.12+f*3.32,ww=style===3?3.14:style===1?1.47:2.13
       let t=pick([5,5,5,6,6,6,14,5,6,5,6,5,6,6,9,5,6,5,6,5,6])
       front(u,y,.045,ww,2.12,.14,t,t===9?0xe5b782:0xbbcccc)
       if(close&&f<4){
         front(u,y-1.1,.18,ww+.26,.14,.46,2,0x99958b)
         if((j*13+face+f*7+o.seed)%9===0){
           front(u+.32,y-1.26,.48,1.15,.53,.66,7,0x85827b)
           front(u+.64,y-1.27,.82,.37,.37,.062,7,0x282a2a)
         }
         if(t===14)front(u,y,.22,ww+.18,.18,.11,8,0x886142,.31)
         if((style===1||style===4)&&j%3===1){
           front(u,y-1,.62,3.08,.23,1.3,2,0x828276)
           front(u,y-.03,1.23,3.04,.085,.075,0,0x2f2c27)
           for(let l=-3;l<=3;l++)front(u+l*.49,y-.48,1.23,.046,.98,.056,0,0x312f2d)
         }
       }
     }
   }
 }
}
function car(b,o){
 let r=random(o.seed*17391),color=[0x845041,0x556363,0x959488,0x434b53,0x634039,0x5b6353][o.seed%6]
 const a=(o.side?1.57:0)+(o.seed%2?3.14:0)+(r()-.5)*.21
 function part(u,y,v,w,h,d,c,t=0,rx=0,rz=0){b(o.x+Math.cos(a)*u+Math.sin(a)*v,y,o.z+Math.cos(a)*v-Math.sin(a)*u,w,h,d,t,c,a,rz,rx)}
 part(0,.65,0,1.98,.62,4.6,color);part(0,1.18,-.18,1.82,.58,2.52,0x18252a,5)
 part(0,1.5,-.18,1.86,.12,2.63,color)
 part(0,1.18,1.21,1.84,.09,.87,0x273539,6,.78)
 part(0,1.18,-1.58,1.84,.09,.81,0x273539,6,-.86)
 part(0,.99,1.83,1.95,.12,1,color,2,o.seed%4===0?-.42:.01)
 for(let s of [-1,1]){
   part(0,.43,2.31*s,2,.17,.15,0x494640)
   part(.93*s,1.16,0,.08,.7,.13,color)
   part(1.06*s,1.07,.89,.27,.14,.19,color)
   part(.7*s,.78,2.32,.48,.22,.05,0x978668)
   part(.7*s,.78,-2.32,.43,.18,.05,0x6f160e)
   for(let j of [-1,1]){
     for(let k=0;k<4;k++)part(.91*s,.38,j*1.46,.29,.74,.31,0x161719,0,k*.785)
     part(1.07*s,.38,j*1.46,.04,.32,.32,0x6c685f)
   }
 }
 part(0,.77,2.32,.76,.25,.06,0x181614,7)
 part(0,.59,-2.33,.46,.17,.04,0xbaa887)
}
export class District{
 constructor(scene,map){
  this.scene=scene;this.map=map;this.mat=urbanMaterial();this.chunks=new Map()
  let b=batch(scene,this.mat)
  b(0,-.125,0,540,.24,540,3,0x8c979a)
  for(let s of [-1,1]){
    b(0,2,s*256,514,4,.45,4,0x737570);b(s*256,2,0,.45,4,514,4,0x737570)
    for(let j=-248;j<256;j+=16){
      let h=12+Math.sin(j*23)*11
      b(j,h,s*273,15,h*2,22,2,0x343837);b(s*273,h,j,22,h*2,15,2,0x363636)
    }
  }
  b(-64,.96,-192,.85,2,.85,7,0x373d38);b(-64,2.1,-192,.59,.31,.59,12,0x55ffbb)
  b(-64,17,-192,.12,30,.12,12,0x48edb2)
  for(let i=0;i<32;i++)b(-64+Math.sin(i*.19635)*6,.019,-192+Math.cos(i*.19635)*6,.88,.025,.19,12,0x55b896,i*.19635)
  b.finish();this.signal=flare(scene,-64,2.6,-192,10,0x2dffaf)
  this.doors=map.doors.map(o=>{
   let g=new T.Group(),a=batch(g,this.mat)
   a(0,1.27,0,2.4,2.54,.24,7,0x715345);a(0,1.34,0,1.56,.27,.27,11,0xefb451)
   a.finish();g.position.set(o.x,0,o.z);if(o.home.side)g.rotation.y=1.57;scene.add(g);return {o,g}
  })
 }
 chunk(block,close){
   let g=new T.Group(),b=batch(g,this.mat),{x,z}=block,r=random((x+300)*7945+z)
   b(x,.036,z,52,.108,52,10,0x74797b)
   for(let i=-24;i<26;i+=8){
     b(x-32,.004,z+i,.14,.013,3,0,0xc6aa69);b(x+i,.004,z-32,3,.013,.14,0,0xc6aa69)
   }
   for(let s of [-1,1]){
     b(x+s*26,.068,z,.32,.15,52,2,0x989992);b(x,.068,z+s*26,52,.15,.32,2,0x989992)
     b(x+s*27,.006,z,.08,.01,50,0,0xb8bcb4);b(x,.006,z+s*27,50,.01,.08,0,0xb8bcb4)
   }
   for(let i=-4;i<=4;i++){b(x-32+i*1.16,.01,z-24,.6,.018,2.55,2,0xbfbfb5);b(x-24,.01,z-32+i*1.16,2.55,.018,.6,2,0xbfbfb5)}
   for(let j of [-10,22]){
     let u=x-26,v=z+j
     b(u,2.92,v,.13,5.84,.13,0,0x414141);b(u,.62,v,.3,1.24,.3,0,0x343a3a)
     b(u-.53,5.81,v,1.28,.12,.13,0,0x434444);b(u-1,5.72,v,.95,.23,.46,0,0x383736)
     b(u-1,5.59,v,.81,.06,.36,12,0xffc27e)
     if(close)flare(g,u-1,5.48,v,6,0xff8a38)
   }
   for(let o of block.houses)building(g,b,o,close)
   for(let o of block.cars)car(b,o)
   for(let o of block.props){
     let bin=o.type==='bin';b(o.x,o.h/2,o.z,o.w,o.h,o.d,bin?0:2,bin?0x355145:0x777871)
     b(o.x,o.h-.14,o.z,o.w+.09,.24,o.d+.09,bin?7:11,bin?0x232d2c:0xffc036)
   }
   if(close){
     for(let j=0;j<210;j++){
       let a=x-31+r()*9,c=z-28+r()*56,s=.05+r()*.36
       if(j%2)[a,c]=[x+(c-z),z+(a-x)]
       b(a,j%5?.043:.025,c,s,j%5?.062:.012,s*(.23+r()*.72),j%5?2:0,j%5?0x645b4e:0xc0bbb0,r()*6,r()*.24)
     }
     for(let j=0;j<5;j++){
       let u=x-36+r()*8,v=z-28+r()*56
       for(let k=0;k<18;k++)b(u+r()*1.6,.017,v+r()*1.8,r()*.63,.012,r()*.28,13,0xc25240,r()*6)
     }
     for(let j=0;j<22;j++){
       let v=z-20+r()*40,u=x-26+r()*.84
       for(let k=0;k<7;k++)b(u+r()*.4,.22,v+r()*.5,.047,.24+r()*.57,.036,0,0x635f34,r()*6,r()-.5)
     }
     for(let i=0;i<14;i++){
       let l=2.12
       for(let n of [-.2,.2])b(x-26+n,6.26-Math.sin(Math.PI*i/14)*1.18,z-10+(i+.5)*l,.036,.037,l+.1,0,0x211f1d,0,0,Math.cos(Math.PI*i/14)*.12)
     }
   }
   b.finish();this.scene.add(g);return g
 }
 update(p,t){
   for(let block of this.map.blocks){
     let d=dist(block,p),group=this.chunks.get(block)
     let level=d<81?2:d<158?1:0
     if((group?.level||0)===level)continue
     if(group){
       this.scene.remove(group);group.traverse(o=>{if(o.isInstancedMesh){o.dispose();o.geometry.dispose()}else if(o.isSprite)o.material.dispose();else if(o.isMesh)o.geometry.dispose()})
       this.chunks.delete(block)
     }
     if(level){group=this.chunk(block,level===2);group.level=level;this.chunks.set(block,group)}
   }
   for(let {o,g} of this.doors)g.visible=!o.open&&dist(o,p)<80
   this.signal.material.opacity=.7+.3*Math.sin(t*4)
 }
}
