/* node 源码/smoke.cjs。严格沿用已打包的关卡，用输入事件重放，不写入游戏状态。 */
'use strict'
const fs=require('node:fs'),P=require('node:path'),ok=require('node:assert/strict')
let good=0,bad=0
for(const {dir,level,j,lose,events,total,result} of require('./controls.json')){
 ok.match(dir,/^(16-snow|17-lift|18-orbit|19-magnet|20-bay)$/)
 const root=P.resolve(__dirname,'..','游戏工程',dir)
 for(const k of ['core.js','render.js','game.js'])ok.ok(fs.readFileSync(P.join(__dirname,k)).equals(fs.readFileSync(P.join(root,k))),dir+' '+k)
 const make=require(P.join(root,'core.js')),play=require(P.join(root,'play.js')),mesh=require(P.join(root,'mesh.js'))
 const save=new Map(),surface={getContext:()=>({})}
 const boot=()=>make({canvas:surface,panel:surface,get:k=>save.get(k),save:(k,v)=>save.set(k,v)},()=>({resize(){},stats(){},dispose(){}}),play,mesh)
 let t=0
 const app=boot(),wait=n=>{while(t<n){app.advance(1/60);t++}}
 app.resize(390,760)
 for(const [f,k,x,y] of events){wait(f);app.point(k,x,y)}
 wait(total)
 ok.equal(app.data().mode,'end');ok.equal(app.meta.levels[j],level)
 ok.deepEqual(app.data().result,result)
 ok.equal(result.win,!lose)
 if(!lose){ok.equal(result.stars,3);ok.equal(boot().data().record.best[j],result.points);good++}
 else bad++
 app.point('down',195,443);app.point('up',195,443)
 ok.equal(app.data().mode,'play');ok.equal(app.data().level,lose?j:(j+1)%app.meta.levels.length)
 app.release()
}
ok.equal(good,30);ok.equal(bad,4)
console.log('全部通过，'+good+' 次三星，'+bad+' 次失败重试。')
