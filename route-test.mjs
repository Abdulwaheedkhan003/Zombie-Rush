import {Mission} from './survival.mjs'
import {dist,stops} from './city.mjs'
import {strict as assert} from 'node:assert'
const g=new Mission(),p=g.p,m=g.map
function follow(target,radius){
 let path=m.route(p,target,264000),start=g.time
 while(dist(p,target)>radius&&!g.result){
   while(path.length&&dist(p,path.at(-1))<.46)path.pop()
   let q=path.at(-1)||target
   for(let i=Math.max(0,path.length-32);i<path.length;i++){
     if(m.clear(p,path[i],.43,0)){q=path[i];path.length=i+1;break}
   }
   let o=g.nearest()
   if(o?.door&&!o.open)g.interact()
   if(o?.type==='Ammo'||(o?.type==='Medkit'&&p.health<70))g.interact()
   if(p.ammo===0)g.action('KeyR')
   if(!g.reload&&g.kick<.1){
     let attacker=g.zeds.find(a=>a.hp>0&&dist(p,a)<3.6&&m.clear(p,a))
     if(attacker){p.yaw=Math.atan2(p.x-attacker.x,p.z-attacker.z);g.action('Fire')}
   }
   p.yaw=Math.atan2(p.x-q.x,p.z-q.z)
   g.tick(1/30,{KeyW:true,ShiftLeft:true})
   if(g.time>start+110)throw Error('stalled at '+JSON.stringify([p,q]))
 }
}
for(let a of stops){
 follow(a,1.45);g.interact();console.log(a.name,Math.round(g.time),p.health,g.step,g.result);if(g.result)break
}
let i=0
while(!g.result&&g.beacon){
 let a=stops[3],angle=i++*.35
 follow({x:a.x+Math.sin(angle)*5,z:a.z+Math.cos(angle)*5},.79)
}
console.log('Result:',g.result,'Time',Math.round(g.time),'HP',p.health,'Infected encountered',g.met)
assert.equal(g.result,'Extracted')

