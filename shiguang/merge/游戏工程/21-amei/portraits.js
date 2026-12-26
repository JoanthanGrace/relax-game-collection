/* 拾光 · 手绘角色图集。像素飞行队和月下长毛猫。 */
(function(fn){if(typeof module==='object'&&module.exports)module.exports=fn;else globalThis.PuffArt=fn})(function portrait(c,dog,l,x,y,r,tilt=0,blink=false,cutout=false){
 const {PI,sin,cos}=Math,T=PI*2
 c.save();c.translate(x,y);c.rotate(tilt);c.lineCap='round';c.lineJoin='round'
 if(dog){
  c.scale(r/20,r/20);c.translate(-20,-20)
  const ink='#182032',night='#3b2731',brown='#76412c',mid='#a85a30',light='#cd7944',sun='#ffc052',milk='#fff8df',ice='#ccdfdb'
  const blue='#195c98',red='#dd3823',sky='#69ddea',leaf='#4fa24d',pink='#ff9283',iv='#fffdf0'
  function q(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w+.098,h+.098)}
  function runs(a,b,x,y){
   for(let j=0;j<a.length;j++)for(let i=0;i<a[j].length;){
    const key=a[j][i],start=i;while(a[j][i]===key)i++
    if(b[key])q(x+start,y+j,i-start,1,b[key])
   }
  }
  function disc(x,y,n,col){
   for(let j=-n;j<n;j++){
    const w=Math.round(Math.sqrt(n*n-(j+.5)*(j+.5)))
    q(x-w,y+j,w*2,1,col)
   }
  }
  function glint(x,y,col){q(x,y-2,1,5,col);q(x-2,y,5,1,col)}
  function daisy(x,y){for(let d of [-2,2]){disc(x+d,y,2,milk);disc(x,y+d,2,milk)}disc(x,y,2,sun);q(x-1,y-1,1,1,iv)}
  const base=['#69dcde','#fbc339','#eb5b4b','#95d159','#3697e2','#f78d53','#6383dd','#aa69d3','#f7c038','#193b63','#ffb02e'][l]
  if(!cutout){
   disc(20,20,20,ink);disc(20,20,19,base)
   q(11,4,7,1,iv);q(8,6,4,1,iv);q(6,8,2,1,iv);q(2,17,1,3,iv)
   if(l>0){glint(5,21,iv);glint(34,14,iv)}
   if(l>4){glint(24,4,milk);q(30,7,1,1,iv)}
  }
  if(l===9){
   disc(20,19,19,'#dbedee');disc(20,19,17,blue);disc(20,19,16,'#122640')
   q(11,6,10,1,iv);glint(28,8,sun)
  }
  const off=l>=6?2:0,dy=9+off
  const ear=['..kkkkkk....','.kmmllhmkk..','kmlmmhhhhhkk','kmmmhhhdddhh','khhhdddhhhhh','.kdddhmmhhhm','.kddhhmmhhmm','..kdhhmmmhmm','..kdhhmmmmmm','...khhmmmlmm','....khmmllmm','.....khhlmmm']
  for(let j of [-1,1]){
   c.save();c.translate(20,0);c.scale(j,1)
   runs(ear,{k:ink,m:mid,l:light,h:brown,d:night},-16,10+off);c.restore()
  }
  // Folded ears, off-centre blaze and white chest.
  const face=[
   '........kkkkkkkk........',
   '......khhhwwlllhhk......',
   '....khhhmmwwwllmmhhk....',
   '...khhhmmwwwwlmmmmmhh...',
   '..khhhmmmwwwwmmmmmmhhk..',
   '..khhmmmmmwwwhmmmmmmhk..',
   '.khhmmmmmwwwwhhmmllmmhk.',
   '.khhhmmhhwwwwhhhmmllmhk.',
   '.kdhhmhhwwwwwwhhhhmmmhk.',
   'khdhhhhdwwwwwwdhhhhhhhdk',
   'kdhhhhddwwwwwwddhhhhhhdh',
   'kdhhhhhdwwwwwwddhhhhhhdk',
   'kdhhhhwwwwwwwwwwwwhhhhdh',
   'khhhwwwwwwwwwwwwwwwwhhhk',
   'khwwwwwwwwwwwwwwwwwwwwhk',
   'kwwwwwwwwwwwwwwwwwwwwwsk',
   'kwswwwwwwwwwwwwwwwwwwssk',
   '.ksswwwwwwwwwwwwwwwwssk.',
   '..kswwwwwwwwwwwwwwswsk..',
   '...kksswwwwwwwwwwwskk...',
   '.....kksssswwwwsskk.....',
   '.......kkkkkkkkkk.......'
  ]
  runs(face,{k:ink,h:brown,d:night,l:light,w:milk,s:ice,m:mid},8,dy)
  for(let j of [-1,1]){
   const e=j===1?25:12
   if(blink||l===3||l===5){q(e,dy+11,4,1,ink);q(e+1,dy+10,2,1,ink)}
   else{
    q(e,dy+9,4,4,ink);q(e+1,dy+8,2,6,ink)
    q(e,dy+9,2,2,iv);q(e+2,dy+12,1,1,sun)
   }
   q(e+(j<0?-2:2),dy+14,3,1,pink)
  }
  q(18,dy+13,5,2,ink);q(19,dy+15,3,1,night);q(19,dy+13,2,1,'#986352')
  if(l===1||l===4||l===6||l===10){
   q(17,dy+16,7,1,night);q(18,dy+17,5,2,ink);q(19,dy+18,3,3,night);q(19,dy+18,3,2,pink)
  }else{
   q(20,dy+16,1,1,night);q(17,dy+16,1,1,night);q(23,dy+16,1,1,night)
   q(18,dy+17,2,1,night);q(21,dy+17,2,1,night)
  }
  q(12,dy+20,16,3,ink);q(14,dy+23,12,1,ink);q(13,dy+20,14,2,l===6?blue:red);q(15,dy+22,10,1,l===6?blue:'#a2212a')
  q(17,dy+21,6,2,l===4||l===6?sun:milk);q(18,dy+23,4,1,ink)
  if(!cutout){
   for(let j=0;j<3;j++)q(15+j,dy+24+j,10-j*2,1,j===2?ink:milk)
   if(l<6)q(18,dy+27,4,1,ink)
  }
  switch(l){
   case 1:q(25,11,7,2,leaf);daisy(27,11);break
   case 2:
    q(7,10,25,5,ink);q(8,11,23,3,red);q(8,12,23,1,milk)
    q(18,10,5,5,milk);q(19,11,3,3,red);q(28,8,6,3,red);q(30,6,2,3,'#bd2f27');break
   case 3:
    q(10,7,20,7,ink);q(12,5,16,4,ink);q(13,6,14,7,'#198057');q(11,8,18,5,leaf)
    q(11,12,19,2,'#056750');q(13,13,19,2,ink);q(12,13,19,1,leaf);glint(20,9,milk);break
   case 4:
    q(6,9,28,4,ink);q(7,10,26,2,sun)
    for(let i of [14,25]){
     disc(i,11,6,ink);disc(i,11,5,blue);disc(i,11,4,sky)
     q(i-4,11,8,2,blue);q(i-2,8,2,3,iv);q(i,7,1,3,iv)
    }break
   case 5:
    q(11,8,19,6,ink);q(12,8,17,5,milk)
    for(let [x,y]of [[14,8],[20,6],[26,8]]){disc(x,y,5,ice);disc(x,y,4,milk)}
    q(13,10,15,2,'#ffdb9c');break
   case 6:
    q(9,6,22,9,ink);q(12,4,16,3,ink);q(10,8,20,3,blue);q(13,5,14,3,milk);q(10,7,20,2,milk)
    q(11,11,18,1,sun);q(15,9,10,1,sun);glint(20,9,'#e7960d');break
   case 7:
    for(let i=0;i<9;i++){let w=1+i,xc=25-Math.floor(i*.6);q(xc-w,i+1,w*2,2,ink);q(xc-w+1,i+1,w*2-2,1,'#55388d')}
    q(7,11,26,3,ink);q(8,11,24,2,'#9d72f2');q(13,9,16,2,sun);glint(26,4,milk);break
   case 8:
    q(6,9,28,8,red);q(8,8,24,3,red);q(10,6,20,4,milk);q(16,6,9,8,'#ff850e')
    for(let x of [12,28]){disc(x,10,6,milk);disc(x,10,4,ink);q(x-2,8,2,2,milk);q(x-1,13,2,1,blue)}
    disc(20,6,3,red);disc(20,6,2,sun);q(9,14,22,1,milk);break
   case 9:
    for(let x of [2,33]){
     q(x,14,5,11,ink);q(x,16,5,7,ice);q(x+1,15,3,8,milk);q(x+1,20,3,2,blue)
    }
    q(11,32,18,4,ink);q(12,32,16,3,milk);q(17,33,6,2,red);q(8,9,4,1,milk);q(7,10,2,1,milk);break
   case 10:
    q(8,8,24,7,ink);q(9,8,22,6,sun);q(10,12,20,2,'#db752a')
    for(let x of [10,20,30]){
     q(x-2,x===20?3:6,4,x===20?7:5,ink);q(x-1,x===20?3:6,2,x===20?8:5,sun)
     glint(x,x===20?3:6,iv)
    }
    disc(20,11,4,ink);disc(20,11,3,blue);q(19,9,2,2,sky);break
  }
 }else{


  c.scale(r/100,r/100)
  const ink='#362333',night='#142e3e',cream='#fff1c9',dusk='#b44d25',gold='#ef9631',apricot='#ffbd4b',pink='#de7357',dawn='#ffe29c',emerald='#0d594e',sun='#ffce4c'
  function finish(f,s,b=2){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=b;c.strokeStyle=s;c.stroke()}}
  function p(v,f,s,b=2,closed=true){
   c.beginPath();c.moveTo(v[0],v[1])
   for(let i=2;i<v.length;){
    let t=v[i++]
    if(Array.isArray(t)){if(t.length===4)c.quadraticCurveTo(...t);else c.bezierCurveTo(...t)}
    else c.lineTo(t,v[i++])
   }
   if(closed)c.closePath();finish(f,s,b)
  }
  function o(x,y,w,h,f,s,b,t=0){
   c.save();c.translate(x,y);c.rotate(t);c.scale(w,h)
   c.beginPath();c.arc(0,0,1,0,T);c.restore();finish(f,s,b)
  }
  const a=(x,y,k,f,s,b)=>o(x,y,k,k,f,s,b)
  function puff(x,y,k,col){
   for(let i=0;i<5;i++){const t=i*1.256+.32;a(x+k*.63*cos(t),y+k*.63*sin(t),k*.54,col)}
   a(x,y,k*.414,gold);a(x-.8,y-1.1,k*.234,cream)
  }
  function tw(x,y,k,col){p([x,y-k*1.5,x+k*.18,y-k*.28,x+k,y,x+k*.18,y+k*.28,x,y+k*1.5,x-k*.18,y+k*.28,x-k,y,x-k*.18,y-k*.28],col)}
  function side(fun){for(let j of [-1,1]){c.save();c.scale(j,1);fun(j);c.restore()}}
  const base=['#2b9d8c','#f6bb38','#d74537','#6cb3c6','#3e5d9e','#f19886','#007476','#754973','#c63133','#13324d','#e8a12d'][l]
  if(!cutout){
   a(0,0,99,night);a(0,0,94,base);a(0,0,90,null,cream,1.17)
   for(let i=0;i<16;i++){const t=PI*i/8;a(85*cos(t),85*sin(t),i%2?1.6:3,cream)}
   tw(-27,-70,5,cream);tw(42,-59,5,dawn)
  }
  c.save()
  c.translate(0,l>=5?12:5);c.scale(l>=5?.914:1,l>=5?.914:1)
  // A pale ruff, long feathering on the cheeks and a broken orange forehead stripe.
  p([-51,29,[-70,57,-41,76],-43,62,-22,82,-19,72,0,88,19,72,22,82,43,62,41,76,[70,57,51,29]],cream,ink,2.6)
  side(j=>{
   p([28,-38,[37,-57,61,-69],[70,-62,64,-9],47,8],gold,ink,3.2)
   p([38,-31,[48,-51,58,-56],[63,-39,57,-20]],pink)
   p([43,-30,56,-45,51,-34,60,-39,53,-22],dawn)
  })
  p([-58,-19,[-38,-67,39,-65,59,-19],72,-15,67,-9,80,-6,71,0,82,8,73,10,83,21,73,20,78,32,63,31,[61,47,50,51],45,47,28,62,27,55,8,69,0,63,-8,69,-27,55,-28,62,-45,47,[-61,49,-65,31],-78,33,-73,20,-83,21,-73,11,-81,9,-71,0,-80,-6,-67,-9,-72,-15],apricot,ink,3)
  p([-56,-22,[-35,-63,29,-64,59,-22],[29,-34,0,-30],[-19,-37,-56,-22]],gold)
  p([-77,18,[-42,-6,-23,13],[0,5,23,13],[39,-6,77,18],66,17,74,27,60,27,65,36,52,32,50,46,45,40,25,58,23,52,0,65,-23,52,-25,58,-45,40,-52,46,-52,32,-65,36,-60,27,-74,27,-66,17],cream)
  side(j=>{
   p([3,-48,12,-46,6,-21],dusk)
   p([15,-43,28,-38,13,-25],dusk)
   p([45,-18,62,-21,52,-13],dusk)
   p([50,-9,69,-11,59,-5],dusk)
   p([48,11,66,6,57,13],gold)
   o(46,18,11,4.7,pink)
   for(let i=0;i<3;i++){p([32,24+5*i,[58,18+i*7,85-i*4,18+i*11]],null,i===1?ink:dusk,1.22,false)}
   a(24,24,1.48,dusk);a(29,27,1.1,dusk)
   if(blink||l===5){
    p([10,3,[25,-10,44,1],[28,-2,11,7]],ink,ink,2)
   }else{
    // Emerald irises and naturally narrow lids.
    const alert=l===0||l===3||l===9
    const form=[10,-4,[26,alert?-25:-18,44,-9],[46,11,25,11],[14,11,10,-4]]
    p(form,emerald,ink,2.8)
    c.save();c.clip()
    o(27,2,12,13,'#a9d677');o(25,-2,7,12,night)
    a(30,-6,3.4,cream);a(18,5,1.58,cream);c.restore()
    p([8,-5,[19,alert?-20:-14,37,-12],49,-15,44,-5,[26,-15,10,0]],ink)
   }
  })
  p([-10,15,[-6,10,8,10,10,15],0,22],pink,ink,2.1)
  p([-13,25,[-6,30,0,22],[6,30,14,23]],null,ink,2.36,false)
  if(!cutout){
   p([-38,52,[0,72,38,52],31,66,[0,82,-31,66]],l===7?'#803260':l===3?blue():emerald,ink,1.9)
   a(0,68,8,sun,ink,2);a(0,69,2.39,dusk)
  }
  function blue(){return '#193c7c'}
  switch(l){
   case 1:
    p([28,-37,[31,-63,61,-56],[55,-32,28,-37]],emerald)
    puff(39,-38,13,cream);puff(55,-28,9,dawn);break
   case 2:
    p([-55,-36,[0,-51,53,-33],58,-20,[0,-36,-58,-22]],'#c63831',ink,2)
    p([44,-32,71,-50,62,-36,77,-27],hotRed(),ink,2)
    a(0,-34,11,cream);a(0,-34,7,hotRed());break
   case 3:
    p([-48,-34,[-38,-75,27,-79,44,-35],[0,-31,-48,-34]],blue(),ink,2.6)
    p([-31,-39,[4,-46,53,-40],[78,-30,55,-24],[3,-36,-31,-39]],cream,ink,2)
    a(2,-54,8,sun);break
   case 4:
    p([35,-36,67,-38,69,2,62,7,53,-29,35,-28],pink,ink,2)
    side(()=>{o(26,-37,23,18,blue(),ink,2.7);o(26,-37,17,13,'#60c8cb');p([19,-44,29,-46,21,-32,15,-32],cream)})
    a(0,-39,5,dawn);break
   case 5:
    p([-37,-34,-30,-66,[-23,-79,23,-79,30,-65],38,-34,[0,-26,-37,-34]],sun,ink,3)
    p([-31,-63,[-23,-80,24,-79,31,-64],[26,-48,17,-56],[14,-45,5,-55],[-18,-67,-31,-54]],'#a3471b')
    a(0,-74,11,'#c22730',ink,2);a(-3,-77,3,cream);break
   case 6:
    p([-48,-37,[-75,-70,-50,-71],[-3,-93,48,-73],[70,-65,46,-38]],cream,ink,2.5)
    p([-51,-49,[0,-60,51,-49],46,-29,[0,-21,-46,-29]],night,ink,2)
    p([-36,-33,[0,-28,36,-33]],null,gold,3,false);tw(0,-53,13,sun);break
   case 7:
    p([-45,-44,[-30,-70,17,-97],[10,-59,42,-41]],'#5c346e',ink,3)
    p([-63,-39,[-20,-60,55,-41],[90,-24,42,-25],[-84,-25,-63,-39]],'#824884',ink,3)
    a(-2,-46,9,sun);tw(12,-69,8,cream);break
   case 8:
    p([-68,-23,[-76,-86,0,-74],[77,-85,68,-22],[0,-34,-68,-23]],hotRed(),ink,3)
    side(()=>{a(38,-57,24,cream,ink,3);a(38,-57,16,night);a(42,-61,8,emerald);a(43,-64,4,cream)})
    a(0,-70,12,sun);a(0,-39,11,sun,ink,1.9);break
   case 9:
    a(0,-4,84,'#a3fff518',cream,7);a(0,-4,88,null,night,2.6)
    side(()=>o(83,-1,11,20,cream,blue(),3));p([-36,-65,[-9,-85,27,-72]],null,cream,5,false)
    tw(51,-52,9,cream);tw(-35,-56,5,sun);break
   case 10:
    p([-45,-34,-56,-74,-23,-58,0,-93,23,-58,56,-74,45,-34,[0,-25,-45,-34]],sun,ink,3)
    p([-45,-34,[-2,-41,45,-34]],null,dusk,6,false)
    p([-15,-57,0,-74,15,-57,0,-39],'#c32a3a',ink,2);a(-3,-62,3.7,cream)
    for(let j of [-1,1]){a(55*j,-73,5,cream);tw(36*j,-51,6,cream)}
    break
  }
  function hotRed(){return '#de3a2e'}
  c.restore()
 }
 c.restore()
})

