/* 圆形刚体求解器。y 轴朝下，时间单位为秒，长度为逻辑像素。 */
(function(exported){if(typeof module==='object'&&module.exports)module.exports=exported;else globalThis.PuffWorld=exported})(function makeWorld(seed,send,restore){
'use strict'
const {min,max,abs,round,floor,sqrt,hypot}=Math
const R=[17,21,26,31.5,38,45,54,64,76,91,114]
const LEFT=18,RIGHT=372,FLOOR=681,SPAWN=139,LINE=206,GRACE=2.1,TICK=1/120,MAX=R.length-1
const walls={left:LEFT,right:RIGHT,bottom:FLOOR,spawn:SPAWN,line:LINE,grace:GRACE}
const clamp=(x,a,b)=>max(a,min(b,x)),eps=1e-6
const state={balls:[],seed:(seed>>>0)||33927,elapsed:0,id:0,throws:0,merges:0,combo:0,last:-9,bestCombo:0,score:0,highest:0,awarded:false,won:false,lost:false,alert:0,peak:null,now:0,next:0,hold:0}
const s=state,dispatch=typeof send==='function'?send:()=>{}
function rnd(){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function roll(){
 if(s.throws<6)return [1,2,0,0,1,2][s.throws]
 const t=rnd()
 if(s.highest<4)return t<.46?0:t<.8?1:2
 if(s.highest<6)return t<.32?0:t<.66?1:t<.9?2:3
 if(s.highest<7)return t<.21?0:t<.5?1:t<.82?2:3
 if(s.highest<8)return t<.11?0:t<.30?1:t<.61?2:t<.93?3:4
 return t<.09?0:t<.23?1:t<.51?2:t<.82?3:4
}
function body(l,x,y,vx,vy,angle,spin,touched){
 const r=R[l],im=500/(r*r)
 return {id:++s.id,l,r,x,y,vx,vy,a:angle,w:spin,im,ii:2*im/(r*r),touch:touched,age:0,rest:0,pop:0,blink:0}
}
function xAim(x){return clamp(x,LEFT+R[s.now]+.5,RIGHT-R[s.now]-.5)}
function free(x){
 if(s.won||s.lost||s.hold>eps)return false
 const r=R[s.now]
 for(const b of s.balls)if((b.x-x)**2+(b.y-SPAWN)**2<(r+b.r-.3)**2)return false
 return true
}
function drop(at){
 if(!Number.isFinite(at))return false
 const x=xAim(at);if(!free(x))return false
 const b=body(s.now,x,SPAWN,0,32,(x-195)*.00044,0,false)
 s.balls.push(b);s.throws++;s.highest=max(s.highest,s.now);s.hold=.29
 s.now=s.next;s.next=roll()
 dispatch('drop',b)
 return true
}
// Normal points from the first centre to its contact. A fixed wall has zero inverse mass.
function ease(a,b,nx,ny,depth,bounce) {
 const t=a.im+(b?b.im:0)
 const move=max(depth-.014,0)*.77/t
 a.x-=move*a.im*nx;a.y-=move*a.im*ny
 if(b){b.x+=move*b.im*nx;b.y+=move*b.im*ny}
 const rx=a.vx-(b?b.vx:0),ry=a.vy-(b?b.vy:0)
 const impact=rx*nx+ry*ny
 if(impact<=0)return
 const j=impact*(1+(impact<55?0:bounce))/t
 const slide=ry*nx-rx*ny+a.w*a.r+(b?b.w*b.r:0)
 const f=clamp(slide/(t+a.ii*a.r*a.r+(b?b.ii*b.r*b.r:0)),-.36*j,.36*j)
 const qx=j*nx-f*ny,qy=j*ny+f*nx
 a.vx-=qx*a.im;a.vy-=qy*a.im;a.w-=a.r*f*a.ii
 if(b){b.vx+=qx*b.im;b.vy+=qy*b.im;b.w-=b.r*f*b.ii}
 if(impact>146){
  if(impact>265&&!a.touch)dispatch('impact',a)
  a.pop=max(a.pop,min(.17,impact*.00019))
  if(b)b.pop=max(b.pop,min(.12,impact*.00013))
 }
}
function bounds(a){
 if(a.x-a.r<LEFT)ease(a,null,-1,0,LEFT-(a.x-a.r),.29)
 if(a.x+a.r>RIGHT)ease(a,null,1,0,a.x+a.r-RIGHT,.29)
 if(a.y+a.r>=FLOOR){ease(a,null,0,1,a.y+a.r-FLOOR,.21);a.touch=true}
}
function combine(a,b){
 const l=a.l+1,r=R[l],x=clamp((a.x+b.x)*.5,LEFT+r,RIGHT-r),y=min((a.y+b.y)*.5,FLOOR-r)
 const nxt=body(l,x,y,(a.vx+b.vx)*.41,min(56,(a.vy+b.vy)*.31)-42,(a.a+b.a)*.32,clamp((a.w+b.w)*.35,-3,3),true)
 nxt.pop=.26
 s.merges++;s.highest=max(s.highest,l)
 s.combo=(s.elapsed-s.last<.84)?s.combo+1:1;s.last=s.elapsed;s.bestCombo=max(s.combo,s.bestCombo)
 const gain=Math.round((2**l)*5*(1+.25*min(4,s.combo-1)))
 s.score+=gain
 a.dead=true;b.dead=true
 dispatch('join',{x,y,gain,l,combo:s.combo,id:nxt.id,r})
 if(l===MAX&&!s.awarded){s.awarded=true;s.won=true;dispatch('champion',nxt)}
 return nxt
}
function step(){
 if(s.won||s.lost)return
 s.elapsed+=TICK;s.hold=max(0,s.hold-TICK)
 const list=s.balls
 for(const a of list){
  a.age+=TICK;a.pop*=.87
  a.vx*=.999; a.vy=min(1020,a.vy+1575*TICK)
  a.w*=.991
  a.x+=a.vx*TICK;a.y+=a.vy*TICK;a.a=(a.a+a.w*TICK)%(2*Math.PI)
  bounds(a)
 }
 // A pair can form a new body once per substep. Chains proceed at the next physical tick.
 const born=[]
 for(let k=0;k<6;k++){
  for(let i=0;i<list.length;i++){
   const a=list[i];if(a.dead)continue
   bounds(a)
   for(let j=i+1;j<list.length;j++){
    const b=list[j];if(b.dead)continue
    const x=b.x-a.x,d=a.r+b.r
    if(abs(x)>d)continue
    const y=b.y-a.y;if(abs(y)>d)continue
    const q=x*x+y*y;if(q>d*d)continue
    const len=sqrt(q),nx=len>eps?x/len:1,ny=len>eps?y/len:0
    if(a.l===b.l&&a.l<MAX){
     born.push(combine(a,b));break
    }
    ease(a,b,nx,ny,d-len,.245)
    a.touch=b.touch=true
   }
  }
 }
 if(born.length)s.balls=list.filter(a=>!a.dead).concat(born)
 let peak=null
 for(const a of s.balls){
  bounds(a)
  a.x=clamp(a.x,LEFT+a.r,RIGHT-a.r);a.y=min(a.y,FLOOR-a.r)
  a.vx=clamp(a.vx,-760,760);a.vy=clamp(a.vy,-820,1020);a.w=clamp(a.w,-13,13)
  if(a.touch&&abs(a.vx)<1.15&&abs(a.vy)<5){
    a.rest+=TICK
    if(a.rest>.12){a.vx=0;a.w*=.85;if(abs(a.w)<.02)a.w=0}
  }else a.rest=0
  // A ball in free fall can cross the line safely. A new merge gets time to settle.
  if(a.touch&&a.age>.34&&a.y-a.r<LINE-.2&&(!peak||a.y-a.r<peak.y-peak.r))peak=a
 }
 s.peak=peak?peak.id:null
 s.alert=peak?min(GRACE,s.alert+TICK):0
 if(s.alert>=GRACE-eps&&!s.won){s.lost=true;dispatch('over',peak)}
}
let debt=0
function advance(dt){
 if(!Number.isFinite(dt)||dt<=0||s.lost||s.won)return
 debt+=min(dt,.12)
 while(debt+1e-9>=TICK){step();debt-=TICK}
}
function resume(){s.won=false}
function load(q){
 const ok=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
 if(!q||!Array.isArray(q.balls)||q.balls.length>220||!Number.isInteger(q.now)||!ok(q.now,0,4)||!Number.isInteger(q.next)||!ok(q.next,0,4)||q.lost||q.won)return
 for(const key of ['seed','id','throws','merges','combo','last','bestCombo','score','elapsed','hold','highest','alert'])if(!ok(q[key],key==='last'?-10:0,1e12))return
 if(q.highest>MAX||q.alert>GRACE||q.hold>1||!Number.isInteger(q.highest))return
 const saved=[]
 for(const b of q.balls){
  if(!b||!Number.isInteger(b.l)||!ok(b.l,0,MAX)||!ok(b.x,0,390)||!ok(b.y,-200,700)||!ok(b.age,0,1e8)||!ok(b.id,1,1e12)||![b.a,b.vx,b.vy,b.w].every(Number.isFinite))return
  const r=R[b.l],im=500/(r*r)
  saved.push({id:b.id,x:b.x,y:b.y,r,l:b.l,im,ii:2*im/(r*r),a:b.a,vx:b.vx,vy:b.vy,w:b.w,touch:!!b.touch,age:b.age,pop:0,rest:b.rest||0})
 }
 for(const key of ['seed','id','throws','merges','combo','last','bestCombo','score','elapsed','hold','highest','alert'])s[key]=q[key]
 s.now=q.now;s.next=q.next;s.awarded=!!q.awarded;s.balls=saved
}
if(restore)load(restore)
return {s,R,walls,drop,advance,xAim,ready:x=>free(xAim(x)),resume}
})
