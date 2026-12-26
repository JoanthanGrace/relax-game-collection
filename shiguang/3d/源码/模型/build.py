"""拾光立体馆 · Blender 5.3 无头建模工具
--background --factory-startup --python-exit-code 13 --python build.py -- [16 17 18 19 20] [--save]
不渲染图片或纹理，不建立贴图缓存。最终文件在五个场景共用的一个压缩工程里。
"""
import bpy,bmesh,sys,os,math,struct,json,base64,shutil,hashlib,time
from pathlib import Path
from mathutils import Vector, Matrix, Euler
from math import pi,cos,sin,radians as rad,sqrt
root=Path(__file__).resolve().parents[2]
source=Path(__file__).resolve().parent
allargs=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
items=[('16','snow','雪线快递'),('17','lift','浮岛起重机'),('18','orbit','星轨翻盘'),('19','magnet','磁力小工厂'),('20','bay','潮汐小港')]
chosen=[i for i in items if i[0] in allargs] or items
assert '--save' not in allargs or len(chosen)==len(items)
def gate():
    assert root.samefile(root.resolve()) and not str(root.resolve()).startswith('/Volumes/')
    if shutil.disk_usage(root).free<7*2**30:raise SystemError('内盘小于保护余量')
gate()
bpy.ops.wm.read_factory_settings(use_empty=True)
prefs=bpy.context.preferences.filepaths
prefs.save_version=0
prefs.use_auto_save_temporary_files=False
bpy.context.preferences.edit.use_global_undo=False
mats={};meshbank={};library={};stats={}
def rgba(c):
    c=c.strip('#@')
    return (*( ((int(c[t:t+2],16)/255+.055)/1.055)**2.4 if int(c[t:t+2],16)>10 else int(c[t:t+2],16)/255/12.92 for t in (0,2,4)),1)
def mat(c):
    if c in mats:return mats[c]
    m=bpy.data.materials.new(c)
    m.diffuse_color=rgba(c);m.roughness=.54
    mats[c]=m
    return m
def R(angles):
    if isinstance(angles,(int,float)):angles=(0,0,angles)
    return Euler(angles,'YXZ').to_matrix()
