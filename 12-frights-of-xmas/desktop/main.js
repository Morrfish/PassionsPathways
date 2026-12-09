// Desktop (Steam) shell for The 12 Frights of Xmas: opens the game full screen in its own window.
// Files are served from a private frights:// address, so the game runs offline.
// F11 or Alt+Enter: full screen on/off. Saves live in the app's own browser storage
// (%APPDATA%\The 12 Frights of Xmas\Local Storage).
const { app, BrowserWindow, Menu, protocol, net, ipcMain } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'frights', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);
const ROOT = path.join(__dirname, 'app');

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 540, fullscreen: true, backgroundColor: '#050203',
    title: 'The 12 Frights of Xmas', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('frights://')) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.loadURL('frights://app/index.html');
}

ipcMain.on('app:quit', () => app.quit());

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
app.whenReady().then(() => {
  if (!gotLock) return;
  protocol.handle('frights', (req) => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname);
    if (!rel || rel === '/') rel = '/index.html';
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT + path.sep)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
});
app.on('window-all-closed', () => app.quit());
