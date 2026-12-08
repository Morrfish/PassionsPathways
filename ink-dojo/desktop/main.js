// Desktop shell for Ink Dojo: opens the app in its own window.
// Files are served from a private inkdojo:// address so the app works offline and
// keeps its projects between runs (saved in the user's AppData folder).
const { app, BrowserWindow, Menu, protocol, net, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'inkdojo', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

const ROOT = path.join(__dirname, 'app');
const OPENABLE = /\.(inkdojo|psd|psb|ora|png|jpe?g|webp)$/i;
let mainWin = null, pageReady = false, allowClose = false, pending = [];

// files given on the command line (double-clicking an .inkdojo file, or "Open with")
function filesFrom(argv){ return argv.slice(1).filter(a => OPENABLE.test(a) && fs.existsSync(a)); }
function sendFiles(files){
  if (!files.length) return;
  if (!pageReady){ pending.push(...files); return; }
  mainWin.webContents.send('open-files', files.map(f => ({ name: path.basename(f), data: fs.readFileSync(f) })));
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
app.on('second-instance', (_e, argv) => {
  if (mainWin){ if (mainWin.isMinimized()) mainWin.restore(); mainWin.focus(); }
  sendFiles(filesFrom(argv));
});
ipcMain.on('renderer-ready', () => { pageReady = true; const f = pending; pending = []; sendFiles(f); });
ipcMain.on('flushed', () => { allowClose = true; if (mainWin) mainWin.close(); });

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 960, minWidth: 1000, minHeight: 640, backgroundColor: '#0b0807', title: 'Ink Dojo',
    icon: path.join(ROOT, 'icon-256.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.maximize();
  // links (like Page Studio on the website) open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    else if (url.includes('/page-studio/')) shell.openExternal('https://morrfish.github.io/PassionsPathways/page-studio/');
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12') win.webContents.toggleDevTools();
  });
  // ask where to save exports (PSDs, PNGs, Page Studio files…)
  win.webContents.session.on('will-download', (e, item) => {
    const p = dialog.showSaveDialogSync(win, { defaultPath: path.join(app.getPath('documents'), item.getFilename()) });
    if (p) item.setSavePath(p); else item.cancel();
  });
  // let the page finish saving before the window closes
  win.on('close', (e) => {
    if (allowClose || !pageReady) return;
    e.preventDefault();
    win.webContents.send('flush-save');
    setTimeout(() => { allowClose = true; if (!win.isDestroyed()) win.close(); }, 4000);
  });
  win.loadURL('inkdojo://app/index.html');
  mainWin = win;
  pending.push(...filesFrom(process.argv));
}

app.whenReady().then(() => {
  if (!gotLock) return;
  protocol.handle('inkdojo', (req) => {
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
