# The Long Hush

An original giant-climbing adventure for Unreal Engine 5.9, inspired by Shadow of the Colossus. Working title.

| Where | What |
|---|---|
| `DESIGN.md` | Story, rules, the eight giants, build order |
| `ART_PROMPTS.md` | ChatGPT art prompts by ID. A copy is in the Drive folder "The Long Hush Art" |
| `blender/build_tollen.py` | Builds giant 1, its skeleton and animations (`-- --render` also makes the pictures) |
| `blender/verify_tollen.py` | Re-imports the FBX and checks bones, materials, size, loops and footsteps |
| `models/SK_Tollen.fbx` | The result, in centimetres, ready for Unreal |
| `renders/` | Preview pictures, also used as ChatGPT references |
| `unreal/TheLongHush/` | Starter Unreal project and instructions for the Claude session on the Unreal computer |

**Status (2026-12-28):** design, prompts and a first version of Tollen (four animations) are done. Tollen has not been imported into Unreal yet, and there is no playable game yet. Next is milestone 1 in `DESIGN.md`: climbing Tollen in a grey-box field.
