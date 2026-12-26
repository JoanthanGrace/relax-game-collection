"""同步工作台面色与 Cycles，所有物件仍共用原有网格及调色板。"""
def sync_shaders(scenes,materials):
    checked=0
    for m in materials:
        c=m.name.lstrip('@#')
        if len(c)!=6 or not all(i in '0123456789abcdefABCDEF'for i in c):continue
        bs=next(t for t in m.node_tree.nodes if t.type=='BSDF_PRINCIPLED')
        bs.inputs['Base Color'].default_value=m.diffuse_color[:]
        bs.inputs['Roughness'].default_value=.58
        bs.inputs['Specular IOR Level'].default_value=.22
        checked+=1
    assert checked>20
    for s in scenes:
        w=s.world
        bg=next(t for t in w.node_tree.nodes if t.type=='BACKGROUND')
        bg.inputs['Color'].default_value=(*tuple(w.color),1.)
        bg.inputs['Strength'].default_value=.93
        s.view_settings.view_transform='Standard'
        s.view_settings.exposure=0.0
        s.view_settings.gamma=1.0
    return checked

