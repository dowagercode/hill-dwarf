"""Exports a character from a .blend file into a game file, e.g. game/017-dwarf-model.js.

How the .blend should be set up (make_dwarf.py builds it this way):
  - every mesh has a custom property "part": root, head, arm, staff, legL or legR;
  - an Empty named "pivot_<part>" marks where each moving part turns (hips, neck...);
  - colours come from each face's material (its Base Color), and get a little per-face
    variation so they look painted, PS1-style.
Blender is Z-up with the front facing -Y; the game is Y-up with the front facing +Z.

    blender -b art-src/dwarf.blend -P tools/blender/export_model.py -- game/017-dwarf-model.js DWARF_MODEL
"""
import json
import random
import sys

import bpy
import bmesh


def to_game(v):
    return (round(v[0], 4), round(v[2], 4), round(-v[1], 4))


def export(out_path, var_name):
    random.seed(7)
    deps = bpy.context.evaluated_depsgraph_get()
    pivots = {o.name[6:]: o.matrix_world.translation.copy() for o in bpy.data.objects if o.type == "EMPTY" and o.name.startswith("pivot_")}
    parts = {}
    tris = 0
    for o in bpy.data.objects:
        if o.type != "MESH" or not o.visible_get():
            continue
        part = o.get("part", "root")
        pivot = pivots.get(part)
        piv = pivot if pivot is not None else o.matrix_world.translation * 0
        ev = o.evaluated_get(deps)
        me = ev.to_mesh()
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        mw = o.matrix_world
        mats = [s.material for s in o.material_slots]
        p = parts.setdefault(part, {"pivot": list(to_game(piv)), "pos": [], "col": []})
        for f in bm.faces:
            m = mats[f.material_index] if f.material_index < len(mats) and mats[f.material_index] else None
            base = list(m.diffuse_color[:3]) if m else [0.8, 0.8, 0.8]
            j = 1 + (random.random() - 0.5) * 0.08   # a little per-face variation
            c = [round(min(1, max(0, x * j)), 3) for x in base]
            for v in f.verts:
                w = mw @ v.co
                p["pos"].extend(to_game(w - piv))
                p["col"].extend(c)
            tris += 1
        bm.free(); ev.to_mesh_clear()
    with open(out_path, "w") as fh:
        fh.write(f"// {out_path.split('/')[-1]}: exported from Blender by tools/blender/export_model.py. Don't edit by hand;\n"
                 f"// change the .blend (art-src/) and export again. {tris} triangles.\n")
        fh.write(f"const {var_name} = " + json.dumps(parts, separators=(",", ":")) + ";\n")
    print(f"exported {tris} triangles in {len(parts)} parts to {out_path}")


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    export(args[0] if args else "game/017-dwarf-model.js", args[1] if len(args) > 1 else "DWARF_MODEL")
