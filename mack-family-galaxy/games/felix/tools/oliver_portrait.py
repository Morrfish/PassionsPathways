#!/usr/bin/env python3
"""Oliver's racer portrait (sprites/face-oliver.webp) is NOT cut from the faces-family sheet any more: the sheet drew
him with long hair. It is made from his own picture, tools/src/oliver-portrait.webp (a lossless copy of the PNG the
owner supplied: short tousled hair, blue race suit, helmet under his arm), cropped to the same head-and-shoulders
framing as the other racers (260 tall, head about 150 tall, rounded bust with a dark outline).
His three reaction faces (sprites/face-oliver-happy/-dizzy/-lose.webp) are not cut from the old sheets either, for the
same reason. They come from his own sheet, tools/src/oliver-reactions.webp (a lossless copy of the owner's PNG, three
across: cheering with a fist, dizzy with stars, grumpy with steam puffs), see make_reactions() below.
tools/cut_art.py calls make() and make_reactions() after cutting the sheets, so a re-run keeps all four pictures.
On its own: python3 tools/oliver_portrait.py <game folder>   (rewrites those four files only)"""
import os, sys
from PIL import Image, ImageDraw, ImageChops, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(HERE, "src", "oliver-portrait.webp")
# the part of the 1254x1254 picture that is kept: the top of his hair to just above the helmet
BOX = (212, 4, 1064, 1040)
HEIGHT = 260          # the other family portraits are 260 tall
LINE = (22, 26, 58)   # the dark outline colour of the sheet portraits

def make(dest, source=SOURCE):
    im = Image.open(source).convert("RGBA")
    a = im.getchannel("A").point(lambda v: 0 if v < 40 else v)       # drop the faint glow left in the clear area
    im = im.crop(BOX); a = a.crop(BOX)
    w, h = im.size
    # the bust shape: everything above the shoulders, then sides that curve in to a rounded bottom like the others
    shape = Image.new("L", (w, h), 0); d = ImageDraw.Draw(shape)
    d.rectangle((0, 0, w, 700), fill=255)
    d.rounded_rectangle((0, 420, w - 1, h - 1), radius=250, fill=255)
    shape = shape.filter(ImageFilter.GaussianBlur(1.5))
    inner = shape.filter(ImageFilter.MinFilter(15))                  # 7 px in at this size = about 2 px when shrunk
    edge = ImageChops.multiply(ImageChops.subtract(shape, inner), a) # the new cut edge, only where he is drawn
    im.paste(Image.new("RGBA", (w, h), LINE + (255,)), (0, 0), edge)
    im.putalpha(ImageChops.multiply(a, shape))
    b = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    im = im.crop(b)
    im = im.resize((max(1, round(im.width*HEIGHT/im.height)), HEIGHT), Image.LANCZOS)
    # no colour bleeding in from fully clear pixels
    px = im.getchannel("A").point(lambda v: 0 if v < 8 else v); im.putalpha(px)
    im.save(dest, "WEBP", quality=84, method=6)
    return im.size

# ---- his three reaction faces
REACT_SOURCE = os.path.join(HERE, "src", "oliver-reactions.webp")
KINDS = ["happy", "dizzy", "lose"]   # left to right on the sheet
REACT_HEIGHT = 240    # the other racers' reaction faces are 240 tall
# the row of the sheet where each bust is cut off (below the shoulders, above the helmet). The dizzy one is cut
# higher so that his head comes out about as big as the other racers' dizzy heads.
BUST = {"happy": 675, "dizzy": 630, "lose": 665}

def blobs(mask):
    """Every separate shape in a black-and-white mask, as (pixel count, box, the shape cut to its box)."""
    mask = mask.copy(); found = []
    while True:
        bb = mask.getbbox()
        if not bb: return found
        row = mask.crop((bb[0], bb[1], bb[2], bb[1] + 1)).tobytes()
        ImageDraw.floodfill(mask, (bb[0] + row.index(b"\xff"), bb[1]), 128)
        one = mask.point(lambda v: 255 if v == 128 else 0); box = one.getbbox()
        found.append((one.histogram()[255], box, one.crop(box)))
        mask = mask.point(lambda v: 255 if v == 255 else 0)

def make_reactions(sprites, source=REACT_SOURCE):
    """Cut the sheet into its three figures by shape (the stars, spark marks and steam puffs go with the figure they
    are nearest), cut each off as a bust the same way as the portrait, and save them 240 tall. Returns the names."""
    im = Image.open(source).convert("RGBA")
    a = im.getchannel("A").point(lambda v: 0 if v < 40 else v)       # drop the faint glow left in the clear area
    found = [b for b in blobs(a.point(lambda v: 255 if v else 0)) if b[0] >= 30]
    found.sort(key=lambda b: -b[0])
    figs = sorted(found[:len(KINDS)], key=lambda b: b[1][0])         # the three big shapes, left to right
    groups = [[f] for f in figs]
    for b in found[len(KINDS):]:
        cx = (b[1][0] + b[1][2])/2
        gap = [max(f[1][0] - cx, cx - f[1][2], 0) for f in figs]     # how far sideways the bit is from each figure
        groups[gap.index(min(gap))].append(b)
    names = []
    for kind, group in zip(KINDS, groups):
        own = Image.new("L", im.size, 0)
        for _, box, shape in group: own.paste(255, box[:2], shape)
        box = own.getbbox(); box = (box[0], box[1], box[2], min(box[3], BUST[kind]))
        part = im.crop(box); pa = ImageChops.multiply(a, own).crop(box)
        w, h = part.size
        # the bust shape, as for the portrait: square above, sides that curve in to a rounded bottom
        shape = Image.new("L", (w, h), 0); d = ImageDraw.Draw(shape)
        d.rectangle((0, 0, w, h - 150), fill=255)
        d.rounded_rectangle((0, h - 300, w - 1, h - 1), radius=120, fill=255)
        shape = shape.filter(ImageFilter.GaussianBlur(1))
        inner = shape.filter(ImageFilter.MinFilter(9))               # 4 px in at this size = about 2 px when shrunk
        edge = ImageChops.multiply(ImageChops.subtract(shape, inner), pa)
        part.paste(Image.new("RGBA", (w, h), LINE + (255,)), (0, 0), edge)
        part.putalpha(ImageChops.multiply(pa, shape))
        part = part.crop(part.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
        part = part.resize((max(1, round(part.width*REACT_HEIGHT/part.height)), REACT_HEIGHT), Image.LANCZOS)
        part.putalpha(part.getchannel("A").point(lambda v: 0 if v < 8 else v))
        part.save(os.path.join(sprites, "face-oliver-%s.webp" % kind), "WEBP", quality=84, method=6)
        names.append("face-oliver-" + kind)
    return names

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
    print("sprites/face-oliver.webp", make(os.path.join(out, "sprites", "face-oliver.webp")))
    print(make_reactions(os.path.join(out, "sprites")))
