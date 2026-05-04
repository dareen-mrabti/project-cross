const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let addWindow;
let artworks = [];
let currentFilePath = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    resizable: false,
    center: true,
    title: 'Art Tracker',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createAddWindow() {
  if (addWindow) {
    addWindow.focus();
    return;
  }

  addWindow = new BrowserWindow({
    width: 480,
    height: 520,
    resizable: false,
    center: true,
    parent: mainWindow,
    modal: false,
    title: 'Add New Artwork',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  addWindow.loadFile('add.html');

  addWindow.on('closed', () => {
    addWindow = null;
  });
}

function sendArtworksToMainWindow() {
  if (mainWindow) {
    mainWindow.webContents.send('artworks-updated', artworks);
  }
}

function saveArtworksToFile(filePath) {
  fs.writeFileSync(filePath, JSON.stringify(artworks, null, 2), 'utf8');
  currentFilePath = filePath;
}

function loadArtworksFromFile(filePath) {
  const fileData = fs.readFileSync(filePath, 'utf8');
  const parsedData = JSON.parse(fileData);

  if (!Array.isArray(parsedData)) {
    throw new Error('Selected file does not contain a valid artwork list.');
  }

  artworks = parsedData;
  currentFilePath = filePath;
  sendArtworksToMainWindow();
}

function createApplicationMenu() {
  const menuTemplate = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New Artwork',
          accelerator: 'CmdOrCtrl+N',
          click: createAddWindow
        },
        {
          label: 'Open File',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const result = await dialog.showOpenDialog(mainWindow, {
              title: 'Open Artworks File',
              filters: [{ name: 'JSON Files', extensions: ['json'] }],
              properties: ['openFile']
            });

            if (result.canceled || result.filePaths.length === 0) {
              return;
            }

            try {
              loadArtworksFromFile(result.filePaths[0]);
            } catch (error) {
              dialog.showErrorBox('Open File Error', error.message);
            }
          }
        },
        {
          label: 'Save File',
          accelerator: 'CmdOrCtrl+S',
          click: async () => {
            try {
              if (!currentFilePath) {
                const result = await dialog.showSaveDialog(mainWindow, {
                  title: 'Save Artworks File',
                  defaultPath: 'artworks.json',
                  filters: [{ name: 'JSON Files', extensions: ['json'] }]
                });

                if (result.canceled || !result.filePath) {
                  return;
                }

                saveArtworksToFile(result.filePath);
              } else {
                saveArtworksToFile(currentFilePath);
              }
            } catch (error) {
              dialog.showErrorBox('Save File Error', error.message);
            }
          }
        },
        { type: 'separator' },
        {
          label: 'Quit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => app.quit()
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (mainWindow) {
              mainWindow.reload();
            }
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  createMainWindow();
  createApplicationMenu();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});

ipcMain.on('request-artworks', () => {
  sendArtworksToMainWindow();
});

ipcMain.on('open-add-window', () => {
  createAddWindow();
});

ipcMain.on('add-artwork', (event, artwork) => {
  const newArtwork = {
    id: Date.now(),
    title: artwork.title,
    artist: artwork.artist,
    description: artwork.description
  };

  artworks.push(newArtwork);
  sendArtworksToMainWindow();

  if (addWindow) {
    addWindow.close();
  }
});

ipcMain.on('delete-artwork', (event, artworkId) => {
  artworks = artworks.filter((artwork) => artwork.id !== artworkId);
  sendArtworksToMainWindow();
});
