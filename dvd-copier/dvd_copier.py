"""Disc-O-Matic: make copies of home-recorded DVDs, and make new DVDs
(with your own menu) from home videos.

Copy a disc tab:
Step 1  Put the DVD you want to copy in the drive and click "Read disc".
        The whole disc is saved as an image file (.iso) on the computer.
Step 2  Put a blank DVD in and click "Burn copy". Repeat for more copies.

Copies unprotected discs only; store-bought movies are copy-protected and
will not read.

Make a DVD tab: add videos, design the menu, click Create DVD.
"""

import os
import queue
import sys
import threading
import time
import tkinter as tk
from tkinter import filedialog, messagebox, ttk

import disc
import theme

try:
    import make_tab
except ImportError as _e:       # Pillow missing when run from source
    make_tab = None
    _MAKE_ERROR = str(_e)

APP_NAME = theme.APP_NAME
IMAGES_DIR = os.path.join(os.path.expanduser("~"), "Documents", "Disc-O-Matic")


def human(n):
    for unit in ("bytes", "KB", "MB", "GB"):
        if n < 1024 or unit == "GB":
            return f"{n:.1f} {unit}" if unit != "bytes" else f"{n} bytes"
        n /= 1024


class App:
    def __init__(self, root):
        self.root = root
        self.events = queue.Queue()
        self.busy = False
        self.cancel_flag = threading.Event()
        self.image_path = tk.StringVar()
        self.copies = tk.IntVar(value=1)
        self.verify = tk.BooleanVar(value=True)
        self.drive_choice = tk.StringVar()
        self.drives = []

        self.images_dir = IMAGES_DIR
        root.title(APP_NAME)
        theme.apply(root)
        root.geometry("1060x700")
        root.minsize(900, 660)
        self._build()
        self.refresh_drives()
        self.root.after(100, self._pump)

    # ---------------- layout ----------------
    def _build(self):
        pad = {"padx": 14, "pady": 6}
        # Navy header bar: logo on the left, disc drive on the right
        header = ttk.Frame(self.root, style="Header.TFrame")
        header.pack(fill="x")
        self._logo = theme.logo(54)
        if self._logo:
            tk.Label(header, image=self._logo, background=theme.NAVY, borderwidth=0).pack(side="left", padx=(12, 6), pady=3)
        else:
            ttk.Label(header, text=APP_NAME, style="Header.TLabel", font=theme.font(20, True)).pack(side="left", padx=12, pady=10)
        tk.Frame(self.root, height=4, background=theme.ORANGE).pack(fill="x")   # the swoosh under the logo
        drive_row = ttk.Frame(header, style="Header.TFrame")
        drive_row.pack(side="right", padx=14)
        ttk.Label(drive_row, text="Disc drive:", style="Header.TLabel").pack(side="left")
        self.drive_box = ttk.Combobox(drive_row, textvariable=self.drive_choice, state="readonly", width=32)
        self.drive_box.pack(side="left", padx=8)
        ttk.Button(drive_row, text="Refresh", style="Header.TButton", command=self.refresh_drives).pack(side="left")
        ttk.Button(drive_row, text="Eject", style="Header.TButton", command=self.eject).pack(side="left", padx=(6, 0))
        ttk.Button(drive_row, text="Drive help", style="Header.TButton", command=self.drive_help).pack(side="left", padx=(6, 0))

        self.tabs = ttk.Notebook(self.root)
        self.tabs.pack(fill="both", expand=True, padx=10, pady=(6, 0))
        copy_tab = ttk.Frame(self.tabs)
        self.tabs.add(copy_tab, text="  Copy a disc  ")
        if make_tab:
            self.make = make_tab.MakeTab(self.tabs, self)
            self.tabs.add(self.make.frame, text="  Make a DVD from my videos  ")
        else:
            missing = ttk.Frame(self.tabs)
            ttk.Label(missing, text="Making DVDs needs the Pillow package: pip install pillow\n\n" + _MAKE_ERROR).pack(padx=20, pady=20)
            self.tabs.add(missing, text="  Make a DVD from my videos  ")

        ttk.Label(copy_tab, wraplength=900, foreground="#555",
                  text="Copies home-recorded and other unprotected DVDs. "
                       "Store-bought movies are copy-protected and can't be copied.").pack(anchor="w", padx=14, pady=(8, 0))

        quick = ttk.LabelFrame(copy_tab, text="Quick copy", style="Step.TLabelframe")
        quick.pack(fill="x", **pad)
        qr = ttk.Frame(quick)
        qr.pack(fill="x", padx=10, pady=10)
        ttk.Button(qr, text="Copy this DVD", style="Huge.TButton", command=self.start_quick_copy).pack(side="left")
        ttk.Label(qr, wraplength=620, justify="left",
                  text="Put the DVD in the drive and click. It reads the disc, pops it out, "
                       "asks for a blank DVD, and burns the copy. Want more copies? "
                       "It asks after each one.").pack(side="left", padx=16)

        ttk.Label(copy_tab, text="Or do it step by step:", foreground="#555").pack(anchor="w", padx=14, pady=(6, 0))
        s1 = ttk.LabelFrame(copy_tab, text="Step 1 – Read the original disc", style="Step.TLabelframe")
        s1.pack(fill="x", **pad)
        ttk.Label(s1, text="Put the DVD you want to copy in the drive, then:").pack(anchor="w", padx=10, pady=(6, 2))
        r = ttk.Frame(s1)
        r.pack(fill="x", padx=10, pady=6)
        ttk.Button(r, text="Read disc", style="Big.TButton", command=self.start_read).pack(side="left")
        ttk.Label(r, text="  or  ").pack(side="left")
        ttk.Button(r, text="Open a saved image…", command=self.choose_image).pack(side="left")

        s2 = ttk.LabelFrame(copy_tab, text="Step 2 – Burn copies", style="Step.TLabelframe")
        s2.pack(fill="x", **pad)
        ttk.Label(s2, textvariable=self.image_path, wraplength=560, foreground=theme.PURPLE).pack(anchor="w", padx=10, pady=(6, 2))
        r2 = ttk.Frame(s2)
        r2.pack(fill="x", padx=10, pady=6)
        ttk.Label(r2, text="Copies:").pack(side="left")
        ttk.Spinbox(r2, from_=1, to=50, width=4, textvariable=self.copies).pack(side="left", padx=(4, 14))
        if disc.SYSTEM != "Windows":   # Windows' burner has its own verify box
            ttk.Checkbutton(r2, text="Check each copy after burning", variable=self.verify).pack(side="left")
        self.burn_btn = ttk.Button(s2, text="Burn copy", style="Big.TButton", command=self.start_burn)
        self.burn_btn.pack(anchor="w", padx=10, pady=(0, 8))

        # Bottom area is packed before the tabs claim the rest of the window,
        # so it stays visible on small (768-pixel-tall) laptop screens.
        self.log_box = tk.Text(self.root, height=2, wrap="word", state="disabled",
                               font=("Consolas", 9), background="white", foreground=theme.INK,
                               relief="solid", borderwidth=1, highlightthickness=0)
        self.log_box.pack(side="bottom", fill="x", padx=14, pady=(0, 10))
        # Progress: what it's doing, a full-width bar, percent and time left.
        prog = ttk.Frame(self.root)
        prog.pack(side="bottom", fill="x", padx=14, pady=(4, 4))
        top = ttk.Frame(prog)
        top.pack(fill="x")
        self.cancel_btn = ttk.Button(top, text="Cancel", command=self.cancel, state="disabled")
        self.cancel_btn.pack(side="right")
        self.status = ttk.Label(top, text="Ready.", font=theme.font(10, True))
        self.status.pack(side="left", fill="x", expand=True)
        row = ttk.Frame(prog)
        row.pack(fill="x", pady=(3, 0))
        self.detail = ttk.Label(row, text="", foreground=theme.PURPLE, font=theme.font(10, True), width=44, anchor="e")
        self.detail.pack(side="right", padx=(10, 0))
        self.bar = ttk.Progressbar(row, mode="determinate", maximum=1000, style="Big.Horizontal.TProgressbar")
        self.bar.pack(side="left", fill="x", expand=True)
        self._samples = []          # (time, bytes done) for the time-left estimate
        self._last_total = None
        self._last_event = 0.0
        self._busy_since = 0.0
        self.root.after(1000, self._tick)
        self.tabs.pack_forget()
        self.tabs.pack(fill="both", expand=True, padx=10, pady=(6, 0))
        self._update_image_label()

    # ---------------- helpers ----------------
    def device(self):
        label = self.drive_choice.get()
        for lab, dev in self.drives:
            if lab == label:
                return dev
        return ""

    def refresh_drives(self):
        """Look for drives in the background, so a slow drive can never freeze the window."""
        if getattr(self, "_scanning", False):
            return
        self._scanning = True
        if not self.drives:
            self.drive_box.set("Looking for DVD drives…")

        def work():
            try:
                found, err = disc.list_drives(), None
            except Exception as e:
                found, err = [], str(e)
            self.events.put(("drives", (found, err)))
        threading.Thread(target=work, daemon=True).start()

    def _show_drives(self, found, err):
        self._scanning = False
        self.drives_checked = True
        self.drives = found
        if err:
            self.log(f"Could not list drives: {err}")
        labels = [lab for lab, _ in self.drives]
        self.drive_box["values"] = labels
        if labels:
            current = self.drive_choice.get()
            self.drive_choice.set(current if current in labels else labels[0])
        else:
            self.drive_choice.set("")
            self.log("No DVD drive found. Click \"Drive help\" at the top to find out why.")
            if not getattr(self, "_helped", False) and not os.environ.get("DISCOMATIC_SELFTEST"):
                self._helped = True
                if disc.SYSTEM == "Windows":
                    self.root.after(600, self.drive_help)

    def _update_image_label(self):
        p = getattr(self, "_image", "")
        if p and os.path.exists(p):
            size = os.path.getsize(p)
            need = disc.disc_needed(size)
            text = f"Image ready: {os.path.basename(p)}  ({human(size)})"
            text += f"\nNeeds {need}." if need else "\nToo big for any DVD."
        else:
            text = "No image yet – do Step 1 first."
        self.image_path.set(text)

    def log(self, line):
        self.log_box.configure(state="normal")
        self.log_box.insert("end", line + "\n")
        self.log_box.see("end")
        self.log_box.configure(state="disabled")

    def set_busy(self, busy):
        self.busy = busy
        self.cancel_btn.configure(state="normal" if busy else "disabled")
        self._samples, self._last_total = [], None
        if busy:
            self._busy_since = self._last_event = time.time()
            self.detail.configure(text="")
        else:
            self.cancel_flag.clear()
            self.detail.configure(text="")

    @staticmethod
    def _clock(seconds):
        seconds = int(seconds)
        h, rem = divmod(seconds, 3600)
        m, s = divmod(rem, 60)
        return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"

    @staticmethod
    def _time_left(seconds):
        if seconds < 60:
            return "less than a minute left"
        mins = round(seconds / 60)
        if mins < 60:
            return f"about {mins} min left"
        return f"about {mins // 60} hr {mins % 60} min left"

    def _progress_detail(self, done, total):
        """Percent done and time left, from how fast the last ~20 seconds went."""
        now = time.time()
        if total != self._last_total or (self._samples and done < self._samples[-1][1]):
            self._samples, self._last_total = [], total       # a new step started
        self._samples.append((now, done))
        while len(self._samples) > 2 and now - self._samples[0][0] > 20:
            self._samples.pop(0)
        parts = []
        if total:
            parts.append(f"{100 * done / total:.0f}%")
            t0, d0 = self._samples[0]
            if now - t0 >= 4 and done > d0:
                speed = (done - d0) / (now - t0)
                parts.append(self._time_left((total - done) / speed))
            else:
                parts.append("working out time left…")
        else:
            parts.append(human(done))
        parts.append(self._clock(now - self._busy_since) + " so far")
        return "   ·   ".join(parts)

    def _tick(self):
        """Once a second: keep the clock moving, and say so if the drive goes quiet."""
        if self.busy:
            quiet = time.time() - self._last_event
            text = self.detail.cget("text")
            head = text.rsplit("   ·   ", 1)[0] if "   ·   " in text else ""
            clock = self._clock(time.time() - self._busy_since) + " so far"
            self.detail.configure(text=(head + "   ·   " + clock) if head else clock)
            if quiet > 15:
                base = self.status.cget("text").split("  — still working")[0]
                self.status.configure(text=base + f"  — still working (the drive has been busy for {int(quiet)} s)")
        self.root.after(1000, self._tick)

    def cancel(self):
        self.cancel_flag.set()
        self.status.configure(text="Stopping…")

    def drive_help(self):
        """A window that checks the DVD drive and explains what's wrong in plain words."""
        if disc.SYSTEM != "Windows":
            messagebox.showinfo(APP_NAME, "Drive help checks Windows' DVD drive settings, so it only "
                                "works on Windows. On this computer, make sure the drive shows up in the "
                                "system's file browser, then click Refresh.")
            return
        win = tk.Toplevel(self.root)
        win.title("Drive help – " + APP_NAME)
        win.configure(background=theme.PAGE)
        win.geometry("760x560")
        win.transient(self.root)
        ttk.Label(win, text="DVD drive check-up", font=theme.font(14, True),
                  foreground=theme.PURPLE).pack(anchor="w", padx=16, pady=(14, 4))
        summary = ttk.Label(win, text="Checking your DVD drive… (this takes a few seconds)",
                            wraplength=720, justify="left", font=theme.font(11))
        summary.pack(anchor="w", padx=16, pady=(0, 10), fill="x")
        ttk.Label(win, text="Details (for a helper, or to send to whoever set this up):",
                  foreground="#666").pack(anchor="w", padx=16)
        details = tk.Text(win, height=10, wrap="word", font=("Consolas", 9), relief="solid", borderwidth=1)
        details.pack(fill="both", expand=True, padx=16, pady=(2, 8))
        buttons = ttk.Frame(win)
        buttons.pack(fill="x", padx=16, pady=(0, 14))

        def run_check():
            summary.configure(text="Checking your DVD drive… (this takes a few seconds)")
            details.delete("1.0", "end")

            def work():
                try:
                    import winhelp
                    result = winhelp.report()
                except Exception as e:
                    result = (f"The check-up itself ran into a problem: {e}", "")
                self.events.put(("help_result", (win, summary, details, result)))
            threading.Thread(target=work, daemon=True).start()

        def copy_details():
            win.clipboard_clear()
            win.clipboard_append(summary.cget("text") + "\n\n" + details.get("1.0", "end"))
            self.log("Drive check-up copied. You can paste it into a message.")

        ttk.Button(buttons, text="Check again", command=run_check).pack(side="left")
        ttk.Button(buttons, text="Copy details", command=copy_details).pack(side="left", padx=6)
        ttk.Button(buttons, text="Close", style="Big.TButton", command=win.destroy).pack(side="right")
        run_check()

    def eject(self):
        if self.device():
            threading.Thread(target=disc.eject, args=(self.device(),), daemon=True).start()

    def choose_image(self):
        p = filedialog.askopenfilename(title="Choose a disc image",
                                       initialdir=IMAGES_DIR if os.path.isdir(IMAGES_DIR) else None,
                                       filetypes=[("Disc images", "*.iso"), ("All files", "*.*")])
        if p:
            self._image = p
            self._update_image_label()

    # ---------------- thread -> window messages ----------------
    def _post(self, kind, *args):
        self.events.put((kind, args))

    def _progress(self, done, total, msg):
        self._post("progress", done, total, msg)

    def _pump(self):
        try:
            while True:
                kind, args = self.events.get_nowait()
                if kind == "progress":
                    done, total, msg = args
                    self._last_event = time.time()
                    if total:
                        self.bar.configure(mode="determinate")
                        self.bar["value"] = 1000 * done / total
                        if done or "Reading" in msg:
                            msg = f"{msg}   {human(done)} of {human(total)}"
                    else:
                        self.bar.configure(mode="indeterminate")
                        self.bar.step(5)
                    self.status.configure(text=msg)
                    self.detail.configure(text=self._progress_detail(done, total))
                elif kind == "drives":
                    self._show_drives(*args)
                elif kind == "help_result":
                    win, summary, details, (text, info) = args
                    if win.winfo_exists():
                        summary.configure(text=text)
                        details.insert("1.0", info)
                    self.refresh_drives()
                elif kind == "log":
                    self.log(args[0])
                elif kind == "done_image":
                    self.bar["value"] = 0
                    self._update_image_label()
                elif kind == "status":
                    self.status.configure(text=args[0])
                elif kind == "done":
                    self.set_busy(False)
                    self.bar["value"] = 0
                    self._update_image_label()
                elif kind == "error":
                    messagebox.showerror(APP_NAME, args[0])
                elif kind == "info":
                    messagebox.showinfo(APP_NAME, args[0])
                elif kind == "ask":
                    question, reply = args
                    reply.put(messagebox.askokcancel(APP_NAME, question))
        except queue.Empty:
            pass
        self.root.after(100, self._pump)

    def _ask(self, question):
        reply = queue.Queue()
        self._post("ask", question, reply)
        return reply.get()

    # ---------------- Quick copy: read + burn in one go ----------------
    def start_quick_copy(self):
        if self.busy:
            return
        dev = self.device()
        if not dev:
            messagebox.showwarning(APP_NAME, "No DVD drive found. Plug one in, then click Refresh.")
            return
        os.makedirs(IMAGES_DIR, exist_ok=True)
        self.set_busy(True)
        threading.Thread(target=self._quick_worker, args=(dev,), daemon=True).start()

    def _quick_image_path(self, dev):
        """A new file name in Documents\\Disc-O-Matic, named after the disc in the drive."""
        name = ""
        try:
            for label, d in disc.list_drives():        # fresh look: the disc may have changed
                if d == dev:
                    name = label.split(":", 1)[-1].strip()
        except Exception:
            pass
        name = "".join(c for c in name if c.isalnum() or c in " -_").strip()
        if not name or name.lower().startswith("no disc") or name.startswith("Disc drive"):
            name = "DVD copy"
        path = os.path.join(IMAGES_DIR, name + ".iso")
        n = 2
        while os.path.exists(path):
            path = os.path.join(IMAGES_DIR, f"{name} ({n}).iso")
            n += 1
        return path

    def _quick_worker(self, dev):
        discs_done = 0
        try:
            while True:
                if self.cancel_flag.is_set():
                    break
                self._post("status", "Waiting for the disc to be ready…")
                if not disc.wait_for_disc(dev, self.cancel_flag.is_set):
                    if self.cancel_flag.is_set():
                        break
                    if self._ask("No disc found in the drive.\n\nPut the DVD you want to copy in, "
                                 "then click OK."):
                        continue
                    break
                path = self._quick_image_path(dev)
                made = self._quick_copy_one(dev, path)
                if made:
                    discs_done += 1
                if self.cancel_flag.is_set():
                    break
                if not self._ask("Copy a different DVD now?\n\nPut the next DVD you want to copy "
                                 "in the drive, then click OK.\n(Click Cancel if you're all done.)"):
                    break
            if discs_done > 1:
                self._post("info", f"All done: you copied {discs_done} different DVDs.")
        except disc.CopyError as e:
            self._post("log", str(e).splitlines()[0])
            self._post("error", str(e))
        except Exception as e:
            self._post("error", f"Something went wrong while copying: {e}")
        finally:
            self._post("status", "Ready.")
            self._post("done")

    def _quick_copy_one(self, dev, path):
        """Read the disc in the drive, then burn as many copies as wanted. Returns copies made."""
        made = 0
        self._post("log", f"Quick copy: reading the disc into {os.path.basename(path)}…")
        info = disc.read_disc(dev, path, self._progress, self.cancel_flag.is_set,
                                  log=lambda line: self._post("log", line))
        self._image = path
        self._post("done_image")
        if info["bad_sectors"]:
            self._post("log", f"{info['bad_sectors']} scratched spots couldn't be read and were filled in.")
        disc.eject(dev)
        size = os.path.getsize(path)
        need = disc.disc_needed(size)
        if not need:
            raise disc.CopyError("This disc is too big to fit on any blank DVD.")
        while not self.cancel_flag.is_set():
            prompt = ("The original has been read and popped out.\n\n" if made == 0 else "")
            if not self._ask(prompt + f"Put {need} in the drive, then click OK to burn copy {made + 1}."):
                break
            disc.wait_for_disc(dev, self.cancel_flag.is_set, need_data=False)
            self._post("status", f"Burning copy {made + 1}…")
            self._post("progress", 0, None, f"Burning copy {made + 1}…")
            disc.burn_image(dev, path, log=lambda line: self._post("log", line), progress=self._progress)
            if disc.SYSTEM != "Windows" and self.verify.get():
                if not disc.verify_disc(dev, path, self._progress, self.cancel_flag.is_set):
                    disc.eject(dev)
                    self._post("error", "That copy didn't come out right. Try another blank disc.")
                    continue
            made += 1
            disc.eject(dev)
            self._post("log", f"Copy {made} done.")
            if not self._ask(f"Copy {made} is done!\n\nMake another copy of this same DVD?\n"
                             "(Click Cancel to stop copying this one.)"):
                break
        if made:
            keep = self._ask(f"{made} cop{'y' if made == 1 else 'ies'} made of this DVD.\n\n"
                             "Keep the copy file on this computer so you can make more later "
                             f"without the original? (It uses {human(size)}.)\n\n"
                             "OK = keep it    Cancel = delete it")
            if not keep:
                os.remove(path)
                self._image = ""
                self._post("done_image")
                self._post("log", "Copy file deleted.")
            else:
                self._post("log", f"Copy file kept: {path}")
        return made

    # ---------------- Step 1: read ----------------
    def start_read(self):
        if self.busy:
            return
        dev = self.device()
        if not dev:
            messagebox.showwarning(APP_NAME, "Choose a disc drive first.")
            return
        os.makedirs(IMAGES_DIR, exist_ok=True)
        default = self.drive_choice.get().split(":", 1)[-1].strip() or "My DVD"
        default = "".join(c for c in default if c.isalnum() or c in " -_").strip() or "My DVD"
        path = filedialog.asksaveasfilename(title="Save the disc image as", initialdir=IMAGES_DIR,
                                            initialfile=default + ".iso", defaultextension=".iso",
                                            filetypes=[("Disc images", "*.iso")])
        if not path:
            return
        self.set_busy(True)
        threading.Thread(target=self._read_worker, args=(dev, path), daemon=True).start()

    def _read_worker(self, dev, path):
        try:
            self._post("log", f"Reading disc into {path}")
            info = disc.read_disc(dev, path, self._progress, self.cancel_flag.is_set,
                                  log=lambda line: self._post("log", line))
            self._image = path
            self._post("log", f"Done: {human(info['sectors'] * disc.SECTOR)} copied.")
            if info["bad_sectors"]:
                self._post("info", f"The disc was copied, but {info['bad_sectors']} small spots could "
                                   "not be read (scratches?) and were filled in. The copy may skip "
                                   "or freeze briefly at those spots.")
            else:
                self._post("info", "The disc was read perfectly.\n\nNow take it out, put in a "
                                   "blank DVD, and click \"Burn copy\".")
            disc.eject(dev)
        except disc.CopyError as e:
            self._post("log", str(e).splitlines()[0])
            self._post("error", str(e))
        except Exception as e:
            self._post("error", f"Something went wrong while reading: {e}")
        finally:
            self._post("status", "Ready.")
            self._post("done")

    # ---------------- Step 2: burn ----------------
    def start_burn(self):
        if self.busy:
            return
        image = getattr(self, "_image", "")
        if not image or not os.path.exists(image):
            messagebox.showwarning(APP_NAME, "Read a disc (Step 1) or open a saved image first.")
            return
        if not disc.disc_needed(os.path.getsize(image)):
            messagebox.showerror(APP_NAME, "This image is bigger than a dual-layer DVD and can't be burned.")
            return
        dev = self.device()
        if not dev and disc.SYSTEM != "Darwin":
            messagebox.showwarning(APP_NAME, "Choose a disc drive first.")
            return
        try:
            copies = max(1, int(self.copies.get()))
        except (tk.TclError, ValueError):
            copies = 1
        self.set_busy(True)
        threading.Thread(target=self._burn_worker, args=(dev, image, copies), daemon=True).start()

    def _burn_worker(self, dev, image, copies):
        need = disc.disc_needed(os.path.getsize(image))
        made = 0
        try:
            for n in range(1, copies + 1):
                if self.cancel_flag.is_set():
                    break
                if not self._ask(f"Copy {n} of {copies}\n\nPut {need} in the drive, then click OK."):
                    break
                self._post("status", f"Burning copy {n} of {copies}…")
                self._post("progress", 0, None, f"Burning copy {n} of {copies}…")
                disc.burn_image(dev, image, log=lambda line: self._post("log", line), progress=self._progress)
                if self.verify.get() and disc.SYSTEM != "Windows":
                    ok = disc.verify_disc(dev, image, self._progress, self.cancel_flag.is_set)
                    self._post("log", f"Copy {n}: " + ("checked – matches the original." if ok
                                                        else "DOES NOT match the original!"))
                    if not ok:
                        self._post("error", f"Copy {n} didn't come out right. Try another blank disc.")
                        disc.eject(dev)
                        continue
                made += 1
                self._post("log", f"Copy {n} finished.")
                disc.eject(dev)
            if made:
                self._post("info", f"Finished: {made} cop{'y' if made == 1 else 'ies'} made.")
        except disc.CopyError as e:
            self._post("log", str(e).splitlines()[0])
            self._post("error", str(e))
        except Exception as e:
            self._post("error", f"Something went wrong while burning: {e}")
        finally:
            self._post("status", "Ready.")
            self._post("done")


