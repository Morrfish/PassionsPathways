"""Re-imports models/SK_Tollen.fbx and checks the contract. Run: blender -b -P the-long-hush/blender/verify_tollen.py"""
import bpy, os, sys
from mathutils import Vector
F = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models', 'SK_Tollen.fbx'))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=F)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); mesh = next(o for o in bpy.data.objects if o.type == 'MESH')
bad = []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); ok or bad.append(msg)
names = {b.name for b in arm.data.bones}
want = {'root','pelvis','spine','chest','neck','head','tower','bell'} | {a + s for a in ('upperarm','forearm','hand','thigh','shin','foot') for s in ('_l','_r')}
check(names == want, f'{len(names)} bones, no leftovers: {names ^ want or "exact"}')
mats = {m.name for m in mesh.data.materials}
check(mats == {'M_Hide','M_Climb_Heather','M_Stone','M_Brick','M_Bell','M_Eye'}, f'materials {sorted(mats)}')
h = max((mesh.matrix_world @ v.co).z for v in mesh.data.vertices); check(21 < h < 24, f'height {h:.2f} m')
check(all(v.groups for v in mesh.data.vertices), 'every vertex follows a bone')
acts = {a.name.split('|')[-1]: a for a in bpy.data.actions}
check({'Tollen_Idle','Tollen_Walk','Tollen_Shake','Tollen_Slam'} <= set(acts), f'actions {sorted(acts)}')
def foot(a, f, b='hand_r'):
    arm.animation_data.action = acts[a]; bpy.context.scene.frame_set(int(f)); return arm.matrix_world @ arm.pose.bones[b].head
for a in ('Tollen_Idle', 'Tollen_Walk'):
    s, e = acts[a].frame_range
    gap = max((foot(a, s, b) - foot(a, e, b)).length for b in want); check(gap < .02, f'{a} loops (largest gap {gap*100:.1f} cm)')
for a in ('Tollen_Shake', 'Tollen_Slam'):                # both start and end standing, so they blend from idle
    s, e = acts[a].frame_range; i = acts['Tollen_Idle'].frame_range[0]
    gap = max((foot(a, f, b) - foot('Tollen_Idle', i, b)).length for b in want for f in (s, e)); check(gap < .4, f'{a} starts and ends near idle ({gap*100:.0f} cm)')
s, e = acts['Tollen_Walk'].frame_range
for b in ('hand_l', 'hand_r', 'foot_l', 'foot_r'):
    z = [foot('Tollen_Walk', f, b).z for f in range(int(s), int(e) + 1, 2)]; rest = arm.data.bones[b].head_local.z * arm.matrix_world.to_scale().z
    check(min(z) > rest - .15 and max(z) > rest + .7, f'walk {b}: lifts {max(z)-rest:.2f} m, lowest {min(z)-rest:+.2f} m')
sys.exit(1 if bad else 0)
