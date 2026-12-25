"""Pentas gerbang LED sebenar dalam Blender Cycles.
stage.py base <out.exr> <samples> <pct>      : pentas, satu laluan cahaya (light group) bagi setiap separuh gerbang
stage.py fog  <outdir>  <samples> <pct> <drive.npy> <f0,f1,..> : kabus rendah sahaja (alfa), warna LED ikut frame"""
import bpy, sys, math, random, os
from mathutils import Vector
A = sys.argv[1:]; MODE, OUT, SPP, PCT = A[0], A[1], int(A[2]), int(A[3]); random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
Y = [11+2.5*i for i in range(7)]+[8.0]        # gerbang 0..6 menjauh; 7 paling dekat
WX, H = 4.05, 4.95

def mat(name, col=(.02, .02, .022), rough=.5, metal=0., emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    return m
def mesh(name, v, f, m, bevel=0):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m); o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2
    return o
def box(name, c, s, m, bevel=.006, rot=None):
    x, y, z = [k/2 for k in s]; v = [(i*x, j*y, k*z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    o = mesh(name, v, [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)], m, bevel); o.location = c
    if rot: o.rotation_euler = rot
    return o
def rod(name, a, b, r, m, n=12):
    a, b = Vector(a), Vector(b); d = b-a; q = d.to_track_quat('Z', 'Y'); v = []; f = []
    for k in range(n):
        p = Vector((r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), 0)); v += [a+q@p, a+q@(p+Vector((0, 0, d.length)))]
    for k in range(n): j = (k+1)%n; f.append((2*k, 2*j, 2*j+1, 2*k+1))
    f += [tuple(range(0, 2*n, 2))[::-1], tuple(range(1, 2*n, 2))]; o = mesh(name, v, f, m)
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    return o
def channel(name, a, b, m, w=.095, dep=.075, off=.045):    # profil aluminium di belakang tiub
    a, b = Vector(a), Vector(b); d = b-a; o = box(name, (a+b)/2+Vector((0, off, 0)), (w, dep, d.length), m, .008); o.rotation_euler = (0, math.atan2(d.x, d.z), 0); return o
def truss(a, b, m, s=.30, n=None):
    a, b = Vector(a), Vector(b); d = b-a; q = d.to_track_quat('Z', 'Y'); L = d.length; n = n or max(2, int(L/.45)); c = [Vector((i*s/2, j*s/2, 0)) for i, j in ((-1,-1),(1,-1),(1,1),(-1,1))]
    P = lambda k, z: a+q@(c[k%4]+Vector((0, 0, z)))
    for k in range(4):
        rod('tr', P(k, 0), P(k, L), .024, m, 8)
        for i in range(n): z0, z1 = L*i/n, L*(i+1)/n; rod('tr', P(k+(i%2), z0), P(k+1-(i%2), z1), .010, m, 6)

