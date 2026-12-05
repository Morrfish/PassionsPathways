# DVD Copier

A simple program for making copies of **home-recorded DVDs** (camcorder discs,
discs you burned yourself, data DVDs).

> It does not copy store-bought movies. Those are copy-protected; DVD Copier
> does not break copy protection, and it stops with a message if it finds it.

## How to use it

1. Put the DVD you want to copy in the drive and click **Read disc**.
   The whole disc is saved as an image file (`.iso`) in
   `Documents\DVD Copier`. The disc ejects when it is done.
2. Put in a blank DVD and click **Burn copy**. Choose how many copies you
   want; it asks for a new blank disc before each one.

You only need one DVD drive: read the original, swap discs, burn.
Saved images stay in `Documents\DVD Copier`, so you can burn more copies
later with **Open a saved image…**.

Blank discs: a normal DVD needs a blank **DVD-R or DVD+R (4.7 GB)**. If the
image is bigger than 4.7 GB the program tells you to use a **dual-layer**
(8.5 GB) blank.

Scratched discs: unreadable spots are retried, then filled in so the copy can
finish. You are told how many there were.

## Getting the program

**Windows:** download `DVDCopier.exe` from the latest run of the
"DVD Copier exe" action in this repo (Actions tab → DVD Copier exe → the
newest run → Artifacts). Double-click to run. Burning uses Windows' own
Disc Image Burner: a small Windows window opens; click **Burn** there.

**Mac / Linux, or running from source:** install Python 3, then
`python dvd_copier.py` in this folder. Mac burns with `hdiutil` (built in);
Linux needs `growisofs` (`sudo apt install growisofs`).

## Files

- `dvd_copier.py` – the window
- `disc.py` – reading, checking and burning discs (no window code)
