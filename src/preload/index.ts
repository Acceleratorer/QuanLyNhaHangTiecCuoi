// Cầu nối IPC: chỉ đưa đúng các hàm của Bridge vào giao diện, không lộ ipcRenderer.
import { contextBridge, ipcRenderer } from 'electron'
import type { Bridge } from '../shared/api'

const bridge: Bridge = {
  call: (channel, input) => ipcRenderer.invoke('api', channel, input),
  dbStatus: () => ipcRenderer.invoke('db:status'),
  dbConfigure: (input) => ipcRenderer.invoke('db:configure', input),
  savePdf: (name) => ipcRenderer.invoke('file:pdf', name),
  saveCsv: (name, rows) => ipcRenderer.invoke('file:csv', name, rows)
}

contextBridge.exposeInMainWorld('api', bridge)
