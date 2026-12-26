/* 雪线快递。赛道向世界 +Y 延伸。踏板形状、起跳高度、路障和游戏规则共用同一基准面。 */
(function(v){if(typeof module==='object'&&module.exports)module.exports=v;else globalThis.SGPlay=v})(function snow(R){
'use strict'
const {g,clamp,mix,ui,seed}=R,{max,min,abs,sin,cos,exp,hypot,PI,floor,ceil,round}=Math
const meta={id:'16',slug:'snow',name:'雪线快递',tag:'单板  ·  反应',tagline:'让企鹅邮差准点送达山下',accent:'#ffc952',theme:'light',
 how:'左右拖动转弯，冲上蓝色跳台',star:'三星目标　不撞软栏，收齐七成星章',goal:'躲开软栏，沿星章滑进终点',
 levels:['松林初雪','邮差小径','飞跃溪谷','落日山脊','极光快线']}
const zones=[
 ['#409edc','#e7f9ff','#c4e2f5','#fff6df'],['#4dbfcf','#f5fcdd','#c3e3db','#ffeeab'],
 ['#6765bd','#f1def1','#b4c7ea','#fff5df'],['#ec8877','#ffe1be','#f1d9ce','#ffe07e'],['#174474','#59dfd6','#acd6ed','#f1ffd6']]
let v
function start(level,menu){
 const rng=seed(3967+497*level),rows=[],speed=7.9+level*1.07,count=11+level*3
 let lane=0,len=9
 for(let i=0;i<count;i++){
   const n=rng()
   if(i>0)lane=lane===0?(n>.47?1:-1):n<.23?lane:n>.835&&level>1?-lane:0
   const ramp=i>0&&i%[5,5,4,4,3][level]===2&&i!==count-1
   const blocked=[-1,0,1].filter(q=>q!==lane)
   if(i===0||(!ramp&&level<4&&rng()<.53-level*.086))blocked.splice(rng()<.5?0:1,1)
   rows.push({y:len,lane,blocked,ramp,taken:false,hit:false,launched:false,done:false})
   len+=max(7.4,9.3-.43*level)+(ramp?2.2:0)+rng()*.81
 }
 v={position:0,x:0,goalX:0,dx:0,lean:0,vz:0,height:0,rows,speed,len,life:3,stars:0,combo:0,bonus:0,
   stun:0,inv:0,boost:0,airtime:0,jumps:0,touched:false,dust:[],side:0,distance:0,scored:0}
}
function control(k,x,y){
 if(k==='up'||k==='cancel'){v.touched=false;return}
 if(k==='down'){v.touched=true;v.from=x;v.old=v.x}
 v.goalX=clamp((x-195)/49.5,-2.85,2.85)
}
function hit(){
 if(v.inv>0)return
 v.life--;v.inv=1.16;v.combo=0;v.boost=0;v.stun=.33;v.dx*=-.5;R.sound('hit');R.bump(5)
 R.burst(v.x,0,.65,'#ff714b',16,.93);R.say('撞到软栏，剩 '+v.life+' 次',195,261,'#ffbf87')
 if(v.life<=0)R.finish(false,v.bonus+floor(v.position)*2,0,'软栏碰到三次了，试试提前变向')
}
function step(dt){
 for(const key of ['stun','inv','boost'])v[key]=max(0,v[key]-dt)
 const forward=v.speed*(v.stun>0?.51:v.boost>0?1.2:1)
 v.position+=dt*forward
 v.dx=mix(v.dx,clamp((v.goalX-v.x)*11,-14.4,14.4),1-exp(-dt*25))
 v.x=clamp(v.x+v.dx*dt,-2.88,2.88);v.lean=mix(v.lean,clamp(v.dx*.052,-.54,.54),dt*11)
 if(v.height>0||v.vz>0){
   v.vz-=21.4*dt;v.height+=v.vz*dt
   if(v.height<=0){v.height=0;v.vz=0;v.airtime=0;R.sound('drop');R.burst(v.x,0,.087,'#b3e6ff',9,.62)}
   else v.airtime+=dt
 }
 if(v.height<=.01){
   v.distance+=forward*dt
   if(v.distance>.32){v.dust.push({x:v.x,y:v.position,a:v.lean});v.distance=0}
 }
 v.dust=v.dust.filter(q=>v.position-q.y<4)
 for(const row of v.rows){
   const f=row.y-v.position
   if(f>3.9||f<-3.2)continue
   const diff=abs(v.x-row.lane*2.32)
   if(f>0&&f<2.68&&row.ramp&&diff<1.005&&!row.launched){
     if(f>.84){v.height=.089+(2.68-f)*.325;v.vz=.326*forward}
     else {
       row.launched=true;v.height=max(v.height,.681);v.vz=6.37;v.boost=.76;v.airtime=.001;v.jumps++
       R.sound('whoosh');R.say('飞跃  +120',195,240,milky);v.bonus+=120;R.burst(v.x,0,.52,'#00d9dd',14,.86)
     }
   }
   if(!row.hit&&abs(f)<.47&&v.height<.83&&row.blocked.some(k=>abs(v.x-k*2.32)<1.063)){
     row.hit=true;hit();if(!v.life)return
   }
   if(!row.taken&&abs(f)<.48&&diff<.882){
    row.taken=true;v.stars++;v.combo++;v.bonus+=50+min(v.combo,8)*10;R.sound('pick')
    if(v.combo%4===0)R.say('连续 '+v.combo+' 枚',195,267,'#ffe594')
    R.burst(v.x,0,v.height+.79,'#ffd458',10,.72)
   }
   if(f<-.49&&!row.done){row.done=true;if(!row.taken)v.combo=0}
 }
 if(v.position>=v.len){
   R.finish(true,floor(v.len)*2+v.bonus+230*v.life,1+(v.life===3?1:0)+(v.stars/v.rows.length>=.7?1:0),'送达！收集 '+v.stars+' 枚星章，飞跃 '+v.jumps+' 次')
 }
}
const milky='#bfffea'
function character(x,y,z,k,rot,lean,air,menu){
 const t=R.time
 g.group(x,y,z,rot,-.035+air*.143,lean*.28,k,()=>{
   g.at('sboard',0,0,.035,1,0,.02,lean*.07)
   g.group(0,0,.109,menu?-.11:.47,menu?0:-.15,lean*.69,1,()=>{
    g.at('puffBody',0,0,0)
    g.at('puffHead',.025*lean,-.02,1.091+.014*cos(t*4),1,menu?.19+.255*sin(t*1.41):.43-lean*.25,.09+.046*cos(t*3),menu?-.08:-lean*.17)
    g.at('scarf',-.202,.235,.889,.91,.21*sin(t*3),menu?-.63:.15+.157*sin(t*15))
    for(let s of [-1,1])g.at('wing',.321*s,0,.632,1,s<0?PI-.12:.1,-.054,menu&&s===1?-.93+.217*sin(t*6):.21*cos(t*4+s)-air*.86+s*lean)
   })
 })
}
function horizon(theme,menu){
 for(let j=-5;j<=5;j++){
   const p=sin(j*75+R.level)
   g.show('alps',j*8+1.3,38+abs(j)*2+3*sin(j),-1.76,11,10,11.7+6.15*p,j*4)
 }
 for(let j=0;j<5;j++){
   const x=(j*11+18+R.time*.12)%56-28,y=33+cos(j)*4,z=11+sin(j*23)*3
   g.shape('ball',x,y,z,8.2,3,2.75,'#fff9ed',0,0,0,.91,.54)
   g.shape('ball',x-1.96,y,z+.69,3.69,3,2.714,'#fff9ed',0,0,0,.87,.54)
 }
}
function paint(){
 const menu=R.menu,t=R.time,theme=zones[R.level]
 const shake=v.stun*.23*sin(t*72)
 g.start(theme[0],theme[1],[.755,.24,.107])
 if(menu)g.view(.012,.02,.765,.36+.18*sin(t*.42),.21+sin(t*.8)*.02,6.72,4.49,true,338,theme[1],8,26)
 else g.view(v.x*.212+shake,2.51,.63+v.height*.177,-.018*v.lean,.513+v.boost*.039,9.6,10.26+v.boost*.45,true,438,theme[1],19,29)
 horizon(theme,menu)
 g.shape('box',0,15,-.49,79,56,.972,theme[2])
 for(let j=-1;j<=1;j+=2){
   const start=floor(v.position/3.76)
   for(let a=-2;a<=8;a++){
     const i=start+a,q=i*3.76-v.position+1.13+1.43*j,k=1.02+.45*cos(i*46+j)
     const x=j*(4.927+1.816*abs(sin(i*23+j)))
     g.shade(x+.47,q,.014,3.57*k,2.38*k,.31,'#377eaa',-.43)
     g.at('fir',x,q,0,k,.142*i)
     if(i%3===0){g.at('cabin',7.78*j,q+1,-.05,1.275,-j*1.03);g.at('fir',9.5*j,q-2,0,1.53)}
     if(a<8)g.shape('tile',j*3.705,q,.101,.245,3.765,.222,i%2?'#ff7245':'#357bb7')
     if(a<7)g.shape('ball',j*4.672,q-.47,-.165,1.772,3.33*k,1.08,'#effaff')
   }
 }
 if(menu){
   for(let i of [-1,1]){g.at('fir',3.1*i,2.73+.7*i,0,i===-1?1.06:1.34);g.at('cabin',2.155*i,4.678,.02,1.185,-i*.571)}
   for(let i=0;i<3;i++)g.at('snowtoken',1.182+.237*i,1.36+i*.82,.66+.259*i+.079*sin(t*3+i),.731-i*.08,t*1.32+.7*i)
   g.shade(0,0,.02,3.266,1.677,.54)
   for(let j of [-1,1])for(let i=0;i<4;i++)g.shape('drop',j*(1.27+.112*i+.063*sin(t*3+i)),-.7+i*.55,.178+i*.053+.051*sin(t*4+i),.078+i*.017,.099,.139,'#fffdf2',i*2,t*i,0,.91,1)
   character(0,0,.086+.024*sin(4*t),1.476,.458,-.098,0,true)
 }else{
   for(let j=0;j<2;j++)g.shape('box',j===0?-1.16:1.16,11,.003,.021,34,.004,'#9ad4eb')
   for(const r of v.rows){
    const y=r.y-v.position,x=r.lane*2.32
    if(y< -4||y>32)continue
    for(const b of r.blocked){
     g.shade(b*2.32+.2,y,.01,2.44,.874,.37);g.at('iceFence',b*2.32,y,0,1,0,0,r.hit?.077:0)
    }
    if(r.ramp)g.at('skiRamp',x,y-1.76,0)
    else g.at('gate',x,y,0,.965)
    if(!r.taken)g.at('snowtoken',x,y,.926+.076*sin(t*4+y)+(r.ramp?.982:0),1.02,t*3.2+y*.06)
   }
   if(v.len-v.position<31){
    for(let i=-6;i<=6;i++)for(let j=0;j<2;j++)g.shape('box',i*.551,v.len-v.position+.5*j,.023,.558,.504,.036,(i+j)%2?'#172c51':'#ffffff')
   }
   for(const q of v.dust){
    let f=(v.position-q.y)/4
    g.shape('pad',q.x,-4*f,.033,1.17,.296,.025,'#90cde4',-q.a*.23,0,0,.65*(1-f))
    for(let j of [-1,1])if(f<.68)g.shape('drop',q.x+j*(.72+f*.59),-4*f,.126+.4*sin(f*5),.18,.19,.145,'#ffffff',q.y,0,0,1-f,.56)
   }
   g.shade(v.x+v.height*.26,.041,.052,2.67,1.704,.47-v.height*.18)
   character(v.x,0,.094+v.height,1.088,1.17-v.lean*.871+.51*sin(min(PI,v.airtime*4.6)),v.lean,clamp(v.height*.9,0,1),false)
 }
}
function readout(){
 return {left:floor(v.position)+' / '+ceil(v.len)+' 米',right:'星章  '+v.stars+' / '+v.rows.length,progress:v.position/v.len,
 tip:v.airtime>.129&&v.height>.84?'飞起来了，提前瞄准落点':v.combo>2?'连续收集  × '+v.combo:'左右拖动，沿着星章滑',
 note:'剩余机会  '+v.life+'      ·      蓝色跳台会自动起跳'}
}
function hud(){
 let {rect,txt}=ui
 for(let i=0;i<3;i++)rect(18+i*22,90,17,8,4,i<v.life?'#ff694a':'#697790','#ffffff',1.5)
 if(R.pressed){let x=clamp(R.pressed.x,28,362);rect(35,644,320,4,2,'rgba(12,39,59,.32)');ui.dot(clamp(x,35,355),646,8,'#fff9e3','#192f48',2)}
}
return {meta,start,step,control,paint,read:()=>v,readout,hud}
})
