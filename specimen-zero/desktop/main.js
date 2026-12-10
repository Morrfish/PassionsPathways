// Desktop shell for Specimen Zero: opens the game in its own window.
// Files are served from a private specimenzero:// address so the game works offline
// and keeps its save (levels, DNA, stars, hats) between runs.
const { app, BrowserWindow, Menu, protocol, net, dialog } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'specimenzero', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

const ROOT = path.join(__dirname, 'app');
let mainWin = null;

// Let controller players hear sound without clicking first.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
app.on('second-instance', () => { if (mainWin) { if (mainWin.isMinimized()) mainWin.restore(); mainWin.focus(); } });

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 960, minHeight: 600, backgroundColor: '#140a22', title: 'Specimen Zero',
    icon: path.join(ROOT, 'icon-256.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12') win.webContents.toggleDevTools();
  });
  // Photo mode snapshots: ask where to save them (Pictures folder by default).
  win.webContents.session.on('will-download', (e, item) => {
    const p = dialog.showSaveDialogSync(win, { defaultPath: path.join(app.getPath('pictures'), item.getFilename()), filters: [{ name: 'PNG image', extensions: ['png'] }] });
    if (p) item.setSavePath(p); else item.cancel();
  });
  win.loadURL('specimenzero://app/index.html');
  mainWin = win;
}

app.whenReady().then(() => {
  if (!gotLock) return;
  protocol.handle('specimenzero', (req) => {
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