ALU = mat('alu', (.16, .165, .175), .38, .9); BLK = mat('blk', (.012, .012, .014), .45); STEEL = mat('steel', (.10, .105, .115), .42, .85)
CASE = mat('case', (.018, .019, .022), .5); DRAPE = mat('drape', (.010, .010, .013), .92); RUB = mat('rub', (.008, .008, .009), .65)
EM = {}
# --- gerbang
for a, y in enumerate(Y):
    k = 1.0; w, h = WX*k, H*k
    pt = [(-.68*w, .05), (-w, 1.42), (-w, 3.55), (-.42*w, h), (.42*w, h), (w, 3.55), (w, 1.42), (.68*w, .05)]
    for side in 'LR': EM[a, side] = mat(f'E{a}{side}', (.8, .8, .8), .4, emit=((1, 1, 1), 30.))
    segs = [(0, 1, 'L'), (1, 2, 'L'), (2, 3, 'L'), (4, 5, 'R'), (5, 6, 'R'), (6, 7, 'R')]; top = (0, h)
    P = [Vector((x, y, z)) for x, z in pt]; mid = Vector((0, y, h))
    for A0, B0, sd in [(P[i], P[j], s) for i, j, s in segs]+[(P[3], mid, 'L'), (mid, P[4], 'R')]:
        u = (B0-A0).normalized(); g0 = .075; g1 = 0 if B0 is mid else .075; g0 = 0 if A0 is mid else g0
        o = rod(f'led{a}', A0+u*g0, B0-u*g1, .027, EM[a, sd], 14); o.lightgroup = f'g{a}{sd}'
        channel('ch', A0+u*(g0*.6), B0-u*(g1*.6), ALU)
        for e, gg in ((A0+u*g0, 1), (B0-u*g1, -1)):
            if (e-mid).length > .2: rod('cap', e-u*gg*.028, e+u*gg*.012, .034, BLK, 14)
    for p in P[1:7]: box('joint', p+Vector((0, .075, 0)), (.15, .05, .15), STEEL, .012, (0, math.pi/4, 0))
    for sx in (-1, 1):
        box('foot', (sx*.68*w, y+.09, .02), (.55, .5, .03), STEEL, .006); box('ballast', (sx*.68*w+sx*.05, y+.28, .10), (.36, .22, .16), CASE, .015)
        rod('brace', (sx*w*.97, y+.09, 1.5), (sx*w*.97, y+.55, .03), .022, STEEL, 10); box('foot2', (sx*w*.97, y+.5, .015), (.35, .35, .03), STEEL)
        rod('cable', (sx*.42*w, y+.1, h), (sx*.42*w, y+.1, 7.4), .006, STEEL, 6)
        # kabel kuasa menjalar di lantai
        x = sx*.72*w; q = Vector((x, y+.3, .012))
        for s_ in range(9): r = q+Vector((sx*.42, random.uniform(-.13, .13), 0)); rod('kabel', q, r, .011, RUB, 6); q = r
    for x in (-w*.2, w*.2): box('psu', (x, y+.16, h+.02), (.3, .1, .09), BLK)
# --- rangka atas, lampu gantung, menara sisi
for y in (9.4, 14.6, 19.8, 25.): truss((-9.5, y, 7.4), (9.5, y, 7.4), STEEL)
for x in (-5.6, 0, 5.6): truss((x, 7, 7.05), (x, 29, 7.05), STEEL, .26)
LENS = mat('lens', (.05, .055, .07), .06, 0.)
for y in (9.4, 14.6, 19.8, 25.):
    for x in (-8.2, -6.6, -4.4, -2.4, 2.4, 4.4, 6.6, 8.2):
        x += random.uniform(-.15, .15); t = random.uniform(.2, .75); box('yoke', (x, y, 7.02), (.3, .16, .12), BLK, .02); d = Vector((-.25*math.copysign(1, x), -math.sin(t), -math.cos(t))).normalized(); c = Vector((x, y, 6.72))
        rod('head', c-d*.18, c+d*.2, .125, BLK, 20); rod('lens', c+d*.2, c+d*.206, .10, LENS, 20)
for sx in (-1, 1):
    for y in (9.6, 13.4, 17.6, 22.): truss((sx*6.6, y, 0), (sx*6.6, y, 7.3), STEEL, .34); box('base', (sx*6.6, y, .03), (.9, .9, .05), STEEL)
    for k in range(5): box('spk', (sx*8.3, 12.6+.03*k, 1.15+.62*k), (1.15, .7, .56), CASE, .02, (-.05*k, 0, -sx*.25)); 
    box('sub', (sx*8.3, 12.6, .42), (1.25, .9, .8), CASE, .02, (0, 0, -sx*.25))
    for x, y, s in ((5.35, 12.2, .7), (5.5, 15.6, .85), (5.2, 19.5, .75), (7.4, 10.2, .8)):
        z = .5*s; r = random.uniform(-.3, .3); box('fc', (sx*x, y, z+.08), (1.1*s, .7*s, s), CASE, .02, (0, 0, r))
        for zz in (.09, z+.08, s+.07): box('fce', (sx*x, y, zz), (1.115*s, .715*s, .035), ALU, .004, (0, 0, r))
