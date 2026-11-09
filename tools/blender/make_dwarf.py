"""Builds the 3D hill dwarf in Blender, saves art-src/dwarf.blend, renders a turnaround sheet,
and exports him into the game (game/017-dwarf-model.js).

A hooded traveller: brown wool hood with a point, shoulder cape and flared knee-length cloak, long
orange beard, red hair peeking from the hood, green tunic, satchel and belt pouch, cuffed boots
and a knotted walking stick. Low-poly with flat shading, to sit with the game's PS1 look.
Units are game units (he's about 1.1 tall to the hood); feet at z = 0; front faces -Y.

    blender -b --factory-startup -P tools/blender/make_dwarf.py

To change him by hand instead: open art-src/dwarf.blend in Blender, edit, save, then
    blender -b art-src/dwarf.blend -P tools/blender/export_model.py -- game/017-dwarf-model.js DWARF_MODEL
"""
import math
import os
import random
import sys

import bpy
import bmesh
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "blender"))
import export_model  # noqa: E402

random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- helpers ----------
MATS = {}
def mat(name, rgb):
    if name not in MATS:
        m = bpy.data.materials.new(name)
        m.diffuse_color = (*rgb, 1)
        if m.use_nodes or hasattr(m, "node_tree"):
            try:
                m.use_nodes = True
                m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1)
                m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.85
            except Exception:
                pass
        MATS[name] = m
    return MATS[name]

def hexc(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

C = {
    "cloak": mat("cloak", hexc("#54402c")), "hood": mat("hood", hexc("#4e3b29")), "lining": mat("lining", hexc("#3a2a1c")),
    "tunic": mat("tunic", hexc("#56603e")), "trousers": mat("trousers", hexc("#6a5a46")),
    "boots": mat("boots", hexc("#4a3222")), "cuff": mat("cuff", hexc("#5e4430")),
    "belt": mat("belt", hexc("#2a1c12")), "buckle": mat("buckle", hexc("#c8a050")),
    "leather": mat("leather", hexc("#7a5232")), "strap": mat("strap", hexc("#3a2618")),
    "skin": mat("skin", hexc("#d0a888")), "eye": mat("eye", hexc("#141010")),
    "beard": mat("beard", hexc("#d8742a")), "beardDark": mat("beardDark", hexc("#b0561c")),
    "hair": mat("hair", hexc("#b03a22")), "staff": mat("staff", hexc("#5a3e24")),
}

def finish(o, m, part, smooth=False):
    o.data.materials.append(m)
    o["part"] = part
    for poly in o.data.polygons:
        poly.use_smooth = smooth
    return o

def prim(kind, part, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), **kw):
    getattr(bpy.ops.mesh, "primitive_" + kind + "_add")(location=loc, rotation=rot, **kw)
    o = bpy.context.active_object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return finish(o, m, part)

def edit_verts(o, fn):
    """fn(co) -> new co, for each vertex (object space)."""
    for v in o.data.vertices:
        v.co = fn(v.co.copy())

def delete_faces(o, test):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if test(f.calc_center_median())], context="FACES")
    bm.to_mesh(o.data); bm.free()

def solidify(o, t):
    mod = o.modifiers.new("solid", "SOLIDIFY"); mod.thickness = t; mod.offset = 0

def bevel(o, w, seg=1):
    mod = o.modifiers.new("bevel", "BEVEL"); mod.width = w; mod.segments = seg

def between(part, m, a, b, r, verts=6):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return finish(o, m, part)

def pivot(part, loc):
    e = bpy.data.objects.new("pivot_" + part, None); e.location = loc; scene.collection.objects.link(e)

# ---------- pivots: where the moving parts turn ----------
pivot("root", (0, 0, 0))
pivot("legL", (-0.085, 0, 0.36)); pivot("legR", (0.085, 0, 0.36))
pivot("head", (0, 0, 0.84)); pivot("arm", (0.2, -0.02, 0.68)); pivot("staff", (0.26, -0.17, 0))

