#!/usr/bin/env python3
"""
Saves a small copy of every character picture into pics/ so the game shows
pictures without depending on other websites, then writes data/pictures.js.

    python3 tools/save-pictures.py            (only new or changed pictures)
    python3 tools/save-pictures.py --all      (download everything again)

Reads the picture links in data/images.js (made by tools/find-images.js).
Needs Pillow (pip install pillow). Pictures are shrunk to fit 320x320.
"""
import io, json, os, re, sys, time, urllib.request
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SIZE = 320
UA = 'MindReader20Q/1.0 (school game)'

def read_js_object(path, var):
    text = open(path, encoding='utf-8').read()
    m = re.search(var + r'\s*=\s*(\{.*\})\s*;', text, re.S)
    return json.loads(m.group(1)) if m else {}

def slug(name):
    s = re.sub(r'[^a-z0-9]+', '-', name.lower().replace('é', 'e').replace('♀', '-f').replace('♂', '-m')).strip('-')
    return s or 'x'

def fetch(url):
    wait = 2
    for attempt in range(4):
        try:
            # Every other try, ask for the full-size picture (some wiki thumbnails fail).
            u = re.sub(r'/scale-to-width-down/\d+', '', url) if attempt % 2 else url
            req = urllib.request.Request(u, headers={'User-Agent': UA, 'Accept': 'image/webp,image/png,image/jpeg,image/*;q=0.8'})
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read()
            Image.open(io.BytesIO(data)).verify()
            return data
        except Exception as e:
            last = e
            time.sleep(wait)
            wait = min(wait * 2, 15)
    raise last

def main():
    links = read_js_object(os.path.join(ROOT, 'data', 'images.js'), 'TQ.images')
    manifest_path = os.path.join(ROOT, 'pics', 'sources.json')
    manifest = {} if '--all' in sys.argv or not os.path.exists(manifest_path) else json.load(open(manifest_path))
    out, failed, saved = {}, [], 0
    for cat, chars in links.items():
        os.makedirs(os.path.join(ROOT, 'pics', cat), exist_ok=True)
        out[cat] = {}
        for name, url in chars.items():
            rel = 'pics/%s/%s.webp' % (cat, slug(name))
            dest = os.path.join(ROOT, rel)
            if manifest.get(cat, {}).get(name) == url and os.path.exists(dest):
                out[cat][name] = rel
                continue
            try:
                img = Image.open(io.BytesIO(fetch(url)))
                img = img.convert('RGBA') if img.mode in ('RGBA', 'LA', 'P') else img.convert('RGB')
                img.thumbnail((SIZE, SIZE), Image.LANCZOS)
                img.save(dest, 'WEBP', quality=80, method=6)
                manifest.setdefault(cat, {})[name] = url
                out[cat][name] = rel
                saved += 1
                print('saved', rel, flush=True)
                if saved % 10 == 0:
                    json.dump(manifest, open(manifest_path, 'w'), indent=1, ensure_ascii=False)
            except Exception as e:
                failed.append('%s / %s (%s)' % (cat, name, e))
                print('FAILED', cat, name, e, flush=True)
            time.sleep(1.2 if 'wikimedia' in url else 0.3)
        # Remove pictures of characters no longer in the list.
        keep = {os.path.basename(p) for p in out[cat].values()}
        for f in os.listdir(os.path.join(ROOT, 'pics', cat)):
            if f not in keep:
                os.remove(os.path.join(ROOT, 'pics', cat, f))
        # Write progress as we go so a stopped run can continue.
        json.dump(manifest, open(manifest_path, 'w'), indent=1, ensure_ascii=False)
    with open(os.path.join(ROOT, 'data', 'pictures.js'), 'w', encoding='utf-8') as f:
        f.write('// Saved character pictures for Mind Reader 20 Questions. Made by tools/save-pictures.py.\n')
        f.write('TQ.pictures = ' + json.dumps(out, indent=1, ensure_ascii=False) + ';\n')
    print('Saved %d new pictures. %d failed.' % (saved, len(failed)))
    for x in failed:
        print('  ' + x)

if __name__ == '__main__':
    main()
