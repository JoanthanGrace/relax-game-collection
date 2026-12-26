/* 合成馆 · 共用手势与物理。两个主题各有造型、记录、场景和图鉴。 */
(function(fn){if(typeof module==='object'&&module.exports)module.exports=fn;else globalThis.PuffGame=fn})(function cabinet(host,create,portrait,pet){
'use strict'
const dog=pet==='amei',name=dog?'阿妹冲上云霄':'咕噜抱住月亮'
const C=host.canvas,c=C.getContext('2d'),atlas=host.sheet,stamp=atlas&&atlas.getContext('2d')
const {PI,abs,max,min,round,floor,ceil,sin,cos,pow,sqrt}=Math,TAU=2*PI
const key='puff.arcade.3.'+pet
const levels=dog?['小阿妹','雏菊酱','冲刺队员','球场新星','追风手','面包师','飞行队长','云端魔法','小醒狮','太空旅人','云上女王']:['小咕噜','桂花糖','勇气发带','小小球手','深海旅客','布丁师','星空领航','月光法师','小醒狮','银河漫游','月亮女王']
const ink=dog?'#16243b':'#091e30',soft=dog?'#355b74':'#ac7953',bg=dog?'#fffbef':'#1a3238',paper='#fff9e9',mint=dog?'#ffda56':'#f5c26f',hot=dog?'#ff7242':'#ff9384',dark=dog?'#173b53':'#0a1723',accent=dog?'#bf3428':'#ffdb96',wax='#fff0bd',brass='#dda95d'
const clamp=(v,a,b)=>max(a,min(v,b)),hit=(x,y,l,t,w,h)=>x>=l&&x<=l+w&&y>=t&&y<=t+h
let game,mode='home',previous='home',tap=null,hover=195,aim=false,elapsed=0,life=0,frame=0,punch=0,hi=0
let ox=0,oy=0,k=1,dpr=1,w=390,h=790,status=0,manual=false,toast='',ttl=0,memory=null,drawScore=0,help=false,turbo=0
let bits=[],textFx=[],waves=[],endWait=0,fxrng=107,kept=true,dirty=false,best=0,learned=1,sound=false,saved=null,closed=false
const S=dog?244:272
if(stamp){
 atlas.width=S*4;atlas.height=S*3
 for(let i=0;i<11;i++)portrait(stamp,dog,i,S*.5+S*(i%4),S*.5+S*floor(i/4),S*.5-2)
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
// UI motifs are shared with each game's illustrated poster, logbook and score sheet.
function bar(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function stepBox(x,y,w,h,col,u=4){
 bar(x+u*2,y,w-u*4,h,col);bar(x+u,y+u,u,h-2*u,col);bar(x+w-2*u,y+u,u,h-2*u,col)
 bar(x,y+2*u,u,h-4*u,col);bar(x+w-u,y+2*u,u,h-4*u,col)
}
function rivet(x,y,b=3){bar(x-b,y-b,2*b,2*b,ink);bar(x-b*.5,y-b*.5,b,b,paper)}
function reel(x,y,w,h,col=paper,edge=ink,side='#357aa9'){
 stepBox(x,y+4,w,h,edge);stepBox(x,y,w,h,edge)
 stepBox(x+3,y+3,w-6,h-6,side,3);stepBox(x+3,y+3,w-6,h-10,col,3)
 bar(x+10,y+4,w-20,2,'#fffcef7d')
}
function diamond(x,y,r,f,edge){path([[x,y-r],[x+r*.69,y],[x,y+r],[x-r*.69,y]],f,edge,1)}
function pen(v,x,y,f,col='white',align='center',weight=700,limit=376,face='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'){
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.font=weight+' '+f+'px '+face
 c.fillText(v,x,y,limit)
}
function calc(v,x,y,size,col,align='center',limit=185){
 pen(v,x,y,size,col,align,800,limit,dog?'"Menlo","Consolas",monospace':'"Baskerville","Georgia",serif')
}
function chaton(x,y,r,col,edge){
 disk(x,y,r,col,edge,1.5);disk(x,y,r-3,null,'#fece7780',.66)
}
function facet(x,y,w,h,f,st='rgba(244,195,126,.8)',lw=1.38,ch=12){
 c.beginPath();c.moveTo(x+ch,y);c.lineTo(x+w-ch,y)
 c.quadraticCurveTo(x+w-ch+1,y+ch-1,x+w,y+ch);c.lineTo(x+w,y+h-ch)
 c.quadraticCurveTo(x+w-ch+1,y+h-ch+1,x+w-ch,y+h);c.lineTo(x+ch,y+h)
 c.quadraticCurveTo(x+ch-1,y+h-ch+1,x,y+h-ch);c.lineTo(x,y+ch)
 c.quadraticCurveTo(x+ch-1,y+ch-1,x+ch,y);c.closePath();inkPath(f,st,lw)
}
function speaker(x,y,quiet=false){
 const light=dog?paper:wax
 if(dog)stepBox(x-18,y-18,36,36,ink)
 else chaton(x,y,18,ink,brass)
 if(quiet){bar(x-6,y-7,4.5,14,light);bar(x+2,y-7,4.5,14,light);return}
 path([[x-10,y-3],[x-6,y-3],[x-1,y-8],[x-1,y+8],[x-6,y+3],[x-10,y+3]],light)
 if(sound){path([[x+3,y-5],[x+8,y,x+3,y+5]],null,light,2.2);path([[x+7,y-8],[x+15,y,x+7,y+8]],null,light,1.7)}
 else{path([[x+4,y-4],[x+10,y+4]],null,light,1.85);path([[x+10,y-4],[x+4,y+4]],null,light,1.85)}
}
function button(x,y,width,height,col,v,f=17,fill=ink){
 const go=col===mint,xc=x+width/2,yc=y+height/2
 const pressed=tap&&tap===buttonAt(xc,yc)
 c.save();if(pressed)c.translate(0,2)
 if(dog){
  reel(x,y,width,height,go?'#f54728':paper,ink,go?'#982b32':'#69c9d0')
  if(go){
   bar(x+10,y+6,width-20,3,'#ff9e56')
   for(let j of [-1,1]){
    c.save();c.translate(xc+j*(width/2-29),yc-1);c.scale(-j,1)
    for(let i=0;i<4;i++)bar(-7+i*3,-10+i*3,7,21-i*6,mint)
    c.restore()
   }
  }
  if(go)label(v,xc,yc+1,f+1,'#aa2426','center',900,width-68)
  label(v,xc,yc-1.5,f+1,go?paper:ink,'center',900,width-(go?68:16))
 }else{
  facet(x,y+2,width,height,'#091f30','#071e2c',1.2,9)
  facet(x,y,width,height,go?grad(y,y+height,'#ffe69e','#df9a46'):'#112f3b',brass,1.38,10)
  if(go)facet(x+4,y+4,width-8,height-8,null,'#a05a2f',.94,8)
  if(width>180)for(let j of [-1,1]){
   const ax=xc+j*(width/2-27)
   diamond(ax,yc,6,go?'#804733':brass);disk(ax-j*9,yc,1.45,go?'#804733':brass)
  }
  pen(v,xc,yc,go?f+1:f,go?ink:wax,'center',800,width-(width>180?79:12))
 }
 c.restore()
}
function levelTag(l,x,y,r){
 const br=min(12,6+r*.092),dx=x+.61*r,dy=y+.64*r
 if(dog){stepBox(dx-br-1.3,dy-br-1,br*2+2.6,br*2+2,paper,1.75);stepBox(dx-br,dy-br,br*2,br*2,ink,1.75)}
 else disk(dx,dy,br+.6,ink,wax,1.2)
 label(l+1,dx,dy,br*1.31,paper,'center',900,br*1.8)
}


function unit(l,x,y,r,t=0,squash=0,tag=false,blink=false){
 c.save();c.translate(x,y);if(squash)c.scale(1+squash*.45,1-squash*.42)
 const a=sin(t)*.39
 if(stamp&&!blink){c.save();c.rotate(a);let d=r*S/(S*.5-2);if(dog&&r>44)c.imageSmoothingEnabled=false;c.drawImage(atlas,(l%4)*S,floor(l/4)*S,S,S,-d/2,-d/2,d,d);c.restore()}
 else portrait(c,dog,l,0,0,r,a,blink)
 c.restore()
 if(tag)levelTag(l,x,y,r)
}
// Original 15-cell lettering. Baseline follows the pitch of the little biplane.
const stencil=[
 [[0,1,5,2],[0,2,2,13],[3,3,2,2],[2,5,2,2],[3,7,2,2],[4,9,1,2],[2,11,3,2],[5,1,10,2],[12,2,2,13],[10,13,3,2],[6,5,5,2],[6,6,2,6],[7,9,3,2],[9,5,2,6]],
 [[3,0,2,5],[2,4,2,3],[1,6,2,3],[0,3,7,2],[5,4,2,4],[4,7,2,3],[2,10,3,2],[0,12,3,2],[2,8,2,2],[4,9,2,2],[5,11,2,2],[10,0,2,15],[7,2,8,2],[7,6,8,2],[9,8,1,2],[8,9,2,3],[7,11,2,2],[12,8,1,3],[12,10,2,2],[13,12,2,2]],
 [[0,1,2,2],[1,2,2,2],[2,3,2,2],[2,8,2,3],[1,10,2,3],[0,12,2,2],[9,0,2,15],[5,3,10,2],[5,4,2,7],[13,4,2,7],[5,9,10,2]],
 [[1,12,14,2],[6,0,2,13],[7,5,7,2]],
 [[2,1,11,2],[0,6,15,2],[5,7,3,2],[4,9,3,2],[3,10,2,2],[2,11,2,2],[1,12,12,2],[9,9,2,2],[11,10,2,2],[12,12,2,2],[13,13,2,2]],
 [[1,0,13,1],[0,2,15,1],[0,3,1.5,3],[13.5,3,1.5,3],[6.5,0,2,6],[2.65,3.6,2.6,.79],[9.78,3.6,2.6,.79],[2.65,4.92,2.6,.79],[9.78,4.92,2.6,.79],[1,6,2,1],[2,7,2,1],[7,6,2,2],[12,6,2,1],[11,7,2,1],[2,8,11,1],[2,9,2,6],[11,9,2,6],[3,10,9,1],[3,12,9,1],[9,14,3,1]]
]
function flightName(x,y){
 c.save();c.translate(x,y);c.transform(1,-.044,-.08,1,-156,-23)
 for(let [dx,dy,u,col]of [[0,5,3,ink],[0,0,3,ink],[0,3,.32,'#db6526'],[0,0,.19,paper]]){
  c.fillStyle=col
  for(let i=0;i<6;i++){
   if(!dy&&u<1)c.fillStyle=i<2?mint:paper
   for(let [xx,yy,w,h]of stencil[i])c.fillRect(dx+i*53+xx*3-u,dy+yy*3-u,w*3+u*2,h*3+u*2)
  }
 }
 c.restore()
}
function pixelStar(x,y,r,col){
 const a=r/3;bar(x-a*.5,y-r,a,r*2,col);bar(x-r,y-a*.5,2*r,a,col);bar(x-a,y-a,a*2,a*2,col)
}
function airCloud(x,y,k,light,shadow){
 const parts=[[0,7,31,4],[2,5,9,4],[4,4,7,2],[7,2,9,4],[10,1,5,2],[12,0,5,2],[14,1,5,4],[16,3,5,4],[20,4,6,3],[22,6,7,2],[-2,9,5,2],[29,9,4,2]]
 c.save();c.translate(round(x),round(y));c.scale(k,k)
 for(let [a,b,w,h]of parts)bar(a,b,w+.1,h+.1,light)
 bar(1,11,31,1,shadow);bar(6,10,25,2,shadow);bar(19,9,5,2,shadow);bar(22,8,3,2,shadow)
 bar(14,13,12,1,shadow);bar(8,14,4,1,shadow);bar(-5,10,3,1,light)
 c.restore()
}
function pixelDisc(x,y,n,u,col){
 for(let i=-n;i<n;i++){
  const w=round(sqrt(n*n-(i+.5)*(i+.5)));bar(x-u*w,y+i*u,2*w*u,u+.15,col)
 }
}
function airfield(title){
 const t=elapsed
 bar(-3000,-3000,6390,6900,'#324d70')
 bar(-1000,-1340,2390,2110,grad(-41,567,'#2284c8','#8ee8ef'))
 bar(-1000,513,2390,164,grad(513,626,'#abe7db','#fce49b'))
 const sy=title?241:306
 pixelDisc(308,sy,19,4,'#fffaca3f');pixelDisc(308,sy,15,4,'#fffba479');pixelDisc(308,sy,12,4,'#fff2ab')
 const drift=title?14:3.2
 for(let i=0;i<8;i++)airCloud((i*163+1550-t*drift*(1+i%2*.5)%775)%775-180,36+(i*113)%476,2+i%3,'#e6feff','#b1e7ee')
 for(let j of [0,1]){
  let v=j?588:526
  for(let i=-30;i<122;i++){
   let n=round((.52+.49*sin(i*.147+j*2))*(10+5*cos(i*.06+j))+(1+sin(i*.25+j))*4)
   let y=v-6*n
   bar(i*6,y,6.16,665-y,j?'#4297ac':'#60b2c8')
   if(n>14&&!j)bar(i*6,y,6.16,6*(n-13+(i*5)%3),paper)
  }
 }
 airCloud(-82,372+sin(t*.7)*4,6,paper,'#c9e4e0')
 airCloud(276,407+cos(t*.6)*5,5.3,paper,'#c9e4e0')
 // Coastal runway, red hangars and signal tower.
 bar(-500,605,1340,95,'#66b57c');bar(-500,644,1340,70,'#9ed47e')
 for(let j=-2;j<10;j++){
  const x=j*58,y=570+(j*29%5)*6
  bar(x,y,51,642-y,'#34738d');bar(x+5,y-5,41,10,'#266581')
  bar(x+9,y-9,32,5,'#e15d3f');bar(x+5,y-5,41,4,'#fb8751');bar(x,y,51,4,'#f7ad62')
  bar(x+6,y+10,38,6,'#99ced4');bar(x+23,y+10,5,6,'#34738d')
 }
 for(let j of [0,1]){
  c.save();c.translate(j?361:24,j?466:499);c.scale(j?-1:1,1)
  bar(-10,54,19,138,ink);bar(-8,56,15,134,paper);bar(-8,92,15,18,'#de5338');bar(-8,128,15,18,'#de5338')
  bar(-16,40,32,16,ink);bar(-13,42,26,10,'#43bccc')
  for(let i=-1;i<=1;i++)bar(i*9-1,42,2,12,ink)
  bar(-20,35,40,6,ink);bar(-14,30,28,5,'#f34b2a');bar(-16,54,32,4,ink)
  bar(-2,3,3,29,ink);bar(-4,2,7,6,(t*2|0)%2?mint:'#da4328')
  for(let i=0;i<4;i++)bar(1+i*6,10+round(sin(i+t*5)*1.3),6,9-i,i%2?paper:'#e8321d')
  c.restore()
 }
 bar(-1200,691,2790,1190,ink);bar(-1200,691,2790,8,'#41758b');bar(-1200,704,2790,3,mint)
 for(let i=-5;i<=16;i++)bar(i*41-round(t*7)%41,770,23,4,'#4c6374')
}

function biplane(){
 const t=elapsed
 c.save();c.translate(193,324+round(6*sin(2.2*t)));c.rotate(-.096+.025*sin(1.8*t));c.scale(3,3)
 const red='#e93125',peach='#ff7544',rust='#96273a',metal='#446784',tire='#1e2336'
 // Prop tips trace a short arc. The scarf follows the wind with a lag at the tail.
 for(let i=0;i<3;i++){
  const u=(floor(t*47)+i*35)%84
  bar(-40-u*.47,-10+i*9,6+i*4,1,paper)
 }
 for(let i=0;i<20;i++){
  const l=-1-round(i*.35+sin(t*6-i*.34)*1.5)
  bar(-10-i*2,l,2.2,6,ink);bar(-10-i*2,l+1,2.2,4,red);bar(-10-i*2,l+1,2.2,1,peach)
  if(i===16||i===18)bar(-10-i*2,l+1,2,4,mint)
 }
 // Tail fin and the far wing.
 stepBox(-54,-5,18,27,ink,2);stepBox(-52,-3,14,23,red,2)
 bar(-52,1,14,4,paper);bar(-52,4,14,2,red);bar(-50,-3,8,2,peach)
 stepBox(-58,11,27,8,ink,1);stepBox(-56,12,23,5,mint,1)
 stepBox(6,-1,38,9,ink,1);stepBox(7,0,36,7,red,1)
 stepBox(3,-12,37,8,ink,1);stepBox(4,-11,35,6,peach,1)
 bar(33,-5,2,10,ink);bar(27,-5,2,10,ink)
 // Wheels
 for(let [x,y]of [[21,35],[6,39]]){
  bar(x-1,y-13,3,14,ink);pixelDisc(x,y,5,1.16,tire);pixelDisc(x,y,3,.97,metal);bar(x-1,y-1,2,2,paper)
 }
 pixelDisc(-43,23,3,1,tire);bar(-44,18,2,5,ink)
 // Leather seat, goggles and folded ears
 stepBox(-21,-2,45,20,ink,2);stepBox(-19,0,41,14,'#774337',1)
 portrait(c,true,4,-1,-17,30,-.018*sin(1.7*t),t%5>4.84,true)
 // Fuselage and fairing. Pixel contours avoid diagonals at sub-pixel widths.
 for(let i=-52;i<43;i+=2){
  const z=i<3?(i+52)/55:(43-i)/40
  const a=i<3?11-round(z*6):6-round(8*sin((i-3)*.063))
  const b=i<3?20+round(10*z):29-round(4*(1-z)-2*sin(z*PI))
  bar(i,a,2.12,b-a,ink);if(i===-52)continue
  bar(i,a+1,2.1,b-a-3,red);bar(i,a+1,2.1,2,peach);bar(i,b-6,2.1,4,rust)
  if(i<10)bar(i,a+4,2.1,2,paper)
  if(i>15&&i<24)bar(i,a+1,2.1,b-a-5,mint)
 }
 for(let i=0;i<3;i++)bar(26+3*i,8+i,1.6,4,rust)
 // Roundel and lower wing.
 pixelDisc(-11,15,8,1,ink);pixelDisc(-11,15,7,1,paper);pixelDisc(-11,15,5,1,'#4879aa')
 pixelDisc(-11,15,3,1,paper);pixelDisc(-11,15,2,1,red)
 stepBox(-37,20,53,11,ink,1.5);stepBox(-36,21,51,8,peach,1.5)
 bar(-34,24,47,4,red);bar(-29,21,5,7,paper);bar(-32,26,43,1,rust)
 bar(-30,17,2,4,ink);bar(-26,16,2,5,ink)
 // Spinner.
 stepBox(35,1,10,24,ink,1.5);bar(37,3,6,20,metal);bar(40,4,2,18,'#82adba')
 const d=round(21*abs(sin(t*19))),tilt=round(4*cos(t*19))
 bar(46,13-d,2,2*d,'#ffffff76')
 for(let i of [-1,1]){
  for(let j=0;j<4;j++){
   let xx=47+i*round(tilt*(j+1)/4),yy=13+i*round(d*j/4)
   bar(xx-2,yy+(i<0?-d/4:0),4,d/4+1,j===3?mint:ink)
  }
 }
 stepBox(42,9,11,8,ink,1);stepBox(43,10,9,6,mint,1);bar(44,11,5,1,paper)
 c.restore()
}
function jumpsuit(){
 const t=elapsed
 // Insignia and the hand-set title
 for(let j of [-1,1]){
  c.save();c.translate(195+67*j,45);c.scale(j,1)
  for(let q=0;q<3;q++)bar(0,q*5-6,29-6*q,3,paper)
  c.restore()
 }
 label('云 端 飞 行 队',195,44,15,ink,'center',850)
 flightName(198,124)
 for(let [x,y,r]of [[44,234,8],[286,197,6],[311,431,7],[73,407,5]]){
  pixelStar(x,y,round(r+1.4*sin(t*4+x)),paper)
 }
 biplane()
 reel(49,480,292,65,'#22456b',ink,'#357a9d')
 for(let x of [61,328])rivet(x,492,2.4)
 for(let j=0;j<5;j++)bar(194,490+j*9,2,5,'#7ab6c1')
 label('最高分',121,498,12,'#adf3f1');calc(best,121,521,24,paper,'center',116)
 label('已发现',266,498,12,'#adf3f1');calc(learned+' / 11',266,521,21,mint)
}

// A burnished, botanical night chart for Gulu. Curves, beaten brass and lamplight.
function arch(x,y,rx,ry,b,col,lw){
 c.beginPath();c.moveTo(x-rx,b);c.lineTo(x-rx,y)
 c.bezierCurveTo(x-rx,y-ry*.68,x-rx*.51,y-ry,x,y-ry)
 c.bezierCurveTo(x+rx*.51,y-ry,x+rx,y-ry*.68,x+rx,y)
 c.lineTo(x+rx,b);c.strokeStyle=col;c.lineWidth=lw;c.stroke()
}
function reeded(x,y,q,turn,shade='#145350',line='#e7b66b'){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(q,q)
 path([[0,0],[-11,-11,-2,-30],[6,-46,1,-55],[22,-29,0,0]],shade,line,1.1)
 path([[0,0],[9,-21,3,-39]],null,line,.96);c.restore()
}
function bloom(x,y,q,t=0){
 c.save();c.translate(x,y);c.scale(q,q);c.rotate(t)
 for(let i=0;i<5;i++){c.rotate(TAU/5);path([[0,1],[-13,-9,-5,-17],[-1,-21,0,-24],[16,-13,0,1]],i%2?'#ffe5ab':'#fff1c6','#be813a',.92)
 path([[0,0],[-4,-9,0,-16],[5,-10,0,0]],'#f5ba68');bar(-.3,-12,.66,11,'#ad6738')}
 disk(0,0,6.5,brass,'#925330',1);disk(-1,-1,3.5,'#f9d982');c.restore()
}
function spark(x,y,r,col=wax){
 c.save();c.translate(x,y);c.scale(r,r)
 path([[0,-1.43],[.12,-.16,1,0],[.12,.16,0,1.43],[-.12,.16,-1,0],[-.12,-.16,0,-1.43]],col)
 c.restore()
}
function pond(title){
 const t=elapsed
 bar(-2500,-2200,5390,4890,ink)
 bar(-550,-350,1490,1320,grad(0,807,'#071d33','#105757'))
 const y=title?310:355,cx=194
 c.save();c.translate(cx,y)
 const g=c.createRadialGradient(0,0,10,0,0,270);g.addColorStop(0,title?'#599778':'#227779');g.addColorStop(.5,'#14625f');g.addColorStop(1,'rgba(9,41,57,0)')
 bar(-270,-270,540,540,g)
 c.restore()
 for(let i=0;i<89;i++){
  const x=(181*i+13)%498-44,y=(221*i*i+365*i+29)%466+9,r=1+(i%4)*.78
  c.save();c.globalAlpha=.68+sin(i+t*(1+.2*(i%5)))*.26
  if(i%7===0)spark(x,y,r+1)
  else disk(x,y,r*.35,'#fbeaa6')
  c.restore()
 }
 if(title){
  for(let j=0;j<3;j++)arch(195,213,181-j*5,195-j*5,663,j===1?'#e1ae61':'#d79d52a8',j===1?1.9:.77)
  for(let i of [-1,1]){
   c.save();c.translate(195,0);c.scale(i,1)
   path([[169,257],[109,183,125,90]],null,'#daaf64aa',1)
   for(let j=0;j<4;j++)reeded(137+7*j,204+17*j,.47+j*.024,-.39+(j%2)*.98,j%2?'#154c46':'#0b3834','#d2a95d')
   path([[133,90],[155,132,155,171]],null,brass,.94)
   diamond(155,173,5,brass);diamond(155,188,3,brass)
   c.restore()
  }
 }
 // Distant ridges and the gold path on the water.
 path([[-570,451],[-154,363,11,399],[52,438,88,428],[162,410,224,460],[297,423,376,395],[458,360,597,389],[990,400],[990,910],[-570,910]],'#15403f')
 path([[-570,536],[-114,448,15,435],[69,432,112,477],[196,495,280,455],[345,422,434,440],[870,437],[870,870],[-570,870]],'#082b35')
 bar(-510,462,1410,444,grad(462,715,'#155457',ink))
 for(let i=0;i<22;i++){
  const x=182+26*sin(i*4+t*.25),y=465+1.9*i,r=6+.9*(22-i)+10*sin(i*13+t)
  bar(x-r*2,y,4*r,.92,i%3?'#eeb35d95':'#fbe3a49f')
 }
 for(let i=0;i<27;i++){
  const x=(47*i%383)-18+sin(t*.3+i)*11,y=465+(23*i%222)
  bar(x-11,y,16+i%7*4,.9,'#6bb09388')
 }
 if(!title)return
 for(let i of [-1,1]){
  c.save();c.translate(195,478);c.scale(i,1)
  path([[37,-8],[133,-1,161,-117],[204,-210,205,-214],[282,-160],[264,176],[192,83,37,-8]],'#072932','#234948',1)
  path([[73,-8],[161,-29,174,-134],[177,-180,149,-208]],null,brass,1.4)
  for(let j=0;j<8;j++){
   const x=171-1.65*j*j,y=-121+18*j
   reeded(x,y,.71+.08*(j%3),j%2?.84:-.5,j%2?'#237063':'#11474b',j%3?brass:'#eab665')
  }
  bloom(143,-55,.78,i*.39);bloom(161,-82,.49,i*.73)
  bloom(94,-22,.45,i*1.83);spark(126,-93,5)
  c.restore()
 }
}
function luna(){
 const t=elapsed
 // Orbit, fading into the night behind a paper-cut crescent.
 disk(192,303,138,null,'#e7b26063',.74)
 disk(192,303,144,null,'#e7b26052',1.32)
 for(let i=0;i<48;i++){
  let a=i*PI/24+t*.012
  if(sin(a)<-.86)continue
  disk(192+141*cos(a),303+141*sin(a),i%4?.92:2,i%4?'#d6ad69':'#fff1c6')
 }
 for(let [x,y,r]of [[81,201,9],[318,228,7],[264,414,6],[102,360,5],[200,181,4]])spark(x,y,r*(1+.2*sin(t*2+x*.1)))
 c.save();c.translate(195,309+sin(t*1.39)*3.5)
 const sun=grad(-123,143,'#fff5a4','#dd8b32'),edge='#984f24'
 c.beginPath();c.moveTo(-23,-135)
 c.bezierCurveTo(-185,-108,-167,113,-26,127)
 c.bezierCurveTo(65,143,127,78,128,9)
 c.bezierCurveTo(85,95,-55,90,-82,6)
 c.bezierCurveTo(-98,-43,-86,-101,-23,-135);c.closePath()
 inkPath(sun,wax,2)
 path([[-99,-86],[-168,19,-78,94],[-13,145,59,98]],null,'#fff6cb',1.7)
 for(let [x,y,r]of [[-103,-41,7],[-111,1,5],[-90,50,8],[-55,84,5],[-64,-101,3]])spark(x,y,r,'#fffae3')
 // A striped tail curls around the lower horn.
 c.save();c.translate(0,1.2*sin(t))
 const tail=[[-30,55],[2,1,72,37],[117,62,77,83],[24,116,6,80],[-1,64,22,63],[41,64,42,52],[10,78,-30,55]]
 path(tail,'#e88b2b','#392538',2.53)
 c.save();c.clip();for(let [x,y,d]of [[81,39,-.31],[63,31,.12],[40,30,.33],[25,32,.59]]){
  c.save();c.translate(x,y);c.rotate(d);path([[-4,-5],[12,-2],[10,10,2,23],[4,10,-4,-5]],'#ac4121');c.restore()
 }path([[51,33],[78,50,62,74],[55,85,60,102],[-10,104],[-12,23]],'#ffe2a1');c.restore()
 path([[34,73],[85,60,59,44]],null,'#b75329',2.2);c.restore()
 // The cat's ruff and paws break the silhouette of the moon.
 portrait(c,false,1,-4,-19,115,.048*sin(t*1.39),t%6.17>6.02,true)
 for(let i of [-1,1]){
  c.save();c.translate(i*39,58-i*3);c.rotate(-.13*i)
  path([[-18,-5],[-16,-23,4,-19],[22,-16,19,2],[19,13,10,12],[5,16,-1,13],[-17,16,-18,-5]],'#ffedbc','#502c30',2.44)
  for(let j of [-1,1])path([[j*6,11],[j*7,7,j*6,3]],null,'#b3552e',1.74)
  path([[-11,-9],[-1,-16,10,-12]],null,'#ffb551',3)
  c.restore()
 }
 c.restore()
}
function moonType(){
 for(let i of [-1,1]){
  path([[195+i*40,63],[195+i*82,63]],null,brass,1);diamond(195+i*83,63,4,brass)
 }
 pen('月 夜 绘 本',195,63,14,wax)
 for(let i=0;i<6;i++){
  const x=195+(i-2.5)*47,dy=(i-2.5)**2*1.33
  c.save();c.translate(x,111+dy);c.rotate(.057*(i-2.5))
  pen(name[i],0,1,42,'#0e2c35','center',900,45)
  pen(name[i],0,-1,42,i<2?'#fff3c6':'#f5ca75','center',900,45);c.restore()
 }
 spark(195,151,6)
 for(let j of [-1,1]){
  const xx=195+j*73
  pen(j<0?'最 高 分':'已 发 现',xx,504,13,'#eebc75')
  calc(j<0?best:learned+' / 11',xx,531,25,wax,'center',121)
  path([[195,520+j*6],[195,520+j*22]],null,brass,1)
 }
 diamond(195,520,5,brass)
}

function sky(){
 const title=!game||mode==='home'||mode==='help'||mode==='book'&&previous==='home'
 if(dog)airfield(title);else pond(title)
}
function home(){
 if(dog)jumpsuit()
 else {luna();moonType()}
 speaker(353,41)
 button(54,565,282,59,mint,saved?'接着上次玩':'开始合成',22)
 button(54,641,133,40,bg,'成长图鉴',15)
 button(203,641,133,40,bg,saved?'另开一局':'怎么玩',15)
 const hint='按住可左右瞄准，松手投放'
 if(dog){
  label(hint,195,738,14,paper)
  for(let j of [-1,1])pixelStar(195+106*j,738,5,mint)
 }else{
  pen(hint,195,725,14,wax)
  bloom(195,759,.43,.4)
  for(let i of [-1,1]){path([[195+i*19,759],[195+i*56,759]],null,brass,1);diamond(195+i*59,759,3,brass)}
 }
}
function top(){
 const s=game.s
 if(dog){
  reel(14,9,362,72,paper,ink,'#609bac')
  stepBox(249,15,68,58,'#a7d9d7')
  for(let i=0;i<5;i++)bar(165,21+i*10,2,6,'#759eae')
 }else{
  facet(12,8,366,72,ink,brass,1.3,13)
  diamond(166,46,4,brass)
  for(let j of [-1,1])bar(165.5,46+j*8-(j<0?13:0),.92,13,brass)
  facet(248,14,70,60,'#164852','#a6804a',.8,7)
 }
 const dim=dog?soft:brass,txt=dog?ink:wax
 label('本局得分',71,28,11,dim,'left',700)
 calc(round(drawScore),70,55,25,txt,'left',89)
 label('最高分',179,28,11,dim,'left',700)
 calc(max(best,s.score),179,55,18,txt,'left',63)
 label('下一个',283,26,10,txt);unit(s.next,283,52.8,17.5)
 speaker(40,46,true);speaker(350,46)
}
function vat(s,W){
 // The inner surface corresponds to the two physical walls and the floor.
 if(dog){
  bar(W.left,177,W.right-W.left,W.bottom-177,'#efffffd2')
  for(let j=0;j<2;j++){
   let x=j?372:7
   bar(x,174,11,513,ink);bar(x+2,176,7,508,'#5388a2');bar(x+2,176,2,508,'#b7e1db')
   stepBox(x-6,170,24,15,ink,2);bar(x-4,172,20,10,mint);rivet(x+5.5,177)
   for(let i=0;i<8;i++)rivet(x+5.5,236+i*61,2)
   for(let i=0;i<31;i++){
    const w=i%5===0?11:5
    bar(j?371-w:19,224+i*14,w,1.55,'#22547b72')
   }
  }
  bar(7,681,376,10,ink);bar(10,683,370,5,mint)
  for(let j=0;j<21;j++)bar(17+j*18,683,9,5,ink)
  // A pale contrail marks the centre of the runway.
  for(let i=0;i<6;i++)bar(193,287+61*i,4,35,'#ffffff87')
 }else{
  bar(18,177,354,504,'#0c2f42b8')
  for(let j of [-1,1]){
   const x=195+j*177
   bar(x+(j<0?-8:0),177,8,509,ink);bar(x+(j<0?-2:0),177,2,505,brass)
   bar(x+6*j,177,.9,505,brass);diamond(x+3*j,178,12,brass,ink)
   diamond(x+3*j,178,6,ink)
   for(let i=0;i<5;i++)diamond(x+4*j,246+87*i,5,brass)
   bar(x-5*j,227,1.13,381,'#b4ffed41')
   for(let i=0;i<3;i++)reeded(x-j*(15+i*14),680,.68-i*.06,-j*(.14+.39*i),'#144950','#608a75')
  }
  bar(14,681,362,8,ink);bar(16,681,358,1.8,brass);bar(17,685,356,.8,'#ebb7659c')
  diamond(195,683,5,brass)
 }
 if(!s.alert){
  for(let j=0;j<29;j++)bar(23+12*j,W.line-1,7,2,dog?'#ba3442bb':'#ff8e76d9')
  if(dog)stepBox(29,W.line-10,60,20,'#ac373d',2)
  else facet(29,W.line-10,60,20,'#933541','#ffa889',.9,5)
  label('警戒线',59,W.line,11,paper)
 }
 if(!s.throws&&!aim){
  const dy=sin(elapsed*2.5)*3
  if(dog){
   reel(56,333,278,157,paper,ink,'#86b7c0')
   for(let x of [69,321])rivet(x,346,2)
  }else{
   facet(56,333,278,157,ink,brass,1.32,14)
   for(let x of [83,307])spark(x,362,5)
  }
  const txt=dog?ink:wax
  unit(0,124,381+dy,21,.1);label('+',157,379,18,txt);unit(0,190,381-dy,21,-.1)
  path([[221,379],[239,379],[233,374]],null,txt,1.84);path([[239,379],[233,384]],null,txt,1.84)
  unit(1,274,381,28)
  label('点一下投放，按住可左右移',195,429,16,txt)
  label('同级相碰升级，堆过红线会输',195,458,13,dog?soft:brass)
 }
}
function lineUp(s){
 if(dog){
  stepBox(12,702,366,69,ink);stepBox(17,724,356,41,'#2c526b')
  bar(20,773,350,2,'#5389a0')
 }else facet(13,698,364,72,ink,brass,1.2)
 label('成长图鉴',32,714,12,paper,'left')
 label(levels[s.highest]+'  ·  '+(s.highest+1)+' / 11',355,714,12,mint,'right')
 for(let l=0;l<11;l++){
  const x=36+l*31.9
  c.save();c.globalAlpha=l>learned-1?.62:1;unit(l,x,744,13.6)
  c.restore()
  if(l===s.highest){
   if(dog)bar(x-7,761,14,3,mint)
   else disk(x,744,16.25,null,wax,1.6)
  }
 }
}


function tank(){
 const s=game.s,W=game.walls
 vat(s,W)
 if(mode==='play'&&!s.won&&!s.lost&&s.hold<.19){
  const x=game.xAim(hover),r=game.R[s.now],ready=game.ready(x)
  let y=681-r
  for(const b of s.balls)if(abs(b.x-x)<b.r+r)y=min(y,b.y-sqrt((r+b.r)**2-(b.x-x)**2))
  if(aim){
   for(let a=W.spawn+r+10;a<y-r;a+=11)disk(x,a,aim?2.6:1.9,dog?'#24617fe0':'#ffe8adbd')
   if(y>W.spawn+r)disk(x,y,r,'#ffffff4b',dog?ink:brass,1.3)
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
  if(dog)pixelStar(b.x,b.y,b.r,b.col);else spark(b.x,b.y,b.r,b.col)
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
 lineUp(s)
}
function veil(){bar(-1800,-1800,3990,4400,dog?'rgba(3,23,44,.65)':'rgba(3,14,22,.73)')}
function logbook(){
 const headline=dog?ink:wax,detail=dog?soft:brass
 if(dog){
  reel(18,62,354,660,paper,ink,'#568397')
  bar(25,68,340,7,'#f46338')
  for(let x of [38,352])rivet(x,91,3)
  for(let q=0;q<16;q++)bar(29+q*21,618,12,2,'#86a4ae')
  label('成长图鉴',195,104,26,ink)
  for(let j of [-1,1])for(let d=0;d<3;d++)bar(195+j*(77+d*4)-(j<0?30-d*10:0),95+d*6,30-d*10,3,'#e44729')
 }else{
  facet(18,62,354,659,ink,brass,2.1,26)
  facet(23,67,344,649,null,'#e2b46699',1,24)
  pen('成 长 图 鉴',195,102,25,wax)
  for(let x of [86,304])bloom(x,101,.53)
 }
 label('两个同级合出下一个，一共 11 级',195,135,14,detail)
 for(let i=0;i<11;i++){
  const x=88+i%3*107,y=204+floor(i/3)*119,on=i<learned
  if(dog){
   stepBox(x-43,y-42,86,84,on?'#b5e3d9':'#e4e1d4')
   if(on){bar(x-43,y-40,5,12,ink);bar(x-43,y-42,14,4,ink);pixelStar(x+34,y+32,7,'#c23426')}
  }else chaton(x,y,42,on?'#1f635f':'#173144',on?brass:'#556364')
  c.save();c.globalAlpha=on?1:.66;unit(i,x,y,36);c.restore()
  label((i+1)+' · '+levels[i],x,y+53,12,on?headline:detail)
 }
 label('已发现',302,552,14,detail);calc(learned+' / 11',302,577,20,headline)
 button(66,639,258,52,mint,previous==='play'?'继续合成':'返回')
}
function screen(){
 const s=game&&game.s
 veil()
 if(mode==='book'){logbook();return}
 const guide=mode==='help',reset=mode==='reset',win=mode==='won',lose=mode==='lost'
 const rank=guide||reset?0:s.highest
 const headline=dog?ink:wax,detail=dog?soft:brass
 if(dog){
  reel(32,166,326,454,paper,ink,'#568397')
  for(let j of [-1,1]){
   c.save();c.translate(195,193);c.scale(j,1)
   for(let i=0;i<3;i++){
    const w=72-i*14
    bar(45,i*11,w,9,ink);bar(46,i*11+2,w-3,5,i===1?mint:'#ed482b')
   }
   rivet(148,-9,3);rivet(148,408,3)
   pixelStar(83,-7,7,'#e34425');c.restore()
  }
  for(let i=0;i<16;i++)bar(43+i*19,316,12,2,'#93abb5')
 }else{
  facet(32,166,326,454,ink,brass,1.81,26)
  facet(37,171,316,444,null,'#f6c66a77',1,22)
  for(let i of [-1,1]){
   c.save();c.translate(195,190);c.scale(i,1)
   path([[15,34],[118,84,119,-2]],null,brass,1.15)
   reeded(79,48,.81,.31);reeded(94,42,.81,1.23);reeded(115,17,.55,-.35)
   bloom(71,45,.77);bloom(89,53,.39);spark(128,41,6);c.restore()
  }
  chaton(195,195,69,ink,brass)
  diamond(195,316,4,brass)
  for(let j of [-1,1])bar(195+(j<0?-91:9),316,82,.85,brass)
 }
 unit(rank,195,195,62,.13*sin(elapsed*3))
 const head=guide?'先来试两颗':reset?'另开一局？':win?'合出了'+levels[10]+'！':lose?'漫过警戒线啦':'休息一下'
 if(dog)label(head,195,291,25,ink);else pen(head,195,291,26,wax)
 if(guide){
  label('点哪里，就从哪里落下。',195,343,16,headline)
  label('按住左右瞄准，松手投放。',195,377,16,headline)
  label('同级碰到一起会自动合成。',195,411,16,headline)
  label('堆过警戒线 2.1 秒，本局结束。',195,445,15,accent)
 }else if(reset){
  label('开新局会替换现在的进度。',195,363,16,headline)
  label('最高分和已发现的造型会保留。',195,398,15,detail)
 }else{
  calc(s.score,195,354,39,headline,'center',276)
  label((s.highest+1)+' 级  ·  '+s.merges+' 次合成  ·  最高 '+s.bestCombo+' 连合',195,397,14,detail)
  label(win?'皇冠已经到手，继续冲分吗？':lose?(s.score>0&&s.score>=hi?'本局刷新了最高分':'最高分 '+best):kept?'进度保留在这台设备上':'请保持本页面开启',195,436,15,accent)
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
