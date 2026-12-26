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
 const lane=i=>95+i*100
 function palm(x,y,k,a=0){at(x,y,a,k,()=>{
   path([-6,0,-2,-62,3,-60,6,0],'#865240',ink,2)
   for(let i=0;i<5;i++)line([-3,-i*10-6,3,-i*10-4],'#e2a26a',2)
   for(let i=0;i<7;i++){at(0,-60,2.1+i*.85,1,()=>{
     curve([0,0,9,-12,28,-13,42,0],ink,2,i%2?'#349663':'#217b58')
     curve([0,0,14,3,29,-6,42,0],null,1,i%2?'#349663':'#217b58')
     line([4,-2,21,-7,35,-4],'#9cdb62',2)
   })}
 })}
 function bunting(x,y,width){
   at(x,y,0,1,()=>{
    line([0,-2,width,-2],ink,3)
    for(let i=0;i<10;i++){
      const d=width/10
      path([d*i,0,d*(i+.5),13,d*(i+1),0],['#ffcb49','#fa6858','#68efcf'][i%3],ink,1.8)
    }
   })
 }
 function car(x,y,k,t=0,a=0){at(x,y,a,k,()=>{
   oval(1,7,41,45,'#10173344')
   for(let i of [-1,1])for(let j of [-1,1])box(i*32-6,j*24-10,12,22,ink,5)
   box(-33,-43,66,88,'#d95921',18,ink,3)
   box(-33,-45,66,80,'#ffb527',17,ink,2.5)
   box(-27,-28,54,49,'#203854',15,ink,2);box(-22,-24,44,39,'#6ad4e1',11)
   for(let i of [-1,1]){
     dot(17*i,-35,5,white,ink,1.6)
     box(22*i-6,29,12,7,'#ff6f33',3,ink,2)
     line([29*i,-25,29*i,10],'#ffef99',2.6)
     box(33*i-5,-17,10,8,'#ffb527',3,ink,2)
   }
   line([-22,-18,22,-18],white,3)
   pet(-14,-7+sin(t*14)*1.4,.65,true,-.1);pet(15,-6+cos(t*14),.66,false,.14)
   box(-26,6,52,16,'#ffad21',7,ink,2);line([-16,10,16,10],'#ffe36a',3)
   fishbone(0,14,.77,.1,ink)
   box(-29,30,58,12,'#44ccb9',5,ink,2)
   line([-22,34,22,34],white,2)
   line([-26,34,-39,6],ink,2.1);dot(-39,6,4,'#ffec7a',ink,1.6)
 })}
 function block(x,y,k){at(x,y,0,k,()=>{
   oval(0,12,36,9,'#0b16294d')
   box(-36,-18,72,35,'#e35840',13,ink,3)
   box(-36,-19,72,27,'#ff8861',13,ink,2)
   for(let z of [-18,18])box(z-6,-19,12,27,white,4,ink,1.6)
   box(-29,-14,15,4,'#ffffff89',3);dot(0,-6,5,'#ffcb49',ink,1.5)
 })}
 function poster(t){
   box(0,0,390,280,grad(0,200,'#38bdd0','#ffefac','#ff9d51'));dot(260,66,52,'#fff499')
   cloud(72,59,.92,white);cloud(183,44,.54,white)
   for(let i=0;i<7;i++){const x=i*76-39;oval(x,127,53,52+(i%3)*14,i%2?'#63c497':'#39a485')}
   box(0,114,390,166,'#35bdcc');for(let i=0;i<35;i++)box((i*103)%390,116+(i*37)%130,19,2,'#e8ffff99')
   path([147,112,255,112,425,280,-44,280],'#41526b',white,7)
   for(let j of [-1,1])for(let i=0;i<4;i++){
     const y=(i*47+t*48)%180;line([200+j*(14+y*.33),112+y,200+j*(19+y*.33),122+y],white,2+y*.025)
   }
   palm(31,177,1.6,.21);palm(367,169,1.28,-.2)
   for(let j of [103,299]){box(j-4,65,8,85,ink,3);dot(j,66,6,'#ffca48',ink,2)}
   bunting(103,69,196)
   for(let i=0;i<12;i++)for(let j=0;j<2;j++)box(151+i*8,112+j*8,8,8,(i+j)%2?white:ink)
   block(313,230,1.1)
   for(let i=0;i<9;i++)line([125+i*14,272,115+i*14,286],white,3)
   car(195,196+sin(t*6)*2,1.85,t,.13)
   for(let i=0;i<3;i++){dot(55+i*24,224-i*32,12,'#ffbd33',ink,2);fishbone(55+i*24,224-i*32,.75,-.4)}
 }
 function start(l){
   const rng=seeded(192+l*97+17*R.attempt),speed=[240,282,324][l],gap=[306,295,275][l],n=[12,17,22][l]
   s={rows:[],x:195,lane:1,life:2,fish:0,meters:0,speed,goal:gap*n+370,inv:0,drag:false,chain:0,bonus:0}
   let safe=1
   for(let i=0;i<n;i++){
     safe=i===0?0:clamp(safe+(rng()<.5?-1:1),0,2)
     const blocked=(safe+1+floor(rng()*2))%3
     const closed=(i>1&&rng()<[.22,.52,.76][l])?[0,1,2].filter(v=>v!==safe):[i===0?1:blocked]
     s.rows.push({pos:gap*i+488,safe,closed,passed:false})
   }
 }
 function step(dt){
   s.inv=max(0,s.inv-dt);s.x+=clamp(lane(s.lane)-s.x,-dt*750,dt*750)
   s.meters+=s.speed*dt
   for(const row of s.rows){
     if(row.passed)continue
     const dy=row.pos-s.meters
     if(abs(dy)<45&&s.inv<=0&&row.closed.some(i=>abs(s.x-lane(i))<55)){
       s.life--;s.chain=0;s.inv=1.36;R.bump(8);R.say('蹭到软垫，留意下一排！');R.burst(s.x,520,'#ff5e3b');row.crash=true
       if(s.life<=0)return R.finish(false,score(),'第二次碰垫，跑了 '+floor(s.meters/10)+' 米')
     }
     if(abs(dy)<38&&!row.found&&abs(s.x-lane(row.safe))<40){
       row.found=true;s.fish++;s.chain++;const bonus=10*min(5,s.chain-1);s.bonus+=bonus;R.audio('pick');R.burst(s.x,500,'#ffdc42');R.pop((s.chain>1?s.chain+' 连捡  ':'')+'+'+(50+bonus),s.x,445)
     }
     if(dy< -50){row.passed=true;if(!row.found)s.chain=0}
   }
   if(s.meters>=s.goal)R.finish(true,score()+100*s.life,'冲线成功，捡到 '+s.fish+' 条鱼干',1+(s.life===2?1:0)+(s.fish>=s.rows.length*.7?1:0))
 }
 function score(){return floor(s.meters/10)+s.fish*50+s.bonus}
 function select(i){i=clamp(i,0,2);if(i!==s.lane){s.lane=i;R.audio('whoosh')}}
 function control(kind,x,y,o){
   if(kind==='down'){s.drag=false;s.dragX=x}
   if(kind==='up'||kind==='move'){
     const dx=x-s.dragX
     if(!s.drag&&abs(dx)>=28){select(s.lane+Math.sign(dx));s.drag=true;s.dragX=x}
     else if(kind==='up'&&!s.drag)select(round((x-95)/100))
   }
 }
 function paint(){
   let d=s.meters,t=R.time
   box(0,0,390,760,R.level===2?'#17567a':'#4dc0cb')
   for(let j of [-1,1]){
     const x=j<0?0:345
     for(let i=0;i<29;i++)box(x+(i*13)%24,(d+i*28)%783,21,2,'#ffffff69')
     box(x+(j<0?18:0),0,27,760,'#ffc573')
   }
   box(41,0,308,760,'#30394e');box(53,0,284,760,'#48516a')
   for(let j=0;j<3;j++)for(let i=0;i<6;i++){
      const y=(d+i*153)%918-80
      for(const dir of [-1,1])line([lane(j)+dir*12,y+9,lane(j),y], '#acc8d439',5)
   }
   for(let i=0;i<14;i++){
     let y=(i*59+d)%826-59
     for(let x of [41,341]){box(x,y,8,59,white);box(x,y,8,29,'#ff7159')}
     for(let x of [145,245])box(x-2,y,4,30,'#fff8d8',2)
     for(let x of [82,107,182,207,282,307])box(x,y,3,60,'#272f491e')
   }
   for(let i=0;i<9;i++){palm(i%2?387:3,(i*116+d)%1044-60,.73,i%2?-.32:.32)}
   if(R.level===1){
     for(const x of [0,350]){
       box(x,0,40,760,'#394457');stripes(x+7,0,26,760,75,'#4d5f75')
       for(let i=0;i<7;i++){let y=(d+i*125)%875-85
         box(x+10,y,21,72,'#172633',6);box(x+15,y+6,11,60,'#9df8f7',4);box(x+17,y+10,4,52,white,2)
       }
     }
   }else if(R.level===2){
     for(let j=0;j<10;j++){
       const x=j%2?363:27,y=(d+j*108)%1080-95
       dot(x,y,22,'#ffe83438');dot(x,y,14,'#ffdc5266');dot(x,y,6,'#ffe5a6',white,2)
     }
   }
   for(const row of s.rows){
     const y=520-row.pos+d;if(y< -50||y>760)continue
     if(!row.found){dot(lane(row.safe),y,19,'#ffb71d',ink,2.5);dot(lane(row.safe),y,15,null,'#ffe275',2);fishbone(lane(row.safe),y,1.12,-.38)}
     if(!row.crash)for(const i of row.closed)block(lane(i),y,1)
   }
   if(R.level===2){alpha(.18,()=>box(0,0,390,760,'#191439'));path([s.x-22,489,s.x-80,224,s.x+80,224,s.x+22,489],grad(220,280,'#fff3a100','#ffffab4d'))}
   const fy=520-(s.goal-d)
   if(fy>-50){
    for(let i=0;i<20;i++)for(let y=0;y<2;y++)box(45+i*15,fy+y*15,15,15,(i+y)%2?ink:white)
    box(146,fy-31,98,30,'#ffdc63',10,ink,2);txt('终 点',195,fy-15,16,ink,900)
   }
   for(let j=0;j<4;j++){
     const y=550+(t*175+14*j)%52
     for(let i of [-1,1])oval(s.x+i*18,y,1.75,5,'#ffdf85a6')
   }
   if(!s.inv||floor(s.inv*10)%2===0)car(s.x,520,.88,t,clamp((lane(s.lane)-s.x)*.002,-.18,.18))
   if(R.elapsed<2.2&&s.lane===1&&abs(s.x-195)<2){arrow(95,520,PI,1.4,white);arrow(295,520,0,1.4,white)}
   R.hud(floor(d/10)+' / '+floor(s.goal/10)+' 米',s.fish+' 条鱼干',d/s.goal)
   R.tip(R.elapsed<3.4?'左滑、右滑，或点赛道':'避开软垫，捡金色鱼干','剩余机会  '+s.life+'    ·    得分  '+score())
   for(let i=0;i<2;i++)heart(211+i*21,43,8,s.life>i?'#ff655a':'#60667d')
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

startTT({"id":"01","slug":"dash","name":"海岛障碍赛","en":"反应  ·  左右滑动","type":"反应","verb":"左右滑动","tag":"带猫狗挑战玩具赛道","goal":"带猫狗跑完海岛玩具车赛道","how":"左右滑一格，或点目标赛道","tip":"收集金鱼干，碰两次软垫就得重来","bg":"#184951","paper":"#d7f8e8","accent":"#ffbb45","levels":["椰林赛场","灯带赛场","星光赛场"],"star":"不碰软垫，捡到七成鱼干"},make)
})();
