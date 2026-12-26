/* 拾光立体馆。离线关卡、单点手势、固定步长物理，以及适配不同屏幕比例的标题与结算。 */
(function(v){if(typeof module==='object'&&module.exports)module.exports=v;else globalThis.SGMake=v})(function create(host,renderer,make,meshes){
'use strict'
const {PI,cos,sin,abs,pow,sqrt,round,ceil,floor,min,max,hypot,atan2}=Math
const tau=PI*2,clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t
const seed=n=>()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
const canvas=host.canvas,hud=host.panel,c=hud.getContext('2d'),canvases=[canvas,hud]
const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:false,premultipliedAlpha:false})||canvas.getContext('experimental-webgl',{alpha:false,antialias:true,depth:true})
if(!gl)throw Error('需要开启 WebGL 才能打开这个立体关卡')
const g=renderer(gl,meshes,hud)
const ink='#10263b',paper='#fffdf4',mint='#a5f8cf',amber='#ffcb4d',glass='rgba(15,31,52,.91)'
let mode='menu',t=0,elapsed=0,level=0,attempt=0,stepbank=0,result,pressed=null,activeInput=false,cache,changed=true,life=0,closed=false
let ox=0,oy=0,sz=1,scale=1,screenWidth=390,screenHeight=760,unit=1,poll=0,lastT=-5,focus=-1
let floaters=[],fx=[],trail=[],pointer=null,shake=0,shook=0,game,key,m,score=0,kept=true
const prng=seed(98151)
const record={best:[],stars:[],level:0,sound:true}
function store(){try{host.save(key,JSON.stringify(record))}catch(e){kept=false}}
function sound(k){
 if(record.sound&&host.sound)try{host.sound(k)}catch(e){}
}
function buzz(){if(record.sound&&host.buzz)try{host.buzz()}catch(e){}}
function say(v,x=195,y=237,hue='#fff5b7',duration=.78){
 floaters.push({v,x,y,hue,d:duration,life:duration})
 if(floaters.length>4)floaters.shift()
 changed=true
}
function burst(x,y,z,hue,n=13,k=1){
 for(let j=0;j<n;j++){
   const a=prng()*tau,v=(.72+prng()*1.7)*k,d=.36+prng()*.44
   fx.push({x,y,z,hue:j%3?hue:'#fff9ca',vx:v*cos(a),vy:v*sin(a),vz:(1.72+prng()*2.51)*k,rot:a,d,life:d,k})
 }
 if(fx.length>50)fx.splice(0,fx.length-50)
}
function bump(n=3){shake=n;if(n>3)buzz()}
function finish(win,points,stars,message){
 if(mode!=='play')return
 score=max(0,round(points))
 result={win:!!win,points:score,stars:win?clamp(round(stars),1,3):0,message,newBest:win&&(record.best[level]||0)<score}
 if(win){while(record.best.length<level)record.best.push(0);while(record.stars.length<level)record.stars.push(0);record.best[level]=max(record.best[level]||0,score);record.stars[level]=max(record.stars[level]||0,result.stars)}
 record.level=level;store();mode='end';pressed=null;activeInput=false;pointer=null;focus=-1;changed=true;life=0
 sound(win?'win':'fail');if(win)buzz()
}
function rect(x,y,w,h,r,col,stroke,lw=1.5){
 if(w<=0||h<=0)return
 r=max(0,min(w/2,h/2,r));c.beginPath();c.moveTo(x+r,y)
 c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
 c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()
 if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function dot(x,y,r,col,outline,w=1){
 if(r<=0)return
 c.beginPath();c.arc(x,y,r,0,tau)
 if(col){c.fillStyle=col;c.fill()}if(outline){c.lineWidth=w;c.strokeStyle=outline;c.stroke()}
}
function line(p,col,w=2,fill){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
function txt(s,x,y,size=14,col=paper,align='center',w=700,width=340,stroke,lw=3){
 c.font=String(w)+' '+size+'px sans-serif';c.textBaseline='middle';c.textAlign=align
 const k=min(1,width/max(.01,c.measureText(''+s).width));c.save();c.translate(x,y);c.scale(k,1)
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeText(''+s,0,0)}
 c.fillStyle=col;c.fillText(''+s,0,0);c.restore()
}
function gradient(y,h,top,bottom){
 const gc=c.createLinearGradient(0,y,0,y+h);gc.addColorStop(0,top);gc.addColorStop(1,bottom);return gc
}
function star(x,y,r,on=true,outer=ink){
 const a=[]
 for(let k=0;k<10;k++){const t=k*PI/5-PI*.5,d=r*(k%2?.56:1);a.push(x+cos(t)*d,y+sin(t)*d)}
 line(a,outer,r>.1?max(1.2,r*.087):1,on?'#ffc944':'#bccbcb')
 if(on){line([x-r*.47,y-r*.16,x-r*.17,y-r*.2,x,y-r*.69],'#fff2ad',r*.135)}
}
// 2D overlay in the same 390 × 760 coordinate system as the gesture map.
// Each game's stage owns its palette, symbols, framing, controls and paper.
const song='"Songti SC","Songti TC","Noto Serif CJK SC",serif'
const hei='"PingFang SC","Noto Sans CJK SC",sans-serif'
const mono='"SF Mono","Menlo","Courier New",monospace'
function text(s,x,y,size,col,w=700,align='center',width=350,font=hei,outline=null,b=1){
 c.font=w+' '+size+'px '+font;c.textBaseline='middle';c.textAlign=align
 const k=min(1,width/max(.01,c.measureText(String(s)).width));c.save();c.translate(x,y);c.scale(k,1)
 if(outline){c.strokeStyle=outline;c.lineWidth=b;c.strokeText(String(s),0,0)}
 c.fillStyle=col;c.fillText(String(s),0,0);c.restore()
}
function pose(x,y,a,k,fn){c.save();c.translate(x,y);if(a)c.rotate(a);if(k!==1)c.scale(k,k);fn();c.restore()}
function path(arr,fill,col,width=1,closed=true){
 c.beginPath();c.moveTo(arr[0],arr[1])
 for(let i=2;i<arr.length;){
  let a=arr[i++]
  if(Array.isArray(a)){if(a.length===4)c.quadraticCurveTo(...a);else c.bezierCurveTo(...a)}
  else c.lineTo(a,arr[i++])
 }
 if(closed)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(col){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
}
function ring(x,y,r,ink,w=1,start=0,sweep=tau){
 c.beginPath();c.arc(x,y,r,start,start+sweep);c.strokeStyle=ink;c.lineWidth=w;c.stroke()
}
function slash(x,y,w,h,bg,b=10,edge,width){
 path([x+b,y,x+w,y,x+w-b,y+h,x,y+h],bg,edge,width)
}
function chamfer(x,y,w,h,bg,b=10,edge,width=1){
 path([x+b,y,x+w-b,y,x+w,y+b,x+w,y+h-b,x+w-b,y+h,x+b,y+h,x,y+h-b,x,y+b],bg,edge,width)
}
function spark(x,y,w,h,col){
 path([x,y-h,x+w*.21,y-h*.21,x+w,y,x+w*.21,y+h*.21,x,y+h,x-w*.21,y+h*.21,x-w,y,x-w*.21,y-h*.21],col)
}
const held=k=>pressed&&pressed.key===k
const str=n=>String(n).padStart(2,'0')
function smallButton(x,y,label,index){
 const sel=held(index),col=face.knob(x,y,sel,label)
 if(label==='pause'){rect(x-7,y-8,5,16,1,col);rect(x+2,y-8,5,16,1,col)}
 else if(label==='sound'){
   line([x-10,y-3,x-6,y-3,x-1,y-8,x-1,y+8,x-6,y+3,x-10,y+3],col,1.8,col)
   if(record.sound){for(const r of [6,10])ring(x-1,y,r,col,2,-.87,1.74)}
   else{line([x+4,y-4,x+10,y+4],col,2);line([x+4,y+4,x+10,y-4],col,2)}
 }else if(label==='back')line([x+3,y-7,x-4,y,x+3,y+7],col,3)
 else if(label==='reset'){
   ring(x,y,9,col,2.35,-1.84,5.19)
   line([x-6,y-5,x-6,y-10,x,y-12],col,1.8,col)
 }else if(label==='help')text('?',x,y+.6,22,col,800,'center',22,mono)
}
function btn(x,y,w,h,title,bg=paper,col=ink,index='',big=false){
 const down=held(index)
 pose(x+w/2,y+h/2+(down?3:0),0,down?.972:1,()=>face.press(w,h,title,big,index,down))
}
function arrows(y,fn){
 for(let j of [-1,1]){
  const x=195+137*j
  const hot=held(j<0?'prev':'next')
  pose(x,y+(hot?2:0),0,hot?.91:1,()=>fn(j,hot))
 }
}
function gains(x,y,r,paint,spacing=2.4){
 const on=record.stars[level]||0
 for(let i=0;i<3;i++)star(x+(i-1)*r*spacing,y,r,on>i,paint)
}
function pick(h){btn(41,658-h*.5,308,h,m.name,null,null,'start',true)}
function option(tone,ornament){
 return {num:str(level+1),of:str(m.levels.length),title:m.levels[level],best:record.best[level]||0,stars:record.stars[level]||0}
}
const design={c,rect,dot,star,text,line,gradient,path,pose,ring,slash,chamfer,spark,arrows,gains,pick,option,song,hei,mono,str,held}


const ui={c,rect,dot,star,txt,line,btn,gradient,ink,paper,mint,amber,glass}
const R={g,ui,tau,clamp,mix,seed,sound,say,buzz,burst,finish,bump,
 get menu(){return mode==='menu'},get mode(){return mode},get level(){return level},get time(){return t},get age(){return life},
 get elapsed(){return elapsed},get attempt(){return attempt},get pressed(){return pointer},get record(){return record}}
let face
game=make(R);m=game.meta;face=game.direction(design);key='sg.blender.1.'+m.slug
try{
 const val=host.get(key),a=typeof val==='string'?JSON.parse(val):val
 if(a&&typeof a==='object'){
   for(let k of ['stars','best'])if(Array.isArray(a[k]))record[k]=a[k].slice(0,m.levels.length).map(x=>Number.isFinite(x)?clamp(round(x),0,k==='best'?99999999:3):0)
   record.sound=a.sound!==false
   if(Number.isInteger(a.level))level=record.level=clamp(a.level,0,m.levels.length-1)
 }
}catch(e){kept=false}
function resize(w,h,dpr=1,safe={}){
 const l=safe.left||0,r=safe.right||0,a=safe.top||0,b=safe.bottom||0
 screenWidth=w;screenHeight=h
 sz=min((w-l-r)/390,(h-a-b)/760)
 ox=l+(w-l-r-390*sz)/2;oy=a+(h-a-b-760*sz)/2
 scale=max(.75,min(2,dpr,1024/w,2016/h))
 unit=max(.7,min(1.65,dpr,762/w,1540/h))
 for(const [cv,k] of [[canvas,scale],[hud,unit]]){
  if(cv.width!==round(w*k))cv.width=round(w*k);if(cv.height!==round(h*k))cv.height=round(h*k)
 }
 g.resize(w,h,ox,oy,sz);changed=true
}
function reset(toMenu){
 mode=toMenu?'menu':'play';stepbank=0;elapsed=0;life=0;score=0;pressed=null;activeInput=false;pointer=null;changed=true;shake=0
 floaters=[];fx=[];trail=[];result=null
 if(!toMenu){attempt++;record.level=level;store()}
 game.start(level,toMenu)
}
function pause(){
 if(mode==='play'){
   if(activeInput)game.control('cancel',0,0)
   mode='pause';pointer=null;life=0;changed=true
 }
 activeInput=false;pressed=null;pointer=null;stepbank=0
}
function resume(){if(mode==='pause'){mode='play';pressed=null;changed=true;life=0;stepbank=0}}
function perform(op){
 if(!op)return
 if(op==='sound'){record.sound=!record.sound;store();if(!record.sound&&host.silence)host.silence()}
 sound('tap')
 if(op==='exit'){if(host.exit)host.exit();else reset(true)}
 if(op==='pause'){pause();return}
 if(op==='resume')resume()
 if(op==='menu'){attempt=0;reset(true)}
 if(op==='prev'||op==='next'){
  const n=m.levels.length;level=(level+(op==='next'?1:n-1))%n;attempt=0;reset(true)
 }
 if(op==='start'||op==='retry')reset(false)
 if(op==='go'){level=(level+1)%m.levels.length;attempt=0;reset(false)}
 if(op==='hint'&&game.hint)game.hint()
 changed=true
}
function hit(x,y){
 if(mode==='menu'){
   if(y<70&&x>=309)return 'sound'
   if(host.exit&&y<70&&x<=73)return 'exit'
   if(y>540&&y<624){if(x<99)return 'prev';if(x>291)return 'next'}
   if(y>625&&y<706&&x>25&&x<365)return 'start'
 }else if(mode==='play'){
   if(y<86&&x<=73)return 'pause'
   if(y<86&&x>=313)return game.hint?'hint':'retry'
 }else if(mode==='pause'||mode==='end'){
   if(mode==='end'&&life<.32)return ''
   if(y>=409&&y<475&&x>55&&x<335)return mode==='pause'?'resume':result.win?'go':'retry'
   if(y>=486&&y<550){if(x>=51&&x<190)return mode==='pause'||result.win?'retry':'menu';if(x>=200&&x<343)return mode==='pause'||result.win?'menu':host.exit?'exit':'go'}
   if(mode==='pause'&&y<91&&x>=310)return 'sound'
 }
 return ''
}
function point(k,a,b){
 if(closed)return
 const x=(a-ox)/sz,y=(b-oy)/sz
 if(k==='down'){
   if(pressed||activeInput)return
   const key=hit(x,y)
   if(key){pressed={key,x,y};changed=true;return}
   if(mode!=='play')return
   activeInput=true
 }
 if(k==='cancel'){
   if(activeInput&&mode==='play')game.control(k,x,y)
   pressed=null;activeInput=false;pointer=null;changed=true;return
 }
 if(pressed){if(k==='up'){const h=hit(x,y),op=pressed.key;pressed=null;changed=true;if(h===op)perform(op)}return}
 if(activeInput&&mode==='play'){
   pointer=k==='up'?null:{x,y}
   if(k==='up')activeInput=false
   game.control(k,x,y);changed=true
 }
}
function advance(dt){
 if(closed||mode==='pause')return
 dt=clamp(dt,0,.1)
 t+=dt;life+=dt;stepbank+=dt
 const fixed=1/120
 let n=13
 while(stepbank+1e-10>=fixed&&n-->0){
   stepbank-=fixed
   if(mode==='play'){elapsed+=fixed;game.step(fixed)}
   else if(typeof game.idle==='function')game.idle(fixed)
 }
 for(const p of fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=9*dt*p.k;p.life-=dt}
 fx=fx.filter(q=>q.life>0)
 if(floaters.length){for(const q of floaters)q.life-=dt;floaters=floaters.filter(q=>q.life>0);if(!floaters.length)changed=true}
 shake=max(0,shake-28*dt)
}
function title(){
 face.title(option())
 if(host.exit)smallButton(36,34,'back','exit')
 smallButton(354,34,'sound','sound')
}
function board(){
 const data=game.readout()
 if(game.hud)game.hud()
 face.hud(data,clamp(data.progress,0,1))
 smallButton(38,44,'pause','pause')
 smallButton(351,44,game.hint?'help':'reset',game.hint?'hint':'retry')
 for(const q of floaters){
   const b=1-q.life/q.d,y=q.y-b*32,wide=min(284,25+q.v.toString().length*15)
   c.globalAlpha=clamp(q.life*4,.04,1)
   rect(q.x-wide/2,y-16,wide,32,face.r,face.bubble||ink)
   txt(q.v,q.x,y+1,14,q.hue,'center',780,wide-12);c.globalAlpha=1
 }
}
function panel(){
 const paused=mode==='pause',win=!paused&&result.win,final=level===m.levels.length-1
 const title=paused?face.rest:win?(final?face.final:face.win):face.fail
 rect(-1000,-1000,2390,2760,0,face.veil||'#0e20398c')
 if(paused)smallButton(354,44,'sound','sound')
 const {fg,hot,small,ser}=face
 const detail=paused?'本关用时 '+elapsed.toFixed(1)+' 秒':'本局 '+result.points+' 分   ·   本关最佳 '+(record.best[level]||0)+' 分'
 const msg=paused?m.how:result.message,info=option()
 face.sheet(info,title,paused,win)
 if(win){
  for(let i=0;i<3;i++){
   let k=clamp((life-i*.1)*5.45,0,1),x=143+i*52,y=i===1?302:309
   pose(x,y+(1-k)*10,0,.68+.32*k+.11*sin(k*PI),()=>face.mark(i,i<result.stars&&k>.1))
  }
 }else text(msg,195,311,17,fg,800,'center',271,ser?song:hei)
 text(paused?m.goal:win?msg:m.how,195,355,15,fg,690,'center',285,ser?song:hei)
 text(detail,195,384,13,small,570,'center',283)
 btn(57,411,276,57,paused?'继续游戏':win?(final?'再来一轮':'下一关'):'重新挑战',null,null,paused?'resume':win?'go':'retry',true)
 btn(57,488,130,47,paused||win?'重玩本关':'返回选关',null,null,paused||win?'retry':'menu')
 btn(203,488,130,47,paused||win?'返回选关':host.exit?'回到大厅':final?'试试第一关':'试试下一关',null,null,paused||win?'menu':host.exit?'exit':'go')
 text(!kept?'当前设备未保存进度':win&&result.newBest?'刷新本关最高分':m.name,195,557,12,small,610)
}


function draw(){
 if(closed)return
 game.paint()
 for(const a of fx){
  const d=a.life/a.d
  g.shape('drop',a.x,a.y,a.z,.12*a.k,.11*a.k,.18*a.k,a.hue,a.rot+t*8,t*11,a.rot,min(d*2,1),.62)
 }
 const dirty=changed||lastT>t||mode!=='pause'&&((mode==='play'&&(t-lastT>=1/22))||(mode==='end'&&life<.66&&t-lastT>=1/28))
 if(dirty){
   lastT=t;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,hud.width,hud.height)
   c.setTransform(sz*unit,0,0,sz*unit,ox*unit,oy*unit);c.lineCap='round';c.lineJoin='round'
   if(mode==='menu')title();else if(mode==='play')board();else panel()
 }
 g.end(dirty);changed=false
}
function release(){if(!closed){g.dispose();closed=true;if(host.silence)host.silence()}}
function data(){return {mode,t,elapsed,level,attempt,result,sound:record.sound,record,width:screenWidth,height:screenHeight,ox,oy,sz,stats:g.stats(),state:game.read()}}
reset(true)
return {resize,draw,point,advance,pause,resume,release,data,meta:m}
})
