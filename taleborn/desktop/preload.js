// Gives the game (which runs sandboxed) a small, fixed set of save-file calls. Nothing else from the computer.
const { contextBridge, ipcRenderer } = require('electron');
const savePath = ipcRenderer.sendSync('save:path');
contextBridge.exposeInMainWorld('TalebornDesktop', {
  savePath,
  readSave: () => ipcRenderer.invoke('save:read'),
  writeSave: (text) => ipcRenderer.invoke('save:write', String(text)),
  exportSave: (text, name) => ipcRenderer.invoke('save:export', String(text), String(name)),
  importSave: () => ipcRenderer.invoke('save:import'),
});
