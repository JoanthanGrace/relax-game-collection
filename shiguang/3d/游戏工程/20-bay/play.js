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
 g.shape('box',0,0,-.36,63,38,.705,'#16adc7')
 for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
  g.shape('water',i*4.532+.386*sin(1.71*t+j*4),j*4.271,.003,1,1,1,i%2?'#85e7f4':'#abf2ee',0,0,0,.56+.195*sin(2*t+i+j),1)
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
 g.start('#1f83d6','#f5f9db',[.68,.223,.137])
 if(menu)g.view(0,0,.616,2.55+.16*sin(.46*t),.553,13.7,6.668,true,361,'#ace5f2',14,17)
 else g.view(0,0,.085,0,pitch,17,width,false,385)
 water(t,menu)
 if(menu){
  g.at('reef',2.159,-2.93,.035,1.252)
  g.at('beacon',2.131,-2.756,1.072,.672)
  g.at('seaPalm',2.809,-2.516,.699,.838)
  g.at('sail',-5.223,-2.771,0,1.228,-.423,.071*cos(t))
  g.at('float',-.91,1.642,0,1.451,.071,t*.0001,.135*cos(t))
  boat(0,0,.014,2.485,1.048,0,t)
  for(let i=0;i<7;i++)g.shape('rim',0,0,.042,2.811+i*.883,3.737+i*.733,.154,'#91f9ef',0,0,0,.436+.277*cos(t*2-i),1)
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
 ui.rect(x-35,y-88,70,29,11,'#143650');ui.txt(colors[s.id]+'港',x,y-73,14,'#fff8cd')
}
return {meta,start,step,paint,read:()=>s,readout,control,hud}
})
