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
 const levels=[{"n":3,"gaps":[6],"pieces":[[[0,1],[0,2],[0,0]],[[0,0],[0,1],[0,2]],[[0,1],[0,0]]]},{"n":4,"gaps":[4,9],"pieces":[[[0,0],[1,0],[1,1],[2,0]],[[1,0],[1,1],[0,1],[0,2]],[[1,1],[0,1],[1,0]],[[0,0],[0,1],[1,1]]]},{"n":4,"gaps":[3],"pieces":[[[1,0],[0,0],[1,1],[0,1]],[[0,0],[1,0],[2,0]],[[0,1],[0,2],[0,0]],[[0,1],[0,0],[0,2]],[[0,0],[1,0]]]},{"n":4,"gaps":[],"pieces":[[[1,0],[1,1],[0,1],[0,0]],[[0,0],[1,0],[1,1],[0,1]],[[0,0],[0,1],[1,0],[2,0]],[[1,1],[0,1],[2,1],[2,0]]]},{"n":5,"gaps":[4,8,9,13,18,23],"pieces":[[[2,1],[2,0],[1,0],[1,1],[0,0]],[[1,0],[1,1],[2,0],[0,0]],[[0,1],[0,0],[1,1],[2,1]],[[0,2],[0,1],[0,0]],[[0,1],[1,1],[0,0]]]},{"n":5,"gaps":[2,19,21],"pieces":[[[1,1],[0,1],[2,1],[0,0],[0,2]],[[1,2],[1,1],[1,0],[0,0]],[[0,1],[1,1],[2,1],[1,0]],[[0,0],[1,0],[0,1]],[[0,1],[0,0],[1,1]],[[1,1],[1,0],[0,0]]]},{"n":5,"gaps":[1,16],"pieces":[[[0,0],[0,1],[0,2],[1,2],[1,0]],[[2,1],[1,1],[0,1],[2,0]],[[1,1],[0,1],[1,0],[2,0]],[[0,1],[1,1],[2,1],[0,0]],[[1,0],[2,0],[0,0]],[[1,0],[0,0],[2,0]]]},{"n":5,"gaps":[],"pieces":[[[0,1],[0,0],[1,0],[1,1],[2,0]],[[1,0],[1,1],[0,1],[0,0],[0,2]],[[0,1],[1,1],[1,0],[2,0]],[[0,2],[1,2],[1,1],[1,0]],[[0,0],[0,1],[1,1],[1,0]],[[1,1],[1,0],[0,0]]]}]
 const palettes=[['#ff795e','#d64545'],['#5bd5c9','#228b9c'],['#ffc842','#da8723'],['#a394ff','#7263c8'],['#f394cb','#c65389'],['#96db68','#4b9b54']]
 function block(x,y,size,i){
   let [f,shadow]=palettes[i%6],r=size*.17
   box(x+1,y+2,size-2,size-2,shadow,r,ink,1.7)
   box(x+1,y+1,size-2,size*.85,f,r,ink,1.4)
   line([x+size*.2,y+size*.19,x+size*.64,y+size*.19],'#ffffff85',size*.06)
   if(size>=18){dot(x+size*.53,y+size*.51,size*.17,shadow);dot(x+size*.5,y+size*.46,size*.17,f,'#20223850',.8)}
 }
 function bot(x,y,k,t){at(x,y,.08*sin(2*t),k,()=>{
    line([0,-24,0,-39],ink,4);dot(0,-39,6,'#ff8455',ink,2)
    box(-38,-11,76,29,'#fcb549',8,ink,3);box(-29,-27,58,53,white,16,ink,3)
    box(-22,-17,44,30,'#282e52',10,ink,2)
    for(let d of [-1,1])oval(d*10,-3,4,6,'#80ffe3')
    curve([-4,5,0,9,4,5],white,1.6);box(-9,17,18,4,'#ff8062',2)
 })}
 function poster(t){
   box(0,0,390,280,'#526596')
   for(let i=0;i<28;i++)for(let j=0;j<20;j++)dot(i*15,j*15,1.5,'#8192c4')
   at(168,155,-.18,1,()=>{
     box(-108,-109,216,215,'#293653',18,ink,4)
     for(let i=0;i<16;i++){let id=[0,0,3,3,0,4,3,-1,0,4,-1,-1,4,4,1,1][i];if(id>=0)block(-96+i%4*48,-98+floor(i/4)*48,48,id)}
   })
   at(245+sin(t*3)*6,51+sin(t*2)*10,.22,1,()=>{block(0,0,45,2);block(0,45,45,2);block(-45,45,45,2)})
   bot(317,204,1.51,t);star(35,115,14,'#fff8ae');star(339,88,11,white)
 }
 function start(l){
   let {n,gaps,pieces}=levels[l]
   const d=288/n
   s={n,d,gaps,pieces,slots:pieces.map((p,i)=>{
     const w=max(...p.map(v=>v[0]))+1,h=max(...p.map(v=>v[1]))+1
     const count=pieces.length===4?2:3,rows=Math.ceil(pieces.length/count),row=floor(i/count)
     const len=min(count,pieces.length-row*count)
     const x=195+(i%count-(len-1)/2)*114,y=570+(row-(rows-1)/2)*94,k=min(27,79/max(w,h))
     return {x,y,w,h,k}
   }),placed:pieces.map(()=>null),select:-1,drag:null,moves:0}
 }
 const X=51,Y=161
 function can(i,x,y){
   let taken=s.gaps.slice()
   s.placed.forEach((p,j)=>{if(p&&j!==i)for(let [u,v] of s.pieces[j])taken.push(p.x+u+(p.y+v)*s.n)})
   return s.pieces[i].every(([u,v])=>x+u>=0&&x+u<s.n&&y+v>=0&&y+v<s.n&&!taken.includes(x+u+(y+v)*s.n))
 }
 function count(){return s.placed.filter(Boolean).length}
 function putPiece(i,x,y){
   if(!can(i,x,y))return false
   s.placed[i]={x,y};s.moves++;s.select=-1;R.audio('drop');R.burst(X+(x+.45)*s.d,Y+(y+.54)*s.d,'#ffdf65',9,74)
   if(count()===s.pieces.length)R.finish(true,max(200,s.n*s.n*80-s.moves*18-floor(R.elapsed)),'嵌合成功，放置了 '+s.moves+' 次',s.moves===count()?3:s.moves<=count()+3?2:1)
   return true
 }
 // Try tiling the empty area while respecting pieces the player already placed.
 function hint(){
   const used=new Set(s.gaps),ids=[],route=[]
   s.placed.forEach((p,i)=>{if(p){for(let [u,v] of s.pieces[i])used.add(p.x+u+(p.y+v)*s.n)}else ids.push(i)})
   ids.sort((a,b)=>s.pieces[b].length-s.pieces[a].length)
   function place(t){
     if(t===ids.length)return true
     const i=ids[t],q=s.slots[i]
     for(let y=0;y<=s.n-q.h;y++)for(let x=0;x<=s.n-q.w;x++){
       let a=s.pieces[i].map(([u,v])=>x+u+(y+v)*s.n)
       if(a.some(id=>used.has(id)))continue
       a.forEach(id=>used.add(id));route.push({i,x,y})
       if(place(t+1))return true
       route.pop();a.forEach(id=>used.delete(id))
     }
     return false
   }
   if(place(0)){s.guide=route[0];s.select=route[0].i;R.say('已选好一块，放到亮框里')}
   else{s.select=-1;R.say('当前摆法无法填满，先取回一块',2)}
   R.audio('tap')
 }
 function control(type,x,y){
   if(type==='cancel'){s.drag=null;return}
   if(type==='down'){
     if(x>281&&y>85&&y<147){hint();return}
     let a=floor((x-X)/s.d),b=floor((y-Y)/s.d)
     const tip=s.guide;s.guide=null
     if(a>=0&&b>=0&&a<s.n&&b<s.n){
       if(s.select>=0){
         const i=s.select
         if(tip&&tip.i===i&&s.pieces[i].some(([u,v])=>tip.x+u===a&&tip.y+v===b)){
           putPiece(i,tip.x,tip.y);return
         }
         for(let [u,v] of [[0,0],...s.pieces[i]]){if(putPiece(i,a-u,b-v))return}
         R.say('这里放不下，试试别的位置');s.select=-1;return
       }
       for(let i=0;i<s.placed.length;i++){
         const p=s.placed[i]
         if(p&&s.pieces[i].some(([u,v])=>p.x+u===a&&p.y+v===b)){
           s.drag={i,u:a-p.x,v:b-p.y,sx:x,sy:y,from:true,moved:false};break
         }
       }
     }else if(y>=470){
       const i=s.slots.findIndex((q,j)=>!s.placed[j]&&abs(x-q.x)<54&&abs(y-q.y)<45)
       if(i<0){s.select=-1;return}
       const q=s.slots[i]
       const [u,v]=s.pieces[i].slice().sort(([a,b],[e,f])=>hypot(q.x+(a+.5-q.w/2)*q.k-x,q.y+(b+.5-q.h/2)*q.k-y)-hypot(q.x+(e+.5-q.w/2)*q.k-x,q.y+(f+.5-q.h/2)*q.k-y))[0]
       s.drag={i,u,v,sx:x,sy:y,from:false,moved:false}
     }else s.select=-1
   }
   const g=s.drag;if(!g)return
   if(hypot(x-g.sx,y-g.sy)>7)g.moved=true
   const slot=s.slots[g.i]
   g.x=x-(g.u+.5)*s.d;g.y=y-(g.v+.5)*s.d
   g.a=clamp(round((g.x-X)/s.d),0,s.n-slot.w);g.b=clamp(round((g.y-Y)/s.d),0,s.n-slot.h)
   g.near=x>15&&x<375&&y>Y-25&&y<Y+311
   g.ok=g.near&&can(g.i,g.a,g.b)
   if(type==='up'){
     if(!g.moved){
       if(g.from){s.placed[g.i]=null;s.select=-1}
       else s.select=s.select===g.i?-1:g.i
       R.audio('tap')
     }else if(g.ok)putPiece(g.i,g.a,g.b)
     else if(g.from&&!g.near&&y>460){s.placed[g.i]=null;R.audio('tap')}
     else if(g.near){R.audio('hit');R.say('拼块重叠了，换个位置',.85)}
     s.drag=null
   }
 }
 function step(){}
 function piece(i,x,y,k){for(const [a,b] of s.pieces[i])block(x+a*k,y+b*k,k,i)}
 function paint(){
   box(0,0,390,760,grad(0,760,'#596f9b','#29365d'))
   for(let i=0;i<142;i++)dot((i*47)%390,(i*73)%707,1.6,'#ffffff22')
   bot(60,119,.72,R.time);txt(s.select<0?'把零件装进空槽':'点一下要放入的格子',182,119,17,white)
   box(284,96,81,42,M.accent,14,ink,2);txt('提示',325,118,16,ink)
   box(39,148,312,316,'#19223d',19,ink,3)
   for(let i=0;i<s.n*s.n;i++){
     let x=X+(i%s.n)*s.d,y=Y+floor(i/s.n)*s.d
     if(s.gaps.includes(i)){
       box(x+2,y+2,s.d-4,s.d-4,'#273351',8)
       dot(x+s.d/2,y+s.d/2,s.d*.18,'#4b5875',ink,2);line([x+s.d*.41,y+s.d*.59,x+s.d*.59,y+s.d*.41],ink,3)
     }else box(x+2,y+2,s.d-4,s.d-4,'#bbcdea',9)
   }
   if(s.guide){
     const {x,y,i}=s.guide
     for(const [u,v] of s.pieces[i])box(X+(x+u)*s.d+3,Y+(y+v)*s.d+3,s.d-6,s.d-6,palettes[i][0],9,white,3+sin(R.time*6))
   }
   const g=s.drag
   s.placed.forEach((p,i)=>{if(p&&!(g&&g.moved&&g.i===i))piece(i,X+p.x*s.d,Y+p.y*s.d,s.d,i)})
   s.slots.forEach((q,i)=>{
     const selected=s.select===i
     box(q.x-51,q.y-44,102,89,selected?'#6174a0':'#212c4d',14,selected?'#ffcb66':'#6174a0',selected?3:1.5)
     if(s.placed[i])line([q.x-10,q.y,q.x-2,q.y+8,q.x+13,q.y-7],'#70d5c0',4)
     else alpha(g&&g.moved&&g.i===i?.24:1,()=>piece(i,q.x-q.k*q.w/2,q.y-q.k*q.h/2,q.k))
   })
   if(g&&g.moved){
     if(g.near)for(let [u,v] of s.pieces[g.i]){
       box(X+(u+g.a)*s.d+3,Y+(v+g.b)*s.d+3,s.d-6,s.d-6,g.ok?'#4ecf90':'#ec495e',9,white,2)
     }
     alpha(g.near?.6:.92,()=>piece(g.i,g.x,g.y,s.d))
   }
   R.hud('已放 '+count()+' / '+s.pieces.length,'用时 '+floor(R.elapsed)+' 秒',count()/s.pieces.length)
   R.tip('拖动拼块，绿色落点可以放','也可点选再点空格，点已放拼块可取回')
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

startTT({"id":"10","slug":"quilt","name":"拼好最后一格","en":"解谜  ·  拖动拼块","type":"解谜","verb":"拖动拼块","tag":"让每块零件严丝合缝","goal":"把彩色零件放进全部空槽","how":"拖入棋盘，松手自动对齐","tip":"已放好的零件可拖回或点一下取出","bg":"#2c3860","paper":"#ffefdd","accent":"#ffac7e","levels":["热身","拐角","天窗","桥梁","列阵","管线","迷宫","嵌合"],"star":"每块只放一次"},make)
})();
