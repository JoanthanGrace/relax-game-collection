/* 拾光 · 移动端 WebGL 渲染。把 Blender 顶点表解包一次，每种几何只上传一次。右手系，Z 向上。 */
(function(ctor){if(typeof module==='object'&&module.exports)module.exports=ctor;else globalThis.SGRender=ctor})(function drawKit(gl,library,overlay){
'use strict'
const {sin,cos,atan2,hypot,min,max,sqrt,abs}=Math
const colorCache=Object.create(null)
function rgb(c){
 if(typeof c!=='string')return c
 if(!colorCache[c]){let n=parseInt(c.replace(/^[#@]/,''),16)
   colorCache[c]=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
 return colorCache[c]
}
function decode(s){
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',buf=new Uint8Array(Math.floor(s.length*3/4))
 let n=0,b=0,j=0
 for(let i=0;i<s.length;i++){const v=alphabet.indexOf(s[i]);if(v<0)break;n=n<<6|v;b+=6;if(b>=8){b-=8;buf[j++]=n>>b&255}}
 return new DataView(buf.buffer)
}
const enamel={ '364460':'411b25','75baba':'f4ad5d','2a5967':'13282e','3e7783':'234051','37707c':'254353','ffb94f':'f9a934' }
function bake(){
 let maps=[],length=0,idx={}
 for(const name of Object.keys(library)){
   const [palette,encoded]=library[name],view=decode(encoded)
   const n=view.getUint16(0,true),m=view.getUint16(2,true)
   const V=Array.from({length:n},(_,i)=>[0,2,4].map(j=>view.getInt16(4+i*6+j,true)/1600))
   const block=new Float32Array(m*30)
   let k=0
   for(let j=0;j<m;j++){
    const p=4+n*6+j*7,col=palette[view.getUint8(p+6)],tone=rgb(name==='belt'?(enamel[col]||col):col),mask=col[0]==='@'?1:0
    const a=V[view.getUint16(p,true)],b=V[view.getUint16(p+2,true)],c=V[view.getUint16(p+4,true)]
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,h=hypot(X,Y,Z)||1
    for(let t of [a,b,c]){
      block[k++]=t[0];block[k++]=t[1];block[k++]=t[2];block[k++]=X/h;block[k++]=Y/h;block[k++]=Z/h
      block[k++]=tone[0];block[k++]=tone[1];block[k++]=tone[2];block[k++]=mask
    }
   }
   idx[name]=[length/10,m*3];maps.push(block);length+=k
 }
 const vertices=new Float32Array(length);let where=0
 for(const block of maps){vertices.set(block,where);where+=block.length}
 return {idx,vertices}
}
// Palette chosen by the actual Blender meshes in the active scene.
// Single-pass faceted material, hemisphere bounce and coloured rim light.
const snow=!!library.puffBody,harbor=!!library.tug,stars=!!library.orbBall,iron=!!library.magHead
const lightTint=snow?'vec3(1.00,.83,.67)':harbor?'vec3(.97,.81,.59)':stars?'vec3(.57,.87,1.0)':iron?'vec3(1.0,.85,.48)':'vec3(.99,.74,.53)'
const amb=snow?'vec3(.56,.642,.778)':harbor?'vec3(.485,.61,.652)':stars?'vec3(.41,.52,.678)':iron?'vec3(.53,.535,.609)':'vec3(.635,.598,.622)'
const bounce=stars?'vec3(.18,.7,.95)':harbor?'vec3(.1,.568,.638)':iron?'vec3(.82,.724,.54)':snow?'vec3(.49,.843,.98)':'vec3(1.,.72,.5)'
const vert=`
attribute vec3 aP,aN;
attribute vec4 aC;
uniform mat3 uR,uView;
uniform vec3 uO,uS,uTarget,uLight;
uniform vec4 uTint,uLens,uFit,uClip;
uniform float uFog;
varying vec4 vColor;varying vec2 vXY;varying float vFog;
void main(){
 vec3 world=uR*(aP*uS)+uO;
 vec3 cam=uView*(world-uTarget);
 float d=cam.z+uLens.y;
 float w=mix(1.0,d,uLens.z);
 vec2 xy=cam.xy*uLens.x*vec2(1.,uLens.w);
 gl_Position=vec4(xy*uFit.xy+uFit.zw*w,uClip.x*d+uClip.y,w);
 vec3 n=normalize(uR*(aN/uS));
 vec3 c=mix(aC.rgb,uTint.rgb,aC.a*step(-.001,uTint.r));
 vec3 light=normalize(uLight);
 float sky=.5+.5*n.z;
 float key=max(dot(n,light),0.);
 float sheen=clamp(1.-abs((uView*n).z),0.,1.);
 float spec=pow(max(dot(normalize(uView*light-vec3(0.,0.,.88)),uView*n),0.),18.);
 float back=max(0.,dot(n,vec3(.45,.76,.46)));
 vec3 edge=${bounce}*(.103*sheen*sheen*sky+.131*back*back*back+.083*(1.-sky)*(1.-sky));
 vec3 film=c*(${amb}+sky*vec3(.118,.157,.17)+key*${lightTint}*.45)+edge+${lightTint}*spec*.108;
 film=mix(film,vec3(dot(film,vec3(.21,.68,.11))),-.068);
 film=(film-.48)*1.027+.48;
 film=mix(film,c,max(0.,uClip.z));
 vColor=vec4(film,abs(uTint.w));vFog=smoothstep(uClip.w,uClip.w+max(.1,uFog),d);
 vXY=${harbor?'uClip.z<-.5?world.xy:aP.xy*2.':'aP.xy*2.'};
}`
const seaSurface=`
 // Wind in fractions of the in-game second. The chart stays anchored to the water.
 if (uAir.w<0.) {
  float t=-uAir.w;
  vec2 p=vXY;
  float h=sin(.87*p.y+.39*p.x+.237*t)+.62*sin(1.781*p.x-.46*p.y+.219*t)+.37*cos(3.17*p.y-.32*t);
  float sand=1.-smoothstep(.0,2.28,length(p-vec2(-2.65,-4.11)));
  float coast=smoothstep(2.28,4.34,abs(p.x)+h*.25);
  col=mix(vec3(.035,.411,.55),vec3(.102,.702,.726),.76+.14*h+.09*sin(p.y*.67));
  col=mix(col,vec3(.491,.88,.743),.61*coast+.39*sand);
  float wave=sin(10.51*p.y+t+.52*sin(4.*p.x+.4*t))+.68*sin(5.72*p.x-t*.402);
  col+=vec3(.088,.116,.092)*smoothstep(1.51,1.67,wave)*(.57+.47*cos(p.x+p.y*.69+1.7*t));
  vec2 seam=abs(fract(.45455*p+.5)-.5);
  col+=vec3(.021,.033,.031)*(1.-smoothstep(.0015,.005,min(seam.x,seam.y)));
 }`
const frag=`
precision mediump float;
varying vec4 vColor;varying vec2 vXY;varying float vFog;
uniform vec4 uAir;
void main(){
 float a=vColor.w;
 if(uAir.a>.5)a*=1.-smoothstep(.035,1.,dot(vXY,vXY));
 vec3 col=vColor.rgb;
 ${harbor?seaSurface:''}
 gl_FragColor=vec4(mix(col,uAir.rgb,vFog),a);
}`
const screenV='attribute vec2 aQ;varying vec2 uv;void main(){uv=vec2(.5+aQ.x*.5,.5-aQ.y*.5);gl_Position=vec4(aQ,.999,1.);}'
const screenF='precision mediump float;varying vec2 uv;uniform sampler2D paint;void main(){gl_FragColor=texture2D(paint,uv);}'
const skyF=`
precision mediump float;varying vec2 uv;uniform vec3 uTop,uBottom;uniform vec4 uSun;
void main(){
 float h=smoothstep(.014,.81,uv.y);vec3 sky=mix(uTop,uBottom,h);
 vec2 p=(uv-uSun.xy)*vec2(1.,uSun.w);
 float d=length(p);
 ${stars?`
 float neb=uv.x*.691+uv.y*.813-.524+.079*cos(uv.x*5.47+uv.y*2.63);
 sky+=vec3(.045,.174,.232)*exp(-9.6*abs(neb));
 float part=1.-smoothstep(.096,.098,abs(uv.y+.19*uv.x-.641));
 sky+=.027*part*vec3(.3,.52,1.);
 sky+=vec3(.052,.055,.17)*exp(-44.*abs(uv.y+.865*uv.x-.832));
 vec2 g=uv*vec2(37.,37.*uSun.w);
 vec2 id=floor(g);
 float star=fract(sin(dot(id,vec2(9.866,7.86)))*531.26);
 float disc=length(fract(g)-vec2(.33+.27*star,.58-.31*star));
 sky+=vec3(.53,.86,1.)*step(.837,star)*(1.-smoothstep(.014,.121,disc));
 `:`
 sky=mix(sky,vec3(1.,.864,.606),.397*exp(-4.8*d));
 sky=mix(sky,vec3(1.,.962,.767),1.-smoothstep(uSun.z-.002,uSun.z+.002,d));
 sky+=vec3(.085,.072,.045)*(1.-smoothstep(.001,.003,abs(d-uSun.z-.037)));
 `}
 sky*=1.-.137*dot(uv-.5,uv-.5);
 gl_FragColor=vec4(sky,1.);
}`
let tide=0

function shader(type,txt){
 let s=gl.createShader(type);gl.shaderSource(s,txt);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('shader '+gl.getShaderInfoLog(s))
 return s
}
let programs=[],buffers=[],textures=[]
function program(v,f,names){
 const obj=gl.createProgram(),v1=shader(gl.VERTEX_SHADER,v),f1=shader(gl.FRAGMENT_SHADER,f)
 gl.attachShader(obj,v1);gl.attachShader(obj,f1);gl.linkProgram(obj);gl.deleteShader(v1);gl.deleteShader(f1)
 if(!gl.getProgramParameter(obj,gl.LINK_STATUS))throw new Error('link '+gl.getProgramInfoLog(obj))
 programs.push(obj)
 const o={prog:obj}
 for(const n of names.split(' '))o[n]=n[0]==='a'?gl.getAttribLocation(obj,n):gl.getUniformLocation(obj,n)
 return o
}
function buffer(d){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);buffers.push(b);return b}
const {idx,vertices}=bake(),air=program(screenV,skyF,'aQ uTop uBottom uSun'),gui=program(screenV,screenF,'aQ paint')
const o=program(vert,frag,'aP aN aC uR uView uO uS uTint uLens uFit uClip uTarget uLight uAir uFog')
const meshBuffer=buffer(vertices),quad=buffer(new Float32Array([-1,-1,1,-1,-1,1,1,1]))
let tex=gl.createTexture();textures.push(tex);gl.bindTexture(gl.TEXTURE_2D,tex)
for(let a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR)
for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE)
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
gl.clearColor(.16,.23,.33,1)
let cw,ch,sx,sy,cx,cy,D,ortho,U,V,W,target,focal,center,H=760
let fogCol,clipA,clipB,nearFog,farFog,overlayRaw=false,overlayWidth=0,overlayHeight=0
let stack=[],root=null,calls=0,tris=0,texUpdates=0
const E=new Float32Array([1,0,0,0,1,0,0,0,1])
function mat(z=0,x=0,y=0){
 if(!x&&!y&&!z)return E
 const a=cos(z),b=sin(z),c=cos(x),d=sin(x),e=cos(y),f=sin(y)
 return [a*e-b*d*f,b*e+a*d*f,-c*f,-b*c,a*c,d,a*f+b*d*e,b*f-a*d*e,c*e]
}
function product(a,b){
 if(b===E)return a;if(a===E)return b
 let v=[]
 for(let i=0;i<9;i+=3)for(let j=0;j<3;j++)v.push(a[j]*b[i]+a[j+3]*b[i+1]+a[j+6]*b[i+2])
 return v
}
function transform(m,x,y,z){return [m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z]}
function location(x,y,z){
 if(!root)return [x,y,z]
 const t=transform(root.r,x*root.k,y*root.k,z*root.k)
 return [root.x+t[0],root.y+t[1],root.z+t[2]]
}
function group(x,y,z,rz,rx,ry,k,action){
 const a=mat(rz,rx,ry),p=location(x,y,z)
 stack.push(root);root={x:p[0],y:p[1],z:p[2],r:root?product(root.r,a):a,k:k*(root?root.k:1)}
 try{action()}finally{root=stack.pop()}
}
function display(shader){
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE)
 for(let q of [o.aP,o.aN,o.aC])gl.disableVertexAttribArray(q)
 gl.useProgram(shader.prog);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(shader.aQ);gl.vertexAttribPointer(shader.aQ,2,gl.FLOAT,false,0,0)
}
function resize(W0,H0,X0,Y0,scale){
 cw=W0;ch=H0;sx=scale/cw*390;sy=scale/ch*760;cx=(X0+195*scale)/cw*2-1;cy=1-(Y0+380*scale)/ch*2
}
function start(top,bottom,sun=[.73,.171,.124],clock=0){
 tide=clock%512+1
 calls=0;tris=0;stack=[];root=null
 gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
 gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND)
 display(air);gl.uniform3fv(air.uTop,rgb(top));gl.uniform3fv(air.uBottom,rgb(bottom));gl.uniform4f(air.uSun,sun[0],sun[1],sun[2],ch/cw)
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(air.aQ)
 gl.useProgram(o.prog);gl.bindBuffer(gl.ARRAY_BUFFER,meshBuffer)
 for(const [id,n,offset] of [[o.aP,3,0],[o.aN,3,12],[o.aC,4,24]]){gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.FLOAT,false,40,offset)}
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
}
function view(x,y,z,yaw,pitch,dist,width,perspective=0,centre=380,color='#def2ff',fogStart=160,fogLength=56,light=[-.57,-.56,.89]){
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),s=sin(pitch)
 const B=[a,-b*s,-b*c,b,a*s,a*c,0,c,-s]
 U=[a,b,0];V=[-b*s,a*s,c];W=[-b*c,a*c,-s];target=[x,y,z];D=dist;ortho=!perspective;center=centre;focal=390/width*(perspective?dist:1)
 const near=.12,far=230;clipA=perspective?(far+near)/(far-near):2/(far-near);clipB=perspective?-2*far*near/(far-near):-(far+near)/(far-near)
 gl.uniformMatrix3fv(o.uView,false,B);gl.uniform3fv(o.uTarget,target)
 gl.uniform3fv(o.uLight,light)
 gl.uniform4f(o.uLens,2*focal/390,dist,perspective?1:0,390/760)
 gl.uniform4f(o.uFit,sx,sy,cx,cy+sy*(380-centre)/380)
 fogCol=rgb(color);nearFog=fogStart;farFog=fogLength
 gl.uniform1f(o.uFog,fogLength)
}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function project(x,y,z){
 let p=location(x,y,z);p=p.map((v,i)=>v-target[i])
 const z0=D+dot(p,W),k=focal/(ortho?1:max(.001,z0))
 return [195+dot(p,U)*k,center-dot(p,V)*k,z0,k]
}
function intersect(x,y,z=0){
 const a=(x-195)/focal,b=(center-y)/focal
 const denom=W[2]+(ortho?0:b*V[2])
 const d=(z-target[2]+D*W[2]-(ortho?b*V[2]:0))/denom
 return [0,1].map(i=>target[i]+(d-D)*W[i]+(ortho?1:d)*(a*U[i]+b*V[i]))
}
function show(name,x=0,y=0,z=0,kx=1,ky=kx,kz=kx,rz=0,rx=0,ry=0,tone=null,opacity=1,flat=0){
 const n=idx[name];if(!n)throw Error('未载入的 Blender 网格 '+name)
 if(!(opacity>.001)||!(kx>0&&ky>0&&kz>0))return
 let r=mat(rz,rx,ry)
 if(root){const p=location(x,y,z);x=p[0];y=p[1];z=p[2];r=product(root.r,r);kx*=root.k;ky*=root.k;kz*=root.k}
 const tint=tone?rgb(tone):[-1,-1,-1],shadow=name==='shadow'
 if(opacity<.999)gl.depthMask(false)
 gl.uniformMatrix3fv(o.uR,false,r);gl.uniform3f(o.uO,x,y,z);gl.uniform3f(o.uS,kx,ky,kz)
 gl.uniform4f(o.uTint,tint[0],tint[1],tint[2],opacity)
 gl.uniform4f(o.uAir,fogCol[0],fogCol[1],fogCol[2],shadow?1:flat<-.5?-tide:0)
 gl.uniform4f(o.uClip,clipA,clipB,shadow?1:flat,nearFog)
 gl.drawArrays(gl.TRIANGLES,n[0],n[1]);calls++;tris+=n[1]/3
 if(opacity<.999)gl.depthMask(true)
}
function at(name,x,y,z,k=1,rz=0,rx=0,ry=0,tone=null,opacity=1){show(name,x,y,z,k,k,k,rz,rx,ry,tone,opacity)}
function shape(name,x,y,z,w,h,d,c,rz=0,rx=0,ry=0,a=1,flat=0){show(name,x,y,z,w,h,d,rz,rx,ry,c,a,flat)}
function shade(x,y,z,a,b,opacity=.36,color='#183356',angle=0){shape('shadow',x,y,z,a,b,1,color,angle,0,0,opacity,1)}
function bar(x,y,z,X,Y,Z,d,c,kind='pin',opacity=1){
 const dx=X-x,dy=Y-y,dz=Z-z,L=hypot(dx,dy,dz)
 if(L>.0001)shape(kind,(x+X)/2,(y+Y)/2,(z+Z)/2,d,d,L,c,atan2(dx,-dy),atan2(hypot(dx,dy),dz),0,opacity)
}
function end(dirty=true){
 display(gui);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(gui.paint,0)
 if(dirty||overlayWidth!==overlay.width||overlayHeight!==overlay.height){
  const first=overlayWidth!==overlay.width||overlayHeight!==overlay.height
  overlayWidth=overlay.width;overlayHeight=overlay.height;texUpdates++
  if(!overlayRaw){
    try{
     if(first)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,overlay)
     else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,overlay)
     if(texUpdates<3&&gl.getError()!==gl.NO_ERROR)overlayRaw=true
    }catch(e){overlayRaw=true}
  }
  if(overlayRaw){const pixels=overlay.getContext('2d').getImageData(0,0,overlay.width,overlay.height).data
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,overlay.width,overlay.height,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixels.buffer))}
 }
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(gui.aQ)
}
function dispose(){for(const p of programs)gl.deleteProgram(p);for(const t of textures)gl.deleteTexture(t);for(const b of buffers)gl.deleteBuffer(b)}
return {start,view,project,intersect,resize,group,show,at,shape,shade,bar,end,dispose,location,stats:()=>({calls,tris,texUpdates,overlayRaw,cache:vertices.byteLength})}
});
