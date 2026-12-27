#!/usr/bin/env python3
"""Oliver's racer portrait (sprites/face-oliver.webp) is NOT cut from the faces-family sheet any more: the sheet drew
him with long hair. It is made from his own picture, tools/src/oliver-portrait.webp (a lossless copy of the PNG the
owner supplied: short tousled hair, blue race suit, helmet under his arm), cropped to the same head-and-shoulders
framing as the other racers (260 tall, head about 150 tall, rounded bust with a dark outline).
tools/cut_art.py calls make() after cutting the sheets, so a re-run keeps this portrait. It also leaves out his three
reaction faces (happy/dizzy/lose) from the old sheets, because they still have the long hair; the game then shows
this portrait for his reactions, the same as it does for the oddball racers.
On its own: python3 tools/oliver_portrait.py <game folder>   (rewrites sprites/face-oliver.webp only)"""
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

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
    print("sprites/face-oliver.webp", make(os.path.join(out, "sprites", "face-oliver.webp")))
