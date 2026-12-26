/* 合成馆 · 共用手势与物理。两个主题各有造型、记录、场景和图鉴。 */
(function(fn){if(typeof module==='object'&&module.exports)module.exports=fn;else globalThis.PuffGame=fn})(function cabinet(host,create,portrait,pet){
'use strict'
const dog=pet==='amei',name=dog?'阿妹冲上云霄':'咕噜抱住月亮'
const C=host.canvas,c=C.getContext('2d'),atlas=host.sheet,stamp=atlas&&atlas.getContext('2d')
const {PI,abs,max,min,round,floor,ceil,sin,cos,pow,sqrt}=Math,TAU=2*PI
const key='puff.arcade.3.'+pet
const levels=dog?['小阿妹','雏菊酱','冲刺队员','球场新星','追风手','面包师','飞行队长','云端魔法','小醒狮','太空旅人','云上女王']:['小咕噜','桂花糖','勇气发带','小小球手','深海旅客','布丁师','星空领航','月光法师','小醒狮','银河漫游','月亮女王']
const ink=dog?'#18344a':'#412854',soft=dog?'#3a6e7e':'#916282',bg=dog?'#c8f4ee':'#ffe6d9',paper='#fff9e9',mint=dog?'#6bf6bd':'#ffe277',hot=dog?'#fe7750':'#ff849e',dark=dog?'#173b53':'#583466',accent=dog?'#149a83':'#cf4f74'
const clamp=(v,a,b)=>max(a,min(v,b)),hit=(x,y,l,t,w,h)=>x>=l&&x<=l+w&&y>=t&&y<=t+h
let game,mode='home',previous='home',tap=null,hover=195,aim=false,elapsed=0,life=0,frame=0,punch=0,hi=0
let ox=0,oy=0,k=1,dpr=1,w=390,h=790,status=0,manual=false,toast='',ttl=0,memory=null,drawScore=0,help=false,turbo=0
let bits=[],textFx=[],waves=[],endWait=0,fxrng=107,kept=true,dirty=false,best=0,learned=1,sound=false,saved=null,closed=false
const S=272
if(stamp){
 atlas.width=S*4;atlas.height=S*3
 for(let i=0;i<11;i++)portrait(stamp,dog,i,136+S*(i%4),136+S*floor(i/4),134)
}
function rng(){fxrng=(Math.imul(fxrng,1664525)+1013904223)>>>0;return fxrng/4294967296}
function inkPath(fill,stroke,lw){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.8;c.stroke()}
}
function box(x,y,w,h,r,fill,line,lw){
 r=min(max(0,r),w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y)
 c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
 c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();inkPath(fill,line,lw)
}
function path(points,col,line,lw=2){
 c.beginPath();c.moveTo(...points[0])
 for(let q of points.slice(1))q.length===2?c.lineTo(...q):c.quadraticCurveTo(...q)
 if(col)c.closePath()
 inkPath(col,line,lw)
}
function disk(x,y,r,col,line,lw){c.beginPath();c.arc(x,y,max(0,r),0,TAU);inkPath(col,line,lw)}
function label(v,x,y,f,col,align='center',weight=800,width=376){
 c.font=weight+' '+f+'px "PingFang SC","Microsoft YaHei",sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
 if(c.measureText(String(v)).width>width)c.font=weight+' '+max(8,f*width/c.measureText(String(v)).width)+'px "PingFang SC","Microsoft YaHei",sans-serif'
 c.fillText(String(v),x,y+.6)
}
function grad(y,yy,col,end){
 const g=c.createLinearGradient(0,y,0,yy);g.addColorStop(0,col);g.addColorStop(1,end);return g
}
function star(x,y,r,col,p=4,rot=0){
 let pts=[]
 for(let i=0;i<2*p;i++){const a=rot-PI/2+i*PI/p,d=i%2===0?r:r*.39;pts.push([x+d*cos(a),y+d*sin(a)])}
 path(pts,col)
}
function button(x,y,width,height,col,v,f=17,fill=ink){
 box(x,y+3,width,height,15,ink)
 box(x,y,width,height,15,col,ink,2.1)
 label(v,x+width/2,y+height/2,f,fill,'center',900,width-16)
}
function unit(l,x,y,r,t=0,squash=0,tag=false,blink=false){
 c.save();c.translate(x,y);if(squash)c.scale(1+squash*.45,1-squash*.42)
 const a=sin(t)*.39
 if(stamp&&!blink){c.save();c.rotate(a);let d=r*2.033;c.drawImage(atlas,(l%4)*S,floor(l/4)*S,S,S,-d/2,-d/2,d,d);c.restore()}
 else portrait(c,dog,l,0,0,r,a,blink)
 c.restore()
 if(tag){
  const br=min(12,6+r*.092),dx=x+.61*r,dy=y+.64*r
  disk(dx,dy,br,ink,'#fffcf2',1.2);label(l+1,dx,dy,br*1.32,paper,'center',900)
 }
}
function cloud(x,y,q,a){
 c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(q,q)
 disk(-19,0,14,'#fff');disk(0,-9,21,'#fff');disk(22,0,12,'#fff');box(-32,-2,66,15,7,'#fff');c.restore()
}
function sky(){
 const e=elapsed
 c.fillStyle=grad(-42,752,dog?'#76d5f9':'#51477f',dog?'#d6fff3':'#ff9c9d');c.fillRect(-2000,-2000,4390,4790)
 if(dog){
  disk(303,207,74,'#fff9c377');disk(303,207,47,'#fff3ab')
  for(let j=0;j<7;j++)cloud((j*78+e*(3+j%3))%555-69,144+j%4*64,1.2+j%3*.54,.68)
  path([[-35,555],[26,403],[70,484],[178,320],[272,461],[326,404],[446,524],[446,750],[-35,750]],'#75bcc7')
  path([[121,406],[178,320],[228,395],[194,386],[182,403],[161,381]],'#e8fcfd')
  path([[-35,580],[76,446],[132,516],[294,397],[445,600],[445,787],[-40,789]],'#43a6aa')
  for(let j=0;j<5;j++)cloud((j*132+e*3.5)%679-123,520+j%3*74,2.42,.5)
 }else{
  disk(291,209,58,'#fff3942b');disk(291,209,38,'#fff4a8');disk(275,196,36,'#736197')
  for(let i=0;i<67;i++){
   let y=52+i*73%480,x=i*113%393
   star(x,y,(i%3+2)*(.78+.26*sin(e*2+i)),i%3?'#ffefc6d3':'#ffffff8c')
  }
  for(let i=-1;i<=8;i++){
   const y=489+((i+42)*57)%95
   box(i*55,y,55,235,4,i%2?'#8d6096':'#775184')
   path([[i*55-7,y+3],[i*55+25,y-34],[i*55+60,y+3]],'#5c426f')
   for(let j=0;j<8;j++)box(i*55+9+j%2*24,y+14+floor(j/2)*27,11,16,3,j%3?'#f4aa81':'#ffea9c')
  }
  cloud(57+sin(e*.7)*17,157,1.4,.16);cloud(343,301,1.38,.12)
 }
 c.fillStyle=dog?'#268994':'#513b66';c.fillRect(-1000,685,2400,1200)
 for(let i=-6;i<22;i++)star(i*36,777+(i%2)*7,3,'#ffffff58')
}
function speaker(x,y){
 disk(x,y,17,ink)
 path([[x-10,y-3],[x-6,y-3],[x-1,y-8],[x-1,y+8],[x-6,y+3],[x-10,y+3]],paper)
 if(sound){path([[x+3,y-5],[x+8,y,x+3,y+5]],null,paper,2.4);path([[x+7,y-8],[x+15,y,x+7,y+8]],null,paper,2)}
 else{path([[x+4,y-4],[x+10,y+4]],null,paper,2);path([[x+10,y-4],[x+4,y+4]],null,paper,2)}
}
function home(){
 const t=elapsed
 box(125,47,140,31,15,paper,ink,2)
 label(dog?'云顶合成俱乐部':'月光合成俱乐部',195,62.5,14,ink)
 speaker(353,41)
 label(name,195,118,42,dog?ink:'#fff5d5','center',1000,350)
 label('轻点就落下，同级碰一起就长大',195,162,15,dog?ink:paper)
 for(let j=0;j<5;j++){
  const [x,y,r]=[[47,245,34],[342,265,39],[56,409,41],[322,436,37],[139,444,24]][j]
  unit([1,3,4,7,0][j],x,y+sin(t*1.8+j*4)*7,r,sin(j+t))
 }
 unit(10,195,312+sin(t*1.95)*6,115,.18*sin(t*2),0,false,t%5>4.86)
 star(98,218,18,'#fff5ae');star(277,398,14,'#fffdeb');star(318,342,6,paper)
 box(31,483,328,228,25,ink);box(31,477,328,228,25,paper,ink,2.5)
 label('最高分',100,506,13,soft);label(best,100,534,26,ink)
 box(195,495,1.5,52,.7,'#d8cbbf');label('已发现',274,506,13,soft);label(learned+' / 11',274,534,24,ink)
 button(54,565,282,59,mint,saved?'接着上次玩':'开始合成',22)
 button(54,641,133,40,bg,'成长图鉴',15)
 button(203,641,133,40,bg,saved?'另开一局':'怎么玩',15)
 label('按住可左右瞄准，松手投放',195,750,14,paper)
}
function top(){
 const s=game.s
 box(14,10,362,78,21,ink)
 box(14,7,362,78,21,paper,ink,2.25)
 disk(40,46,17,ink);box(33,38,5,16,2,paper);box(42,38,5,16,2,paper)
 label('本局得分',71,27,11,soft,'left',700)
 label(round(drawScore),71,55,24,ink,'left',900,89)
 box(166,22,1,47,.5,'#d7cdc1')
 label('最高分',179,27,11,soft,'left',700)
 label(max(best,s.score),179,55,17,ink,'left',800,67)
 box(248,17,74,58,15,bg)
 label('下一个',285,27,10,ink)
 unit(s.next,285,53,17.2)
 speaker(350,46)
}
function tank(){
 const s=game.s,W=game.walls
 box(12,175,366,513,28,'#18273956',ink,2.4)
 box(18,177,354,504,21,dog?'#efffffbb':'#fff3edd4')
 box(8,171,21,13,6,paper,ink,2.2);box(361,171,21,13,6,paper,ink,2.2)
 box(23,228,3,249,2,'#ffffff91')
 box(365,239,3,364,2,'#ffffff9d')
 if(!s.alert){
  for(let j=0;j<30;j++)box(20+12*j,W.line-1,7,2,1,'#c34e40a6')
  box(28,W.line-10,63,19,8,'#fff9ec')
  label('警戒线',59,W.line,11,'#ab4c3e')
 }
 if(!s.throws&&!aim){
  const i=elapsed,dy=sin(i*2)*3
  box(58,335,274,152,22,'#fffaf1e8',ink,2)
  unit(0,135,381+dy,22,.1);label('+',168,379,21,ink);unit(0,201,381-dy,22,-.1);label('→',236,379,17,ink)
  unit(1,274,381,28)
  label('点一下投放，按住可左右移',195,429,16,ink)
  label('同级相碰升级，堆过红线会输',195,457,13,soft)
 }
 if(mode==='play'&&!s.won&&!s.lost&&s.hold<.19){
  const x=game.xAim(hover),r=game.R[s.now],ready=game.ready(x)
  let y=681-r
  for(const b of s.balls)if(abs(b.x-x)<b.r+r)y=min(y,b.y-sqrt((r+b.r)**2-(b.x-x)**2))
  if(aim){
   for(let a=W.spawn+r+10;a<y-r;a+=11)disk(x,a,aim?2.6:1.9,dog?'#24617fe0':'#804269be')
   if(y>W.spawn+r)disk(x,y,r,'#ffffff4b',ink,1.3)
  }
  c.save();c.globalAlpha=ready?1:(s.hold>.001?.38:.52)
  unit(s.now,x,W.spawn,r,aim?.11*sin(elapsed*7):0,0,true)
  c.restore()
 }
 if(s.alert>0){c.fillStyle='#e6354817';c.fillRect(19,174,352,32)}
 for(let b of s.balls){
  let a=min(.5,b.pop||0)
  unit(b.l,b.x,b.y,b.r*(1+a*.12),b.a,a,true,(b.id*11.33+elapsed)%7>6.915&&b.r>=45)
 }
 if(s.alert>0){
  const red='#cf2940'
  box(20,203,350,6,3,'#fff9df')
  box(20,203,350*s.alert/W.grace,6,3,red)
  box(124,208,142,28,12,red);label('快合成！ '+(Math.ceil((W.grace-s.alert)*10)/10).toFixed(1)+' 秒',195,222,14,paper)
 }
 for(let z of waves) {
  c.save();c.globalAlpha=max(0,z.n);disk(z.x,z.y,z.r*(1.8-.95*z.n),null,'#fffbe8',z.n*5);c.restore()
 }
 for(let b of bits){
  c.save();c.globalAlpha=clamp(b.n*2.2,0,1)
  star(b.x,b.y,b.r,b.col,4,b.n*3)
  c.restore()
 }
 for(let b of textFx){
  c.save();c.globalAlpha=clamp(b.n*2.5,0,1)
  box(b.x-b.w/2,b.y-13,b.w,25,11,ink)
  label(b.text,b.x,b.y,14,b.col);c.restore()
 }
 if(s.combo>1&&s.elapsed-s.last<.78&&mode==='play'){
  let a=game.xAim(hover)>195?24:232;box(a,110,134,30,14,ink);label(s.combo+' 连合　+'+min(100,25*(s.combo-1))+'%',a+67,125,14,'#ffdb51')
 }
 box(13,698,364,72,22,ink)
 label('成长图鉴',32,714,12,paper,'left')
 label(levels[s.highest]+'  ·  '+(s.highest+1)+' / 11',355,714,12,mint,'right')
 for(let l=0;l<11;l++){
  const x=36+l*31.9
  c.save();c.globalAlpha=l>learned-1?.51:1;unit(l,x,744,13.6)
  c.restore()
  if(l===s.highest)disk(x,744,16.25,null,'#fff0a1',2)
 }
}

function veil(){c.fillStyle='rgba(21,22,47,.56)';c.fillRect(-1800,-1800,3990,4400)}
function screen(){
 const s=game&&game.s
 veil()
 if(mode==='book'){
  box(18,62,354,659,25,paper,ink,3)
  label('成长图鉴',195,99,26,ink)
  label('两个同级合出下一个，一共 11 级',195,133,14,soft)
  for(let i=0;i<11;i++){
   const x=88+i%3*107,y=204+floor(i/3)*119,on=i<learned
   if(!on)disk(x,y,39,bg)
   c.save();c.globalAlpha=on?1:.57;unit(i,x,y,36);c.restore()
   label((i+1)+' · '+levels[i],x,y+49,12,on?ink:soft)
  }
  label('已发现',302,552,14,soft);label(learned+' / 11',302,577,20,ink)
  button(66,639,258,52,mint,previous==='play'?'继续合成':'返回')
  return
 }
 const guide=mode==='help',reset=mode==='reset',win=mode==='won',lose=mode==='lost'
 box(32,171,326,454,26,ink)
 box(32,166,326,454,26,paper,ink,2.3)
 const rank=guide||reset?0:s.highest
 unit(rank,195,195,62,.13*sin(elapsed*3))
 label(guide?'先来试两颗':reset?'另开一局？':win?'合出了'+levels[10]+'！':lose?'漫过警戒线啦':'休息一下',195,291,25,ink)
 if(guide){
  label('点哪里，就从哪里落下。',195,343,16,ink)
  label('按住左右瞄准，松手投放。',195,377,16,ink)
  label('同级碰到一起会自动合成。',195,411,16,ink)
  label('堆过警戒线 2.1 秒，本局结束。',195,445,15,accent)
 }else if(reset){
  label('开新局会替换现在的进度。',195,363,16,ink)
  label('最高分和已发现的造型会保留。',195,398,15,soft)
 }else{
  label(s.score,195,348,39,ink,'center',900)
  label(s.highest+1+' 级  ·  '+s.merges+' 次合成  ·  最高 '+s.bestCombo+' 连合',195,397,14,soft)
  label(win?'皇冠暂留下来，想继续冲分吗？':lose?(s.score>0&&s.score>=hi?'本局刷新了最高分':'最高分 '+best):kept?'进度保留在这台设备上':'请保持本页面开启',195,436,15,accent)
 }
 button(59,477,272,52,mint,guide?'开始合成':win?'继续冲分':reset?'确认开新局':lose?'再玩一次':'继续合成',19)
 if(guide||reset)button(59,545,272,43,bg,'返回',15)
 else{
  button(59,545,122,43,bg,lose?'看图鉴':'重新开始',15)
  button(195,545,136,43,bg,'回到首页',15)
 }
}
function draw(){
 if(closed)return
 c.save();c.scale(dpr,dpr);c.translate(ox,oy);c.scale(k,k)
 c.lineCap='round';c.lineJoin='round'
 sky()
 if(!game||mode==='home'||mode==='help'||mode==='book'&&previous==='home')home()
 else {top();tank()}
 if(mode!=='home'&&mode!=='play')screen()
 if(ttl>0&&toast){box(74,258,242,34,17,dark);label(toast,195,275,14,paper)}
 c.restore()
}
function audio(key){if(sound&&host.sound)try{host.sound(key)}catch(e){}}
function notify(str){toast=str;ttl=1.2}
function visit(m){mode=m;tap=null;aim=false;life=0}
function initial(){
 try{
  const a=JSON.parse(host.get(key)||'{}')
  if(a&&a.version===2){
   if(Number.isSafeInteger(a.best)&&a.best>=0)best=a.best
   if(Number.isInteger(a.learned))learned=clamp(a.learned,1,11)
   sound=a.sound===true
   if(a.turn&&a.turn.throws>0&&!a.turn.lost)saved=a.turn
  }
 }catch(e){}
}
function persist(){
 if(game){
  const s=game.s;best=max(s.score,best);learned=max(learned,s.highest+1)
  saved=s.throws>0&&!s.lost?JSON.parse(JSON.stringify(s)):null
  if(saved)saved.won=false
 }
 try{host.save(key,JSON.stringify({best,learned,sound,turn:saved,version:2}));kept=true}
 catch(e){if(kept)notify('本次进度只能保留到关闭前');kept=false}
 dirty=false
}
function effect(kind,o){
 if(kind==='drop')audio('drop')
 if(kind==='impact'&&turbo<.001){audio('tap');turbo=.18}
 if(kind==='join'){
   audio(o.combo===1?'pick':'whoosh')
   learned=max(learned,o.l+1)
   const w=min(124,41+String(o.gain).length*7),x=clamp(o.x,26+w*.5,364-w*.5)
   textFx.push({x,y:o.y-o.r*.39,n:.72,w,text:'+'+o.gain,col:o.combo>=2?'#ffed73':paper})
   if(textFx.length>5)textFx.shift()
   for(let i=textFx.length-2;i>=0;i--)for(let j=i+1;j<textFx.length;j++){
    const a=textFx[i],b=textFx[j]
    if(abs(a.x-b.x)<(a.w+b.w)*.5+2&&abs(a.y-b.y)<26)a.y=b.y-27
   }
   for(let j=0;j<15;j++){
    const a=TAU*rng(),v=100+220*rng()
    bits.push({x:o.x,y:o.y,vx:cos(a)*v,vy:sin(a)*v-80,n:.32+.28*rng(),r:2+rng()*6,col:[paper,mint,'#ffcd41',hot][j%4]})
   }
   if(bits.length>84)bits=bits.slice(-84)
   waves.push({x:o.x,y:o.y,r:o.r,n:1});dirty=true
 }
 if(kind==='champion'||kind==='over'){endWait=.54;audio(kind==='champion'?'win':'fail');if(sound&&host.buzz)try{host.buzz()}catch(e){}}
}
function start(restore=false){
 hi=best;game=create(host.seed?host.seed():((Date.now()^floor(Math.random()*4294967295))>>>0),effect,restore?saved:null)
 drawScore=game.s.score;status=0;endWait=0;hover=195;bits=[];waves=[];textFx=[];ttl=0
 visit('play');persist()
}
function pause(){
 tap=null;aim=false
 if(mode==='play'){if(game.s.lost||game.s.won)visit(game.s.lost?'lost':'won');else visit('pause')}
 if(game)persist()
 if(host.silence)host.silence()
}
function advance(dt){
 if(closed||!Number.isFinite(dt)||dt<=0)return
 dt=min(dt,.12);ttl=max(0,ttl-dt);elapsed+=dt;life+=dt;turbo=max(0,turbo-dt)
 if(!game||mode!=='play')return
 if(game.s.lost||game.s.won){
  endWait-=dt
  if(endWait<=0){drawScore=game.s.score;visit(game.s.lost?'lost':'won');persist()}
 }else{
  game.advance(dt)
  if(dirty&&(game.s.lost||game.s.won))persist()
 }
 if(game.s.throws&&mode==='play'){
  status+=dt
  if(status>=2){if(dirty)persist();status=0}
 }
 drawScore+=(game.s.score-drawScore)*min(1,dt*13)
 best=max(best,game.s.score)
 for(let b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=632*dt;b.n-=dt}
 for(let z of waves)z.n-=dt*2.85
 for(let z of textFx){z.y-=82*dt;z.n-=dt}
 if(bits.length)bits=bits.filter(a=>a.n>0)
 if(waves.length)waves=waves.filter(a=>a.n>0)
 if(textFx.length)textFx=textFx.filter(a=>a.n>0)
}
function buttonAt(x,y){
 if(mode==='home'){
  if(hit(x,y,328,16,51,52))return 'sound'
  if(hit(x,y,50,559,290,71))return 'main'
  if(hit(x,y,48,635,149,57))return 'book'
  if(hit(x,y,197,635,145,57))return saved?'reset':'help'
 }else if(mode==='play'){
  if(game.s.lost||game.s.won)return null
  if(hit(x,y,10,12,57,67))return 'pause'
  if(hit(x,y,321,10,58,68))return 'sound'
  if(hit(x,y,12,696,366,84))return 'book'
  if(hit(x,y,-1,89,392,606))return 'drop'
 }else if(mode==='book'){
  if(hit(x,y,56,627,280,71))return 'back'
 }else{
  if((mode==='lost'||mode==='won')&&life<.27)return null
  if(hit(x,y,49,467,291,71)){
   if(mode==='help'||mode==='lost'||mode==='reset')return 'new'
   return 'continue'
  }
  if(hit(x,y,49,541,291,57)){
   if(mode==='help'||mode==='reset')return 'back'
   if(x>=190)return 'home'
   return mode==='lost'?'book':'reset'
  }
 }
 return null
}
function press(id){
 if(id==='sound'){
  sound=!sound;persist()
  if(!sound){if(host.silence)host.silence()}else audio('pick')
  notify(sound?'音效已开':'已静音')
  return
 }
 audio('tap')
 if(id==='main')return start(!!saved)
 if(id==='new')return start(false)
 if(id==='back')return visit(previous)
 if(id==='continue'){game.resume();endWait=0;return visit('play')}
 if(id==='book'||id==='reset'||id==='help'){previous=mode;if(game)persist();return visit(id)}
 if(id==='home'){persist();game=null;return visit('home')}
 if(id==='pause')pause()
}
function point(kind,px,py){
 if(closed)return
 const x=(px-ox)/k,y=(py-oy)/k
 if(kind==='cancel'||!Number.isFinite(x+y)){tap=null;aim=false;return}
 if(kind==='down'){
  if(tap)return
  tap=buttonAt(x,y)
  if(tap==='drop'){hover=game.xAim(x);aim=true}
 }else if(kind==='move'){
  if(aim&&mode==='play')hover=game.xAim(x)
 }else if(kind==='up'){
  const a=tap;tap=null;aim=false
  if(a==='drop'&&mode==='play'&&game&&!game.s.lost&&!game.s.won){
   hover=game.xAim(x)
   if(game.drop(hover)){dirty=true;learned=max(learned,game.s.highest+1);if(game.s.throws===1)persist()}
   else if(game.s.hold<.01)notify('这里太挤啦，换个位置')
  }else if(a&&a===buttonAt(x,y))press(a)
 }
}
function resize(width,height,ratio=1,safe={}){
 w=max(1,width);h=max(1,height);dpr=clamp(ratio,1,2.5)
 const top=safe.top||0,btm=safe.bottom||0,left=safe.left||0,right=safe.right||0
 k=min(max(1,w-left-right)/390,max(1,h-top-btm)/790);ox=left+(w-left-right-390*k)/2;oy=top+(h-top-btm-790*k)/2
 C.width=round(w*dpr);C.height=round(h*dpr)
 aim=false;tap=null
}
initial()
return {draw,advance,point,resize,pause,release(){pause();closed=true},data(){return {name,pet,mode,previous,ox,oy,k,aim,hover,life,elapsed,best,sound,learned,kept,hasSave:!!saved,state:game&&game.s}}}
})
