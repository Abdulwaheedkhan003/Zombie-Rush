import * as T from './vendor/three.module.js'
import {random} from './city.mjs'
export function paint(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.anisotropy=4;return t
}
function atlas(){
 const r=random(529)
 return paint(2048,2048,c=>{
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const crack=(x,y,n,width=1)=>{
    c.beginPath();c.moveTo(x,y)
    for(let j=0;j<n;j++){x+=r()*18-8;y+=r()*11;c.lineTo(x,y)}
    c.lineWidth=width;c.strokeStyle='rgba(5,5,5,.65)';c.stroke()
  }
  for(let i=0;i<16;i++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*512);c.beginPath();c.rect(0,0,512,512);c.clip()
   rect(['#bababa','#9d9893','#999790','#777977','#a29b8b','#535a5d','#5d615f','#918b81','#99978a','#555','#979797','#a39e90','#bababa','#bbb','#777','#aaa'][i],0,0,512,512)
   if(i===1||i===4){
     const h=i===1?16:32
     for(let y=0;y<512;y+=h)for(let x=-(y/h%2)*h*1.5;x<512;x+=h*3){
       rect('rgba(15,12,9,'+(.11+r()*.44)+')',x,y,h*3-1,h-1);rect('#ffffff26',x,y,h*3-1,1)
     }
   }
   if(i===2||i===10)for(let j=0;j<512;j+=i===10?128:256){rect('#252826',j,0,2,512);rect('#252826',0,j,512,2);rect('#ffffff38',j+2,0,2,512)}
   if(i===7)for(let j=0;j<512;j+=16){rect('#27292a',0,j,512,3);rect('#ccc6bb',0,j+3,512,2)}
   if(i===8)for(let j=0;j<550;j++){rect('#25190944',r()*512,r()*512,15+r()*110,1+r()*2)}
   if(i===11)for(let j=-512;j<512;j+=128){c.save();c.rotate(-.63);rect('#161613',j,0,64,900);c.restore()}
   for(let j=0;j<450;j++){
     let x=r()*512,y=r()*512,rad=4+r()*85,g=c.createRadialGradient(x,y,0,x,y,rad)
     g.addColorStop(0,r()<.55?'#090a0934':'#f0e4cf20');g.addColorStop(1,'#1a100000')
     rect(g,x-rad,y-rad,rad*2,rad*2)
   }
   if([1,2,4,7,8].includes(i))for(let k=0;k<95;k++){
     let x=r()*512,y=r()*512
     for(let j=0;j<9;j++)rect('#1c120d15',x+r()*20,y,r()*6,r()*132)
   }
   if([2,3,4,10].includes(i))for(let k=0;k<12;k++)crack(r()*512,r()*512,8+r()*30,1+r()*2)
   if(i===5||i===6||i===9||i===14){
     rect('#15222a',0,0,512,512)
     for(let x of [26,267])for(let y of [28,205]){
       let h=y===28?158:286
       rect(i===9?'#ecb675':i===6?'#090d11':'#43515a',x,y,216,h)
       if(i!==9){
         c.fillStyle=i===6?'#06090b':'#1b262d';c.beginPath();c.moveTo(x,y+h)
         for(let a=0;a<15;a++)c.lineTo(x+a*15,y+h*(.18+r()*.47))
         c.lineTo(x+216,y+h);c.fill()
         if(i===6)rect('#080c0e',x,y,216,h)
         for(let j=0;j<18;j++)rect('#9b927a16',x+r()*180,y,4+r()*24,r()*h)
       }
       rect('#0007',x,y,216,12);rect('#cfdec848',x,y+h,216,4)
       crack(x+120,y+11,18,2)
     }
     if(i===14)for(let a=0;a<3;a++){c.save();c.translate(256,130+a*128);c.rotate(r()*.6-.3);rect('#624d37',-340,-27,680,54);rect('#937761',-340,-26,680,4);c.restore()}
   }
   if(i===13){
     rect('#5a0b08',0,0,512,512)
     for(let k=0;k<250;k++){c.fillStyle='#24040376';c.beginPath();c.arc(r()*512,r()*512,r()*17,0,7);c.fill()}
   }
   let pixels=c.getImageData(i%4*512,Math.floor(i/4)*512,512,512),a=pixels.data
   for(let j=0;j<a.length;j+=4){
    let v=(r()+r()-1)*(i===3?92:45)
    for(let k=0;k<3;k++)a[j+k]+=v
   }
   c.putImageData(pixels,i%4*512,Math.floor(i/4)*512);c.restore()
  }
 })
}
export function urbanMaterial(){
 let uniforms={tex:{value:atlas()},time:{value:0},lamp:{value:1},flash:{value:0},sun:{value:1},look:{value:new T.Vector3()},shadow:{value:null},proj:{value:new T.Matrix4()}}
 return new T.ShaderMaterial({uniforms,
 vertexShader:`
 attribute vec4 paint;
 varying vec3 P,N,C;
 varying float tile;
 varying vec2 UV;
 void main(){
   mat4 m=modelMatrix*instanceMatrix;
   vec4 world=m*vec4(position,1.);
   P=world.xyz;N=normalize(mat3(m)*normal);UV=uv;
   C=paint.rgb;tile=paint.w;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`,
 fragmentShader:`
 varying vec3 P,N,C;varying float tile;varying vec2 UV;
 uniform sampler2D tex,shadow;
 uniform mat4 proj;
 uniform float time,lamp,flash,sun;
 uniform vec3 look;
 float sat(float a){return clamp(a,0.,1.);}
 float beam(vec3 p){
   vec4 q=proj*vec4(p,1.);vec3 uv=q.xyz/q.w*.5+.5;
   if(q.w<=0.||any(greaterThan(abs(uv.xy-.5),vec2(.498))))return 0.;
   float val=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
     val+=step(uv.z-.00032,textureLod(shadow,uv.xy+vec2(float(i),float(j))/768.,0.).r);
   return val/9.;
 }
 void main(){
   vec3 n=normalize(N),view=P-cameraPosition;
   float d=length(view);vec3 ray=view/max(.01,d);
   float k=floor(tile+.5);
   vec2 q=abs(n.y)>.6?P.xz:vec2(abs(n.z)>.6?P.x:P.z,-P.y);
   vec2 st=q/(k==3.?5.:k==1.?2.9:4.);
   if(k==5.||k==6.||k==9.||k==11.||k==14.)st=vec2(UV.x,1.-UV.y);
   vec2 at=(vec2(mod(k,4.),floor(k/4.))+.006+fract(st)*.988)/4.;
   vec3 grain=texture2D(tex,vec2(at.x,1.-at.y)).rgb;
   vec3 base=C*grain*1.42;
   vec2 block=mod(P.xz+32.,64.)-32.;
   vec2 nearRoad=abs(block);
   float road=min(nearRoad.x,nearRoad.y);
   float indoor=smoothstep(6.,10.,road)*(1.-smoothstep(3.35,4.1,P.y));
   float ao=mix(.34,1.,smoothstep(0.,1.5,P.y)+max(0.,n.y)*.65);
   if(n.y>.9)ao=.84;
   vec3 light=vec3(.25,.37,.48)*(.71+.48*n.y+.21*dot(n,normalize(vec3(-.3,.6,.8))))*sun;
   light*=ao*(1.-indoor*.69);
   vec2 lampPos=mod(P.xz-vec2(5.,-10.)+vec2(32.,16.),vec2(64.,32.))-vec2(32.,16.);
   float flick=1.-.47*step(.94,sin(time*4.7+P.z*.01))*step(.2,sin(time*48.));
   vec3 L=vec3(-lampPos.x,5.6-P.y,-lampPos.y);
   float ld=length(L);
   vec3 amber=vec3(1.,.50,.19);
   light+=amber*flick*max(.04,dot(n,normalize(L)))*3.6*pow(sat(1.-ld/14.),2.)*(1.-indoor);
   vec3 R=vec3(17.,3.6,186.)-P;
   light+=vec3(1.,.085,.04)*1.8*max(.15,dot(n,normalize(R)))*pow(sat(1.-length(R)/13.),2.);
   vec3 B=vec3(-64.,2.,-192.)-P;
   light+=vec3(.15,1.,.75)*2.*pow(sat(1.-length(B)/13.),2.);
   float cone=dot(ray,look);
   if(d<36.&&cone>.82&&(lamp+flash)>0.){
     float intensity=(smoothstep(.83,.97,cone)*.38+smoothstep(.956,.997,cone)*.85)*lamp;
     light+=beam(P+n*.022)*max(.075,dot(n,-ray))*(vec3(.91,.96,1.)*intensity*3.6+vec3(8.,4.,1.)*flash)/(1.+d*d*.014);
   }
   vec3 col=base*light;
   if(k==9.)col=grain*C*.75;
   if(k==5.||k==6.||k==14.){
     float pane=fract(sin(dot(floor(P.xz*.4)+floor(P.y*.27),vec2(27.75,62.72)))*4375.);
     col+=vec3(.037,.057,.073)*sat(n.y+.8)*(1.-abs(dot(n,ray))*.8)*(.22+pane);
   }
   if(k==12.)col=C;
   if(k==3.&&n.y>.9){
     float wet=smoothstep(.28,.66,grain.r);
     float ripple=grain.r-.48;
     vec3 refl=reflect(ray,normalize(n+vec3(ripple*.21,0.,ripple*.19)));
     float shine=pow(max(0.,dot(refl,normalize(L))),22.);
     col+=wet*(vec3(.06,.12,.16)*pow(1.-abs(ray.y),3.)+amber*shine*flick*sat(1.-ld/16.)*1.65);
     col+=vec3(1.,.065,.025)*wet*pow(max(0.,dot(refl,normalize(R))),17.)*sat(1.-length(R)/32.);
     col*=.92;
   }
   vec3 fog=vec3(.145,.221,.268)*sun;
   float f=1.-exp(-.000265*d*d);
   col=mix(col,fog,f);
   gl_FragColor=vec4(col,1.);
 }`})
}
