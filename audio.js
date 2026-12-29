export class AudioField{
 start(volume){
   if(this.c){this.c.resume();return}
   const c=this.c=new AudioContext(),master=this.master=c.createGain();master.gain.value=volume;master.connect(c.destination)
   this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
   let v=this.noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
   let wind=c.createBufferSource(),filter=c.createBiquadFilter();filter.frequency.value=270;wind.buffer=this.noise;wind.loop=true;wind.connect(filter);filter.connect(master);wind.start()
   this.pulse=0;this.siren=7
 }
 play(type,o){
   let c=this.c;if(!c)return
   let out=this.master
   if(o){
     let pan=c.createPanner();pan.positionX.value=o.x;pan.positionZ.value=o.z;pan.positionY.value=1.25;pan.refDistance=3;pan.rolloffFactor=1.3;pan.connect(out);out=pan
   }
   function env(src,vol,len,delay,attack=.006){
     let t=c.currentTime+delay,g=c.createGain()
     g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len)
     src.connect(g);g.connect(out)
   }
   const tone=(f,to,dur,vol,delay=0,shape='sine',attack)=>{
     let osc=c.createOscillator(),t=c.currentTime+delay;osc.type=shape;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(to,t+dur)
     env(osc,vol,dur,delay,attack);osc.start(t);osc.stop(t+dur)
   }
   const hiss=(f,dur,vol,delay=0)=>{
     let src=c.createBufferSource(),filter=c.createBiquadFilter();filter.frequency.value=f;src.buffer=this.noise;src.connect(filter);env(filter,vol,dur,delay)
     src.start(c.currentTime+delay,Math.random());src.stop(c.currentTime+delay+dur)
   }
   switch(type){
    case 'shot':hiss(8000,.34,2.2);tone(174,36,.43,.96);hiss(1300,.61,.58,.14);hiss(630,.74,.39,.33);break
    case 'step':case 'wet':tone(96,43,.16,.17);hiss(type==='step'?690:2600,.22,.18);break
    case 'door':tone(220,60,.56,.12,0,'triangle');hiss(450,.33,.58,.14);break
    case 'snarl':case 'groan':case 'scream':{
      let f=type==='scream'?286:82+Math.random()*42
      for(let j=0;j<4;j++)tone(f+j*1.7,f*.51+j*2,type==='snarl'?.64:1.8,.078,0,'sawtooth',.13)
      hiss(540,1.35,.55);break}
    case 'alarm':tone(620,820,.56,.21);tone(620,820,.56,.19,.65);break
    case 'break':for(let j=0;j<8;j++)tone(2400+Math.random()*900,920,.2,.07,j*.032);hiss(7000,.62,.56);break
    case 'hurt':hiss(760,.28,.92);tone(135,47,.32,.31);break
    case 'pulse':tone(79,42,.24,.28);tone(70,36,.32,.19,.18);break
    case 'siren':tone(364,634,3,.018,0,'triangle',1.2);tone(634,364,3.1,.018,2.1,'triangle',.7);hiss(360,1.4,.17,2);break
    case 'reload':hiss(2600,.29,.3);hiss(3000,.19,.27,.74);break
    default:hiss(2800,.14,.22);tone(560,180,.13,.07)
   }
 }
 update(p,dt,threat){
   if(!this.c)return
   let l=this.c.listener
   if(l.positionX){l.positionX.value=p.x;l.positionZ.value=p.z;l.positionY.value=1.6;l.forwardX.value=-Math.sin(p.yaw);l.forwardZ.value=-Math.cos(p.yaw)}
   this.pulse-=dt;this.siren-=dt
   if(threat<10&&this.pulse<=0){this.play('pulse');this.pulse=.53+threat*.05}
   if(this.siren<0){this.play('siren');this.siren=29}
 }
}
