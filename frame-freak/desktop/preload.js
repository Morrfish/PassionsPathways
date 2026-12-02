// Lets the page finish saving before the window closes.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('frameFreakDesktop', {
  onFlush: (cb) => ipcRenderer.on('flush-save', () => cb()),
  flushed: () => ipcRenderer.send('flushed'),
  ready: () => ipcRenderer.send('renderer-ready'),
});
