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
 const cream='#fff1c6',red='#ef4243',dark='#5d2039',gold='#ffcc40',blue='#70e6d3'
 // Offset from one visual target to the next, in seconds. The game does not rely on an audio clock.
 const charts=[
   [1.48,1.19,1.19,1.19,1.19,1.19,1.19,1.19],
   [1.37,1.06,1.06,1.06,1.06,.91,.91,.91,.91,.91],
   [1.30,.68,1.17,.68,1.17,.68,1.17,.68,1.17,.68,1.17,.68],
   [1.29,.92,.61,.92,.92,.61,.92,.61,.61,1.12,.82,.55,.82,.55,.82,.55],
   [1.21,.85,.85,.82,.82,.76,.76,.55,.72,.54,.92,.71,.51,.71,.52,.69,.51,.55,.55,.75]
 ]
 function start(l){
   let t=0
   const beats=charts[l].map(v=>(t+=v))
   s={l,beats,n:beats.length,cursor:0,good:[.25,.215,.19,.166,.145][l],tight:[.118,.102,.09,.08,.067][l],
     lives:3,combo:0,best:0,hits:0,perfect:0,score:0,done:0,last:'',flash:0,flight:[],guard:0,blink:0,coached:false}
 }
 function judge(msg,pts){
   const ok=pts>0
   s.last=msg;s.flash=.4;s.cursor++;s.guard=.16
   if(ok){
     s.hits++;s.combo++;s.best=max(s.best,s.combo);s.score+=pts+min(10,s.combo)*6
     if(pts===150)s.perfect++
     s.flight.push({age:0,k:s.hits})
     R.audio(pts===150?'pick':'drop');R.burst(195,341,pts===150?gold:cream,15,154)
   }else{
     s.combo=0;s.lives--;R.bump(4)
   }
   if(s.lives<=0||s.cursor===s.n)s.done=.67
 }
 function control(kind){
   if(kind!=='down'||s.done||s.guard>0)return
   const error=R.elapsed-s.beats[s.cursor]
   if(error < -s.good){
     if(!s.coached&&!s.hits&&s.cursor===0){
       s.coached=true;s.blink=.41;s.guard=.15;R.say('等白圈碰到金环再点',.8);R.audio('tap');return
     }
     judge('太早了',0)
   }else judge(abs(error)<=s.tight?'正中！':(error<0?'稍早 · 接住':'稍晚 · 接住'),abs(error)<=s.tight?150:90)
 }
 function step(dt){
   s.guard=max(0,s.guard-dt);s.blink=max(0,s.blink-dt);s.flash=max(0,s.flash-dt)
   for(const q of s.flight)q.age+=dt
   if(s.flight.length)s.flight=s.flight.filter(q=>q.age<.54)
   if(s.done>0){
     if((s.done-=dt)<=0)R.finish(s.lives>0,s.score,'接住 '+s.hits+' / '+s.n+' 粒   ·   正中 '+s.perfect+'   ·   最高连击 '+s.best,
       s.hits===s.n?(s.perfect*2>=s.n?3:2):s.lives===2?2:1)
     return
   }
   if(R.elapsed>s.beats[s.cursor]+s.good)judge('错过了',0)
 }
 function lamp(x,y,t){
   dot(x,y,7,dark);dot(x,y,5.5,sin(t)>0?'#ffe197':'#fffdf2');dot(x-1.5,y-1.5,1.8,white)
 }
 function cinema(h,t){
   box(0,0,390,h,grad(0,h,'#68233e','#a73248','#672342'))
   for(let i=0;i<10;i++){
     box(i*40-5,0,19,h,'#e94e4929')
     path([i*40-5,h*.2,i*40+6,h*.68,i*40+14,h*.2],'#361d371f')
   }
   for(let i=0;i<24;i++)star(9+i*91%372,h*(.19+(i*919%67)/100),3+sin(3*t+i)*1.5,'#ffce6c9e')
   const y=h<300?27:104
   box(0,0,390,y+18,dark)
   for(let i=0;i<11;i++){
     const col=i%2?'#ffeaba':'#fa5850'
     box(i*36-3,-21,36,y+34,col,14,dark,2)
     box(i*36-3,0,36,y-7,col)
     line([i*36+2,y-4,i*36+2,y-15],'#ffffff88',2)
   }
 }
 function puff(x,y,k,a=0,face=false){
   at(x,y,a,k,()=>{
     for(let i=0;i<2;i++)for(let j=0;j<5;j++){
       const b=j*TAU/5-.5
       dot(7*cos(b),7*sin(b),7.2,i?cream:dark,i?null:dark,2)
     }
     dot(0,0,7,cream);dot(-4,-6,4,white);dot(2,-7,2.3,white)
     if(face){eye(-5,1,1.3);eye(5,1,1.3);curve([-2,3,0,6,2,3],dark,1.2)}
     else{oval(4,3,5,3,'#ffd26b');dot(-5,7,2.4,'#ffb347')}
   })
 }
 function tub(x,y,k,n,total,t){
   at(x,y,0,k,()=>{
     oval(0,53,80,11,'#411b3299')
     oval(0,-38,80,18,'#591f39',ink,3)
     const count=round(24*n/total)
     for(let i=0;i<count;i++){
       const row=floor(i/8)
       puff(-66+(i%8)*18+3*(row%2),-32-row*13+sin(i*17)*4+sin(t*5+i)*1.6,1.14,i)
     }
     path([-78,-36,78,-36,62,50,-62,50],red,dark,3.5)
     for(let i=-2;i<=2;i++)path([i*31-9,-35,i*31+9,-35,i*25+7,48,i*25-7,48],cream)
     box(-82,-43,164,13,'#fff2d4',6,dark,3);box(-64,43,128,10,'#ffb540',5,dark,3)
     box(-49,-20,98,51,'#ffbb34',23,dark,3)
     box(-44,-15,88,41,'#ffce53',20,cream,2)
     txt(n+' / '+total,0,7,21,dark,900)
   })
 }
 function corn(x,y,k,t,mood){
   at(x,y,sin(t*4)*.055,k,()=>{
     for(const d of [-1,1]){
       line([d*19,14,d*26,32],ink,7);line([d*19,14,d*26,32],cream,3.8)
       oval(d*28,31,10,6,'#ec5643',ink,2.4)
       line([d*21,5,d*43,-7-mood*13],ink,7);line([d*21,5,d*43,-7-mood*13],cream,3.8)
       oval(d*43,-8-mood*13,6,8,white,ink,2.2)
     }
     c.beginPath();c.moveTo(-30,-8);c.bezierCurveTo(-34,-47,31,-47,32,-9);c.bezierCurveTo(28,36,-27,36,-30,-8);c.closePath()
     put(grad(-31,60,'#fff186','#ffbb22','#ed7314'),ink,2.6)
     oval(-13,-24,9,4,'#fffcd6')
     for(const d of [-1,1]){
       if(mood>0)curve([d*12-4,-5,d*12,-13,d*12+4,-5],ink,2.4)
       else eye(d*12,-7,3.4)
       oval(d*20,0,5,3,'#ff7a55')
     }
     if(mood<0)oval(0,4,5,6,dark)
     else{curve([-8,2,0,14,8,2],ink,2.3,dark);oval(0,7,3,1.6,'#fe7970')}
     for(const d of [-1,1])path([0,18,d*10,12,d*10,23],red,ink,1.5)
     dot(0,18,3.3,gold,ink,1.6)
     at(-1,-35,-.19,1,()=>{
       for(let j=0;j<2;j++)for(let d of [-1,0,1])dot(d*14,d?0:-6,11,j?white:ink,j?null:ink,2.5)
       box(-20,2,40,12,cream,4,ink,2.1);line([-15,8,16,8],red,3)
     })
   })
 }
 function paint(){
   const t=R.time,{l,cursor,n,beats,good,tight,combo,flash,lives,hits,done}=s
   cinema(760,t)
   R.hud('第 '+(l+1)+' 关   ·   '+M.levels[l],'得分 '+s.score,cursor/n)
   box(27,130,336,43,'#451932',21,'#fab355',2)
   for(let i=0;i<3;i++)heart(51+i*26,152,9,i<lives?'#ff655a':'#8a5067')
   txt('连击 '+combo,342,152,16,cream,800,'right')
   for(let i=0;i<5;i++){
     const a=beats[cursor+i],fast=i&&a-beats[cursor+i-1]<.73
     if(a)dot(152+i*21,152,i?5:8,fast?blue:i?'#ffb666':cream,fast?white:dark,1.2)
   }
   const cx=195,cy=338
   dot(cx,cy,155,'#321833',ink,4);dot(cx,cy,150,'#803049','#ffbe49',4)
   for(let i=0;i<30;i++){let a=TAU*i/30;lamp(cx+142*cos(a),cy+142*sin(a),i+5*t)}
   dot(cx,cy,130,'#371e37',gold,2)
   for(let i=0;i<12;i++)at(cx,cy,TAU*i/12,1,()=>line([0,-93,0,-121],'#6a335077',1.7))
   const delta=cursor<n?beats[cursor]-R.elapsed:0,period=charts[l][cursor]||1
   const speed=49/min(1.48,period),radius=75+clamp(delta*speed,-18,49),hit=abs(delta)<=good
   arc(cx,cy,75,0,TAU,hit?'#ffcf5299':'#c684324c',2*good*speed+5)
   arc(cx,cy,75,0,TAU,gold,5)
   if(!done){
     arc(cx,cy,radius,0,TAU,hit?blue:white,4)
     for(let j=0;j<4;j++){const a=t*.65+j*PI/2;star(cx+radius*cos(a),cy+radius*sin(a),7,hit?blue:white)}
   }
   const mood=flash>0?(combo?1:-1):s.blink?-1:0
   corn(cx,cy+7+sin(5*t)*2,1+.14*flash/.4+max(0,.1-abs(delta)),t,mood)
   if(flash>0){
     alpha(flash*3,()=>arc(cx,cy,79+(.4-flash)*100,0,TAU,combo?gold:'#fe7270',6*flash/.4))
   }
   const cue=flash>.08?s.last:hit?'现在点！':delta<.49?'准备':'等白圈缩小'
   box(125,443,140,39,hit||flash>.08?(combo||!flash?gold:'#ff8a7a'):dark,18,cream,2)
   txt(cue,195,463,17,flash>.08||hit?ink:cream,850)
   tub(195,603,.99,hits,n,t)
   for(const q of s.flight){
     const u=q.age/.54
     puff(195+sin(PI*u)*115*(q.k%2?1:-1),335+222*u-86*sin(PI*u),2.2-u,u*5,true)
   }
   if(cursor+1<n&&beats[cursor+1]-beats[cursor]<.73){
     box(285,527,88,31,blue,12,dark,2);txt('下粒快拍',329,543,14,dark,800)
   }
   R.tip('白圈碰到金环，点屏幕任意处','每粒只点一次   ·   失误 3 次结束')
 }
 function poster(t){
   cinema(280,t)
   dot(200,155,131,'#442036',ink,4);dot(200,155,124,'#79233b',gold,4)
   for(let i=0;i<23;i++){let a=TAU*i/23;lamp(200+114*cos(a),155+114*sin(a),i+t*5)}
   dot(200,155,98,null,cream,3);dot(200,155,82,null,gold,5)
   corn(191,162+sin(t*5)*6,1.92,t,1)
   tub(318,242,.88,8,9,t)
   puff(59,95+sin(6*t)*6,1.94,-.29,true);puff(326,72-sin(5*t)*5,1.35,.31,true)
   puff(88,247,2.22,.32,true);puff(38,202,1.22,-.43)
   star(83,154,10,white);star(360,131,8,gold)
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

startTT({"id":"13","slug":"pop","name":"爆米花节拍","en":"节奏  ·  看圈轻点","type":"节奏","verb":"看圈轻点","tag":"踩准拍子，爆出奶油花","goal":"在闪圈重合时点出爆米花","how":"外圈缩到金色圆环时，点一下","tip":"每粒只点一次，静音也能看圈打拍子","star":"全连击，且半数以上正中圆环","bg":"#912c47","paper":"#ffebc9","accent":"#ffca43","levels":["慢热","焦糖拍","双响","摇摆夜","大满罐"]},make)
})();
