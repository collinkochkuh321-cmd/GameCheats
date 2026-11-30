const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const { execFile } = require("node:child_process");
const http = require("node:http");
const { autoUpdater } = require("electron-updater");

let win;
const PORT = 38471;
let gameState = { running: false, connected: false, version: null, world: false };

function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 780, minWidth: 900, minHeight: 620,
    backgroundColor: "#101411",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, "index.html"));
}
function detectJava() {
  if (process.platform !== "win32") return Promise.resolve(false);
  return new Promise(resolve => {
    execFile("tasklist", ["/FI", "IMAGENAME eq javaw.exe", "/FO", "CSV", "/NH"],
      { windowsHide: true }, (_err, stdout) => resolve((stdout || "").toLowerCase().includes("javaw.exe")));
  });
}
function requestMod(route, method = "GET", body) {
  return new Promise(resolve => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const req = http.request({
      hostname: "127.0.0.1", port: PORT, path: route, method,
      timeout: 900, headers: data ? { "Content-Type": "application/json", "Content-Length": data.length } : {}
    }, res => {
      let raw = "";
      res.on("data", chunk => raw += chunk);
      res.on("end", () => { try { resolve(JSON.parse(raw)); } catch { resolve(null); } });
    });
    req.on("error", () => resolve(null));
    req.on("timeout", () => { req.destroy(); resolve(null); });
    if (data) req.write(data);
    req.end();
  });
}
async function refreshState() {
  const running = await detectJava();
  const status = await requestMod("/status");
  gameState = {
    running,
    connected: !!status,
    version: status?.version || null,
    world: !!status?.world
  };
  if (win && !win.isDestroyed()) win.webContents.send("game-state", gameState);
}
ipcMain.handle("get-state", () => gameState);
ipcMain.handle("check-for-updates", async () => {
  try {
    const result = await autoUpdater.checkForUpdates();
    return { ok: true, updateAvailable: !!result?.updateInfo && result.updateInfo.version !== app.getVersion(), version: result?.updateInfo?.version || null };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});
ipcMain.handle("set-cheat", async (_event, id, value) => {
  const allowed = ["invincible", "no_hunger", "fly", "no_fall", "speed", "jump"];
  if (!allowed.includes(id)) return { ok: false, error: "Unbekannte Funktion" };
  return (await requestMod("/cheat", "POST", { id, value })) || { ok: false, error: "Minecraft-Mod nicht erreichbar" };
});
ipcMain.handle("set-world", async (_event, id, value) => {
  if (!["freeze_time", "always_day"].includes(id)) return { ok: false };
  return (await requestMod("/world", "POST", { id, value })) || { ok: false, error: "Minecraft-Mod nicht erreichbar" };
});
ipcMain.handle("set-speed", async (_event, value) => {
  const speed = Math.max(0.5, Math.min(5, Number(value) || 1));
  return (await requestMod("/speed", "POST", { value: speed })) || { ok: false, error: "Minecraft-Mod nicht erreichbar" };
});
app.whenReady().then(() => {
  createWindow();
  refreshState();
  setInterval(refreshState, 1500);
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
