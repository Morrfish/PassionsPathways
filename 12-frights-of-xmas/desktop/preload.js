// The only thing the game can ask the desktop app for: quitting.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { quit: () => ipcRenderer.send('app:quit') });
