// Save file tests: node tools/savefile_test.js (from taleborn/; needs Playwright).
// Checks game/js/savefile.js on the web, the Windows app (bridge mocked with a real folder) and the Android app
// (Capacitor Filesystem mocked), plus Restore Save from a file on the real title screen.
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..");
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function serve() {
  const srv = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": p.endsWith(".js") ? "text/javascript" : p.endsWith(".html") ? "text/html" : "application/octet-stream" }); fs.createReadStream(p).pipe(res);
  });
  return new Promise((r) => srv.listen(0, () => r(srv)));
}
const OLD = { name: "Oldie", party: [{ uid: 1 }], flags: { A: true }, bag: {}, map: "bakery", x: 8, y: 6, dir: "up" };
(async () => {
  const srv = await serve(); const URL = "http://localhost:" + srv.address().port + "/game/index.html";
  const browser = await chromium.launch();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tbsave-"));
  async function open(ctx, init, autostart) {
    const page = await ctx.newPage({ viewport: { width: 960, height: 540 } });
    const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    if (!autostart) await page.addInitScript(() => { window.TB_NO_AUTOSTART = true; });
    if (init) await init(page);
    await page.goto(URL); await page.waitForFunction(() => window.TB && TB.syncSaveFile && TB.world);
    page.errs = errs; return page;
  }
  const seedOld = (page) => page.addInitScript((o) => { if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.setItem("taleborn_save_v1", JSON.stringify(o)); } }, OLD);

  // ---------- A. web ----------
  {
    const ctx = await browser.newContext({ acceptDownloads: true });
    const page = await open(ctx, seedOld);
    ok(await page.evaluate(() => TB.saveFileKind) === "web", "web: detected as web");
    ok(await page.evaluate(() => TB.syncSaveFile()) === "web", "web: sync does nothing");
    ok(await page.evaluate(() => TB.hasSave() && TB.load() && TB.S.name) === "Oldie", "web: old browser save still loads");
    ok(await page.evaluate(() => TB.save()), "web: TB.save works");
    const dl = page.waitForEvent("download");
    const msg = await page.evaluate(() => TB.exportSaveFile());
    const d = await dl; const f = path.join(tmp, d.suggestedFilename()); await d.saveAs(f);
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    ok(/^Save file downloaded/.test(msg) && j.game === "Taleborn" && j.format === 1 && j.save.name === "Oldie", "web: export downloads a JSON save file (" + d.suggestedFilename() + ")");
    await page.evaluate(() => { TB.S.name = "Changed"; TB.save(); });
    // without a fresh tap the game first asks for one more press ("Pick my save file"); answer it with Enter
    await page.evaluate(() => TB.startLoop());
    const importFile = async (file) => {
      const fc = page.waitForEvent("filechooser"); const r = page.evaluate(() => TB.importSaveFile());
      await page.waitForTimeout(300);
      if (await page.evaluate(() => TB.scenes.length > 0)) await page.keyboard.press("Enter");
      (await fc).setFiles(file); return r;
    };
    let r = importFile(f);
    ok(await r === "ok" && await page.evaluate(() => TB.load() && TB.S.name) === "Oldie", "web: import of the file restores it");
    const bad = path.join(tmp, "bad.json"); fs.writeFileSync(bad, '{"hello":1}');
    r = importFile(bad);
    ok(await r === "bad" && await page.evaluate(() => TB.load() && TB.S.name) === "Oldie", "web: a non-save file is refused and the save is kept");
    const code = path.join(tmp, "code.txt");
    fs.writeFileSync(code, "my backup: TALEBORN1:" + Buffer.from(JSON.stringify({ ...OLD, name: "Codey" })).toString("base64"));
    r = importFile(code);
    ok(await r === "ok" && await page.evaluate(() => TB.load() && TB.S.name) === "Codey", "web: a text file holding an old save code also imports");
    ok(!page.errs.length, "web: no page errors " + page.errs.join(" | "));
    await ctx.close();
  }

  // ---------- B. Windows app (bridge mocked with a real folder) ----------
  {
    const dir = path.join(tmp, "appdata"); fs.mkdirSync(dir);
    const SF = path.join(dir, "taleborn-save.json");
    const ctx = await browser.newContext();
    const init = async (page) => {
      await page.exposeFunction("__read", () => (fs.existsSync(SF) ? fs.readFileSync(SF, "utf8") : null));
      await page.exposeFunction("__write", (t) => { fs.writeFileSync(SF, t); return true; });
      await page.addInitScript((p) => { window.TalebornDesktop = { savePath: p, readSave: () => window.__read(), writeSave: (t) => window.__write(t), exportSave: async () => null, importSave: async () => null }; }, SF);
    };
    let page = await open(ctx, async (p) => { await init(p); await seedOld(p); });
    ok(await page.evaluate(() => TB.saveFileKind) === "desktop", "windows: detected as the desktop app");
    ok(await page.evaluate(() => TB.syncSaveFile()) === "wrote-file", "windows: old browser save is moved into a file on first run");
    await page.evaluate(() => TB.saveFileIdle());
    ok(JSON.parse(fs.readFileSync(SF, "utf8")).save.name === "Oldie", "windows: the file holds the old save");
    await page.evaluate(async () => { TB.load(); for (let i = 1; i <= 6; i++) { TB.S.name = "Step" + i; TB.save(); } await TB.saveFileIdle(); });
    ok(JSON.parse(fs.readFileSync(SF, "utf8")).save.name === "Step6", "windows: rapid saves end with the latest one in the file");
    ok(await page.evaluate(() => TB.syncSaveFile()) === "same", "windows: file and storage agree after saving");
    // the file is newer (e.g. restored by hand): it wins
    fs.writeFileSync(SF, JSON.stringify({ game: "Taleborn", format: 1, savedAt: new Date(Date.now() + 60000).toISOString(), save: { ...OLD, name: "FromFile" } }));
    ok(await page.evaluate(async () => (await TB.syncSaveFile()) + ":" + (TB.load() && TB.S.name)) === "loaded-file:FromFile", "windows: a newer save file wins over browser storage");
    // browser storage wiped: the file brings it back
    await page.evaluate(() => localStorage.clear());
    ok(await page.evaluate(async () => (await TB.syncSaveFile()) + ":" + TB.hasSave() + ":" + (TB.load() && TB.S.name)) === "loaded-file:true:FromFile", "windows: storage wiped, the save comes back from the file");
    ok(!page.errs.length, "windows: no page errors " + page.errs.join(" | "));
    await ctx.close();
  }

  // ---------- C. Android app (Capacitor Filesystem mocked) ----------
  {
    const files = {};
    const ctx = await browser.newContext();
    const init = async (page) => {
      await page.exposeFunction("__fs", (op, o) => {
        const k = o.directory + "/" + o.path;
        if (op === "read") { if (!(k in files)) throw new Error("File does not exist"); return { data: files[k] }; }
        files[k] = o.data; return { uri: "file://" + k };
      });
      await page.addInitScript(() => {
        window.Capacitor = { isNativePlatform: () => true, Plugins: { Filesystem: {
          readFile: (o) => window.__fs("read", o), writeFile: (o) => window.__fs("write", o),
          checkPermissions: async () => ({ publicStorage: "granted" }), requestPermissions: async () => ({ publicStorage: "granted" }),
        } } };
      });
    };
    let page = await open(ctx, async (p) => { await init(p); await seedOld(p); });
    ok(await page.evaluate(() => TB.saveFileKind) === "android", "android: detected as the Android app");
    ok(await page.evaluate(() => TB.syncSaveFile()) === "wrote-file", "android: old save moved into a file on first run");
    await page.evaluate(() => TB.saveFileIdle()); await page.waitForTimeout(100);
    ok(JSON.parse(files["DATA/taleborn-save.json"]).save.name === "Oldie", "android: save file in app storage");
    ok(JSON.parse(files["DOCUMENTS/Taleborn/taleborn-save.json"]).save.name === "Oldie", "android: copy in Documents/Taleborn");
    const msg = await page.evaluate(() => { TB.load(); return TB.exportSaveFile(); });
    const ex = Object.keys(files).find((k) => /DOCUMENTS\/Taleborn\/Taleborn_Oldie_/.test(k));
    ok(!!ex && /Documents\/Taleborn/.test(msg), "android: Back Up Save writes " + ex);
    // app reinstalled: storage and app data gone, the Documents copy is read back
    for (const k of Object.keys(files)) if (k.startsWith("DATA/")) delete files[k];
    await page.evaluate(() => localStorage.clear());
    ok(await page.evaluate(async () => (await TB.syncSaveFile()) + ":" + (TB.load() && TB.S.name)) === "loaded-file:Oldie", "android: after app data loss the Documents copy brings the save back");
    ok(!page.errs.length, "android: no page errors " + page.errs.join(" | "));
    await ctx.close();
  }

  // ---------- D. real title screen: Restore Save > From a save file > Continue ----------
  {
    const ctx = await browser.newContext();
    const page = await open(ctx, null, true);
    const f = path.join(tmp, "ui.json");
    fs.writeFileSync(f, JSON.stringify({ game: "Taleborn", format: 1, savedAt: new Date().toISOString(), save: null }));
    // use a real save made by the game itself
    const real = await page.evaluate(() => { const S = TB.newState(); S.name = "Uitest"; S.map = "bakery"; S.x = 8; S.y = 6; S.dir = "up"; return S; });
    fs.writeFileSync(f, JSON.stringify({ game: "Taleborn", format: 1, savedAt: new Date().toISOString(), save: real }));
    await page.waitForFunction(() => TB.scenes.length > 0); await page.waitForTimeout(800);
    // title (no save yet): New Game, Restore Save, Debug Mode -> pick Restore Save
    await page.keyboard.press("ArrowRight"); await page.waitForTimeout(100); await page.keyboard.press("Enter"); await page.waitForTimeout(400);
    const fc = page.waitForEvent("filechooser");
    await page.keyboard.press("Enter"); // From a save file
    (await fc).setFiles(f);
    await page.waitForTimeout(600);
    await page.keyboard.press("Enter"); await page.waitForTimeout(200); await page.keyboard.press("Enter"); await page.waitForTimeout(800);
    const st = await page.evaluate(() => ({ name: TB.S.name, map: TB.world.map && TB.world.map.id, scenes: TB.scenes.length }));
    ok(st.name === "Uitest", "title screen: Restore Save from a file, then the game continues as " + JSON.stringify(st));
    ok(!page.errs.length, "title screen: no page errors " + page.errs.join(" | "));
    await page.screenshot({ path: path.join(tmp, "after_restore.png") });
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
})();
