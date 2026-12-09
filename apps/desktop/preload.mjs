import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("papagedon", {
  getInfo: () => ipcRenderer.invoke("app:getInfo"),
  listThemes: () => ipcRenderer.invoke("themes:list"),
  saveTheme: (theme) => ipcRenderer.invoke("themes:save", theme),
  launchPlayer: (args) => ipcRenderer.invoke("player:launch", args),
  stopPlayer: () => ipcRenderer.invoke("player:stop"),
  setGeminiKey: (key) => ipcRenderer.invoke("ai:setKey", key),
  generateTheme: (prompt) => ipcRenderer.invoke("ai:generateTheme", prompt),
  onPlayerLog: (cb) => {
    const listener = (_event, data) => cb(data);
    ipcRenderer.on("player:log", listener);
    return () => ipcRenderer.removeListener("player:log", listener);
  },
  onPlayerStatus: (cb) => {
    const listener = (_event, data) => cb(data);
    ipcRenderer.on("player:status", listener);
    return () => ipcRenderer.removeListener("player:status", listener);
  },
});
