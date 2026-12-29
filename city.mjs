export const span=256,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export const stops=[
 {x:17,z:175,name:'Mercy Market',item:'Field rations',sign:'MERCY MART'},
 {x:-111,z:47,name:'Westside Clinic',item:'Trauma kit',sign:'WESTSIDE  +'},
 {x:145,z:-81,name:'East Relay',item:'Radio cell',sign:'EAST RELAY'},
 {x:-64,z:-192,name:'North checkpoint',item:'Extraction beacon'}]
export function city(){
 const rng=random(2851),pick=l=>l[Math.floor(rng()*l.length)],walls=[],bins=new Map(),blocks=[],houses=[],cars=[],gear=[],props=[],doors=[]
 const key=(x,z)=>x+z*128
 function box(x,z,w,d,h=4){
   const b={x,z,w,d,h,l:x-w/2,r:x+w/2,t:z-d/2,b:z+d/2}
   walls.push(b)
   for(let a=Math.floor(b.l/8);a<=Math.floor(b.r/8);a++)for(let c=Math.floor(b.t/8);c<=Math.floor(b.b/8);c++){
     const k=key(a,c);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(b)
   }
   return b
 }
 function hit(x,z,r=.32,y=0,ignoreDoor=false){
   if(Math.max(Math.abs(x),Math.abs(z))>span-r)return true
   for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){
     const list=bins.get(key(i,j));if(!list)continue
     for(let b of list)if(!b.open&&(!ignoreDoor||!b.door)&&b.h>y&&x+r>b.l&&x-r<b.r&&z+r>b.t&&z-r<b.b)return b
   }
   return false
 }
 function clear(a,b,r=0,y=1.3){
   const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.2)
   for(let i=1;i<n;i++)if(hit(a.x+dx*i/n,a.z+dz*i/n,r,y))return false
   return true
 }
 function move(p,dx,dz,r=.32){
   let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19))
   for(let i=0;i<n;i++){
     if(!hit(p.x+dx/n,p.z,r))p.x+=dx/n
     if(!hit(p.x,p.z+dz/n,r))p.z+=dz/n
   }
 }
 const signs=['LAUNDRY','GRAND HOTEL','PAWN & LOAN','BAY SUPPLY','HARDWARE','MOTEL','COLD STORAGE','UNION BANK','VIDEO','PHARMACY','DINER','GARAGE','DENTAL','BOOKS','ELECTRIC','OFFICES','LIQUOR','CINEMA']
 for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
   let cx=i*64+32,cz=j*64+32,block={x:cx,z:cz,houses:[],cars:[],props:[]};blocks.push(block)
   for(let sx of [-1,1])for(let sz of [-1,1]){
     const x=cx+sx*15,z=cz+sz*15,goal=stops.findIndex(a=>a.x===x&&a.z===z)
     const side=goal<0&&rng()<.42,dir=side?sx:sz,w=pick([18,20,22]),d=pick([18,20]),ruin=goal<0&&rng()<.19
     const local=(u,v)=>({x:x+(side?dir*v:dir*u),z:z+(side?-dir*u:dir*v)})
     function obstacle(u,v,a,b,h){const p=local(u,v);return box(p.x,p.z,side?b:a,side?a:b,h)}
     let home={x,z,side,dir,w,d,local,ruin,goal,seed:houses.length+170,style:pick([0,1,2,3,4]),floors:ruin?pick([0,1,2]):pick([2,3,4,5,6,8,11]),sign:goal<0?pick(signs):stops[goal].sign,furniture:[]}
     houses.push(home);block.houses.push(home)
     for(let s of [-1,1]){
       obstacle(s*w/2,0,.42,d)
       for(let f of [-1,1])obstacle(s*(w/4+.6),f*d/2,w/2-1.2,.42)
     }
     if(goal>=0||rng()<.36){
       let door=obstacle(0,d/2,2.4,.32);door.door=true;door.home=home;doors.push(door);home.door=door
     }
     function prop(type,u,v,a,b,h){let o=obstacle(u,v,a,b,h);Object.assign(o,{type,u,v});home.furniture.push(o);return o}
     let layout=goal===0?0:goal===1?1:goal===2?2:home.seed%4
     for(let s of [-1,1]){
       if(layout===0)prop('shelf',s*4,1,1.15,6,1.9)
       if(layout===1)for(let n of [-1,1])prop('bed',s*4+n*1.5,1,1.24,2.66,1.15)
       if(layout===2)for(let n of [-1,1])prop('rack',s*4,n*2,2.65,1.2,2.55)
       if(layout===3)for(let n of [-1,1])prop('desk',s*4,n*2,2.7,1.32,1.15)
       prop('post',s*(w/2-2),-4,.65,.65,4)
       prop('counter',s*4,-5,4,1,1.05)
       if(rng()<.6)prop('fallen',s*6,5,2.3,1.3,.7)
     }
     let locker=prop('locker',-w/2+1,3,1.2,1.4,2.35);gear.push({...local(-w/2+1.95,3),type:'Hide',locker})
     if(goal>=0)gear.push({x,z,type:stops[goal].item,goal})
     for(let k of [-1,1])if(rng()<.75||goal>=0)gear.push({...local(2.3*k,-3.8),type:goal>=0?(k<0?'Ammo':'Medkit'):pick(['Ammo','Medkit','Battery','Bottle'])})
     let bin=local(w/2+1.3,-2)
     let trash=box(bin.x,bin.z,side?2.6:1.5,side?1.5:2.6,1.55)
     trash.type='bin';props.push(trash);block.props.push(trash)
   }
   for(let a=0;a<2;a++)for(let n=0;n<3;n++){
     let lane=pick([-4,-3,3,4]),v=-19+n*18+rng()*5
     let x=cx+(a?v:-32+lane),z=cz+(a?-32+lane:v)
     if(Math.abs(x)<6&&z>188&&z<210)continue
     if(rng()<.18)continue
     if(rng()<.22){
       let o=box(x,z,a?.8:4,a?4:.8,1.12);o.type='barrier';props.push(o);block.props.push(o)
     }else{
       let o=box(x,z,a?4.7:2,a?2:4.7,1.47);o.side=a;o.seed=cars.length+51;cars.push(o);block.cars.push(o)
     }
   }
 }
 box(-64,-192,.85,.85,2)
 for(let s of [-1,1]){
   gear.push({x:-64+s*4,z:-192,type:'Ammo'},{x:-64,z:-192+s*4,type:'Medkit'})
 }
 // Cached walkability, indexed in metres. Doors can be forced by the infected.
 const size=513,grid=new Uint8Array(size*size),seen=new Int32Array(grid.length),from=new Int32Array(grid.length),queue=new Int32Array(grid.length)
 let stamp=0
 function route(a,b,budget=15000){
   const cell=p=>Math.round(p.x)+256+(Math.round(p.z)+256)*size
   let start=cell(a),target=cell(b),best=start,cost=Infinity,tail=1
   stamp++;queue[0]=start;seen[start]=stamp
   for(let head=0;head<tail&&head<budget;head++){
     let k=queue[head],x=k%size-256,z=Math.floor(k/size)-256
     let d=(x-b.x)**2+(z-b.z)**2
     if(d<cost){cost=d;best=k}
     if(k===target||d<.36)break
     for(let next of [k+1,k-1,k+size,k-size]){
       if(seen[next]===stamp||next<0||next>=grid.length)continue
       seen[next]=stamp
       if(!grid[next])grid[next]=hit(next%size-256,Math.floor(next/size)-256,.31,0,true)?2:1
       if(grid[next]===2)continue
       from[next]=k;queue[tail++]=next
     }
   }
   const path=[]
   while(best!==start){path.push({x:best%size-256,z:Math.floor(best/size)-256});best=from[best]}
   return path
 }
 return {walls,blocks,houses,cars,props,doors,gear,hit,clear,move,route}
}

