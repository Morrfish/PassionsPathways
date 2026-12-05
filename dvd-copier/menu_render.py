"""Draws a DVD menu from a menu design.

The same drawing is used for the on-screen preview and for the real disc,
so what you see in the designer is what the TV shows.

Positions in a design are fractions of the screen (0.0 = left/top,
1.0 = right/bottom), so a design works for widescreen and standard
shapes, and for NTSC and PAL.
"""

import os

from PIL import Image, ImageColor, ImageDraw, ImageFont

SAFE = 0.06   # keep things this far in from the edges: old TVs cut the edges off

FONT_FILES = {
    "Sans": ["segoeui.ttf", "arial.ttf", "DejaVuSans.ttf", "Arial.ttf", "Helvetica.ttc", "LiberationSans-Regular.ttf"],
    "Sans Bold": ["segoeuib.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf", "Arial Bold.ttf", "LiberationSans-Bold.ttf"],
    "Serif": ["georgia.ttf", "times.ttf", "DejaVuSerif.ttf", "Georgia.ttf", "Times New Roman.ttf", "LiberationSerif-Regular.ttf"],
    "Script": ["segoesc.ttf", "comic.ttf", "Comic Sans MS.ttf", "DejaVuSans-Oblique.ttf"],
}
FONT_DIRS = [
    os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts"),
    "/System/Library/Fonts", "/System/Library/Fonts/Supplemental", "/Library/Fonts",
    "/usr/share/fonts/truetype/dejavu", "/usr/share/fonts/truetype/liberation",
    "/usr/share/fonts/TTF", "/usr/share/fonts/dejavu",
]

LAYOUTS = ["List on the left", "Centered list", "Two columns", "Along the bottom"]


def default_design():
    return {
        "title": "Our Home Movies",
        "title_x": 0.5, "title_y": 0.16,
        "background_color": "#140a52",
        "background_image": "",
        "text_color": "#ffffff",
        "highlight_color": "#01f8fd",
        "font": "Sans Bold",
        "title_size": 48,
        "button_size": 26,
        "layout": LAYOUTS[0],
        "buttons": {},          # key -> {"x": .., "y": ..} once moved by hand
    }


def _font(name, size):
    for fname in FONT_FILES.get(name, FONT_FILES["Sans"]):
        for d in FONT_DIRS:
            p = os.path.join(d, fname)
            if os.path.exists(p):
                try:
                    return ImageFont.truetype(p, size)
                except OSError:
                    pass
        try:
            return ImageFont.truetype(fname, size)
        except OSError:
            pass
    try:
        return ImageFont.load_default(size)
    except TypeError:
        return ImageFont.load_default()


def auto_positions(layout, count):
    """Where buttons go when they haven't been dragged: list of (x, y) centers."""
    pos = []
    if count == 0:
        return pos
    if layout == "Two columns":
        rows = (count + 1) // 2
        top, bottom = 0.34, 0.86
        step = (bottom - top) / max(rows, 1)
        for i in range(count):
            col, row = i % 2, i // 2
            pos.append((0.3 if col == 0 else 0.7, top + step * (row + 0.5)))
    elif layout == "Along the bottom":
        y = 0.84
        for i in range(count):
            pos.append(((i + 0.5) / count * (1 - 2 * SAFE) + SAFE, y))
    else:
        top, bottom = 0.32, 0.88
        step = min((bottom - top) / count, 0.11)
        x = 0.5 if layout == "Centered list" else 0.12
        for i in range(count):
            pos.append((x, top + step * (i + 0.5)))
    return pos


