/* 原生小游戏适配，保留屏幕顶部安全区，限定单指操作。 */
(function(start){
'use strict'
const game=require('./play.js'),art=require('./portraits.js'),world=require('./physics.js')
const screen=tt.createCanvas(),sheet=tt.createCanvas(),voices=Object.create(null)
let finger=null,visible=true,clock=null,pending=false
function silence(){for(let i in voices)try{voices[i].stop()}catch(_){}}
const host={canvas:screen,sheet,get:k=>tt.getStorageSync(k),save:(k,v)=>tt.setStorageSync(k,v),silence,
 sound(name){
  if(!tt.createInnerAudioContext)return
  let a=voices[name]
  if(!a){a=tt.createInnerAudioContext();a.src='sounds/'+name+'.wav';a.volume=.38;voices[name]=a}
  else if(!a.paused)a.stop()
  a.play()
 },
 buzz(){if(tt.vibrateShort)tt.vibrateShort({})}}
const app=game(host,world,art,start)
function cancel(){app.point('cancel',0,0);finger=null}
function update(){
 cancel()
 const f=tt.getSystemInfoSync(),a=f.safeArea||{}
 const w=f.windowWidth||f.screenWidth||390,h=f.windowHeight||f.screenHeight||790
 const safe={top:a.top||f.statusBarHeight||0,left:a.left||0,bottom:Math.max(0,h-(a.bottom||h)),right:Math.max(0,w-(a.right||w))}
 let m
 try{if(tt.getMenuButtonLayout)m=tt.getMenuButtonLayout()}catch(_){}
 if(m&&m.bottom>0&&m.bottom<h*.25)safe.top=Math.max(safe.top,m.bottom+3)
 else safe.top+=39
 app.resize(w,h,f.pixelRatio||1,safe);app.draw()
}
function touch(k,e){
 if(!visible)return
 const list=e.changedTouches&&e.changedTouches.length?e.changedTouches:e.touches||[]
 if(k==='cancel'||(!list.length&&k==='up')){cancel();return}
 if(k==='down'&&finger!==null)return
 for(let i=0;i<list.length;i++){
  const a=list[i],id=a.identifier==null?0:a.identifier
  if(k==='down')finger=id
  if(finger!==id)continue
  const x=a.screenX!=null?a.screenX:a.clientX!=null?a.clientX:a.pageX,y=a.screenY!=null?a.screenY:a.clientY!=null?a.clientY:a.pageY
  if(!Number.isFinite(x+y)){cancel();return}
  app.point(k,x,y);if(k==='up')finger=null
  if(k!=='move')app.draw()
  return
 }
}
function next(){if(!pending&&visible){pending=true;requestAnimationFrame(frame)}}
function frame(now){
 pending=false;if(!visible)return
 if(!Number.isFinite(now))now=Date.now()
 app.advance(clock===null?0:Math.max(0,(now-clock)/1000));clock=now
 app.draw();next()
}
tt.onTouchStart(e=>touch('down',e));tt.onTouchMove(e=>touch('move',e))
tt.onTouchEnd(e=>touch('up',e));tt.onTouchCancel(e=>touch('cancel',e))
tt.onHide(()=>{visible=false;clock=null;cancel();app.pause();silence()})
tt.onShow(()=>{visible=true;clock=null;update();next()})
if(tt.onWindowResize)tt.onWindowResize(update)
update();next()
})('__PET__')
