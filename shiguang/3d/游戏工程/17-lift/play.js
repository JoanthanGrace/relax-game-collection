/* 浮岛起重机。碰撞使用预判位移与楼顶重叠度，松钩后楼层作匀加速下落。 */
(function(v){if(typeof module==='object'&&module.exports)module.exports=v;else globalThis.SGPlay=v})(function lift(R){
'use strict'
const {g,ui,clamp,mix}=R,{sin,cos,PI,max,min,abs,floor,round,hypot,sqrt,exp}=Math
const meta={id:'17',slug:'lift',name:'浮岛起重机',tag:'吊装  ·  时机',tagline:'给云海里的小镇盖一座高楼',accent:'#ffce5c',theme:'light',
 how:'看准落点，点一下松开吊钩',star:'三星目标　零落空，一半楼层精准对齐',goal:'让每一层稳稳落在楼顶的方框上',levels:['云上街角','珊瑚公馆','飞行邮局','霞光饭店','星空旅舍']}
const colors=['#e05232','#358c8b','#f4b53a','#ffffc8','#dc6647']
const clouds=[['#668fbd','#ffe5b3'],['#009cbe','#aff8e8'],['#5591a6','#ffe2bd'],['#cf79aa','#ffbd7c'],['#203666','#428cbe']]
let s
const floorH=1.071
function wave(t){
 const i=s.n,k=R.level,rate=1.66+.25*k+.097*i,vec=rate*t+.39*(i%3)
 const path=[0,0,PI/2,PI/4,-PI/4,0][k<1?0:(i+k-1)%6]
 const a=2.176*sin(vec),b=k>=2?.071*k*sin(2*vec+1.05):0
 const x=s.x+.85*a*cos(path)-b*sin(path),y=s.y+.85*a*sin(path)+b*cos(path)
 const vx=2.176*.85*rate*cos(vec)*cos(path),vy=2.176*.85*rate*cos(vec)*sin(path)
 const lift=3.254+.22*cos(t*2.3+i),down=s.n*floorH
 const z=down+lift,flight=sqrt(lift/11.5),carry=.068
 const landingX=x+vx*flight*carry,landingY=y+vy*flight*carry,err=max(abs(landingX-s.x),abs(landingY-s.y))
 return {x,y,z,down,flight,landingX,landingY,err,path}
}
function start(l,menu){
 s={n:0,x:0,y:0,perfect:0,goal:5+l*2,lives:3,phase:'hang',t:0,yaw:.48,camera:0,combo:0,points:0,total:0,stack:[],dropped:[],squash:0,delay:0}
 if(menu){
   for(let i=0;i<4;i++)s.stack.push({x:0,y:0,col:colors[(i+l)%5]})
   s.n=4;s.camera=4*floorH;s.yaw=.57
 }
 s.fly=wave(.0)
}
function control(k){
 if(k==='down'&&s.phase==='hang'){
   s.phase='fall';s.t=0;R.sound('whoosh');s.total++
 }
}
function step(dt){
 s.t+=dt;s.squash=max(0,s.squash-3.4*dt)
 s.camera=mix(s.camera,s.n*floorH,1-exp(-dt*6))
 const dest=.538+sin(s.n*1.81)*.147
 s.yaw=mix(s.yaw,dest,1-exp(-dt*4))
 if(s.phase==='hang')s.fly=wave(s.t)
 else if(s.phase==='fall'&&s.t>=s.fly.flight){
   const a=s.fly,k=R.level,err=a.err
   s.t=0
   if(err>.862-.037*k){
     s.lives--;s.combo=0;s.phase='miss';R.bump(5);R.sound('hit')
     R.say('偏出楼顶',195,207,'#ffbfa0')
   }else{
     const clean=err<.291,points=clean?225+min(5,s.combo)*46:100
     s.squash=1
     s.points+=points;s.combo=clean?s.combo+1:0
     if(clean)s.perfect++
     s.x=clamp(clean?s.x:a.landingX,-1.58,1.58);s.y=clamp(clean?s.y:a.landingY,-1.46,1.46)
     s.stack.push({x:s.x,y:s.y,col:colors[(s.n+k)%5]});s.n++
     R.sound(clean?'pick':'drop')
     R.say((clean?'精准对齐  +':'落稳了  +')+points,195,203,clean?'#ffda6a':'#adffe6')
     R.burst(s.x,s.y,s.n*floorH,'#ffe676',16,1.24);s.phase='rest'
     if(s.n===s.goal){
       R.finish(true,s.points+s.lives*75,1+(s.lives===3?1:0)+(s.perfect>=s.n*.5?1:0),'盖好 '+s.n+' 层楼，精准对齐 '+s.perfect+' 次')
     }
   }
 }else if(s.phase==='miss'&&s.t>.69){
   if(s.lives===0)return R.finish(false,s.points,0,'三次落空，试着提前一点松钩')
   s.phase='rest';s.t=.26
 }else if(s.phase==='rest'&&s.t>.43){s.t=.0;s.phase='hang';s.fly=wave(0)}
}
function idle(dt){if(R.menu){s.t+=dt;s.fly=wave(s.t*.462)}}
function shutters(x,y,z,j,scale){
 // Hand-painted shutters and planter boxes are mounted outside the collision proxy.
 const rust=j%3===0?'#14827b':'#ba3d27'
 if(j%3===0){
   g.shape('box',x,y-1.298,z+.758*scale,1.946,.463,.09,rust,0,.357,0)
   for(let a=-2;a<=2;a++)g.shape('box',x+a*.37,y-1.309,z+.762*scale,.156,.466,.104,'#ffedc3',0,.357,0)
 }else{
   const h=j%2?.647:-.637
   g.shape('tile',x+h,y-1.263,z+.263*scale,.548,.173,.167,'#9e4237')
   g.shape('ball',x+h,y-1.316,z+.376*scale,.464,.238,.208,'#38844c')
 }
 if(j%2){
   g.shape('tile',x+1.267,y+.01,z+.232*scale,.163,1.52,.178,'#ffffff')
   g.shape('tile',x+1.305,y+.01,z+.356*scale,.195,1.314,.177,'#56ab76')
 }
}
function suspended(x,y,z,h,angle,theme,roof,loose){
 g.at(roof?'topHall':'villa',x,y,z,1,0,angle*.02,-angle*.021,theme)
 if(loose)return
 const add=roof?.78:.0
 g.at('hoist',x,y,h+add,1.13,.41)
 for(const j of [-1,1]){
   g.bar(x+j*.201,y+.086*j,h+.42+add,x+j*.201-.37*angle,y+.086*j,h+9,.046,'#253d54')
   for(const k of [-1,1])g.bar(x+j*.99,y+.894*k,z+(roof?.741:1.028),x+j*.23,y,h+add-.31,.052,'#193143')
 }
}
function paint(){
 const t=R.time,l=R.level,sky=clouds[l],menu=R.menu,cy=s.camera,a=s.fly
 g.start(sky[0],sky[1],[.769,.275,.125])
 const yaw=menu?.55+.14*sin(t*.39):s.yaw
 g.view(s.x*.47,s.y*.47,cy+(menu?.47:1.44),yaw,menu?.476:.472,22,menu?12.38:10.37,false,menu?326:387,sky[1],26,8,[-.177,-.846,.885])
 // Distant neighbourhoods stay behind the playable tower in camera space.
 for(let i=0;i<4;i++){
   const left=(i%2?1:-1)*(3.63+1.106*cos(i)),depth=8.67+i*.408
   const X=cos(yaw)*left-sin(yaw)*depth,Y=sin(yaw)*left+cos(yaw)*depth
   const K=.438+.12*cos(i*2),Z=cy-11.4+((i*3.847+12.3-.37*cy+15)%15)
   g.group(X,Y,Z,.71*i,0,0,K,()=>{
    g.at('skyIsland',0,0,-.404)
    const n=1+i%3
    for(let u=0;u<n;u++)g.at('villa',0,0,u*floorH,1,0,0,0,colors[(u+i+1)%5])
    g.at('topHall',0,0,n*floorH,1,0,0,0,colors[(i+3)%5])
   })
 }
 for(let i=0;i<12;i++){
   const b=i%2?-1:1,j=floor(i/2),x=sin(i*531.7)*4.45+b*(4.25+2.41*sin(i*4))+cos(t*.098+i),y=6.22+1.51*cos(i)
   const z=cy-8.56+((j*2.345+13.22+i*.54+.183*t)%17.2)
   for(let f=0;f<3;f++)g.shape('ball',x+.982*f,y,z+(f===1?.396:0),2.792,1.49,1.013,'#fffcf3',0,0,0,.96,.66)
 }
 for(let i=0;i<4;i++){
   const x=-3.68-3*cos(yaw)+1.332*sin(1.24*i)-i%2*.992+(i%2?7.6:0)
   const y=5.321-1.832*cos(i*5)
   const z=cy-7.55+(i*4.12+t*.258+6)%15.1
   g.at('hotair',x,y,z,.72+.33*cos(i),i,0,0,colors[(2*i+l)%5])
 }
 g.at('airplane',-13+((t*1.63+14)%22),3.578,cy+4.458+sin(t*.63),.584,.23,.051*sin(t),.18)
 g.at('skyIsland',0,0,-.404)
 if(menu){
  const ix=-4.39,iy=1.243
  g.shape('pad',ix*.5,iy*.5,-.853,5.42,1.27,.52,'#264461',-.274)
  g.shape('tile',ix,iy,-.521,1.297,1.297,.52,'#354465')
  for(let i=0;i<9;i++)g.at('frame',ix,iy,-.274+i*1.463,.84)
 }else{
   const ix=-4.112,iy=1.878
   g.shape('pad',ix*.5,iy*.5,-.864,5.11,1.236,.53,'#294569',-.428)
   g.shape('tile',ix,iy,-.522,1.393,1.393,.518,'#354465')
   for(let i=0;i<14;i++)if(abs(i*1.754-cy)<12.4)g.at('frame',ix,iy,-.274+i*1.754,1)
 }
 for(let j=0;j<s.stack.length;j++){
   const f=s.stack[j]
   const squash=j===s.n-1?.084*sin(PI*s.squash):0
   g.show(j===s.goal-1?'topHall':'villa',f.x,f.y,j*floorH,1+squash*.28,1+squash*.28,1-squash,0,0,0,f.col)
   if(j<s.goal-1&&j>=s.n-6)shutters(f.x,f.y,j*floorH,j,1-squash)
 }
 if(!menu&&s.n<s.goal){
  // 落点取松钩瞬间的真实平面坐标
  const z=s.n*floorH+.017,e=a.err,good=e<.862-.037*l,col=e<.291?'#ffd454':good?'#a1ffcf':'#ff6a47'
  for(const sign of [-1,1]){
    g.shape('box',s.x+sign*.986,s.y,z,.074,2.025,.021,'#ffefbb',0,0,0,1,1)
    g.shape('box',s.x,s.y+sign*.986,z,2.036,.086,.021,'#ffefbb',0,0,0,1,1)
  }
  if(s.phase==='hang'){
   g.shade(a.landingX,a.landingY,z+.034,3.26,3.26,.43)
   g.shape('tile',a.landingX,a.landingY,z+.05,1.989,1.989,.022,col,0,0,0,.47,1)
   g.shape('star',a.landingX,a.landingY,z+.093,.78,.78,.159,col,.73,0,0,1,1)
  }
 }
 const roof=s.n===s.goal-1,co=colors[(s.n+l)%5],u=s.phase==='fall'?clamp(s.t/a.flight,0,1):0
 if(s.phase==='hang'||s.phase==='fall'){
  const x=mix(a.x,a.landingX,u),y=mix(a.y,a.landingY,u),z=mix(a.z,a.down,u*u)
  suspended(x,y,z,a.z+2.029+u*.96,(a.x-s.x)*.63,co,roof,s.phase==='fall')
  if(s.phase==='fall'){
   const h=a.z+2.13+u*3.1+(roof?.78:0)
   g.at('hoist',a.x,a.y,h,1.119,.415)
   for(const j of [-1,1])g.bar(a.x+j*.2,a.y+j*.084,h+.41,a.x+j*.2,a.y+j*.084,h+8,.046,'#253d54')
  }
 }else if(s.phase==='miss'){
   const x=a.landingX-s.x,y=a.landingY-s.y
   g.at(roof?'topHall':'villa',a.landingX+x*s.t*3.5,a.landingY+y*3.5*s.t,a.down-17*s.t*s.t,1,s.t*1.135,y*s.t*1.55,-x*s.t*1.55,co)
 }
}
function readout(){
 const q=s.phase!=='hang'?'注意吊钩':s.fly.err<.291?'正中间！':s.fly.err<.862-.037*R.level?'落点安全':'等一等'
 return {left:'落稳 '+s.n+' / '+s.goal+' 层',right:s.points+' 分',progress:s.n/s.goal,
 tip:s.phase==='hang'?'落点变绿或金色时，点一下':s.phase==='fall'?'正在落下':s.phase==='miss'?'偏出楼顶':'接好下一层',
 note:'剩 '+s.lives+' 次机会   ·   精准 '+s.perfect+' 层   ·   '+q}
}

function direction(P){
 const {c,rect,dot,star,text,line,path,pose,ring,chamfer,spark,arrows,gains,pick,mono,hei,option}=P
 const fg='#fff9df',hot='#ffc52c',small='#b9dbff',blue='#174294',navy='#102c68',water='#8fc5fa',brick='#ed4e32'
 function floorPlan(x,y,w,h){
   rect(x,y,w,h,0,blue)
   for(let i=x+10;i<x+w;i+=10)rect(i,y,1,h,0,(i-x)%40?'#e7f1fe0b':'#cee7ff1a')
   for(let i=y+10;i<y+h;i+=10)rect(x,i,w,1,0,(i-y)%40?'#e7f1fe0b':'#cee7ff1a')
 }
 function bolt(x,y){
   line([x-4,y,x+4,y],water,1);line([x,y-4,x,y+4],water,1)
 }
 function ticks(x,y,n,ink){
  for(let i=0;i<=n;i++)line([x+5*i,y,x+5*i,y+(i%10?i%5?4:7:12)],ink,1)
 }
 function house(x,y,k=1){
  pose(x,y,0,k,()=>{
   path([-26,-8,0,-23,26,-8,26,19,0,34,-26,19],fg,navy,1.8)
   path([0,7,26,-8,26,19,0,34],hot,navy,1.5)
   for(let i=0;i<3;i++){
    path([-22+7*i,-2+4*i,-17+7*i,1+4*i,-17+7*i,11+4*i,-22+7*i,8+4*i],blue)
    path([22-7*i,-2+4*i,17-7*i,1+4*i,17-7*i,11+4*i,22-7*i,8+4*i],navy)
   }
   path([-29,-9,-13,-20,12,-6,-1,8],brick,navy,1.5)
   path([-13,-20,10,-35,36,-20,12,-6],hot,navy,1.5)
   path([1,6,12,-6,27,-9],fg,navy,1.5)
   line([15,-28,15,-45],navy,2)
   path([16,-43,33,-43,28,-39,33,-34,16,-34],brick,navy,1)
  })
 }
 function title(k){
  path([-44,-166,433,-166,433,87,331,87,331,116,303,116,303,152,0,152,-44,152],navy)
  path([-44,-166,433,-166,433,80,324,80,324,109,296,109,296,145,-44,145],blue)
  for(let i=0;i<14;i++){rect(i*26,-16,.6,i>12?96:i>11?125:161,0,'#e2eaff1b')}
  for(let i=0;i<5;i++)rect(0,14+i*26,i>3?296:i>2?324:407,.6,0,'#e2eaff1b')
  text('建 筑 事 务 所    /    '+k.num,80,34,13,hot,820,'left',218)
  text(meta.name,24,91,47,fg,930,'left',264,hei,fg,1.67)
  ticks(22,127,50,water)
  house(343,115,.921)
  floorPlan(-45,519,480,303)
  rect(-60,518,510,5,0,navy)
  rect(21,507,345,39,0,hot,navy,1.65)
  ticks(30,508,65,navy)
  text(meta.how,195,531,16,navy,820)
  for(let x of [21,369])for(let y of [563,731])bolt(x,y)
  text(k.title,195,579,21,fg,780)
  if(k.stars)gains(195,605,8,hot)
  else text('地 块   '+k.num+'  /  '+k.of,195,606,14,small,720,'center',200,mono)
  arrows(588,j=>{line([-8*j,0,9*j,0],hot,3);line([2*j,-7,9*j,0,2*j,7],hot,3)})
  pick(57)
  text(meta.star,195,717,13,small,630,'center',301)
 }
 function knob(x,y,h){
  rect(x-18,y-18,36,36,1,h?hot:navy,water,1)
  return h?navy:fg
 }
 function press(w,h,t,big,id,down){
  const x=-w/2,y=-h/2
  rect(x+4,y+4,w,h,0,navy)
  rect(x,y,w,h,1,big?hot:blue,big?navy:fg,1.35)
  if(big){
   for(let a of [-1,1])for(let j=0;j<3;j++){
    let b=a*(w/2-j*8-21)
    path([b-6,-8,b,-8,b+6,8,b,8],navy)
   }
  }
  text(id==='start'?'开 工':t,0,1,big?22:15,big?navy:fg,860)
 }
 function hud(d,q){
  rect(8,12,374,64,0,blue,navy,2)
  rect(66,18,258,34,0,navy)
  text(d.left,75,36,16,fg,800,'left',140)
  text(d.right,313,36,16,hot,760,'right',85)
  rect(66,55,258,12,0,fg)
  rect(66,55,258*q,12,0,hot)
  ticks(70,55,50,navy)
  floorPlan(15,672,360,78)
  rect(15,672,360,38,0,hot,navy,1)
  text(d.tip,195,692,17,navy,820)
  text(d.note,195,731,14,fg,650)
  for(let x of [27,363])bolt(x,731)
 }
 function sheet(k,title){
  rect(34,154,330,438,0,navy);floorPlan(30,146,330,438)
  rect(39,155,312,419,0,null,small,1.4)
  for(let x of [39,351])for(let y of [155,574])bolt(x,y)
  rect(40,156,310,70,0,hot)
  ticks(46,156,59,navy)
  text('地 块   '+k.num+'   /   '+k.title,60,197,16,navy,850,'left',192)
  house(302,183,.88)
  text(title,195,261,29,fg,850)
 }
 function mark(i,on){star(0,0,18,on,navy)}
 return {title,hud,knob,press,sheet,mark,fg,hot,small,bubble:navy,r:1,rest:'暂时停工',win:'顺利封顶！',fail:'再试一次',final:'小镇落成！'}


}
return {meta,direction,start,control,step,paint,read:()=>s,readout,idle}
})
