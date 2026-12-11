#!/usr/bin/env python3
"""Copies the newest app builds from GitHub to a Synology NAS.

Run it from DSM's Task Scheduler (see nas/README.md). Each run:
  * Public builds (GitHub Releases, e.g. XenoSwarm.apk): downloads any file that changed.
  * Private builds (Actions artifacts, kept on GitHub for only 1 day): downloads the newest
    build of each app and unzips it. These need a GitHub token in token.txt next to this script.
Files land in   <DEST>/<app>/<date-time>/...   and only the newest KEEP versions of each app are kept.
Only uses Python's standard library, so it runs on DSM 7 without installing anything else.
"""
import json, os, shutil, sys, time, urllib.request, urllib.error, zipfile

REPO = 'Morrfish/PassionsPathways'
HERE = os.path.dirname(os.path.abspath(__file__))
DEST = os.environ.get('NAS_DEST') or os.path.join(HERE, 'Builds')   # where builds go
KEEP = int(os.environ.get('NAS_KEEP') or 3)                          # versions kept per app
SKIP = ('github-pages', 'ai-studio-test')                            # artifacts not worth copying
STATE = os.path.join(DEST, '.sync-state.json')
LOG = os.path.join(DEST, 'sync.log')
API = 'https://api.github.com'


def log(msg):
    line = time.strftime('%Y-%m-%d %H:%M:%S ') + msg
    print(line, flush=True)
    with open(LOG, 'a', encoding='utf-8') as f:
        f.write(line + '\n')


def token():
    p = os.path.join(HERE, 'token.txt')
    if os.path.exists(p):
        t = open(p, encoding='utf-8').read().strip()
        return t or None
    return None


def request(url, accept='application/vnd.github+json'):
    req = urllib.request.Request(url, headers={'Accept': accept, 'User-Agent': 'nas-build-sync', 'X-GitHub-Api-Version': '2022-11-28'})
    tok = token()
    if tok:
        # "unredirected" so the token is only sent to GitHub, not to the storage server it redirects to
        req.add_unredirected_header('Authorization', 'Bearer ' + tok)
    return urllib.request.urlopen(req, timeout=120)


def api(path):
    with request(API + path) as r:
        return json.load(r)


def download(url, path, accept='application/octet-stream'):
    part = path + '.part'
    try:
        with request(url, accept) as r, open(part, 'wb') as f:
            shutil.copyfileobj(r, f, 1024 * 1024)
    except BaseException:
        if os.path.exists(part):
            os.remove(part)
        folder = os.path.dirname(path)
        if os.path.isdir(folder) and not os.listdir(folder):
            os.rmdir(folder)            # don't leave an empty version behind
        raise
    os.replace(part, path)


def safe(name):
    return ''.join(c if c.isalnum() or c in '-_.' else '_' for c in name)


def prune(folder):
    """Keep only the newest KEEP version folders of one app."""
    vers = sorted(d for d in os.listdir(folder) if os.path.isdir(os.path.join(folder, d)))
    for d in vers[:-KEEP]:
        shutil.rmtree(os.path.join(folder, d), ignore_errors=True)
        log(f'  removed old version {os.path.basename(folder)}/{d}')


def stamp(iso):
    return iso.replace('-', '').replace(':', '').replace('T', '-')[:13]   # 20261211-0308


def sync_releases(state):
    for rel in api(f'/repos/{REPO}/releases?per_page=100'):
        for a in rel.get('assets', []):
            key = f"release:{rel['tag_name']}/{a['name']}"
            if state.get(key) == a['updated_at']:
                continue
            app = os.path.join(DEST, safe(rel['tag_name']))
            folder = os.path.join(app, stamp(a['updated_at']))
            os.makedirs(folder, exist_ok=True)
            log(f"release {rel['tag_name']}: downloading {a['name']} ({a['size'] / 1e6:.0f} MB)")
            download(a['url'], os.path.join(folder, a['name']))
            state[key] = a['updated_at']
            save(state)
            prune(app)


def sync_artifacts(state):
    if not token():
        log('no token.txt: skipping private builds (see nas/README.md, step 2)')
        return
    newest, page = {}, 1
    while True:
        arts = api(f'/repos/{REPO}/actions/artifacts?per_page=100&page={page}')['artifacts']
        for a in arts:
            if a['expired'] or a['name'].startswith(SKIP):
                continue
            if a['name'] not in newest or a['created_at'] > newest[a['name']]['created_at']:
                newest[a['name']] = a
        if len(arts) < 100:
            break
        page += 1
    for name, a in sorted(newest.items()):
        key = f'artifact:{name}'
        if state.get(key) == a['id']:
            continue
        app = os.path.join(DEST, safe(name))
        folder = os.path.join(app, stamp(a['created_at']))
        os.makedirs(folder, exist_ok=True)
        zpath = os.path.join(folder, safe(name) + '.zip')
        log(f"private {name}: downloading ({a['size_in_bytes'] / 1e6:.0f} MB)")
        download(a['archive_download_url'], zpath, 'application/vnd.github+json')
        with zipfile.ZipFile(zpath) as z:
            z.extractall(folder)
        os.remove(zpath)
        state[key] = a['id']
        save(state)
        prune(app)


def save(state):
    with open(STATE + '.tmp', 'w') as f:
        json.dump(state, f, indent=1)
    os.replace(STATE + '.tmp', STATE)


def main():
    os.makedirs(DEST, exist_ok=True)
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    ok = True
    for step in (sync_releases, sync_artifacts):
        try:
            step(state)
        except urllib.error.HTTPError as e:
            ok = False
            hint = ' (the token in token.txt is wrong or expired)' if e.code in (401, 403) else ''
            log(f'{step.__name__}: GitHub said {e.code} {e.reason}{hint}')
        except Exception as e:
            ok = False
            log(f'{step.__name__}: {type(e).__name__}: {e}')
    log('done' if ok else 'finished with errors')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
