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
 let rng
 function fish(x,y,r,type,dir,t,ring=0){
   const main=['#ffc13e','#5acae3','#b997ff','#ff6278','#6279b5'][type],shade=['#ed6930','#208eae','#6c55ab','#bd3659','#344879'][type]
   if(ring)dot(x,y,r*1.21,null,ring>0?'#8bffd6b0':'#ff6273',ring>0?1.8:2.6)
   at(x,y,.06*sin(t*4+x*.01),r/23,()=>{
     if(dir<0)c.scale(-1,1)
     at(-19,0,.3*sin(t*9+y),1,()=>{
       path([7,0,-13,-15,-11,-1,-14,15],shade,ink,2)
       line([-10,-9,1,0,-11,10],main,2)
     })
     if(type===4)path([-11,-13,-8,-32,9,-13],shade,ink,2)
     else path([-16,-11,-12,-22,2,-23,13,-11],shade,ink,2)
     oval(1,0,25,18,main,ink,2.2)
     curve([-21,5,-4,13,21,6,25,2],null,0,'#fff7d8')
     curve([-21,5,-11,22,16,23,25,2],null,0,'#fff5d7')
     if(type<3){curve([-4,-15,-10,0,-2,14],white,5);curve([-16,-11,-20,1,-14,9],white,3)}
     else for(let i=0;i<4;i++)dot(-11+7*(i%2),-9+floor(i/2)*7,2.2,'#ffe4ab')
     at(-8,2,.3*sin(t*7),1,()=>oval(0,0,8,4,shade,ink,1.3))
     dot(12,-4,8.2,white,ink,1.8);eye(14,-3,4.6)
     if(type>=3){line([7,-12,21,-9],ink,2.3);path([12,6,24,4,18,11],white,ink,1.5)}
     else {curve([13,6,18,10,23,4],ink,1.7);oval(9,5,3,1.8,'#ff8465')}
   })
 }
 function kelp(x,y,k,t,col){at(x,y,0,k,()=>{
   for(let i=-2;i<=2;i++){
     let h=57+cos(i*8)*29,w=i*14+10*sin(t*1.6+i*.6)
     curve([0,0,w,-20,w-14,-43,w,-h],col,6)
     for(let j=0;j<3;j++)at(w*(j+1)/4,-h*(j+1)/4,-.9+j%2*1.8,1,()=>oval(0,-6,5,13,col))
   }
 })}
 function sea(t,h){
   box(0,0,390,h,grad(0,h,'#239fc0','#145891','#112955','#121747'))
   for(let i=0;i<8;i++){const x=i*76+31*sin(t*.42+i);path([x,-1,x+35,-1,x-85,h*.75,x-194,h*.75],grad(0,h*.75,'#82f6fe50','#82f6fe00'))}
   for(let i=0;i<16;i++)oval(i*27,0,24,14+3*sin(i+t*2),'#51d7d8')
   if(h>300&&R.level){
     const deep=R.level===2
     box(0,0,390,h,grad(0,h,deep?'#24166648':'#0a6a7641',deep?'#311553b3':'#113b859f'))
     for(let i=0;i<(deep?6:3);i++){
       const x=(i*161+t*8)%480-45,y=175+((i*167+sin(t+i)*23)%372)
       alpha(.33,()=>at(x,y,.04*sin(t+i),.6+(i%3)*.15,()=>{
         for(let j=-2;j<=2;j++)curve([j*8,3,j*8+sin(t*2)*14,30,j*8-12,42,j*7+8*cos(t),61],deep?'#f289ff':'#77f6ec',2)
         oval(0,-4,31,22,deep?'#d785f5':'#61c9d9')
         arc(2,-2,17,PI,4.7,'#fff8ff',3)
       }))
     }
   }
   for(let i=0;i<54;i++){
     const x=(i*97+12*sin(i+t*.5))%402,y=h-(i*93+t*(7+i%18))%(h+20),r=1+i%6
     dot(x,y,r,null,'#9cedf355',1.1);dot(x-r*.3,y-r*.3,r*.22,'#baffffaa')
   }
   for(let i=0;i<8;i++){
     let x=(i*69)%420
     kelp(x,h-30,.8+i%3*.3,t+i,'#214e70')
     oval(x,h-8,60,42+sin(i*3)*24,'#16395d')
     if(i%3===0)kelp(x,h,.95,t+i,'#287a86')
   }
 }
 function poster(t){
   sea(t,280);fish(301,76,43,4,-1,t)
   fish(135,143+sin(t*2)*8,86,0,1,t)
   fish(275,152,22,1,-1,t,1);fish(328,189,16,2,-1,t,1)
   kelp(33,289,1.18,t,'#e97385');kelp(372,302,1.2,t,'#46bda8')
   star(77,60,12,'#fff5b3');star(242,126,9,white)
 }
 function add(oneBig=false,initial=false){
   let p=s.p,x,y,r,i
   const type=oneBig?(rng()<.58?3:4):(rng()<.6?1:2)
   r=type===3?22+5*rng():type===4?33+8*rng():7+rng()*5
   let dir=rng()<.5?1:-1
   for(i=0;i<60;i++){
     y=120+r+rng()*(518-2*r)
     x=initial?40+rng()*310:dir===1?-r:390+r
     if(hypot(x-p.x,y-p.y)>r+p.r+66&&!s.fish.some(a=>hypot(x-a.x,y-a.y)<r+a.r+8))break
   }
   s.fish.push({x,y,r,type,dir,speed:(oneBig?36:22)+rng()*24+R.level*9,phase:rng()*6})
 }
 function start(l){
   rng=seeded(4751+R.attempt*19+217*l)
   s={p:{x:195,y:401,r:15,dir:1,vx:0,vy:0},fish:[],limit:[34,37,42][l],goal:[9,14,19][l],eaten:0,life:3,inv:1,joy:null,bubbles:[],big:0}
   for(let i=0;i<2+l;i++)add(true,true)
   for(let i=0;i<11;i++)add(false,true)
 }
 function control(kind,x,y){
   if(kind==='down')s.joy={x,y,dx:0,dy:0}
   if(kind==='up'||kind==='cancel'){s.joy=null;return}
   const j=s.joy;if(!j)return
   j.dx=x-j.x;j.dy=y-j.y
   const d=hypot(j.dx,j.dy)
   if(d>46){j.dx*=46/d;j.dy*=46/d;j.x=x-j.dx;j.y=y-j.dy}
 }
 function step(dt){
   let p=s.p,j=s.joy,t=R.elapsed
   s.inv=max(0,s.inv-dt)
   p.vx=mix(p.vx,j?j.dx*4.75:0,dt*16);p.vy=mix(p.vy,j?j.dy*4.75:0,dt*16)
   if(abs(p.vx)>10)p.dir=Math.sign(p.vx)
   p.x=clamp(p.x+p.vx*dt,p.r,390-p.r);p.y=clamp(p.y+p.vy*dt,91+p.r,668-p.r)
   if(hypot(p.vx,p.vy)>45&&(!s.bubbles.length||s.bubbles[s.bubbles.length-1].age>.07))s.bubbles.push({x:p.x-p.dir*p.r,y:p.y,age:0})
   for(const b of s.bubbles){b.age+=dt;b.y-=dt*19}
   s.bubbles=s.bubbles.filter(b=>b.age<.6)
   for(const q of s.fish){
     q.x+=q.dir*q.speed*dt;q.y=clamp(q.y+sin(q.phase+t*1.9)*dt*24,101+q.r,655-q.r)
     if(q.dir===1&&q.x>390+q.r||q.dir===-1&&q.x< -q.r){q.dir*=-1;q.y=130+rng()*465}
     if(hypot(q.x-p.x,q.y-p.y)>(p.r+q.r)*.82)continue
     if(q.r<p.r){
       q.gone=true;s.eaten++;if(q.type>2)s.big++
       R.audio('pick');R.burst(q.x,q.y,'#83f6cf',11);p.r=15+s.eaten*1.45
       if(s.eaten%4===0||q.type>2)R.pop(q.type>2?'大鱼也来啦':'队伍壮大啦',p.x,p.y-47)
       if(s.eaten>=s.goal)return R.finish(true,s.eaten*100+s.big*100+floor((s.limit-t)*20),'集结完成，招来 '+s.big+' 条大鱼',s.life)
     }else if(!s.inv){
       s.life--;s.inv=1.8;q.dir=q.x>p.x?1:-1;R.bump(5);R.pop('当心大鱼',p.x,p.y-46)
       if(!s.life)return R.finish(false,s.eaten*100,'暂时散队，已邀请 '+s.eaten+' 条')
     }
   }
   s.fish=s.fish.filter(q=>!q.gone)
   while(s.fish.length<13+R.level)add(s.fish.filter(q=>q.type>2).length<2+R.level)
   if(t>=s.limit)R.finish(false,s.eaten*100,'潮汐退了，还差 '+(s.goal-s.eaten)+' 条')
 }
 function paint(){
   sea(R.time,760)
   kelp(9,716,1.3,R.time,'#bd6593');kelp(380,711,1.18,R.time+.7,'#2c949e')
   kelp(21,690,.86,R.time+.4,'#de847a');kelp(359,715,.9,R.time,'#327ba4')
   const p=s.p,j=s.joy
   for(let b of s.bubbles)dot(b.x,b.y,6-b.age*7,null,'#b6ffff',1.6)
   for(let q of s.fish){
     fish(q.x,q.y,q.r,q.type,q.dir,R.time,q.r<p.r?1:-1)
     if(q.r>=p.r&&hypot(q.x-p.x,q.y-p.y)<p.r+q.r+120){
       dot(q.x,q.y-q.r*1.23,9,'#e24660',white,1.5);txt('!',q.x,q.y-q.r*1.23,13,white)
     }
   }
   if(s.inv)dot(p.x,p.y,p.r*1.45,'#98eafe24','#ffe594',2.6)
   // 每次集结让一条小伙伴出现在游动轨迹后，留出手指和碰撞判断的空间。
   for(let j=Math.min(s.eaten,4);j>0;j--){
    const ax=p.x-p.dir*(p.r+10+j*11),ay=p.y+Math.sin(R.time*5-j*.97)*9+j*4
    dot(ax,ay,8,'#0b264a65','#a3f5ff77',1)
    fish(ax,ay,5.8,1+(j%2),p.dir,R.time)
   }
   fish(p.x,p.y,p.r,0,p.dir,R.time)
   path([p.x-6,p.y-p.r-15,p.x+6,p.y-p.r-15,p.x,p.y-p.r-8],'#ffe85e',ink,1)
   if(j)alpha(.53,()=>{dot(j.x,j.y,42,'#1c354c88',white,2);dot(j.x+j.dx,j.y+j.dy,17,white)})
   if(R.elapsed<2&&!j){box(108,297,174,39,'#0b1f4abc',16);txt('拖动，找绿圈伙伴',195,317,15,white)}
   R.hud('集结 '+s.eaten+' / '+s.goal,max(0,s.limit-R.elapsed).toFixed(1)+' 秒',s.eaten/s.goal)
   for(let i=0;i<3;i++)heart(190+i*21,43,8,i<s.life?'#ff6278':'#555772')
   R.tip('任意处拖动游泳，松手停下','绿圈能邀请，红圈先避开，长大再来')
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

startTT({"id":"07","slug":"reef","name":"珊瑚湾集结号","en":"探索  ·  拖动游泳","type":"探索","verb":"拖动游泳","tag":"邀请伙伴，组成鱼群","goal":"在退潮前集齐鱼群伙伴","how":"按住任意位置，往想游的方向拖","tip":"绿圈能邀请，先避开红圈，长大再来","bg":"#092c54","paper":"#d1fcfa","accent":"#70f0cd","levels":["浅滩","暗礁","海沟"],"star":"保住三颗心"},make)
})();
