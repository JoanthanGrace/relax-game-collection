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
 const boards=[["..*.","....","C.b.",".#.."],["....",".b.*","..#.","Cb.."],[".....","C..a.",".*#..","a...#",".a.b."],["...*.","..b..",".b.P*","#....","Cb#.."],["..*.a",".a.#.","C.Q.b","*..b.","a.b.."],[".b.*#*","..#.a.",".P.Q.b","b.....","Cb..#.","...a.*"],["...*a.","Ca*...","...#.b","aPa.Q.","...a.#","*a..b."],["#b.Q.a","..*b.*",".P..a.","a.ab.#","..b.P.","Cb*.a*"]]
 const gold='#ffcf62',mint='#81f4e6',navy='#1b1a39',purple='#c4a0ff'
 // A beam can enter a cell from four directions. Remember each entry to stop optical cycles.
 function cast(mask,draw=false){
   const {n,grid,slots,source}=s
   const beams=[],hit=[],touch=[],seen=[],queue=[[source,0]]
   for(let j=0;j<queue.length;j++){
     const [u,d]=queue[j],key=u*4+d
     if(seen[key])continue
     seen[key]=1
     const x=u%n+[1,0,-1,0][d],y=floor(u/n)+[0,1,0,-1][d],v=y*n+x
     const out=x<0||y<0||x>=n||y>=n,tile=out?'#':grid[v]
     if(draw)beams.push([u,d,tile==='#'||tile==='C'?.48:1])
     if(tile==='#'||tile==='C')continue
     if(tile==='*'&&!hit.includes(v))hit.push(v)
     if(tile==='P'||tile==='Q')queue.push([v,d^(tile==='P'?3:1)])
     const slot=slots.indexOf(v)
     if(slot>=0){
       if(draw&&!touch.includes(v))touch.push(v)
       const back=(tile==='b')!==!!(mask&1<<slot)
       queue.push([v,d^(back?1:3)])
     }else queue.push([v,d])
   }
   return {hit,beams,touch}
 }
 function count(z){let n=0;while(z){z&=z-1;n++}return n}
 function best(){
   let diff=0,minSteps=1e3
   for(const mask of s.wins){const k=count(s.mask^mask);if(k<minSteps){diff=s.mask^mask;minSteps=k}}
   return {diff,minSteps}
 }
 function start(l){
   const rows=boards[l],n=rows.length,grid=rows.join('')
   const slots=[],lamps=[]
   for(let j=0;j<grid.length;j++){if('ab'.includes(grid[j]))slots.push(j);if(grid[j]==='*')lamps.push(j)}
   s={n,l,grid,slots,lamps,source:grid.indexOf('C'),mask:0,d:336/n,history:[],hint:-1,flip:-1,tween:0,wins:[],finish:0}
   for(let i=0;i<(1<<slots.length);i++)if(cast(i).hit.length===lamps.length)s.wins.push(i)
   s.par=best().minSteps;s.ray=cast(0,true)
   if(l===0)s.hint=slots[0]
 }
 function xy(u){return [27+(u%s.n+.5)*s.d,197+(floor(u/s.n)+.5)*s.d]}
 function control(kind,x,y){
   if(kind!=='down'||s.finish>0)return
   const btn=R.actionAt(x,y,583)
   if(btn===0){
     const {diff}=best(),order=s.ray.touch.concat(s.slots)
     s.hint=order.find(u=>diff&1<<s.slots.indexOf(u));R.say('试着转一下金圈里的镜子');R.audio('tap');return
   }
   if(btn===2){start(s.l);R.say('已回到初始镜面');R.audio('drop');return}
   let slot=-1
   if(btn===1){
     if(!s.history.length){R.say('还没有转动镜子');return}
     slot=s.history.pop()
   }else{
     const X=floor((x-27)/s.d),Y=floor((y-197)/s.d)
     if(min(X,Y)<0||max(X,Y)>=s.n)return
     const u=Y*s.n+X;slot=s.slots.indexOf(u)
     if(slot===-1){
       const code=s.grid[u]
       if('PQ'.includes(code))R.say('紫色棱镜固定，一束直行，一束反射')
       else if(code==='*')R.say('让月光穿过这盏星灯')
       else R.say('点天蓝色的长镜片才能转向')
       return
     }
     s.history.push(slot)
   }
   s.mask^=1<<slot;s.hint=-1;s.flip=s.slots[slot];s.tween=.145
   const old=s.ray.hit;s.ray=cast(s.mask,true)
   R.audio(s.ray.hit.length>old.length?'pick':'tap')
   for(const u of s.ray.hit)if(!old.includes(u)){
     const [x,y]=xy(u);R.burst(x,y,gold,12,89)
   }
   if(s.ray.hit.length===s.lamps.length){s.finish=.63;R.say('点亮全部星灯！')}
 }
 function step(dt){
   s.tween=max(0,s.tween-dt)
   if(s.finish>0&&(s.finish-=dt)<=0){
     const k=s.history.length,extra=k-s.par
     R.finish(true,max(80,s.lamps.length*300+100*s.par-extra*37),'转镜 '+k+' 次   ·   最少 '+s.par+' 次   ·   点亮 '+s.lamps.length+' 盏',extra===0?3:extra<=2?2:1)
   }
 }
 function backdrop(t,h){
   box(0,0,390,h,grad(0,h,'#181937','#343061','#221f44'))
   const rng=seeded(569)
   for(let i=0;i<99;i++){
     const x=rng()*390,y=rng()*h
     if(i%7)dot(x,y,rng()*1.3+.2,'#bfc3f489')
     else star(x,y,2.9+1.2*sin(t*3+i),'#ffdb9e')
   }
   for(let i=0;i<4;i++)dot(195,h*.48,116+i*57,null,'#d2bafb1f',1)
 }
 function disc(x,y,k,t,lamp){
   at(x,y,0,k,()=>{
     for(let i=0;i<12;i++)at(0,0,TAU*i/12,1,()=>box(-2,-26,4,8,'#c99756',1))
     dot(0,0,22,'#422a51',gold,2.4);dot(0,0,18,'#383458','#785487',1.5)
     if(lamp!==undefined){
       if(lamp){dot(0,0,29,'#ffcc533f');dot(0,0,19,'#ffbd38');star(0,0,15+sin(5*t),white,5,.51)}
       else{star(0,0,16,'#cc9b62',5,.56);star(0,0,12,navy,5,.54)}
     }else{
       dot(-2,-.5,15,'#ffe7a4');dot(4,-5,13,'#383458')
       star(5,1,8,'#ffcc59');dot(10,-7,1.3,white)
       path([18,-8,32,0,18,8],gold,navy,2)
     }
   })
 }
 function glass(x,y,k,a,prism=false){
   at(x,y,a,k,()=>{
     if(prism){
       path([-25,0,0,-21,25,0,0,21],'#8c68d9','#dbc9ff',2)
       path([-25,0,-6,-5,4,-17,21,0,0,3],'#d5aaff')
       path([-22,0,0,6,22,0,0,16],'#7052b4');line([-20,0,20,0],white,3)
     }else{
       dot(0,0,20,'#141b35','#5387a0',2)
       box(-27,-6,54,14,'#299db4',5,navy,2.4)
       box(-26,-6,52,9,'#91f8fd',4,'#ddfffc',1.9)
       path([-12,-5,-5,-5,-12,3,-19,3],white);path([5,-5,9,-5,2,3,-2,3],white)
       for(const d of [-1,1])dot(d*25,1,4.5,gold,navy,1.7)
     }
   })
 }
 function beam(x,y,tx,ty,t){
   const p=[x,y,tx,ty]
   line(p,'#ffcb3b2e',16);line(p,'#ffb83695',7);line(p,'#ffe674',4);line(p,'#ffffe8',1.6)
   const u=t*1.7%1;dot(mix(x,tx,u),mix(y,ty,u),3.2,white)
 }
 function owl(x,y,k,t){
   at(x,y+sin(t*2)*3,-.1,k,()=>{
     path([-28,-26,-8,-17,9,-17,28,-26,25,11,-23,12],'#9182da',navy,2)
     oval(0,6,27,25,'#9683de',navy,2)
     oval(0,15,17,14,'#dfd5ff')
     for(const d of [-1,1]){
       at(25*d,11,d*.52,1,()=>oval(0,0,7,13,'#5e51aa',navy,1.7))
       dot(d*11,-3,12,'#fff0d8',navy,2);eye(d*10,-3,4)
       oval(d*9,28,6,3,'#ffae42',navy,1)
     }
     path([-5,3,0,9,5,3],gold,navy,1.3);star(0,17,6,'#9a63c4')
   })
 }
 function paint(){
   const {n,d,grid,slots,lamps,mask,l,hint,ray}=s,t=R.time
   backdrop(t,760)
   R.hud('第 '+(l+1)+' 关   ·   '+M.levels[l],'星灯 '+ray.hit.length+' / '+lamps.length,ray.hit.length/lamps.length)
   owl(61,136,.9,t)
   txt('转镜 '+s.history.length+' 次',107,136,19,white,800,'left')
   box(234,119,130,34,'#1e1834',15,'#c29d69',1.6);txt('最少 '+s.par+' 次',299,137,16,gold)
   box(12,186,366,366,'#110f29',23,'#684759',2);box(12,182,366,366,'#574274',23,'#ffc877',2)
   box(22,192,346,346,'#161831',15,'#2e2547',3)
   for(let j=0;j<4;j++)dot(24+j%2*342,194+floor(j/2)*342,3,gold)
   for(let u=0;u<grid.length;u++){
     const [x,y]=xy(u)
     box(x-d/2+1,y-d/2+1,d-2,d-2,(floor(u/n)+u%n)%2?'#292746':'#2d2c50',9)
     if(grid[u]==='.')dot(x,y,1.9,'#555575')
     if(grid[u]==='#'){
       box(x-d*.39,y-d*.39,d*.78,d*.78,'#151831',9,'#524773',2)
       line([x-6,y-6,x+6,y+6],'#544f75',3);line([x+6,y-6,x-6,y+6],'#544f75',3)
     }
   }
   for(const [u,dir,f] of ray.beams){
     const [x,y]=xy(u)
     beam(x,y,x+[1,0,-1,0][dir]*d*f,y+[0,1,0,-1][dir]*d*f,t)
   }
   for(let u=0;u<grid.length;u++){
     const [x,y]=xy(u),tile=grid[u],k=d/65
     if(tile==='C')disc(x,y,k,t)
     else if(tile==='*')disc(x,y,k,t,ray.hit.includes(u))
     else if('PQ'.includes(tile))glass(x,y,k,tile==='Q'?PI/4:-PI/4,true)
     else if('ab'.includes(tile)){
       const sign=(tile==='b')!==!!(mask&1<<slots.indexOf(u))?1:-1
       glass(x,y,k,sign*PI/4*(u===s.flip?1-2*(s.tween/.145)**2:1))
       if(u===hint){
         dot(x,y,d*.44+sin(t*5)*2,null,gold,3.2)
         for(let j=0;j<3;j++)star(x+cos(t+TAU*j/3)*d*.45,y+sin(t+TAU*j/3)*d*.45,5,white)
       }
     }
   }
   R.actions(['提示一步','撤销','重置'],583)
   R.tip(l===0?'点一下金圈里的镜片':l<3?'点击镜片，让月光转弯':'同时点亮所有星灯',l<3?'天蓝镜片会转向，星星亮起就过关':'紫色棱镜会分光   ·   星灯亮起后仍能透光')
 }
 function poster(t){
   backdrop(t,280)
   for(let i=0;i<2;i++)at(201,140,t*.08+i*1.1,1,()=>{
     for(let j=0;j<26;j++)at(0,0,j*TAU/26,1,()=>box(-1,-112-i*14,2,6,'#dbb37777',1))
   })
   beam(51,206,225,206,t);beam(225,206,225,77,t);beam(225,77,335,77,t)
   disc(57,206,1.54,t);glass(225,206,1.75,-PI/4);glass(225,77,1.45,-PI/4,true);disc(330,77,1.68,t,true)
   owl(113,97,2.04,t);star(46,118,9,gold);star(331,193,12,gold);star(315,211,6,white)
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

startTT({"id":"12","slug":"mirror","name":"月光修理铺","en":"解谜  ·  点击转镜","type":"解谜","verb":"点击转镜","tag":"反射月光，点亮星灯","goal":"把一束月光送到所有星灯","how":"点击斜镜，改变光束的方向","tip":"紫色棱镜能分光，星灯亮起后光会透过","star":"用最少的转镜次数点亮全部星灯","bg":"#211e44","paper":"#e8e4ff","accent":"#82f4da","levels":["开窗","弯月","折返","双星","岔路","棱镜","银河","满月"]},make)
})();
