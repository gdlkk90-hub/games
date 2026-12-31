// Keep Node APIs isolated; only a narrow native action is exposed.
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('aetherisDesktop',{
 exitGame:()=>ipcRenderer.invoke('aetheris:exit-game')
});
