/* 潮汐小港。手势投射到水平海面，航路按弧长匀速推进。方向随切线变化，错过的码头可以重画。 */
(function(v){if(typeof module==='object'&&module.exports)module.exports=v;else globalThis.SGPlay=v})(function bay(R){
'use strict'
const {g,ui,clamp,mix,seed}=R,{sin,cos,abs,max,min,sqrt,hypot,atan2,PI,floor,ceil,round}=Math
const meta={id:'20',slug:'bay',name:'潮汐小港',tag:'航线  ·  规划',tagline:'礁石之间，给拖轮画一条回家的路',how:'从小船画到同色码头，松手起航',goal:'绕过礁石，避让横穿航道的帆船',star:'三星目标　不擦碰，每艘一次靠岸',accent:'#ffdc78',levels:['防波堤','双码头','椰树湾','穿过浅滩','繁忙航线']}
const layouts=[
 {jobs:[[0,0]],rocks:[[.09,.256,.799]],time:29},
 {jobs:[[1,-1.9],[0,1.4]],rocks:[[-1.339,-.841,.748],[1.259,1.259,.811]],time:43},
 {jobs:[[2,1.71],[1,.12]],rocks:[[-1.76,1.397,.613],[1.349,.296,.839],[-.465,-1.954,.62]],time:46},
 {jobs:[[2,-1.44],[0,1.927],[1,0]],rocks:[[0,1.97,.555],[-1.932,-.338,.836],[1.586,-1.583,.715]],time:58},
 {jobs:[[0,1.553],[1,-2.105],[2,.364]],rocks:[[.245,1.582,.724],[-1.809,-1.325,.716],[1.959,-1.763,.538]],time:61}]
const hues=['#ff553b','#2468ef','#f8ab19'],colors=['红星','蓝环','黄方'],pitch=1.216,width=8.45,scale=390/width
let s
function toSea(x,y){return {x:clamp((x-195)/scale,-3.738,3.738),y:clamp(((385-y)/scale+.085*cos(pitch))/sin(pitch),-5.368,5.427)}}
function toUI(x,y,z=0){return [195+x*scale,385-(y*sin(pitch)+(z-.085)*cos(pitch))*scale]}
function job(){
 const [id,x]=s.jobs[s.count]
 Object.assign(s,{id,x,y:-4.29,lastX:x,lastY:-4.29,path:[],plan:[],tooLong:false,unsafe:-1,mode:'ready',time:0,angle:0,canGo:false,covered:0})
 s.dock=s.bins[id];s.fail='';s.wake=[]
}
function start(l,menu){
 const q=layouts[l],bins=hues.map((v,i)=>({id:i,x:(i-1)*2.469,y:4.289}))
 s={l,jobs:q.jobs,rocks:q.rocks,limit:q.time,n:q.jobs.length,count:0,bins,bumps:0,retries:0,
  score:0,pilot:[],ferries:l>2?[{x:0,y:l===4?-.014:.672,v:l===4?1.35:1.03}]:[]}
 job()
}
function blocked(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy
 for(const [x,y,r]of s.rocks){
  const f=d<1e-7?0:clamp(((x-a.x)*dx+(y-a.y)*dy)/d,0,1)
  if(hypot(a.x+f*dx-x,a.y+f*dy-y)<r+.359)return true
 }
 return false
}
function recheck(){
 let unsafe=-1
 for(let j=1;j<s.plan.length;j++)if(blocked(s.plan[j-1],s.plan[j])){unsafe=j-1;break}
 s.unsafe=unsafe
}
function push(q,last=false){
 if(s.tooLong)return
 let path=s.plan,prev=path[path.length-1],d=hypot(q.x-prev.x,q.y-prev.y)
 if(d<.166&&!last)return
 if(path.length>2&&hypot(q.x-path[path.length-2].x,q.y-path[path.length-2].y)<.163&&!last){path.pop();recheck();return}
 if(d>.01){
  // Never silently truncate a route. Keep the last slot for the exact dock position.
  if(path.length>=(last?158:157)){s.tooLong=true;return}
  path.push(q)
 }
 recheck()
}
function control(k,x,y){
 const p=toSea(x,y)
 if(s.mode==='dock'||s.mode==='bump')return
 if(k==='cancel'){
   if(s.mode==='draw'){s.plan=[];s.mode='ready'}
   return
 }
 if(k==='down'){
   if(hypot(p.x-s.x,p.y-s.y)>1.097){R.say('从拖轮上开始画',195,139,'#b8fffe');return}
   if(s.mode==='sail')s.retries++
   s.mode='draw';s.plan=[{x:s.x,y:s.y}];s.unsafe=-1;s.tooLong=false;R.sound('tap')
 }else if(s.mode==='draw'){
   push(p)
   if(k==='up'){
     const near=hypot(p.x-s.dock.x,p.y-s.dock.y)<1.066
     if(near)push({x:s.dock.x,y:s.dock.y},true)
     if(!near||s.unsafe>=0||s.tooLong){
       R.say(s.tooLong?'航线太长了，换条近路':near?'航线撞礁，换个弯':'请画到'+colors[s.id]+'码头',195,146,'#ffde84',.93)
       R.sound('tap');s.mode='ready';s.plan=[];return
     }
     s.plan=soften(s.plan);s.path=s.plan.slice(1);s.mode='sail';s.time=0;R.sound('whoosh')
   }
 }
}
function soften(path){
 const u=[path[0]]
 for(let j=1;j<path.length-1;j++){
   const a=path[j-1],b=path[j],z=path[j+1]
   const l={x:mix(b.x,a.x,.16),y:mix(b.y,a.y,.16)},r={x:mix(b.x,z.x,.16),y:mix(b.y,z.y,.16)}
   if(blocked(l,r))u.push(b);else u.push(l,r)
 }
 u.push(path[path.length-1]);return u
}
function step(dt){
 s.time+=dt
 if(R.elapsed>=s.limit&&s.count<s.n)return R.finish(false,s.score,0,'时间到了，还有 '+(s.n-s.count)+' 艘没靠岸')
 for(const f of s.ferries)f.x=4.86*sin(.51*R.elapsed*f.v+.86)
 for(const q of s.wake)q.d-=dt
 s.wake=s.wake.filter(q=>q.d>0)
 if(s.mode==='bump'&&s.time>.652){job();return}
 if(s.mode==='dock'){
   if(s.time>.682&&s.count<s.n)job()
   return
 }
 if(s.mode!=='sail')return
 let dist=dt*(3.18+s.l*.263)
 while(dist>.000001&&s.path.length){
   const q=s.path[0],dx=q.x-s.x,dy=q.y-s.y,d=hypot(dx,dy),part=min(dist,d)
   const ang=atan2(-dx,dy),dif=atan2(sin(ang-s.angle),cos(ang-s.angle))
   s.angle+=clamp(dif,-.186,.186)
   if(d>.00001){s.x+=part/d*dx;s.y+=part/d*dy}
   if(d<=dist+.00001){s.path.shift();s.x=q.x;s.y=q.y}
   s.covered+=part;dist-=part
 }
 if(!s.wake.length||s.wake[s.wake.length-1].d<.862)s.wake.push({x:s.x,y:s.y,a:s.angle,d:.92})
 if(s.ferries.some(b=>hypot(s.x-b.x,s.y-b.y)<.869)||s.rocks.some(([x,y,r])=>hypot(s.x-x,s.y-y)<r+.336)){
   s.bumps++;s.time=0;s.mode='bump';R.sound('hit');R.bump(6);R.burst(s.x,s.y,.22,'#d9ffff',20,.838);R.say('先让帆船通过',195,177,'#ffe688')
   if(s.bumps>=3)R.finish(false,s.score,0,'航道太挤了，留一点通行时间')
   return
 }
 if(!s.path.length){
   if(hypot(s.x-s.dock.x,s.y-s.dock.y)>.03){
    s.mode='ready';s.plan=[];s.retries++;R.say('还没靠岸，从船上接着画',195,146,'#ffde84');return
   }
   s.mode='dock';s.count++;s.time=0;s.score+=320+max(0,round(340-18*s.covered))
   R.sound('pick');R.burst(s.x,s.y,.59,'#ffdb59',22,.924);R.say('靠岸成功',195,278,'#fff19b')
   if(s.count===s.n)R.finish(true,s.score+floor((s.limit-R.elapsed)*12),1+(s.bumps===0?1:0)+(s.retries===0&&s.bumps===0?1:0),'全部 '+s.n+' 艘到港，耗时 '+R.elapsed.toFixed(1)+' 秒')
 }
}
function sign(id,x,y,z,w){
 if(id===0)g.shape('star',x,y,z,w,w,.296,'#fff5c9',0,0,0,1,1)
 if(id===1)g.shape('rim',x,y,z,w*.802,w*.802,.821,'#fcf7d8',0,0,0,1,1)
 if(id===2)g.shape('tile',x,y,z,w*.577,w*.577,.065,'#fff7e6',.7854,0,0,1,1)
}
function water(t,menu){
 g.shape('box',0,0,-.36,63,38,.705,'#16adc7',0,0,0,1,-1)
 for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
  g.shape('water',i*4.532+.386*sin(1.71*t+j*4),j*4.271,.003,1,1,1,i%2?'#85e7f4':'#abf2ee',0,0,0,.39+.192*sin(2*t+i+j),1)
 }
}
function linePath(p,t,ink){
 for(let i=0;i<p.length-1;i++){
   const a=p[i],b=p[i+1],col=i>=s.unsafe&&s.unsafe>=0?'#ff4648':ink
   g.bar(a.x,a.y,.101,b.x,b.y,.101,.106,col,'pin')
   if(i%4===0)g.at('drop',a.x,a.y,.115,.152,t,0,0,'#fffde1')
 }
}
function boat(x,y,z,k,ang,id,t){
 g.shade(x+.137,y,.042,1.237*k,1.774*k,.57,'#055272',ang)
 g.group(x,y,z+.029*sin(4*t),ang,.048*cos(3.8*t),.067*sin(3*t),k,()=>{
   g.at('tug',0,0,0,1,0,0,0,hues[id]);sign(id,0,.043,.968,.473)
   for(let j=0;j<3;j++){
    const a=(.71*t+j*.348)%1,r=.183+.181*a
    g.shape('ball',.018,-.377-.263*a,1.08+.633*a,r,r,r,'#fff5db',0,0,0,.837*(1-a))
   }
 })
}
function paint(){
 const menu=R.menu,t=R.time
 g.start('#80c8de','#fff7cc',[.716,.273,.134],t)
 if(menu)g.view(0,0,.616,2.55+.16*sin(.46*t),.512,13.32,6.635,true,339,'#c2e2d5',16.4,17,[.43,.65,.95])
 else g.view(0,0,.085,0,pitch,17,width,false,385,'#a6cfdc',56,17,[-.642,-.411,.93])
 water(t,menu)
 if(menu){
  for(let i=0;i<4;i++){
   const a=i*2.09,w=.301+.04*(i%3)
   const x=-3.5+1.152*sin(1.1*i+t*.31),y=-3.08+i*.748,z=2.187+.39*sin(i*4.72+.72*t)
   for(let j of [-1,1]){
    const h=z+.057+.095*sin(4*t+i)
    g.bar(x,y,z,x+j*w,y+j*.16,h,.052,'#edf6e6')
    g.bar(x+j*w,y+j*.16,h,x+j*w*1.65,y+j*.242,h-.04,.038,'#193d53')
   }
  }
  g.at('reef',.596,-4.42,.025,1.376)
  g.at('reef',1.491,-5.143,.016,.722)
  for(let j=0;j<3;j++){
    g.shape('rim',.498,-4.348,.055,2.533+j*.416,2.7+j*.43,.152,'#def7e1',.117*j,0,0,.45+.28*cos(t*1.938-j),1)
  }
  g.at('beacon',.545,-4.403,1.264,.79)
  g.at('seaPalm',.193,-3.412,.447,.621)
  g.at('sail',-5.85+.425*sin(t*.45),-3.786,0,1.269,.851,.071*cos(t))
  g.at('float',-1.468,1.632,0,1.128,.071,t*.0001,.135*cos(t))
  boat(0,0,.014,2.655,1.237+.108*sin(.47*t),0,t)
  for(let i=0;i<7;i++)g.shape('rim',0,0,.042,2.811+i*.883,3.737+i*.733,.154,'#91f9ef',0,0,0,.36+.25*cos(t*2-i),1)
  return
 }
 for(const j of [-1,1]){
    for(let i=0;i<4;i++){
     const y=-6.382+i*4.216
     g.at('reef',j*4.821,y,.0,1.061+.241*sin(i*214+j),i*3.124)
     g.at('seaPalm',j*4.53,y+.048,1.031,.763,i*1.049)
    }
 }
 g.at('beacon',-3.478,-5.832,0,.89)
 for(let i=0;i<s.rocks.length;i++){
   const [x,y,r]=s.rocks[i]
   g.shape('rim',x,y,.053,2*r+.31,2*r+.31,.426,'#e0f4de',0,0,0,.69,.76)
   g.shade(x+.498*r,y+.25*r,.022,3.017*r,2.6*r,.55,'#135659',.64)
   g.at('reef',x,y,.016,r,i*5.075)
   if(i===0||i===2)g.at('seaPalm',x+.065,y+.029,.971*r,.687,-.49)
 }
 for(const b of s.bins){
   const active=b.id===s.id
   g.at('pier',b.x,b.y,0,1,0,0,0,hues[b.id]);sign(b.id,b.x,b.y,.307,.72)
   if(active){
     for(let j of [-1,1])g.at('float',b.x+j*.802,b.y-1.284,.016,.88,0,.124*sin(t+j),0,hues[b.id])
     const f=1.76+.273*cos(t*5)
     g.shape('rim',b.x,b.y,.326,f,f,.71,'#fff68b',0,0,0,.921,1)
   }
 }
 if(s.mode==='draw')linePath(s.plan,t,'#ffffdd')
 if(s.mode==='sail')linePath([{x:s.x,y:s.y},...s.path],t,'#e7fff6')
 for(const q of s.wake)for(let j of [-1,1]){
    const m=.217+.551*(.923-q.d)
    g.shape('ball',q.x+j*m*cos(q.a),q.y+j*m*sin(q.a),.057,.179,.265,.063,'#e4ffff',q.a,0,0,q.d*.838,.889)
 }
 for(const b of s.ferries){
   const dir=cos(.51*R.elapsed*b.v+.86)>0?1:-1
   for(let j of [-1,1])g.bar(b.x,b.y+j*.14,.063,b.x-dir*.817,b.y+j*.433,.063,.038,'#f3faf1','pin',.89)
 }
 for(const b of s.ferries)g.at('sail',b.x,b.y,.024,1.123,cos(.51*R.elapsed*b.v+.86)>0?-PI/2:PI/2,.088*sin(t))
 if(s.mode==='ready')g.shape('rim',s.x,s.y,.032,1.944+.14*sin(t*5),1.939+.14*sin(t*5),.42,'#fffbe8',0,0,0,.754,1)
 boat(s.x,s.y,s.mode==='dock'?.303:.052,1.183,s.angle,s.id,t)
}
function readout(){
 let tip={ready:'按住小船，画到'+colors[s.id]+'码头',draw:s.tooLong?'航线太长了，松手重新画':s.unsafe>=0?'航线变红了，绕开礁石':'画到发光码头，松手启航',sail:'航行中，可以从船上重新画线',dock:'安全靠岸',bump:'等待帆船通过'}[s.mode]
 return {left:'到港  '+s.count+' / '+s.n+' 艘',right:max(0,s.limit-R.elapsed).toFixed(1)+' 秒',progress:s.count/s.n,
 tip,note:(s.ferries.length?'留意横穿的帆船':'注意礁石周围的白边')+'    ·    '+s.score+' 分'}
}
function hud(){
 const [x,y]=toUI(s.dock.x,s.dock.y)
 ui.rect(x-34,y-88,68,28,3,'#fef1ce','#083e4a',1)
 ui.line([x-6,y-60,x,y-53,x+6,y-60],null,0,'#fff5d5')
 ui.txt(colors[s.id]+'港',x,y-73,14,'#16465b')
}

function direction(P){
 const {c,rect,dot,star,text,line,path,pose,ring,gradient,arrows,pick,gains,mono,song}=P
 const fg='#083d49',hot='#c53826',teal='#16766e',small='#365e63',cream='#fff6db',ink='#052e3b',yellow='#ffcc49'
 function swell(x,y,count,span,col,sw=1.7){
  let a=[x,y]
  for(let i=0;i<count;i++)a.push([x+span*(i+.5),y+5,x+span*(i+1),y])
  path(a,null,col,sw,false)
 }
 function wheel(x,y,k){
  pose(x,y,0,k,()=>{
   for(let j=0;j<8;j++)pose(0,0,j*.785398,1,()=>{
    rect(-2.5,-34,5,35,3,fg);dot(0,-33,3.2,fg)
   })
   ring(0,0,23,fg,6);ring(0,0,23,cream,1);dot(0,0,8,hot,fg,2);dot(0,0,2,cream)
  })
 }
 function buoy(x,y,k){
  pose(x,y,.36,k,()=>{
   ring(0,0,18,fg,14);ring(0,0,18,cream,11)
   c.save();c.lineCap='butt'
   for(let i=0;i<4;i++)ring(0,0,18,hot,11,i*1.5708,.73)
   c.restore()
  })
 }
 function title(k){
  rect(-600,-300,1600,504,0,gradient(-46,250,'#fbf5d7','#fff9d700'))
  wheel(195,35,.616)
  for(let d of [-1,1])swell(d>0?225:102,35,6,10.56,fg,1.35)
  text(meta.name,195,101,51,cream,900,'center',305,song,cream,4)
  text(meta.name,195,96,51,ink,900,'center',305,song,ink,1.43)
  text('绕 过 礁 石   ·   回 港',195,148,14,fg,760,'center',268,song,cream,3)
  rect(-520,484,1490,113,0,gradient(485,99,'#083d4900','#083d4974'))
  path([-900,540,0,531,[109,506,210,522],[297,536,383,498],1210,545,1210,1600,-844,1600],cream)
  path([0,521,[116,490,210,513],[308,528,403,480]],null,cream,2,false)
  path([0,517,[116,486,210,509],[308,524,403,476]],null,cream,1,false)
  buoy(48,516,.914)
  text(meta.how,195,550,17,fg,755,'center',296,song)
  for(let i=0;i<32;i++)rect(37+i*10,568,5,1,0,small)
  text(k.title,195,597,23,fg,800,'center',168,song)
  text(k.num+' / '+k.of,96,596,12,hot,720,'center',49,mono)
  if(k.stars)gains(295,595,7.4,fg)
  else text('航次',295,596,13,teal,600)
  arrows(594,d=>{path([-9*d,-8,9*d,0,-9*d,8,-5*d,0],hot)})
  pick(54)
  text(meta.star,195,714,12,small,680,'center',303)
  swell(0,739,30,13,teal);swell(0,746,30,13,teal)
 }
 function knob(x,y,h){
  dot(x,y,19,h?hot:fg,cream,1.3);return cream
 }
 function press(w,h,t,big,id,down){
  const x=-w/2,y=-h/2
  rect(x,y+3,w,h,h/2,big?fg:'#b49f7b')
  rect(x,y,w,h,h/2,big?down?ink:hot:cream,fg,1.3)
  rect(x+4,y+4,w-8,h-8,h/2-4,null,big?cream:teal,.92)
  if(big)for(let i=0;i<2;i++)swell(i?w/2-69:-w/2+21,-1,5,10,cream)
  text(id==='start'?'鸣 笛 起 航':t,0,0,big?21:15,big?cream:fg,850,'center',w-25,song)
 }
 function hud(d,q){
  rect(65,17,260,55,22,cream,fg,1.3)
  text(d.left,83,39,15,fg,750,'left',122)
  text(d.right,307,39,16,hot,790,'right',90)
  line([83,58,307,58],'#78adac',2)
  if(q)line([83,58,83+224*q,58],fg,2.5)
  dot(83+224*q,58,4.3,hot,cream,1)
  rect(18,667,354,76,13,cream,fg,1.5)
  text(d.tip,195,691,17,s.mode==='draw'&&s.unsafe>=0?hot:fg,770,'center',317,song)
  text(d.note,195,720,13,small,640,'center',275)
  swell(31,719,3,9,teal);swell(331,719,3,9,teal)
 }
 function sheet(k,title){
  rect(28,165,334,414,21,fg)
  rect(28,160,334,414,21,cream,fg,1)
  rect(35,166,320,402,15,null,teal,.9)
  buoy(195,159,1.29)
  for(let i of [64,232])swell(i,199,8,11.75,teal)
  text('航次 '+k.num+'   ·   '+k.title,195,220,14,small,680)
  text(title,195,263,32,fg,880,'center',276,song)
 }
 function mark(i,on){star(0,0,18,on,fg)}
 return {title,hud,knob,press,sheet,mark,fg,hot,small,bubble:ink,ser:true,r:14,rest:'暂时停航',win:'平安归港',fail:'未能到港',final:'全员到港'}


}
return {meta,direction,start,step,paint,read:()=>s,readout,control,hud}
})