def _crash_log_path():
    folder = os.path.join(os.path.expanduser("~"), "Documents", "Disc-O-Matic")
    try:
        os.makedirs(folder, exist_ok=True)
    except OSError:
        import tempfile
        folder = tempfile.gettempdir()
    return os.path.join(folder, "crash-log.txt")


def _report_crash():
    """Write what went wrong to a file and show it, instead of failing silently."""
    import traceback
    details = traceback.format_exc()
    path = _crash_log_path()
    try:
        with open(path, "a", encoding="utf-8") as f:
            f.write(time.strftime("%Y-%m-%d %H:%M:%S") + "\n" + details + "\n")
    except OSError:
        path = "(couldn't save the log)"
    try:
        r = tk.Tk()
        r.withdraw()
        messagebox.showerror(APP_NAME, "Disc-O-Matic couldn't start.\n\n"
                             f"{details.strip().splitlines()[-1]}\n\n"
                             f"The details are saved in:\n{path}")
        r.destroy()
    except Exception:
        pass


def main():
    # Burning helper mode (started by Disc-O-Matic itself, sometimes as administrator).
    if len(sys.argv) >= 5 and sys.argv[1] == "--burn-helper":
        import scsiburn
        sys.exit(scsiburn.helper_main(sys.argv[2], sys.argv[3], sys.argv[4]))
    # DISCOMATIC_SELFTEST=<file>: open the window, write "ok" to <file>, close.
    # The Windows build uses this to check the finished program really starts.
    selftest = os.environ.get("DISCOMATIC_SELFTEST")
    try:
        root = tk.Tk()
        app = App(root)
        if selftest:
            started = time.time()

            def write(text, mode="a"):
                with open(selftest, mode, encoding="utf-8") as f:
                    f.write(text)

            def window_ok():
                root.update()
                write(f"ok {root.winfo_width()}x{root.winfo_height()} tabs={app.tabs.index('end')} "
                      f"window={time.time() - started:.1f}s\n", "w")
                wait_for_drives()

            def wait_for_drives(tries=[0]):
                tries[0] += 1
                if not getattr(app, "drives_checked", False) and tries[0] < 60:
                    root.after(500, wait_for_drives)
                    return
                write(f"drive scan finished={getattr(app, 'drives_checked', False)} "
                      f"drives={app.drives} at {time.time() - started:.1f}s\n")
                if disc.SYSTEM == "Windows":
                    import winhelp
                    t = time.time()
                    text, info = winhelp.report()
                    write(f"--- drive check ({time.time() - t:.1f}s) ---\n{text}\n{info}\n")
                    t = time.time()
                    ok, why, details = winhelp.burner_check()
                    write(f"--- burner check ({time.time() - t:.1f}s) ok={ok} ---\n{why}\n{details}\n")
                    import ctypes
                    import scsiburn
                    a, b = scsiburn.spt_structs()
                    write(f"--- direct burner: SPTD size={ctypes.sizeof(a)} DataBuffer@{a.DataBuffer.offset} "
                          f"Cdb@{a.Cdb.offset} sense@{b.Sense.offset} ---\n")
                    fake = os.path.join(os.environ.get("TEMP", "."), "selftest.iso")
                    with open(fake, "wb") as f:
                        f.write(bytes(2048 * 64))
                    t = time.time()
                    try:
                        scsiburn.burn_windows("\\\\.\\CdRom9", fake)
                        write("--- helper: finished?? ---\n")
                    except scsiburn.BurnError as e:
                        write(f"--- helper ({time.time() - t:.1f}s): {e} ---\n")
                root.destroy()
            root.after(2000, window_ok)
        root.mainloop()
    except Exception:
        if selftest:
            import traceback
            with open(selftest, "w") as f:
                f.write("CRASH\n" + traceback.format_exc())
        _report_crash()


if __name__ == "__main__":
    main()