class Form:
    def __init__(self,name):
        self.name=name;self.verts=[];self.faces=[];self.inks=[]
    def add(self,v,f,color,p=(0,0,0),r=0,bevel=0,segs=1):
        offset=len(self.verts);m=R(r);w=Vector(p)
        if bevel:
            bm=bmesh.new();vs=[bm.verts.new(pt)for pt in v]
            for row in f:bm.faces.new([vs[j]for j in row])
            bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,offset_type='OFFSET',segments=segs,profile=.5,affect='EDGES',clamp_overlap=True)
            bm.verts.index_update()
            v=[tuple(t.co)for t in bm.verts];f=[tuple(t.index for t in h.verts)for h in bm.faces]
            bm.free()
        self.verts.extend(tuple(w+m@Vector(a))for a in v)
        self.faces.extend(tuple(i+offset for i in t)for t in f)
        self.inks.extend([color]*len(f))
        return self
    def box(self,p,size,col,b=.0,r=0,s=1):
        x,y,z=[a*.5 for a in size]
        return self.add([(-x,-y,i)if j==0 else(x,-y,i)if j==1 else(x,y,i)if j==2 else(-x,y,i)for i in(-z,z)for j in range(4)],
                  [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],col,p,r,b,s)
    def poly(self,p,xy,thick,col,b=0,r=0,s=1):
        n=len(xy);a=list(range(n))
        return self.add([(x,y,z)for z in(-thick*.5,thick*.5)for x,y in xy],[a[::-1],[j+n for j in a]]+[[j,(j+1)%n,(j+1)%n+n,j+n]for j in a],col,p,r,b,s)
    def lathe(self,p,rings,col,n=12,r=0,phase=0):
        v=[];f=[];prev=None
        for ring in rings:
            z,x,y,*o=(*ring,ring[1]) if len(ring)==2 else ring
            dx,dy=o if o else (0,0)
            row=[]
            for j in range(1 if x==0 and y==0 else n):
                a=phase+2*pi*j/n;row.append(len(v));v.append((dx+x*cos(a),dy+y*sin(a),z))
            if prev is None:
                if len(row)>1:f.append(row[::-1])
            else:
                for j in range(n):
                    pair=[prev[j%len(prev)],prev[(j+1)%len(prev)],row[(j+1)%len(row)],row[j%len(row)]]
                    f.append(list(dict.fromkeys(pair)))
            prev=row
        if len(prev)>1:f.append(prev)
        return self.add(v,f,col,p,r)
    def cyl(self,p,radius,h,col,n=12,r=0,top=None,lip=0):
        cap=top if top!=None else radius
        rings=[(-h/2,radius),(h/2,cap)] if not lip else [(-h/2,radius-lip),(-h/2+lip,radius),(h/2-lip,cap),(h/2,cap-lip)]
        return self.lathe(p,rings,col,n,r)
    def sphere(self,p,size,col,n=12,l=7,r=0):
        a,b,h=(size,)*3 if isinstance(size,(int,float))else size
        return self.lathe(p,[(-h,0)]+[(h*sin(t),a*cos(t),b*cos(t))for t in (-pi*.5+j*pi/l for j in range(1,l))]+[(h,0)],col,n,r)
    def ring(self,p,R0,r0,col,n=18,l=6,r=0):
        v=[];f=[]
        for j in range(n):
            a=j*pi*2/n
            for k in range(l):
                b=k*pi*2/l;rho=R0+r0*cos(b)
                v.append((rho*cos(a),rho*sin(a),r0*sin(b)))
                u=(j+1)%n;g=(k+1)%l
                f.append((j*l+k,u*l+k,u*l+g,j*l+g))
        return self.add(v,f,col,p,r)
    def line(self,a,b,radius,col,n=8,top=None):
        p=Vector(a);q=Vector(b);d=q-p
        return self.cyl((p+q)*.5,radius,d.length,col,n,tuple(d.to_track_quat('Z','Y').to_euler('YXZ')),top)
    def star(self,p,a,b,h,col,r=0,n=5,bevel=0):
        pts=[]
        for i in range(n*2):
            d=a if i%2==0 else b;t=i*pi/n+pi/2
            pts.append((d*cos(t),d*sin(t)))
        return self.poly(p,pts,h,col,bevel,r)
    def finish(self):
        mesh=bpy.data.meshes.new(self.name);mesh.from_pydata(self.verts,[],self.faces)
        colors=list(dict.fromkeys(self.inks))
        for col in colors:mesh.materials.append(mat(col))
        for face,color in zip(mesh.polygons,self.inks):face.material_index=colors.index(color)
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
        mesh.update();mesh.calc_loop_triangles()
        assert not mesh.validate(verbose=False),self.name
        xyz=[tuple(round(z*1600)for z in v.co)for v in mesh.vertices];assert max(abs(z)for v in xyz for z in v)<32767
        data=bytearray(struct.pack('<HH',len(xyz),len(mesh.loop_triangles)))
        for v in xyz:data+=struct.pack('<hhh',*v)
        for t in mesh.loop_triangles:data+=struct.pack('<HHHB',*t.vertices,t.material_index)
        enc=[colors,base64.b64encode(data).decode()]
        if self.name in library:
            assert library[self.name]==enc
            bpy.data.meshes.remove(mesh)
        else:
            library[self.name]=enc;meshbank[self.name]=mesh
        return self.name
def primitives():
    Form('box').box((0,0,0),(1,1,1),'@fff4e1').finish()
    Form('tile').box((0,0,0),(1,1,1),'@f58949',.105,s=2).finish()
    Form('ball').sphere((0,0,0),.5,'@fff4e1',12,8).finish()
    Form('drop').sphere((0,0,0),.5,'@fff4e1',7,4).finish()
    Form('drum').cyl((0,0,0),.5,1,'@fff4e1',18,lip=.045).finish()
    Form('pin').cyl((0,0,0),.5,1,'@fff4e1',8).finish()
    Form('rim').ring((0,0,0),.46,.04,'@ffc346',24,6).finish()
    Form('star').star((0,0,0),.50,.277,.157,'@ffbd34',bevel=.03).finish()
    Form('shadow').cyl((0,0,0),.5,.002,'@34496c',20).finish()
    Form('pad').box((0,0,0),(1,1,1),'@243651',.07).finish()
primitives()
def put(name,p,size=1,rz=0,rx=0,ry=0,tint=None,kind='舞台'):
    assert name in meshbank
    if kind not in groups:
        coll=bpy.data.collections.new(ident+' · '+kind);scene.collection.children.link(coll);groups[kind]=coll
    items0.add(name)
    mesh=meshbank[name]
    obj=bpy.data.objects.new(ident+' · '+name,mesh);groups[kind].objects.link(obj)
    obj.rotation_mode='YXZ';obj.rotation_euler=(rx,ry,rz);obj.location=p
    obj.scale=(size,)*3 if isinstance(size,(int,float)) else size
    if tint:
        for i,m in enumerate(mesh.materials):
            if m.name.startswith('@'):
                obj.material_slots[i].link='OBJECT';obj.material_slots[i].material=mat(tint)
    return obj
