// Desktop shell for Taleborn: opens the game in its own window.
// Files are served from a private taleborn:// address so the game works offline.
// Saves are real files: %APPDATA%\Taleborn\saves\taleborn-save.json (and .bak.json, the save before it).
const { app, BrowserWindow, Menu, protocol, net, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'taleborn', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);
const ROOT = path.join(__dirname, 'app');

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 540, backgroundColor: '#1e1626', title: 'Taleborn: The Six Realms', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12') win.webContents.toggleDevTools();
  });
  win.loadURL('taleborn://app/game/index.html');
}

// ---------- save files ----------
const saveDir = () => path.join(app.getPath('userData'), 'saves');
const saveFile = () => path.join(saveDir(), 'taleborn-save.json');
const bakFile = () => path.join(saveDir(), 'taleborn-save.bak.json');
const MAX = 20 * 1024 * 1024; // a save is far smaller; refuse anything silly
function readText(f) { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } }
function looksLikeSave(t) { try { const o = JSON.parse(t); return !!(o && o.save && Array.isArray(o.save.party)); } catch (e) { return false; } }
ipcMain.on('save:path', (e) => { e.returnValue = saveFile(); });
ipcMain.handle('save:read', () => {
  const t = readText(saveFile());
  if (t && looksLikeSave(t)) return t;
  return readText(bakFile()); // the main file was cut off (power loss, crash): use the save before it
});
ipcMain.handle('save:write', (e, text) => {
  if (typeof text !== 'string' || text.length > MAX) return false;
  fs.mkdirSync(saveDir(), { recursive: true });
  const tmp = saveFile() + '.tmp';
  fs.writeFileSync(tmp, text, 'utf8');
  if (fs.existsSync(saveFile()) && looksLikeSave(readText(saveFile()))) fs.copyFileSync(saveFile(), bakFile());
  fs.renameSync(tmp, saveFile()); // swap in whole, so a crash never leaves half a save
  return true;
});
ipcMain.handle('save:export', async (e, text, name) => {
  if (typeof text !== 'string' || text.length > MAX) return null;
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showSaveDialog(win, {
    title: 'Back up your Taleborn save',
    defaultPath: path.join(app.getPath('documents'), path.basename(String(name || 'Taleborn save.json'))),
    filters: [{ name: 'Taleborn save', extensions: ['json'] }],
  });
  if (r.canceled || !r.filePath) return null;
  fs.writeFileSync(r.filePath, text, 'utf8');
  return r.filePath;
});
ipcMain.handle('save:import', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showOpenDialog(win, {
    title: 'Restore a Taleborn save', defaultPath: app.getPath('documents'), properties: ['openFile'],
    filters: [{ name: 'Taleborn save', extensions: ['json', 'txt'] }],
  });
  if (r.canceled || !r.filePaths[0]) return null;
  const f = r.filePaths[0];
  if (fs.statSync(f).size > MAX) return null;
  return readText(f);
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
app.whenReady().then(() => {
  if (!gotLock) return;
  protocol.handle('taleborn', (req) => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname);
    if (!rel || rel === '/') rel = '/game/index.html';
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
});
app.on('window-all-closed', () => app.quit());
