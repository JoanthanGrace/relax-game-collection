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

// 手工绘制的线版、套色和小图块。每个场景定义自己的光源与纸色。
function illustrator(A){
 const {c,at,path,box,txt,line,clamp,seeded,dot,oval,arc,alpha,cos,sin,PI,TAU}=A
 const serif='"Songti SC","STSong","Noto Serif CJK SC","Source Han Serif SC",serif'
 const gothic='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
 const kai='"Kaiti SC","STKaiti",KaiTi,'+serif
 const mono='"Menlo","Courier New",monospace'
 function type(word,x,y,size,col,weight=600,align='center',max=362,family=gothic,tracking=0){
  if(word==null||word==='')return
  const s=''+word
  c.save();c.translate(x,y);c.textBaseline='middle';c.fillStyle=col;c.font=weight+' '+size+'px '+family
  const list=Array.from(s),w=c.measureText(s).width+Math.max(list.length-1,0)*tracking
  if(w>max)c.scale(max/w,1)
  if(tracking){c.textAlign='left';let px=align==='left'?0:align==='right'?-w:-w/2
   for(let u of list){c.fillText(u,px,0);px+=c.measureText(u).width+tracking}
  }else{c.textAlign=align;c.fillText(s,0,0)}
  c.restore()
 }
 function stroke(s,x,y,size,col,back,width,weight=900,align='center',limit=366,family=gothic){
  c.save();c.translate(x,y);c.font=weight+' '+size+'px '+family;c.textBaseline='middle';c.textAlign=align
  const w=c.measureText(s).width;if(w>limit)c.scale(limit/w,1)
  c.lineWidth=width;c.strokeStyle=back;c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()
 }
 function draw(pts,f,s,w=1,close=true){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i++){
   const a=pts[i]
   if(a.length===6)c.bezierCurveTo(...a)
   else if(a.length===4)c.quadraticCurveTo(...a)
   else c.lineTo(a[0],a[1])
  }
  if(close)c.closePath()
  A.put(f,s,w)
 }
 function wire(p,col,w=1){draw(p,null,col,w,false)}
 function wash(x,y,r,col,edge){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,edge||col.slice(0,7)+'00')
  box(x-r,y-r,r*2,r*2,g)
 }
 function circle(x,y,r,fn){c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();fn();c.restore()}
 function grain(seed,x,y,w,h,d,n=330){
  const rnd=seeded(seed);c.save();c.fillStyle=d
  for(let i=0;i<n;i++)c.fillRect(x+rnd()*w,y+rnd()*h,.5+rnd()*1.55,.55+rnd()*.6)
  c.restore()
 }
 function halftone(x,y,w,h,gap,max,col,direction=1){
  let p=0
  for(let py=y;py<y+h;py+=gap){let a=(py-y)/h
   for(let px=x+((p%2)*.5)*gap;px<x+w;px+=gap)dot(px,py,max*(direction>0?1-a:a),col);p++
  }
 }
 function disk(x,y,r,col,stroke,w=1){dot(x,y,r,col,stroke,w)}
 function stitched(x,y,w,h,col,p=6,weight=1){
  for(let a=0;a<w-1;a+=p){line([x+a,y,x+a+p*.52,y],col,weight);line([x+a,y+h,x+a+p*.52,y+h],col,weight)}
  for(let a=0;a<h-1;a+=p){line([x,y+a,x,y+a+p*.52],col,weight);line([x+w,y+a,x+w,y+a+p*.52],col,weight)}
 }
 function bitmap(x,y,k,pattern,palette,flip=false){
  const a=typeof pattern==='string'?pattern.split('/'):pattern
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip?-k:k,k)
  for(let j=0;j<a.length;j++){
   const row=a[j]
   for(let i=0;i<row.length;){let ch=row[i],n=i+1;while(row[n]===ch)n++
    if(palette[ch]){c.fillStyle=palette[ch];c.fillRect(i,j,n-i+.05,1.045)}i=n}
  }
  c.restore()
 }
 function cut(x,y,w,h,f,d,s,l=1){
  path([x+d,y,x+w-d,y,x+w,y+d,x+w,y+h-d,x+w-d,y+h,x+d,y+h,x,y+h-d,x,y+d],f,s,l)
 }
 function offset(x,y,dx,dy,fn){c.save();c.translate(x,y);c.transform(1,dy,dx,1,0,0);fn();c.restore()}
 function px(x,y,w,h,d,f){
  box(x,y+d,w,h-2*d,f);box(x+d,y,w-2*d,h,f)
 }
 function sprig(x,y,a,k,col,stem){
  at(x,y,a,k,()=>{wire([0,0,[9,-18,5,-56]],stem||col,1.3)
   for(let j=0;j<4;j++){
    let h=17-j*2;for(let d of [-1,1]){
     let x=3+j*.9,y=-7-j*11+(d===1?-3:0)
     draw([x,y,[x+d*h*.82,y-1,x+d*h,y-h*.94],[x+d*4,y-h*.9,x,y]],col)
    }
   }
  })
 }
 function stamp(word,x,y,k,red,ink='#fff2cf'){
  at(x,y,-.092,k,()=>{box(-12,-22,24,44,red,2);box(-10,-20,20,40,null,1,ink,.75)
   type(word[0],0,-8,15,ink,800,'center',16,kai);type(word[1],0,9,15,ink,800,'center',16,kai)})
 }
 return {serif,gothic,kai,mono,type,stroke,draw,wire,wash,circle,grain,halftone,stitched,bitmap,cut,offset,px,sprig,stamp}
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
 const studio=illustrator(A)
 const {type,cut,px,draw:shape,stitched,mono,serif,gothic,kai,offset}=studio
 function border(x,y,k,w,h){
  const v=game.theme,front=mode==='title'
  box(0,0,w,h,front?v.top:v.hg||v.base)
  box(0,y+.49*k*760,w,h,front?v.bot:v.ft||v.base)
 }
 function plate(x,y,w,h,bg,edge,fin,r=1){
  const v=game.theme
  switch(v.kind){
   case 'bits':{
    if(edge)px(x-2,y-2,w+4,h+4,4,edge);px(x,y,w,h,4,bg)
    break}
   case 'rally':case 'ocean':{
    const d=Math.min(h*.25,12)
    path([x+d,y,x+w,y,x+w-d,y+h,x,y+h],bg,edge,edge?r:0);break}
   case 'vellum':case 'orbit':case 'lamp':
    cut(x,y,w,h,bg,Math.min(9,h*.15),edge,r)
    if(fin)cut(x+4,y+4,w-8,h-8,null,5,fin,.8);break
   case 'sew':case 'botany':
    box(x,y,w,h,bg,Math.min(13,h*.4),edge,r)
    if(fin)stitched(x+5,y+5,w-10,h-10,fin,7,.9)
    break
   case 'ticket':case 'coffee':
    box(x,y,w,h,bg,3,edge,r)
    if(fin){line([x+5,y+4,x+w-5,y+4],fin,1);line([x+5,y+h-4,x+w-5,y+h-4],fin,1)}
    break
   case 'sign':case 'snow':
    box(x,y,w,h,bg,7,edge,r);if(fin)box(x+3.5,y+3.5,w-7,h-7,null,5,fin,1.5);break
   default:box(x,y,w,h,bg,max(4,min(h/2,26)),edge,r)
  }
 }
 function pauseGlyph(x,y,paper,col){
  const v=game.theme
  if(v.kind==='bits'){px(x-18,y-18,36,36,4,paper);box(x-7,y-8,5,16,col);box(x+2,y-8,5,16,col);return}
  if(v.kind==='rally')path([x-14,y-18,x+21,y-18,x+14,y+18,x-21,y+18],paper)
  else if(v.kind==='sew'){dot(x,y,19,paper,col,1.1);dot(x,y,15,null,col,.8)}
  else dot(x,y,18,paper)
  for(let d of [-1,1])box(x+4.5*d-1.85,y-7,3.7,14,col,1)
 }
 function hud(left,right,value,color){
  const v=game.theme,a=clamp(value||0,0,1),r=v.fg||v.ink,b=v.hg||v.base,trim=v.bar||v.hot
  if(v.status)return v.status(left,right,a,color||trim,pauseGlyph)
  const H=v.kind
  let z=v.ser?serif:gothic
  if(H==='sign'){
   box(0,0,390,77,b);box(0,73,390,4,trim);box(67,14,2,43,r+'58')
   for(let j=0;j<24;j++)box(78+j*11.87,57,9.4,5,j/24<a?trim:r+'38')
  }else if(H==='coffee'||H==='ticket'){
   box(0,0,390,76,b)
   for(let j=0;j<39;j++)path([j*10,75,j*10+5,81,j*10+10,75],b)
   for(let j=0;j<36;j++)box(17+j*10,65,5,1.5,r+'72')
   box(78,53,276,3,r+'33');box(78,53,276*a,3,trim)
  }else if(H==='bits'){
   box(0,0,390,79,b);box(0,76,390,3,trim)
   for(let j=0;j<28;j++)box(78+j*10,57,8,6,j<round(28*a)?trim:r+'38')
  }else if(H==='rally'){
   path([0,0,390,0,373,60,0,60],b);path([0,60,373,60,363,75,0,75],b);path([0,64,277*a+24,64,277*a+19,70,0,70],trim)
   for(let j=0;j<6;j++)path([351-8*j,64,355-8*j,64,350-8*j,70,346-8*j,70],r+'b5')
  }else if(H==='lamp'||H==='orbit'){
   box(0,0,390,78,grad(0,78,b,b,b+'00'))
   line([79,58,355,58],r+'57',1.2);line([79,58,79+276*a,58],trim,2.4)
   star(79+276*a,58,6,trim)
  }else if(H==='ink'||H==='water'||H==='sky'){
   box(0,0,390,89,grad(0,89,b,b+'f2',b+'00'))
   box(76,54,282,2,r+'4c',1);box(76,54,282*a,2,trim,1)
   dot(76+282*a,55,4.5,trim,r,1)
  }else{
   plate(16,9,358,62,b,v.edge||null,v.trim||null)
   box(79,53,277,5,r+'33',2.5);box(79,53,277*a,5,trim,2.5)
  }
  pauseGlyph(43,38,v.pause||r,v.pi||b)
  type(left,78,34,17.5,r,750,'left',146,z)
  type(right,357,34,16,v.right||r,750,'right',119,z)
 }
 function tip(t,sub=''){
  const v=game.theme,h=v.ft||v.hg||v.base,g=v.foot||v.fg||v.ink,b=v.sub||g+'cd'
  if(v.legend)return v.legend(t,sub)
  const k=v.kind
  if(k==='water'||k==='ink'||k==='sky'||k==='orbit'||k==='lamp'){
   box(0,658,390,102,grad(658,102,h+'00',h+'dd',h))
   if(k==='orbit'||k==='lamp'){star(27,708,5,v.bar||g);star(363,708,5,v.bar||g)}
  }else if(k==='bits'){
   box(0,673,390,87,h);box(0,673,390,3,v.hot)
   for(let i of [25,349])for(let j=0;j<4;j++)box(i+j*4,690,2,7,v.hot)
  }else if(k==='coffee'||k==='ticket'||k==='sign'){
   box(0,683,390,77,h)
   if(k==='ticket'){for(let i=0;i<36;i++)dot(i*11,683,3,v.hot)}
   else if(k==='coffee'){for(let i=0;i<30;i++)for(let j=0;j<2;j++)box(i*13,675+j*7,13,7,(i+j)%2?h:v.hot)}
   else{line([0,683,390,683],v.bar,3);line([0,689,390,689],g,.8)}
  }else if(k==='rally'){
   path([0,697,390,671,390,760,0,760],h);path([0,690,168,679,154,685,0,695],v.hot)
  }else plate(17,680,356,66,h,v.edge,v.trim)
  type(t,195,sub?704:715,16.4,g,720,'center',321,v.ser?serif:gothic)
  if(sub)type(sub,195,728,13.2,b,500,'center',328)
 }
 function actions(labels,y=576){
  const v=game.theme
  labels.forEach((label,i)=>{
   let x=24+i*116,f=i===0?v.hot:v.paper,r=i===0?v.on:v.ink
   if(v.kind==='sew')plate(x,y+3,108,51,v.ink)
   plate(x,y,108,51,f,v.edge||v.ink,v.kind==='sew'?r+'64':null,1.35)
   type(label,x+54,y+25.5,15.6,r,720,'center',90,v.ser?serif:gothic)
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
 function hit(id,x,y,w,h){
  rects.push({id,x,y,w,h})
  return aim&&aim.id===id
 }
 function title(){
  const v=game.theme,done=record.stars[level]||0
  const used=done?'最佳 '+(record.best[level]||0)+' 分  '+done+' 星':M.star
  function pick(fg=v.ink,accent=v.hot,y=586,mode=0,fill){
   const tag=M.levels[level]
   for(let d of [-1,1]){
    const x=195+143*d,held=hit(d===1?'nextLv':'prevLv',x-30,y-27,60,56)
    const col=held?accent:fg
    if(fill)plate(x-22,y-20,44,40,fill)
    if(v.kind==='bits')for(let j=0;j<=4;j++){box(x+4*d-d*j*3,y+j*3,4,4,col);box(x+4*d-d*j*3,y-j*3,4,4,col)}
    else if(mode===1){line([x-d*11,y,x+11*d,y],col,1.8);line([x+d*4,y-6,x+d*12,y,x+d*4,y+6],col,1.8)}
    else{line([x-d*4,y-8,x+d*4,y,x-d*4,y+8],col,2.75)}
   }
   if(mode===1){
    type(String(level+1).padStart(2,'0')+' / '+String(N).padStart(2,'0'),152,y,14,accent,750,'right',76,mono)
    line([168,y-7,168,y+7],fg+'88',1)
    type(tag,185,y,18,fg,750,'left',119,v.ser?serif:gothic)
   }else if(mode===2){
    type(tag,195,y-8,19,fg,750,'center',204,v.ser?serif:gothic)
    for(let j=0;j<N;j++)box(195+15*(j-N/2),y+12,11,j===level?4:2,j===level?accent:record.stars[j]?fg:fg+'55',v.kind==='bits'?0:2)
   }else{
    type('第 '+(level+1)+' / '+N+' 关   '+tag,195,y,17,fg,760,'center',218,v.ser?serif:gothic)
   }
  }
  function startMark(label,fn){
   const held=hit('play',35,631,320,83)
   at(195,671+(held?4:0),0,held?.969:1,()=>fn(label,held))
  }
  function launch(label,w=255,outline,finish){
   startMark(label,t=>{
    plate(-w/2,-30,w,60,v.hot,outline,finish,1.5)
    type(t,0,0,21,v.on,820,'center',w-38,v.ser?serif:gothic,2)
   })
  }
  function detail(col=v.ink){type((done?'':'三星 · ')+used,195,735,12.7,col,510,'center',325,v.ser?serif:gothic)}
  game.cover(R.time,{level,N,done,used,label:M.levels[level],pick,startMark,launch,detail})
  const nav=(sound=false)=>{
   const x=sound?349:40,down=hit(sound?'sound':'back',x-25,9,50,53),fg=v.nav||v.ink
   at(x,35,0,down?.9:1,()=>{
    if(v.navbg){if(v.kind==='bits')px(-18,-18,36,36,4,v.navbg);else dot(0,0,18,v.navbg)}
    if(!sound){line([-8,0,10,0],fg,2.2);line([-2,-7,-9,0,-2,7],fg,2.2)}
    else{
     path([-10,-4,-5,-4,0,-9,0,9,-5,4,-10,4],fg)
     if(silent){line([4,-4,10,4],fg,1.8);line([4,4,10,-4],fg,1.8)}
     else {A.arc(0,0,6,-.91,.91,fg,1.9);A.arc(0,0,10.5,-.91,.91,fg,1.85)}
    }
   })
  }
  if(host.back)nav()
  nav(true)
 }
 function overlay(){
  const paused=mode==='pause',win=out&&out.win,v=game.theme,fg=v.ink,bg=v.paper
  const k=v.kind,font=v.ser?serif:gothic,accent=v.hot,sp=v.stamp||v.ink
  box(0,0,390,760,v.dim||'#080e20a6')
  const d=paused?0:Math.pow(max(0,1-out.age/.195),3)*28
  c.save();c.translate(0,d)
  if(k==='bits'){
   px(18,155,354,440,12,fg);px(21,158,348,434,10,bg)
   for(let j=0;j<26;j++)box(35+12*j,178,7,3,sp)
  }else if(k==='coffee'||k==='ticket'){
   box(26,169,340,420,fg+'6b');box(23,165,344,420,bg)
   for(let i=0;i<22;i++){const x=23+15.64*i;path([x,165,x+7.8,158,x+15.64,165],bg);path([x,585,x+7.8,592,x+15.64,585],bg)}
   for(let j=0;j<24;j++)box(45+j*12.5,223,6,1,fg)
  }else if(k==='rally'){
   path([16,176,375,146,375,578,16,605],bg)
   for(let j=0;j<9;j++)path([48+j*9,172,53+j*9,172,44+j*9,184,39+j*9,184],accent)
  }else if(k==='ink'||k==='sky'||k==='water'){
   box(28,151,334,440,bg,3);box(35,158,320,426,null,1,sp,.85)
   for(let x of [52,338]){line([x,174,x,214],sp,1);dot(x,174,3,sp)}
  }else{
   plate(22,156,346,435,bg,sp,sp+'af',2)
   if(k==='lamp'||k==='orbit')for(let i of [-1,1])star(195+i*140,204,7,sp)
  }
  if(game.badge)at(195,151,0,1,game.badge)
  type(M.name+'   ·   '+M.levels[level],195,201,14,fg,650,'center',266,font)
  const message=paused?'歇一会儿':win?(level===N-1?'挑战成功！':'过关啦！'):'再试一次'
  if(!paused&&(k==='rally'||k==='sign'||k==='snow'))offset(55,254,k==='rally'?-.16:0,0,()=>type(message,0,0,30,sp,830,'left',174,font))
  else type(message,195,255,32,sp,840,'center',290,font)
  function command(id,x,y,w,h,text,primary=false){
   const held=hit(id,x,y+d,w,h)
   const fill=primary?accent:bg,col=primary?v.on:fg
   at(0,held?3:0,0,1,()=>{
    plate(x,y,w,h,fill,primary?null:fg,primary&&k==='sew'?col:null,1.1)
    type(text,x+w*.5,y+h*.5,primary?20:15.5,col,740,'center',w-18,font)
   })
  }
  if(paused){
   type(M.how,195,298,17,fg,700,'center',296,font)
   type(M.tip,195,326,14,fg,550,'center',295,font)
   type('三星 · '+M.star,195,349,13,fg,500,'center',292,font)
   command('continue',54,370,282,58,'继续游戏',true)
   command('retry',54,448,134,50,'本关重来')
   command('sound',202,448,134,50,silent?'打开音效':'关闭音效')
   command('home',54,518,282,46,'选关与玩法')
  }else{
   const tab=k==='rally'||k==='sign'||k==='snow',bill=k==='ticket'||k==='coffee'||k==='vellum',night=k==='lamp'||k==='orbit'||k==='water'||k==='ink'
   function marks(x,y,p,r){
    if(!win)return
    for(let i=0;i<3;i++){
     const z=i<out.stars,a=x+i*p,b=y-(i===1&&night?r*.48:0),q=r+((i===1&&night)?1.7:0),zoom=.92+.08*Math.min(1,out.age*5-i*.39)
     at(a,b,0,zoom,()=>{
      if(k==='bits')studio.bitmap(-q,-q,2*q/9,'....a..../...aaa.../...aaa.../aaaaaaaaa/.aaaaaaa./..aaaaa../..aa.aa../.aa...aa.',{a:z?sp:fg+'34'})
      else{
       if(k==='sew'||k==='botany'){dot(0,0,q+4,null,fg,.82);dot(0,0,q+1,null,sp,.5)}
       if(k==='ticket')dot(0,0,q+4,z?fg:bg,fg,1.1)
       if(k==='orbit'||k==='lamp')studio.wash(0,0,q*1.86,z?'#ffd98b65':'#00000000')
       star(0,0,q+1.35,fg,5,.53);star(0,0,q,z?v.gold||'#ffbd48':bg,5,.53)
      }
     })
    }
   }
   const score=(out.newBest?'新纪录  ':'得分 ')+out.score,recordLabel='最佳 '+record.best[level]
   if(tab){
    if(win)marks(263,253,30,12)
    else type('第 '+(level+1)+' 关',294,254,16,fg,750)
    line([54,285,336,285],fg+'63',1)
    type(score,54,317,25,sp,900,'left',174,mono)
    type(recordLabel,332,317,15,fg,690,'right',117)
    type(out.detail,195,367,16,fg,690,'center',287)
    for(let j=0;j<36;j++)box(54+j*7.9,390,6,5,win&&j<12*out.stars?sp:fg+'32')
   }else if(bill){
    for(let i=0;i<3;i++)box(55,286+i*35,278,1,fg+'3c')
    type(out.detail,195,304,15,fg,670,'center',276,font)
    type(score,59,339,17,fg,800,'left',139,font)
    type(recordLabel,330,339,15,fg,610,'right',130,font)
    if(win)marks(146,381,49,14)
    else type('第 '+(level+1)+' 关   ·   '+M.levels[level],195,382,15,sp,630,'center',285,font)
   }else{
    if(win){
     if(night){for(let d of [-1,1]){line([195+d*93,307,195+d*123,307],sp,.8);dot(195+d*92,307,2,sp)}}
     marks(144,308,51,night?18:16)
    }else type('第 '+(level+1)+' 关  ·  '+M.levels[level],195,304,17,fg,630,'center',285,font)
    type(out.detail,195,350,16,fg,650,'center',296,font)
    type(score+(out.newBest?'':'   ·   '+recordLabel),195,382,15,fg,540,'center',285,font)
   }


   const more=win&&level<N-1
   command(more?'next':'retry',54,412,282,61,more?'下一关':'立即再来',true)
   if(more){command('retry',54,499,134,51,'再玩本关');command('home',202,499,134,51,'返回选关')}
   else command('home',54,499,282,51,'选关与玩法')
  }
  c.restore()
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
   border(x,y,k,w,h)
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
 
 // replace palm bunting car block poster paint
 const B=illustrator(A),sky='#8bdbd2',sea='#007f91',deep='#003d49',chalk='#fff0cb',road='#184855',pep='#ed472b',yolk='#ffbb28',gold='#ffd950'
 const theme={kind:'rally',base:deep,top:sky,bot:deep,hg:deep,ft:deep,ink:deep,fg:chalk,bar:yolk,foot:chalk,paper:chalk,hot:gold,on:deep,stamp:'#b72917',nav:deep}
 function leaf(x,y,k,r,f){
  at(x,y,r,k,()=>{
   for(let j=-2;j<3;j++)at(0,0,j*.74,.94-abs(j)*.07,()=>{
    B.draw([0,0,[-3,-24,21,-54,71,-44],[46,-41,20,-32,0,0]],f)
    for(let i=0;i<8;i++){
     let u=i*.115,X=4+67*u,Y=-6-38*(2*u-u*u)
     B.draw([X,Y,[X+6,Y-3],[X+4+9*u,Y+12-i/2],[X,Y+4]],f)
    }
   })
  })
 }
 function hill(){
  path([0,173,24,161,78,181,165,170,210,213,243,245,312,248,349,224,390,230,390,312,0,312],'#51afa8')
  path([0,180,26,211,80,203,135,222,168,226,230,268,0,285],sea)
  box(0,270,390,208,sea)
  let rnd=seeded(91)
  for(let i=0;i<35;i++)box(rnd()*390,275+rnd()*85,5+rnd()*42,.8+rnd(),i%4?'#40b9be':chalk)
  for(let i=0;i<13;i++){
   let x=352+(i%4)*17-13*floor(i/4),y=209+18*floor(i/4)+sin(i*13)*14,w=17+i%3*3
   box(x,y,w,35,chalk);box(x+3,y+6,4,8,sea);box(x+w-9,y+5,5,8,deep)
   path([x-3,y,x+w/2,y-8,x+w+2,y],pep)
   path([x+w,y,x+w+13,y-1,x+w+13,y+33,x+w,y+35],'#f3a461')
  }
  path([282,269,330,249,357,267,390,258,390,288,299,288],deep)
  box(330,155,13,62,chalk);box(330,163,13,8,pep);box(328,151,18,4,deep);box(331,143,12,8,yolk)
  path([328,143,337,137,346,143],pep)
 }
 function pup(x,y,k,dog){
  at(x,y,0,k,()=>{
   let fur=dog?'#a64c29':'#ff8625'
   if(!dog){path([-24,-3,-23,-33,-7,-20,10,-21,23,-31,25,-4],fur,deep,2)}
   else for(let d of [-1,1])at(d*24,-7,-d*.5,1,()=>oval(0,2,9,18,'#512a21',deep,2))
   oval(0,0,26,24,fur,deep,2)
   if(dog)B.draw([-8,-21,[2,-25,9,-22],[2,-4],[16,21],[-12,21],[-4,-6]],chalk)
   else for(let j=-1;j<=1;j++)line([j*7,-20,j*6,-14],'#a43d22',3)
   oval(-2,10,dog?16:11,10,chalk);oval(-4,6,5,3,deep)
   B.wire([-7,13,[2,18,9,10]],deep,1.6)
   for(let i of [-1,1]){
    B.draw([i, -7,[i*22,-10],[i*20,7,i*4,8,i,-4]],deep)
    line([i*9,-6,i*6,-2],chalk,2)
   }
   line([-26,-7,26,-7],deep,3)
  })
 }
 function racer(x,y,k,r,t){
  at(x,y+1.6*sin(9*t),r,k,()=>{
   path([-196,55,135,47,257,70,-136,94],'#0b3440')
   for(let q of [[94,42,23],[14,60,32],[-135,62,28]]){
    let [a,b,d]=q
    oval(a,b,d,d*1.08,'#082f41');oval(a+5,b,d*.64,d*.81,'#081e30')
    oval(a+8,b,d*.54,d*.7,chalk);oval(a+9,b,d*.36,d*.51,pep);oval(a+10,b,5,8,yolk)
   }
   B.draw([-173,43,[-169,4,-140,-15,-94,-20],[-43,-58,33,-68,72,-38],[129,-17,139,6,134,37],[121,46],[123,9,96,9,80,50],[48,63],[42,14,3,4,-11,68],[-116,78],[-141,78,-171,68,-173,43]],yolk,deep,3)
   B.draw([-102,-14,[-56,-55,18,-69,67,-35],[83,-16],[3,1],[-107,-6]],'#208792',deep,3)
   B.draw([-36,-27,[-9,-34,32,-31,44,-23],[34,-9,-30,-3,-66,-12]],deep)
   path([27,-63,70,-58,101,-72,151,-78,122,-65,142,-53,95,-60,56,-49],pep)
   pup(-59,-49,.97,false);pup(10,-54,1.18,true)
   B.wire([-105,-14,[-69,-29,7,-31,47,-20],[63,-2]],chalk,3)
   path([-128,-8,-14,-17,29,9,11,10,-89,-4,-100,12,-141,13],'#ffe884')
   B.draw([-170,30,[-116,0,-47,5,-10,13],[-23,53],[-162,64]],'#f47625')
   B.draw([-156,27,[-112,20,-63,19,-29,26],[-44,48],[-149,55]],deep)
   for(let j=0;j<4;j++)line([-133+j*24,24,-123+j*24,47],sea,2.2)
   for(let q of [[-150,17,12],[-32,12,15]]){
    dot(...q,chalk,deep,2);dot(q[0]-2,q[1]-1,q[2]*.65,'#ffdf88')
   }
   line([-176,55,-156,64,-28,54],chalk,5)
   B.draw([48,5,[75,-8,108,-5,119,2],[96,-2,74,16,55,32]],pep)
   oval(36,2,14,17,chalk);B.type('1',36,2,20,deep,940,'center',20,B.mono)
  })
 }
 function coast(t){
  box(0,0,390,760,sky)
  dot(287,170,78,'#ffe37d')
  for(let j=0;j<4;j++)path([171+j*8,177+j*10,331+j*13,176+j*10,324+j*13,180+j*10],chalk)
  hill()
  const x=193+sin(t*.25)*18
  path([x,303,x+15,258,x+15,303],chalk);path([x+19,303,x+19,273,x+34,303],pep)
  path([x-3,305,x+43,305,x+38,310,x+2,310],deep)
  path([0,411,100,369,390,291,390,730,0,730],road)
  path([0,391,390,291,390,308,0,425],chalk)
  for(let i=0;i<10;i++){let x=i*48-35,y=392-x*.265;path([x,y,x+24,y-6,x+23,y+12,x-7,y+24],pep)}
  path([0,505,390,342,390,349,0,529],chalk)
  path([0,573,390,401,390,425,0,658],pep)
  for(let j=0;j<9;j++){let x=125+j*30,y=553-j*12;line([x,y,x+85,y-43],'#e5af6586',1.4)}
  B.wire([-20,408,[26,302,53,254]],deep,11);leaf(42,264,1.36,.34,deep)
  racer(231,397,1.04,-.15,t)
  B.grain(804,0,0,390,520,'#04283b2e',950)
 }
 function cover(t,u){
  coast(t)
  B.offset(15,118,-.22,-.076,()=>{
   B.stroke(M.name,3,5,56,deep,deep,4,920,'left',345)
   B.stroke(M.name,0,0,56,chalk,deep,3,920,'left',345)
   box(16,47,187,24,pep)
   B.type('环岛三站  ·  玩具车赛',109,59,14,chalk,800)
   for(let i=0;i<6;i++)box(212+12*i,47,7,24,i%2?deep:chalk)
  })
  path([0,551,390,467,390,760,0,760],deep)
  B.type('换道躲软垫，沿路收集鱼干',195,548,16,chalk,660)
  u.pick(chalk,gold,594,1)
  u.startMark('发车',z=>{
   B.offset(0,0,-.24,0,()=>{
    box(-143,-30,286,60,gold)
    for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(-143+i*15,-30+j*15,15,15,(i+j)%2?chalk:deep)
    for(let j=0;j<3;j++)box(153+9*j,-30,4,60,j?pep:gold)
   })
   B.offset(31,0,-.16,0,()=>B.type(z,0,0,24,deep,900,'center',104,B.gothic,9))
  })
  u.detail(chalk)
 }
 function poster(t){at(0,-211,0,1,()=>coast(t))}
 function tile(){
  box(0,0,256,256,sea);dot(189,56,112,sky)
  for(let j=0;j<3;j++)line([0,68+18*j,75,51+18*j],gold,4)
  racer(194,171,1.1,-.19,.1)
 }

 function mini(x,y,k,a,t){
  at(x,y,a,k,()=>{
   for(let i of [-1,1])for(let j of [-1,1])box(i*24-5,j*23-8,10,19,'#0c2433',3)
   box(-25,-38,50,79,yolk,13,deep,1.9)
   box(-23,-32,46,61,gold,9);box(-4,-38,8,78,pep)
   for(let i of [-1,1]){box(i*14-5,-37,10,6,chalk,2);box(i*16-6,32,12,5,pep,1)}
   box(-21,-13,42,33,deep,6);box(-19,-12,38,9,sea,3)
   for(let i of [-1,1])pup(i*10,10+sin(t*12)*.6,.365,i>0)
   box(-28,35,56,5,chalk,3,deep,1.25)
  })
 }
 function cushion(x,y){
  at(x,y,0,1,()=>{
   box(-36,-12,72,33,'#00122969',8)
   box(-35,-15,70,30,'#ab3440',8,deep,1.4);box(-35,-15,70,23,pep,7,chalk,1)
   for(let i=-1;i<=1;i++){let x=i*19;path([x-1,-14,x+8,-14,x+1,7,x-8,7],chalk)}
   line([-28,-10,27,-10],'#ffffde80',2)
  })
 }
 function token(x,y,t){
  dot(x,y+3,18,'#ca6220',deep,1.6)
  dot(x,y,18,yolk,chalk,1.6);dot(x,y,15,null,'#c25d1d',1)
  at(x,y,-.5,1,()=>{
   path([-12,-5,-6,-1,-6,1,-12,5],deep)
   oval(2,0,9,5,deep);dot(6,-1,1.45,chalk)
  })
  star(x+12,y-13,4+2*sin(t*5),chalk)
 }
 function paint(){
  const t=R.time,d=s.meters,n=R.level
  box(0,0,390,760,[sea,'#286a8c','#182348'][n])
  box(46,0,299,760,['#335567','#263c55','#202343'][n])
  for(let j=0;j<3;j++){
   let x=lane(j)
   box(x-33,0,67,760,'#10142a17')
   for(let i=0;i<4;i++){
    let y=(d+i*209)%836-70
    line([x-12,y+9,x,y,x+12,y+9],'#a0d2d326',3.3)
   }
  }
  for(let i=0;i<14;i++){
   let y=(i*59+d)%826-59
   for(let x of [42,340]){box(x,y,8,60,chalk);box(x,y,8,29,pep)}
   for(let x of [145,245])box(x-2,y,3.5,26,'#fff6d49b',.7)
   for(let x of [0,349]){
    if(n===0){
     box(x+i%5*5,y,2,21,sky);box(x+27,y+19,1,26,sky)
    }else if(n===1){
     box(x+4,y,33,56,'#112e4a',1);box(x+13,y+4,14,40,'#58e6da',2);box(x+17,y+6,6,35,chalk,1)
    }else{star(x+22,y,4,chalk);B.wash(x+22,y,26,'#ffcb6691')}
   }
  }
  if(!n)for(let j=0;j<10;j++){
   let x=j%2?382:5,y=(j*106+d)%1060-83
   leaf(x+16,y+42,.81,j%2?2.1:.4,'#13252642')
   leaf(x,y,.78,j%2?2.1:.4,deep);leaf(x,y-4,.65,j%2?2.38:.26,'#15b790')
  }
  if(n===2)path([s.x-23,489,s.x-87,236,s.x+85,236,s.x+21,489],grad(225,284,'#fffdc000','#ffffad5b'))
  for(let row of s.rows){
   const y=520-row.pos+d
   if(y< -50||y>760)continue
   if(!row.found)token(lane(row.safe),y,t)
   if(!row.crash)for(const i of row.closed)cushion(lane(i),y)
  }
  const f=520-(s.goal-d)
  if(f>-50){for(let j=0;j<20;j++)for(let i=0;i<2;i++)box(45+j*15,f+i*15,15,15,(i+j)%2?deep:chalk)
   box(145,f-30,100,30,yolk);B.type('终 点',195,f-15,16,deep,900)}
  for(let j=0;j<4;j++)for(let i of [-1,1]){const y=557+(t*175+14*j)%59;line([s.x+19*i,y,s.x+20*i,y+7],'#fff9d99c',1.6)}
  if(!s.inv||floor(s.inv*10)%2===0)mini(s.x,520,.91,clamp((lane(s.lane)-s.x)*.002,-.18,.18),t)
  if(R.elapsed<2.2&&s.lane===1&&abs(s.x-195)<2){arrow(95,520,PI,1.4,chalk);arrow(295,520,0,1.4,chalk)}
  R.hud(floor(d/10)+' / '+floor(s.goal/10)+' 米',s.fish+' 条鱼干',d/s.goal)
  R.tip(R.elapsed<3.4?'左滑、右滑，或点赛道':'避开软垫，捡金色鱼干','剩余机会  '+s.life+'    ·    得分  '+score())
  for(let i=0;i<2;i++)heart(211+i*21,34,8,s.life>i?'#ff6545':'#6c7d82')
 }
 function badgeArt(){racer(4,0,.31,-.13,.15)}
 return {start,step,paint,control,poster,cover,tile,theme,badge:badgeArt,read:()=>s}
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