def finish_stage(target,yaw,tilt,d,width,background,ortho=False):
    world=bpy.data.worlds.new(ident+' / 天色');scene.world=world;world.color=rgba(background)[:3]
    def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
    pos=Vector(target)+Vector((sin(yaw)*cos(tilt),-cos(yaw)*cos(tilt),sin(tilt)))*d
    cam=bpy.data.cameras.new(ident+' · 竖屏主相机');o=bpy.data.objects.new(cam.name,cam);scene.collection.objects.link(o)
    o.location=pos;aim(o,target);scene.camera=o
    cam.sensor_fit='HORIZONTAL';cam.lens=d*cam.sensor_width/width
    if ortho:cam.type='ORTHO';cam.ortho_scale=width
    cam.clip_end=420
    for label,kind,loc,power,tone in [('主光','SUN',(-6,-7,10),2.3,'fff1db'),('补光','AREA',(3,-4,6),335,'b1e6ff'),('轮廓','SUN',(2,5,4),1.35,'ffdfba')]:
        data=bpy.data.lights.new(ident+' · '+label,kind);data.energy=power;data.color=rgba(tone)[:3]
        if kind=='AREA':data.shape='DISK';data.size=8
        else:data.angle=.19
        obj=bpy.data.objects.new(data.name,data);scene.collection.objects.link(obj);obj.location=loc;aim(obj,(0,0,0))
    scene.render.resolution_x=780;scene.render.resolution_y=1520;scene.render.resolution_percentage=100
    scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
    scene.view_settings.view_transform='AgX'
    scene['说明']='拾光立体馆 / 可编辑模型共享库。同名几何采用链接实例。实际关卡由游戏代码驱动。'
def replace_if_changed(path,data):
    gate()
    if path.exists() and path.read_bytes()==data:return
    assert not path.is_symlink()
    tmp=path.with_suffix('.partial');tmp.write_bytes(data);os.replace(tmp,path)
for j,(ident,slug,title)in enumerate(chosen):
    if j==0:
        scene=bpy.context.scene;scene.name=ident+' '+title
    else:scene=bpy.data.scenes.new(ident+' '+title)
    groups={};items0=set(['box','tile','ball','drop','pin','drum','rim','star','pad','shadow'])
    before=set(library)
    exec(compile((source/(slug+'.py')).read_text(),slug+'.py','exec'),globals())
    items0.update(set(library)-before)
    meshes={t:library[t]for t in sorted(items0)}
    raw=json.dumps(meshes,separators=(',',':'))
    js='(function(v){if(typeof module==="object"&&module.exports)module.exports=v;else globalThis.SGMesh=v})('+raw+');\n'
    folder=root/'游戏工程'/(ident+'-'+slug)
    replace_if_changed(folder/'mesh.js',js.encode())
    info=dict(meshes=len(meshes),instances=sum(x.type=='MESH'for x in scene.objects),triangles=sum(len(meshbank[n].loop_triangles)for n in meshes),bytes=len(js),sha256=hashlib.sha256(js.encode()).hexdigest())
    stats[ident]=info
    print(ident,title,info,flush=True)
if '--save' in allargs:
    gate()
    exec(compile((source/'palette.py').read_text(),'palette.py','exec'),globals())
    sync_shaders(bpy.data.scenes,bpy.data.materials)
    for mesh in meshbank.values():mesh.use_fake_user=True
    for i in bpy.data.screens:
        for area in i.areas:
            if area.type=='VIEW_3D':
                v=area.spaces.active;v.overlay.show_overlays=False
                v.shading.type='SOLID';v.shading.color_type='MATERIAL';v.shading.show_cavity=True;v.shading.cavity_type='BOTH';v.region_3d.view_perspective='CAMERA'
    dest=root/'场景/拾光立体馆.blend'
    dest.parent.mkdir(exist_ok=True)
    if dest.parent.resolve()!=dest.parent:raise RuntimeError('场景路径指向其他位置')
    if dest.exists() and '--replace-built-file' not in allargs:raise FileExistsError('保留已有工程，未写入')
    assert not dest.is_symlink()
    bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True,check_existing=True)
    replace_if_changed(root/'场景/网格记录.json',json.dumps(stats,indent=2).encode())

