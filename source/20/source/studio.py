"""Build and photograph the Contour desk lamp from geometry. Run with Blender 4.5 LTS.
Dimensions are in centimetres. No linked libraries, HDRIs, or external textures.
"""
import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector, Quaternion, Matrix

PI = math.pi
TAU = 2 * PI
sin, cos, rad = math.sin, math.cos, math.radians
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
V = Vector
ROOT = Path(__file__).resolve().parents[1]
args = argparse.ArgumentParser()
args.add_argument("shots", nargs="+")
args.add_argument("--width", type=int)
args.add_argument("--samples", type=int)
args.add_argument("--out", default=str(ROOT / ".work/test"))
args.add_argument("--save", action="store_true")
args.add_argument("--png", action="store_true")
opt = args.parse_args(sys.argv[sys.argv.index("--") + 1:])
out = Path(opt.out).resolve()
out.mkdir(parents=True, exist_ok=True)

def rgb(hexcolor):
    if not isinstance(hexcolor, str):
        return tuple(hexcolor)
    def linear(c):
        v = c / 255
        return v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(linear(int(hexcolor[i:i+2], 16)) for i in (0, 2, 4))

def mat(name, color, rough=.39, metal=0, *, coat=0, texture=0, scale=70, emit=0, emission=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    shader = nodes.get("Principled BSDF")
    def setval(k, value):
        shader.inputs[k].default_value = value
    setval("Base Color", (*rgb(color), 1))
    setval("Roughness", rough)
    setval("Metallic", metal)
    setval("Coat Weight", coat)
    setval("Coat Roughness", .24)
    if emit:
        setval("Emission Color", (*rgb(emission or color), 1))
        setval("Emission Strength", emit)
    if texture:
        coord = nodes.new("ShaderNodeTexCoord")
        tex = nodes.new("ShaderNodeTexNoise")
        links.new(coord.outputs["Object"], tex.inputs["Vector"])
        tex.inputs["Scale"].default_value = scale
        tex.inputs["Detail"].default_value = 2.0
        tex.inputs["Roughness"].default_value = .5
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = texture
        bump.inputs["Strength"].default_value = .23
        links.new(tex.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return m

def setup(finish, lit=False):
    global scene, body, edge, steel, chrome, gasket, wire, silver, inside, diffuser, ground
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = opt.samples or 36
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = .017
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 7
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.cycles.sample_clamp_indirect = 4
    scene.cycles.seed = 957
    scene.render.image_settings.file_format = 'PNG' if opt.png else 'WEBP'
    scene.render.image_settings.quality = 95
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False
    scene.render.dither_intensity = 1.2
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes['Background']
    sky.inputs[0].default_value = (*rgb("ECF2FF"), 1)
    sky.inputs[1].default_value = .018 if lit else .085
    color = {"cobalt":"082FA8", "poppy":"E33507"}[finish]
    body = mat("Powder coat", color, .265, .34, coat=.225, texture=.004, scale=37)
    edge = mat("Anodized collar", color, .23, .42, texture=.001, scale=37)
    steel = mat("Brushed stainless", "BFC1C3", .32, .9, texture=.003, scale=42)
    chrome = mat("Polished edge", "D6D8DA", .135, .97)
    gasket = mat("Graphite", "16171C", .5, .06, texture=.003)
    wire = mat("Fabric cable", "24262C", .58, 0, texture=.018, scale=37)
    silver = mat("Satin nickel", "CDCDD0", .32, .76)
    inside = mat("Liner", "FAF3DF", .32, .11)
    diffuser = mat("Opal lens", "FFF5DD" if lit else "F6F1E7", .36, emit=4.0 if lit else 0, emission="FFE8C1")
    ground = mat("Background", "D7D6D4", .66, 0, texture=.001, scale=15)

def obj(name, data):
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    return ob

def finish_obj(o, material, bevel=0, smooth=True):
    if material is not None:
        o.data.materials.append(material)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    if bevel:
        m = o.modifiers.new("Edge radii", 'BEVEL')
        m.width = bevel
        m.segments = 5 if bevel < .06 else 9
        m.limit_method = 'ANGLE'
        m.harden_normals = True
        normal = o.modifiers.new("Face normals", 'WEIGHTED_NORMAL')
        normal.keep_sharp = True
    return o

def cylinder(name, center, r, length, material, axis=Z, bevel=.025, n=96):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=length, location=center)
    o = bpy.context.object
    o.name = name
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Z.rotation_difference(V(axis).normalized())
    return finish_obj(o, material, min(bevel, length*.45, r*.42))

def rod(name, a, b, r, material, bevel=.025, n=96):
    a, b = V(a), V(b)
    return cylinder(name, (a+b)*.5, r, (a-b).length, material, b-a, bevel, n)

def box(name, center, dims, material, bevel=.04, rotation=None):
    x, y, z = [s/2 for s in dims]
    points = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),
              (-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    faces = [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    o = obj(name, mesh)
    o.location = center
    if rotation:
        o.rotation_mode = 'QUATERNION'
        o.rotation_quaternion = rotation
    return finish_obj(o, material, bevel)

def ring(name, position, axis, major, minor, material):
    bpy.ops.mesh.primitive_torus_add(location=position, major_radius=major, minor_radius=minor,
                                    major_segments=144, minor_segments=16)
    o = bpy.context.object
    o.name = name
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Z.rotation_difference(V(axis).normalized())
    return finish_obj(o, material)

def path(name, points, r, material, cyclic=False):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 28
    curve.bevel_depth = r
    curve.bevel_resolution = 5
    curve.use_fill_caps = True
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    spline.use_cyclic_u = cyclic
    for b, pt in zip(spline.bezier_points, points):
        b.co = pt
        b.handle_left_type = 'AUTO'
        b.handle_right_type = 'AUTO'
    o = obj(name, curve)
    o.data.materials.append(material)
    return o

def lathe(name, center, axis, profile, materials, n=192):
    """Each ring (radius,z,material index for interval above). Trace bottom to top."""
    pts, faces, slots = [], [], []
    for i,(r,z,s) in enumerate(profile):
        for j in range(n):
            a = j*TAU/n
            pts.append((r*cos(a), r*sin(a), z))
        if i:
            j0 = (i-1)*n
            for j in range(n):
                jn = (j+1)%n
                faces.append((j0+j, j0+jn, j0+jn+n, j0+j+n))
                slots.append(profile[i-1][2])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(pts, [], faces)
    for material in materials:
        mesh.materials.append(material)
    for p,s in zip(mesh.polygons,slots):
        p.material_index = s
        p.use_smooth = True
    o = obj(name, mesh)
    o.location = center
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Z.rotation_difference(V(axis).normalized())
    return o

def area(name, pos, target, strength, size, short=None, color="FFFFFF", shape='RECTANGLE'):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = strength
    data.shape = shape
    data.size = size
    if short:
        data.size_y = short
    data.color = rgb(color)
    o = obj(name, data)
    o.location = pos
    o.rotation_euler = (V(target) - V(pos)).to_track_quat('-Z','Y').to_euler()
    return o

def camera(target, width, aspect, az=-10, el=12, dist=215, shift=0, pixels=1536, aperture=None):
    data = bpy.data.cameras.new("Camera")
    o = obj("Camera", data)
    a, e = rad(az), rad(el)
    o.location = V(target) + V((sin(a)*cos(e), -cos(a)*cos(e), sin(e))) * dist
    o.rotation_euler = (V(target)-o.location).to_track_quat('-Z', 'Y').to_euler()
    data.lens = 36*dist/width
    data.sensor_fit = 'HORIZONTAL'
    data.shift_x = shift
    data.clip_start = .1
    data.clip_end = 5000
    if aperture:
        data.dof.use_dof = True
        data.dof.focus_distance = dist
        data.dof.aperture_fstop = aperture/10
        data.dof.aperture_blades = 9
    scene.camera = o
    scene.render.resolution_x = opt.width or pixels
    scene.render.resolution_y = int(round(scene.render.resolution_x/aspect))
    return o

def studio(lit=False):
    k = .072 if lit else 1
    area("Daylight", (-102,-92,148), (-6,0,23), 365000*k, 45, 62, "FFFEFA")
    area("Tall card", (105,-18,54), (1,0,24), 26000*k, 15, 110, "DFEAFF")
    area("Bounce", (-13,53,92), (-7,0,20), 32000*k, 88, 18, "FFFFFF")
    area("Vertical strip", (-23,-110,70), (-6,0,19), 33700*k, 19, 86, "FDFEFF")

    if lit:
        area("Evening fill", (47,-18,99),(0,0,25), 8900, 40,79, "BBD0FF")
        area("Back rim", (-81,47,59),(-14,0,26), 9550, 44,49, "DAE7FF")

def surface(zoffset=0):
    pts, faces = [], []
    rows = [(-600,0),(41,0)] + [(41+42*sin(t*PI/96), 42-42*cos(t*PI/96)) for t in range(1,49)] + [(83,650)]
    for i,(y,z) in enumerate(rows):
        pts.extend([(-650,y,z),(650,y,z)])
        if i:
            n = i*2
            faces.append((n-2,n-1,n+1,n))
    mesh = bpy.data.meshes.new('Sweep')
    mesh.from_pydata(pts, [], faces)
    finish_obj(obj('Sweep',mesh),ground).location.z=zoffset

def base():
    cylinder("Rubber foot", (0,0,.144), 8.54,.29,gasket,bevel=.1,n=192)
    cylinder("Rolled base", (0,0,1.22), 9,2.05,body,bevel=.38,n=192)
    cylinder("Bearing gasket", (0,0,2.245),1.52,.12,gasket,bevel=.03)
    cylinder("Bearing cover", (0,0,2.46),1.49,.36,edge,bevel=.1)
    cylinder("Gimbal stem", (0,0,3.75),1.22,2.35,body,bevel=.12)
    ring("Spindle", (0,0,2.77),Z,1.218,.026,chrome)
    v = V((.952,.304,0))
    cable = v*9 + Z*1.12
    rod("Cord anchor", cable-v*.25, cable+v*.76, .36, gasket, .055)
    for i in range(3):
        rod("Gland", cable+v*(.72+i*.15), cable+v*(.79+i*.15), .302, gasket, .02)
    path("Power cord",[cable, cable+v*1.4, (11.3,3.44,.36), (15.3,3.22,.191),
        (20.4,.23,.19), (23.4,-3.4,.195), (30,-6.3,.2), (50,-2,.23), (90,8,.22)], .195, wire)


def wood():
    # Straight-grain natural ash. Anisotropic noise in world units stays continuous.
    m = mat("Ash", "DAB685",.43,texture=.003,scale=24)
    nodes, links = m.node_tree.nodes, m.node_tree.links
    coord = nodes.new("ShaderNodeTexCoord")
    scale = nodes.new("ShaderNodeVectorMath")
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(.12,2,3.2)
    links.new(coord.outputs["Object"],scale.inputs[0])
    wave = nodes.new("ShaderNodeTexNoise")
    links.new(scale.outputs[0],wave.inputs["Vector"])
    wave.inputs["Scale"].default_value=2.1
    wave.inputs["Detail"].default_value=4
    wave.inputs["Roughness"].default_value=.51
    wave.inputs["Distortion"].default_value=.45
    ramp = nodes.new("ShaderNodeValToRGB")
    a,b = ramp.color_ramp.elements
    a.position,a.color=.205,(*rgb("A57547"),1)
    b.position,b.color=.79,(*rgb("EFCCA0"),1)
    links.new(wave.outputs["Fac"],ramp.inputs[0])
    links.new(ramp.outputs[0],nodes.get("Principled BSDF").inputs["Base Color"])
    return m

def clamp():
    # Edge at x=2.8. A padded C-bracket and a 30 mm desk in the preview.
    box("Desk pad", (0,0,.116),(5.65,5.31,.24),gasket,.056)
    box("Plate", (.43,0,.86),(7.02,5.54,1.35), body,.29)
    box("Vertical bracket", (3.37,0,-2.49),(1.14,5.54,8.04),body,.31)
    box("Lower bracket", (.69,0,-6.48),(6.5,5.54,1.13), body,.36)
    cylinder("Seat",(0,0,1.802),1.68,.841,body,bevel=.157)
    cylinder("Clamp seal",(0,0,2.254),1.5,.161,gasket,bevel=.03)
    cylinder("Bearing cover",(0,0,2.482),1.49,.36,edge,bevel=.11)
    cylinder("Gimbal stem",(0,0,3.75),1.22,2.35,body,bevel=.12)
    ring("Spindle",(0,0,2.77),Z,1.218,.026,chrome)
    cylinder("Felt",(0,0,-3.08),2.12,.16,gasket,bevel=.062)
    cylinder("Clamp shoe",(0,0,-3.34),2.082,.39,steel,bevel=.127)
    cylinder("Bottom boss",(0,0,-6.6),1.41,1.81,edge,bevel=.168)
    cylinder("Screw",(0,0,-7.2),.632,7.75,steel,bevel=.113)
    for i in range(37):
        ring("Thread",(0,0,-3.64-.198*i),Z,.622,.081,chrome)
    cylinder("Grip seat",(0,0,-10.99),1.15,1.04,gasket,bevel=.25)
    cylinder("Clamp knob",(0,0,-11.86),2.23,1.55,body,bevel=.31)
    for i in range(48):
        a = i*TAU/48
        cylinder("Grip rib",(2.19*cos(a),2.19*sin(a),-11.86),.071,.917,body,bevel=.032,n=12)
    rod("Cord anchor",(3.61,0,.79),(4.56,0,.79),.36,gasket,.055)
    path("Power cord", [(4.33,0,.79),(5.69,0,.79),(7.63,.52,-.59),(8.11,1,-3.2),
            (7.12,1.34,-10),(7.26,1.6,-19.9),(10,1.9,-60)],.195,wire)

def ledge(mount, timber=True):
    edge_x = 2.799 if mount=='clamp' else 13.2
    material = wood() if timber else mat("Stone", "C1BFBC",.49,texture=.012,scale=8)
    box("Desktop", (edge_x-74,2,-1.5),(148,43,3),material,.192)

def turn_mount(degrees, group):
    rot = Matrix.Rotation(rad(degrees),4,'Z')
    bpy.context.view_layer.update()
    for piece in group:
        piece.matrix_world = rot @ piece.matrix_world

def pivot(p, r, spin):
    # Two shells separated by a narrow black friction washer. Socket caps face outward.
    cylinder("Pivot", p, r-.12,2.65, gasket,Y, .1)
    for s in (-1,1):
        a = s*Y
        cylinder("Pivot cheek",p+a*.723, r,1.38, body, a, .16)
        cylinder("Seal",p+a*1.403, r*.668,.105, gasket, a, .038)
        cylinder("Bushing",p+a*1.485, r*.635,.15, chrome, a, .05)
        cylinder("Retainer",p+a*1.57, r*.585,.108, steel, a, .036)
        cylinder("Cap",p+a*1.637,r*.389,.106, silver, a,.042)
        hexpart = cylinder("Hex rim",p+a*1.692,r*.185,.024,chrome,a,.005,n=6)
        hexpart.rotation_quaternion = Quaternion(a,spin) @ hexpart.rotation_quaternion
        socket = cylinder("Hex drive",p+a*1.706,r*.166,.017,gasket,a,.005,n=6)
        socket.rotation_quaternion = Quaternion(a,spin) @ socket.rotation_quaternion

def shade(head, down, lit):
    up = -down
    # Spun bell with a folded lip. The formed radius is 10.3 cm.
    rings = [(9.05,-13.92,0),(9.1,-13.99,0),(9.18,-13.98,0),(9.21,-13.91,0),
             (9.2,-13.83,0),(9.17,-13.75,0),(5.42,-5.64,0),(5.21,-5.26,0),
             (4.96,-4.95,0),(4.65,-4.68,0),(4.3,-4.46,0),(3.95,-4.32,0),(3.58,-4.22,0),
             (3.17,-4.18,0),(.1,-4.18,0),(.1,-4.33,1),(3.1,-4.33,1),(3.58,-4.38,1),
             (4.23,-4.58,1),(4.82,-5.05,1),(5.23,-5.7,1),(8.98,-13.79,1),(9.05,-13.92,0)]
    lathe("Spun shade", head, up, [(r*1.117,(z+4.18)*1.10-4.18,i) for r,z,i in rings], [body, inside])
    cylinder("Diffuser",head+down*13.57, 9.45,.28,diffuser, up, .095,n=192)
    ring("Lens bead",head+down*13.74,up,9.54,.092,inside)
    rod("Neck",head+down*1.21,head+down*4.19, 1.463,body,.12)
    rod("Switch body",head+up*.99,head+up*2.44, 1.295,body,.1)
    rod("Neck washer",head+down*2.44,head+down*2.59,1.484,chrome,.05)
    rod("Collar", head+down*3.79, head+down*4.22, 2.045, edge,.115)
    rod("Cap gasket",head+up*2.42, head+up*2.54, 1.03,gasket)
    rod("Button", head+up*2.54,head+up*3.08,1.02,steel,.14)
    if lit:
        c = head+down*14.15
        area("Working light", c, c+down*15, 7950,15, color="FFD198",shape="DISK")

def lamp(long_arm=False, mount="base", lit=False, pose=0, mount_rotation=0):
    # Nominal size measures the upper arm between its two pivot centres.
    p = V((0,0,5.57))
    lower = rad(59+pose)
    upper = rad(21.5-pose*.5)
    d1 = V((cos(lower),0,sin(lower)))
    d2 = V((-cos(upper),0,sin(upper)))
    e = p + d1*32.5
    h = e + d2*(50 if long_arm else 35)
    if mount=="base":
        base()
    else:
        before=set(scene.objects)
        clamp()
        turn_mount(mount_rotation,set(scene.objects)-before)
    sep = V((-d1.z,0,d1.x))*1.083
    for s in (-1,1):
        a,b = p+sep*s,e+sep*s
        rod("Twin stay",a+d1*.72,b-d1*.75,.544,body)
        for c,d in [(a,d1),(b,-d1)]:
            rod("Stay ferrule", c+d*1.17,c+d*2.72,.632,edge,.08)
            rod("Ferrule line", c+d*2.61,c+d*2.69,.611,body,.025)
    rod("Upper arm",e+d2*1.3,h-d2*.73,.875,body,.09)
    # The flexible lead follows the outside radius of the folding arm.
    normal = V((d2.z,0,-d2.x))
    entry = e + d2*4.7 + normal*.78 + Y*.29
    exit = e - d1*4.02 - sep*1.35 + Y*.18
    path("Flex", [entry, entry+normal*1.14, e+V((-1.45,.4,4.23)), e+V((2.91,.45,3.4)), e+V((4.15,.48,.74)), e+V((1.95,.32,-2.95)), exit-sep*1.09, exit],.184,wire)
    rod("Gland",entry,entry+normal*.56,.283,gasket,.06)
    rod("Gland",exit,exit-sep*.51,.269,gasket,.06)
    for c in [6.33, 26.17]:
        box("Stay block",p+d1*c,(2.2,1.32,.82),body,.125,Z.rotation_difference(d1))
        cylinder("Bearing pin",p+d1*c,.264,1.51,chrome,Y,.035)
    # Precision counterbalance spring
    start = p+d1*6.65
    coil = bpy.data.curves.new("Coil",'CURVE')
    coil.dimensions = '3D'
    coil.bevel_depth = .061
    coil.bevel_resolution = 3
    spline = coil.splines.new('POLY')
    turns = 38
    total = turns*19
    spline.points.add(total)
    for i,point in enumerate(spline.points):
        t = i/total
        a = TAU*turns*t
        point.co = (*(start+d1*(6.5*t)+.433*(sep*cos(a)+Y*sin(a))),1)
    spring = obj('Spring',coil)
    spring.data.materials.append(steel)
    rod("Damper",start,start+d1*19.25,.222,chrome)
    rod("Stop",start+d1*6.48,start+d1*6.79,.488,edge,.042)
    for c,d in [(e,d2),(h,-d2)]:
        rod("Arm sleeve",c+d*.99,c+d*3.04,.975,body,.1)
        rod("Seam",c+d*3.04,c+d*3.09,.805,gasket,.02)
    pivot(p,1.98,rad(13))
    pivot(e,2.047,rad(24))
    down = V((-.475, -.295, -.839)).normalized()
    shade(h,down,lit)
    pivot(h,1.75,rad(5))
    return p,e,h

def notebook():
    cover = mat("Cover cloth","C7C5BC",.77,texture=.012,scale=27)
    pages = mat("Uncoated paper","F9F4E5",.8,texture=.008)
    dark = mat("Binding","C9C5BA",.67)
    ink = mat("Pencil", "29282D",.37,.12)
    maple = mat("Cedar", "DAB78F",.55)
    rot = Quaternion(Z, rad(-22))
    pos = V((-23.8, 2.75, 0))
    def pt(x,y,z): return pos + rot @ V((x,y,z))
    def add(name,ctr,dim,m,bevel=.04):
        return box(name,pt(*ctr),dim,m,bevel,rot)
    add("Front board", (0,0,1.42),(14.8,21,.19),cover,.075)
    add("Back board", (0,0,.105),(14.8,21,.19),cover,.075)
    add("Spine",(-7.29,0,.75),(.33,20.995,1.47),cover,.14)
    add("Paper",(-.08,0,.765),(14.47,20.62,1.156),pages)
    for z in (.285,.65,.806,1.18,1.23):
        add("Fold",(-.08,0,z),(14.47,20.626,.011),dark,.002)
    add("Endpaper",(-.1,0,1.305),(14.54,20.68,.055),dark,.024)
    a,b = pt(-3.65,-6.15,1.87),pt(2.86,6.12,1.87)
    d = (b-a).normalized()
    rod("Graphite pencil",a,b,.36,ink,.024,n=6)
    rod("Silver end",b,b+d*.39,.353,steel,.025)
    rod("Cap",b+d*.39,b+d*.72,.34,ink,.07)
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.062,radius2=.353,depth=1.48,
                                    location=a-d*.74)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Z.rotation_difference(d)
    finish_obj(o,maple)
    rod("Graphite",a-d*1.48,a-d*1.73,.064,ink,.03)


def book(centre, size, angle, cover, paper, baseline=0, label=0):
    """Cloth-bound volume with a rounded binding and unprinted page block."""
    x,y = centre
    w,d,h = size
    q=Quaternion(Z,rad(angle))
    def at(dx,dy,dz):
        return V((x,y,baseline))+q@V((dx,dy,dz))
    def rect(name,a,b,m,bevel=.035):
        return box(name,at(*a),b,m,bevel,q)
    rect("Paper block",(0,0,h/2),(w-.44,d-.41,h-.25),paper,.055)
    for t in (.08,h-.08):
        rect("Book cover",(0,0,t),(w,d,.164),cover,.06)
    rect("Binding",(0,-d*.5+.125,h/2),(w,.256,h),cover,.116)
    # A small printed geometric device and a set of foil rules on the spine.
    if label:
        rod("Printer mark",at(-w*.395,-d*.5-.003,h/2),at(-w*.395,-d*.5-.021,h/2),.206,paper,.012,n=40)
        for dx in (.358,.38):
            rect("Foil on book",(w*dx,-d*.5-.011,h*.5),(.075,.022,h*.8),paper,.003)
    return h+baseline+.001

def cup(position):
    glaze = mat('Porcelain','E3DED0',.295,coat=.18,texture=.002)
    shadow = mat('Interior','CCC3AF',.44)
    graphite = mat('Graphite','33322F',.48)
    timber = mat('Pencil wood','BE8C55',.53)
    cup_at = V(position)
    lathe("Pencil jar",cup_at,Z,[(.02,.08,0),(3.24,.08,0),(3.45,.13,0),
      (3.55,.21,0),(3.57,.33,0),(3.78,9.75,0),(3.73,9.87,0),(3.61,9.9,0),(3.52,9.85,1),
      (3.49,9.76,1),(3.24,.47,1),(.02,.47,0)], [glaze,shadow])
    for i,(xx,yy,ht) in enumerate(((4,.5,18.4),(-3,-.5,18.7),(1,2.82,16.8),
                    (-3.82,3.9,16.7),(-.13,-3,15.82),(1.84,1,20.64))):
        a = cup_at + V((-.34*xx,-.28*yy,.5))
        b = cup_at + V((xx,yy,ht))
        u = (b-a).normalized()
        rod("Pencil",a,b,.387,graphite if i%3!=1 else timber,.03,n=6)
        if i%2:
            rod("Ferrule",b,b+u*1.1,.38,chrome,.04,n=64)
            rod("Rubber end",b+u*1.1,b+u*1.7,.37,shadow,.08,n=32)
        else:
            bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.381,radius2=.049,depth=1.63,location=b+u*.799)
            o = bpy.context.object
            o.rotation_mode='QUATERNION'
            o.rotation_quaternion=Z.rotation_difference(u)
            finish_obj(o,timber)
            rod("Graphite",b+u*1.54,b+u*1.83,.062,graphite,.018)