def layout_buttons(design, labels, keys, width, height):
    """Compute each button's text box in pixels.

    Returns list of dicts: key, label, x, y (fraction centre/left), box (x0,y0,x1,y1).
    """
    font = _font(design["font"], max(8, int(design["button_size"] * height / 480)))
    auto = auto_positions(design["layout"], len(labels))
    centered = design["layout"] != "List on the left"
    out = []
    probe = ImageDraw.Draw(Image.new("RGB", (4, 4)))
    for i, (label, key) in enumerate(zip(labels, keys)):
        custom = design["buttons"].get(key)
        fx, fy = (custom["x"], custom["y"]) if custom else auto[i]
        l, t, r, b = probe.textbbox((0, 0), label, font=font)
        tw, th = r - l, b - t
        anchor_center = centered or bool(custom and custom.get("center"))
        px = fx * width - (tw / 2 if anchor_center else 0)
        py = fy * height - th / 2
        # keep it on screen and inside the TV-safe area
        px = min(max(px, SAFE * width), (1 - SAFE) * width - tw)
        py = min(max(py, SAFE * height), (1 - SAFE) * height - th)
        pad = max(4, th // 4)
        box = (int(px - pad), int(py - pad), int(px + tw + pad), int(py + th + pad))
        out.append({"key": key, "label": label, "x": fx, "y": fy, "center": anchor_center,
                    "text_at": (px - l, py - t), "box": box})
    return out, font


def _background(design, width, height):
    img = Image.new("RGB", (width, height), ImageColor.getrgb(design["background_color"]))
    path = design.get("background_image")
    if path and os.path.exists(path):
        try:
            pic = Image.open(path).convert("RGB")
            # fill the screen, cropping the overflow (like a phone wallpaper)
            scale = max(width / pic.width, height / pic.height)
            pic = pic.resize((max(1, round(pic.width * scale)), max(1, round(pic.height * scale))), Image.LANCZOS)
            left, top = (pic.width - width) // 2, (pic.height - height) // 2
            img = pic.crop((left, top, left + width, top + height))
        except OSError:
            pass
    return img


def _shadowed_text(draw, xy, text, font, color):
    x, y = xy
    shadow = (0, 0, 0)
    for dx, dy in ((2, 2), (1, 1)):
        draw.text((x + dx, y + dy), text, font=font, fill=shadow)
    draw.text((x, y), text, font=font, fill=color)


def render(design, labels, keys, width, height, highlight_index=None):
    """Draw the menu at width x height (square pixels).

    Returns (picture, buttons). With highlight_index the highlight box is
    drawn on that button, as a preview of the remote control moving.
    """
    img = _background(design, width, height)
    draw = ImageDraw.Draw(img)
    color = ImageColor.getrgb(design["text_color"])

    if design["title"].strip():
        tfont = _font(design["font"], max(8, int(design["title_size"] * height / 480)))
        l, t, r, b = draw.textbbox((0, 0), design["title"], font=tfont)
        tx = design["title_x"] * width - (r - l) / 2 - l
        ty = design["title_y"] * height - (b - t) / 2 - t
        _shadowed_text(draw, (tx, ty), design["title"], tfont, color)

    buttons, bfont = layout_buttons(design, labels, keys, width, height)
    for btn in buttons:
        _shadowed_text(draw, btn["text_at"], btn["label"], bfont, color)
    if highlight_index is not None and 0 <= highlight_index < len(buttons):
        _box(draw, buttons[highlight_index]["box"], ImageColor.getrgb(design["highlight_color"]), height)
    return img, buttons


def _box(draw, box, color, height):
    w = max(2, height // 160)
    draw.rectangle(box, outline=color, width=w)


def highlight_layers(design, buttons, width, height):
    """Two transparent pictures with only a box around each button:
    one in the highlight color (button the remote is on) and one for
    the moment it is pressed. DVD players need these to be flat colors."""
    hl = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    sel = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    c = ImageColor.getrgb(design["highlight_color"])
    pressed = tuple(min(255, v + 90) for v in c)
    dh, ds = ImageDraw.Draw(hl), ImageDraw.Draw(sel)
    for b in buttons:
        _box(dh, b["box"], c + (255,), height)
        _box(ds, b["box"], pressed + (255,), height)
    return hl, sel
