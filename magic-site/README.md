# Mr. Morris' Magic Site

548 free tools for images, PDFs, video and audio, text, code, data, design, files, business, social media, privacy and everyday math. Every tool runs entirely in the browser: files never leave the computer, and there is no sign-up or server.

Open `index.html` through any static web server (GitHub Pages works). Opening the file straight from disk won't work, because the tools load as separate scripts.

```bash
cd magic-site && python3 -m http.server 8000
```

Then visit http://localhost:8000.

## How it's built
- `catalog.js`: every tool as `[id, name, category]`.
- `core.js`: the home page, search (press `/`), categories, favorites, recent tools, light and dark themes, the tool router (`#/t/<tool-id>`) and the helper kit (`MM.h`) the tools are built with.
- `tools/<category>.meta.js`: each tool's short description, search keywords and emoji.
- `tools/<category>.js`: the tools themselves, loaded only when a tool in that category is opened.
- `vendor/`: bundled open-source libraries (pdf-lib, pdf.js, fflate, qrcode-generator, jsQR, js-yaml, marked, Papa Parse, SheetJS, heic2any), so nothing loads from the internet.
- `style.css`, `fonts/`, `img/`: the look, taken from the logo colors.

## Adding tool icons
`ICON-LIST.md` (and `icon-list.csv`) lists every tool with the exact file name its icon needs, plus a style prompt for ChatGPT. Put the PNGs in `icons/` (or any folder) and run:

```bash
python3 build-icons.py path/to/new-icons
```

That shrinks them to small WebP files in `icons/` and updates `icons/icons.js`. Tools without an icon keep showing their emoji.
