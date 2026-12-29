import * as T from './vendor/three.module.js'
import {dist,stops,random} from './city.mjs'
import {Mission} from './survival.mjs'
import {District,flare} from './district.js'
import {infected,pistol,pickup} from './actors.js'
import {AudioField} from './audio.js'
const $=id=>document.getElementById(id),canvas=$('world'),audio=new AudioField(),game=new Mission((k,o)=>audio.play(k,o))
let mode='home',screen='home',keys={},t=0,last=performance.now(),bob=0,drag=false
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
renderer.autoClear=false
const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.04,220),view=new T.Scene(),handCam=new T.PerspectiveCamera(60,1,.015,3)
const district=new District(scene,game.map),uniforms=district.mat.uniforms
scene.background=new T.Color(0x243944);scene.fog=new T.FogExp2(0x243944,.017)
scene.add(new T.HemisphereLight(0xc8e5ff,0x665448,1.35))
const lamp=new T.SpotLight(0xfff4d5,49,30,.5,.53,1.35)
scene.add(lamp,lamp.target)
let gun=pistol(),muzzle=flare(gun,0,.04,-.32,.39,0xffba56)
view.add(gun,new T.HemisphereLight(0xe6edfc,0x7c614b,1.85))
let rim=new T.DirectionalLight(0xffc499,2.7);rim.position.set(3,4,-2);view.add(rim)
const depth=new T.WebGLRenderTarget(768,768);depth.depthTexture=new T.DepthTexture(768,768)
const spot=new T.PerspectiveCamera(72,1,.085,38),shadowMat=new T.MeshDepthMaterial()
uniforms.shadow.value=depth.depthTexture
const drops=new Float32Array(1800*6),r=random(424)
for(let i=0;i<drops.length;i+=6){
 let x=r()*48-24,y=r()*21-5,z=r()*48-24
 drops.set([x,y,z,x+.034,y+.31,z],i)
}
let rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0x9db7c4,transparent:true,opacity:.24,depthWrite:false}));scene.add(rain)
let zombies=new Map(),resources=new Map(),bottles=new Map()
function size(){
 renderer.setPixelRatio(+$('scale').value);renderer.setSize(innerWidth,innerHeight)
 camera.aspect=handCam.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();handCam.updateProjectionMatrix()
}
window.addEventListener('resize',size);size()
function render(dt){
 let p=game.p,menu=mode==='home',a=menu?{x:1,z:200}:p
 if(menu){
   camera.position.set(1+Math.sin(t*.12)*.9,1.56+Math.sin(t*.4)*.035,200+Math.sin(t*.28)*.7)
   camera.rotation.set(.081,-.54+Math.sin(t*.14)*.04,0,'YXZ')
 }else{
   bob+=Math.hypot(p.vx,p.vz)*dt*2
   camera.position.set(p.x,(p.crouch?1.04:1.62)+Math.sin(bob)*.032,p.z)
   camera.rotation.set(p.pitch+game.kick*.052,p.yaw,.002*Math.sin(bob*.5),'YXZ')
 }
 let look=camera.getWorldDirection(uniforms.look.value)
 district.update(a,t)
 const u=uniforms
 u.lamp.value=menu?0:+p.lamp;u.flash.value=game.kick>.64?game.kick:0;u.time.value=t
 u.sun.value=+$('brightness').value+(Math.sin(t*.58)>.997&&Math.sin(t*48)>.1?.7:0)
 scene.background.setRGB(.145*u.sun.value,.221*u.sun.value,.268*u.sun.value,T.SRGBColorSpace);scene.fog.color.copy(scene.background)
 lamp.position.copy(camera.position);lamp.target.position.copy(camera.position).add(look);lamp.intensity=49*u.lamp.value+u.flash.value*160
 for(let a of game.zeds){
   let d=dist(camera.position,a),obj=zombies.get(a)
   if(d>47){if(obj)obj.root.visible=false;continue}
   if(!obj){obj=infected(a);zombies.set(a,obj);scene.add(obj.root)}
   obj.root.visible=true;obj.animate(menu?t:game.time)
 }
 for(let o of game.map.gear){
   if(o.type==='Hide')continue
   let g=resources.get(o)
   if(o.used||dist(o,camera.position)>27){if(g)g.visible=false;continue}
   if(!g){
     g=pickup(o);resources.set(o,g);scene.add(g);g.position.set(o.x,.13,o.z);flare(g,0,.42,0,o.goal!=null?1.58:.8,o.goal!=null?0xffb138:0x96dada)
   }
   g.visible=true
 }
 for(let q of game.toss){
   if(!bottles.has(q)){let g=pickup({type:'Bottle'});scene.add(g);bottles.set(q,g)}
   bottles.get(q).position.set(q.x,q.y,q.z)
 }
 for(let [q,g] of bottles)if(!game.toss.includes(q)){scene.remove(g);bottles.delete(q)}
 rain.position.copy(camera.position)
 for(let i=1;i<drops.length;i+=6){
   drops[i]-=dt*13;if(drops[i]<-4)drops[i]+=20;drops[i+3]=drops[i]+.36
 }
 rainGeo.attributes.position.needsUpdate=true
 rain.visible=false
 if(u.lamp.value||u.flash.value){
   spot.position.copy(camera.position);spot.quaternion.copy(camera.quaternion);spot.updateMatrixWorld()
   u.proj.value.multiplyMatrices(spot.projectionMatrix,spot.matrixWorldInverse)
   renderer.setRenderTarget(depth);renderer.clear();scene.overrideMaterial=shadowMat
   renderer.render(scene,spot);scene.overrideMaterial=null;renderer.setRenderTarget(null)
 }
 rain.visible=!game.map.houses.some(h=>Math.abs(h.x-a.x)<(h.side?h.d:h.w)/2&&Math.abs(h.z-a.z)<(h.side?h.w:h.d)/2)
 renderer.clear();renderer.render(scene,camera)
 if(!menu&&!p.hidden&&mode!=='end'){
   const reload=Math.sin(game.reload/1.5*Math.PI)
   gun.position.set(.152+Math.sin(bob*.5)*.008,-.186+Math.cos(bob)*.005-reload*.12,-.289+game.kick*.053)
   gun.rotation.set(.01+game.kick*.22-reload*.55,.135,reload*.66)
   muzzle.visible=!!u.flash.value
   renderer.clearDepth();renderer.render(view,handCam)
 }
}
function clock(s){return Math.floor(s/60).toString().padStart(2,'0')+':'+Math.floor(s%60).toString().padStart(2,'0')}
function map(){
 let c=$('map').getContext('2d'),p=game.p
 c.fillStyle='#111c20';c.fillRect(0,0,820,820);c.save();c.translate(410,410);c.scale(1.48,1.48)
 for(let h of game.map.houses){
   let w=h.side?h.d:h.w,d=h.side?h.w:h.d;c.fillStyle=h.ruin?'#3b4140':'#445456';c.fillRect(h.x-w/2,h.z-d/2,w,d)
   for(let s of [-1,1]){let a=h.local(0,s*h.d/2);c.fillStyle='#9aaeab';c.fillRect(a.x-1,a.z-1,2,2)}
 }
 c.font='bold 10px Consolas'
 for(let [i,o] of stops.entries()){
   c.fillStyle=i===game.step?'#ffb361':i<game.step?'#67ca94':'#ced8d4';c.fillRect(o.x-4,o.z-4,8,8);c.fillText((i+1)+' '+o.name,o.x-10,o.z-11)
 }
 c.translate(p.x,p.z);c.rotate(-p.yaw);c.beginPath();c.moveTo(0,-9);c.lineTo(6,6);c.lineTo(0,3);c.lineTo(-6,6);c.closePath();c.fillStyle='white';c.fill()
 c.restore();c.fillStyle='#dedfcc';c.font='bold 16px Consolas';c.fillText('SECTOR 07    /    NORTH ↑                                      M   CLOSE',26,26)
}
function hud(){
 let g=game,p=g.p,o=g.near,target=g.target,d=dist(p,target)
 $('health').textContent=p.health;$('hp').style.width=p.health+'%';$('stamina').style.width=p.stamina+'%'
 $('mag').textContent=g.reload?'...':p.ammo;$('reserve').textContent='/ '+p.stock
 $('resources').textContent=(p.lamp?'Light ':'Off ')+Math.ceil(p.cell)+'% · G × '+p.bottles
 $('clock').textContent=clock(Math.ceil(g.remaining));$('clock').style.color=g.remaining<50?'#ff5940':''
 $('phase').textContent=g.beacon?'Rescue in '+Math.ceil(g.beacon)+' s':'Last Light  /  '+g.step+' of 3'
 $('objective').textContent=g.beacon?(d<=18?'Hold the checkpoint':'Return to the signal'):g.step<3?target.name+' · '+target.item:'Activate the beacon'
 $('noise').textContent='Noise '+Math.round(g.noise)
 $('status').textContent=g.threat<=5?'Scent detected':g.threat<=14?'Infected nearby':p.hidden?'Hidden':p.crouch?'Crouched':''
 $('status').style.color=g.threat<=5?'#ff5638':'#f5dbb6'
 let diff=Math.atan2(target.x-p.x,p.z-target.z)+p.yaw
 diff=Math.atan2(Math.sin(diff),Math.cos(diff))
 let x=50+Math.tan(Math.max(-1.4,Math.min(1.4,diff)))*50/(Math.tan(camera.fov*Math.PI/360)*camera.aspect)
 $('target').style.left=Math.max(7,Math.min(93,x))+'%'
 $('target').innerHTML='<b>'+(x<7?'‹':x>93?'›':'◇')+'</b>'+Math.ceil(d)+' m'
 $('target').hidden=d<2||!!g.beacon&&d<18
 $('damage').style.opacity=g.hurt;$('aim').className=g.hit?'hit':''
 $('prompt').textContent=p.hidden?'H  /  Leave cover':o?'E  /  '+(o.door?(o.open?'Close shutter':'Open shutter'):o===stops[3]?'Activate beacon':'Collect '+o.type):g.cover?'H  /  Hide at locker':''
 $('toast').textContent=g.tipTime?g.tip:''
 let hint=g.time<6?'WASD   Move    ·    Mouse   Look    ·    Shift   Sprint    ·    M   Map':g.time<12?'E   Open doors and collect cases    ·    F   Flashlight':g.time<20?'Ctrl   Crouch    ·    G   Distract    ·    They smell you within 5 m':g.time>60&&g.time<66?'Gunshots draw the horde. Use cover and throw bottles.':''
 $('tutorial').hidden=!hint;$('tutorial').textContent=hint
 if(!$('map').hidden)map()
}
function panel(id){
 screen=id;for(let n of ['home','help','settings','end'])$(n).hidden=n!==id
 $('menu').hidden=!id;$('play').hidden=mode!=='play'
 $('start').textContent=mode==='pause'?'Resume':'Start survival'
 $('home').querySelector('small').textContent=mode==='pause'?'Mission paused':'Operation   /   Last Light'
}
function pause(){
 if(mode!=='play')return
 mode='pause';keys={};$('map').hidden=true;panel('home');document.exitPointerLock?.();audio.c?.suspend()
}
function start(reset){
 if(reset){
   for(let z of zombies.values())scene.remove(z.root)
   zombies.clear();game.reset()
 }
 mode='play';keys={};panel(null);last=performance.now()
 try{audio.start(+$('volume').value)}catch{}
 try{canvas.requestPointerLock()?.catch(()=>game.message('Drag to look · Click to shoot'))}catch{}
}
function finish(){
 mode='end';document.exitPointerLock?.();audio.c?.suspend();$('map').hidden=true
 $('result').textContent=game.result
 $('report').innerHTML=Object.entries({'Time survived':clock(game.time),'Encountered':game.met,'Supplies':game.count,'Ammo left':game.p.stock+game.p.ammo,'Damage':game.damage,'Noise events':game.events}).map(([k,v])=>'<div>'+k+'<kbd>'+v+'</kbd></div>').join('')
 panel('end')
}
$('bindings').innerHTML=Object.entries({Move:'WASD',Look:'Mouse',Sprint:'Shift',Crouch:'Ctrl / C',Interact:'E',Flashlight:'F',Shoot:'Click',Reload:'R',Distract:'G',Hide:'H',Map:'M',Pause:'Esc'}).map(([k,v])=>'<div>'+k+'<kbd>'+v+'</kbd></div>').join('')
$('start').onclick=()=>start(mode!=='pause');$('again').onclick=()=>start(true)
$('homeBtn').onclick=()=>{mode='home';panel('home')}
$('guide').onclick=()=>panel('help');$('options').onclick=()=>panel('settings')
for(let b of document.querySelectorAll('.back'))b.onclick=()=>panel('home')
$('scale').onchange=size;$('volume').oninput=()=>{if(audio.master)audio.master.gain.value=+$('volume').value}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)pause()})
window.addEventListener('blur',pause)
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'){if(mode==='play')pause();else if(screen==='help'||screen==='settings')panel('home');return}
 if(mode!=='play')return
 if(e.code.startsWith('Control')||e.ctrlKey||e.code.startsWith('Arrow'))e.preventDefault()
 keys[e.code]=true
 if(e.repeat)return
 if(e.code==='KeyM')$('map').hidden=!$('map').hidden
 else game.action(e.code)
})
window.addEventListener('keyup',e=>keys[e.code]=false)
canvas.addEventListener('mousedown',e=>{if(mode==='play'&&!e.button){drag=true;if(document.pointerLockElement)game.action('Fire');else drag='click'}})
window.addEventListener('mouseup',()=>{if(drag==='click'&&mode==='play')game.action('Fire');drag=false})
window.addEventListener('mousemove',e=>{
 if(mode!=='play'||(!document.pointerLockElement&&!drag))return
 if(drag)drag=true
 let p=game.p,s=.00225*+$('sens').value
 p.yaw-=e.movementX*s;p.pitch=Math.max(-1.38,Math.min(1.38,p.pitch-e.movementY*s))
})
function frame(now){
 let dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now
 if(mode==='play'){
   game.p.yaw+=(+!!keys.ArrowLeft-!!keys.ArrowRight)*dt*1.9
   for(let rem=dt;rem>0;rem-=1/60)game.tick(Math.min(rem,1/60),keys)
   audio.update(game.p,dt,game.threat);hud()
   if(game.result)finish()
 }
 if(mode!=='pause'){t+=dt;render(dt)}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
