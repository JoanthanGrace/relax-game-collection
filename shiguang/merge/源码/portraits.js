/* 两套手绘矢量造型，所有几何以角色中心为原点，半径一百。 */
(function(fn){if(typeof module==='object'&&module.exports)module.exports=fn;else globalThis.PuffArt=fn})(function portrait(c,dog,l,x,y,r,tilt=0,blink=false){
const {PI,cos,sin}=Math,T=PI*2,ink=dog?'#302032':'#5f2a33',h=dog?'#67372e':'#f79b3c',hi=dog?'#9b5640':'#ffc568',dark=dog?'#402534':'#d9712c',cream='#fff9e8',gold='#ffcb3e'
const palette=dog?['#69e2ee','#ffba52','#ff6781','#90e586','#8492ff','#ff9559','#52dcbc','#d894ff','#ff526d','#287efa','#ffdb51']:['#ffce66','#76e2af','#ff8895','#88c5ff','#c697f8','#f37b40','#7ae8e4','#ff9fd3','#ff546c','#697bf7','#ffd442']
function paint(col,line,w=3){if(col){c.fillStyle=col;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
function round(a,b,rx,ry,col,stroke,w=3,t=0){c.save();c.translate(a,b);c.rotate(t);c.scale(rx,ry);c.beginPath();c.arc(0,0,1,0,T);c.restore();paint(col,stroke,w)}
function path(v,col,line,w=3){
 c.beginPath();c.moveTo(...v[0])
 for(let a of v.slice(1)){
  if(a.length===2)c.lineTo(...a)
  if(a.length===4)c.quadraticCurveTo(...a)
  if(a.length===6)c.bezierCurveTo(...a)
 }
 if(col)c.closePath();paint(col,line,w)
}
function star(a,b,s,col,stroke,p=5){
 const v=[]
 for(let i=0;i<2*p;i++){let k=i*PI/p-PI/2,d=i%2===0?s:.46*s;v.push([a+cos(k)*d,b+sin(k)*d])}
 path(v,col,stroke,2.2)
}
function both(fn){for(let i of[-1,1]){c.save();c.scale(i,1);fn(i);c.restore()}}
function halo(x,y,s){
 c.save();c.translate(x,y);c.rotate(-.34);round(0,0,s,.32*s,null,ink,9);round(0,0,s,.32*s,null,'#fff88d',5);c.restore()
}
c.save();c.translate(x,y);c.rotate(tilt);c.scale(r/100,r/100);c.lineJoin='round';c.lineCap='round'
const bgrad=c.createLinearGradient(0,-100,0,98)
bgrad.addColorStop(0,'#fffde1');bgrad.addColorStop(.15,palette[l]);bgrad.addColorStop(.72,palette[l]);bgrad.addColorStop(1,dog?'#385488':'#ad4872')
round(0,0,98,98,bgrad,ink,4)
round(0,-1,91,91,null,'#ffffffaa',2.6)
if(l===10||l===9){for(let i=0;i<12;i++){const a=(i+.11)*PI/6;star(82*cos(a),82*sin(a),i%2?6:10,'#ffffe6',null,4)}}
c.save();c.translate(0,l<3?2:l>7?11:6);c.scale(l>7?.89:.97,l>7?.89:.97)
if(dog){
 // 斜折双耳、巧克力色面罩、额心连续白斑。
 both(i=>{
   path([[25,-39],[47,-87,77,-64],[91,-52,79,-27],[72,-13,60,-18],[46,-27,35,-19]],dark,ink,4)
   path([[42,-46],[60,-68,76,-59],[70,-43,64,-33]],hi)
 })
 round(0,7,74,69,h,ink,4)
 both(i=>{path([[19,-23],[48,-47,62,-21],[45,-39,27,-17]],hi)
  path([[10,56],[71,4],[80,15],[72,19],[80,36],[66,39],[68,52],[47,58],[48,65],[35,62],[28,74],[0,70]],cream,ink,2.8)})
 path([[-16,-60],[-3,-64,16,-58],[9,-30,13,-15,24,8],[11,32,-22,30],[-9,-10,-8,-44,-16,-60]],cream)
 round(0,36,45,35,cream)
}else{
 // 宽白围脖和两侧蓬松长毛。耳尖的浅色绒毛留在深色轮廓内。
 both(i=>{
  path([[15,-44],[51,-77,62,-73],[75,-62,71,-16],[59,-6]],hi,ink,4.1)
  path([[35,-44],[55,-66,58,-63],[64,-47,61,-31]],'#ed8d7a',dark,2)
  path([[56,-32],[70,-40,71,-44],[62,-26],[75,-30],[62,-18]],cream)
 })
 path([[0,-56],[53,-55,70,-24,73,0],[82,3],[74,13],[82,21],[68,28],[78,36],[62,42],[62,51],[53,51],[43,62],[23,68],[0,74],[-23,68],[-43,62],[-53,51],[-62,51],[-62,42],[-78,36],[-68,28],[-82,21],[-74,13],[-82,3],[-73,0],[-70,-24,-53,-55,0,-56]],hi,ink,4)
 path([[-8,-53],[0,-54,8,-53],[5,-23,0,-20],[-7,-31]],dark)
 both(i=>{
  path([[17,-51],[28,-50,35,-43],[29,-33,17,-27],[22,-37]],dark)
  path([[61,-19],[69,-12,70,-8],[55,-2,49,-9]],h)
  path([[60,6],[46,16,31,26],[67,22],[54,36],[71,35],[53,49],[56,54],[35,55],[39,64],[14,64],[6,76],[0,69],[0,29]],cream)
  path([[20,26],[54,18,80,21]],null,'#97633b',1.55)
  path([[20,31],[55,28,76,36]],null,'#97633b',1.55)
 })
 round(0,38,35,25,cream)
}
// 虹膜亮斑、闭眼变形与口鼻。
both(i=>{
 const xx=32,yy=dog?2:4
 if(blink||l===5||l===8&&i===1)path([[xx-12,yy+4],[xx,yy-11,xx+12,yy+3]],null,ink,5)
 else{
  round(xx,yy,11.5,14.6,dog?'#c47632':'#73b14f',ink,3.3)
  round(xx-1,yy-1,dog?8.5:6.7,10.6,'#221728')
  round(xx-4,yy-6,3.8,3.8,'#fff')
  round(xx+4,yy+3,1.55,1.55,cream)
  if(l===2||l===7||l===9)path([[19,-13],[45,-18]],null,ink,3.7)
 }
 round(49,20,11,5,dog?'#e57765':'#ff9d74')
})
if(dog){
 round(0,22,30,22,cream)
 path([[-17,14],[-14,6,0,6],[14,6,17,14],[14,26,0,29],[-13,26,-17,14]],'#48232a',ink,3)
 round(-6,12,6.4,2.9,'#b9766d')
}else{
 round(-12,22,18,11,cream);round(12,22,18,11,cream)
 path([[-10,17],[0,13,10,17],[9,23,0,26],[-9,22]],'#fd937a',ink,2.5)
}
if((l%4===1||l===6||l===10)&&dog||l===3&&!dog){
 path([[-17,34],[-4,38,0,30],[7,37,17,34],[15,58,0,58],[-13,57,-17,34]],'#f58076',ink,3)
 path([[0,44],[0,50]],null,'#b4404d',2)
}else{
 path([[0,27],[0,32]],null,ink,2.8)
 both(()=>path([[0,32],[9,42,19,32]],null,ink,3.4))
}
if(l>0){
 both(()=>path([[0,70],[23,69,42,59],[27,80,0,82]],palette[l],ink,2.3))
 if(l===1){
  const cx=48,cy=-44
  for(let i=0;i<5;i++)round(cx+12*cos(i*T/5),cy+12*sin(i*T/5),8,8,cream,ink,1.7)
  round(cx,cy,7,7,dog?'#ff8a26':'#e8787c',ink,2)
 }else if(l===2){
   path([[-54,-33],[-21,-55,54,-38],[60,-25],[-6,-39,-58,-18]],'#fc445f',ink,3.3)
   path([[-42,-31],[3,-46,41,-35]],null,cream,3)
   path([[37,-37],[62,-61,73,-54],[62,-34],[75,-33,69,-18]],'#f64755',ink,3)
 }else if(l===3){
   path([[-60,-29],[-46,-76,2,-67],[40,-68,56,-31],[14,-37,-60,-29]],dog?'#25ac77':'#57a2d4',ink,3.6)
   path([[-60,-29],[-2,-51,57,-28],[46,-18,26,-19],[-1,-33,-60,-29]],'#fff2c1',ink,3)
   star(0,-51,11,gold,ink)
 }else if(l===4){
   path([[-62,-26],[-45,-63,51,-61,62,-27]],null,ink,12)
   round(0,-42,39,5,ink)
   both(()=>{round(25,-39,23,17,'#533a69',cream,3);round(24,-40,18,12,'#53dcee',ink,2.8);path([[19,-33],[29,-47]],null,'white',4)})
 }else if(l===5){
   round(0,-52,26,23,cream,ink,3)
   both(()=>round(24,-48,17,15,'#ffe6bd',ink))
   path([[-36,-40],[34,-44],[38,-28],[-36,-23]],cream,ink,3)
   if(!dog)round(0,-68,7,7,'#ff5260',ink,2.3)
 }else if(l===6){
   round(0,-40,48,31,'#fcfbef',ink,3.5)
   path([[-56,-31],[0,-51,56,-31],[49,-23],[0,-33,-55,-21]],'#344879',ink,3)
   path([[-7,-59],[8,-59],[9,-50],[0,-44],[-8,-51]],gold,ink,2)
   both(()=>{round(65,-2,12,20,'#effffb',ink,3);round(66,-1,8,12,'#5be8ee',ink,2)})
 }else if(l===7){
   path([[-44,-38],[-23,-79,7,-90],[12,-71,43,-39]],'#7f48bb',ink,3.4)
   round(0,-34,65,10,'#4c3278',ink,3)
   round(0,-42,45,6,'#ff9646',ink,2)
   star(-5,-61,12,cream,ink)
 }else if(l===8){
   both(()=>{path([[22,-57],[35,-84,58,-79],[41,-66,44,-42]],gold,ink,3.1)})
   path([[-56,-29],[-62,-56,-21,-64],[0,-83,21,-64],[59,-55,56,-29],[40,-37,22,-32],[0,-19,-22,-32]],'#f03946',ink,3.4)
   both(()=>{round(30,-50,12,12,cream,ink,2);round(26,-50,5,6,'#422130')})
   round(0,-42,12,9,gold,ink,2.4)
 }else if(l===9){
   round(0,-3,86,83,null,cream,6)
   both(()=>{round(76,-3,13,24,'#3a69c3',ink,3);round(77,-4,7,15,'#68efed',ink,2)})
   halo(-3,-74,40);star(40,-67,11,gold,ink)
 }else if(l===10){
   path([[-45,-70],[-20,-51],[0,-90],[20,-51],[46,-70],[39,-33],[-38,-33]],'#ffc931',ink,4)
   for(const a of [-44,0,44])round(a,a===0?-88:-68,6,6,cream,ink,2.6)
   round(0,-49,10,12,dog?'#008fe9':'#f7456b',cream,3)
   path([[-39,-33],[0,-43,39,-33]],null,ink,4)
   both(()=>{star(66,27,13,cream,ink,4);star(80,7,6,gold,null,4)})
 }
}
c.restore()
path([[-72,-49],[-58,-72,-31,-82]],null,'#ffffffaa',4.5)
c.restore()
})
