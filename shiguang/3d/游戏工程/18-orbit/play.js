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
 g.start('#121437','#4d347c',[.812,-1.21,.045])
 g.view(0,0,0,angle,menu?.898:1.157,22,menu?8.423:n+1.24,false,menu?345:374,'#3a2465',61,57,[-.61,-.45,1.23])
 for(let j=0;j<46;j++){
  const w=.035+.025*cos(t+j)
  g.shape('drop',((j*1523)%312)/32-5,((j*3137)%613)/27-10.3,-1.23,w,w,w,j%3?'#ffffff':'#66caff',0,0,0,.87,1)
 }
 g.at('ringPlanet',n*(menu?.337:.536),mid+2.73,-.861,(menu?.963:.734)+.113*cos(t*.34),-.66,.85,.321,'#cf789b')
 g.at('moonRocket',-n*.404+.16*sin(t),-mid-1.53,-.311,.621,-.644,-.863)
 g.group(0,0,0,0,s.rx,s.ry,1,()=>{
   g.shape('tile',0,0,-.388,n+.48,n+.48,.621,'#201d52')
   g.shape('tile',0,0,-.263,n+.461,n+.461,.265,'#765dca')
   g.shape('tile',0,0,-.156,n+.227,n+.227,.159,'#1d234d')
   for(const a of [-1,1]){
     g.shape('pad',a*(mid+.596),0,.063,.185,n+.428,.289,'#a4a1ff')
     g.shape('pad',0,a*(mid+.596),.063,n+.073,.185,.289,'#c6a7fa')
     g.shape('pad',0,a*(mid+.595),.214,n*.491,.073,.041,'#8ffff4',0,0,0,1,1)
   }
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const x=i-mid,y=mid-j,v=s.B[j][i]
     g.at('hexFloor',x,y,-.01,1,0,0,0,(i+j)%2?'#364777':'#445782')
     if(v==='#')g.at('meteor',x,y,0)
     else if(v==='E'){
       g.at('portal',x,y,0,1,t*.372,0,0,s.mask===7?'#63ff9d':'#33e8df')
       g.shape('rim',x,y,.14+.067*sin(t*4),.837,.837,.88,'#8effee',t*.61,0,0,.78,1)
     }else if(/[0-2]/.test(v)&&!(s.mask&1<<Number(v))){
       g.shade(x,y,.026,.82,.82,.48,'#25203f')
       g.at('starGem',x,y,.228+.063*sin(t*3+i+j),1,.285*sin(t*1.91+j),.111,0)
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
function hud(){
 const {rect,txt,line,ink,paper}=ui
 rect(57,91,276,67,21,'rgba(15,18,49,.92)','#6b70ae',1.1)
 txt(s.mask===7?'星门已开启，驶入绿色圆环':'收齐三颗星，滚进星门',195,114,17,paper,'center',800)
 txt('最短 '+s.par+' 步   ·   滑动或点下方箭头',195,141,13,'#d3c5ed','center',600)
 for(const [i,d] of [2,3,1,0].entries()){
   const x=70+i*83,y=630
   rect(x-36,y-26,72,54,17,'#1a173f')
   rect(x-36,y-31,72,54,17,s.hint===d?'#80ffe5':s.rolling&&s.rolling.d===d?'#ffc844':'#f0e8ff',ink,2.1)
   const a=dx[d],b=dy[d]
   line([x-10*a,y-4-10*b,x+10*a,y-4+10*b],ink,3)
   line([x+8*b,y-4-8*a,x+10*a,y-4+10*b,x-8*b,y-4+8*a],ink,3)
 }
 rect(29,682,128,47,15,'#262951','#a5a2de');rect(235,682,126,47,15,'#262951','#a5a2de')
 txt('撤销一步',93,706,14,paper);txt('重置星盘',298,706,14,paper)
 if(s.tips)txt('提示 '+s.tips,195,705,12,'#cfbfed')
}
return {meta,step,start,paint,control,hint,readout,hud,read:()=>s}
})
