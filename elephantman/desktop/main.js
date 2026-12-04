// Desktop shell for Elephantman Destroys the World: opens the game in its own window.
// Progress (Smash Bucks, upgrades, levels, bonuses) is kept in the app's own storage under %APPDATA%.
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 540, backgroundColor: '#0b0e1a',
    title: 'Elephantman Destroys the World', icon: path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.maximize();
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));   // the game never needs another window
  win.webContents.on('will-navigate', e => e.preventDefault());       // and never leaves its own page
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') win.setFullScreen(!win.isFullScreen());
  });
  win.loadFile(path.join(__dirname, 'game', 'index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
