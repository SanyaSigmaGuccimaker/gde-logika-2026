const { app, BrowserWindow, Menu, ipcMain, screen } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const DEV_URL = process.env.VITE_DEV_SERVER_URL;
const isDev = Boolean(DEV_URL);

let hostWindow = null;
let guestWindow = null;
let singleDisplay = true;

function loadScreen(win, role) {
  if (isDev) {
    win.loadURL(`${DEV_URL}/?screen=${role}`);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'), {
      query: { screen: role },
    });
  }
}

function notifyGuestState() {
  if (hostWindow && !hostWindow.isDestroyed()) {
    hostWindow.webContents.send('gl:guest-open-changed', Boolean(guestWindow && !guestWindow.isDestroyed()));
  }
}

function createHostWindow() {
  hostWindow = new BrowserWindow({
    width: 1500,
    height: 940,
    minWidth: 1080,
    minHeight: 720,
    title: 'Где логика? — Панель ведущего',
    backgroundColor: '#f5f1ff',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });

  hostWindow.once('ready-to-show', () => hostWindow.show());
  hostWindow.on('closed', () => {
    hostWindow = null;
    if (guestWindow && !guestWindow.isDestroyed()) {
      guestWindow.destroy();
    }
  });

  loadScreen(hostWindow, 'host');
}

function createGuestWindow() {
  if (guestWindow && !guestWindow.isDestroyed()) {
    guestWindow.focus();
    return;
  }

  const primary = screen.getPrimaryDisplay();
  const displays = screen.getAllDisplays();
  const external = displays.find((display) => display.id !== primary.id);
  singleDisplay = !external;

  const options = {
    title: 'Где логика? — Гостевой экран',
    backgroundColor: '#07051a',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  };

  if (external) {
    const { x, y, width, height } = external.bounds;
    Object.assign(options, { x, y, width, height, fullscreen: true, frame: false });
  } else {
    const area = primary.workArea;
    const width = Math.min(1120, Math.max(720, area.width - 80));
    const height = Math.round((width * 9) / 16);
    Object.assign(options, {
      width,
      height,
      x: Math.round(area.x + area.width - width - 24),
      y: Math.round(area.y + area.height - height - 24),
      minWidth: 640,
      minHeight: 360,
      frame: true,
    });
  }

  guestWindow = new BrowserWindow(options);
  guestWindow.once('ready-to-show', () => {
    if (!guestWindow) return;
    guestWindow.show();
    if (external) guestWindow.setFullScreen(true);
  });
  guestWindow.on('closed', () => {
    guestWindow = null;
    notifyGuestState();
  });

  loadScreen(guestWindow, 'guest');
  notifyGuestState();
}

function toggleGuestFullscreen() {
  if (!guestWindow || guestWindow.isDestroyed()) return;
  if (guestWindow.isFullScreen()) {
    guestWindow.setFullScreen(false);
    if (singleDisplay) {
      setTimeout(() => {
        if (!guestWindow || guestWindow.isDestroyed()) return;
        guestWindow.setSize(960, 540);
        guestWindow.center();
      }, 350);
    }
  } else {
    guestWindow.setFullScreen(true);
  }
}

ipcMain.on('gl:relay', (event, message) => {
  if (!message || typeof message.type !== 'string') return;
  const fromHost = hostWindow && !hostWindow.isDestroyed() && event.sender === hostWindow.webContents;
  const target = fromHost ? guestWindow : hostWindow;
  if (target && !target.isDestroyed()) {
    target.webContents.send('gl:message', message);
  }
});

ipcMain.on('gl:open-guest', () => createGuestWindow());
ipcMain.on('gl:toggle-guest-fullscreen', () => toggleGuestFullscreen());
ipcMain.handle('gl:guest-open', () => Boolean(guestWindow && !guestWindow.isDestroyed()));

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (hostWindow && !hostWindow.isDestroyed()) {
      if (hostWindow.isMinimized()) hostWindow.restore();
      hostWindow.focus();
    }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createHostWindow();
    createGuestWindow();
  });

  app.on('activate', () => {
    if (!hostWindow) createHostWindow();
  });

  app.on('window-all-closed', () => app.quit());
}