# --- latar: skrin gelap, pelantar, langsir berlipat
box('screen', (0, 28.6, 2.6), (5.2, .15, 3.0), mat('scr', (.006, .006, .008), .18), .02); box('riser', (0, 27.6, .16), (6.4, 1.6, .32), mat('ris', (.01, .01, .012), .22), .02)
def drape(x0, y0, x1, y1):
    n = 260; v = []; f = []; d = Vector((x1-x0, y1-y0, 0)); nn = Vector((-d.y, d.x, 0)).normalized(); L = d.length
    for i in range(n+1):
        t = i/n; o = .10*math.sin(t*L*9.)+.05*math.sin(t*L*21+1.3)
        for z in (0, 8.5): p = Vector((x0, y0, z))+d*t+nn*o*(1.25 if z == 0 else .8); v.append(p)
    f = [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(n)]; o = mesh('drape', v, f, DRAPE)
    for p in o.data.polygons: p.use_smooth = True
drape(-13, 31, 13, 31); drape(-11.5, 5, -11.5, 31); drape(11.5, 5, 11.5, 31); box('ceil', (0, 16, 9), (30, 40, .1), DRAPE, 0)
# --- lantai hitam berkilat, lembap, bercantum panel
fl = bpy.data.materials.new('floor'); fl.use_nodes = True; t = fl.node_tree; N = t.nodes; b = N['Principled BSDF']; K = t.links.new
def nd(ty, **k):
    n = N.new(ty)
    for a_, v_ in k.items():
        if a_[0] == '_': n.inputs[a_[1:].replace('_', ' ')].default_value = v_
        else: setattr(n, a_, v_)
    return n
