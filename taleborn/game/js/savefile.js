// Taleborn: real save files (owner 2026-12-03: "make a real file save for the games when a player saves").
//
// Every TB.save() still writes browser storage right away (the game calls it everywhere and expects an
// answer at once), and now also writes the save as a JSON file on the device:
//   Windows app : %APPDATA%\Taleborn\saves\taleborn-save.json  (+ taleborn-save.bak.json, the save before)
//   Android app : the app's own data folder (kept across updates), plus a copy in Documents/Taleborn
//                 that stays on the phone even if the app is removed
//   Web browser : no file on its own; Export Save downloads one
// On start, TB.syncSaveFile() keeps the two in step: the newer of the file and browser storage wins,
// so old saves move into a file the first time the new build runs.
// Export / import of a save file works everywhere; the old TALEBORN1 save codes still work too.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const KEY = "taleborn_save_v1", TKEY = "taleborn_save_time";
  const FILE = "taleborn-save.json", FOLDER = "Taleborn";
  const cap = window.Capacitor;
  const desk = window.TalebornDesktop || null; // set by desktop/preload.js
  const FS = (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.Filesystem) || null;
  TB.saveFileKind = desk ? "desktop" : FS ? "android" : "web";

  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };

  // ---------- the file format ----------
  // { "game": "Taleborn", "format": 1, "savedAt": "<ISO time>", "save": { ...TB.S... } }
  function wrap(S, time) { return JSON.stringify({ game: "Taleborn", format: 1, savedAt: new Date(time || Date.now()).toISOString(), save: S }, null, 1); }
  // Accepts a save file, a bare save, or an old TALEBORN1 save code. Returns { S, time } or null.
  function unwrap(text) {
    if (!text || typeof text !== "string") return null;
    text = text.replace(/^﻿/, "").trim();
    let obj = null;
    try {
      if (text.indexOf("TALEBORN1:") >= 0) obj = JSON.parse(decodeURIComponent(escape(atob(text.replace(/^[\s\S]*TALEBORN1:/, "").trim()))));
      else obj = JSON.parse(text);
    } catch (e) { return null; }
    if (obj && obj.save && obj.game === "Taleborn") {
      const t = Date.parse(obj.savedAt);
      obj = { S: obj.save, time: isNaN(t) ? 0 : t };
    } else obj = { S: obj, time: 0 };
    if (!obj.S || typeof obj.S !== "object" || !Array.isArray(obj.S.party)) return null;
    return obj;
  }
  TB.saveFileUnwrap = unwrap; // for tests

  // ---------- where the file lives ----------
  // Documents needs no permission on Android 11 and newer. Older phones would pop up a question in the
  // middle of play, so the automatic copy only runs once the player has said yes (from Back Up Save).
  let docs = null;
  const docsOk = async () => {
    if (!docs) {
      try { docs = (await FS.checkPermissions()).publicStorage === "granted"; } catch (e) { docs = false; }
    }
    return docs;
  };
  const store = desk ? {
    read: () => desk.readSave(),
    write: (text) => desk.writeSave(text),
    where: () => desk.savePath || "your Taleborn save folder",
  } : FS ? {
    async read() {
      try { return (await FS.readFile({ path: FILE, directory: "DATA", encoding: "utf8" })).data; } catch (e) { /* none yet */ }
      if (!(await docsOk())) return null;
      try { return (await FS.readFile({ path: FOLDER + "/" + FILE, directory: "DOCUMENTS", encoding: "utf8" })).data; } catch (e) { return null; }
    },
    async write(text) {
      await FS.writeFile({ path: FILE, directory: "DATA", data: text, encoding: "utf8" });
      // a copy in the phone's Documents folder, which stays even if the app is removed (best effort)
      if (await docsOk()) FS.writeFile({ path: FOLDER + "/" + FILE, directory: "DOCUMENTS", data: text, encoding: "utf8", recursive: true }).catch(() => {});
      return true;
    },
    where: () => "this phone's app storage, with a copy in Documents/Taleborn",
  } : null;
  TB.saveFileWhere = () => (store ? store.where() : "");

  // file writes run one at a time; a save made while one is running is written right after it
  let writing = false, queued = null;
  async function pump() {
    if (writing || !queued) return;
    writing = true;
    const text = queued; queued = null;
    try { await store.write(text); } catch (e) { console.warn("Taleborn: save file not written", e); }
    writing = false;
    pump();
  }
  function writeFile(text) { if (!store) return; queued = text; pump(); }
  TB.saveFileIdle = () => new Promise((res) => { const t = setInterval(() => { if (!writing && !queued) { clearInterval(t); res(); } }, 20); });

  // ---------- the save calls the rest of the game uses ----------
  function storeSave(S, time) {
    time = time || Date.now();
    const ok = lsSet(KEY, JSON.stringify(S));
    if (ok) lsSet(TKEY, String(time));
    if (store) { writeFile(wrap(S, time)); return true; }
    return ok;
  }
  TB.save = function () { return storeSave(TB.S); };
  TB.load = function () {
    try { const s = lsGet(KEY); if (s) { TB.S = JSON.parse(s); if (TB.ensureStyle) TB.ensureStyle(); return true; } } catch (e) { /* none */ }
    return false;
  };
  TB.hasSave = () => !!lsGet(KEY);

  // Run once before the title screen. The newer of the save file and browser storage wins.
  TB.syncSaveFile = async function () {
    if (!store) return "web";
    let file = null;
    try { file = unwrap(await store.read()); } catch (e) { /* no file */ }
    const ls = lsGet(KEY), lsTime = Number(lsGet(TKEY)) || 0;
    if (file && (!ls || file.time > lsTime || (!lsTime && file.time))) {
      lsSet(KEY, JSON.stringify(file.S)); lsSet(TKEY, String(file.time || Date.now()));
      return "loaded-file";
    }
    if (ls && (!file || lsTime > file.time)) {
      try { JSON.parse(ls); } catch (e) { return "bad-storage"; }
      writeFile(wrap(JSON.parse(ls), lsTime || Date.now())); // first run of this build: the old save moves into a file
      if (!lsTime) lsSet(TKEY, String(Date.now()));
      return "wrote-file";
    }
    return "same";
  };

  // ---------- export / import ----------
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + p(d.getMinutes()); };
  const safeName = () => String((TB.S && TB.S.name) || "Echoweaver").replace(/[^A-Za-z0-9 _-]/g, "").trim().slice(0, 24) || "Echoweaver";

  // Saves the game, then writes a copy the player keeps. Returns a sentence for the player, or null if it failed.
  TB.exportSaveFile = async function () {
    TB.save();
    const name = "Taleborn " + safeName() + " " + stamp() + ".json", text = wrap(TB.S);
    if (desk) {
      try { const p = await desk.exportSave(text, name); return p ? "Save file written to " + p + "." : "cancel"; } catch (e) { return null; }
    }
    if (FS) {
      try { await FS.requestPermissions(); } catch (e) { /* Android 11+ needs none for its own files */ }
      try {
        await FS.writeFile({ path: FOLDER + "/" + name.replace(/ /g, "_"), directory: "DOCUMENTS", data: text, encoding: "utf8", recursive: true });
        return "Save file written to Documents/Taleborn on this phone: " + name.replace(/ /g, "_") + ".";
      } catch (e) { return null; }
    }
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return "Save file downloaded: " + name + ". Keep it somewhere safe.";
    } catch (e) { return null; }
  };

  // lets the player pick a file (web page and Android app); resolves to its text, or null
  async function pickFileText() {
    // a browser only opens the file picker right after a tap or key press; if that moment has passed
    // (a slow device), ask for one more press so the picker is sure to open
    const ua = navigator.userActivation;
    if (ua && !ua.isActive && (await TB.choose(["Pick my save file", "Cancel"], "Find your Taleborn save file.", { cancel: 1 })) !== 0) return null;
    return new Promise((resolve) => {
      const inp = document.createElement("input");
      inp.type = "file"; inp.accept = ".json,application/json,text/plain,.txt";
      inp.style.display = "none"; document.body.appendChild(inp);
      let done = false;
      const finish = (v) => { if (done) return; done = true; window.removeEventListener("focus", onFocus); inp.remove(); resolve(v); };
      const onFocus = () => setTimeout(() => { if (!inp.files || !inp.files.length) finish(null); }, 1500);
      inp.addEventListener("change", () => {
        const f = inp.files && inp.files[0];
        if (!f) return finish(null);
        const r = new FileReader(); r.onload = () => finish(String(r.result)); r.onerror = () => finish(null); r.readAsText(f);
      });
      inp.addEventListener("cancel", () => finish(null));
      window.addEventListener("focus", onFocus);
      inp.click();
    });
  }

  // "ok" (save replaced), "cancel" (no file picked) or "bad" (not a Taleborn save)
  TB.importSaveFile = async function () {
    let text = null;
    try { text = desk ? await desk.importSave() : await pickFileText(); } catch (e) { text = null; }
    if (!text) return "cancel";
    const got = unwrap(text);
    if (!got) return "bad";
    storeSave(got.S);
    return "ok";
  };

  // the old save codes (TALEBORN1:...) on the clipboard
  TB.exportSave = async function () {
    TB.save();
    const code = "TALEBORN1:" + btoa(unescape(encodeURIComponent(JSON.stringify(TB.S))));
    try { await navigator.clipboard.writeText(code); return true; } catch (e) { /* try the old way */ }
    try {
      const ta = document.createElement("textarea"); ta.value = code; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); return ok;
    } catch (e) { return false; }
  };
  TB.importSave = async function () {
    let code = null;
    try { code = await navigator.clipboard.readText(); } catch (e) { /* ask instead */ }
    if (!code || code.indexOf("TALEBORN1:") < 0) code = window.prompt("Paste your Taleborn save code here:", "");
    const got = unwrap(code);
    if (!got) return false;
    storeSave(got.S);
    return true;
  };
})(window.TB);
