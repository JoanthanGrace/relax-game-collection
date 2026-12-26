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
 const skies=[['#5faff4','#fff4ce','#76cdeb'],['#4d9dbd','#bcf8ef','#65bec1'],['#ed7993','#ffe2a2','#bda1cf'],['#486dae','#bfe7fa','#648ec3'],['#222554','#776aba','#434c9b']]
 const cap=420
 function start(l){
   const rng=seeded(41839+l*911+R.attempt*2053),n=[4,5,6,7,9][l]
   const islands=[{x:-68,z:0,r:68}]
   for(let i=1;i<=n;i++){
     const x=(i%2?1:-1)*(46+rng()*58),z=islands[i-1].z+142+rng()*(96+12*l)
     islands.push({x,z,r:58-5*l-rng()*4})
   }
   s={l,n,islands,i:0,phase:'ready',power:0,lives:2,perfect:0,combo:0,score:0,speed:[265,299,331,367,397][l],timer:0}
   ready()
 }
 function ready(){
   const a=s.islands[s.i],b=s.islands[s.i+1]
   s.a=a;s.b=b;s.target=hypot(b.x-a.x,b.z-a.z)
   s.safe=b.r*.97;s.gold=s.safe*.43;s.power=s.timer=0;s.phase='ready'
 }
 function control(kind){
   if(kind==='cancel'&&s.phase==='hold'){ready();return}
   if(kind==='down'&&s.phase==='ready'){s.phase='hold';s.timer=0;R.audio('tap')}
   if(kind==='up'&&s.phase==='hold'){
     s.phase='flight';s.timer=0;s.duration=.43+s.power/1080
     s.error=s.power-s.target;s.ok=abs(s.error)<=s.safe;R.audio('whoosh')
   }
 }
 function step(dt){
   s.timer+=dt
   if(s.phase==='hold')s.power=cap-abs((s.timer*s.speed)%(cap*2)-cap)
   if(s.phase==='flight'&&s.timer>=s.duration){
     s.timer=0
     if(s.ok){
       const gold=abs(s.error)<=s.gold
       s.combo=gold?s.combo+1:0;s.perfect+=gold?1:0
       const gain=gold?190+10*s.combo:100
       s.score+=gain
       R.burst(195+s.b.x,492,gold?'#ffe15c':'#74f3c0',17,128);R.audio(gold?'pick':'drop')
       R.pop((gold?(s.combo>1?'连中 ×'+s.combo:'正中岛心'):'稳稳落地')+' +'+gain,195+s.b.x,409,gold?'#ffe667':white)
       if(s.i+1===s.n)s.phase='arrived'
       else{s.i++;ready()}
     }else{s.lives--;s.combo=0;s.phase='fall';R.bump(3);R.say(s.error>0?'跳远了！下次早点松手':'差一点！再多按一会儿',1.1)}
   }
   if(s.phase==='fall'&&s.timer>.61){
     if(!s.lives)R.finish(false,s.score,'送达 '+s.i+' / '+s.n+' 岛   ·   命中岛心 '+s.perfect+' 次')
     else ready()
   }
   if(s.phase==='arrived'&&s.timer>.75)R.finish(true,s.score,'送达 '+s.n+' 岛   ·   正中 '+s.perfect+' 次',1+(s.lives===2?1:0)+(s.perfect*2>=s.n?1:0))
 }
 function sky(t,l,h,offset=0){
   const q=skies[l],night=l===4
   box(0,0,390,h,grad(0,h,...q))
   const cy=h*.27
   dot(298,cy,65,'#fff7ce26');dot(298,cy,48,'#fffacb44');dot(298,cy,35,night?'#f2f7ff':'#fff4ae')
   const rng=seeded(33)
   if(night)for(let i=0;i<47;i++)star(rng()*390,rng()*h*.58,2+rng()*2,'#e9ffff')
   for(let j=0;j<2;j++){
     const base=h*(.56+j*.17)
     const ridge=[-120,h]
     for(let i=-1;i<=6;i++){
       const x=83*i-offset*(.08+.07*j),y=base-12-rng()*h*.20
       ridge.push(x-42,base+8,x,y,x+42,base+8)
       if(!j)path([x-13,y+(base+8-y)*.31,x,y,x+13,y+(base+8-y)*.31,x+4,y+9,x-4,y+13],'#ffffffa0')
     }
     path(ridge.concat([540,h]),j?'#45659836':'#455caa27')
   }
   for(let i=0;i<12;i++){
     const x=(60+528*rng()+t*(5+i%5)*.72-offset*.16)%540-75
     at(x,h*(.20+rng()*.75),0,.6+rng()*1.18,()=>{
       c.beginPath();c.moveTo(-36,7)
       c.bezierCurveTo(-52,6,-46,-12,-29,-10);c.bezierCurveTo(-26,-25,-14,-21,-10,-19)
       c.bezierCurveTo(-2,-41,24,-35,21,-14);c.bezierCurveTo(43,-18,45,7,31,7);c.closePath();put(night?'#efeaff32':'#fffdf2bd')
     })
   }
   for(let j=0;j<3;j++){
     const x=(t*12+j*23+80)%490-35,y=h*.24-j%2*14
     curve([x-7,y-3+sin(t*5+j)*2,x-2,y-4,x,y+1],'#284575aa',1.8)
     curve([x,y+1,x+2,y-5,x+7,y-3+sin(t*5+j)*2],'#284575aa',1.8)
   }
 }
 function postbox(x,y,k){
   at(x,y,0,k,()=>{
     box(-4,-27,8,28,'#c28047',2,ink,1.8)
     box(-17,-42,33,24,'#ff6958',7,ink,2);box(-17,-42,24,24,'#fd4e48',7,ink,1.6)
     line([-11,-31,1,-31],ink,3);path([11,-32,11,-53,24,-49,11,-44],'#ffce56',ink,1.7)
   })
 }
 function island(x,y,r,n,target,final,t){
   at(x,y,0,r/65,()=>{
     const xs=[-64,-47,-16,15,43,64],ys=[2,17,26,26,18,1]
     for(let i=0;i<5;i++){
       const x1=xs[i],x2=xs[i+1],h1=ys[i],h2=ys[i+1],b1=65-abs(x1)*.5,b2=65-abs(x2)*.5
       path([x1,h1,x2,h2,x2*.63,b2,x1*.63,b1],['#9270ae','#835898','#724785','#554475','#4a3e71'][i])
       path([x1*.63,b1-1,x2*.63,b2-1,4,81],['#805591','#513b74','#664683','#44315f','#634476'][i])
       path([x1,h1-3,x2,h2-3,x2*.95,h2+9,x1*.95,h1+9],i<3?'#379678':'#19676a')
     }
     oval(0,0,65,27,'#acdf64','#30526a',2.7);oval(-2,-2,61,23,'#d2ef82')
     for(let i=0;i<7;i++){const z=(n*7+i*29)%88-44;dot(z,-17+(i%3)*3,2,'#78bd66')}
     if(target){oval(0,0,46+sin(5*t)*3,19+sin(5*t), '#72dfaa',white,3.4);oval(0,0,23,10,'#ffb72f','#fff4b8',4);star(0,0,6,white)}
     if(final)postbox(43,-9,.95)
     else{
       const a=n%2?-1:1
       for(let i=0;i<3;i++){dot(a*(42+i*6),-10-i%2*6,8-i,'#389873');dot(a*(41+i*6),-13-i%2*6,5-i,'#6ccc65')}
       dot(a*47,-16,2.6,'#ff6968')
     }
     for(let i=0;i<4;i++){const a=i*8-43;dot(a,11+i*2,2.2,i%2?white:'#ffae38')}
     path([25,31,26,53,31,46,35,29],'#339065');path([17,33,17,42,22,38,23,31],'#55b975')
   })
 }
 function bunny(x,y,k,t,press,air,dir){
   at(x,y,dir*air*.13,k,()=>{
     c.scale(dir*(1+press*.17),1-press*.26)
     const brown='#42334a',orange='#ff6a44'
     dot(-18,-15,7,white,brown,1.8)
     path([-9,-33,-33,-29+sin(9*t)*3,-42-air*7,-36,-38,-24,-11,-21],orange,brown,2)
     box(-14,-33,30,30,'#3b93d9',10,brown,2.3)
     for(let d of [-1,1])at(d*9,-4,d*.15+air*d*.35,1,()=>oval(0,-air*2,8,5,white,brown,2))
     for(let d of [-1,1])at(d*9,-56,d*.16-(.07+air*.3)+sin(t*4)*.09,1,()=>{
       oval(0,-10,7,19,white,brown,2.2);oval(0,-12,3.6,12,'#ffaba7')
     })
     box(-17,-35,35,9,orange,4,brown,2)
     oval(0,-46,23,18,white,brown,2.3)
     for(let d of [-1,1]){
       if(press>.78)curve([d*9-3,-45,d*9,-49,d*9+3,-45],brown,2.1)
       else eye(d*9+2,-46,2.8,brown)
       oval(d*15,-41,4,2.5,'#ffaaa4')
     }
     path([0,-43,5,-43,2,-40],brown);curve([-2,-39,2,-35,6,-39],brown,1.4)
     at(-6,-62,-.14,1,()=>{
       box(-14,-7,28,11,'#3c97de',5,brown,2);box(-11,0,31,5,'#2675ae',3,brown,1.8)
       path([-5,-5,6,-5,0,-1],'#fff199')
     })
     at(10,-17,-.08,1,()=>{
       box(-12,-9,24,18,'#efb96a',3,brown,1.9);box(-2,-8,5,16,'#fc8053');line([-10,-2,11,-2],brown,1.2)
       oval(-13,1,4,6,white,brown,1.6);oval(12,1,4,6,white,brown,1.6)
     })
   })
 }
 function paint(){
   const {l,a,b,islands,i,timer,phase,power,target}=s,t=R.time
   const fly=phase==='flight',lost=phase==='fall',arr=phase==='arrived'
   const f=fly?clamp(timer/s.duration,0,1):lost||arr?1:0
   const lift=4*f*(1-f),cam=f*f*(3-2*f)*(s.ok?1:.48)
   const cx=mix(a.x,b.x,cam)*.2,cz=mix(a.z,b.z,cam)
   const project=(x,z,h=0)=>{const d=z-cz,k=690/max(280,690+d);return [195+(x-cx)*k,511-(d*.93+h)*k,k]}
   const point=(p,h=0)=>project(mix(a.x,b.x,p/target),a.z+(b.z-a.z)*p/target,h)
   sky(t,l,760,cx*3)
   for(let j=min(s.n,i+4);j>=i;j--){
     const o=islands[j],[x,y,k]=project(o.x,o.z)
     alpha(j>i+1?.44:1,()=>island(x,y,o.r*k,j,j===i+1,j===s.n,t))
     if(j===i+1&&!fly&&!lost&&!arr){
       const by=y-o.r*.52*k-32+sin(5*t)*4
       box(x-33,by-14,66,28,ink,14);txt(j===s.n?'终点':'落这里',x,by,14,'#ffde69',800)
       path([x-6,by+12,x+6,by+12,x,by+20],ink)
     }
   }
   if(phase==='hold'||phase==='ready'){
     for(let j=1;j<10;j++){const [px,py]=point(j*target/10);dot(px,py,2+j%2,'#34456692');dot(px,py-2,2,white)}
     if(phase==='hold'){
       const [px,py]=point(power)
       const col=abs(power-target)<=s.gold?'#ffc523':abs(power-target)<=s.safe?'#19c777':'#ff6064'
       oval(px,py,16,8,ink);oval(px,py,13,6,col);dot(px,py,3,white)
       line([px,py-10,px,py-29],ink,4);dot(px,py-29,5,col,ink,2)
     }
   }
   const snap=s.ok?clamp((f-.80)/.2,0,1):0
   const travel=arr?target:f*mix(power,target,snap*snap)
   const [x,y,k]=point(travel,119*lift-(lost?timer*timer*1090:0))
   const [sx,sy]=point(travel)
   oval(sx,sy,23*k,8*k,'#26335445')
   if(!lost||timer<.51)bunny(x,y+(fly?0:sin(t*5)*1.5),k,t,phase==='hold'?power/cap:0,lift,b.x>a.x?1:-1)
   if(arr){star(x+31,y-65,18,'#ffbe2c',5,.56);star(x+31,y-65,13,'#fff6a8',5,.56)}
   R.hud('第 '+(l+1)+' 关   ·   '+(i+(arr?1:0))+' / '+s.n+' 岛','得分 '+s.score,(i+(arr?1:0))/s.n)
   box(19,94,91,31,'#1e3351dd',15)
   for(let j=0;j<2;j++)heart(46+j*32,110,10,j<s.lives?'#ff725e':'#728194')
   box(18,580,354,84,'#182441f0',23,'#ffffff77',1.6)
   const hit=abs(power-target)<=s.safe
   txt(phase==='hold'?(hit?'现在松手！':(power<target?'再蓄一点':'等指针回来')):fly?'飞行中':lost?'掉进云海了':arr?'快递送达！':'长按屏幕蓄力',195,601,16,hit?'#8affbc':white,800)
   const X=v=>42+306*v/cap
   box(42,623,306,18,'#59637b',8);box(X(target-s.safe),620,612*s.safe/cap,24,'#54d59b',6)
   box(X(target-s.gold),620,612*s.gold/cap,24,'#ffcf43',5)
   const u=X(power);box(u-4,616,8,33,white,4,ink,2);path([u-7,613,u+7,613,u,621],white)
   R.tip('按到绿区就松手，黄心分更高','按久了指针会往回摆   ·   掉下两次就得重来')
 }
 function poster(t){
   sky(t,0,280);island(74,233,94,1,false,false,t);island(320,165,61,2,true,true,t)
   for(let j=1;j<17;j++){const f=j/17;dot(73+242*f,222-59*f-410*f*(1-f),3.2,white)}
   bunny(164,167+sin(t*4)*6,1.7,t,0,.7,1)
   star(218,55,10,white);star(238,67,6,'#ffbd21');star(102,113,8,'#fff4a0')
   cloud(338,272,1.9,'#f3f8ff');cloud(256,286,1.5,white)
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

startTT({"id":"11","slug":"hop","name":"云端快递","en":"技巧  ·  按住松开","type":"技巧","verb":"按住松开","tag":"蓄好力，把快递送上浮岛","goal":"带兔子邮差跳到最后一座岛","how":"按住蓄力，指针进入绿区就松手","tip":"瞄准黄心，按得过久会往回摆","star":"至少一半跳到岛心，且不失足","bg":"#334981","paper":"#dcf6fe","accent":"#ffd157","levels":["晨光码头","薄荷浮岛","橙霞丘","苔石峡","星空邮局"]},make)
})();
