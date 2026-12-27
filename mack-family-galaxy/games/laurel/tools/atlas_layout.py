"""Where every small picture sits in tex/atlas.webp (a 1024 px sheet of 8 x 8 cells of 128 px).
Used by tools/make_tex.py (which paints the sheet) and tools/kit_lib.py (which gives the Blender models their UVs).
name: (column, row, cells wide, cells high); row 0 is the top of the picture."""
SIZE, CELL, PAD = 1024, 128, 6
TILES = {
    'leaves': (0, 0, 2, 2), 'pine': (2, 0, 2, 2), 'bark': (4, 0, 1, 2), 'planks': (5, 0, 1, 1), 'stone': (6, 0, 1, 1), 'metal': (7, 0, 1, 1),
    'hay': (5, 1, 1, 1), 'hayend': (6, 1, 1, 1), 'white': (7, 1, 1, 1),
    'win-house': (0, 2, 1, 1), 'win-shop': (1, 2, 1, 1), 'win-school': (2, 2, 1, 1), 'win-arch': (3, 2, 1, 1),
    'door-wood': (4, 2, 1, 1), 'door-glass': (5, 2, 1, 1), 'door-barn': (6, 2, 1, 1), 'door-garage': (7, 2, 1, 1),
    'grille': (0, 3, 1, 1), 'headlight': (1, 3, 1, 1), 'taillight': (2, 3, 1, 1), 'plate': (3, 3, 1, 1),
    'tire': (4, 3, 1, 1), 'hub': (5, 3, 1, 1), 'tread': (6, 3, 1, 1), 'checker': (7, 3, 1, 1),
    'vanside': (0, 4, 2, 1), 'carside': (2, 4, 2, 1), 'carglass': (4, 4, 1, 1), 'awning': (5, 4, 1, 1), 'concrete': (6, 4, 1, 1), 'shingle': (7, 4, 1, 1),
    'bricks': (0, 5, 1, 1), 'cowspots': (1, 5, 1, 1), 'fur': (2, 5, 1, 1), 'hazard': (3, 5, 1, 1), 'net': (4, 5, 1, 1), 'zebra': (5, 5, 1, 1), 'tar': (6, 5, 1, 1), 'corrugated': (7, 5, 1, 1),
    'pizza': (0, 6, 1, 1), 'foam': (1, 6, 1, 1), 'panel': (2, 6, 1, 1), 'chrome': (3, 6, 1, 1), 'rings': (4, 6, 1, 1), 'taxi': (5, 6, 1, 1), 'win-lit': (6, 6, 1, 1), 'busside': (7, 6, 1, 1),
    'cloth': (0, 7, 1, 1), 'rock': (1, 7, 1, 1), 'snowball': (2, 7, 1, 1), 'crate': (3, 7, 1, 1), 'vent': (4, 7, 1, 1), 'lamp': (5, 7, 1, 1), 'stopbar': (6, 7, 1, 1), 'tuft': (7, 7, 1, 1),
}

def rect(name):
    """The picture's own window in the sheet as (u0, v0, u1, v1), v going up, inside its padding."""
    c, r, w, h = TILES[name]
    u0 = (c*CELL + PAD)/SIZE; u1 = ((c + w)*CELL - PAD)/SIZE
    v1 = 1 - (r*CELL + PAD)/SIZE; v0 = 1 - ((r + h)*CELL - PAD)/SIZE
    return (u0, v0, u1, v1)
