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
 const palette=['#ff735e','#56d4ff','#87e081','#c09aff'],rail='#233151',snow='#def9ff',gold='#ffcf45'
 const config=[
   [2,4,66,2.52],[2,6,82,1.92],[3,7,85,2.10],[4,9,92,1.80],[4,12,108,1.38]
 ]
 // Node -1 is the tunnel. Nodes 0..2 are switches. Nodes 3..6 are stations.
 function start(l){
   const [count,n,speed,gap]=config[l],rng=seeded(31819+l*1237+R.attempt*973)
   const nodes={[-1]:{x:195,y:121},0:{x:195,y:271,dir:0,branches:count===2?[3,4]:count===3?[1,5]:[1,2]}}
   if(count>2)nodes[1]={x:101,y:423,dir:1,branches:[3,4]}
   if(count>3)nodes[2]={x:289,y:423,dir:0,branches:[5,6]}
   const xs=count===2?[84,306]:count===3?[58,151,305]:[55,148,242,335]
   for(let i=0;i<count;i++)nodes[3+i]={x:xs[i],y:594}
   const orders=[count-1]
   while(orders.length<n){
     const j=orders.length
     let target=j<count?count-j-1:floor(rng()*count)
     if(target===orders[j-1]&&(rng()<.82||l===0))target=(target+1+floor(rng()*(count-1)))%count
     orders.push(target)
   }
   s={l,n,count,nodes,orders,speed,gap,cars:[],sent:0,served:0,arrived:0,lives:2,streak:0,score:0,
     next:0,flash:0,marker:-1,lastSwitch:-1,tween:0,done:0}
   dispatch()
 }
 function dispatch(){
   const target=s.orders[s.sent++]
   // y is the leading edge of the engine. Crossing the lever commits this car only.
   s.cars.push({target,from:-1,to:0,y:s.nodes[-1].y+21})
   s.next=s.gap
 }
 function control(kind,x,y){
   if(kind!=='down'||s.done)return
   for(let i=0;i<3;i++){
     const p=s.nodes[i]
     if(!p||hypot(x-p.x,y-p.y)>48)continue
     p.dir^=1;s.lastSwitch=i;s.tween=.29;R.audio('tap');R.burst(p.x,p.y,gold,7,62);return
   }
   R.say('点黄色道岔，切换金线的方向',.98)
 }
 function step(dt){
   s.tween=max(0,s.tween-dt);s.flash=max(0,s.flash-dt)
   if(s.done>0){
     if((s.done-=dt)<=0)R.finish(s.lives>0,s.score,'到站 '+s.served+' / '+s.n+' 辆   ·   走错 '+(2-s.lives)+' 辆',s.lives===2?3:2)
     return
   }
   s.next-=dt
   if(s.sent<s.n&&s.next<=0)dispatch()
   for(let i=s.cars.length-1;i>=0;i--){
     const car=s.cars[i],p=s.nodes[car.to]
     car.y+=s.speed*dt
     if(car.y<p.y)continue
     if(car.to<3){
       car.from=car.to;car.to=p.branches[p.dir]
     }else{
       const station=car.to-3,ok=station===car.target
       s.arrived++;s.marker=station;s.flash=.55;s.lastOK=ok;s.cars.splice(i,1)
       if(ok){
         s.served++;s.streak++;const gain=100+min(s.streak,8)*10
         s.score+=gain;R.pop('到站 +'+gain,p.x,555,gold);R.burst(p.x,573,palette[station],11,87);R.audio('pick')
       }else{s.streak=0;s.lives--;R.bump(4);R.pop('进错站了',p.x,555,'#ffac9c')}
       if(!s.lives||s.arrived>=s.n){s.done=.69;break}
     }
   }
 }
 function landscape(t,h){
   box(0,0,390,h,grad(0,h,'#101938','#28538a','#327290','#749abc'))
   for(let i=0;i<14;i++){
     curve([-50,90+6*i,90,10+6*i,156,240+4*i,447,41+i*7],i>9?'#a283fa25':'#62fbd026',8)
   }
   const rng=seeded(501)
   const moon=h>300?174:73
   dot(301,moon,20,'#eaffdf');dot(307,moon-6,19,'#32608a')
   for(let i=0;i<38;i++)star(rng()*390,rng()*h*.36,1.2+rng()*2.4,'#fffadbb5')
   for(let j=0;j<2;j++){
     const b=h*(j?.46:.38)
     for(let i=-1;i<=4;i++){
       const x=i*100+18*j,y=b-45-rng()*73
       path([x-92,b,x,y,x+90,b],j?'#355479':'#627fa3')
       path([x-30,mix(y,b,.327),x,y,x+30,mix(y,b,.335),x+5,mix(y,b,.24),x-5,mix(y,b,.33)],j?'#a9cfe0':'#d0eaf0')
     }
   }
   c.beginPath();c.moveTo(-10,h*.34);c.quadraticCurveTo(64,h*.23,200,h*.38);c.quadraticCurveTo(322,h*.45,400,h*.32);c.lineTo(400,h);c.lineTo(-10,h);c.closePath()
   put(grad(h*.28,h*.72,'#90bbd6','#b3d8ea','#5486ac'),'#d0f3ff',4)
   for(let j=0;j<2;j++)for(let i=0;i<7;i++)pine(j?386-rng()*38:6+rng()*35,h*(.36+.072*i),.55+rng()*.66)
   for(let i=0;i<62;i++){
     const x=(rng()*390+t*6)%390,y=(rng()*h+t*(7+i%27))%h
     dot(x,y,.7+rng()*1.5,'#e7ffffbb')
   }
 }
 function pine(x,y,k){
   at(x,y,0,k,()=>{
     box(-2,-13,4,13,rail,1);oval(0,0,18,4,'#4f719055')
     for(let j=0;j<3;j++){
       const r=19-3*j,h=-9-j*12
       path([-r,h,0,h-27,r,h],'#23516a',rail,1.3)
       path([-r+3,h-5,0,h-26,r-3,h-5,4,h-9,0,h-5,-4,h-8],snow)
     }
   })
 }
 function badge(x,y,k,i){
   at(x,y,0,k,()=>{
     dot(0,0,23,palette[i],rail,2.5);dot(0,0,19.1,null,'#ffffffad',1.3)
     if(i===0){star(0,0,15,rail,5,.53);star(0,0,10,'#fff0bd',5,.53)}
     if(i===1){path([0,-15,13,0,0,15,-13,0],white,rail,2.5);path([0,-9,7,0,0,9,-7,0],'#319ed6')}
     if(i===2){path([0,-14,-13,4,-5,2,-14,9,14,9,5,2,13,4],white,rail,2.2);line([0,9,0,13],rail,3)}
     if(i===3){dot(-1,0,13,rail);dot(4,-4,11,palette[i]);star(6,-2,7,white)}
   })
 }
 function cabin(x,y,k,id,lit=false){
   at(x,y,0,k,()=>{
     oval(0,25,43,11,'#44668978')
     box(-35,-3,70,34,palette[id],6,rail,2.4)
     box(-37,26,74,7,snow,3,rail,2)
     box(-14,3,28,25,'#253453',9);box(-9,7,18,19,lit?'#fff1a7':'#384060',5)
     for(const d of [-1,1]){
       box(d*24-6,6,12,13,'#ffdf87',3,rail,1.6);line([d*24,6,d*24,19],rail,1.4)
     }
     path([-43,1,-28,-20,28,-20,43,1],palette[id],rail,2.6)
     line([-42,-1,-28,-20,28,-20,42,-1],rail,9)
     line([-42,-1,-28,-20,28,-20,42,-1],snow,5)
     badge(0,-14,.88,id)
   })
 }
 function train(x,y,k,id,a,t){
   at(x,y,a,k,()=>{
     for(let j=0;j<3;j++){
       const u=(t*1.3+j/3)%1
       dot(sin(u*4)*7,-39-u*29,4+6*u,'#efffff70')
     }
     oval(3,-5,28,34,'#192e5145')
     for(let d of [-1,1])for(let j=0;j<2;j++)box(19*d-5,-25+30*j,10,18,'#30314b',3,rail,1.8)
     box(-19,-37,38,58,palette[id],11,rail,3)
     box(-20,-39,40,14,snow,6,rail,2.5);box(-14,-24,28,15,'#375776',5,rail,2)
     for(let d of [-1,1]){box(-4+d*7,-21,8,8,'#ffe899',2)}
     box(-21,0,42,19,'#fff7da',9,rail,2)
     for(let d of [-1,1])eye(d*10,9,2.5)
     curve([-4,11,0,15,4,11],rail,1.6)
     box(-19,18,38,6,'#dc6854',3,rail,2)
     at(0,-15,-a,1,()=>badge(0,0,.87,id))
   })
 }
 function route(start,end,y){
   const u=clamp((y-start.y)/(end.y-start.y),0,1)
   return [mix(start.x,end.x,u*u*(3-2*u)),y,-atan2((end.x-start.x)*6*u*(1-u),end.y-start.y)]
 }
 function track(a,b,on){
   const n=round((b.y-a.y)/14),pair=[[],[]],mid=[]
   for(let j=0;j<=n;j++){
     const [x,y,t]=route(a,b,mix(a.y,b.y,j/n)),u=cos(t),v=sin(t)
     line([x-14*u,y-14*v,x+14*u,y+14*v],'#4d5270',6)
     line([x-14*u,y-14*v-1,x+14*u,y+14*v-1],'#ac8490',3)
     pair[0].push(x-u*8,y-v*8);pair[1].push(x+u*8,y+v*8);mid.push(x,y)
   }
   for(const p of pair){line(p,rail,5);line(p,'#e0f4fc',1.5)}
   if(on){line(mid,'#90623e',8);line(mid,gold,5)}
 }
 function lever(x,y,dir,tween=0){
   at(x,y,0,1+tween*.4,()=>{
     dot(0,4,30,rail);dot(0,0,30,gold,rail,2.6);dot(0,0,25,null,'#fff5ac',2)
     arrow(0,0,dir?PI/4:PI*3/4,1.42,rail)
   })
 }
 function paint(){
   const {l,n,nodes,count,orders,sent,cars,served}=s,t=R.time
   landscape(t,760)
   for(let i=0;i<count;i++){
     const p=nodes[i+3]
     oval(p.x,617,59,28,'#d6f0f9')
   }
   for(const id of [0,1,2]){
     const p=nodes[id];if(p)for(let j=0;j<2;j++)track(p,nodes[p.branches[j]],j===p.dir)
   }
   track(nodes[-1],nodes[0],true)
   box(155,92,80,57,rail,23,'#132e4c',3);box(162,100,66,45,'#171933',18,'#121831',2)
   line([150,125,160,98,229,98,240,125],rail,14);line([150,125,160,98,229,98,240,125],snow,8)
   box(16,98,112,49,'#172345dc',19)
   txt('容错',46,123,14,snow)
   for(let j=0;j<2;j++)heart(81+j*26,123,9,j<s.lives?'#ff7c77':'#647090')
   box(265,98,109,49,'#172345dc',19)
   txt('下辆',296,123,14,snow)
   if(sent<n)badge(345,122,.81,orders[sent]);else txt('末班',345,123,13,gold)
   for(let j=0;j<3;j++){
     const p=nodes[j]
     if(p)lever(p.x,p.y,p.dir,s.lastSwitch===j?s.tween:0)
   }
   if(sent===1&&s.lastSwitch===-1&&cars.length&&cars[0].to===0){
     dot(195,271,36+3*sin(6*t),null,'#fff7b4',4)
     box(238,244,129,35,rail,16);txt('点这里换轨',303,262,15,white,800)
     path([239,254,228,265,244,270],rail)
   }
   for(let j=0;j<count;j++){
     const p=nodes[j+3],lit=s.marker===j&&s.flash>0
     if(lit)oval(p.x,603,46,51,s.lastOK?'#fff3a0':'#e26e74')
     cabin(p.x,607,1,j,lit)
   }
   for(const car of cars){
     const [x,y,angle]=route(nodes[car.from],nodes[car.to],car.y)
     train(x+21*sin(angle),y-21*cos(angle),.92,car.target,angle,t)
   }
   R.hud('第 '+(l+1)+' 关   ·   '+served+' / '+n+' 辆','得分 '+s.score,s.arrived/n)
   R.tip('点黄色道岔，送到同图案的车站',count===2?'金线是当前路线   ·   走错两辆就结束':'车头过岔即可换向   ·   走错两辆就结束')
 }
 function poster(t){
   landscape(t,280)
   const fork={x:196,y:97}
   track({x:196,y:-18},fork,true);track(fork,{x:82,y:250},false);track(fork,{x:314,y:250},true)
   lever(196,97,1);cabin(82,228,1.44,0,true);cabin(318,231,1.32,1)
   train(262+sin(t*2)*5,155+4*sin(t*2),1.65,1,-.58,t)
   badge(93,99,1.37,0);star(46,75,10,white);star(334,61,8,gold)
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

startTT({"id":"15","slug":"rail","name":"极光调度站","en":"调度  ·  点击道岔","type":"调度","verb":"点击道岔","tag":"给每辆小火车指对路","goal":"让小火车抵达图案相同的车站","how":"点击黄色道岔，切换下一段轨道","tip":"车头过岔后就能换，金线标出当前路线","star":"所有列车都进对站","bg":"#18365a","paper":"#d8f3ff","accent":"#ffcd58","levels":["站前","双线","班车","三岔口","极光夜班"]},make)
})();
