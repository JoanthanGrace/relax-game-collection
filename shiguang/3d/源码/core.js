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
function btn(x,y,w,h,title,bg=paper,col=ink,index='',big=false){
 let d=pressed&&pressed.key===index?3:0
 rect(x,y+4,w,h,16,ink);rect(x,y+d,w,h,16,bg,ink,2.2)
 if(title)txt(title,x+w/2,y+h/2+1+d,big?20:15,col,'center',850,w-20)
}
function smallButton(x,y,label,index){
 const sel=pressed&&pressed.key===index
 rect(x-20,y-20,40,40,15,sel?m.accent:glass,'rgba(255,255,252,.42)',1.3)
 const col=sel?ink:paper
 if(label==='pause'){rect(x-7,y-8,5,16,2,col);rect(x+2,y-8,5,16,2,col)}
 else if(label==='sound'){
   line([x-10,y-3,x-6,y-3,x-1,y-8,x-1,y+8,x-6,y+3,x-10,y+3],col,1.8,col)
   if(record.sound){for(const r of [6,10]){c.beginPath();c.arc(x-1,y,r,-.87,.87);c.strokeStyle=col;c.lineWidth=2;c.stroke()}}
   else{line([x+4,y-4,x+10,y+4],col,2);line([x+4,y+4,x+10,y-4],col,2)}
 }else if(label==='back')line([x+3,y-7,x-4,y,x+3,y+7],col,3)
 else if(label==='reset'){
   c.beginPath();c.arc(x,y,9,-1.84,3.35);c.strokeStyle=col;c.lineWidth=2.5;c.stroke()
   line([x-6,y-5,x-6,y-10,x,y-12],col,1.8,col)
 }else if(label==='help')txt('?',x,y+2,21,col)
}
const ui={c,rect,dot,star,txt,line,btn,gradient,ink,paper,mint,amber,glass}
const R={g,ui,tau,clamp,mix,seed,sound,say,buzz,burst,finish,bump,
 get menu(){return mode==='menu'},get mode(){return mode},get level(){return level},get time(){return t},get age(){return life},
 get elapsed(){return elapsed},get attempt(){return attempt},get pressed(){return pointer},get record(){return record}}
game=make(R);m=game.meta;key='sg.blender.1.'+m.slug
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
 const w=m.name.length>5?41:47,small=m.theme==='night'
 const border=small?'#09162d':'#122d47'
 if(host.exit)smallButton(36,34,'back','exit')
 smallButton(354,34,'sound','sound')
 const shade=small?'#e6f8fd':'#16304c'
 rect(133,25,124,26,13,m.accent,ink,1.6);txt(m.tag,195,38.5,12,ink,'center',850,115)
 txt(m.name,195,104,w,paper,'center',900,332,border,8)
 txt(m.name,195,100,w,paper,'center',900,332,border,5)
 const y=147,W=min(310,28+m.tagline.length*14.6)
 rect(195-W/2,y-15,W,31,16,'rgba(10,30,48,.86)')
 txt(m.tagline,195,y+1,14,'#ffffff','center',700,W-15)
 rect(18,510,354,220,28,glass,'rgba(255,255,255,.65)',1.5)
 txt(m.how,195,539,16,paper,'center',750,319)
 for(const [x,j]of [[59,-1],[331,1]]){
   const down=pressed&&pressed.key===(j===1?'next':'prev')
   rect(x-22,566,44,44,16,down?m.accent:'#3a5368',null)
   line([x-j*3,581,x+j*4,588,x-j*3,595],down?ink:paper,3)
 }
 txt('第 '+(level+1)+' / '+m.levels.length+' 关     '+m.levels[level],195,579,16,m.accent,'center',750,210)
 if(record.stars[level]){for(let j=0;j<3;j++)star(172+j*23,602,9.4,j<record.stars[level],'#9a5e1e')}
 else txt('尚未挑战',195,603,12,'#c6dbed')
 btn(41,629,308,59,'开始挑战  ›',m.accent,ink,'start',true)
 txt(m.star,195,711,12,'#d0e1e9','center',600,302)
}
function board(){
 const data=game.readout()
 rect(11,12,368,65,22,glass,'rgba(255,255,255,.52)',1.4)
 smallButton(38,44,'pause','pause')
 smallButton(351,44,game.hint?'help':'reset',game.hint?'hint':'retry')
 txt(data.left,72,36,15,paper,'left',820,130)
 txt(data.right,318,36,15,m.accent,'right',820,106)
 const progress=clamp(data.progress,0,1)
 rect(73,55,244,6,3,'#405671');rect(73,55,244*progress,6,3,m.accent)
 if(game.hud)game.hud()
 if(!data.noBar){
   rect(19,678,352,67,20,glass,'rgba(220,246,253,.45)',1.2)
   txt(data.tip,195,700,16,paper,'center',800,323)
   txt(data.note,195,725,12,m.accent,'center',670,323)
 }
 for(const q of floaters){
   const b=1-q.life/q.d,y=q.y-b*32,wide=min(284,25+q.v.toString().length*15)
   c.globalAlpha=clamp(q.life*4,.04,1)
   rect(q.x-wide/2,y-17,wide,34,17,glass)
   txt(q.v,q.x,y,14,q.hue,'center',780,wide-12);c.globalAlpha=1
 }
}
function panel(){
 const paused=mode==='pause',win=!paused&&result.win
 const title=paused?'休息一下':win?(level===m.levels.length-1?'顺利收官':'挑战成功'):'再试一次'
 rect(-1000,-1000,2390,2760,0,'rgba(4,15,34,.50)')
 if(paused)smallButton(354,44,'sound','sound')
 rect(34,170,322,411,30,ink,ink,2);rect(34,164,322,410,30,paper,ink,2.2)
 rect(105,191,180,29,15,m.accent,ink,1.5)
 txt('第 '+(level+1)+' 关   '+m.levels[level],195,206,14,ink,'center',750,166)
 txt(title,195,259,31,ink,'center',900,250)
 if(win){
   for(let i=0;i<3;i++)star(139+i*56,312+(i===1?-5:2),i===1?27:22,result.stars>i&&life>.13*i)
 }else txt(paused?m.how:result.message,195,316,16,ink,'center',800,282)
 txt(paused?m.goal:win?result.message:m.how,195,359,15,'#2d485b','center',700,273)
 const detail=paused?'本关用时 '+elapsed.toFixed(1)+' 秒':'本局 '+result.points+' 分   ·   本关最佳 '+(record.best[level]||0)+' 分'
 txt(detail,195,387,13,'#607783')
 btn(57,410,276,58,paused?'继续游戏':win?(level===m.levels.length-1?'再来一轮':'下一关  ›'):'重新挑战',m.accent,ink,paused?'resume':win?'go':'retry',true)
 btn(57,488,130,47,paused||win?'重玩本关':'返回选关','#dee9f2',ink,paused||win?'retry':'menu')
 btn(203,488,130,47,paused||win?'返回选关':host.exit?'回到大厅':level===m.levels.length-1?'试试第一关':'试试下一关','#dee9f2',ink,paused||win?'menu':host.exit?'exit':'go')
 txt(!kept?'当前设备未保存进度':win&&result.newBest?'刷新本关最高分':m.name,195,558,12,'#51657a')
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
