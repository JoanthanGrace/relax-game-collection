/* node 源码/smoke.cjs。只使用 Node 标准库，完全从空场投球，不更改物理状态。 */
const assert = require('node:assert/strict')
const make = require('./physics.js')
function simulate(w,n,rate=60){for(let i=0;i<n;i++)w.advance(1/rate)}
function play(rate) {
 let calls=0,w=make(511,k=>{if(k==='join')calls++})
 assert.equal(w.ready(195),true)
 assert(w.drop(195))
 assert(!w.drop(195))
 simulate(w,rate*2,rate)
 assert.equal(w.s.alert,0)
 assert.equal(w.s.balls.length,1)
 assert(w.drop(195))
 simulate(w,rate*2,rate)
 assert.equal(calls,1)
 assert.equal(w.s.balls.length,1)
 assert.equal(w.s.balls[0].l,1)
 return [w.s.score,w.s.merges,w.s.throws,w.s.highest]
}
assert.deepEqual(play(30),play(60))
assert.deepEqual(play(60),play(120))
let over=make(17),potential=0
for(let i=0;i<300&&!over.s.lost;i++){
 const n=over.s.now
 if(over.drop(195))potential+=2**n
 simulate(over,24)
 assert.equal(over.s.balls.reduce((acc,b)=>acc+2**b.l,0),potential)
 for(let b of over.s.balls){
   assert(b.x-b.r>=17.999&&b.x+b.r<=372.001&&b.y+b.r<=681.001)
   assert(Number.isFinite(b.a))
 }
}
assert(over.s.lost&&over.s.alert>2.09)
assert(!over.drop(74))
let replay=make(1),maxR=0,events=require('./crown.json')
let prev=0
for(let [t,x,lvl]of events){
 simulate(replay,t-prev)
 assert.equal(replay.s.now,lvl)
 assert(replay.drop(x))
 prev=t;maxR=Math.max(maxR,...replay.s.balls.map(b=>b.r))
}
simulate(replay,180)
assert(replay.s.won&&replay.s.highest===10&&replay.s.balls.some(b=>b.l===10))
assert.equal(replay.s.throws,events.length)
console.log('通过。碰撞、合成、越线、帧率和空场至皇冠均已复现。',replay.s.score,'分')
