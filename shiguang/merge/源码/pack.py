"""生成两个独立游戏包和同一离线入口，仅在文件内容变化时落盘。"""
from pathlib import Path
import hashlib,zipfile,shutil,os,json,sys,base64
src=Path(__file__).resolve().parent;home=src.parent
games=[('21','amei','阿妹冲上云霄'),('22','gulu','咕噜抱住月亮')]
if home.as_posix().startswith('/Volumes/')or shutil.disk_usage(home).free<7*2**30:raise SystemError('磁盘保护中')
def put(dst,data):
    if isinstance(data,str):data=data.encode('utf-8')
    if dst.exists()and dst.read_bytes()==data:return
    assert dst.resolve()==dst and not dst.is_symlink()
    dst.parent.mkdir(exist_ok=True,parents=True)
    tmp=dst.with_suffix('.partial');tmp.write_bytes(data);os.replace(tmp,dst)
def encode(a):return json.dumps(a,ensure_ascii=False,indent=2)+'\n'
def build():
    clips=['drop','fail','pick','tap','whoosh','win']
    sounds=src/'sounds'
    if not sounds.is_dir():
        for k in clips:put(sounds/(k+'.wav'),(home.parent/'拾光立体馆/源码/声音'/(k+'.wav')).read_bytes())
    tunes={k:'data:audio/wav;base64,'+base64.b64encode((sounds/(k+'.wav')).read_bytes()).decode('utf-8')for k in clips}
    common=['physics.js','portraits.js','play.js']
    template=(src/'web.html').read_text()
    code='\n'.join('<script>\n'+(src/f).read_text()+'\n</script>'for f in common)
    page=template.replace('<!--SOURCE-->',code).replace('/*SOUND*/',json.dumps(tunes))
    assert '__PET__'not in page and '/*SOUND*/'not in page
    put(home/'index.html',page)
    for i,pet,name in games:
        label=i+'-'+pet;folder=home/'游戏工程'/label;files=[]
        for f in common+['sounds/'+v+'.wav'for v in clips]:
            put(folder/f,(src/f).read_bytes());files.append(f)
        put(folder/'game.js',(src/'native.js').read_text().replace('__PET__',pet))
        put(folder/'project.config.json',encode(dict(description=name,projectname='sg'+i+pet,compileType='game',setting=dict(es6=True))))
        put(folder/'game.json',encode(dict(deviceOrientation='portrait')))
        files+=['game.json','game.js','project.config.json']
        if '--zip'in sys.argv:
            z=home/'单款导入'/(label+'.zip');z.parent.mkdir(exist_ok=True,parents=True)
            with zipfile.ZipFile(z.with_suffix('.partial'),'w')as arc:
                for path in sorted(files):
                    item=zipfile.ZipInfo(path,(2026,12,26,11,0,0));item.external_attr=0o100644<<16
                    arc.writestr(item,(folder/path).read_bytes(),zipfile.ZIP_DEFLATED,compresslevel=7)
            with zipfile.ZipFile(z.with_suffix('.partial'))as arc:
                assert set(arc.namelist())==set(files)and arc.testzip()is None
                for f in files:assert arc.read(f)==(folder/f).read_bytes()
            os.replace(z.with_suffix('.partial'),z)
        print(label,len(files),sum((folder/t).stat().st_size for t in files),'bytes')
if __name__=='__main__':build()
