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
 // [shots, wind acceleration, targets, solid ledges]. World units are CSS pixels.
 const levels=[
   [3,0,[[273,368]],[]],
   [3,0,[[299,260]],[[128,390,87,24]]],
   [4,0,[[142,304],[319,412]],[[219,446,49,108]]],
   [3,0,[[317,348]],[[190,277,34,283]]],
   [4,0,[[130,197],[318,315]],[[178,256,42,306],[275,397,83,22]]],
   [4,-74,[[295,270],[124,389]],[[174,353,66,29],[297,375,33,172]]],
   [4,50,[[57,238],[322,425],[280,182]],[[114,282,79,22],[219,340,54,180]]],
   [4,-36,[[45,280],[225,167],[342,356]],[[129,253,36,191],[243,292,52,24],[247,456,107,28]]]
 ]
 const O={x:88,y:576},rad=13
 function start(l){
   let [ammo,wind,points,walls]=levels[l]
   s={ammo,wind,birds:points.map(([x,y])=>({x,y,free:false})),walls,aim:null,ball:null,saved:0,trace:[],used:0}
 }
 function flight(b,dt){
   b.vx+=s.wind*dt;b.vy+=736*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.age+=dt
   if(b.x<rad||b.x>390-rad){b.x=clamp(b.x,rad,390-rad);b.vx*=-.8;b.bounces++}
   if(b.y<93+rad){b.y=93+rad;b.vy=abs(b.vy)*.72;b.bounces++}
   for(const [x,y,w,h] of s.walls){
     const dx=b.x-clamp(b.x,x,x+w),dy=b.y-clamp(b.y,y,y+h),d=hypot(dx,dy)
     if(d>=rad||d<.0001)continue
     const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny
     b.x+=nx*(rad-d);b.y+=ny*(rad-d)
     if(vn<0){b.vx-=1.77*vn*nx;b.vy-=1.77*vn*ny;b.bounces++}
   }
   return b.y<682&&b.age<3.3&&b.bounces<6
 }
 function predict(a){return {x:O.x,y:O.y,vx:a.dx*6.96,vy:a.dy*6.96,bounces:0,age:0}}
 function control(kind,x,y,o){
   if(s.ball)return
   if(kind==='cancel'){s.aim=null;return}
   if(kind==='down'&&y>=350)s.aim={dx:0,dy:0}
   if(!s.aim)return
   let dx=o.x-x,dy=min(0,o.y-y),length=hypot(dx,dy),f=min(1,121/max(1,length))
   s.aim={dx:dx*f,dy:dy*f}
   if(kind==='up'){
     if(length>22&&dy<-15){s.ball=predict(s.aim);s.ammo--;s.used++;s.trace=[];R.audio('whoosh')}
     else R.say('往下拉一段距离，再松手',1.1)
     s.aim=null
   }
 }
 function step(dt){
   const b=s.ball
   if(!b)return
   const before=b.bounces,alive=flight(b,dt)
   if(b.bounces>before){if(b.bounces===1)R.pop('反弹！',b.x,b.y-12);R.audio('drop');R.burst(b.x,b.y,'#fff3a5',5,40)}
   if(!s.trace.length||b.age-s.trace[s.trace.length-1].age>.04)s.trace.push({x:b.x,y:b.y,age:b.age})
   for(const q of s.birds){
     if(q.free||hypot(b.x-q.x,b.y-q.y)>rad+28)continue
     q.free=true;s.saved++;q.t=R.elapsed;R.burst(q.x,q.y,'#ffcc27',24);R.audio('pick');R.pop('救到啦！',q.x,q.y-36)
     if(s.saved===s.birds.length)return R.finish(true,500*s.saved+s.ammo*180,'用 '+s.used+' 球接回 '+s.saved+' 只雏鸟',s.used<=s.birds.length?3:s.ammo>0?2:1)
   }
   if(!alive){s.ball=null;if(s.ammo===0)R.finish(false,500*s.saved,'救援球用完了，还剩 '+(s.birds.length-s.saved)+' 只')}
 }
 
 // replace bird orb ball sky tower sling poster paint
 const B=illustrator(A),pine='#123c35',ash='#345246',cloth='#f1d899',paper='#fff1ce',clay='#a7452e',pine2='#1c6554',hazel='#724428',skyBlue='#94cfbc'
 const theme={kind:'vellum',base:pine,top:pine,bot:pine,hg:pine,ft:pine,ink:pine,fg:paper,bar:cloth,foot:paper,paper:paper,hot:clay,on:paper,stamp:clay,nav:paper,ser:true}
 function cloudband(x,y,k,f){
  at(x,y,0,k,()=>{
   B.draw([0,0,[4,-5,18,-5,29,-5],[34,-18,46,-13,59,-17],[71,-34,91,-26,97,-11],[117,-9,121,-3,148,-3],[162,0],[39,3]],f)
   box(36,7,78,2,f)
  })
 }
 function peak(x,y,w,h,f,shade){
  at(x,y,0,1,()=>{
   path([-w*.5,h,-w*.32,h*.47,-w*.18,h*.31,-w*.125,h*.23,-w*.085,h*.21,0,0,w*.22,h*.47,w*.27,h*.49,w*.5,h],f)
   path([0,0,w*.22,h*.47,w*.27,h*.49,w*.5,h,w*.19,h,w*.12,h*.8,w*.16,h*.77,w*.05,h*.51],shade)
   path([-w*.203,h*.34,-w*.125,h*.23,-w*.085,h*.21,0,0,w*.15,h*.32,w*.07,h*.24,w*.075,h*.38,0,h*.21,-w*.075,h*.34,-w*.056,h*.23],paper)
  })
 }
 function crags(t){
  box(0,0,390,760,skyBlue)
  dot(290,185,76,'#ffd585')
  for(let i=0;i<4;i++)cloudband(-56+i*112+sin(t*.17+i)*14,113+i*71,1.5, paper)
  peak(50,245,453,301,'#72ad91','#478475')
  peak(282,202,424,348,'#82b494','#478475')
  peak(198,313,432,284,'#388579','#2a6f66')
  B.draw([0,350,[161,496,261,455,390,393],[390,760],[0,760]],pine2)
  for(let i=-1;i<23;i++){
   let x=i*18,y=524-107*Math.pow(cos(x*.0083),2),h=36+39*cos(i*128)
   for(let j=0;j<3;j++){
    const w=7+j*5,z=y-h+j*h*.37
    path([x-w,z+h*.85,x,z,x+w,z+h*.85],pine)
   }
   box(x-10,y-1,21,249,pine)
  }
 }
 function chick(x,y,k,a,t){
  at(x,y,a,k,()=>{
   for(let d of [-1,1]){
    at(3,18,d*.37,1,()=>{line([d*6,0,d*9,16,d*13,13],'#fe8b2a',3.4);line([d*9,15,d*7,18],'#fe8b2a',2.8)})
   }
   B.draw([-29,-7,[-25,-30,-12,-26,-12,-26],[-25,-35,-20,-45,-18,-43],[-10,-43,-2,-31],[-3,-39,1,-46,7,-42],[14,-38,12,-27],[31,-18,32,13,15,26],[-17,48,-35,18,-29,-7]],'#fcb43e',pine,1.7)
   oval(0,14,21,17,'#ffe8aa')
   B.draw([-10,17,[-39,6,-32,25,-56,30],[-43,37,-17,24,-2,22]],'#b63727',pine,1.3)
   B.draw([-24,5,[-9,11,16,7,27,1],[23,12],[-7,27,-26,14]],'#d54c28',pine,1.4)
   for(let d of [-1,1]){
    c.save();c.scale(d,1)
    at(21,5,-.55+.25*sin(t*6),1,()=>{
     B.draw([0,1,[5,-18,32,-22,37,-22],[35,-12,23,-7],[31,-4,18,1],[27,12,2,11,0,1]],'#ffce59',pine,1.3)
     B.wire([6,-1,[10,0,25,-11]],'#eb7635',2)
    })
    oval(12,-8,4,5,pine);dot(13,-9,1.3,paper)
    oval(17,-1,4,2,'#ed7335')
    c.restore()
   }
   path([-7,-3,0,-6,7,-3,0,2],clay)
  })
 }
 function sphere(x,y,r){
  dot(x,y,r,paper,pine,1.6)
  dot(x,y,r*.82,clay);star(x,y,r*.65,paper,5,.55)
 }
 function patch(t){
  crags(t);B.grain(2,0,20,390,490,'#6232182d',800)
  B.wire([18,488,[55,353,101,268,191,272]],paper,1.1)
  for(let i=0;i<15;i++){
   let a=PI+1.38*i/15;dot(212+147*cos(a),434+150*sin(a),3.5,paper)
  }
  sphere(84,331+8*cos(t*2),22)
  chick(220,279+sin(t*2.6)*4,2.62,-.32,t)
  for(let i=0;i<4;i++)star(60+i*84,200+sin(i*12.84)*70,9,paper)
 }
 function seal(x,y,r){
  at(x,y,-.24,r/50,()=>{
   dot(0,0,50,clay,paper,2)
   dot(0,0,44,null,cloth,1.4)
   B.type('山谷',0,-15,19,paper,800,'center',57,B.serif)
   B.type('救援队',0,10,17,paper,760,'center',63,B.serif)
   for(let i=-1;i<2;i++)star(10*i,27,3.5,cloth,5,.45)
  })
 }
 function cover(t,u){
  box(0,0,390,760,pine);B.grain(122,0,0,390,760,'#e5d07b35',760)
  B.type('山野来信',195,35,15,paper,690,'center',142,B.serif,6)
  for(let i of [-1,1])line([195+67*i,34,195+125*i,34],paper,.96)
  at(195,290,-.055,1,()=>{
   box(-163,-211,326,428,paper)
   for(let i=0;i<19;i++)for(let j of [-1,1])dot(-157+i*17.5,j>0?217:-211,4.5,pine)
   for(let i=0;i<24;i++)for(let j of [-1,1])dot(j*163,-198+i*17.5,4.5,pine)
   box(-148,-193,296,387,null,0,pine,1.6)
   c.translate(-195,-292)
   clip(51,102,288,380,()=>{patch(t)})
   B.cut(81,383,228,73,pine,17,cloth,1.6)
   B.type(M.name,195,421,46,paper,880,'center',206,B.serif)
  })
  seal(310,144,44)
  B.type('向下拉，松手让救援球飞向雏鸟',195,540,16,paper,630,'center',320,B.serif)
  u.pick(paper,cloth,592,1)
  u.startMark('出发救援',title=>{
   B.cut(-140,-30,280,60,cloth,12)
   B.cut(-135,-25,270,50,null,10,hazel,1.3)
   for(let d of [-1,1])star(102*d,0,9,clay,5,.47)
   B.type(title,0,0,22,pine,770,'center',189,B.serif,3)
  })
  u.detail(cloth)
 }
 function poster(t){at(0,-139,0,1,()=>patch(t))}
 function tile(){box(0,0,256,256,skyBlue);dot(122,117,106,paper)
  peak(54,142,220,116,pine2,pine);peak(208,98,241,159,pine2,pine)
  chick(134,134,2.99,-.23,.2);sphere(44,201,24)}
 function rock(x,y,w,h){
  box(x+2,y+5,w,h,'#0f3e3669',4)
  box(x,y,w,h,'#79614c',3,pine,1.8)
  box(x+3,y+3,w-8,h-7,'#bb9067',1)
  for(let j=18;j<h-3;j+=19){
   let d=(j%3+1)*.2*w
   line([x+1,y+j,x+w-1,y+j],hazel,1)
   line([x+d,y+j-16,x+d,y+j],hazel,1)
  }
  box(x,y,w,5,pine2,2);box(x,y,w,2,mintRock)
 }
 const mintRock='#d3ea96'
 function slingAim(x,y){
  for(let d of [-1,1]){
   let pts=[88,639,88,601,88+d*24,580,88+d*24,558]
   line(pts,pine,13);line(pts,'#c67942',8)
   line([88+d*24,565,x,y],clay,4.1)
   box(81+d*24,560,14,11,cloth,3,pine,1.1)
  }
 }
 function paint(){
  let t=R.time
  at(0,0,0,1,()=>{
   box(0,0,390,760,'#b2daca')
   for(let i=0;i<4;i++)cloudband(-60+i*124+sin(i+t*.32)*19,171+(i%3)*103,1.18,'#eaf0d4')
   alpha(.44,()=>{
    peak(368,359,454,331,'#5c9680','#2c7c73')
    peak(69,398,414,319,'#8db68c',pine2)
   })
   box(0,92,390,2,pine)
  })
  for(let w of s.walls)rock(...w)
  for(let q of s.birds){
   if(!q.free){
    dot(q.x,q.y,28,'#fffbe7b0',pine2,1.6);arc(q.x,q.y,24,3.3,4.1,paper,3)
    chick(q.x,q.y+1,.57,.12*sin(t*2.4),t)
   }else {let age=R.elapsed-q.t;if(age<2)chick(q.x+48*age,q.y-age*218,.67,-.4,t*2)}
  }
  for(const p of s.trace)dot(p.x,p.y,2.4,'#18493a69')
  let a=s.aim
  if(a){
   const b=predict(a)
   for(let i=0;i<145;i++){
    if(!flight(b,1/120))break
    if(i%5===0)dot(b.x,b.y,3.2,paper,pine,1.25)
    if(s.birds.some(q=>!q.free&&hypot(b.x-q.x,b.y-q.y)<41)){star(b.x,b.y,14,pine,5,.55);star(b.x,b.y,10,cloth,5,.55);break}
   }
  }
  let x=88-(a?a.dx*.32:0),y=576-(a?a.dy*.32:0)
  rock(14,640,152,64);slingAim(x,y)
  if(s.ball)sphere(s.ball.x,s.ball.y,rad);else sphere(x,y,rad)
  if(!a&&!s.used&&!s.ball){
   const f=clamp((R.elapsed%2-.12)/1.25,0,1)
   line([212,501,178,581],pine,3);arrow(178,581,1.98,1.4,pine)
   dot(212-34*f,501+80*f,10,paper,pine,2)
  }
  if(a){B.cut(248,613,111,36,pine,9);B.type('力度 '+round(100*hypot(a.dx,a.dy)/121)+'%',303,631,14,paper,790)}
  R.hud('救援  '+s.saved+' / '+s.birds.length,'余 '+s.ammo+' 球',s.saved/s.birds.length)
  if(s.wind){B.cut(122,99,146,32,pine,8);B.type(s.wind<0?'←  风往左吹':'风往右吹  →',195,115,15,paper,730)}
  R.tip(a?'松手弹出　·　回拉到起点取消':'在下半屏按住，向下拉再松手','往左下拉就向右上飞，虚线显示轨迹')
 }
 function badgeArt(){chick(0,0,.76,-.17,.12)}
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

startTT({"id":"08","slug":"rescue","name":"弹射救援","en":"技巧  ·  后拉松手","type":"技巧","verb":"后拉松手","tag":"让救援球飞到雏鸟身边","goal":"用救援球接回所有雏鸟","how":"在下半屏往回拉，松手弹出","tip":"看准弧线，利用石台反弹","bg":"#19477b","paper":"#fff4d7","accent":"#ffba48","levels":["出发","天窗","双塔","飞越","高墙","长风","山谷","归巢"],"star":"用球数不多于雏鸟数"},make)
})();