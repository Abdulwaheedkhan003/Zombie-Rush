import {city,random,stops,dist} from './city.mjs'
export const smell=(z,p)=>dist(z,p)<=5
const pos=o=>({x:o.x,z:o.z})
export class Mission{
 constructor(sound=()=>{}){
  this.map=city();this.sound=sound;this.reset()
 }
 reset(){
  this.p={x:0,z:205,yaw:-.18,pitch:0,vx:0,vz:0,health:100,stamina:100,cell:100,lamp:true,ammo:12,stock:24,bottles:3,hidden:false,crouch:false}
  this.time=0;this.result='';this.noise=0;this.events=0;this.damage=0;this.count=0;this.met=0;this.step=0;this.beacon=0;this.wait=0
  this.zeds=[];this.toss=[];this.random=random(119);this.reload=0;this.kick=0;this.hit=0;this.hurt=0;this.tip='';this.tipTime=0;this.foot=0;this.wave=0;this.near=null;this.alarm=0;this.threat=99
  for(let o of this.map.gear)o.used=false
  for(let o of this.map.doors)o.open=false
  for(let i=0;i<68;i++){
   let x=(Math.floor(this.random()*7)-3)*64,z=this.random()*476-238
   if(dist({x,z},this.p)>44)this.spawn(x,z,i%9?'Wanderer':'Screamer')
  }
  this.spawn(-3,173);this.spawn(27,145);this.spawn(1,135)
 }
 get target(){return stops[this.step]}
 get remaining(){return 300-this.time}
 spawn(x,z,kind='Wanderer'){
   if(this.map.hit(x,z))return
   let r=this.random,id=this.zeds.length
   let a={x,z,id,kind,home:{x,z},state:'IDLE',angle:r()*6,until:this.time+1+r()*7,hp:kind==='Runner'?60:85,attack:0,alert:0,next:0,path:[],stride:r()*8,speed:0,groan:this.time+2+r()*9,stun:0}
   this.zeds.push(a);return a
 }
 around(n,base,min,max,kind){
   for(let i=0;i<n;i++)for(let j=0;j<45;j++){
     let angle=this.random()*6.28,d=min+this.random()*(max-min),x=base.x+Math.sin(angle)*d,z=base.z+Math.cos(angle)*d
     if(dist({x,z},this.p)>min-1&&!this.map.hit(x,z,.65)&&this.spawn(x,z,kind))break
   }
 }
 message(s){this.tip=s;this.tipTime=2.3}
 noiseAt(level,o=this.p){
   this.events++;this.noise=Math.max(this.noise,level)
   for(let z of this.zeds){
     if(z.hp<=0||z.state==='ATTACK'||z.state==='CHASE')continue
     const strength=level-dist(z,o)*1.48
     if(strength>1&&strength>(z.interest||0)*.45){
       z.interest=strength;this.aim(z,'INVESTIGATE',o,14+level*.17)
     }
   }
 }
 aim(z,state,o,seconds){
   if(!z.goal||dist(z.goal,o)>2)z.next=0
   z.state=state;z.goal=pos(o);z.until=this.time+seconds
 }
 alert(z){
   let scream=z.kind==='Screamer'
   if(z.alert>this.time)return
   z.alert=this.time+(scream?7:14)
   this.sound(scream?'scream':'snarl',z)
   for(let a of this.zeds)if(a!==z&&a.hp>0&&dist(a,z)<(scream?56:24)&&!['CHASE','ATTACK'].includes(a.state)){
     let offset=(a.id%5-2)*1.1
     this.aim(a,'INVESTIGATE',{x:this.p.x+offset,z:this.p.z-offset*.6},23)
   }
 }
 ai(z,dt){
   if(z.hp<=0)return
   let t=this.time,p=this.p,m=this.map,d=dist(z,p),r=this.random
   if(d>95&&z.state==='IDLE')return
   if(d<22&&!z.met){z.met=true;this.met++}
   z.interest=Math.max(0,(z.interest||0)-dt*14)
   const scented=smell(z,p),sight=p.hidden?0:(p.lamp?21:p.crouch?6.5:11)
   const sees=d<sight&&((p.x-z.x)*Math.sin(z.angle)+(p.z-z.z)*Math.cos(z.angle)>d*.17||p.lamp)&&m.clear(z,p,0,p.crouch?.85:1.42)
   const contact=d<1.46&&m.clear(z,p,.03,.65)
   if(scented||sees){
     if(!['ATTACK','CHASE'].includes(z.state)||z.kind==='Screamer')this.alert(z)
     this.aim(z,contact?'ATTACK':'CHASE',p,4.6)
   }else if(z.state==='ATTACK')z.state='CHASE'
   if(t>=z.until){
     if(z.state==='IDLE'){
       let goal={x:z.home.x+r()*34-17,z:z.home.z+r()*34-17}
       if(m.hit(goal.x,goal.z))goal=z.home
       this.aim(z,'PATROL',goal,17)
     }else if(['CHASE','INVESTIGATE'].includes(z.state))this.aim(z,'SEARCH',z.goal,5)
     else if(z.state==='SEARCH')this.aim(z,'LOST_TARGET',{x:z.goal.x+r()*14-7,z:z.goal.z+r()*14-7},6)
     else {z.state='IDLE';z.until=t+2+r()*6}
   }
   if(d<35&&t>=z.groan){this.sound('groan',z);z.groan=t+3+r()*9}
   z.speed=0
   if(z.stun>t||z.state==='IDLE')return
   if(contact){
     z.angle=Math.atan2(p.x-z.x,p.z-z.z)
     if(t>=z.attack){
       z.attack=t+1.5;z.swing=t;z.struck=false;this.sound('snarl',z)
     }
     if(z.swing!=null&&t-z.swing>.32&&t-z.swing<.65&&!z.struck){this.wound(z.kind==='Runner'?14:18);z.struck=true}
     return
   }
   if(!z.goal)return
   let g=z.goal
   if(dist(z,g)<.78){
     if(z.state==='PATROL'||z.state==='LOST_TARGET'){z.state='IDLE';z.until=t+3}
     else if(z.state!=='SEARCH'){this.aim(z,'SEARCH',g,6)}
     else z.angle+=dt*1.8
     return
   }
   if(t>=z.next){
     z.path=m.clear(z,g,.31,0)?[]:m.route(z,g);z.next=t+.6+r()*.45
   }
   while(z.path.length&&dist(z,z.path.at(-1))<.27)z.path.pop()
   let q=z.path.at(-1)||g
   z.angle=Math.atan2(q.x-z.x,q.z-z.z)
   let speed=z.state==='CHASE'?(z.kind==='Runner'?5.35:z.kind==='Screamer'?2.45:2.95):z.state==='INVESTIGATE'?2.14:.84
   z.speed=speed;z.stride+=speed*dt*3.5
   let vx=Math.sin(z.angle),vz=Math.cos(z.angle)
   let door=m.hit(z.x+vx*.48,z.z+vz*.48,.31)
   if(door?.door){door.open=true;this.sound('door',door)}
   m.move(z,vx*dt*speed,vz*dt*speed,.29)
 }
 wound(n){
   this.p.health=Math.max(0,this.p.health-n);this.damage+=n;this.hurt=1;this.sound('hurt')
   if(!this.p.health)this.result='Overrun'
 }
 nearest(){
   const p=this.p,m=this.map
   let near=null,best=2.65;this.cover=null
   for(let o of m.gear){
     if(o.used||Math.abs(o.x-p.x)>3||Math.abs(o.z-p.z)>3)continue
     let d=dist(o,p)
     if(o.type==='Hide'){if(d<1.7&&m.clear(p,o,0,.7))this.cover=o;continue}
     if(d<best&&m.clear(p,o,.01,.7)){best=d;near=o}
   }
   for(let o of m.doors)if(dist(o,p)<best){best=dist(o,p);near=o}
   if(this.step===3&&!this.beacon&&dist(p,this.target)<3)near=this.target
   return this.near=near
 }
 interact(){
   const o=this.nearest(),p=this.p
   if(!o||p.hidden)return
   if(o.door){
     if(o.open&&Math.abs(o.x-p.x)<o.w/2+.35&&Math.abs(o.z-p.z)<o.d/2+.35)return
     o.open=!o.open;this.sound('door',o);this.noiseAt(35);return
   }
   if(o===stops[3]){
     this.beacon=Math.max(40,255-this.time);this.alarm=0
     this.noiseAt(100);this.around(7,this.target,22,42,'Wanderer');this.message('Signal live  /  Stay within 18 m');return
   }
   if(o.goal!=null){
     if(o.goal!==this.step)return this.message('Find '+this.target.name+' first')
     this.step++
   }
   if(o.type==='Ammo')p.stock+=12
   if(o.type==='Medkit'){if(p.health===100)return this.message('Already at full health');p.health=Math.min(100,p.health+42)}
   if(o.type==='Battery')p.cell=100
   if(o.type==='Bottle')p.bottles++
   o.used=true;this.count++;this.sound('loot');this.noiseAt(9);this.message(o.type+' collected')
 }
 action(k){
   let p=this.p
   if(k==='KeyH'){
     this.nearest()
     if(p.hidden){p.hidden=false;this.noiseAt(8)}
     else if(this.cover){p.hidden=true;p.lamp=false;p.x=this.cover.x;p.z=this.cover.z;this.noiseAt(8)}
     else this.message('Move beside a steel locker')
     return
   }
   if(p.hidden)return
   if(k==='KeyE')this.interact()
   if(k==='KeyF'&&p.cell>0){p.lamp=!p.lamp;this.sound('click');this.noiseAt(3)}
   if(k==='KeyR'&&p.stock>0&&p.ammo<12&&!this.reload){this.reload=1.5;this.sound('reload');this.noiseAt(10)}
   if(k==='KeyG'&&p.bottles>0){
     p.bottles--;this.noiseAt(6);this.toss.push({...pos(p),y:1.3,vx:-Math.sin(p.yaw)*15,vz:-Math.cos(p.yaw)*15,vy:4})
   }
   if(k==='Fire')this.fire()
 }
 fire(){
   let p=this.p
   if(this.reload||this.kick>.28||p.hidden)return
   if(!p.ammo){this.sound('click');this.message(p.stock?'R  /  Reload':'Out of ammunition');return}
   p.ammo--;this.kick=1;this.sound('shot');this.noiseAt(100)
   const dx=-Math.sin(p.yaw),dz=-Math.cos(p.yaw),eye=p.crouch?1.04:1.62
   let best=82,victim,head
   for(let a of this.zeds){
     if(a.hp<=0)continue
     let x=a.x-p.x,z=a.z-p.z,d=x*dx+z*dz,l=Math.abs(x*dz-z*dx),y=eye+d*Math.tan(p.pitch)
     if(d>.05&&d<best&&l<(y>1.5?.21:.36)&&y>0&&y<1.93){
       let blocked=false
       for(let s=.08;s<d;s+=.14)if(this.map.hit(p.x+dx*s,p.z+dz*s,0,eye+s*Math.tan(p.pitch))){blocked=true;break}
       if(!blocked){victim=a;best=d;head=y>1.48}
     }
   }
   if(victim){victim.hp-=head?100:45;victim.stun=this.time+.29;this.hit=.22;this.sound('hurt',victim);if(victim.hp<=0)victim.dead=this.time}
 }
 tick(dt,keys={}){
   if(this.result)return
   this.time+=dt;const p=this.p,t=this.time
   for(let k of ['kick','hit','hurt','noise','tipTime'])this[k]=Math.max(0,this[k]-dt*({kick:5,hurt:1.7,noise:49}[k]||1))
   if(this.reload>0){this.reload=Math.max(0,this.reload-dt);if(!this.reload){let n=Math.min(p.stock,12-p.ammo);p.ammo+=n;p.stock-=n;this.sound('click')}}
   if(p.lamp){p.cell=Math.max(0,p.cell-dt*.46);if(!p.cell)p.lamp=false}
   let f=+!!keys.KeyW-!!keys.KeyS,s=+!!keys.KeyD-!!keys.KeyA
   p.crouch=!!(keys.ControlLeft||keys.ControlRight||keys.KeyC||p.hidden)
   if(p.stamina<1)p.tired=true
   if(p.stamina>23)p.tired=false
   let sprint=(keys.ShiftLeft||keys.ShiftRight)&&(s||f)&&!p.crouch&&!p.tired
   let speed=p.hidden?0:(p.crouch?1.68:sprint?6.85:3.85)/Math.max(1,Math.hypot(s,f))
   p.stamina=Math.max(0,Math.min(100,p.stamina+dt*(sprint?-15:9)))
   let co=Math.cos(p.yaw),si=Math.sin(p.yaw),ease=1-Math.exp(-dt*13)
   p.vx+=((s*co-f*si)*speed-p.vx)*ease;p.vz+=((-f*co-s*si)*speed-p.vz)*ease
   if(!p.hidden)this.map.move(p,p.vx*dt,p.vz*dt)
   this.foot-=dt
   if((s||f)&&!p.hidden&&this.foot<=0){
     this.foot=p.crouch?.58:sprint?.275:.435
     this.noiseAt(p.crouch?5:sprint?55:15)
     this.sound((Math.abs(p.x%64+96)%64<24||Math.abs(p.z%64+96)%64<24)?'step':'wet')
   }
   for(let a of this.toss){
     a.vy-=dt*10;a.y+=a.vy*dt;a.x+=a.vx*dt;a.z+=a.vz*dt
     if(a.y<=0||this.map.hit(a.x,a.z,.1,a.y)){a.y=-1;this.noiseAt(65,a);this.sound('break',a)}
   }
   this.toss=this.toss.filter(a=>a.y>0)
   let wave=Math.floor(t/30)
   if(wave>this.wave){
     this.wave=wave
     if(wave>=4&&wave%2===0)this.around(this.beacon?1:2,p,25,46,'Runner')
     else this.around(Math.min(6,wave+1),p,24,46,'Wanderer')
   }
   this.threat=99
   for(let a of this.zeds){
     this.ai(a,dt)
     if(a.hp>0)this.threat=Math.min(this.threat,dist(p,a))
   }
   if(this.result)return
   if(this.beacon){
     this.alarm-=dt
     if(this.alarm<=0){this.sound('alarm',this.target);this.noiseAt(85,this.target);this.alarm=10;this.around(2,this.target,23,39,'Wanderer')}
     if(dist(this.target,p)<=18)this.beacon=Math.max(0,this.beacon-dt)
     if(this.beacon<.00001&&this.remaining>=-1e-6){this.result='Extracted';return}
   }
   if(this.remaining<=0)this.result='Signal lost'
   this.nearest()
 }
}
