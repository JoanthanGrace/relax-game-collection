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
 const levels=[{"n":3,"gaps":[6],"pieces":[[[0,1],[0,2],[0,0]],[[0,0],[0,1],[0,2]],[[0,1],[0,0]]]},{"n":4,"gaps":[4,9],"pieces":[[[0,0],[1,0],[1,1],[2,0]],[[1,0],[1,1],[0,1],[0,2]],[[1,1],[0,1],[1,0]],[[0,0],[0,1],[1,1]]]},{"n":4,"gaps":[3],"pieces":[[[1,0],[0,0],[1,1],[0,1]],[[0,0],[1,0],[2,0]],[[0,1],[0,2],[0,0]],[[0,1],[0,0],[0,2]],[[0,0],[1,0]]]},{"n":4,"gaps":[],"pieces":[[[1,0],[1,1],[0,1],[0,0]],[[0,0],[1,0],[1,1],[0,1]],[[0,0],[0,1],[1,0],[2,0]],[[1,1],[0,1],[2,1],[2,0]]]},{"n":5,"gaps":[4,8,9,13,18,23],"pieces":[[[2,1],[2,0],[1,0],[1,1],[0,0]],[[1,0],[1,1],[2,0],[0,0]],[[0,1],[0,0],[1,1],[2,1]],[[0,2],[0,1],[0,0]],[[0,1],[1,1],[0,0]]]},{"n":5,"gaps":[2,19,21],"pieces":[[[1,1],[0,1],[2,1],[0,0],[0,2]],[[1,2],[1,1],[1,0],[0,0]],[[0,1],[1,1],[2,1],[1,0]],[[0,0],[1,0],[0,1]],[[0,1],[0,0],[1,1]],[[1,1],[1,0],[0,0]]]},{"n":5,"gaps":[1,16],"pieces":[[[0,0],[0,1],[0,2],[1,2],[1,0]],[[2,1],[1,1],[0,1],[2,0]],[[1,1],[0,1],[1,0],[2,0]],[[0,1],[1,1],[2,1],[0,0]],[[1,0],[2,0],[0,0]],[[1,0],[0,0],[2,0]]]},{"n":5,"gaps":[],"pieces":[[[0,1],[0,0],[1,0],[1,1],[2,0]],[[1,0],[1,1],[0,1],[0,0],[0,2]],[[0,1],[1,1],[1,0],[2,0]],[[0,2],[1,2],[1,1],[1,0]],[[0,0],[0,1],[1,1],[1,0]],[[1,1],[1,0],[0,0]]]}]
 const palettes=[['#ff795e','#d64545'],['#5bd5c9','#228b9c'],['#ffc842','#da8723'],['#a394ff','#7263c8'],['#f394cb','#c65389'],['#96db68','#4b9b54']]
 function start(l){
   let {n,gaps,pieces}=levels[l]
   const d=288/n
   s={n,d,gaps,pieces,slots:pieces.map((p,i)=>{
     const w=max(...p.map(v=>v[0]))+1,h=max(...p.map(v=>v[1]))+1
     const count=pieces.length===4?2:3,rows=Math.ceil(pieces.length/count),row=floor(i/count)
     const len=min(count,pieces.length-row*count)
     const x=195+(i%count-(len-1)/2)*114,y=570+(row-(rows-1)/2)*94,k=min(27,79/max(w,h))
     return {x,y,w,h,k}
   }),placed:pieces.map(()=>null),select:-1,drag:null,moves:0}
 }
 const X=51,Y=161
 function can(i,x,y){
   let taken=s.gaps.slice()
   s.placed.forEach((p,j)=>{if(p&&j!==i)for(let [u,v] of s.pieces[j])taken.push(p.x+u+(p.y+v)*s.n)})
   return s.pieces[i].every(([u,v])=>x+u>=0&&x+u<s.n&&y+v>=0&&y+v<s.n&&!taken.includes(x+u+(y+v)*s.n))
 }
 function count(){return s.placed.filter(Boolean).length}
 function putPiece(i,x,y){
   if(!can(i,x,y))return false
   s.placed[i]={x,y};s.moves++;s.select=-1;R.audio('drop');R.burst(X+(x+.45)*s.d,Y+(y+.54)*s.d,'#ffdf65',9,74)
   if(count()===s.pieces.length)R.finish(true,max(200,s.n*s.n*80-s.moves*18-floor(R.elapsed)),'嵌合成功，放置了 '+s.moves+' 次',s.moves===count()?3:s.moves<=count()+3?2:1)
   return true
 }
 // Try tiling the empty area while respecting pieces the player already placed.
 function hint(){
   const used=new Set(s.gaps),ids=[],route=[]
   s.placed.forEach((p,i)=>{if(p){for(let [u,v] of s.pieces[i])used.add(p.x+u+(p.y+v)*s.n)}else ids.push(i)})
   ids.sort((a,b)=>s.pieces[b].length-s.pieces[a].length)
   function place(t){
     if(t===ids.length)return true
     const i=ids[t],q=s.slots[i]
     for(let y=0;y<=s.n-q.h;y++)for(let x=0;x<=s.n-q.w;x++){
       let a=s.pieces[i].map(([u,v])=>x+u+(y+v)*s.n)
       if(a.some(id=>used.has(id)))continue
       a.forEach(id=>used.add(id));route.push({i,x,y})
       if(place(t+1))return true
       route.pop();a.forEach(id=>used.delete(id))
     }
     return false
   }
   if(place(0)){s.guide=route[0];s.select=route[0].i;R.say('已选好一块，放到亮框里')}
   else{s.select=-1;R.say('当前摆法无法填满，先取回一块',2)}
   R.audio('tap')
 }
 function control(type,x,y){
   if(type==='cancel'){s.drag=null;return}
   if(type==='down'){
     if(x>281&&y>85&&y<147){hint();return}
     let a=floor((x-X)/s.d),b=floor((y-Y)/s.d)
     const tip=s.guide;s.guide=null
     if(a>=0&&b>=0&&a<s.n&&b<s.n){
       if(s.select>=0){
         const i=s.select
         if(tip&&tip.i===i&&s.pieces[i].some(([u,v])=>tip.x+u===a&&tip.y+v===b)){
           putPiece(i,tip.x,tip.y);return
         }
         for(let [u,v] of [[0,0],...s.pieces[i]]){if(putPiece(i,a-u,b-v))return}
         R.say('这里放不下，试试别的位置');s.select=-1;return
       }
       for(let i=0;i<s.placed.length;i++){
         const p=s.placed[i]
         if(p&&s.pieces[i].some(([u,v])=>p.x+u===a&&p.y+v===b)){
           s.drag={i,u:a-p.x,v:b-p.y,sx:x,sy:y,from:true,moved:false};break
         }
       }
     }else if(y>=470){
       const i=s.slots.findIndex((q,j)=>!s.placed[j]&&abs(x-q.x)<54&&abs(y-q.y)<45)
       if(i<0){s.select=-1;return}
       const q=s.slots[i]
       const [u,v]=s.pieces[i].slice().sort(([a,b],[e,f])=>hypot(q.x+(a+.5-q.w/2)*q.k-x,q.y+(b+.5-q.h/2)*q.k-y)-hypot(q.x+(e+.5-q.w/2)*q.k-x,q.y+(f+.5-q.h/2)*q.k-y))[0]
       s.drag={i,u,v,sx:x,sy:y,from:false,moved:false}
     }else s.select=-1
   }
   const g=s.drag;if(!g)return
   if(hypot(x-g.sx,y-g.sy)>7)g.moved=true
   const slot=s.slots[g.i]
   g.x=x-(g.u+.5)*s.d;g.y=y-(g.v+.5)*s.d
   g.a=clamp(round((g.x-X)/s.d),0,s.n-slot.w);g.b=clamp(round((g.y-Y)/s.d),0,s.n-slot.h)
   g.near=x>15&&x<375&&y>Y-25&&y<Y+311
   g.ok=g.near&&can(g.i,g.a,g.b)
   if(type==='up'){
     if(!g.moved){
       if(g.from){s.placed[g.i]=null;s.select=-1}
       else s.select=s.select===g.i?-1:g.i
       R.audio('tap')
     }else if(g.ok)putPiece(g.i,g.a,g.b)
     else if(g.from&&!g.near&&y>460){s.placed[g.i]=null;R.audio('tap')}
     else if(g.near){R.audio('hit');R.say('拼块重叠了，换个位置',.85)}
     s.drag=null
   }
 }
 function step(){}
 // replace block bot poster piece paint
 const B=illustrator(A),straw='#edcc94',thread='#553b37',pink='#b04855',cotton='#fff0c9',fir='#28635b',tan='#bb7948'
 const swatch=[['#d95c59','#903b48'],['#409186','#246265'],['#e9ac3b','#a66b28'],['#6879a6','#454b7b'],['#d17a99','#975071'],['#8a9b52','#49673c']]
 const theme={kind:'sew',base:straw,top:straw,bot:straw,hg:fir,ft:fir,fg:cotton,foot:cotton,trim:cotton,bar:straw,ink:thread,paper:cotton,hot:pink,on:cotton,stamp:fir,nav:thread,ser:true}
 function button(x,y,k,f,a=0){
  at(x,y,a,k,()=>{
   dot(1,2,14,'#70453763');dot(0,0,13,f,thread,1.15);dot(0,0,10,null,cotton+'ab',1.3)
   for(let i of [-1,1])for(let j of [-1,1])dot(i*3,j*3,1.95,thread)
   line([-3,-3,3,3],cotton,1.7);line([3,-3,-3,3],cotton,1.7)
  })
 }
 function daisy(x,y,r,col,cen){
  at(x,y,0,r/8,()=>{for(let j=0;j<5;j++)at(0,0,TAU*j/5,1,()=>oval(0,-4.4,2.4,3.9,col));dot(0,0,2.5,cen)})
 }
 function square(x,y,d,n,mini=false){
  const [f,r]=swatch[n%6],lite='#fff9de40'
  at(x,y,0,d/54,()=>{
   box(1.4,3,51.2,50,r,6);box(1.4,1,51.2,49,f,6,r,1.1)
   if(n===0||n===3){
    for(let i=0;i<4;i++){
     box(5+i*12,3,5,45,lite)
     if(n===0)box(3,6+i*12,48,4,lite)
     else box(3,9+i*12,47,1.5,lite)
    }
   }else if(n===1||n===4){
    if(mini){for(let i=0;i<2;i++)for(let j=0;j<2;j++)dot(15+i*24,14+j*24,4,cotton)}
    else {
     for(let i=0;i<4;i++)daisy(i%2*21+16,15+19*floor(i/2),5+i%2,cotton,n===1?'#ffb64a':fir)
    }
   }else if(n===2){
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)dot(i*13+13,13+j*13,2.2,cotton)
   }else{
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)at(i*13+14,17+j*16,j?.61:-.61,1,()=>oval(0,0,3.7,7,'#e8ecab'))
   }
   if(!mini)B.stitched(6,6,42,39,'#fff2cae0',8,1.42)
   else line([8,6,45,6],cotton+'cc',1.7)
  })
 }
 function burlap(){
  box(0,0,390,760,straw)
  for(let i=0;i<390;i+=6)box(i,0,1.6,760,'#a368391a')
  for(let i=0;i<760;i+=6)box(0,i,390,1.4,'#fff4e036')
  B.grain(413,0,0,390,760,'#9d6f3940',480)
 }
 function bear(x,y,k,t){
  at(x,y,.05*sin(t*1.7),k,()=>{
   for(let d of [-1,1]){
    dot(d*57,-50,30,tan,thread,2)
    dot(d*57,-50,18,straw,thread,1.15)
   }
   oval(0,5,85,73,'#d69255',thread,2.5)
   oval(0,2,77,67,null,'#ffe2ae',1.4)
   line([0,-65,0,67],'#a05930',1.6)
   for(let i=0;i<14;i++)line([-4,-61+i*9,4,-58+i*9],cotton,2)
   B.grain(3,-58,-42,120,84,'#7a482c57',146)
   for(let d of [-1,1]){
    button(d*32,-7,.97,thread,d*.27)
    oval(d*48,16,11,6,'#de7352')
   }
   oval(0,28,40,32,cotton,thread,1.5)
   oval(0,20,14,10,thread)
   B.wire([0,26,[0,36],[-6,45,-13,35]],thread,2.7)
   B.wire([0,36,[8,45,13,35]],thread,2.7)
   at(-41,-40,-.31,1,()=>{box(-18,-14,36,27,fir,4);B.stitched(-14,-10,28,20,cotton,6);daisy(0,0,7,cotton,tan)})
  })
 }
 function quilt(t){
  burlap()
  B.wire([-24,172,[85,85,128,256,31,246],[4,238,25,133,344,267],[427,294,396,333,353,353]],pink,2.4)
  bear(193,257,1.22,t)
  at(195,384,.06,1,()=>{
   box(-162,-66,324,139,'#96634463',10)
   box(-165,-71,330,137,thread,11);box(-162,-68,324,132,cotton,9)
   for(let i=0;i<10;i++){
    if(i===3)continue
    square(-155+(i%5)*62,-64+floor(i/5)*62,62,[0,1,5,2,4,3,2,0,1,5][i])
   }
   box(35,-60,53,51,'#d1a279',6);B.stitched(40,-55,43,40,thread)
   at(81,-105+sin(t*3)*5,.29,1,()=>square(-31,-31,62,2))
   for(let d of [-1,1]){
    oval(d*122,-71,31,22,'#d69255',thread,2)
    for(let j=-1;j<=1;j++)line([d*122+j*11,-64,d*122+j*11,-52],thread,1.4)
   }
  })
  button(49,264,.96,pink,-.4);button(336,216,1.34,fir,.7)
  daisy(55,208,12,cotton,clayBrown)
 }
 const clayBrown='#ad4a2f'
 function cover(t,u){
  quilt(t)
  at(195,97,-.044,1,()=>{
   box(-166,-31,332,78,'#9e6a46a6',8)
   box(-166,-40,332,80,fir,8);B.stitched(-158,-32,316,64,cotton,8,1.45)
   B.type(M.name,0,0,43,cotton,810,'center',286,B.serif)
  })
  B.type('把拼块拖进空槽，缝好整张小毯子',195,506,16,thread,670,'center',331,B.serif)
  B.stitched(47,541,296,1,thread,8,.68)
  u.pick(thread,fir,585,2,cotton)
  u.startMark('动手拼一拼',z=>{
   box(-140,-21,280,60,'#833d39',16);box(-140,-30,280,61,pink,15)
   B.stitched(-129,-22,258,45,cotton,8,1.6)
   for(let d of [-1,1])button(d*107,0,.89,straw,.5)
   B.type(z,0,0,21,cotton,780,'center',173,B.serif,1.75)
  })
  u.detail(thread)
 }
 function poster(t){at(0,-180,0,1,()=>quilt(t))}
 function tile(){
  burlap();bear(128,115,1.34,.4)
  for(let i=0;i<4;i++)square(i*64,193,64,[1,0,2,5][i])
 }
 function piece(i,x,y,k){
  for(let [a,b] of s.pieces[i])square(x+a*k,y+b*k,k,i,k<31)
 }
 function paint(){
  burlap()
  B.type(s.select<0?'把拼块放进空槽':'点一下要放入的格子',35,117,17,thread,740,'left',228,B.serif)
  box(282,96,82,41,pink,11);B.stitched(288,101,70,30,cotton,6)
  B.type('提示',323,116,16,cotton,760)
  box(36,149,318,319,'#66432c5c',14);box(36,146,318,318,thread,14);B.stitched(42,152,306,306,cotton,9,1.1)
  for(let i=0;i<s.n*s.n;i++){
   let x=X+(i%s.n)*s.d,y=Y+floor(i/s.n)*s.d
   if(s.gaps.includes(i)){
    box(x+2,y+2,s.d-4,s.d-4,'#876457',5);button(x+s.d*.5,y+s.d*.5,s.d*.015,straw,-.15)
   }else{box(x+2,y+2,s.d-4,s.d-4,cotton,6);B.stitched(x+9,y+9,s.d-18,s.d-18,'#bd995f',8,1.3)}
  }
  if(s.guide){const {x,y,i}=s.guide
   for(const [u,v] of s.pieces[i]){
    let a=X+(x+u)*s.d+4,b=Y+(y+v)*s.d+4
    box(a,b,s.d-8,s.d-8,swatch[i][0]+'91',8,pink,3+sin(R.time*6))
    star(a+s.d/2-4,b+s.d/2-4,12,thread)
   }
  }
  const g=s.drag
  s.placed.forEach((p,i)=>{if(p&&!(g&&g.moved&&g.i===i))piece(i,X+p.x*s.d,Y+p.y*s.d,s.d)})
  s.slots.forEach((q,i)=>{
   const chosen=s.select===i
   box(q.x-52,q.y-44,104,89,chosen?thread:cotton,9,chosen?pink:tan,chosen?3:1.4)
   if(s.placed[i])line([q.x-9,q.y,q.x-2,q.y+7,q.x+11,q.y-7],fir,3.2)
   else alpha(g&&g.moved&&g.i===i?.23:1,()=>piece(i,q.x-q.k*q.w/2,q.y-q.k*q.h/2,q.k))
  })
  if(g&&g.moved){
   if(g.near)for(let [u,v] of s.pieces[g.i]){
    let a=X+(u+g.a)*s.d,b=Y+(v+g.b)*s.d
    box(a+2,b+2,s.d-4,s.d-4,g.ok?'#49bf78':'#e03648',9,cotton,2.5)
    B.type(g.ok?'✓':'×',a+s.d*.5,b+s.d*.5,27,cotton,900)
   }
   alpha(g.near?.53:.94,()=>piece(g.i,g.x,g.y,s.d))
  }
  R.hud('已放 '+count()+' / '+s.pieces.length,'用时 '+floor(R.elapsed)+' 秒',count()/s.pieces.length)
  R.tip('拖动拼块，绿色落点可以放','也可点选再点空格，点已放拼块可取回')
 }
 function badgeArt(){bear(0,-2,.34,.26)}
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

startTT({"id":"10","slug":"quilt","name":"拼好最后一格","en":"解谜  ·  拖动拼块","type":"解谜","verb":"拖动拼块","tag":"让每块零件严丝合缝","goal":"把彩色零件放进全部空槽","how":"拖入棋盘，松手自动对齐","tip":"已放好的零件可拖回或点一下取出","bg":"#2c3860","paper":"#ffefdd","accent":"#ffac7e","levels":["热身","拐角","天窗","桥梁","列阵","管线","迷宫","嵌合"],"star":"每块只放一次"},make)
})();