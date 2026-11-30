const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("gameCheats", {
  getState: () => ipcRenderer.invoke("get-state"),
  checkForUpdates: () => ipcRenderer.invoke("check-for-updates"),
  onUpdateStatus: callback => ipcRenderer.on("update-status", (_event, status) => callback(status)),
  setCheat: (id, value) => ipcRenderer.invoke("set-cheat", id, value),
  setWorld: (id, value) => ipcRenderer.invoke("set-world", id, value),
  setSpeed: value => ipcRenderer.invoke("set-speed", value),
  onState: callback => ipcRenderer.on("game-state", (_event, state) => callback(state))
});
