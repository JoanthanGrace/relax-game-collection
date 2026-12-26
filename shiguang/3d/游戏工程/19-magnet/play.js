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
 g.start('#431f3d','#9b4233',[-1,-1,.1])
 if(menu)g.view(0,0,1.45,.164*sin(t*.71),.562,20,8.66,false,341)
 else g.view(0,0,ey,0,angle,21,span,false,mid)
 for(let i=0;i<11;i++){
   const col=i%2?'#7a3738':'#492d40'
   g.shape('box',0,(i-5)*2.17,-1,40,1.727,.174,col,-.22)
   for(const j of [-1,1])g.shape('drum',j*(4.383+.372*sin(5*i)),(i-5)*2.169,-.544,1.31,1.31,.243,'#e96736',t*.251)
 }
 // Flywheels are behind the tray, clear of all touch targets.
 for(let j=0;j<4;j++){
   const side=j%2?1:-1
   const x=(menu?4.29:3.89)*side,y=menu?j<2?3.1:-3:j<2?5.41:-5.67
   const z=menu?-.341:-.504
   g.group(x,y,z,side*(t*.426+j),0,0,menu?1.11:.894,()=>{
    for(let i=0;i<6;i++)g.shape('box',0,0,0,.273,2.525,.116,'#cf5e38',i*PI/6)
    g.shape('drum',0,0,.08,2.08,2.08,.299,'#f68742')
    g.shape('drum',0,0,.271,1.594,1.594,.143,'#633847')
    g.shape('drum',0,0,.37,.615,.615,.12,'#ec9b4c')
    g.shape('box',0,0,.46,.474,.09,.069,'#64393d')
   })
 }
 g.at('belt',0,0,menu?-1.092:0)
 if(menu){
   g.group(-1.226,.585,1.797+.1*sin(t*2.7),.109,-.208,-.08+.082*sin(t),2.045,()=>{
    g.at('supervisor',0,0,0)
    for(let d of [-1,1]){
     let hand= d<0?-.142+.15*sin(5.36*t):-.68
     g.bar(d*.291,0,-.65,d*.691,-.161,-.83,.154,'#162139')
     g.shape('ball',d*.696,-.151,-.84,.279,.284,.302,'#ff9932')
     g.bar(d*.69,-.161,-.811,d*.92,-.456,hand,.141,'#163852')
     g.shape('ball',d*.92,-.456,hand,.393,.363,.388,'#ef6032')
     g.bar(d*.237,0,-.926,d*.267,-.002,-1.285,.149,'#162139')
     g.shape('tile',d*.26,-.066,-1.245,.396,.515,.196,'#e55c2e')
    }
   })
   g.shade(-1.003,.52,-.92,4,3,.48)
   magnet(1.758,-.341,3.51+.15*sin(t*2.81),'#f73143',1.597,-.18)
   for(let u of [-1,1])for(let j=0;j<4;j++){
    let a=(t*.793+.21*j)%1,h=1.13+a*1.15,d=.143-a*.076
    g.shape('drop',1.72+u*(.467+sin(a*5)*.072),-.778,h,d,d,d,'#fff098',0,0,0,.871,1)
   }
   for(let i=0;i<3;i++)g.at(parts[i],1.761+.117*sin(4*t+i),-.48-.262*i,1.447-.551*i+.065*sin(t*4.77+i),1.329,t*.956,-.217*i,0,tones[i])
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
    g.shade(b.x,b.y,.251,2.143,1.817,.33+.14*sin(t*7),tones[b.id])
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
 }
}

