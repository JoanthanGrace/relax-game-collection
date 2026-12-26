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
 const layers=['#f7a842','#74b642','#ed6650','#ffcf3f','#ba632e','#ffb64f']
 function toast(x,y,k,idx,angle=0){at(x,y,angle,k,()=>{
   let i=idx%6,f=layers[i]
   box(-64,-9,128,22,f,10,'#58282c',2.5)
   if(i===0||i===5){
     box(-62,-14,124,19,'#ffdf91',10,'#753828',2)
     for(let j=0;j<13;j++)oval(-51+(j*17)%104,-10+(j*7)%10,2.3,1.2,j%3?'#fff5ca':'#e5994a')
   }else if(i===1){
     for(let j=0;j<8;j++){
       let x=-53+j*15
       dot(x,-4+sin(j*4)*3,12,'#87c94e','#4a6a2f',1.5)
       arc(x,-4,7,2.9,4.4,'#cbef63',2)
     }
   }else if(i===2){
     for(let j=-1;j<=1;j++){oval(j*40,-6,22,8,'#ff9980','#962b2c',2);line([j*40-6,-6,j*40+6,-6],'#f1463c',3)}
   }else if(i===3){
     path([-65,-7,-60,-12,60,-12,67,-4,48,1,36,16,6,2,-25,3,-41,14],f,'#8e471e',2)
     line([-55,-8,48,-8],'#fff38d',3)
   }else{box(-64,-11,128,17,'#9a4b28',9,'#58282c',2);for(let j=0;j<6;j++)line([-51+j*18,-7,-43+j*18,0],'#622820',3)}
 })}
 function crane(x,y,k=1){at(x,y,0,k,()=>{
   line([0,-590,0,-41],ink,8);line([0,-590,0,-41],'#f4d78b',3)
   for(let d of [-1,1]){let arr=[d*9,-37,d*52,-31,d*66,-18,d*62,-1];line(arr,ink,9);line(arr,'#60c4ba',5)}
   box(-18,-52,36,30,'#f5573b',9,ink,3)
   dot(0,-37,8,white,ink,2.5);line([-4,-34,4,-40],ink,2)
 })}
 function chef(x,y,k){at(x,y,0,k,()=>{
   oval(0,31,25,22,white,ink,2)
   pet(0,0,1,true)
   box(-16,-34,32,18,white,4,ink,2);for(let j=-1;j<=1;j++)dot(j*13,-34+abs(j)*4,11,white,ink,1.7)
   box(-14,-36,28,12,white)
   path([-9,20,-9,29,0,25,10,30,10,20,0,24],'#e74042',ink,1)
 })}
 function cafe(t){
   box(0,0,390,760,grad(0,650,'#ffcd75','#ffedba','#eda367'))
   for(let i=0;i<10;i++)for(let j=0;j<20;j++)box(i*40,j*40,37,37,'#ffffff29',4)
   for(let j=0;j<10;j++){
     const col=j%2?'#fff6db':'#e24536'
     box(j*40-4,0,40,47,col);oval(j*40+16,46,20,15,col)
   }
 }
 function poster(t){
   cafe(t);box(0,224,390,56,'#68c7b4');stripes(0,230,390,50,54,'#2c9c9466')
   chef(315,180,1.35);oval(157,237,137,28,white,ink,4)
   for(let i=0;i<6;i++)toast(153+sin(i*1.3+t)*13,218-i*26,1.47,i,.05*cos(i+t))
   crane(195+sin(t)*65,53,1.08);toast(195+sin(t)*65,53,1.06,3,.07)
   star(47,94,12,white);star(261,69,8,white)
 }
 function start(l){s={stack:[195],want:[7,11,15][l],phase:'swing',x:91,y:195,vy:0,angle:0,cam:0,streak:0,best:0,points:0,osc:-1.1,wind:[1.55,1.88,2.3][l],load:195,stability:1,age:0,kick:0}}
 function deck(){return 602-s.stack.length*26+s.cam}
 function control(type){
   if(type!=='down'||s.phase!=='swing')return
   s.phase='fall';s.vy=20;R.audio('whoosh')
 }
 function land(){
   const a=s.stack,err=abs(a[a.length-1]-s.x)
   let sum=s.x,st=1,edge=0,sign=1
   // At each joint the centre of mass above must sit in the overlap.
   for(let i=a.length-1;i>=0;i--){
     const next=i===a.length-1?s.x:a[i+1],mid=sum/(a.length-i)
     const l=max(a[i],next)-61,r=min(a[i],next)+61
     const margin=min(mid-l,r-mid)
     if(margin/61<st){st=margin/61;sign=mid>(l+r)/2?1:-1;edge=i+1}
     sum+=a[i]
   }
   if(st<0){s.phase='spill';s.sign=sign;s.edge=edge;s.age=0;s.stack.push(s.x);R.bump(6);return}
   s.stability=st;s.load=(sum-195)/a.length;s.kick=1
   a.push(s.x);R.burst(s.x,s.y,'#fff8bc',12)
   s.streak=err<14?s.streak+1:0;s.best=max(s.best,s.streak)
   s.points+=100+min(6,s.streak)*40+round(st*25)
   R.pop(s.streak?'完美 × '+s.streak:st<.2?'好险！':'稳稳接住',s.x,s.y-24)
   R.audio(s.streak?'pick':'drop')
   if(a.length-1===s.want)return R.finish(true,s.points,'成功叠了 '+s.want+' 层，最佳连击 '+s.best,s.best>=3?3:s.best?2:1)
   s.phase='swing';s.osc=a.length%2?-1.3:1.3;s.y=184;s.x=195+sin(s.osc)*115
 }
 function step(dt){
   s.kick=max(0,s.kick-dt*3.7);s.cam=mix(s.cam,max(0,(s.stack.length-9)*26),dt*8)
   if(s.phase==='spill'){
     s.age+=dt;if(s.age>.84)R.finish(false,s.points,'重心偏出支点！已叠 '+(s.stack.length-2)+' 层')
   }else if(s.phase==='swing'){
     s.osc+=(s.wind+.07*s.stack.length)*dt;s.x=195+sin(s.osc)*115
     s.y=184+9*cos(2*s.osc)
   }else{
     s.vy+=1700*dt;s.y+=s.vy*dt
     if(s.y>=deck()){s.y=deck();land()}
   }
 }
 function paint(){
   const a=s.stack,n=a.length,base=602+s.cam
   cafe(R.time)
   box(0,611,390,150,'#82cfbc');stripes(0,620,390,140,48,'#449f9366')
   box(0,607,390,12,'#327976')
   chef(333,568,.9);oval(195,base+22,111,22,'#499d9b')
   oval(195,base+17,114,23,'#fff7e5',ink,2);oval(195,base+16,91,14,'#ffe2b8')
   if(s.phase==='swing'){
     for(let j=s.y+30;j<deck();j+=16)box(s.x-1,j,3,7,'#693b2c66',2)
     box(a[n-1]-58,deck()+7,116,5,'#398c67',2)
     crane(s.x,s.y)
   }
   a.forEach((x,i)=>{
     const f=s.phase==='spill'&&i>=s.edge?s.age:0
     const lean=i/max(1,n-1),wobble=(1-s.stability)*sin(5.4*R.time)*lean
     const yOffset=sin(s.kick*5.9)*s.kick*lean*6
     toast(x+(s.sign||1)*f*f*(310+50*i)+wobble*6,base-i*26+f*f*(530+i*32)+yOffset,1,i,(s.sign||1)*f*2+wobble*.06)
   })
   if(s.phase!=='spill')toast(s.x,s.y,1,n)
   if(s.phase!=='spill'){
     box(112,636,166,20,ink,10);box(123,643,144,6,'#ff7557',3);box(139,643,112,6,'#91e87a',3)
     dot(195+clamp(s.load-195,-65,65),646,7,white,ink,2)
     txt('重心',84,647,14,ink)
     if(s.stability<.32){box(66,256,258,36,ink,12);txt('有点悬！下一层往中间靠',195,275,15,'#ffdc68')}
     if(s.streak>1){box(11,99,97,35,'#fff4d5',14,ink,2);txt('连击 × '+s.streak,59,117,14)}
   }
   R.hud('层数  '+min(s.want,n-1)+' / '+s.want,s.points+' 分',(n-1)/s.want)
   R.tip(s.phase==='spill'?'哎呀，塔歪了！':s.phase==='fall'?'正在落下…':'看准时机，点一下松爪','对齐上一层，同时让整塔重心留在绿区')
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

startTT({"id":"03","slug":"stack","name":"早餐叠高塔","en":"技巧  ·  点一下","type":"技巧","verb":"点一下","tag":"垒一座不会倒的早餐塔","goal":"把摇摆的三明治稳稳垒高","how":"点一下松爪，落点对准下层","tip":"注意整塔重心，连续居中有加分","bg":"#922e32","paper":"#ffedd2","accent":"#ffc44c","levels":["早午餐","双倍料","大胃王"],"star":"连续三次居中"},make)
})();
