// Lets the page finish saving before the window closes, and hands over files opened from Explorer.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('inkDojoDesktop', {
  onFlush: (cb) => ipcRenderer.on('flush-save', () => cb()),
  flushed: () => ipcRenderer.send('flushed'),
  ready: () => ipcRenderer.send('renderer-ready'),
  onOpenFiles: (cb) => ipcRenderer.on('open-files', (_e, files) => cb(files)),
});