def sketchbook():
    paper = mat("Off white drawing paper","F5F2E9",.79,texture=.005)
    boards = mat("Binding board","5A5751",.65,texture=.01)
    pencil = mat("Lead","63605D",.57)
    rule = mat("Graduations","353C41",.47)
    brass = mat("Solid brass","BDA363",.34,.73)
    q = Quaternion(Z,rad(-11))
    orig = V((-28.75,-10.8,0))
    def at(x,y,z): return orig+q@V((x,y,z))
    def add(name,x,y,z,dim,m,b=.025): return box(name,at(x,y,z),dim,m,b,q)
    add("Sketchbook",0,0,.135,(29.8,21.25,.24),boards,.11)
    for s in (-1,1):
        add("Page",s*7.35,0,.534,(14.48,20.95,.61),paper,.145)
        add("Page",s*7.35,0,.846,(14.52,20.97,.035),paper,.01)
    for i in range(5):
        r = 2.8 + i*.292
        points=[at(7.28+cos(rad(a))*r,2.8+sin(rad(a))*r,.875) for a in range(32,332,8)]
        path("Concentric drawing",points,.018,pencil)
    for i in range(4):
        add("Study line",5.53,-3.5-.482*i,.877,(4.32-1.14*(i%2),.028,.009),pencil,.002)
    for x,y in [(-5,3),(-10,-1),(-6,0),(-8,1)]:
        r=2.76
        path("Study curve",[at(x+cos(rad(a))*r,y+sin(rad(a))*r,.878) for a in range(7,184,8)],.015,pencil)
    q2 = q @ Quaternion(Z,rad(31))
    origin = at(-6.5,-6,.96)
    box("Ruler",origin,(16,1.7,.146),brass,.058,q2)
    for i in range(61):
        dx=-7.5+i*.25
        box("Ticks",origin+q2@V((dx,.65,.076)),(.02,.24 if i%4 else .52,.009),rule,.002,q2)
    rod("Drafting pen",at(2.1,-7.5,1.2),at(14,-3.9,1.2),.347,gasket,.049,n=32)
    rod("Clip",at(11,-4.8,1.2),at(11.5,-4.65,1.2),.362,steel,.033)
    rod("Nib",at(1.42,-7.7,1.2),at(2.1,-7.5,1.2),.1,chrome,.03)