# ---------- legs and boots ----------
for part, x in (("legL", -0.085), ("legR", 0.085)):
    prim("cylinder", part, C["trousers"], (x, 0, 0.24), vertices=8, radius=0.058, depth=0.24)
    b = prim("cube", part, C["boots"], (x, -0.03, 0.065), scale=(0.07, 0.11, 0.065))
    edit_verts(b, lambda co: Vector((co.x, co.y, co.z - (0.02 if co.z > 0 and co.y < 0 else 0))))   # toe slopes down
    bevel(b, 0.02, 2)
    prim("cylinder", part, C["cuff"], (x, 0, 0.15), vertices=8, radius=0.072, depth=0.045)

# ---------- body ----------
prim("cylinder", "root", C["tunic"], (0, 0, 0.53), scale=(1, 0.78, 1), vertices=10, radius=0.17, depth=0.38)
prim("cylinder", "root", C["belt"], (0, 0, 0.4), scale=(1, 0.8, 1), vertices=10, radius=0.177, depth=0.05)
b = prim("cube", "root", C["buckle"], (0, -0.142, 0.4), scale=(0.03, 0.01, 0.026)); bevel(b, 0.005)
b = prim("cube", "root", C["leather"], (-0.12, -0.12, 0.33), scale=(0.045, 0.03, 0.05)); bevel(b, 0.012)
# Satchel at the left hip, on a strap from the right shoulder.
b = prim("cube", "root", C["leather"], (-0.19, -0.03, 0.4), scale=(0.075, 0.045, 0.065)); bevel(b, 0.015, 2)
b = prim("cube", "root", C["strap"], (-0.19, -0.065, 0.44), scale=(0.078, 0.012, 0.035)); bevel(b, 0.006)
between("root", C["strap"], (0.13, -0.11, 0.72), (-0.16, -0.12, 0.43), 0.014, 4)

# ---------- cloak and shoulder cape ----------
# A flared cone, open at the front, with an uneven hem.
cl = prim("cone", "root", C["cloak"], (0, 0.01, 0.53), vertices=16, radius1=0.34, radius2=0.19, depth=0.64)
delete_faces(cl, lambda c: c.y < -0.1 and abs(c.x) < 0.17 or c.z < -0.31 or c.z > 0.31)
edit_verts(cl, lambda co: Vector((co.x, co.y, co.z + (random.uniform(-0.035, 0.02) if co.z < -0.25 else 0))))
solidify(cl, 0.014)
cape = prim("cone", "root", C["hood"], (0, 0, 0.75), vertices=16, radius1=0.28, radius2=0.16, depth=0.15)
delete_faces(cape, lambda c: abs(c.z) > 0.07 or (c.y < -0.08 and abs(c.x) < 0.11))
edit_verts(cape, lambda co: Vector((co.x, co.y, co.z + (random.uniform(-0.02, 0.01) if co.z < -0.05 else 0))))
solidify(cape, 0.012)

# ---------- arms ----------
prim("cylinder", "root", C["cloak"], (-0.205, 0, 0.56), vertices=6, radius=0.045, depth=0.24)
between("arm", C["cloak"], (0.2, -0.02, 0.68), (0.23, -0.15, 0.52), 0.045, 6)
prim("uv_sphere", "arm", C["skin"], (0.235, -0.165, 0.51), segments=8, ring_count=6, radius=0.048)

# ---------- head, face, beard, hair ----------
h = prim("uv_sphere", "head", C["skin"], (0, -0.012, 0.885), scale=(0.92, 0.9, 1.05), segments=12, ring_count=8, radius=0.1)
prim("uv_sphere", "head", C["skin"], (0, -0.098, 0.87), segments=6, ring_count=4, radius=0.028)          # nose
for x in (-0.036, 0.036):
    prim("cube", "head", C["eye"], (x, -0.088, 0.9), scale=(0.014, 0.006, 0.011))