geo = nd('ShaderNodeNewGeometry'); mp = nd('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, 1.6, 1); K(geo.outputs['Position'], mp.inputs['Vector'])
n1 = nd('ShaderNodeTexNoise', _Scale=3.2, _Detail=4., _Roughness=.55); K(mp.outputs[0], n1.inputs['Vector'])
n2 = nd('ShaderNodeTexNoise', _Scale=.55, _Detail=5.); K(geo.outputs['Position'], n2.inputs['Vector'])
n3 = nd('ShaderNodeTexNoise', _Scale=55., _Detail=3.); K(geo.outputs['Position'], n3.inputs['Vector'])
pud = nd('ShaderNodeMapRange'); pud.inputs[1].default_value = .42; pud.inputs[2].default_value = .60; pud.inputs[3].default_value = .03; pud.inputs[4].default_value = .13; K(n2.outputs[0], pud.inputs[0]); K(pud.outputs[0], b.inputs['Roughness'])
br = nd('ShaderNodeTexBrick', offset=0., _Scale=1., _Mortar_Size=.006, _Brick_Width=2.4, _Row_Height=1.2); K(geo.outputs['Position'], br.inputs['Vector'])
br.inputs['Color1'].default_value = br.inputs['Color2'].default_value = (.012, .012, .014, 1); br.inputs['Mortar'].default_value = (.001, .001, .001, 1); K(br.outputs[0], b.inputs['Base Color'])
b1 = nd('ShaderNodeBump', _Strength=.22, _Distance=.02); K(n1.outputs[0], b1.inputs['Height'])
b2 = nd('ShaderNodeBump', _Strength=.05, _Distance=.002); K(n3.outputs[0], b2.inputs['Height']); K(b1.outputs[0], b2.inputs['Normal'])
b3 = nd('ShaderNodeBump', invert=True, _Strength=.5, _Distance=.004); K(br.outputs['Fac'], b3.inputs['Height']); K(b2.outputs[0], b3.inputs['Normal']); K(b3.outputs[0], b.inputs['Normal'])
b.inputs['Specular IOR Level'].default_value = .75
mesh('floor', [(-14, -3, 0), (14, -3, 0), (14, 32, 0), (-14, 32, 0)], [(0, 1, 2, 3)], fl)
# --- lampu pentas kecil di hujung terowong + isian malap
def light(name, ty, loc, e, col, size=1., grp='w', tgt=None):
    l = bpy.data.lights.new(name, ty); l.energy = e; l.color = col; o = bpy.data.objects.new(name, l); S.collection.objects.link(o); o.location = loc; o.lightgroup = grp
    if ty == 'AREA': l.size = size
    if ty == 'SPOT': l.spot_size = .55; l.spot_blend = .7; l.shadow_soft_size = .08
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False; return o
for x in (-6.6, 6.6): light('bk', 'SPOT', (x, 25, 6.8), 500, (.75, .85, 1.), tgt=(x*.35, 10, 0))
light('fill', 'AREA', (0, 3, 6.5), 420, (.7, .8, 1.), 6., grp='h', tgt=(0, 17, 3.5))
for x in (-7.6, 7.6):                                       # cahaya cucian sisi pada menara dan pembesar suara
    for y in (8.2, 16.): light('wash', 'AREA', (x, y, .25), 60, (.55, .7, 1.), .6, grp='h', tgt=(x*.93, y+2.5, 6))
# pancaran lampu konsert (SINAR=1): kipas simetri dari rangka belakang, setiap pasang satu kumpulan cahaya
BEAM = [(5.3, 9.6, .45, 8.6, 11.5, 7.6), (5.9, 13.2, .45, 6.6, 14., 7.6), (4.9, 9.8, 6.9, 5.4, 9.2, 0), (6.4, 17., .45, 10.6, 19., 8.)] if os.environ.get('SINAR') else []
for i, (x, y, z, tx, ty, tz) in enumerate(BEAM):
    for sx in (-1, 1):
        light(f'sinar{i}', 'SPOT', (sx*x, y, z), 9e4, (1, 1, 1), grp=f's{i}', tgt=(sx*tx, ty, tz)); q = (Vector((sx*tx, ty, tz))-Vector((sx*x, y, z))).normalized(); c = Vector((sx*x, y, z))-q*.16
        rod('kepala', c-q*.17, c+q*.12, .13, BLK, 20)
for l in bpy.data.lights:
    if l.name.startswith('sinar'): l.spot_size = math.radians(5.5); l.spot_blend = .35; l.shadow_soft_size = .05
bulb = rod('bulb', (0, 28.45, 1.36), (0, 28.44, 1.36), .05, mat('bulb', emit=((1, .97, .92), 260.)), 16); bulb.lightgroup = 'b'
# --- papan nama: huruf LED tergantung di belakang orang. NAMA=... FON=....ttf
import os
NAME, FONT = os.environ.get('NAMA', ''), os.environ.get('FON', '')
if NAME:
    fnt = bpy.data.fonts.load(FONT); YN, ZB, CAP, LW, PITCH, GAP = 7.15, 2.16, 1.42, .80, .90, .62; h2 = len(NAME)//2
    BODY = mat('body', (.05, .048, .05), .32, .9); LIP = mat('lip', (.42, .33, .2), .25, 1.)
    def letter(ch, **k):
        c = bpy.data.curves.new('h', 'FONT'); c.body = ch; c.font = fnt; c.resolution_u = 8
        for a_, v_ in k.items(): setattr(c, a_, v_)
        o = bpy.data.objects.new('h', c); S.collection.objects.link(o); return o
    for i, ch in enumerate(NAME):
        x0 = GAP+PITCH*(i-h2) if i >= h2 else -GAP-PITCH*(h2-i)+(PITCH-LW)
        p0 = letter(ch); bpy.context.view_layer.update(); bb = [Vector(v) for v in p0.bound_box]; lx, hx = min(v.x for v in bb), max(v.x for v in bb); ly, hy = min(v.y for v in bb), max(v.y for v in bb); bpy.data.objects.remove(p0)
        sy = CAP/(hy-ly); sx = LW/(hx-lx); e = 1/sy
        face = mat(f'nf{i}', (.055, .05, .05), .28, emit=((1, 1, 1), .22)); tube = mat(f'nt{i}', (.8, .8, .8), .4, emit=((1, 1, 1), 16.))
        parts = [(letter(ch, extrude=.10*e, bevel_depth=.012*e, bevel_resolution=2), BODY, .10, None), (letter(ch, extrude=.012*e, offset=-.030*e), face, -.022, f'n{i}'),
                 (letter(ch, fill_mode='NONE', bevel_depth=.0135*e, bevel_resolution=4, offset=-.052*e), tube, -.052, f'n{i}'), (letter(ch, fill_mode='NONE', bevel_depth=.012*e, bevel_resolution=2, offset=.004*e), LIP, -.012, None)]
        for o, m, dy, g in parts:
            o.data.materials.append(m); o.scale = (sx, sy, sy); o.rotation_euler = (math.pi/2, 0, 0); o.location = (x0-lx*sx, YN+dy, ZB-ly*sy)
            if g: o.lightgroup = g
        for q in (.2, .8): rod('gantung', (x0+LW*q, YN+.1, ZB+CAP-.12), (x0+LW*q, YN+.1, 7.3), .006, STEEL, 6)
    for z in (ZB+CAP*.30, ZB+CAP*.74):                                  # rel penyokong di belakang huruf
        for sx_ in (-1, 1): rod('rel', (sx_*(GAP-.05), YN+.24, z), (sx_*(GAP+PITCH*h2), YN+.24, z), .022, STEEL, 10)
    truss((-5.2, YN+.1, 7.4), (5.2, YN+.1, 7.4), STEEL)
# --- kamera 27.7 mm, ketinggian dada, anjakan ufuk
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
co.location = (0, 0, 1.3); co.rotation_euler = (math.pi/2, 0, 0); cam.sensor_width = 36; cam.lens = float(os.environ.get('LENSA', 27.7))/1.06; cam.shift_y = (float(os.environ.get('UFUK', .55))-.5)*1080/1920/1.06
cam.dof.use_dof = True; cam.dof.focus_distance = 3.6; cam.dof.aperture_fstop = 2.0; cam.dof.aperture_blades = 9; cam.clip_end = 100

S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = SPP; C.use_adaptive_sampling = False; C.max_bounces = 5; C.diffuse_bounces = 2; C.glossy_bounces = 3; C.volume_bounces = 0; C.transparent_max_bounces = 8
C.caustics_reflective = C.caustics_refractive = False; C.sample_clamp_indirect = 8.; C.use_denoising = False; C.use_light_tree = True
TEGAK = bool(os.environ.get('TEGAK'))                                         # TEGAK=1: bingkai menegak 9:16
if TEGAK: cam.shift_y = (float(os.environ.get('UFUK', .52))-.5)/1.06
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = *((1146, 2036) if TEGAK else (2036, 1146)), PCT; S.render.use_persistent_data = True; S.render.threads_mode = 'AUTO'
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
S.view_settings.view_transform = 'Raw' if 'Raw' in [v.name for v in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] else S.view_settings.view_transform

def volume(name, lo, hi):
    o = box(name, [(p+q)/2 for p, q in zip(lo, hi)], [q-p for p, q in zip(lo, hi)], None, 0); m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes.clear(); o.data.materials.clear(); o.data.materials.append(m); return o, m.node_tree
im = S.render.image_settings
if MODE == 'base':
    o, t = volume('haze', (-11, 1, .01), (11, 30.5, 8.5)); v = t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = .010; v.inputs['Anisotropy'].default_value = .35; v.inputs['Color'].default_value = (.9, .93, 1, 1)
    q = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs[0], q.inputs['Volume'])
    VL = S.view_layers[0]
    for a in range(8):
        for sd in 'LR': VL.lightgroups.add(name=f'g{a}{sd}')
    for i in range(len(NAME)): VL.lightgroups.add(name=f'n{i}')
    for i in range(len(BEAM)): VL.lightgroups.add(name=f's{i}')
    VL.lightgroups.add(name='w'); VL.lightgroups.add(name='h'); VL.lightgroups.add(name='b'); VL.use_pass_z = True; VL.cycles.denoising_store_passes = True
    im.media_type = 'MULTI_LAYER_IMAGE' if hasattr(im, 'media_type') else None; im.file_format = 'OPEN_EXR_MULTILAYER'; im.color_depth = '16'; S.render.filepath = OUT; bpy.ops.render.render(write_still=True)
