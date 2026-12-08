"""The "Make a DVD" tab: add home videos, design the menu, create the disc."""

import copy
import os
import threading
import uuid
import tkinter as tk
from tkinter import colorchooser, filedialog, messagebox, ttk

from PIL import ImageTk

import author
import disc
import menu_render
import theme
import tools

VIDEO_TYPES = [("Videos", "*.mp4 *.mov *.m4v *.avi *.mkv *.wmv *.mpg *.mpeg *.mts *.m2ts *.3gp *.webm *.vob *.dv"),
               ("All files", "*.*")]
PICTURE_TYPES = [("Pictures", "*.jpg *.jpeg *.png *.bmp *.gif *.webp"), ("All files", "*.*")]
SHAPES = {"Widescreen (16:9)": "16:9", "Standard (4:3)": "4:3"}
SIZES = {"Single-layer DVD (4.7 GB)": "single", "Dual-layer DVD (8.5 GB)": "dual"}
PREVIEW_H = 214


class MakeTab:
    def __init__(self, parent, app):
        self.app = app
        self.project = author.new_project()
        self.project_path = ""
        self.selected_button = 0       # which button the preview shows highlighted
        self.drag = None
        self._preview_job = None
        self._loading = False
        self.frame = ttk.Frame(parent)
        self._build()
        self.load_into_controls()

    # =================== layout ===================
    def _build(self):
        f = self.frame
        f.columnconfigure(1, weight=1)

        # ---------- left: videos + disc settings ----------
        left = ttk.Frame(f)
        left.grid(row=1, column=0, sticky="nsw", padx=(10, 6), pady=(0, 6))

        vids = ttk.LabelFrame(left, text="1. Your videos", style="Step.TLabelframe")
        vids.pack(fill="both", expand=True)
        self.video_list = tk.Listbox(vids, height=5, width=34, activestyle="none", exportselection=False)
        self.video_list.pack(fill="both", expand=True, padx=8, pady=(8, 4))
        self.video_list.bind("<<ListboxSelect>>", self.on_select_video)
        row = ttk.Frame(vids)
        row.pack(fill="x", padx=8)
        ttk.Button(row, text="Add videos…", command=self.add_videos).pack(side="left")
        ttk.Button(row, text="Remove", command=self.remove_video).pack(side="left", padx=4)
        ttk.Button(row, text="▲", width=3, command=lambda: self.move_video(-1)).pack(side="left")
        ttk.Button(row, text="▼", width=3, command=lambda: self.move_video(1)).pack(side="left", padx=4)
        r2 = ttk.Frame(vids)
        r2.pack(fill="x", padx=8, pady=(6, 8))
        ttk.Label(r2, text="Button name:").pack(side="left")
        self.label_var = tk.StringVar()
        self.label_entry = ttk.Entry(r2, textvariable=self.label_var, width=22)
        self.label_entry.pack(side="left", padx=4, fill="x", expand=True)
        self.label_var.trace_add("write", self.on_label_change)

        opts = ttk.LabelFrame(left, text="2. Disc settings", style="Step.TLabelframe")
        opts.pack(fill="x", pady=(8, 0))
        g = ttk.Frame(opts)
        g.pack(fill="x", padx=8, pady=(6, 4))
        self.disc_title = tk.StringVar()
        self.standard = tk.StringVar()
        self.shape = tk.StringVar()
        self.size = tk.StringVar()
        self.play_all = tk.BooleanVar()
        self.after = tk.StringVar()
        rows = [
            ("Disc name:", ttk.Entry(g, textvariable=self.disc_title, width=22)),
            ("TV system:", ttk.Combobox(g, textvariable=self.standard, state="readonly", width=26,
                                        values=[s["label"] for s in author.STANDARDS.values()])),
            ("Screen shape:", ttk.Combobox(g, textvariable=self.shape, state="readonly", width=26,
                                           values=list(SHAPES))),
            ("Blank disc:", ttk.Combobox(g, textvariable=self.size, state="readonly", width=26,
                                         values=list(SIZES))),
        ]
        for i, (text, widget) in enumerate(rows):
            ttk.Label(g, text=text).grid(row=i, column=0, sticky="w", pady=1)
            widget.grid(row=i, column=1, sticky="we", pady=1)
        ttk.Checkbutton(g, text="Add a \"Play All\" button", variable=self.play_all).grid(
            row=4, column=0, columnspan=2, sticky="w", pady=(4, 0))
        ttk.Label(g, text="After each video:").grid(row=5, column=0, sticky="w", pady=(2, 0))
        ar = ttk.Frame(g)
        ar.grid(row=5, column=1, sticky="w", pady=(2, 0))
        ttk.Radiobutton(ar, text="Back to menu", value="menu", variable=self.after).pack(side="left")
        ttk.Radiobutton(ar, text="Play next", value="next", variable=self.after).pack(side="left", padx=6)
        self.fit_label = ttk.Label(opts, wraplength=360, foreground=theme.PURPLE)
        self.fit_label.pack(anchor="w", padx=8, pady=(0, 8))
        for v in (self.disc_title, self.standard, self.shape, self.size, self.play_all, self.after):
            v.trace_add("write", self.on_settings_change)

        # ---------- right: menu designer ----------
        right = ttk.LabelFrame(f, text="3. Design your menu", style="Step.TLabelframe")
        right.grid(row=1, column=1, sticky="nsew", padx=(6, 10), pady=(0, 6))
        ttk.Label(right, foreground="#555", wraplength=560,
                  text="Drag the title and buttons to move them. Click a button to see its highlight.").pack(anchor="w", padx=8, pady=(6, 0))
        self.canvas = tk.Canvas(right, width=int(PREVIEW_H * 16 / 9), height=PREVIEW_H,
                                background="#000", highlightthickness=2, highlightbackground=theme.NAVY)
        self.canvas.pack(padx=8, pady=6)
        self.canvas.bind("<ButtonPress-1>", self.on_press)
        self.canvas.bind("<B1-Motion>", self.on_drag)
        self.canvas.bind("<ButtonRelease-1>", self.on_release)

        d = ttk.Frame(right)
        d.pack(fill="x", padx=8)
        d.columnconfigure(1, weight=1)
        self.menu_title = tk.StringVar()
        self.layout = tk.StringVar()
        self.font = tk.StringVar()
        self.title_size = tk.IntVar()
        self.button_size = tk.IntVar()
        ttk.Label(d, text="Menu title:").grid(row=0, column=0, sticky="w")
        ttk.Entry(d, textvariable=self.menu_title).grid(row=0, column=1, columnspan=3, sticky="we", pady=2)
        ttk.Label(d, text="Button layout:").grid(row=1, column=0, sticky="w")
        ttk.Combobox(d, textvariable=self.layout, values=menu_render.LAYOUTS, state="readonly",
                     width=18).grid(row=1, column=1, sticky="w", pady=2)
        ttk.Button(d, text="Put buttons back in layout", command=self.reset_positions).grid(
            row=1, column=2, columnspan=2, sticky="w", padx=6)
        ttk.Label(d, text="Lettering:").grid(row=2, column=0, sticky="w")
        ttk.Combobox(d, textvariable=self.font, values=list(menu_render.FONT_FILES), state="readonly",
                     width=18).grid(row=2, column=1, sticky="w", pady=2)
        sz = ttk.Frame(d)
        sz.grid(row=2, column=2, columnspan=2, sticky="w", padx=6)
        ttk.Label(sz, text="Title size").pack(side="left")
        ttk.Spinbox(sz, from_=16, to=96, width=4, textvariable=self.title_size).pack(side="left", padx=(2, 8))
        ttk.Label(sz, text="Button size").pack(side="left")
        ttk.Spinbox(sz, from_=12, to=60, width=4, textvariable=self.button_size).pack(side="left", padx=2)

        colors = ttk.Frame(right)
        colors.pack(fill="x", padx=8, pady=6)
        self.swatches = {}
        for key, text in (("background_color", "Background color"), ("text_color", "Text color"),
                          ("highlight_color", "Highlight color")):
            box = tk.Label(colors, width=2, relief="solid", borderwidth=1)
            box.pack(side="left")
            ttk.Button(colors, text=text + "…", command=lambda k=key: self.pick_color(k)).pack(side="left", padx=(2, 10))
            self.swatches[key] = box
        pic = ttk.Frame(right)
        pic.pack(fill="x", padx=8)
        ttk.Button(pic, text="Background picture…", command=self.pick_picture).pack(side="left")
        ttk.Button(pic, text="No picture", command=self.clear_picture).pack(side="left", padx=6)
        self.pic_label = ttk.Label(pic, foreground="#555")
        self.pic_label.pack(side="left", padx=6)
        for v in (self.menu_title, self.layout, self.font, self.title_size, self.button_size):
            v.trace_add("write", self.on_design_change)

        # ---------- toolbar: save / create ----------
        bottom = ttk.Frame(f)
        bottom.grid(row=0, column=0, columnspan=2, sticky="we", padx=10, pady=6)
        ttk.Button(bottom, text="New", command=self.new_project).pack(side="left")
        ttk.Button(bottom, text="Open…", command=self.open_project).pack(side="left", padx=4)
        ttk.Button(bottom, text="Save", command=self.save_project).pack(side="left")
        ttk.Button(bottom, text="Save menu as a style…", command=self.save_style).pack(side="left", padx=(14, 4))
        ttk.Button(bottom, text="Use a saved style…", command=self.load_style).pack(side="left")
        ttk.Button(bottom, text="Create DVD", style="Go.TButton", command=self.create).pack(side="right")

    # =================== project <-> controls ===================
    def load_into_controls(self):
        self._loading = True
        p, m = self.project, self.project["menu"]
        self.disc_title.set(p["disc_title"])
        self.standard.set(author.STANDARDS[p["standard"]]["label"])
        self.shape.set(next(k for k, v in SHAPES.items() if v == p["aspect"]))
        self.size.set(next(k for k, v in SIZES.items() if v == p["disc_size"]))
        self.play_all.set(p["play_all"])
        self.after.set(p["after_video"])
        self.menu_title.set(m["title"])
        self.layout.set(m["layout"])
        self.font.set(m["font"])
        self.title_size.set(m["title_size"])
        self.button_size.set(m["button_size"])
        self._loading = False
        self.refresh_list()
        self.refresh_swatches()
        self.on_settings_change()

    def refresh_list(self, select=None):
        self.video_list.delete(0, "end")
        for v in self.project["videos"]:
            mins = int((v.get("duration") or 0) // 60)
            secs = int((v.get("duration") or 0) % 60)
            self.video_list.insert("end", f"{v['label']}   ({mins}:{secs:02d})")
        if select is not None and self.project["videos"]:
            select = max(0, min(select, len(self.project["videos"]) - 1))
            self.video_list.selection_set(select)
            self.video_list.see(select)
            self._loading = True
            self.label_var.set(self.project["videos"][select]["label"])
            self._loading = False

    def refresh_swatches(self):
        m = self.project["menu"]
        for key, box in self.swatches.items():
            box.configure(background=m[key])
        pic = m.get("background_image")
        self.pic_label.configure(text=os.path.basename(pic) if pic else "")

    def on_settings_change(self, *_):
        if self._loading:
            return
        p = self.project
        p["disc_title"] = self.disc_title.get()
        p["standard"] = next((k for k, s in author.STANDARDS.items() if s["label"] == self.standard.get()), "NTSC")
        p["aspect"] = SHAPES.get(self.shape.get(), "16:9")
        p["disc_size"] = SIZES.get(self.size.get(), "single")
        p["play_all"] = bool(self.play_all.get())
        p["after_video"] = self.after.get() or "menu"
        self.fit_label.configure(text=author.fit_report(p)[0])
        w = int(PREVIEW_H * (16 / 9 if p["aspect"] == "16:9" else 4 / 3))
        self.canvas.configure(width=w)
        self.schedule_preview()

    def on_design_change(self, *_):
        if self._loading:
            return
        m = self.project["menu"]
        m["title"] = self.menu_title.get()
        m["layout"] = self.layout.get() or menu_render.LAYOUTS[0]
        m["font"] = self.font.get() or "Sans Bold"
        for key, var in (("title_size", self.title_size), ("button_size", self.button_size)):
            try:
                m[key] = int(var.get())
            except (tk.TclError, ValueError):
                pass
        self.schedule_preview()

    # =================== videos ===================
    def add_videos(self):
        paths = filedialog.askopenfilenames(title="Choose your home videos", filetypes=VIDEO_TYPES)
        if not paths:
            return
        if not tools.find("ffprobe"):
            messagebox.showerror(theme.APP_NAME, "The video helper (ffprobe) is missing, so videos can't be read.\n\n"
                                 + tools.INSTALL_HINT.get(disc.SYSTEM, "Unzip the whole download, including the tools folder."))
            return
        self.frame.configure(cursor="watch")
        self.frame.update_idletasks()
        problems = []
        for path in paths:
            try:
                duration, _ = author.probe(path)
            except disc.CopyError as e:
                problems.append(str(e))
                continue
            label = os.path.splitext(os.path.basename(path))[0].replace("_", " ")[:40]
            self.project["videos"].append({"path": path, "label": label,
                                           "key": uuid.uuid4().hex[:8], "duration": duration})
        self.frame.configure(cursor="")
        self.refresh_list(select=len(self.project["videos"]) - 1)
        self.on_settings_change()
        if problems:
            messagebox.showwarning(theme.APP_NAME, "\n".join(problems))

    def current_index(self):
        sel = self.video_list.curselection()
        return sel[0] if sel else None

    def on_select_video(self, _=None):
        i = self.current_index()
        if i is None:
            return
        self._loading = True
        self.label_var.set(self.project["videos"][i]["label"])
        self._loading = False
        labels, keys = author.menu_labels(self.project)
        self.selected_button = keys.index(self.project["videos"][i]["key"])
        self.schedule_preview()

    def on_label_change(self, *_):
        if self._loading:
            return
        i = self.current_index()
        if i is None:
            return
        self.project["videos"][i]["label"] = self.label_var.get()[:48]
        v = self.project["videos"][i]
        d = v.get("duration") or 0
        self.video_list.delete(i)
        self.video_list.insert(i, f"{v['label']}   ({int(d // 60)}:{int(d % 60):02d})")
        self.video_list.selection_set(i)
        self.schedule_preview()

    def remove_video(self):
        i = self.current_index()
        if i is None:
            return
        v = self.project["videos"].pop(i)
        self.project["menu"]["buttons"].pop(v["key"], None)
        self.refresh_list(select=i)
        self.on_settings_change()

    def move_video(self, step):
        i = self.current_index()
        vids = self.project["videos"]
        if i is None or not (0 <= i + step < len(vids)):
            return
        vids[i], vids[i + step] = vids[i + step], vids[i]
        self.refresh_list(select=i + step)
        self.schedule_preview()

    # =================== menu design ===================
    def pick_color(self, key):
        _, hex_color = colorchooser.askcolor(color=self.project["menu"][key], title="Pick a color")
        if hex_color:
            self.project["menu"][key] = hex_color
            self.refresh_swatches()
            self.schedule_preview()

    def pick_picture(self):
        p = filedialog.askopenfilename(title="Choose a background picture", filetypes=PICTURE_TYPES)
        if p:
            self.project["menu"]["background_image"] = p
            self.refresh_swatches()
            self.schedule_preview()

    def clear_picture(self):
        self.project["menu"]["background_image"] = ""
        self.refresh_swatches()
        self.schedule_preview()

    def reset_positions(self):
        self.project["menu"]["buttons"] = {}
        self.project["menu"]["title_x"], self.project["menu"]["title_y"] = 0.5, 0.16
        self.schedule_preview()

    def schedule_preview(self):
        if self._preview_job:
            self.frame.after_cancel(self._preview_job)
        self._preview_job = self.frame.after(120, self.draw_preview)

    def draw_preview(self):
        self._preview_job = None
        labels, keys = author.menu_labels(self.project)
        if not labels:
            labels, keys = ["(your videos' buttons go here)"], ["__sample__"]
        w = int(self.canvas["width"])
        h = PREVIEW_H
        try:
            img, buttons = menu_render.render(self.project["menu"], labels, keys, w, h,
                                              highlight_index=self.selected_button)
        except Exception as e:      # a bad picture file etc. shouldn't break the window
            self.canvas.delete("all")
            self.canvas.create_text(10, 10, anchor="nw", fill="white", text=f"Can't draw the menu: {e}")
            return
        self._photo = ImageTk.PhotoImage(img)
        self._buttons = buttons
        self.canvas.delete("all")
        self.canvas.create_image(0, 0, anchor="nw", image=self._photo)
        sx0 = menu_render.SAFE * w
        sy0 = menu_render.SAFE * h
        self.canvas.create_rectangle(sx0, sy0, w - sx0, h - sy0, outline="#666", dash=(3, 4))

    def _hit(self, x, y):
        w, h = int(self.canvas["width"]), PREVIEW_H
        for i, b in enumerate(getattr(self, "_buttons", [])):
            x0, y0, x1, y1 = b["box"]
            if x0 <= x <= x1 and y0 <= y <= y1 and b["key"] != "__sample__":
                return ("button", i)
        m = self.project["menu"]
        if m["title"] and abs(y - m["title_y"] * h) < m["title_size"] * h / 480 and abs(x - m["title_x"] * w) < w * 0.4:
            return ("title", None)
        return None

    def on_press(self, ev):
        hit = self._hit(ev.x, ev.y)
        if not hit:
            self.drag = None
            return
        kind, i = hit
        if kind == "button":
            self.selected_button = i
            b = self._buttons[i]
            self.drag = ("button", b["key"], ev.x, ev.y, b["x"], b["y"], b["center"])
        else:
            m = self.project["menu"]
            self.drag = ("title", None, ev.x, ev.y, m["title_x"], m["title_y"], True)
        self.schedule_preview()

    def on_drag(self, ev):
        if not self.drag:
            return
        kind, key, x0, y0, fx, fy, center = self.drag
        w, h = int(self.canvas["width"]), PREVIEW_H
        nx = min(max(fx + (ev.x - x0) / w, 0.0), 1.0)
        ny = min(max(fy + (ev.y - y0) / h, 0.0), 1.0)
        if kind == "title":
            self.project["menu"]["title_x"], self.project["menu"]["title_y"] = nx, ny
        else:
            self.project["menu"]["buttons"][key] = {"x": nx, "y": ny, "center": center}
        self.schedule_preview()

    def on_release(self, _):
        self.drag = None

    # =================== files ===================
    def new_project(self):
        if self.project["videos"] and not messagebox.askyesno(theme.APP_NAME, "Start a new DVD? Unsaved changes will be lost."):
            return
        self.project = author.new_project()
        self.project_path = ""
        self.load_into_controls()

    def _projects_dir(self):
        d = os.path.join(self.app.images_dir, "Projects")
        os.makedirs(d, exist_ok=True)
        return d

    def save_project(self):
        path = self.project_path or filedialog.asksaveasfilename(
            title="Save this DVD project", initialdir=self._projects_dir(),
            initialfile=(self.project["disc_title"] or "My DVD") + ".dvdproj",
            defaultextension=".dvdproj", filetypes=[("DVD projects", "*.dvdproj")])
        if path:
            author.save_project(self.project, path)
            self.project_path = path
            self.app.log(f"Saved project: {path}")

    def open_project(self):
        path = filedialog.askopenfilename(title="Open a DVD project", initialdir=self._projects_dir(),
                                          filetypes=[("DVD projects", "*.dvdproj"), ("All files", "*.*")])
        if not path:
            return
        try:
            self.project = author.load_project(path)
        except (OSError, ValueError) as e:
            messagebox.showerror(theme.APP_NAME, f"Couldn't open that project: {e}")
            return
        self.project_path = path
        missing = [v["path"] for v in self.project["videos"] if not os.path.exists(v["path"])]
        self.load_into_controls()
        if missing:
            messagebox.showwarning(theme.APP_NAME, "These videos have moved or been deleted:\n\n" + "\n".join(missing))

    def save_style(self):
        """Save just the look of the menu, to reuse on other DVDs."""
        path = filedialog.asksaveasfilename(title="Save this menu style", initialdir=self._projects_dir(),
                                            initialfile="My menu style.dvdstyle", defaultextension=".dvdstyle",
                                            filetypes=[("Menu styles", "*.dvdstyle")])
        if path:
            style = copy.deepcopy(self.project["menu"])
            style["buttons"] = {}
            style.pop("title", None)
            import json
            with open(path, "w", encoding="utf-8") as f:
                json.dump(style, f, indent=2)
            self.app.log(f"Saved menu style: {path}")

    def load_style(self):
        path = filedialog.askopenfilename(title="Use a saved menu style", initialdir=self._projects_dir(),
                                          filetypes=[("Menu styles", "*.dvdstyle"), ("All files", "*.*")])
        if not path:
            return
        import json
        try:
            with open(path, encoding="utf-8") as f:
                style = json.load(f)
        except (OSError, ValueError) as e:
            messagebox.showerror(theme.APP_NAME, f"Couldn't open that style: {e}")
            return
        title = self.project["menu"]["title"]
        self.project["menu"].update(style)
        self.project["menu"]["title"] = title
        self.project["menu"]["buttons"] = {}
        self.load_into_controls()

    # =================== create ===================
    def create(self):
        if self.app.busy:
            return
        msg, ok = author.fit_report(self.project)
        if not ok:
            messagebox.showwarning(theme.APP_NAME, msg)
            return
        os.makedirs(self.app.images_dir, exist_ok=True)
        name = "".join(c for c in (self.project["disc_title"] or "My DVD") if c.isalnum() or c in " -_").strip() or "My DVD"
        iso = filedialog.asksaveasfilename(title="Where should the finished DVD image go?",
                                           initialdir=self.app.images_dir, initialfile=name + ".iso",
                                           defaultextension=".iso", filetypes=[("Disc images", "*.iso")])
        if not iso:
            return
        burn = messagebox.askyesno(theme.APP_NAME, "Burn it to a blank DVD as soon as it's ready?\n\n"
                                   "(Choose No to just save the image. You can burn it later "
                                   "from the \"Copy a disc\" tab, as many copies as you like.)")
        project = copy.deepcopy(self.project)
        self.app.set_busy(True)
        threading.Thread(target=self._create_worker, args=(project, iso, burn), daemon=True).start()

    def _create_worker(self, project, iso, burn):
        a = self.app
        try:
            a._post("log", "Making your DVD. Converting video takes a while (roughly as long as the videos play).")
            author.build_dvd(project, iso, a._progress, lambda line: a._post("log", line), a.cancel_flag.is_set)
            a._image = iso
            a._post("log", f"DVD image ready: {iso}")
            if burn:
                dev = a.device()
                if not a._ask(f"Put a blank DVD in the drive, then click OK."):
                    a._post("info", "Your DVD image is saved. Burn it any time from the \"Copy a disc\" tab.")
                    return
                a._post("progress", 0, None, "Burning…")
                disc.burn_image(dev, iso, log=lambda line: a._post("log", line), progress=a._progress)
                disc.eject(dev)
                a._post("info", "Your DVD is done! Try it in your DVD player.\n\nTo make more copies, "
                                "use Step 2 on the \"Copy a disc\" tab.")
            else:
                a._post("info", "Your DVD image is saved.\n\nTo burn it, go to the \"Copy a disc\" tab and "
                                "use Step 2 – it's already chosen for you.")
        except disc.CopyError as e:
            a._post("log", str(e).splitlines()[0])
            a._post("error", str(e))
        except Exception as e:
            a._post("error", f"Something went wrong making the DVD: {e}")
        finally:
            a._post("status", "Ready.")
            a._post("done")
