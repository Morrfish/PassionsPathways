# Disc-O-Matic

![Disc-O-Matic](assets/logo.png)

A click-through program with two tabs:

- **Copy a disc** – make copies of home-recorded DVDs.
- **Make a DVD from my videos** – put your home videos (phone, camcorder,
  computer files) on a DVD that plays in a regular DVD player, with a menu
  you design yourself.

> It does not copy store-bought movies. Those are copy-protected; this program
> does not break copy protection, and it stops with a message if it finds it.

## Copy a disc

**Quick copy:** put the DVD in and click **Copy this DVD**. It reads the
disc, pops it out, asks for a blank DVD and burns the copy, then asks if you
want another copy of the same DVD. Then it asks whether to keep the copy file
on the computer for more copies later, and whether you want to **copy a
different DVD** right away. Just swap in the next disc and click OK. (On Windows, a small Windows burning window
opens for each copy; click **Burn** there.)

**Step by step**, if you'd rather:

1. Put the DVD you want to copy in the drive and click **Read disc**.
   The whole disc is saved as an image file (`.iso`) in
   `Documents\Disc-O-Matic`. The disc ejects when it is done.
2. Put in a blank DVD and click **Burn copy**. Choose how many copies you
   want; it asks for a new blank disc before each one.

One drive is enough: read the original, swap discs, burn. Saved images stay
in `Documents\Disc-O-Matic`; burn more later with **Open a saved image…**.

## Make a DVD from my videos

1. **Your videos** – click **Add videos…** and pick your files (mp4, mov,
   avi, mts, wmv and more). Use ▲ ▼ to set the order. Click a video and
   type in **Button name** to change what its menu button says.
2. **Disc settings** – disc name, TV system (NTSC for North America),
   widescreen or standard, the kind of blank disc, a **Play All** button,
   and whether each video goes back to the menu or straight on to the next.
   The blue line tells you if everything fits and at what quality.
3. **Design your menu** – the picture is exactly what the TV will show:
   - type the **Menu title**
   - pick a **Button layout**, **Lettering**, and sizes
   - pick **Background**, **Text** and **Highlight** colors
     (the highlight is the box that shows which button the remote is on)
   - add a **Background picture** (a family photo works great)
   - **drag** the title and buttons anywhere; keep them inside the dotted
     line, since older TVs cut off the edges

Then click **Create DVD**. Converting the video takes a while (roughly as
long as the videos play). You can burn it right away, or save the image and
burn copies from the **Copy a disc** tab.

**Save** keeps the whole project (videos, settings, menu) to open later.
**Save menu as a style…** keeps just the look of a menu, so you can use the
same design on your next DVD with **Use a saved style…**.

Blank discs: a single-layer **DVD-R or DVD+R (4.7 GB)** holds about 2 hours
of home video at good quality. Use a **dual-layer** disc for more.

## Getting the program

**Windows:** in this repo, open the Actions tab → **Disc-O-Matic exe** → the
newest run → download **Disc-O-Matic** under Artifacts. Unzip the whole folder
(keep the `tools` folder next to `DiscOMatic.exe`) and double-click
`DiscOMatic.exe`. Disc-O-Matic burns the disc itself, straight to the drive
(click **Yes** if Windows asks for permission), then reads the new disc back to
check it. Each burn writes a report to `Documents\Disc-O-Matic\burn-log.txt`.

**Mac / Linux, or running from source:** install Python 3 and Pillow
(`pip install pillow`), plus the helper programs:
Mac `brew install ffmpeg dvdauthor`; Linux
`sudo apt install ffmpeg dvdauthor genisoimage growisofs`.
Then run `python dvd_copier.py` in this folder.

## Files

- `dvd_copier.py` – the main window and the Copy a disc tab
- `make_tab.py` – the Make a DVD tab and menu designer
- `menu_render.py` – draws menus (same drawing for preview and disc)
- `author.py` – converts videos and builds the DVD with ffmpeg, spumux, dvdauthor
- `disc.py` – reading, checking and burning discs
- `tools.py` – finds the helper programs
- `theme.py` – Disc-O-Matic colors, logo and icon
- `assets/` – logo and icon
- `ci_smoke_test.py` – check run by the Windows build
