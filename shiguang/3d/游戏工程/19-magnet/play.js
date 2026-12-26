/* 磁力小工厂。沿手指经过的线段寻找最近接触，快速滑动也能吸起经过的零件。 */
(function(v){if(typeof module==='object'&&module.exports)module.exports=v;else globalThis.SGPlay=v})(function magnet(R){
'use strict'
const {g,ui,clamp,mix,seed}=R,{sin,cos,PI,max,min,abs,sqrt,round,ceil,floor,hypot,exp}=Math
const meta={id:'19',slug:'magnet',name:'磁力小工厂',tag:'收集  ·  分类',tagline:'开动磁力吊臂，把零件一次带走',theme:'night',accent:'#ffdd6b',
 how:'划过同类零件，在对应槽上松手',goal:'限时分好所有零件，错放会弹回',star:'三星目标　没放错，每种零件只送一趟',levels:['第一班','流水线','小组赛','彩色订单','急件来了']}
const names=['红六角','蓝圆环','黄星星'],parts=['metalHex','metalRing','metalStar'],tones=['#ff5269','#36c0fe','#ffb527']
const angle=1.224,mid=385,span=8.46,ey=.11
let s
function start(l,menu){
 const seed0=seed(834+l*581+R.attempt*11),colors=l===0?2:3,n=menu?12:[6,9,12,15,18][l],pieces=[],cells=[]
 const cols=n>12?4:3,rows=ceil(n/cols)
 const bins=Array.from({length:colors},(_,i)=>({x:(i-(colors-1)/2)*(colors===2?2.87:2.181),y:-4.019,id:i,count:0,glow:0}))
 const deck=Array.from({length:n},(_,j)=>j%colors)
 for(let k=0;k<n;k++){
   const id=deck.splice(floor(seed0()*deck.length),1)[0],row=floor(k/cols),i=k%cols
   let x=(i-(cols-1)/2)*(cols===3?2.057:1.51)+(seed0()-.5)*.411
   let y=3.084-row*(5.17/(rows-1))+(seed0()-.5)*.224
   if(n===6){const pt=[[-1.84,2.72],[.58,2.19],[2.02,.73],[-.352,.11],[-2.057,-1.462],[1.263,-1.993]][k];x=pt[0];y=pt[1]}
   pieces.push({id,key:k,x,y,tx:x,ty:y,ox:x,oy:y,z:.102,a:seed0()*6.2,phase:'idle',t:0})
 }
 s={l,colors,n,pieces,bins,remaining:n,holds:[],type:-1,active:false,armX:0,armY:3.061,
   mx:0,my:3.8,h:1.794,targetZ:2.4,phase:'ready',safe:true,score:0,loads:0,bad:0,best:0,
   limit:[27,31,33,35,35][l],glow:0,heldTime:0,serial:0}
}
function dest(x,y){
 const k=span/390
 return [clamp((x-195)*k,-3.27,3.27),clamp(((mid-y)*k-(.266-ey)*cos(angle))/sin(angle),-4.89,4.53)]
}
function world(x,y,z=.266){
 return [195+x*390/span,mid-((z-ey)*cos(angle)+y*sin(angle))*390/span]
}
function sample(x,y){
 const a=s.armX,b=s.armY,dx=x-a,dy=y-b,mag=dx*dx+dy*dy
 s.armX=x;s.armY=y
 const list=[]
 for(const q of s.pieces){
  if(q.phase!=='idle')continue
  let u=mag>.0001?clamp(((q.x-a)*dx+(q.y-b)*dy)/mag,0,1):1
  const d=hypot(q.x-(a+u*dx),q.y-(b+u*dy))
  if(d<.584)list.push({q,u,d})
 }
 list.sort((a,b)=>a.u-b.u||a.d-b.d)
 for(const {q} of list){
   if(s.type<0)s.type=q.id
   if(s.type!==q.id)continue
   q.phase='held';q.t=0;q.index=s.holds.length;s.holds.push(q);R.sound('pick')
 }
}
function control(k,x,y){
 const [a,b]=dest(x,y)
 if(k==='down'){
   s.active=true;s.type=-1;s.holds=[];s.armX=a;s.armY=b;s.heldTime=0;s.mx=a;s.my=b
   sample(a,b);return
 }
 if(!s.active)return
 if(k==='move')sample(a,b)
 if(k==='up'||k==='cancel'){
   if(k==='up')sample(a,b)
   const bin=s.bins.find(t=>abs(s.armX-t.x)<1.072&&abs(s.armY-t.y)<.974)
   if(s.holds.length){
     const count=s.holds.length
     if(k==='up'&&bin&&bin.id===s.type){
       bin.count+=count;bin.glow=.633;s.loads++;s.best=max(s.best,count)
       let gain=count*100+35*(count-1)*count
       s.remaining-=count;s.score+=gain;R.sound('drop')
       R.say('入槽 '+count+' 件  +'+gain,195,174,'#ffdf78')
       R.burst(bin.x,bin.y,.61,tones[s.type],12,.8)
       for(const q of s.holds){q.phase='drop';q.t=0;q.tx=bin.x;q.ty=bin.y}
       if(!s.remaining)R.finish(true,s.score+round((s.limit-R.elapsed)*10),1+(s.bad===0?1:0)+(s.loads===s.colors?1:0),'全部归位，最多一次送了 '+s.best+' 件')
     }else{
       for(const q of s.holds){q.phase='return';q.t=0}
       if(k==='up'){
         s.bad++;R.sound('hit');R.bump(3);R.say(bin?'形状不对，换一个槽':'请在底部对应槽里松手',195,171,'#ffc9b2')
       }
     }
   }
   s.holds=[];s.active=false;s.type=-1
 }
}
function step(dt){
 if(R.elapsed>=s.limit){R.finish(false,s.score,0,'还剩 '+s.remaining+' 件，试试一次多吸几件');return}
 const w=1-exp(-dt*22);s.heldTime+=dt
 s.mx=mix(s.mx,s.active?s.armX:0,w);s.my=mix(s.my,s.active?s.armY:4.02,w)
 s.h=mix(s.h,s.active?1.36+.119*s.holds.length:2.36,w)
 for(let b of s.bins)b.glow=max(0,b.glow-dt)
 for(let q of s.pieces){
  q.t+=dt
  if(q.phase==='done')continue
  if(q.phase==='idle'){
   if(s.l>1){q.x=q.ox+.11*(s.l-1)*sin(R.elapsed*1.51+q.key);q.y=q.oy+.031*s.l*cos(R.elapsed*1.393+q.key)}
  }else if(q.phase==='held'){
    const k=q.index,u=1-exp(-dt*max(11,31-k*2))
    q.x=mix(q.x,s.mx+.09*cos(tau(k)*2),u)
    q.y=mix(q.y,s.my+.076*sin(tau(k)),u);q.z=mix(q.z,.549+.179*(s.holds.length-1-k),u)
  }else if(q.phase==='drop'){
    q.x=mix(q.x,q.tx,w);q.y=mix(q.y,q.ty,w);q.z=mix(q.z,.158,w)
    if(q.t>.203)q.phase='done'
  }else if(q.phase==='return'){
    q.x=mix(q.x,q.ox,w);q.y=mix(q.y,q.oy,w);q.z=mix(q.z,.103,w)
    if(q.t>.179)q.phase='idle'
  }
 }
}
function tau(k){return R.time*6+k*2.399}
function magnet(x,y,z,tint,k,roll){
 const head=R.menu?-.45:roll
 g.bar(x,y,z+.488*k,x,7.9,z+6.94,.059*k,'#2e4259')
 g.at('magHead',x,y,z,k,0,head,0,tint)
}
function paint(){
 const t=R.time,menu=R.menu
 g.start('#17304d','#306e85',[-1,-1,.1])
 if(menu)g.view(0,0,1.45,.227*sin(t*.71),.65,20,8.49,false,361)
 else g.view(0,0,ey,0,angle,21,span,false,mid)
 for(let i=0;i<11;i++){
   const col=i%2?'#316677':'#255868'
   g.shape('box',0,(i-5)*2.17,-1,40,1.727,.174,col,-.22)
   for(const j of [-1,1])g.shape('drum',j*(4.383+.372*sin(5*i)),(i-5)*2.169,-.544,1.31,1.31,.243,'#4c8b97',t*.251)
 }
 g.at('belt',0,0,menu?-1.092:0)
 if(menu){
   g.at('supervisor',-1.163,.585,1.754+.1*sin(t*2.7),2.183,.032,-.243,-.113+.082*sin(t))
   g.shade(-1.003,.52,-.92,4,3,.48)
   magnet(1.33,-.298,3.534+.114*sin(t*2.81),'#f85065',1.631,-.18)
   for(let i=0;i<3;i++)g.at(parts[i],1.322+.117*sin(4*t+i),-.48-.262*i,1.447-.551*i+.065*sin(t*4.77+i),1.329,t*.956,-.217*i,0,tones[i])
   for(let i=0;i<5;i++)g.at(parts[i%3],(i-2)*1.315,-1.48-.43*cos(i),-.985,1.122,t*.23+1.08*i,0,0,tones[i%3])
   return
 }
 for(let j=0;j<8;j++){
   const x=j%2?3.058:-3.058,y=-2.896+(j*.903+t*.62)%6.476
   g.shape('pad',x,y,.094,.082,.298,.009,'#86c9c4',0,0,0,.67,1)
 }
 g.at('supervisor',0,4.492,.862+.055*cos(t*3.4),1.051,.15*sin(t+.71),-.672,.092*sin(t))
 for(const b of s.bins){
   const hot=s.type===b.id,over=hot&&abs(s.armX-b.x)<1.072&&abs(s.armY-b.y)<.974
   g.at('bin',b.x,b.y,.134,1,0,0,0,tones[b.id])
   g.at(parts[b.id],b.x,b.y,.22,over?1.194:1,0,0,0,tones[b.id])
   if(hot||b.glow>0){
    g.shape('rim',b.x,b.y,.231,1.31+.17*sin(t*9),.994+.162*sin(t*9),1,'#fffdbf',0,0,0,.989,1)
    for(const i of [-1,1])g.shape('pad',b.x+i*.946,b.y,.334,.079,1.263,.152,'#fffba6',0,0,0,1,1)
   }
 }
 for(let q of s.pieces){
   if(q.phase==='done')continue
   g.shade(q.x+.085,q.y+.036,.116,1.094,.908,.38)
   g.at(parts[q.id],q.x,q.y,q.z,q.phase==='drop'?max(.15,1-q.t*4.4):1.025,q.a+.61*t,0,0,tones[q.id])
 }
 if(s.active){
  g.shape('rim',s.armX,s.armY,.176,1.246,1.246,1.256,s.type===-1?'#ffffff':tones[s.type],0,0,0,.963,1)
  magnet(s.mx,s.my,s.h,s.type===-1?'#ff825b':tones[s.type],.785,-.218)
 }
}
function readout(){
 const id=s.type
 return {left:'归位 '+(s.n-s.remaining)+' / '+s.n,right:max(0,s.limit-R.elapsed).toFixed(1)+' 秒',progress:1-s.remaining/s.n,
  tip:id<0?'从一个零件开始，划过同类':names[id]+' × '+s.holds.length+'     拖到底部对应槽',
  note:id<0?'移到同形状的槽再松手   ·   '+s.score+' 分':'多吸几件可以加分'}
}
function hud(){
 if(s.active&&s.type>=0){
   const b=s.bins[s.type],pt=world(b.x,b.y,.2)
   ui.txt('放这里',pt[0],pt[1]+47,14,'#ffffdf','center',850,94,ui.ink,4)
 }else if(R.elapsed<2.4){
   ui.rect(98,96,194,29,15,'#143349');ui.txt('同色同形，一次吸多个',195,111,13,ui.paper)
 }
}
return {meta,start,control,step,paint,readout,hud,read:()=>s}
})
