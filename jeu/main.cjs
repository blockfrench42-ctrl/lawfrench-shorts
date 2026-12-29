const { app, BrowserWindow, Menu } = require('electron');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
Menu.setApplicationMenu(null);
app.whenReady().then(() => {
  const f = new BrowserWindow({ width: 1600, height: 900, fullscreen: !process.argv.includes('--fenetre'), backgroundColor: '#0b0d10', title: 'Horizon Corse', webPreferences: { backgroundThrottling: false } });
  f.loadFile('index.html');
  f.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') f.setFullScreen(!f.isFullScreen()); });
});
app.on('window-all-closed', () => app.quit());