else:
    import numpy as np
    D = np.load(A[4]); FR = [int(x) for x in A[5].split(',')]
    for ob in S.objects:
        if ob.type == 'MESH': ob.is_holdout = True
        if ob.name.startswith('sinar'): ob.hide_render = True
        if ob.name.startswith('wash'): ob.visible_volume_scatter = False      # elak tompok putih dalam kabus
    DEPAN = bool(os.environ.get('DEPAN'))                                     # DEPAN=1: kabus di hadapan orang
    o, t = volume('fog', (-4, 1.5, .012), (4, 4.2, 1.1)) if DEPAN else volume('fog', (-10.5, 5.2, .012), (10.5, 29, 1.7)); N = t.nodes; K = t.links.new; o.is_holdout = False
    g = nd('ShaderNodeNewGeometry'); mp = nd('ShaderNodeMapping'); K(g.outputs['Position'], mp.inputs['Vector'])
    wp = nd('ShaderNodeTexNoise', noise_dimensions='4D', _Scale=.55, _Detail=2.); K(mp.outputs[0], wp.inputs['Vector'])
    ad = nd('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); ad.inputs[1].default_value = (1.3, 1.3, .7); K(wp.outputs['Color'], ad.inputs[0]); K(mp.outputs[0], ad.inputs[2])
    ns = nd('ShaderNodeTexNoise', noise_dimensions='4D', _Scale=.85, _Detail=6., _Roughness=.56); K(ad.outputs[0], ns.inputs['Vector'])
    sp = nd('ShaderNodeSeparateXYZ'); K(g.outputs['Position'], sp.inputs[0])
    def M(op, a_, b_=None, c_=None):
        n = nd('ShaderNodeMath', operation=op)
        for i, x in enumerate((a_, b_, c_)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: K(x, n.inputs[i])
        return n.outputs[0]
    thr = M('MULTIPLY_ADD', sp.outputs['Z'], .42, .33) if DEPAN else M('MULTIPLY_ADD', sp.outputs['Z'], .30, .40)                      # makin tinggi makin jarang
    den = M('MULTIPLY', M('MAXIMUM', M('SUBTRACT', ns.outputs[0], thr), 0.), 9.0)
    front = nd('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); front.inputs[1].default_value, front.inputs[2].default_value = (1.5, 2.3) if DEPAN else (5.4, 9.); K(sp.outputs['Y'], front.inputs[0]); den = M('MULTIPLY', den, front.outputs[0])
    v = nd('ShaderNodeVolumePrincipled', _Anisotropy=.25); v.inputs['Color'].default_value = (.93, .95, 1, 1); K(den, v.inputs['Density']); q = nd('ShaderNodeOutputMaterial'); K(v.outputs[0], q.inputs['Volume'])
    S.render.film_transparent = True; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.denoising_prefilter = 'FAST'; cam.dof.use_dof = False; C.max_bounces = 1; C.volume_biased = True if hasattr(C, 'volume_biased') else None
    if hasattr(C, 'volume_step_rate'): C.volume_step_rate = 2.
    im.file_format = 'OPEN_EXR'; im.color_mode = 'RGBA'; im.color_depth = '16'
    for f in FR:
        for (a, sd), m in EM.items(): m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*[float(x) for x in D[f-1, a, 'LR'.index(sd)]], 1)
        s_ = (f-1)/24.; mp.inputs['Location'].default_value = (-.16*s_, .10*s_, -.03*s_); ns.inputs['W'].default_value = 3+.075*s_; wp.inputs['W'].default_value = 1+.06*s_
        S.render.filepath = f'{OUT}/{f:03d}.exr'; bpy.ops.render.render(write_still=True)
