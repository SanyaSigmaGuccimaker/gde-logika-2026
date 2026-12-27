const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('glStage', {
  isElectron: true,
  send: (message) => ipcRenderer.send('gl:relay', message),
  onMessage: (callback) => {
    const listener = (_event, message) => callback(message);
    ipcRenderer.on('gl:message', listener);
    return () => ipcRenderer.removeListener('gl:message', listener);
  },
  openGuest: () => ipcRenderer.send('gl:open-guest'),
  toggleGuestFullscreen: () => ipcRenderer.send('gl:toggle-guest-fullscreen'),
  getGuestOpen: () => ipcRenderer.invoke('gl:guest-open'),
  onGuestOpenChange: (callback) => {
    const listener = (_event, isOpen) => callback(isOpen);
    ipcRenderer.on('gl:guest-open-changed', listener);
    return () => ipcRenderer.removeListener('gl:guest-open-changed', listener);
  },
});