def room():
    # Natural daylight enters through an opening with a slim central mullion.
    oak=wood()
    wall=mat("Limewash","D4CEC0",.87,texture=.044,scale=5)
    paper=mat("Ivory stock","F3EEDE",.75,texture=.011)
    ink=mat("Ink blue","202635",.57,texture=.006)
    bark=mat("Canvas","A39479",.64,texture=.01)
    chalk=mat("Parchment","E9E5DA",.69,texture=.004)
    clay=mat("Terra cotta","A4482A",.72,texture=.004)
    black=mat("Window frame","171815",.54)
    box("Desk",(-10,-8,-1.44),(165,80,2.88),oak,.26)
    box("Apron",(-10,-14,-9),(161.4,66,15.27),oak,.29)
    box("Plaster wall",(0,34.3,80),(720,2,350),wall,.01)
    box("Window reveal",(-168,-52,92),(6,190,225),wall,.03)
    # Slender shadows break the wall without adding props to the working area.
    for x in (-95,-42,5):
        box("Window frame",(x,-65,119),(3.5,6,305),black,.15)
    for z in (15,87,145):
        box("Window rail",(-10,-56,z),(380,4,3.9),black,.09)
    for o in scene.objects:
        if o.name.startswith('Window'):
            o.visible_camera=False
    top=0
    for angle,xy,size,m in [
      (1, (32,17.4), (29.4,21.5,3.65), ink),
      (-2,(32.4,17.85),(27.4,20.1,2.15),chalk),
      (3,(31.65,17.5),(28.65,20.7,2.68),bark)]:
        top=book(xy,size,angle,m,paper,top,1)
    cup((-36.2,14.75,0))
    sketchbook()
    # A small print, built from paper and overlapping discs.
    frame_x=-51.35
    box("Dark frame",(frame_x,31.7,47.1),(49,2.36,64),ink,.105)
    box("Mat",(frame_x,30.5,47.1),(47.75,.086,62.74),paper,.015)
    box("Print",(frame_x,30.43,47.1),(39.1,.036,53.7),chalk,.008)
    cylinder("Ink shape",(frame_x,30.4,44.2),15.2,.02,ink,Y,.003)
    cylinder("Paper shape",(frame_x,30.38,44.2),10.43,.02,chalk,Y,.003)
    cylinder("Ink shape",(frame_x,30.36,48.85),6,.02,clay,Y,.003)
    # Sun and diffuse return from the side wall.
    key=bpy.data.lights.new('Long afternoon','SUN')
    key.energy=2.95
    key.angle=rad(2.65)
    key.color=rgb('FFF0D9')
    main=obj('Window light',key)
    main.rotation_euler=V((.81,.85,-.91)).to_track_quat('-Z','Y').to_euler()
    area('Diffuse daylight',(-48,-34,94), (-10,7,13), 35000,68,82,'FFFDF8')
    area('Bounce right',(89,-22,82), (0,0,18), 19500,66,96,'E4F0FF')
    area('Sky fill',(4,-116,130),(0,30,12),47500,111,71,'FFFDF4')
    scene.world.node_tree.nodes['Background'].inputs[1].default_value=.27


