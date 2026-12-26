/* 抖音小游戏本地入口。创建第一张屏幕画布，再创建独立 HUD 画布。无浏览器依赖。 */
(function(){
'use strict'
const createGame=require('./core.js')
const renderer=require('./render.js')
const play=require('./play.js')
const meshes=require('./mesh.js')
const canvas=tt.createCanvas(),panel=tt.createCanvas(),audioBank=Object.create(null)
let app,visible=true,clock=null,held=null,requested=false
function silence(){for(const k of Object.keys(audioBank))try{audioBank[k].stop()}catch(e){}}
function playFx(k){
 if(!tt.createInnerAudioContext)return
 let q=audioBank[k]
 if(!q){q=tt.createInnerAudioContext();q.src='sounds/'+k+'.wav';q.volume=.41;audioBank[k]=q}
 else if(!q.paused)q.stop()
 q.play()
}
const env={canvas,panel,get:k=>tt.getStorageSync(k),save:(k,v)=>tt.setStorageSync(k,v),silence,sound:playFx,
 buzz(){if(typeof tt.vibrateShort==='function')tt.vibrateShort({})}}
function cancel(){
 if(held!==null&&app)app.point('cancel',0,0)
 held=null
}
function adapt(){
 if(!app)return
 cancel()
 const p=tt.getSystemInfoSync(),w=p.windowWidth||p.screenWidth||390,h=p.windowHeight||p.screenHeight||760
 const a=p.safeArea||{},inset={top:a.top||p.statusBarHeight||0,left:a.left||0,bottom:Math.max(0,h-(a.bottom||h)),right:Math.max(0,w-(a.right||w))}
 let q
 try{q=tt.getMenuButtonLayout&&tt.getMenuButtonLayout()}catch(e){}
 if(q&&q.bottom>0&&q.bottom<h*.28)inset.top=Math.max(inset.top,q.bottom+5)
 else inset.top+=38
 app.resize(w,h,p.pixelRatio||1,inset);app.draw()
}
function touch(k,e){
 if(!visible||!app)return
 const a=e.changedTouches&&e.changedTouches.length?e.changedTouches:e.touches||[]
 if(k==='cancel'||(k==='up'&&!a.length)){cancel();return}
 if(k==='down'&&held!==null)return
 for(let i=0;i<a.length;i++){
  const z=a[i],id=z.identifier==null?0:z.identifier
  if(k==='down')held=id
  if(id!==held)continue
  const x=z.screenX!=null?z.screenX:z.clientX!=null?z.clientX:z.pageX
  const y=z.screenY!=null?z.screenY:z.clientY!=null?z.clientY:z.pageY
  if(!Number.isFinite(x)||!Number.isFinite(y)){cancel();return}
  app.point(k,x,y);if(k==='up')held=null
  if(k!=='move')app.draw()
  return
 }
}
function next(){
 if(!requested&&visible&&app){requested=true;requestAnimationFrame(frame)}
}
function frame(now){
 requested=false
 if(!visible||!app)return
 if(typeof now!=='number')now=Date.now()
 app.advance(clock===null?0:Math.max(0,(now-clock)/1000));clock=now
 app.draw();next()
}
function boot(){
 try{
  app=createGame(env,renderer,play,meshes);adapt()
  tt.onTouchStart(e=>touch('down',e));tt.onTouchMove(e=>touch('move',e))
  tt.onTouchEnd(e=>touch('up',e));tt.onTouchCancel(e=>touch('cancel',e))
  tt.onHide(()=>{visible=false;clock=null;cancel();app.pause();silence()})
  tt.onShow(()=>{visible=true;clock=null;adapt();next()})
  if(typeof tt.onWindowResize==='function')tt.onWindowResize(adapt)
  next()
 }catch(e){
  if(tt.showModal)tt.showModal({title:'无法启动立体画面',content:'请确认设备支持 WebGL 后重试。',showCancel:false})
  throw e
 }
}
boot()
})()
