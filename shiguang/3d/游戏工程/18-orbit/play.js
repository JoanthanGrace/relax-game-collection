/* 星轨翻盘。星球滚到挡块才会停，收齐三颗星即可驶入星门。每张地图可从任一可达状态继续。 */
(function(v){if(typeof module==='object'&&module.exports)module.exports=v;else globalThis.SGPlay=v})(function orbit(R){
'use strict'
const {g,ui,clamp,mix}=R,{sin,cos,PI,hypot,ceil,floor,abs,max,min,sign,sqrt}=Math
const maps=[{"board":["#...","..#2","..#E","S10."],"par":3},{"board":["#.2S","#.#.",".0.1",".E.."],"par":4},{"board":["...2.","...#.","....0","S##..","..1.E"],"par":5},{"board":["#...E","#..#.","#1..0","S...2","...#."],"par":6},{"board":[".0....","......",".#.2#.","..S.#.","#...#.","..1..E"],"par":7},{"board":["..#...","#...0E","...##.",".1..#.","..#.#.","S2...."],"par":8},{"board":["...E..","...#..","S.##..","...#..","....1.",".02#.#"],"par":9},{"board":["#.#.#..","...#.#0",".S..#..","...#.#.",".1..2#.","..#..#.","......E"],"par":10},{"board":[".......",".#..0..",".#2...S","......#",".......",".#.....","1#E..##"],"par":11},{"board":["#...2.#","0..E...","#......","...#...","....#.S",".......","1..#..."],"par":13}]
const meta={name:'星轨翻盘',id:'18',slug:'orbit',tag:'方向  ·  解谜',theme:'night',tagline:'翻动星盘，把小星球送回星门',accent:'#82f5e3',how:'滑一下，滚到尽头才会停',goal:'收齐三颗星，进入绿色星门',star:'三星目标　用最少步数、不用提示过关',levels:['启程','环形山','捕星网','回声','引力井','双子桥','小行星带','极地','南十字','旅程尽头']}
const arrows=['右','下','左','上'],dx=[1,0,-1,0],dy=[0,1,0,-1]
let s
function start(l,menu){
 const {board:B,par}=maps[menu?2:l],n=B.length,i=B.join('').indexOf('S')
 s={B,n,par,x:i%n,y:floor(i/n),mask:0,turns:[],tips:0,rolling:null,rx:0,ry:0,ax:0,ay:0,px:0,py:0,hint:-1,holding:false,trail:[],lock:0,after:0,reverse:0}
}
function solveOne(pos,d){
 let {x,y,mask}=pos,ns=0
 for(;;){
   const X=x+dx[d],Y=y+dy[d],p=s.B[Y]&&s.B[Y][X]
   if(!p||p==='#')break
   x=X;y=Y;ns++
   if(/[0-2]/.test(p))mask|=1<<Number(p)
   if(p==='E'&&mask===7)break
 }
 return {x,y,mask,ns}
}
function hint(){
 if(s.rolling)return
 const q=[{x:s.x,y:s.y,mask:s.mask,first:-1}],seen=new Set()
 for(let i=0;i<q.length;i++){
   const a=q[i],key=a.mask*100+a.x*10+a.y
   if(seen.has(key))continue;seen.add(key)
   if(a.mask===7&&s.B[a.y][a.x]==='E'){
    s.hint=a.first;s.tips++;R.say('向'+arrows[a.first]+'滑一步',195,179,'#9ffbe7',1.46);return
   }
   for(let d=0;d<4;d++){
     const b=solveOne(a,d)
     if(b.ns>0)q.push({...b,first:a.first<0?d:a.first})
   }
 }
}
function tilt(d){
 if(s.rolling||s.lock>0)return
 const p=solveOne(s,d)
 if(!p.ns){R.say('这边有挡块',195,182,'#ffbdce',.46);s.reverse=.12;R.sound('tap');return}
 s.turns.push({x:s.x,y:s.y,mask:s.mask,ax:s.ax,ay:s.ay})
 s.rolling={d,p,fromX:s.x,fromY:s.y,dist:0,speed:.87,visited:0}
 s.hint=-1;R.sound('whoosh')
}
function control(k,x,y){
 if(k==='cancel'){s.holding=false;return}
 if(k==='down'){
   s.holding=true;s.px=x;s.py=y
   if(y>=595&&y<=664&&x>29&&x<361){s.holding=false;tilt([2,3,1,0][clamp(floor((x-30)/83),0,3)])}
   else if(y>=675){
    s.holding=false
    if(s.rolling)return
    if(x<155){
     if(s.turns.length){Object.assign(s,s.turns.pop());s.trail=[];s.hint=-1;R.sound('tap')}
     else R.say('已在起点')
    }else if(x>240){start(R.level,false);R.sound('drop')}
   }
 }else if(s.holding){
   const a=x-s.px,b=y-s.py
   if(max(abs(a),abs(b))>22){s.holding=false;tilt(abs(a)>abs(b)?a>0?0:2:b>0?1:3)}
   else if(k==='up')s.holding=false
 }
}
function step(dt){
 const a=s.rolling,h=(s.n-1)/2
 s.rx=mix(s.rx,a?dy[a.d]*.128:0,dt*13)
 s.ry=mix(s.ry,a?dx[a.d]*.137:0,dt*13)
 s.lock=max(0,s.lock-dt);s.reverse=max(0,s.reverse-dt)
 s.after=max(0,s.after-dt)
 for(const q of s.trail)q.d-=dt
 s.trail=s.trail.filter(p=>p.d>0)
 if(!a)return
 a.speed=min(17, a.speed+56*dt)
 const prev=a.dist;a.dist=min(a.p.ns,a.dist+a.speed*dt)
 s.x=a.fromX+a.dist*dx[a.d];s.y=a.fromY+a.dist*dy[a.d]
 s.ax+=dy[a.d]*(a.dist-prev)/.386;s.ay+=dx[a.d]*(a.dist-prev)/.386
 if(floor(a.dist*4)!==floor(prev*4))s.trail.push({x:s.x,y:s.y,d:.245})
 while(a.visited<floor(a.dist+.002)){
  const i=++a.visited,x=a.fromX+i*dx[a.d],y=a.fromY+i*dy[a.d],v=s.B[y][x]
  if(/[0-2]/.test(v)&&!(s.mask&1<<Number(v))){
    s.mask|=1<<Number(v);R.sound('pick');R.burst(x-h,h-y,.46,'#fff066',9,.54)
    if(s.mask===7)R.say('星门已经打开',195,157,'#8fffe2',1.1)
  }
 }
 if(a.dist>=a.p.ns){
   s.x=a.p.x;s.y=a.p.y;s.mask=a.p.mask;s.rolling=null;s.after=.13;s.lock=.047
   R.sound('drop')
   if(s.B[s.y][s.x]==='E'){
    if(s.mask===7){
      const k=s.turns.length,stars=1+(k<=s.par+2?1:0)+(k===s.par&&!s.tips?1:0)
      R.burst(s.x-h,h-s.y,.56,'#8fffe2',25,1.43)
      R.finish(true,max(135,1200+s.par*110-(k-s.par)*90-80*s.tips),stars,'用了 '+k+' 步，最短 '+s.par+' 步')
    }else R.say('先点亮剩下的星星',195,158,'#ffe195')
   }
 }
}
function paint(){
 const n=s.n,mid=(n-1)*.5,t=R.time,menu=R.menu,angle=menu?-.28+.21*sin(.59*t):0
 g.start('#030f21','#12344e',[.812,-1.21,.045])
 g.view(0,0,0,angle,menu?.986:1.157,22,menu?8.66:n+1.24,false,menu?352:374,'#155582',61,57,[-.61,-.45,1.23])
 for(let j=0;j<46;j++){
  const w=.035+.025*cos(t+j)
  g.shape('drop',((j*1523)%312)/32-5,((j*3137)%613)/27-10.3,-1.23,w,w,w,j%3?'#ffffff':'#66caff',0,0,0,.87,1)
 }
 g.at('ringPlanet',n*(menu?.278:.536),mid+(menu?2.66:2.73),-.861,(menu?.935:.734)+.113*cos(t*.34),-.66,.85,.321,'#f0723f')
 const px=-3.38+.115*sin(t),py=-3.8+.055*cos(.99*t)
 if(menu)g.at('moonRocket',px*cos(angle)-py*sin(angle),px*sin(angle)+py*cos(angle),-.21,.756,angle-.753,-.863)
 else g.at('moonRocket',-n*.449+.16*sin(t),-mid-1.51,-.21,.536,-.644,-.863)
 if(menu){
   for(let i=0;i<42;i++){
    const a=i*PI/21+t*.052,w=.026+i%7*.003
    g.shape('drop',4.53*cos(a),4.53*sin(a),-1.39,w,w,w,i%7?'#64ffff':'#ffe2a1',0,0,0,.947,1)
   }
 }
 for(let i=0;i<7;i++){
   const a=t*.29+.031*i-.217,r=.079-.009*i,n0=n*.973
   g.shape('ball',n0*cos(a),n0*sin(a),-.586,r,r,r,i%2?'#acfff9':'#fffacf',0,0,0,1,1)
 }
 
 g.group(0,0,0,0,s.rx,s.ry,1,()=>{
   g.shape('tile',0,0,-.388,n+.48,n+.48,.621,'#142b41')
   g.shape('tile',0,0,-.263,n+.461,n+.461,.265,'#d8ab66')
   g.shape('tile',0,0,-.156,n+.227,n+.227,.159,'#102a37')
   for(const a of [-1,1]){
     g.shape('pad',a*(mid+.596),0,.063,.185,n+.428,.289,'#77b3b0')
     g.shape('pad',0,a*(mid+.596),.063,n+.073,.185,.289,'#f9ce88')
     g.shape('pad',0,a*(mid+.595),.214,n*.491,.073,.041,'#cefbf1',0,0,0,1,1)
   }
   for(let a of [-1,1])for(let b of [-1,1]){
    g.shape('drum',(mid+.583)*a,(mid+.58)*b,.204,.22,.22,.063,'#e49534')
    g.shape('pad',(mid+.583)*a,(mid+.58)*b,.237,.126,.03,.014,'#96571a',.752)
   }
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const x=i-mid,y=mid-j,v=s.B[j][i]
     g.at('hexFloor',x,y,-.01,1,0,0,0,(i+j)%2?'#1d4655':'#295764')
     if(v==='#')g.at('meteor',x,y,0)
     else if(v==='E'){
       g.at('portal',x,y,0,1,t*.372,0,0,s.mask===7?'#63ff9d':'#33e8df')
       g.shape('rim',x,y,.14+.067*sin(t*4),.837,.837,.88,'#8effee',t*.61,0,0,.78,1)
     }else if(/[0-2]/.test(v)&&!(s.mask&1<<Number(v))){
       g.shade(x,y,.026,.82,.82,.48,'#25203f')
       g.shade(x,y,.049,.906,.906,.249+.131*sin(t*2+j+i),'#ffc96b');g.at('starGem',x,y,.228+.063*sin(t*3+i+j),1,.285*sin(t*1.91+j),.111,0)
     }
   }
   for(const q of s.trail)g.shape('drop',q.x-mid,mid-q.y,.247,.205,.205,.205,'#54e9fa',0,0,0,q.d*2.76,1)
   const x=s.x-mid,y=mid-s.y
   g.shade(x+.057,y+.087,.091,.94,.95,.62,'#090d3d')
   g.at('orbBall',x,y,.396+sin(s.after/.13*PI)*.094,1,0,s.ax, s.ay)
 })
}
function readout(){const count=(s.mask&1)+(s.mask>>1&1)+(s.mask>>2&1)
 return {left:'星星  '+count+' / 3',right:s.turns.length+' 步',progress:count/3,noBar:true}
}


function direction(P){
 const {c,rect,dot,star,text,line,path,pose,ring,chamfer,spark,arrows,pick,mono,hei,song}=P
 const fg='#fbf4d7',hot='#f2c27d',deep='#031928',small='#9bc6cc',mint='#8deeda',az='#114754'
 function dial(x,y,k,r0=0,n=48){
  ring(x,y,k,small,.72,r0,Math.PI*2)
  for(let i=0;i<n;i++){
    const r=i*Math.PI*2/n+r0,w=cos(r),h=sin(r),part=i%(n/4)===0?12:i%3===0?8:3
    line([x+w*k,y+h*k,x+w*(k-part),y+h*(k-part)],i%3?'#6c9d9f86':hot,i%3?1:1.35)
  }
 }
 function jewel(x,y,r,col){
  path([x-r,y,x,y-r*.76,x+r,y,x,y+r*.76],col)
 }
 function trails(x,y,w){
  for(let d of [-1,1]){
    line([x+10*d,y,x+w*d,y],small,1)
    dot(x+(w+4)*d,y,1.34,hot)
  }
  jewel(x,y,6,hot)
 }
 function title(k){
  dial(195,341,210,.184,96)
  ring(195,341,216,small,.5,.36,1.33)
  ring(195,341,216,small,.5,3.553,1.57)
  for(let i=0;i<3;i++)spark([57,330,53][i],[222,477,473][i],3.9,8.57,fg)
  spark(195,36,6,14,hot)
  ring(195,36,10,hot,.86);ring(195,36,15,hot,.5)
  for(let j of [-1,1]){
   line([195+j*26,36,195+j*86,36],'#94bcc4',.92)
   jewel(195+j*92,36,3,hot)
  }
  text(meta.name,195,88,48,fg,830,'center',303,song)
  rect(84,122,222,30,14,deep)
  text('收 齐 三 颗 星   ·   开 启 星 门',195,137,13,hot,610,'center',206,song)
  text(meta.how,195,515,15,fg,650,'center',306,hei,deep,5)
  arrows(585,d=>{
   path([-4*d,-10,8*d,0,-4*d,10,-1*d,0],hot)
   ring(0,0,18,small,.86)
  })
  text(k.title,195,581,24,fg,780,'center',182,song)
  if(k.stars)for(let i=0;i<3;i++)spark(171+i*24,609,7,9,i<k.stars?hot:az)
  else text('星 图   '+k.num+' / '+k.of,195,611,13,small,680,'center',203)
  pick(54)
  text(meta.star,195,711,13,small,620,'center',309)
  trails(195,740,98)
 }
 function knob(x,y,h){
  dot(x,y,19,h?mint:deep,hot,1)
  return h?deep:fg
 }
 function press(w,h,t,big,id,down){
  const x=-w/2,y=-h/2,k=id==='start'
  chamfer(x,y,w,h,big?down?fg:hot:az,big?14:8,big?hot:small,1)
  if(big){
   chamfer(x+3,y+3,w-6,h-6,null,12,deep,1)
   for(let d of [-1,1])spark(d*(w/2-32),0,5,9,deep)
  }
  text(k?'启 航':t,0,1,big?22:15,big?deep:fg,840,'center',w-30,song)
 }
 function hud(d,q){
   chamfer(69,21,252,48,deep,11,small,1)
   text(d.left,81,45,15,fg,700,'left',87)
   for(let i=0;i<3;i++)spark(172+i*22,45,8,11,i<Math.round(q*3)?hot:'#365865')
   text(d.right,306,45,17,mint,820,'right',77)
   text(s.mask===7?'星门已开启，驶入绿色圆环':'收齐三颗星，滚进星门',195,107,19,fg,780,'center',300,song,deep,5)
   text('最短 '+s.par+' 步   ·   滑动或点下方箭头',195,138,14,mint,600,'center',309,hei,deep,4)
   for(const [i,j]of [2,3,1,0].entries()){
    const x=70+i*83,y=628,t=s.hint===j,r=s.rolling&&s.rolling.d===j
    const col=r||t?deep:fg,edge=r?hot:t?mint:small,a=dx[j],b=dy[j]
    chamfer(x-34,y-29,68,58,t?mint:r?hot:deep,10,edge,1.2)
    for(let k of [-1,1])dot(x+k*26,y,1.2,col)
    line([x-11*a,y-11*b,x+11*a,y+11*b],col,2.5)
    line([x+8*b,y-8*a,x+11*a,y+11*b,x-8*b,y+8*a],col,2.5)
   }
   for(let [x,label]of [[91,'撤销一步'],[298,'重置星盘']]){
     chamfer(x-61,682,122,46,deep,10,small,.9)
     text(label,x,706,15,fg,630)
   }
   if(s.tips)text('提示 '+s.tips,195,704,13,mint,620,'center',72)
   else spark(195,706,5,10,hot)
 }
 function sheet(k,title,paused){
   chamfer(29,145,332,444,deep,27,small,1)
   chamfer(35,151,320,432,null,24,hot,.8)
   dial(195,151,36,.19,36)
   dot(195,151,23,deep,hot,.7);spark(195,151,9,18,hot)
   text('星图 '+k.num+'   ·   '+k.title,195,207,15,small,620)
   text(title,195,257,34,fg,830,'center',285,song)
   for(let i=0;i<4;i++)spark([63,309,285,83][i],[237,316,231,282][i],3,5,hot)
 }
 function mark(i,on){spark(0,0,i===1?19:14,i===1?24:18,on?hot:az);spark(0,0,5,10,on?fg:az)}
 return {title,hud,knob,press,sheet,mark,fg,hot,small,ser:true,bubble:deep,r:7,rest:'星轨暂停',win:'星门穿越',fail:'再试一次',final:'星图已点亮'}


}
return {meta,direction,step,start,paint,control,hint,readout,read:()=>s}
})
