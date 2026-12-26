(function(){
'use strict'
// 绘图工具。仅使用小游戏 Canvas 2D 和浏览器共同支持的基本路径。
function atelier(c){
 const PI=Math.PI,TAU=PI*2,{cos,sin,sqrt,abs,floor,min,max,round,hypot,atan2}=Math
 const clamp=(n,a,b)=>max(a,min(b,n)), mix=(a,b,t)=>a+(b-a)*t
 function seeded(seed){return function(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
 const ink='#202238',white='#fffdf2',muted='#5e6076'
 function put(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w||1;c.stroke()}}
 function box(x,y,w,h,f,r=0,s,l){
   if(w<=0||h<=0)return
   if(!r&&!s){c.fillStyle=f;c.fillRect(x,y,w,h);return}
   r=min(r,w/2,h/2);c.beginPath()
   c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r)
   c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
   c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r)
   c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();put(f,s,l)
 }
 function dot(x,y,r,f,s,w){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);put(f,s,w)}
 function oval(x,y,rx,ry,f,s,w){if(rx<=0||ry<=0)return;c.save();c.translate(x,y);c.scale(1,ry/rx);dot(0,0,rx,f,s,w);c.restore()}
 function arc(x,y,r,a,b,s,w){c.beginPath();c.arc(x,y,r,a,b,false);put(null,s,w)}
 function path(p,f,s,w,closed=true){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(closed)c.closePath();put(f,s,w)}
 function line(p,s,w=1){path(p,null,s,w,false)}
 function curve(p,s,w,f){c.beginPath();c.moveTo(p[0],p[1]);if(p.length===6)c.quadraticCurveTo(p[2],p[3],p[4],p[5]);else c.bezierCurveTo(...p.slice(2));put(f,s,w)}
 function at(x,y,a,k,fn){c.save();c.translate(x,y);if(a)c.rotate(a);if(k!==1)c.scale(k,k);fn();c.restore()}
 function alpha(a,fn){c.save();c.globalAlpha*=clamp(a,0,1);fn();c.restore()}
 function clip(x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
 function grad(y,h,...colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function txt(t,x,y,size=16,col=ink,weight=700,align='center',limit=370){
   c.font=weight+' '+size+'px sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
   const width=c.measureText(''+t).width
   if(width>limit){c.save();c.translate(x,y);c.scale(limit/width,1);c.fillText(''+t,0,0);c.restore()}else c.fillText(''+t,x,y)
 }
 function star(x,y,r,f,n=4,b=.38,a=-PI/2){const p=[];for(let i=0;i<n*2;i++){let t=a+i*PI/n,d=i%2?r*b:r;p.push(x+d*cos(t),y+d*sin(t))}path(p,f)}
 function cloud(x,y,k,col='#ffffff99'){at(x,y,0,k,()=>{box(-38,-8,76,16,col,8);dot(-16,-8,14,col);dot(4,-13,18,col);dot(19,-6,11,col)})}
 function eye(x,y,r=3,col=ink){oval(x,y,r,r*1.21,col);dot(x-r*.28,y-r*.37,r*.33,white)}
 function pet(x,y,k,dog=false,a=0,fur){at(x,y,a,k,()=>{
   let f=fur||(dog?'#f7e6c2':'#ff993e'),dark=dog?'#7b493d':'#ea652b'
   if(!dog){for(const d of [-1,1]){
     path([d*23,-2,d*22,-25,d*6,-14],f,ink,2.7);path([d*19,-9,d*19,-20,d*12,-13],'#fd7d73')
   }}else{for(const d of [-1,1])oval(d*21,-3,9,17,dark,ink,2.5)}
   oval(0,1,23,19,f,ink,2.6)
   if(dog)oval(-10,-4,10,11,dark)
   else for(let i=-1;i<=1;i++)line([i*7,-15,i*6,-11+(i?0:3)],dark,3)
   oval(0,8,14,9,'#fff7db')
   for(const d of [-1,1]){eye(d*10,-1,3);oval(d*16,5,3.5,2,'#f67e69');if(!dog){line([d*20,4,d*28,2],ink,1.6);line([d*20,7,d*27,9],ink,1.6)}}
   oval(0,4,dog?5:3,2.8,ink);if(dog)box(-3,9,6,7,'#f56365',3,ink,1)
   curve([-7,8,-4,13,0,8],ink,1.6);curve([0,8,4,13,7,8],ink,1.6)
 })}
 function fishbone(x,y,k,a=0,col='#fff4ae'){at(x,y,a,k,()=>{
   line([-9,0,7,0],col,2.7);path([-6,0,-12,-5,-12,5],col);for(let i=-4;i<=2;i+=3)line([i-1,-3,i,0,i-1,3],col,1.6)
   oval(7,0,6,5,col);dot(8,-1,1.2,ink)
 })}
 function arrow(x,y,a,k,col){at(x,y,a,k,()=>{line([-10,0,9,0],col,3);line([2,-7,9,0,2,7],col,3)})}
 function stripes(x,y,w,h,s,f,a=.5){clip(x,y,w,h,()=>{for(let i=-h;i<w+h;i+=s)path([x+i,y,x+i+s*a,y,x+i+s*a-h,y+h,x+i-h,y+h],f)})}
 function heart(x,y,r,f='#ff5864'){at(x,y,0,r/10,()=>{dot(-4.5,-3,5.8,f);dot(4.5,-3,5.8,f);path([-9.7,-.5,0,10,9.7,-.5,0,-4],f)})}
 return {c,PI,TAU,cos,sin,sqrt,abs,floor,min,max,round,hypot,atan2,clamp,mix,seeded,ink,white,muted,put,box,dot,oval,arc,path,line,curve,at,alpha,clip,grad,txt,star,cloud,eye,pet,fishbone,arrow,stripes,heart}
}

// 游戏生命周期和通用界面。逻辑以固定的 1/120 秒步长更新，渲染跟随设备。
function cabinet(host,M,make){
 const A=atelier(host.canvas.getContext('2d'))
 const {c,box,dot,oval,txt,ink,white,muted,line,path,alpha,clip,at,star,arrow,grad,TAU,sin,cos,round,floor,clamp,min,max,seeded}=A
 const code='shiguang.cn.v1.'+M.slug
 let record={stars:[],best:[],level:0},silent=false
 try{const raw=JSON.parse(host.get(code)||'{}')
   if(raw&&Array.isArray(raw.stars)&&Array.isArray(raw.best))record={level:raw.level,stars:raw.stars,best:raw.best}
   silent=host.get('shiguang.cn.silent')==='1'}catch(e){}
 const N=M.levels.length
 let level=clamp(record.level|0,0,N-1),mode='title',out=null,acc=0,attempt=0
 let origin=null,rects=[],toast=null,layout,fx=[],shake=0,flash=0,aim=null
 const rand=seeded(173)
 function save(){try{host.set(code,JSON.stringify(record))}catch(e){}}
 function audio(type='tap'){if(!silent&&host.sound)host.sound(type)}
 function burst(x,y,col,n=10,speed=108){
   for(let i=0;i<n;i++){const a=rand()*TAU,d=(.55+rand())*speed;fx.push({x,y,vx:cos(a)*d,vy:sin(a)*d-55,t:.4+rand()*.33,r:2+rand()*3,col:i%5?col:white})}
   if(fx.length>120)fx.splice(0,fx.length-120)
 }
 function pop(message,x=195,y=180,col=white){fx.push({message,x,y,col,vy:-54,vx:0,t:.93})}
 function bump(n=4){shake=n;flash=.13;audio('hit');if(!silent&&host.buzz)host.buzz()}
 function finish(win,score,detail,stars=3){
   if(mode!=='play')return
   mode='end';origin=null;aim=null;toast=null
   const best=max(0,record.best[level]||0)
   score=max(0,round(score)||0);stars=win?clamp(stars,1,3):0
   out={win,score,stars,detail,newBest:score>best,age:0}
   record.best[level]=max(score,best);record.stars[level]=max(record.stars[level]||0,stars);record.level=level
   save();audio(win?'win':'fail')
   if(win)for(let i=0;i<6;i++)burst(50+i*58,250,[M.accent,'#fff39f','#55deb5','#ff856a'][i%4],13,172)
 }
 function tip(t,sub=''){
   box(16,679,358,65,'rgba(17,21,45,.85)',22,'#ffffff33',1)
   txt(t,195,sub?701:712,16,white,800,'center',330)
   if(sub)txt(sub,195,725,13,'#dce5fc',500,'center',329)
 }
 function hud(left,right,value,color=M.accent){
   box(14,14,362,68,'rgba(15,20,40,.87)',21,'#ffffff26',1)
   box(23,23,44,44,'#ffffff22',15)
   box(38,37,4,16,white,2);box(48,37,4,16,white,2)
   txt(left,81,43,18,white,800,'left',149);txt(right,361,43,16,color,800,'right',128)
   box(81,62,276,5,'#ffffff32',4);box(81,62,276*clamp(value,0,1),5,color,4)
 }
 function actions(labels,y=576){
   labels.forEach((label,i)=>{
     const x=24+i*116
     box(x,y+3,110,51,ink,15);box(x,y,110,51,[M.accent,white,M.paper][i],15,ink,2)
     txt(label,x+55,y+26,16,ink,800,'center',102)
   })
 }
 function actionAt(x,y,top=576){return y>=top-6&&y<=top+59&&x>=21&&x<=369?floor((x-21)/116):-1}
 const R={actions,actionAt,elapsed:0,time:0,level,attempt,audio,burst,pop,bump,finish,tip,hud,
  say:(t,d=1.3)=>{toast={t,d}},get active(){return mode==='play'}}
 const game=make(A,R,M)
 function start(lv=level){
   level=clamp(lv,0,N-1);record.level=level;save()
   R.level=level;R.elapsed=0;R.attempt=++attempt;acc=0
   mode='play';out=null;toast=null;origin=null;aim=null;shake=flash=0;fx=[]
   game.start(level)
 }
 function pause(){aim=null;if(mode==='play'){if(game.control)game.control('cancel',0,0);mode='pause';aim=null;origin=null;acc=0}}
 function home(){mode='title';out=null;fx=[];aim=null;origin=null;toast=null;shake=flash=0}
 function more(){aim=null;if(mode==='play')pause();else if(mode==='pause')mode='play';else if(mode==='end')home();else if(host.back)host.back()}
 function act(id){
   if(id==='sound'){silent=!silent;try{host.set('shiguang.cn.silent',silent?'1':'0')}catch(e){}}
   audio()
   if(id==='play'||id==='retry')start()
   if(id==='next')start((level+1)%N)
   if(id==='home')home()
   if(id==='back'&&host.back)host.back()
   if(id==='prevLv'||id==='nextLv'){level=(level+(id==='prevLv'?N-1:1))%N;record.level=level;save()}
   if(id==='continue')mode='play'
   if(id==='pause')pause()
 }
 function control(kind,x,y){
   if(kind==='cancel'){if(mode==='play')game.control(kind,x,y);origin=aim=null;return}
   if(kind==='down'){
     const target=rects.find(b=>x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h)
     if(mode==='end'&&out.age<.2)return
     if(mode==='play'&&x>=11&&x<=76&&y>=10&&y<80){act('pause');return}
     if(mode!=='play'){aim=target||null;return}
     origin={x,y}
   }
   if(aim){if(kind==='up'){const b=aim;aim=null;if(x>=b.x-8&&y>=b.y-8&&x<b.x+b.w+8&&y<b.y+b.h+8)act(b.id)}return}
   if(mode==='play'&&origin)game.control(kind,x,y,origin)
   if(kind==='up')origin=null
 }
 function advance(dt){
   if(mode==='pause')return
   R.time+=dt
   if(mode==='play'){
     acc+=dt
     while(acc+1e-10>=1/120&&mode==='play'){R.elapsed+=1/120;game.step(1/120);acc-=1/120}
   }else if(mode==='end')out.age+=dt
   if(toast){toast.d-=dt;if(toast.d<=0)toast=null}
   shake=max(0,shake-dt*21);flash=max(0,flash-dt)
   for(const p of fx){p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.message)p.vy+=340*dt;p.t-=dt}
   if(fx.length)fx=fx.filter(p=>p.t>0)
 }
 function button(id,x,y,w,h,label,fill=M.accent,col=ink,font=18){
   rects.push({id,x,y,w,h})
   const down=aim&&aim.id===id
   if(!down)box(x,y+4,w,h,ink,h*.36)
   y+=down?4:0;box(x,y,w,h,fill,h*.36,ink,2.2)
   if(label)txt(label,x+w/2,y+h/2+1,font,col,850,'center',w-15)
 }
 function speaker(x,y){
   path([x-10,y-4,x-6,y-4,x,y-10,x,y+10,x-6,y+4,x-10,y+4],ink)
   if(silent){line([x+4,y-4,x+11,y+4],ink,2.4);line([x+4,y+4,x+11,y-4],ink,2.4)}
   else{A.arc(x,y,6,-.9,.9,ink,2);A.arc(x,y,11,-.9,.9,ink,2)}
 }
 function title(){
   box(0,0,390,760,M.paper)
   for(let x=0;x<390;x+=14)for(let y=0;y<150;y+=14)dot(x,y,1,'#21213c13')
   clip(0,140,390,281,()=>at(0,140,0,1,()=>game.poster(R.time)))
   box(0,139,390,3,ink);box(0,418,390,3,ink)
   if(host.back){button('back',18,16,44,39,null,white);arrow(40,36,Math.PI,.89,ink)}
   button('sound',327,16,44,39,null,white);speaker(349,36)
   txt(M.type+'挑战    /    '+M.verb,195,38,12,M.bg,800,'center',243)
   txt(M.name,195,95,41,ink,950,'center',350)
   box(23,443,344,101,white,22,ink,2.4)
   txt(M.goal,195,470,20,ink,850,'center',319)
   txt(M.how,195,502,15,ink,650,'center',324)
   txt(M.tip,195,524,13,muted,550,'center',320)
   button('prevLv',27,563,51,48,null,white);arrow(52,588,Math.PI,1,ink)
   button('nextLv',312,563,51,48,null,white);arrow(338,588,0,1,ink)
   txt('第 '+(level+1)+' / '+N+' 关   '+M.levels[level],195,578,17,ink,800,'center',222)
   const done=record.stars[level]||0
   for(let i=0;i<N;i++)dot(195+(i-(N-1)/2)*16,605,i===level?4.5:3,i===level?ink:record.stars[i]?'#29946f':'#20223842')
   button('play',27,640,336,66,'开始挑战   ›',M.accent,ink,24)
   txt(done?'已通关  '+done+' 星    ·    最佳 '+(record.best[level]||0):'三星目标    ·    '+M.star,195,735,13,muted,700)
 }
 function overlay(){
   const paused=mode==='pause',win=out&&out.win
   box(0,0,390,760,'rgba(8,12,33,.54)')
   box(25,177,340,423,ink,30);box(25,169,340,423,M.paper,30,ink,3)
   txt(M.name+'    /    '+M.levels[level],195,205,14,M.bg,750)
   txt(paused?'歇一会儿':win?(level===N-1?'挑战成功！':'过关啦！'):'再试一次',195,254,34,ink,900)
   if(paused){
     txt(M.how,195,301,16,ink,700,'center',313)
     txt(M.tip,195,327,14,muted,650,'center',312)
     txt('三星目标   ·   '+M.star,195,350,13,M.bg,700,'center',310)
     button('continue',54,370,282,58,'继续游戏')
     button('retry',54,448,134,50,'本关重来',white,ink,16)
     button('sound',202,448,134,50,silent?'打开音效':'关闭音效',white,ink,16)
   }else{
     if(win)for(let i=0;i<3;i++){star(147+i*48,307-(i===1?7:0),22,ink,5,.57);star(147+i*48,307-(i===1?7:0),18,i<out.stars?'#ffbc33':'#959cb7',5,.57)}
     else txt('第 '+(level+1)+' 关   ·   '+M.levels[level],195,305,18,M.bg,700)
     txt(out.detail,195,349,15,ink,760,'center',304)
     txt((out.newBest?'新纪录  ':'得分 ')+out.score+(out.newBest?'    ✦':'    ·    最佳 '+record.best[level]),195,382,15,muted)
     button(win&&level<N-1?'next':'retry',54,412,282,61,win&&level<N-1?'下一关   ›':'立即再来',M.accent,ink,21)
     if(win&&level<N-1)button('retry',54,499,134,51,'再玩本关',white,ink,16)
     else button('home',54,499,282,51,'选关与玩法',white,ink,16)
   }
   if(paused)button('home',54,518,282,46,'选关与玩法',white,ink,16)
   else if(win&&level<N-1)button('home',202,499,134,51,'返回选关',white,ink,16)
 }
 function resize(w,h,dpr=1,safe={}){
   const left=safe.left||0,right=safe.right||0,top=safe.top||0,bottom=safe.bottom||0
   const k=min((w-left-right)/390,(h-top-bottom)/760),x=left+(w-left-right-390*k)/2,y=top+(h-top-bottom-760*k)/2
   layout={w,h,k,x,y,dpr}
   host.canvas.width=round(w*dpr);host.canvas.height=round(h*dpr)
 }
 function draw(){
   const {w,h,k,x,y,dpr}=layout;rects=[]
   c.save();c.scale(dpr,dpr);c.lineJoin='round';c.lineCap='round'
   box(0,0,w,h,mode==='title'?M.paper:M.bg)
   c.translate(x,y);c.scale(k,k)
   clip(0,0,390,760,()=>{
     if(mode==='title')title()
     else{
       c.save();if(shake>0)c.translate(shake*sin(R.time*92),shake*cos(R.time*81))
       game.paint()
       c.restore()
       if(flash>0)alpha(flash,()=>box(0,0,390,760,'#ff3832'))
       for(const p of fx)alpha(p.t*3,()=>{if(p.message){
         const xx=clamp(p.x,64,326);box(xx-61,p.y-15,122,30,'#14162dda',12)
         txt(p.message,xx,p.y+1,15,p.col,800,'center',113)
       }else star(p.x,p.y,p.r, p.col,4,.45,p.t*7)})
       if(toast&&mode==='play'){box(35,90,320,38,'rgba(13,18,37,.88)',17);txt(toast.t,195,110,15,white,700,'center',302)}
       if(mode!=='play')overlay()
     }
   })
   c.restore()
 }
 function point(type,x,y){control(type,(x-layout.x)/layout.k,(y-layout.y)/layout.k)}
 return {resize,draw,advance,point,pause,more,poster:game.poster,
   snapshot:()=>({mode,level,attempt,out,layout,record,elapsed:R.elapsed,state:game.read()})}
}
function make(A,R,M){
 const {c,PI,TAU,cos,sin,sqrt,abs,floor,min,max,round,hypot,atan2,clamp,mix,seeded,ink,white,muted,put,box,dot,oval,arc,path,line,curve,at,alpha,clip,grad,txt,star,cloud,eye,pet,fishbone,arrow,stripes,heart}=A
 let s
 const levels=[[0,0,0,1,1,2,0,0,0],[1,1,0,0,2,3,0,0,0],[0,0,0,0,1,1,2,2,2],[0,0,1,3,3,1,0,3,2],[0,0,0,0,0,1,1,0,0,2,1,0,4,2,1,0],[1,0,0,0,1,2,2,0,2,2,2,3,0,0,0,0],[0,3,3,0,4,3,3,2,0,0,2,2,0,0,2,0],[2,2,4,4,0,2,1,3,0,2,1,1,0,0,0,1]]
 const cap=['','#ff6252','#ffc837','#5ccebf','#ad80f5','#6199fd','#f588b4']
 const rim=['','#c53935','#ed8926','#21948d','#8454c6','#315bc3','#cf508b']
 const leaf='#153d35',butter='#ffe491',bark='#4d312c'
 // Memoised search from the current arrangement. The reverse move can strand a pair.
 function solve(p){
   const key=p.join('')
   if(Object.prototype.hasOwnProperty.call(s.cache,key))return s.cache[key]
   if(p.filter(Boolean).length===1)return s.cache[key]=[]
   for(let u=0;u<p.length;u++)if(p[u]){
     for(let v=0;v<p.length;v++){
       if(p[u]!==p[v]||!near(u,v))continue
       const next=p.slice();next[v]++;next[u]=0
       if(solve(next))return s.cache[key]=[u,v]
     }
   }
   return s.cache[key]=null
 }
 function near(a,b){return abs(a%s.n-b%s.n)+abs(floor(a/s.n)-floor(b/s.n))===1}
 function start(l){
   const board=levels[l].slice(),n=sqrt(board.length),total=board.filter(Boolean).length
   s={l,n,d:336/n,board,total,left:total,history:[],undos:0,cache:{},choice:-1,hint:null,
     bad:false,tween:0,focus:-1,finish:0,top:1+round(Math.log2(board.reduce((x,v)=>x+(v?2**(v-1):0),0)))}
   if(!l)s.hint=solve(board)
 }
 function locate(i){return [27+(i%s.n+.5)*s.d,187+(floor(i/s.n)+.5)*s.d]}
 function undo(){
   if(!s.history.length){R.say('还没有合成过');return}
   s.board=s.history.pop();s.left++;s.choice=-1;s.undos++;s.focus=-1;s.tween=0;s.bad=!solve(s.board)
   s.hint=s.l===0?solve(s.board):null;R.audio('drop');R.say('已退回上一步',.67)
 }
 function control(kind,x,y){
   if(kind!=='down'||s.finish>0)return
   const key=R.actionAt(x,y,592)
   if(key===2){start(s.l);R.audio('tap');R.say('蘑菇们重新排好啦',.68);return}
   if(key===1){undo();return}
   if(key===0){
     s.choice=-1;s.hint=solve(s.board)
     if(!s.hint)R.say('这步走不通了，先撤销')
     else{R.say('跟着箭头，先点 ①，再点 ②');R.audio('tap')}
     return
   }
   const ix=floor((x-27)/s.d),iy=floor((y-187)/s.d)
   if(min(ix,iy)<0||max(ix,iy)>=s.n)return
   const v=iy*s.n+ix,u=s.choice,b=s.board
   if(!b[v]||u===v){s.choice=-1;s.hint=null;R.audio('tap');return}
   if(u<0||!near(u,v)||b[u]!==b[v]){
     if(!b.some((rank,j)=>rank===b[v]&&near(j,v))){
       s.choice=-1;R.audio('tap');R.say('这只还没同级邻居，先合别的',.96);return
     }
     if(u>=0)R.say(b[u]===b[v]?'要上下或左右挨着才行':'数字相同才能合成',.78)
     s.choice=v;if(s.hint&&s.hint[0]!==v)s.hint=null
     R.audio('tap');return
   }
   s.history.push(b.slice());b[v]++;b[u]=0;s.left--;s.focus=v;s.tween=.34;s.choice=-1;s.hint=null
   const [px,py]=locate(v)
   R.burst(px,py,cap[b[v]],14);R.audio('pick')
   if(s.left===1){s.finish=.72;R.pop('蘑菇王诞生！',px,py-40,butter);return}
   s.bad=!solve(b)
   if(s.bad)R.say('落点隔开了，点撤销再试试',1.2)
   else if(s.l===0)s.hint=solve(b)
 }
 function step(dt){
   s.tween=max(0,s.tween-dt)
   if(s.finish>0&&(s.finish-=dt)<=0)R.finish(true,max(80,(s.total-1)*150-s.undos*28),
     '合成 '+(s.total-1)+' 次   ·   退回 '+s.undos+' 步   ·   '+s.top+' 级蘑菇王',s.undos===0?3:s.undos<=2?2:1)
 }
 function mushroom(x,y,k,rank,t,active=false,crown=false){
   at(x,y+sin(t*3.2)*1.5,active?sin(t*7)*.06:0,k,()=>{
     const color=cap[rank],shade=rim[rank],H=rank===4?40:rank===2?36:29
     oval(0,26,27,5,'#17353242')
     for(const d of [-1,1])oval(10*d,23,7,4,'#f9ca86',bark,1.7)
     box(-18,-9,36,34,'#fff4cf',14,bark,2.2)
     for(const d of [-1,1]){
       at(d*17,active?8:13,d*(active?.54:-.34),1,()=>oval(0,0,4,6,'#fff1d1',bark,1.7))
       if(active)curve([d*8-3,7,d*8,2,d*8+3,7],bark,2.1)
       else eye(d*8,6,2.5,bark)
       oval(d*12,11,3.5,1.9,'#ffa49a')
     }
     curve([-3,11,0,16,4,11],bark,1.7)
     oval(0,-4,29,7,shade,bark,2.2)
     c.beginPath();c.moveTo(-30,-4)
     c.bezierCurveTo(-29,-H*.75,-16,-H,rank===4?7:0,-H)
     c.bezierCurveTo(21,-H,28,-H*.50,30,-4)
     c.bezierCurveTo(28,3,-29,3,-30,-4);c.closePath()
     put(grad(-H,H,color,color,shade),bark,2.3)
     if(rank===1||rank===3||rank===6){
       oval(-14,-14,5.4,4.8,'#fff8d2');oval(12,-10,4,3.8,'#fff0ce');dot(2,-21,3.6,white)
       if(rank===3){line([0,-24,1,-31],leaf,2);at(7,-32,-.46,1,()=>oval(0,0,8,4,'#c5ed67',leaf,1.8))}
     }else if(rank===2){
       for(const d of [-1,1])curve([d*6,-30,d*15,-25,d*19,-9],'#fff19a',4)
       dot(1,-15,4,'#fff9db')
     }else if(rank===4){
       star(7,-23,9,'#fff39d',5,.53);star(-11,-12,4,white);star(17,-8,3,white)
     }else{
       dot(-4,-15,8,'#fff6b6');dot(0,-18,7,color);star(13,-14,5,white)
     }
     curve([-23,-9,-20,-17,-13,-20],'#ffffff8c',2.6)
     if(crown||rank===6)at(2,-H+1,.09,1,()=>{
       path([-14,1,-18,-17,-7,-10,0,-22,7,-10,18,-17,14,1],butter,bark,1.9)
       dot(0,-7,3,'#fb6950');box(-15,-2,30,5,'#ffb637',2,bark,1.3)
     })
   })
 }
 function forest(t,h){
   box(0,0,390,h,grad(0,h,'#134442','#75b881','#396e58','#16443f'))
   const rng=seeded(711)
   for(let i=0;i<11;i++){
     const x=i*41-12,w=13+rng()*23
     path([x,0,x+w,0,x+w*1.5,h,x-w*.4,h],i%3?'#12373141':'#1227345e')
     line([x+10,h*.28,x-15,h*.16,x-27,h*.13],'#153d395c',9)
   }
   for(let i=0;i<3;i++)path([142+75*i,0,164+75*i,0,101+100*i,h,-80+100*i,h],'#e7ff9e14')
   for(let i=0;i<23;i++){
     const x=390*rng(),y=h*rng(),f=sin(i+t*2)
     dot(x+f*4,y+f*7,4+f*2,'#fffcb638');dot(x+f*4,y+f*7,1.9,'#f5ffae')
   }
   for(let j=0;j<2;j++)for(let i=0;i<13;i++)at(-16+i*34,j?h+18:7+rng()*19,.5+sin(i+t)*.14,(j?1.8:1.2)+rng(),()=>{
     oval(0,0,27,13,i%3?'#205949':'#357a50',leaf,1.2)
     curve([-18,0,0,-3,16,2],'#78b96d7d',1.2)
   })
 }
 function paint(){
   const {n,d,board,l,total,left,choice,hint}=s,t=R.time
   forest(t,760)
   R.hud('第 '+(l+1)+' 关   ·   '+M.levels[l],'剩 '+left+' 只',(total-left)/(total-1))
   box(49,102,292,49,'#19392fee',21,'#f6e1a7',1.4)
   mushroom(90,131,.62,s.top,t,true,true)
   txt('目标   '+s.top+' 级蘑菇王',213,128,17,'#fff9db',800)
   box(11,178,368,368,bark,26)
   box(11,171,368,368,'#ae6c41',26,bark,3)
   box(17,177,356,356,'#f5c47c',21,'#ffdb95',2)
   box(24,184,342,342,'#784632',17,bark,2)
   for(let i=0;i<4;i++)dot(25+(i%2)*340,184+floor(i/2)*342,3.5,bark)
   for(let u=0;u<board.length;u++){
     const [x,y]=locate(u),v=board[u],selected=u===choice,match=choice>=0&&v===board[choice]&&near(choice,u)
     const glow=selected||match||hint&&hint.includes(u)
     const f=selected?'#fef0ad':match?'#bce777':v?'#e5e9b5':'#c8ce8b'
     box(x-d*.48,y-d*.48,d*.96,d*.96,'#906343',14)
     box(x-d*.48,y-d*.48,d*.96,d*.96-4,f,14,glow?'#ffcb32':'#fff1b352',glow?3.5:1.4)
     if(v){
       const tween=s.focus===u?1+.18*sin(PI*s.tween/.34):1
       mushroom(x,y+2,d/105*tween,v,t+u,selected,left===1)
       dot(x+d*.30,y+d*.26,d*.123,leaf,white,1.7)
       txt(v,x+d*.30,y+d*.26+1,d*.158,white,800)
     }else{
       oval(x,y+5,12,4,'#a2aa68')
       for(const a of [-1,1])at(x+a*4,y-2,a*.81,1,()=>oval(0,0,3.7,7.6,'#91a457'))
     }
   }
   if(hint){
     const [a,b]=hint,[x,y]=locate(a),[u,v]=locate(b),angle=atan2(v-y,u-x)
     arrow((x+u)/2,(y+v)/2,angle,1.42,leaf);arrow((x+u)/2,(y+v)/2,angle,1.1,white)
     for(let i=0;i<2;i++){
       const px=(i?u:x)-d*.29,py=(i?v:y)-d*.30
       dot(px,py,14+sin(t*5)*1.3,choice===a&&i===0?'#8ad3a1':butter,bark,2)
       txt(i+1,px,py,16,bark,900)
     }
   }
   box(37,550,316,31,'#102e2aed',15)
   txt(s.bad?'这里合不完了，点撤销换个落点':choice>=0?'再点相邻的 '+board[choice]+' 级蘑菇':hint?'先点 ①，再点 ②':'数字相同，横竖相邻才能合成',195,566,14,s.bad?'#ffb19f':white,700)
   R.actions(['提示一步','撤销','重置'],592)
   if(s.bad)box(137,590,116,57,null,17,'#ff765c',4)
   R.tip('两只合一只，留在第二个位置','点已选中的蘑菇可取消选择   ·   空格不能跨越')
 }
 function poster(t){
   forest(t,280)
   for(let i=0;i<3;i++){
     const x=[68,198,321][i],y=[199,180,207][i]
     oval(x,y+50,94,34,'#275641',bark,3);oval(x,y+39,94,32,'#80ac56',leaf,3)
   }
   mushroom(196,138,2.36,6,t,true,true)
   mushroom(76,186,1.78,1,t+.7);mushroom(314,192,1.77,3,t+1)
   for(let i=0;i<13;i++)star(14+i*113%366,39+i*73%222,4+sin(t*3+i)*2,'#fff09b')
 }
 return {start,step,paint,control,poster,read:()=>s}
}
// 原生抖音小游戏入口。首个 Canvas 上屏，不依赖 DOM 或外部服务。
function startTT(M,make){
 const canvas=tt.createCanvas(),bank={}
 const host={canvas,get:k=>tt.getStorageSync(k),set:(k,v)=>tt.setStorageSync(k,v),
   sound(name){
     try{
       if(!tt.createInnerAudioContext)return
       let a=bank[name]
       if(!a){a=bank[name]=tt.createInnerAudioContext();a.src='sounds/'+name+'.wav';a.volume=.48}
       else if(!a.paused)a.stop()
       a.play()
     }catch(e){}
   },
   buzz(){try{if(tt.vibrateShort)tt.vibrateShort({})}catch(e){}}
 }
 const app=cabinet(host,M,make)
 function resize(){
   if(finger!==null){finger=null;app.point('cancel',0,0)}
   const p=tt.getSystemInfoSync(),w=p.windowWidth||p.screenWidth,h=p.windowHeight||p.screenHeight
   const a=p.safeArea||{},safe={left:a.left||0,top:a.top||p.statusBarHeight||0,
     bottom:Math.max(0,h-(a.bottom||h)),right:Math.max(0,w-(a.right||w))}
   try{const b=tt.getMenuButtonLayout?tt.getMenuButtonLayout():null
     if(b&&b.bottom>0&&b.bottom<h*.25)safe.top=Math.max(safe.top,b.bottom+4)
     else safe.top+=38
   }catch(e){safe.top+=38}
   app.resize(w,h,Math.min(2,p.pixelRatio||1),safe);app.draw()
 }
 let active=true,last=null,finger=null
 function frame(now){
   if(active){
     now=typeof now==='number'?now:Date.now()
     app.advance(last===null?0:Math.min(.08,Math.max(0,(now-last)/1000)));app.draw();last=now
   }
   requestAnimationFrame(frame)
 }
 function touch(kind,event){
   if(!active)return
   let list=event.changedTouches&&event.changedTouches.length?event.changedTouches:event.touches||[]
   if(kind==='cancel'||(!list.length&&kind==='up')){finger=null;app.point('cancel',0,0);return}
   if(kind==='down'&&finger!==null)return
   for(let i=0;i<list.length;i++){
     const t=list[i],id=t.identifier==null?0:t.identifier
     if(kind==='down')finger=id
     if(finger!==id)continue
     // The native mini-game Touch has screenX/screenY. Some simulators also expose web coordinates.
     const x=t.screenX!=null?t.screenX:t.clientX!=null?t.clientX:t.pageX
     const y=t.screenY!=null?t.screenY:t.clientY!=null?t.clientY:t.pageY
     if(!Number.isFinite(x)||!Number.isFinite(y)){finger=null;app.point('cancel',0,0);return}
     app.point(kind,x,y)
     if(kind==='up')finger=null
     if(kind!=='move')app.draw()
     return
   }
 }
 tt.onTouchStart(e=>touch('down',e));tt.onTouchMove(e=>touch('move',e))
 tt.onTouchEnd(e=>touch('up',e));tt.onTouchCancel(e=>touch('cancel',e))
 tt.onHide(()=>{active=false;last=null;finger=null;app.pause();Object.keys(bank).forEach(k=>{try{bank[k].stop()}catch(e){}})})
 tt.onShow(()=>{active=true;last=null;resize()})
 if(tt.onWindowResize)tt.onWindowResize(resize)
 resize();requestAnimationFrame(frame)
}

startTT({"id":"14","slug":"sprout","name":"蘑菇合伙人","en":"解谜  ·  点选两只","type":"解谜","verb":"点选两只","tag":"合成一只蘑菇王","goal":"把所有小蘑菇合成一只","how":"先点一只，再点横竖相邻的同级蘑菇","tip":"合成后升一级，留在第二次点的位置","star":"不撤销，一次合成蘑菇王","bg":"#173e3a","paper":"#e5f4ca","accent":"#ffd783","levels":["发芽","新邻居","双生","绒伞","苔原","月下林","树桩","蘑菇王"]},make)
})();
