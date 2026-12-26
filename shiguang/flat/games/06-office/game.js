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
 function worker(x,y,k,run,t,panic=false){
   at(x,y,run?.1:0,k,()=>{
    const wave=run?sin(t*16):0
    for(let d of [-1,1]){
      const x0=d*wave*21,y0=29-abs(wave)*5
      line([d*5,-4,x0*1.1,13,x0,y0],'#262b4a',10);box(x0-5,y0-5,19,10,'#f5684e',4,ink,2)
    }
    box(-16,-40,34,40,white,10,ink,2.5)
    path([10,-38,3,-20,9,-9,14,-20],'#f65d42',ink,1)
    line([-1,-29,-wave*20,-18,-wave*23+3,-10],ink,13)
    line([-1,-29,-wave*20,-18,-wave*23+3,-10],white,8)
    dot(-wave*23+3,-8,5,'#ffcf9f',ink,2)
    box(-22,-80,48,46,'#ffd5a9',17,ink,3)
    dot(-20,-53,6,'#ffc48d',ink,2)
    path([-22,-57,-27,-77,-19,-84,-22,-91,-7,-87,12,-91,28,-80,29,-72,8,-70,3,-64,0,-71,-12,-68,-13,-56],'#4b3743',ink,3)
    box(-6,-64,13,13,white,5,ink,2.5);box(12,-64,13,13,white,5,ink,2.5)
    line([-15,-63,-6,-60,25,-60],ink,2)
    eye(3,-57,2);eye(21,-57,2);if(panic)oval(11,-45,4,5,ink);else line([8,-46,16,-46],ink,1.8)
    if(run){path([-27,-66,-31,-52,-37,-56],'#8bdef8',ink,1)}
   })
 }
 function chief(x,y,k,state,t){at(x,y+.8*sin(t*4),0,k,()=>{
   box(-46,0,92,53,'#3b436a',17,ink,3)
   path([-21,1,0,41,18,2],white);path([-6,7,4,7,8,29,0,35,-6,29],'#ec504e')
   box(-34,-54,67,66,'#ffba83',21,ink,3)
   path([-34,-21,-43,-44,-31,-56,-32,-64,-12,-59,24,-61,41,-48,31,-24,26,-42,-25,-42,-26,-22],'#4a3a4b',ink,3)
   for(let d of [-1,1]){
     box(d*16-13,-33,26,16,state===2?'#ff6047':'#3b4861',5,ink,3)
     line([d*5,-35,d*27,-40],ink,4);line([d*17-3,-28,d*17+3,-28],white,2)
     oval(d*8,-6,10,5,ink)
   }
   line([-5,-30,5,-30],ink,3)
   if(state===0){box(-49,-10,29,50,'#7499b1',5,ink,3);dot(-36,-1,4,ink);oval(-41,25,12,8,'#ffd69f',ink,2)}
   else{at(-45,-46,-.22,1,()=>{box(-5,-19,11,25,state===2?'#fa503d':'#ffcf42',4,ink,2);dot(0,14,5,'#ffbf3e',ink,2)})}
 })}
 function building(t,pos=0){
   box(0,0,390,760,grad(0,560,'#373865','#a86d97','#efb579'))
   dot(76,201,48,'#ffe3a2')
   for(let j=0;j<26;j++){
     let x=((j*26-pos*.1%676+676)%676)-32,h=77+sin(j*30)**2*162
     box(x,409-h,24,h,j%2?'#695078':'#524969')
     for(let i=0;i<4;i++)box(x+4+(j*i%2)*9,416-h+i*16,7,8,(j+i)%3?'#f6bb73':'#a98895')
   }
   for(let i=0;i<6;i++)box((i*104-pos*.45%624+624)%624-12,0,10,410,'#273254')
   box(0,398,390,55,'#354065');box(0,408,390,10,'#59618a')
   box(0,448,390,312,'#cd9577')
   for(let i=0;i<10;i++)box(0,449+i*34,390,2,'#a47970')
   for(let i=0;i<7;i++)box((74*i-pos%518+518)%518,456,2,212,'#a47970')
 }
 function poster(t){
   building(t);chief(303,131,1.5,2,t)
   box(0,205,390,75,'#423657');path([273,93,28,184,184,259],'#ff625570')
   for(let i=0;i<5;i++)line([i*14,151+i*17,72+i*7,151+i*17],'#ffe5ac',4)
   worker(132,206+sin(t*10)*4,1.85,true,t,true)
   at(61,76,-.2,1,()=>{box(-47,-21,94,43,white,6,ink,3);txt('18:00',0,1,24,'#b8273d',900)})
   for(let i=0;i<3;i++)at(232+45*i,221+20*sin(t+i),.34+i,1,()=>{box(-18,-13,36,25,white,2,ink,1.5);line([-12,-6,11,-6],muted,2);line([-12,0,7,0],muted,2)})
 }
 let rng
 function period(st){return [1.77+rng()*.85-.18*R.level,.76-R.level*.095,.98+.75*rng()][st]}
 function start(l){
   rng=seeded(446+R.attempt*47+l*105)
   s={state:0,time:2.5,held:false,x:0,limit:[22,24,25][l],goal:[1110,1420,1750][l],hits:0,lock:0,run:0,lastHide:-100,bonus:0}
 }
 function control(kind){
   if(kind==='down'){s.held=true;R.audio('tap')}
   if(kind==='up'||kind==='cancel'){
     if(kind==='up'&&s.held&&s.state===1)s.lastHide=R.elapsed
     s.held=false
   }
 }
 function step(dt){
   s.time-=dt;s.lock=max(0,s.lock-dt)
   if(s.time<=0){s.state=(s.state+1)%3;s.time=period(s.state);R.audio(['pick','tap','whoosh'][s.state])
     if(s.state===2&&!s.held&&R.elapsed-s.lastHide<.42){
       s.bonus+=80;R.pop('压线躲好 +80',106,442,'#ffda73');R.burst(106,462,'#ffc838',9)
     }
   }
   if(s.state===2&&s.held&&s.lock===0){
     s.hits++;s.x=max(0,s.x-74);s.held=false;s.lock=1.04;R.bump()
     if(s.hits>=2)return R.finish(false,round(s.x*.5),'被发现两次，再试一趟吧')
     R.say('被发现了！再被抓到就出局',1.4)
   }
   s.run=mix(s.run,s.held&&s.lock===0?1:0,dt*20)
   if(s.held&&!s.lock)s.x+=dt*(130+R.level*21)
   if(s.x>=s.goal)return R.finish(true,s.goal+round(80*(s.limit-R.elapsed))-200*s.hits+s.bonus,'准点打卡！提前 '+(s.limit-R.elapsed).toFixed(1)+' 秒',s.hits?1:s.limit-R.elapsed>3?3:2)
   if(R.elapsed>=s.limit)R.finish(false,round(s.x*.5),'门禁关闭，还差 '+Math.ceil((s.goal-s.x)/10)+' 米')
 }
 function paint(){
   const t=R.time,st=s.state,signal=['#8cf297','#ffcd4c','#ff6058'][st],delta=s.goal-s.x
   building(t,s.x)
   box(15,133,189,75,'#242441',18,ink,3)
   for(let i=0;i<3;i++){dot(51+i*58,171,21,i===st?signal:'#42435d',ink,3);if(i===st)dot(44+i*58,164,6,'#ffffffa9')}
   box(15,221,189,49,white,11,ink,2)
   txt(['按住快跑！','快松手！','松手躲好'][st],110,246,21,ink,850)
   if(st===1){
     alpha(.24+.18*sin(t*23),()=>box(0,0,390,760,'#ffda54'))
     box(30,273,157,8,ink,4);box(33,275,151*min(1,s.time/(.76-R.level*.095)),4,'#ffc51c',2)
   }
   chief(300,265,1.61,st,t)
   box(230,327,160,34,'#54658b',4,ink,3);box(250,334,126,19,'#eee4cf',3);txt('值班裁判',313,344,13)
   if(st===2){path([277,224,-74,520,186,596],grad(230,347,'#ff483188','#ff4d2533'));line([275,224,188,592],'#ff563c',3)}
   if(delta<274){
     box(90+delta,369,96,194,'#3ca980',9,ink,4);box(101+delta,383,73,167,'#1c595a',6)
     box(99+delta,342,81,35,white,4,ink,2);txt('出口',139+delta,360,18,'#17806d')
     arrow(132+delta,465,0,1.55,white)
   }
   const py=509+(1-s.run)*(st===2?101:54)+sin(t*19)*s.run*4
   oval(106,558,47,10,'#56395369')
   worker(106,py,1.16,s.run>.3,t,st!==0)
   for(let i=0;i<5;i++){
     let x=(i*139-s.x%695+695)%695-139
     if(x>64+delta)continue
     box(x,531,142,98,'#55638b',6,ink,2);box(x+6,541,130,70,'#909ab5',4,ink,2)
     box(x,523,143,12,'#fcd5a2',3,ink,2)
     box(x+30,549,68,13,'#697b99',4)
     const variant=Math.round((x+s.x)/139)%3
     if(abs(x)>49){
       if(variant===1){
         for(let j=0;j<4;j++){
           box(x+78+j%2*3,514-j*7,51,9,j%2?'#dc7473':'#77ced6',2,ink,1.7)
           box(x+83+j%2*3,516-j*7,45,4,white)
         }
       }else if(variant===2){
         for(let j=-1;j<=1;j++)at(x+103+j*6,496,.49*j,1,()=>oval(0,-11,6,16,'#97bd65',ink,2))
         box(x+90,497,28,26,'#ff896d',5,ink,2);box(x+86,495,36,7,'#f6bf69',3,ink,2)
       }else{
         box(x+93,486,27,35,'#f8a745',5,ink,2);line([x+105,485,x+109,465],ink,4)
         box(x+90,485,32,6,white,3,ink,2)
       }
     }
   }
   if(s.run>.45){
     for(let i=0;i<4;i++){let dx=(s.x+i*17)%68;line([max(4,57-dx),456+i*16,max(17,74-dx),456+i*16],white,2)}
   }
   if(s.run<.2&&s.lock<=0){box(35,567,139,41,'#26344d',10);txt('已躲好',104,588,16,'#9af6be')}
   R.hud('剩 '+Math.ceil(delta/10)+' 米',max(0,s.limit-R.elapsed).toFixed(1)+' 秒',s.x/s.goal,signal)
   for(let i=0;i<2;i++)heart(201+i*20,43,8,i<s.hits?'#63617a':'#ff6e62')
   R.tip(s.lock?'嘘…等裁判转身':s.held?'松开立刻躲好':'按住屏幕前进','绿灯走，黄灯松，红灯别动')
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

startTT({"id":"06","slug":"office","name":"准点下班吧","en":"反应  ·  按住与松开","type":"反应","verb":"按住与松开","tag":"绿灯跑，红灯藏","goal":"办公室游戏日，赶在计时结束前打卡","how":"按住前进，松开躲到桌下","tip":"黄灯预警，红色视线内记得藏好","bg":"#243258","paper":"#e4efff","accent":"#ffcf57","levels":["打卡","巡楼","突击"],"star":"不被抓到，提前 3 秒以上"},make)
})();
