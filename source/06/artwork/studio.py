"""Editable Low Sun studio model for Blender 4.5. See NOTES.md for usage.

One Blender unit represents 100 mm. The cover plates sit beside this script.
Open books use the same two-page plates as the static reader.
"""

import argparse
import random
import sys
from math import exp
from math import radians as rad
from pathlib import Path

import bpy
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parent
SPREADS = ROOT.parent / "site" / "assets" / "reader"
OUTPUT = ROOT / "renders"
scene = bpy.context.scene
draft = False
root = None


def reset(name):
    global root
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
    root = bpy.context.object
    root.name = name
    random.seed(2071)


def color(h):
    return tuple(
        ((int(h[i : i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (0, 2, 4)
    ) + (1,)


def connect(nodes, links, a, port, b, key):
    links.new(a.outputs[port], b.inputs[key])


def material(name, c="ffffff", pic=None, grain=0.0, rough=0.67, spec=0.20, linen=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    n = t.nodes
    l = t.links
    bs = n["Principled BSDF"]
    bs.inputs["Base Color"].default_value = color(c)
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Specular IOR Level"].default_value = spec
    coord = n.new("ShaderNodeTexCoord")
    if pic:
        im = n.new("ShaderNodeTexImage")
        im.image = bpy.data.images.load(
            str((SPREADS if pic.startswith("spread-") else ROOT) / pic),
            check_existing=True,
        )
        im.extension = "EXTEND"
        connect(n, l, coord, "UV", im, "Vector")
        connect(n, l, im, "Color", bs, "Base Color")
    if grain > 0:
        noise = n.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 360.0 if not linen else 150
        noise.inputs["Detail"].default_value = 3
        noise.inputs["Roughness"].default_value = 0.65
        connect(n, l, coord, "Object", noise, "Vector")
        bump = n.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = 0.006
        connect(n, l, noise, "Fac", bump, "Height")
        connect(n, l, bump, "Normal", bs, "Normal")
        if linen:
            bs.inputs["Sheen Weight"].default_value = 0.13
            bs.inputs["Sheen Roughness"].default_value = 0.6
    return m


def finish(o, name, mat, bevel=0.0):
    o.name = name
    o.parent = root
    if mat:
        o.data.materials.append(mat)
    if bevel > 0:
        mod = o.modifiers.new("Rolled edge", "BEVEL")
        mod.width = bevel
        mod.segments = 5
        mod.harden_normals = True
        mod = o.modifiers.new("Even lighting", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
    return o


def box(name, mat, xyz, size, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
    o = bpy.context.object
    o.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, name, mat, bevel)


def mesh(name, verts, faces, uvs, mat, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    if uvs:
        layer = data.uv_layers.new()
        for i, loop in enumerate(data.loops):
            layer.data[i].uv = uvs[loop.vertex_index]
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, mat, bevel)


def top_sheet(name, xs, hl, material, height, thick, bevel, uvmap=None):
    verts = []
    faces = []
    uv = []
    for i, x in enumerate(xs):
        z = height(x)
        for j, y in enumerate((-hl, hl)):
            verts.append((x, y, z))
            uv.append(uvmap(x, y) if uvmap else ((x - xs[0]) / (xs[-1] - xs[0]), j))
        if i > 0:
            faces.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    o = mesh(name, verts, faces, uv, material)
    for f in o.data.polygons:
        f.use_smooth = True
    s = o.modifiers.new("Stock", "SOLIDIFY")
    s.thickness = thick
    s.offset = -1
    s.use_rim = True
    if bevel:
        b = o.modifiers.new("Pressed edge", "BEVEL")
        b.width = bevel
        b.segments = 4
        b.harden_normals = True
        b.limit_method = "ANGLE"
        b.angle_limit = rad(48)
        n = o.modifiers.new("Bound normals", "WEIGHTED_NORMAL")
        n.keep_sharp = True
    return o


def closed(hard=False, tex="front.webp"):
    w, l = 2, 2.60
    if hard:
        w += 0.066
        l += 0.070
    mat = material("Ink on stock", pic=tex, grain=0.138, rough=0.74, spec=0.13)
    navy = material("Cloth", "0b2b64", grain=0.25, linen=True)
    red = material("Page ribbon", "dd371d", grain=0.32, linen=True)
    edges = [
        material("Page " + str(i), h)
        for i, h in enumerate(
            [
                "e9e6dc",
                "fffaf1",
                "f7f4eb",
                "e4e2da",
                "e4dcca",
                "f7f4e9",
                "d4cebd",
                "c1bfb7",
            ]
        )
    ]
    blue = material("Endleaf", "183675", grain=0.14)
    b = 0.027 if hard else 0.006
    m = 0.148 if hard else 0.126
    depth = 2 * b + m
    wh = w / 2
    hl = l / 2
    pad = 0.031 if hard else 0.0018
    xlo = -wh + (0.05 if hard else 0.01)
    xhi = wh - pad
    for i in range(64):
        step = m / 64
        matpg = random.choice(edges[:6] if i % 8 else edges[4:])
        if i in [0, 1, 62, 63] and hard:
            matpg = blue
        xt = xhi + random.uniform(-0.0011, 0.0010)
        y1 = 2 * (hl - pad) + random.uniform(-0.0015, 0.002)
        box(
            "Leaf",
            matpg,
            ((xt + xlo) / 2, 0, b + step * (i + 0.5)),
            (xt - xlo, y1, step * 0.998),
            0.00015,
        )
    spine_mat = navy if hard else mat
    box("Back", navy if hard else blue, (0, 0, b / 2), (w, l, b), b * 0.41)
    # The paperback cover folds round the text block.
    t = 0.046 if hard else 0.014
    xv = -wh + t * 0.5
    spine = box(
        "Round spine", spine_mat, (xv, 0, depth / 2), (t, l, depth - 0.0017), t * 0.445
    )
    for loop in spine.data.loops:
        p = spine.data.vertices[loop.vertex_index].co
        spine.data.uv_layers[0].data[loop.index].uv = (0.001, (p.y + hl) / (hl * 2))
    if hard:
        # Sewn endbands and a woven marker.
        for y in [-1.309, 1.309]:
            box(
                "End band",
                red,
                (xlo + 0.002, y, depth / 2),
                (0.036, 0.012, m - 0.006),
                0.0032,
            )
        r = box("Marker", red, (0.245, -1.365, 0.064), (0.057, 0.205, 0.002), 0.00045)
        r.rotation_euler = (rad(18), rad(3), rad(-10))

    def cover_z(x):
        d = x + wh
        curl = 0.004 * exp(-(((d - 0.02) / 0.037) ** 2))
        score = (0.011 if hard else 0.00486) * exp(
            -(((d - (0.095 if hard else 0.072)) / (0.019 if hard else 0.012)) ** 2)
        )
        lift = (0 if hard else 0.0055) * max(0, (x + wh) / w) ** 6
        return depth + curl - score + lift

    xx = [-wh + i * 0.0016 for i in range(100)] + [
        -wh + 0.16 + (w - 0.16) * i / 100 for i in range(101)
    ]
    top_sheet("Front", xx, hl, mat, cover_z, b, 0.003 if not hard else 0.006)
    if hard:
        top_sheet(
            "Buckram",
            [-wh - 0.002] + [x for x in xx if x < (-wh + 0.115)],
            hl + 0.0007,
            navy,
            lambda x: cover_z(x) + 0.0014,
            b + 0.0018,
            0.0016,
        )
    else:
        top_sheet(
            "Fold",
            [-wh - 0.0002, -wh + 0.002, -wh + 0.003, -wh + 0.004, -wh + 0.007],
            hl,
            mat,
            lambda x: cover_z(x) + 0.0002,
            0.005,
            0.0014,
            lambda x, y: (0.0005, (y + hl) / l),
        )
    return depth


def setup(
    w=960,
    h=960,
    samples=10,
    angle=10,
    cam=(-11, 17),
    scale=3.43,
    xy=(0, 0),
    fix=0.078,
    light=(3.25, 4.25, 6.8),
    key=1180,
    ambient=0.43,
    source=3.0,
    backdrop=False,
):
    root.rotation_euler.z = rad(angle)
    bpy.ops.mesh.primitive_plane_add(size=140, location=(0, 0, -0.0016))
    ground = bpy.context.object
    ground.name = "Desk"
    ground.data.materials.append(material("Porcelain", "ebe9e4", grain=0, spec=0.05))
    ground.is_shadow_catcher = not backdrop
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 2 if draft else samples
    scene.cycles.max_bounces = 3
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 1
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.render.threads_mode = "AUTO"
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 25 if draft else 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.94, 0.963, 1.0, 1)
    bg.inputs["Strength"].default_value = ambient
    bpy.ops.object.light_add(type="AREA", location=light)
    keylight = bpy.context.object
    keylight.rotation_euler = (
        (Vector((0, 0, 0)) - keylight.location).to_track_quat("-Z", "Y").to_euler()
    )
    keylight.data.shape = "DISK"
    keylight.data.size = source
    keylight.data.energy = key
    keylight.data.color = (1, 0.987, 0.96)
    bpy.ops.object.camera_add()
    cd = bpy.context.object
    scene.camera = cd
    cd.rotation_euler = Euler((rad(cam[1]), rad(cam[0]), 0), "XYZ")
    cd.data.lens = 215
    cd.data.sensor_width = 36
    cd.data.sensor_fit = "HORIZONTAL"
    cd.location = Vector((xy[0], xy[1], fix)) + cd.rotation_euler.to_matrix() @ Vector(
        (0, 0, scale * cd.data.lens / 36)
    )


def render(name):
    scene.render.filepath = str(OUTPUT / (name + ".png"))
    bpy.ops.render.render(write_still=True)


def still(
    name,
    hard=False,
    quality=0,
    angle=12,
    light=(4.25, 4.95, 6.8),
    power=490,
    ambient=0.48,
    source=4.65,
    cam=(-14, 13.5),
    scale=3.51,
    xy=(-0.018, -0.04),
    tex="front.webp",
):
    reset(name)
    closed(hard, tex)
    pixels = [820, 1440, 1800, 2000][quality]
    setup(
        w=pixels,
        h=pixels,
        samples=[8, 14, 20, 28][quality],
        angle=angle,
        scale=scale,
        cam=cam,
        xy=xy,
        light=light,
        key=power,
        ambient=ambient,
        source=source,
    )
    render(name)


def spread(tex="spread-01.webp", balance=0.33):
    printmat = material(
        "Ink on uncoated paper", pic=tex, grain=0.085, rough=0.84, spec=0.09
    )
    board = material("Navy", "19326d", grain=0.24, spec=0.13)
    pages = [
        material("Leaf " + str(i), h)
        for i, h in enumerate(
            [
                "e9e6dc",
                "fffaf1",
                "f7f4eb",
                "d6d3c8",
                "e4dcca",
                "f7f4e9",
                "d4cebd",
                "c1bfb7",
            ]
        )
    ]
    for sign in [-1, 1]:
        leaves = (1 - balance) if sign > 0 else balance
        d = 0.123 * leaves
        box("Binding", board, (sign * 1.03, 0, 0.008), (2.056, 2.635, 0.015), 0.0035)

        # Rounded page block with an individual profile at each group of leaves.
        def lift(u, f):
            return (1 - exp(-u / 0.129)) * exp(-u / 1.53) * (1 - u / 2.07) * 0.222 * f

        count = 8
        for k in range(count):
            p = (k + 1) / count

            def height(x):
                u = abs(x)
                h = 0.014 + (d + (0.079 - d) * exp(-u / 0.33)) * p + lift(u, p**1.95)
                return h + 0.0055 * exp(-(((2 - u) / 0.28) ** 2)) * p

            radius = 2.045 - 0.073 * (p - 0.01)
            steps = [sign * (0.002 + radius * (i / 79) ** 1.33) for i in range(80)]
            top_sheet(
                "Folded pages",
                sorted(steps),
                1.3 + (1 - p) * 0.003,
                random.choice(pages),
                height,
                d / count + 0.003,
                0.0005,
            )

        def z(x):
            u = abs(x)
            return height(x) + 0.003 + 0.0057 * (u / 1.975) ** 8

        xx = sorted([sign * (0.001 + 1.972 * (i / 195) ** 1.47) for i in range(196)])
        top_sheet(
            "Printed sheet",
            xx,
            1.30,
            printmat,
            z,
            0.0019,
            0.00055,
            lambda x, y: ((x / 1.973 + 1) / 2, (y / 1.30 + 1) / 2),
        )


def on_table(
    name,
    page="01",
    angle=9,
    cam=(-9, 19),
    size=1800,
    samples=16,
    scale=4.94,
    xy=(0, -0.056),
    ratio=0.881,
):
    reset(name)
    spread("spread-" + page + ".webp", 0.14 if page == "01" else 0.39)
    setup(
        w=size,
        h=round(size * ratio),
        samples=samples,
        angle=angle,
        scale=scale,
        cam=cam,
        xy=xy,
        light=(4, 5, 7),
        key=506,
        ambient=0.51,
        source=4.8,
    )
    render(name)


def back(name):
    reset(name)
    closed(False, "back.webp")
    root.scale.x = -1
    for ob in root.children:
        if ob.type == "MESH" and ob.data.uv_layers:
            for v in ob.data.uv_layers[0].data:
                v.uv.x = 1 - v.uv.x
    setup(
        w=1480,
        h=1480,
        samples=14,
        angle=-9,
        cam=(-10, 12),
        scale=3.5,
        xy=(-0.03, -0.032),
        light=(4.25, 4.95, 6.8),
        key=490,
        ambient=0.48,
        source=5.0,
    )
    render(name)


def detail(name, mode):
    reset(name)
    if mode == "open":
        spread("spread-05.webp", 0.43)
        setup(
            w=1680,
            h=1250,
            samples=16,
            angle=-15,
            cam=(6, 44),
            scale=2.58,
            xy=(-0.05, -0.77),
            light=(3.8, 4.5, 7),
            key=545,
            ambient=0.467,
            source=4.5,
            backdrop=True,
        )
    elif mode == "cloth":
        closed(True)
        setup(
            w=1400,
            h=1610,
            samples=16,
            angle=23,
            cam=(-32, 47),
            scale=1.90,
            xy=(-0.20, -0.64),
            light=(2.3, 4.85, 7.0),
            key=485,
            ambient=0.485,
            source=3.65,
            backdrop=True,
        )
    render(name)


# Camera positions and studio lighting for the seven published views.
views = {
    "paperback": lambda: still(
        "paperback", False, 2, angle=11, source=5.0, cam=(-13, 15.1)
    ),
    "hardback": lambda: still(
        "hardback",
        True,
        2,
        angle=11,
        power=478,
        ambient=0.49,
        source=5.0,
        cam=(-13, 15.1),
    ),
    "arch": lambda: on_table(
        "arch", page="01", size=1860, angle=7, cam=(-5, 13), samples=16, scale=4.95
    ),
    "shore": lambda: on_table(
        "shore", page="02", size=1760, angle=-9, cam=(4, 19), samples=16, scale=5.04
    ),
    "back": lambda: back("back"),
    "detail": lambda: detail("detail", "open"),
    "linen": lambda: detail("linen", "cloth"),
}

if __name__ == "__main__":
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError(
            "Use a new background Blender session with --factory-startup."
        )
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--draft",
        action="store_true",
        help="Use quarter-size previews and two samples.",
    )
    parser.add_argument("view", nargs="+", choices=list(views))
    args = parser.parse_args(
        sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    )
    draft = args.draft
    OUTPUT.mkdir(exist_ok=True)
    for view in args.view:
        views[view]()
