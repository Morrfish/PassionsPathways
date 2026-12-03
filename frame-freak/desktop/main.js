// Desktop shell for Frame Freak: opens the app in its own window.
// Files are served from a private framefreak:// address so the app works offline,
// keeps its library between runs, and can use the microphone.
const { app, BrowserWindow, Menu, protocol, net, dialog, ipcMain, session, shell } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'framefreak', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

const ROOT = path.join(__dirname, 'app');
let mainWin = null;
let pageReady = false;
let allowClose = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
app.on('second-instance', () => { if (mainWin) { if (mainWin.isMinimized()) mainWin.restore(); mainWin.focus(); } });
ipcMain.on('renderer-ready', () => { pageReady = true; });
ipcMain.on('flushed', () => { allowClose = true; if (mainWin) mainWin.close(); });

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1000, minHeight: 640, backgroundColor: '#1a0f2b', title: 'Frame Freak',
    icon: path.join(ROOT, 'icon-256.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  // web links (like YouTube's upload page) open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12') win.webContents.toggleDevTools();
  });
  // Ask where to save videos, photos and library files.
  win.webContents.session.on('will-download', (e, item) => {
    const p = dialog.showSaveDialogSync(win, { defaultPath: path.join(app.getPath('videos'), item.getFilename()) });
    if (p) item.setSavePath(p); else item.cancel();
  });
  // Let the page finish saving the scene before the window closes.
  win.on('close', (e) => {
    if (allowClose || !pageReady) return;
    e.preventDefault();
    win.webContents.send('flush-save');
    setTimeout(() => { allowClose = true; if (!win.isDestroyed()) win.close(); }, 3000);
  });
  win.loadURL('framefreak://app/index.html');
  mainWin = win;
}

app.whenReady().then(() => {
  if (!gotLock) return;
  // Microphone is used for live lip sync and recording voice lines.
  session.defaultSession.setPermissionRequestHandler((_wc, permission, cb) => cb(permission === 'media' || permission === 'clipboard-read'));
  session.defaultSession.setPermissionCheckHandler((_wc, permission) => permission === 'media' || permission === 'clipboard-read');
  protocol.handle('framefreak', (req) => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname);
    if (!rel || rel === '/') rel = '/index.html';
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
});
app.on('window-all-closed', () => app.quit());
