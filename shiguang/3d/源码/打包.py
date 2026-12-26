from pathlib import Path
import shutil,sys,zipfile,hashlib,json,os,subprocess
src=Path(__file__).resolve().parent;home=src.parent;dest=home/'游戏工程'
items=[('16-snow','雪线快递','沿山道收集星章，安全滑进终点'),('17-lift','浮岛起重机','抓准时机，在云层上建起彩色街区'),('18-orbit','星轨翻盘','翻转星轨，送回发光星球'),('19-magnet','磁力小工厂','移动磁铁，把彩色零件送回收纳槽'),('20-bay','潮汐小港','画出航线，引导小船停靠')]
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def guard():
    if str(home.resolve()).startswith('/Volumes/') or shutil.disk_usage(home).free<7*2**30:raise RuntimeError('保护阈值，正在暂停写入')
def matching(dst,raw):
    if dst.exists()and dst.read_bytes()==raw:return True
    if dst.is_symlink()or dst.parent.resolve()!=dst.parent:raise RuntimeError('链接路径')
    return False
def clone(source,dst):
    guard()
    if matching(dst,source.read_bytes()):return
    tmp=dst.with_suffix('.partial');assert not tmp.exists()
    if sys.platform=='darwin':
        r=subprocess.run(['/bin/cp','-c',str(source),str(tmp)],capture_output=True)
        if r.returncode:shutil.copyfile(source,tmp)
    else:shutil.copyfile(source,tmp)
    os.replace(tmp,dst);assert digest(source)==digest(dst)
def config(p,d):
    if p.exists():return # 保护开发者已经填写的应用信息
    raw=(json.dumps(d,ensure_ascii=False,indent=2)+'\n').encode()
    if not matching(p,raw):p.write_bytes(raw)
def one(name,title,brief,pack=False):
    folder=dest/name
    if not (folder/'play.js').exists():return
    guard()
    for f in ['render.js','core.js','game.js']:clone(src/f,folder/f)
    config(folder/'game.json',{'deviceOrientation':'portrait'})
    config(folder/'project.config.json',{'description':title+' · '+brief,'projectname':'sg'+name.replace('-',''),'compileType':'game','setting':{'es6':True}})
    sounds=folder/'sounds';sounds.mkdir(exist_ok=True)
    master=src/'声音'
    if len(list(master.glob('*.wav')))!=7:raise ValueError('缺少配套的音效文件')
    for f in master.glob('*.wav'):clone(f,sounds/f.name)
    files=sorted([p for p in folder.rglob('*')if p.is_file()and not p.name.startswith('.')])
    assert len(files)==14 and len(list(sounds.glob('*.wav')))==7
    assert all(p.suffix in('.js','.json','.wav')and not p.is_symlink()for p in files)
    for p in folder.glob('*.js'):subprocess.run(['node','--check',str(p)],check=True)
    print(name,title,len(files),sum(f.stat().st_size for f in files),'字节',flush=True)
    if pack:
        out=home/'单款导入'/(name+'.zip')
        out.parent.mkdir(exist_ok=True)
        if out.parent.resolve()!=out.parent or out.with_suffix('.partial').is_symlink():raise RuntimeError('链接路径')
        with zipfile.ZipFile(out.with_suffix('.partial'),'w',zipfile.ZIP_DEFLATED,compresslevel=8)as z:
            for p in files:z.write(p,p.relative_to(folder).as_posix())
        os.replace(out.with_suffix('.partial'),out)
        with zipfile.ZipFile(out)as z:
            assert z.testzip()==None and len(z.namelist())==len(files)
            for p in files:assert z.read(p.relative_to(folder).as_posix())==p.read_bytes()
if __name__=='__main__':
    for oneinfo in items:
        if not any(i.isdigit()for i in sys.argv[1:])or oneinfo[0][:2] in sys.argv:one(*oneinfo,pack='--zip' in sys.argv)