# The beard: a full mass at the chin, then a long tapering point down over the chest.
prim("uv_sphere", "head", C["beard"], (0, -0.06, 0.81), scale=(1.0, 0.65, 0.75), segments=10, ring_count=6, radius=0.1)
bd = prim("cone", "head", C["beard"], (0, -0.1, 0.58), vertices=8, radius1=0.004, radius2=0.105, depth=0.48)
edit_verts(bd, lambda co: Vector((co.x * (1 + random.uniform(-0.15, 0.15)), co.y - 0.06 * (0.24 - co.z) / 0.48 + random.uniform(-0.01, 0.01), co.z)))
for s in (-1, 1):   # moustache, curling down either side
    between("head", C["beardDark"], (0, -0.112, 0.855), (s * 0.07, -0.1, 0.82), 0.018, 5)
    prim("cone", "head", C["hair"], (s * 0.088, -0.05, 0.9), rot=(0, s * 0.3, 0), vertices=5, radius1=0.035, radius2=0.01, depth=0.1)   # tufts at the temples
fr = prim("cube", "head", C["hair"], (-0.01, -0.085, 0.955), scale=(0.075, 0.02, 0.018)); bevel(fr, 0.008)    # fringe under the brim

# ---------- the hood ----------
# A dome over the whole head, opened only around the face and the neck, with a soft point behind.
hd = prim("uv_sphere", "head", C["hood"], (0, 0.012, 0.9), scale=(1.0, 1.08, 1.0), segments=16, ring_count=10, radius=0.155)
delete_faces(hd, lambda c: (c.y < -0.05 and -0.15 < c.z < 0.07 and abs(c.x) < 0.108) or c.z < -0.1)
edit_verts(hd, lambda co: co + Vector((0, max(0, co.y) * 0.25 * max(0, co.z / 0.165), 0)) if co.y > 0.05 and co.z > 0.02 else co)
solidify(hd, 0.014)
tip = prim("cone", "head", C["hood"], (0, 0.19, 0.95), rot=(math.radians(-115), 0, 0), vertices=8, radius1=0.07, radius2=0.01, depth=0.2)
br = prim("torus", "head", C["lining"], (0, -0.112, 0.89), rot=(math.radians(90), 0, 0), major_radius=0.108, minor_radius=0.014, major_segments=14, minor_segments=4)
delete_faces(br, lambda c: c.z < -0.06)   # the brim frames the face, open under the chin

# ---------- the walking stick ----------
st = prim("cylinder", "staff", C["staff"], (0.26, -0.17, 0.7), vertices=6, radius=0.024, depth=1.4)
bm = bmesh.new(); bm.from_mesh(st.data)
bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 0.5], cuts=6)
bm.to_mesh(st.data); bm.free()
edit_verts(st, lambda co: Vector((co.x + 0.012 * math.sin(co.z * 5), co.y + 0.01 * math.sin(co.z * 3 + 1), co.z)))
for z in (0.45, 0.95):
    prim("uv_sphere", "staff", C["staff"], (0.262, -0.17, z), segments=6, ring_count=4, radius=0.035)
between("staff", C["staff"], (0.255, -0.17, 1.38), (0.31, -0.17, 1.47), 0.032, 6)   # bent top

# ---------- save, render a turnaround, export ----------
os.makedirs(os.path.join(ROOT, "art-src"), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "art-src", "dwarf.blend"))

out_dir = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.join(ROOT, "tools", "blender", "renders")
os.makedirs(out_dir, exist_ok=True)
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"; scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = False; scene.display.shading.show_cavity = True
scene.render.resolution_x, scene.render.resolution_y = 360, 480
scene.render.film_transparent = False
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); scene.collection.objects.link(cam); scene.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = 1.65
for i, ang in enumerate((0, 45, 90, 180)):
    a = math.radians(ang)
    cam.location = (3 * math.sin(a), -3 * math.cos(a), 0.72)
    cam.rotation_euler = (math.radians(90), 0, a)
    scene.render.filepath = os.path.join(out_dir, f"dwarf-{i}.png")
    bpy.ops.render.render(write_still=True)
bpy.data.objects.remove(cam)

export_model.export(os.path.join(ROOT, "game", "017-dwarf-model.js"), "DWARF_MODEL")