def shoot(name):
    series, finish, length, mount, mode = (name.split('-') + ['']*4)[:5]
    finish = finish or 'cobalt'
    mount = mount or 'base'
    lit = mode=='lit' or series in ('lit','evening')
    long_arm = length=='long'
    mount_rotation = -36 if series=='lamp' else 0
    setup(finish,lit)
    if series!='room':
        studio(lit)
    _,e,h = lamp(long_arm,mount,lit,pose=-3.5 if series=='room' else 0,
                 mount_rotation=mount_rotation)
    has_ledge = mount=='clamp' or series=='mount'
    if series!='room':
        surface(-48 if has_ledge else 0)
    if has_ledge:
        before=set(scene.objects)
        ledge(mount, timber=series!='lamp')
        if mount=='clamp':
            turn_mount(mount_rotation,set(scene.objects)-before)
    if series=='room':
        room()
        camera((-8,0,22.4), 88,1.19,-19,16,178, pixels=1860,aperture=7.1)
    elif series in ('mobile','evening'):
        notebook()
        camera((-6.6,0,23.8), 68.5, .565, -10, 12, 213, -.021, pixels=1120)
    elif series in ('hero','lit'):
        notebook()
        camera((-6,0,24.48), 144, 1.48, -10, 12, 213,-.203,pixels=3024)
    elif series=='lamp':
        camera((-11.0,0,21.35), 85, 1, -11, 10, 206, pixels=1600)
    elif series=='mount':
        camera((-.63,0,-1.36 if mount=='clamp' else 3.5),31.8, 1, 23.5,7 if mount=="clamp" else 18,115, pixels=1360)
    elif series=='hinge':
        camera(e+V((-3.75,0,-1.42)), 18,1, 32,17,93,pixels=1536,aperture=4.4)
    elif series=='head':
        camera(h+V((-4,-2,-8.64)), 30.4,1, -25, 3.5,118,pixels=1456,aperture=8)
    else:
        raise RuntimeError('Unknown shot '+series)
    scene.render.filepath = str(out / (name + (".png" if opt.png else ".webp")))
    if opt.save:
        bpy.ops.wm.save_as_mainfile(filepath=str(out / (name + ".blend")))
    bpy.ops.render.render(write_still=True)

for shot in opt.shots:
    shoot(shot)
