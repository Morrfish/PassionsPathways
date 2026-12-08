"""Disc-O-Matic look: colors taken from the logo, plus logo/icon loading."""

import os
import sys
import tkinter as tk
from tkinter import ttk

APP_NAME = "Disc-O-Matic"

# Colors picked from the logo
NAVY = "#0c004c"        # outlines
NAVY_DARK = "#050039"
PURPLE = "#4a0396"      # clapperboard
VIOLET = "#b315fc"      # swoosh
CYAN = "#01f8fd"        # "Disc-o-"
CREAM = "#fdf3db"       # "Matic"
ORANGE = "#fd8b00"      # arrow
ORANGE_HOT = "#ffa53a"
PAGE = "#fff9ec"        # window background (lighter cream)
INK = "#1d1446"         # body text

HERE = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(HERE, "assets")


def asset(name):
    return os.path.join(ASSETS, name)


def font(size, bold=False):
    family = "Segoe UI" if sys.platform == "win32" else ("Helvetica" if sys.platform == "darwin" else "DejaVu Sans")
    return (family, size, "bold") if bold else (family, size)


def apply(root):
    """Style every ttk widget in the Disc-O-Matic colors."""
    root.configure(background=PAGE)
    s = ttk.Style(root)
    s.theme_use("clam")          # the theme that lets buttons and tabs take colors

    s.configure(".", background=PAGE, foreground=INK, font=font(10),
                bordercolor="#c9bfe6", lightcolor=PAGE, darkcolor="#c9bfe6",
                troughcolor="#ece4fb", focuscolor=VIOLET, selectbackground=VIOLET,
                selectforeground="white", fieldbackground="white")
    s.configure("TFrame", background=PAGE)
    s.configure("TLabel", background=PAGE, foreground=INK)
    s.configure("TCheckbutton", background=PAGE, foreground=INK)
    s.configure("TRadiobutton", background=PAGE, foreground=INK)
    s.map("TCheckbutton", background=[("active", PAGE)], indicatorcolor=[("selected", PURPLE), ("!selected", "white")])
    s.map("TRadiobutton", background=[("active", PAGE)], indicatorcolor=[("selected", PURPLE), ("!selected", "white")])

    # Boxes with a purple heading ("1. Your videos", "Step 1 ...")
    s.configure("TLabelframe", background=PAGE, bordercolor="#b9a6ea", relief="solid")
    s.configure("TLabelframe.Label", background=PAGE, foreground=PURPLE, font=font(11, True))
    s.configure("Step.TLabelframe", background=PAGE, bordercolor="#b9a6ea")
    s.configure("Step.TLabelframe.Label", background=PAGE, foreground=PURPLE, font=font(11, True))

    # Ordinary buttons: cream with a navy outline
    s.configure("TButton", background=CREAM, foreground=NAVY, bordercolor=NAVY,
                lightcolor=CREAM, darkcolor=CREAM, padding=(8, 1), font=font(10))
    s.map("TButton", background=[("pressed", "#f3e2b8"), ("active", "#fff3d1"), ("disabled", "#eee8da")],
          foreground=[("disabled", "#9a93b5")])

    # Main action buttons: purple
    s.configure("Big.TButton", background=PURPLE, foreground="white", bordercolor=NAVY,
                lightcolor=PURPLE, darkcolor=PURPLE, font=font(11, True), padding=(14, 8))
    s.map("Big.TButton", background=[("pressed", NAVY), ("active", "#6312c4")])

    # The star buttons ("Copy this DVD", "Create DVD"): orange like the arrow
    for name in ("Huge.TButton", "Go.TButton"):
        s.configure(name, background=ORANGE, foreground=NAVY, bordercolor=NAVY,
                    lightcolor=ORANGE, darkcolor=ORANGE, font=font(14 if name == "Huge.TButton" else 12, True),
                    padding=(22, 12) if name == "Huge.TButton" else (18, 5))
        s.map(name, background=[("pressed", "#e07a00"), ("active", ORANGE_HOT)])

    # Tabs
    s.configure("TNotebook", background=PAGE, bordercolor="#b9a6ea", tabmargins=(4, 4, 4, 0))
    s.configure("TNotebook.Tab", background=CREAM, foreground=NAVY, padding=(14, 4),
                font=font(10, True), bordercolor="#b9a6ea", lightcolor=CREAM)
    s.map("TNotebook.Tab", background=[("selected", PURPLE), ("active", "#efe3ff")],
          foreground=[("selected", "white")], lightcolor=[("selected", PURPLE)])

    s.configure("TEntry", fieldbackground="white", bordercolor="#b9a6ea", padding=1)
    s.configure("TCombobox", fieldbackground="white", background=CREAM, arrowcolor=NAVY, bordercolor="#b9a6ea")
    s.map("TCombobox", fieldbackground=[("readonly", "white")], selectbackground=[("readonly", "white")],
          selectforeground=[("readonly", INK)])
    s.configure("TSpinbox", fieldbackground="white", arrowcolor=NAVY, bordercolor="#b9a6ea")
    s.configure("Horizontal.TProgressbar", background=CYAN, troughcolor="#e6ddfb",
                bordercolor=NAVY, lightcolor=CYAN, darkcolor="#00c6cc")

    s.configure("Big.Horizontal.TProgressbar", background=CYAN, troughcolor="#e6ddfb",
                bordercolor=NAVY, lightcolor=CYAN, darkcolor="#00c6cc", thickness=22)

    # Header bar across the top
    s.configure("Header.TFrame", background=NAVY)
    s.configure("Header.TLabel", background=NAVY, foreground=CREAM, font=font(10, True))
    s.configure("Header.TButton", background=PURPLE, foreground="white", bordercolor=CYAN,
                lightcolor=PURPLE, darkcolor=PURPLE, padding=(10, 3))
    s.map("Header.TButton", background=[("pressed", NAVY_DARK), ("active", "#6312c4")])

    root.option_add("*TCombobox*Listbox.selectBackground", VIOLET)
    root.option_add("*Listbox.selectBackground", VIOLET)
    root.option_add("*Listbox.selectForeground", "white")
    root.option_add("*Listbox.font", font(10))
    set_icon(root)


def set_icon(root):
    try:
        if sys.platform == "win32" and os.path.exists(asset("icon.ico")):
            root.iconbitmap(default=asset("icon.ico"))
        else:
            root._icon = tk.PhotoImage(file=asset("icon.png"))
            root.iconphoto(True, root._icon)
    except tk.TclError:
        pass


def logo(height):
    """The logo as a Tk image, `height` pixels tall (None if Pillow is missing)."""
    try:
        from PIL import Image, ImageTk
        im = Image.open(asset("logo.png"))
        im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
        return ImageTk.PhotoImage(im)
    except Exception:
        return None
