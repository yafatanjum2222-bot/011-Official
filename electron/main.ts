import { app, BrowserWindow, shell } from 'electron';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { autoUpdater } from 'electron-updater';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;

// Configure secure automatic updates
// Under Windows, electron-updater automatically validates that the update's Authenticode signature
// matches the running application's signature before executing the installer, preventing tampering.
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.allowPrerelease = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: "Habit & Mental State Tracker",
    frame: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true, // Run renderer process in a secure Chromium sandbox
      webSecurity: true, // Enforce Same-Origin Policy and block insecure content
    }
  });

  // Load the web app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    
    // Check for updates silently once the app is loaded
    if (process.env.NODE_ENV !== 'development') {
      autoUpdater.checkForUpdatesAndNotify().catch(err => {
        console.error("Failed to check for updates:", err);
      });
    }
  });

  // Limit navigation to prevent arbitrary web browsing
  mainWindow.webContents.on('will-navigate', (event, url) => {
    event.preventDefault();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Open external links in the default web browser instead of in-app
    if (url.startsWith('https:') || url.startsWith('http:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
