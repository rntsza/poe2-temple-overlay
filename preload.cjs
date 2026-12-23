const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('temple',{
  getState:()=>ipcRenderer.invoke('state:get'),
  capture:()=>ipcRenderer.invoke('capture:one'),
  plan:()=>ipcRenderer.invoke('plan:read'),
  setShortcut:(action,value)=>ipcRenderer.invoke('shortcut:set',action,value),
  setLanguage:(value)=>ipcRenderer.invoke('language:set',value),
  setOpacity:(value)=>ipcRenderer.invoke('opacity:set',value),
  setCalibration:(value)=>ipcRenderer.invoke('calibration:set',value),
  setMode:(mode)=>ipcRenderer.invoke('mode:set',mode),
  toggleSettings:()=>ipcRenderer.invoke('settings:toggle'),
  showPlanner:()=>ipcRenderer.invoke('planner:show'),
  nextStep:()=>ipcRenderer.invoke('markers:next'),
  hideMarkers:()=>ipcRenderer.invoke('markers:hide'),
  onState:(fn)=>ipcRenderer.on('state:changed',(_,data)=>fn(data)),
  onMarkers:(fn)=>ipcRenderer.on('markers:draw',(_,data)=>fn(data))
});

