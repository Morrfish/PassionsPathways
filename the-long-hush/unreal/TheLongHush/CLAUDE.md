# The Long Hush: Unreal project (5.9)

Read `../../DESIGN.md` first, then `../../README.md`. This file is for the Claude session running on the computer that has Unreal installed.

## Connect to the editor
1. The user opens `TheLongHush.uproject`.
2. In the editor console: `ModelContextProtocol.StartServer`. Config is in `.mcp.json` (port 8000); `ModelContextProtocol.GenerateClientConfig ClaudeCode` rewrites it.
3. Check with "list all actors in the current level".

This starter project was written by hand in a cloud session with no Unreal, so it has never been opened. If it will not open, make a blank 5.9 Third Person project with this name, enable the plugins listed in the .uproject, and copy this file and `.mcp.json` in.

## First job: grey-box climbing (milestone 1)
1. Import `../../models/SK_Tollen.fbx` as a skeletal mesh with animations to `/Game/Giants/Tollen`. It is in centimetres; expect about 2,250 units tall. Set vertex colours to Replace: the colours live there.
2. Make simple materials using vertex colour, one per slot name.
3. Put Tollen in a flat field, playing Tollen_Idle, with a stand-in third-person hero.
4. Climbing: the hero grips only where the surface material is `M_Climb_Heather`. Store the triangle and barycentric position under the hands, and move with the skinned surface each frame. Test on Tollen_Walk and Tollen_Shake, not just idle.
5. Grip meter: drains while hanging, faster in Tollen_Shake, refills on the belfry ledge.

Commit before long editor sessions. Do not put big art or built games in this repository: it is published as a website with a 1 GB limit.
