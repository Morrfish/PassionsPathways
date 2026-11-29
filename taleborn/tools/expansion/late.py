"""Late additions: lines added after the expansion was numbered (2026-11-29).

They are numbered after EVERYTHING else (after the last expansion family of the
last realm), so no existing dex number, file name or sprite changes. In each
realm they come after that realm's expansion families, so their prompt IDs
continue that realm's numbering (Capeworth: CAP-58).

Each entry:
  dict(
    line="Calmlet", kind="paragon" (or "standard"), nod="archetype (never a real name)",
    stages=[(name, types, look) x 5],
    evos=[4 methods: stage i -> stage i+1],
    finals=[(method, name, types, look), ...],  # extra final forms that branch off the
                                                # second-to-last stage instead of the main final
  )
The finals are drawn on extra sheets of at most 4 creatures each:
  -X sheets = finals 1-4, -Y sheets = finals 5-8.
"""

LATE = {
    "capeworth": [
        dict(
            line="Calmlet",
            kind="paragon",
            nod="the gentle scientist whose anger turns him into an unstoppable green giant, and all the different rage-born versions of that giant (splits into eight finals)",
            stages=[
                ("Calmlet", "Mind",
                 "tiny pale mint-green baby gorilla in round glasses and an oversized white lab coat, hugging a cracked flask of glowing green goo, shy nervous smile"),
                ("Simmerape", "Mind/Brawl",
                 "lanky young mint-green gorilla scientist in a torn lab coat and navy lab trousers, glasses askew, glowing green veins creeping up one swollen arm, trying hard to stay calm"),
                ("Ragerilla", "Brawl/Cape",
                 "big bright-green gorilla bursting out of its lab coat, ripped navy trousers, eyes flashing green, snapped glasses on the ground, fists raised"),
                ("Rampageon", "Brawl/Stone",
                 "towering muscle-bound green gorilla giant with boulder-sized fists, shredded navy trousers, the ground cracking under every step, roaring with halftone shock lines"),
                ("Wildwrath", "Brawl/Stone",
                 "SAVAGE GREEN: colossal wild green gorilla giant leaping between broken rooftops, the angrier the bigger, a thunderclap shockwave between its palms, a tiny pair of cracked glasses tied to its wrist as a keepsake"),
            ],
            evos=["Level 30", "Level 45", "Use a Rage Isotope", "Level 70"],
            finals=[
                ("Level 70 at night", "Ashbrute", "Shadow/Brawl",
                 "GREY NIGHT FORM: smaller, sly slate-grey gorilla in a sharp charcoal vest and flat cap, a gold pocket watch chain, smirking under neon night-club lights, cunning instead of savage"),
                ("Level 70 holding a Heat Core", "Scorchbrute", "Blaze/Brawl",
                 "RED HOT FORM: crimson-red gorilla giant glowing hotter the angrier it gets, heat haze and steam pouring off its shoulders, an olive field belt and dog tags, molten orange eyes"),
                ("Level 70 with max Bond while it knows a Mind move", "Sagerilla", "Mind/Brawl",
                 "GENIUS FORM: calm, huge green gorilla with the giant's strength and the scientist's brain, half-moon glasses, a sweater vest and tie over its massive chest, a book in one hand and a bubbling flask in the other"),
                ("Level 70 with Hero alignment holding a Gavel", "Verdicta", "Brawl/Cape",
                 "COURTROOM FORM: tall, confident jade-green gorilla heroine in a tailored white suit with rolled sleeves, a golden gavel in one fist, sleek dark mane, winking at the viewer"),
                ("Level 75 after winning 100 battles", "Worldsunder", "Stone/Radiant",
                 "WORLD-SPLITTER FORM: colossal green gorilla warlord with molten gold cracks glowing across its skin, broken arena shackles on its wrists, the ground shattering into floating chunks around it"),
                ("Faint 10 times, then level up at midnight", "Gravewrath", "Dread/Brawl",
                 "UNDYING FORM: gaunt, hulking dark-green gorilla with hollow glowing green eyes and a sinister grin, stitched scars, a sickly green aura, rising again from a crater"),
                ("Level 90 with Villain alignment", "Wrathking", "Shadow/Mind",
                 "OLD TYRANT FORM: ancient green gorilla king with a long white beard and cruel wise eyes, a ragged royal cape, seated on a throne of wrecked cars, a ruined future city behind it"),
            ],
        ),
    ],
}