function direction(P){
 const {rect,dot,star,text,line,path,pose,ring,chamfer,arrows,pick,mono,hei,str}=P
 const fg='#2d1e2a',hot='#c53117',small='#604442',cream='#ffefcb',gold='#ffbf26',aqua='#64ffe0',coal='#162437'
 function screw(x,y){
  dot(x,y,5,fg);dot(x,y-1,4,'#e0d2b8')
  line([x-1.7,y+.8,x+1.7,y-2.9],small,1.3)
 }
 function grille(x,y,n){
  for(let i=0;i<n;i++){rect(x+i*7,y+1,3.7,15,2,'#ffd4a1');rect(x+i*7,y,4,15,2,fg)}
 }
 function plate(x,y,w,h,col){
  rect(x,y+5,w,h,15,fg,fg,2);rect(x,y,w,h,15,col,fg,2)
  line([x+13,y+3,x+w-13,y+3],'#ffffffa8',1.9)
  for(const a of [x+14,x+w-14])for(const b of [y+14,y+h-14])screw(a,b)
 }
 function bolt(x,y,k){
  pose(x,y,-.07,k,()=>{
   path([0,-15,11,-15,3,-2,9,-2,-9,16,-4,3,-11,3],gold,fg,1.2)
  })
 }
 function title(k){
   plate(52,16,286,139,'#e94a27')
   rect(68,29,254,113,20,'#fbac2d',fg,2)
   for(let i=0;i<14;i++)dot(83+i*17.15,41,3,i%2?cream:hot)
   for(let i=0;i<14;i++)dot(83+i*17.15,130,3,i%2?hot:cream)
   text(meta.name,195,90,40,fg,900,'center',240,hei,fg,7)
   text(meta.name,195,85,40,cream,900,'center',240,hei,fg,5)
   text(meta.name,195,84,40,cream,900,'center',240,hei,cream,1)
   bolt(31,115,1.28);bolt(359,116,1.28)
   plate(14,501,362,233,'#ffe2a0')
   rect(43,516,304,35,9,coal)
   text(meta.how,195,534,16,cream,750,'center',282)
   rect(97,562,196,55,7,fg);rect(99,565,192,50,6,coal)
   text(k.title,195,582,21,aqua,830)
   if(k.stars){
    for(let i=0;i<3;i++)star(174+i*21,604,7,i<k.stars,fg)
   }else text('班 次  '+k.num+'  /  '+k.of,195,604,12,cream,700,'center',170,mono)
   arrows(588,(j,h)=>{
    dot(0,3,23,fg);dot(0,0,22,h?'#e88720':gold,fg,2)
    path([-6*j,-9,8*j,0,-6*j,9],fg)
   })
   pick(52)
   grille(35,699,5);grille(324,699,5)
   text(meta.star,195,709,12,small,650,'center',242)
 }
 function knob(x,y,h){
   dot(x,y+2,20,fg);dot(x,y,19,h?gold:cream,fg,2);return fg
 }
 function press(w,h,t,big,id,down){
  const a=w/2,b=h/2,bg=big?hot:gold
  rect(-a,-b+4,w,h,15,fg,fg,2)
  rect(-a,-b,w,h,15,bg,fg,2)
  line([18-a,4-b,a-18,4-b],'#ffeca998',2.3)
  if(big)for(let i of [-1,1])bolt(i*(a-30),0,.71)
  text(id==='start'?'开动磁铁':t,0,2,big?22:15,big?cream:fg,870)
 }
 function hud(d,q){
  rect(10,13,370,64,16,'#ffc13e',fg,2.6)
  rect(67,20,255,36,5,coal)
  text(d.left,78,39,16,aqua,750,'left',138)
  text(d.right,309,39,16,s.limit-R.elapsed<5?'#ff9166':cream,730,'right',97)
  for(let i=0;i<s.n;i++)rect(68+i*255/s.n,59,255/s.n-3,10,2,i/s.n<q?'#18b48d':'#ac6420',fg,1)
  for(let j of [-1,1]){
   for(let i=0;i<5;i++)dot(195+j*(99+i*14),117,3.45,(i<s.holds.length||s.remaining===0)?gold:small,fg,1.3)
  }
  rect(106,98,178,36,6,coal,gold,1.4)
  text(s.type<0?'按形状分拣':names[s.type]+'  ×  '+s.holds.length,195,116,16,s.type<0?cream:aqua,820)
  plate(16,664,358,82,'#ffe3ac')
  text(d.tip,195,690,17,fg,850,'center',312)
  text(d.note,195,720,14,small,710,'center',288)
 }
 function sheet(k,title,paused,win){
  plate(29,147,332,436,'#ffe6af')
  grille(59,178,7);grille(287,178,7)
  rect(117,169,156,34,6,coal,fg,1.3)
  text(k.num+' / '+k.title,195,187,14,aqua,750,'center',150)
  text(title,195,251,31,hot,860,'center',273,hei,hot,1)
  if(paused||!win)for(let d of [-1,1])bolt(195+d*126,251,.81)
 }
 function mark(i,on){
  dot(0,0,22,fg);ring(0,0,19,gold,1.2)
  star(0,0,16,on,fg)
 }
 return {title,hud,knob,press,sheet,mark,fg,hot,small,bubble:coal,r:4,rest:'暂停分拣',win:'全部归位！',fail:'再来一班',final:'全部交付！'}


}
return {meta,direction,start,control,step,paint,readout,hud,read:()=>s}
})
