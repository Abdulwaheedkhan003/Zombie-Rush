import {strict as assert} from 'node:assert'
import {Mission,smell} from './survival.mjs'
import {dist,stops} from './city.mjs'
const g=new Mission(),m=g.map
function test(name,fn){g.reset();g.zeds=[];g.p.lamp=false;fn(g.p);console.log('PASS',name)}
function advance(n,keys={}){for(let i=0;i<Math.round(n*60);i++)g.tick(1/60,keys)}
test('smell at 4.999, 5 and 5.001 m, hidden and silent',p=>{
 p.hidden=true
 for(let n of [4.999,5,5.001]){
   let z=g.spawn(0,p.z+n);assert.equal(smell(z,p),n<=5);g.ai(z,.016);assert.equal(z.state,n<=5?'CHASE':'IDLE')
 }
 assert.equal(g.events,0)
})
test('crouch inside 5m through closed shutter',p=>{
 Object.assign(p,{x:17,z:186,crouch:true})
 let a=g.spawn(17,182);assert(!m.clear(a,p));g.ai(a,.02);assert.equal(a.state,'CHASE')
 advance(4);assert(m.doors.find(o=>o.home.goal===0).open);assert(p.health<100)
})
test('silent pass beyond scent, out of sight',p=>{
 let a=g.spawn(0,p.z+7);a.angle=0
 for(let i=-12;i<13;i++){p.x=i*.4;g.ai(a,.016)}
 assert.equal(a.state,'IDLE')
})
test('sprint carries further than walking',p=>{
 let a=g.spawn(0,177);g.noiseAt(15);assert.equal(a.state,'IDLE')
 advance(.1,{ShiftLeft:true,KeyW:true});assert.equal(a.state,'INVESTIGATE')
})
test('gunshot attracts from 55m and headshot kills close target',p=>{
 p.yaw=0;let a=g.spawn(0,150),b=g.spawn(0,198);g.fire();assert.equal(a.state,'INVESTIGATE');assert(b.hp<=0);assert.equal(p.ammo,11)
})
test('thrown bottle draws infected to impact',p=>{
 p.yaw=0;let a=g.spawn(0,164);g.action('KeyG');advance(1.6)
 assert.equal(p.bottles,2);assert.equal(a.state,'INVESTIGATE');assert(a.goal.z<193)
})
test('locker hiding does not block smell',p=>{
 let o=m.gear.find(o=>o.type==='Hide')
 Object.assign(p,{x:o.x,z:o.z});g.action('KeyH');assert(p.hidden)
 let z=g.spawn(o.x,o.z);g.ai(z,.02);assert.equal(z.state,'ATTACK')
})
test('horde responds to a screamer',p=>{
 let a=g.spawn(0,201,'Screamer'),b=g.spawn(0,160);g.ai(a,.01);assert.equal(b.state,'INVESTIGATE')
})
test('empty magazine, finite reload, battery exhaustion',p=>{
 p.ammo=1;p.stock=2;p.cell=.1;p.lamp=true;g.fire();advance(.3);g.fire();assert.equal(p.ammo,0);assert(!p.lamp)
 g.action('KeyR');advance(1.7);assert.equal(p.ammo,2);assert.equal(p.stock,0)
})
test('stamina exhaustion and recovery',p=>{
 advance(6.65,{ShiftLeft:true,KeyW:true});assert(p.stamina<2);advance(2);assert(p.stamina>15)
})
test('shutter collision, opening, and finite pickup',p=>{
 Object.assign(p,{x:17,z:185.3});m.move(p,0,-2);assert(p.z>184);g.interact();m.move(p,0,-9);assert(p.z<177)
 g.interact();g.interact();assert.equal(g.count,1);assert.equal(g.step,1)
})
test('all buildings have a path from sidewalk to rear exit',()=>{
 for(let h of m.houses){
   let a=h.local(0,h.d/2+1.2),b=h.local(0,-h.d/2-1.2)
   assert(m.route(a,b).length>h.d);assert(!m.hit(h.x,h.z))
 }
})
test('extraction holdout, countdown stops when outside perimeter',p=>{
 for(let a of stops){p.x=a.x;p.z=a.z;g.interact()}
 assert(g.beacon>0);g.time=215;g.beacon=40;p.x+=20;advance(.2);assert.equal(g.beacon,40);p.x-=20
 // Isolate timer logic from hostile spawns.
 for(let i=0;i<41;i++){g.zeds=[];advance(1)}assert.equal(g.result,'Extracted')
})
test('death by infected',p=>{g.spawn(0,p.z-1);advance(10);assert.equal(g.result,'Overrun')})
test('late beacon fails',p=>{g.step=3;g.time=293;Object.assign(p,{x:-64,z:-192});g.interact();advance(8);assert.equal(g.result,'Signal lost')})
test('mission expiry',()=>{g.time=299.8;advance(1);assert.equal(g.result,'Signal lost')})
console.log(m.houses.length,'buildings,',m.cars.length,'cars,',m.doors.length,'shutters')

