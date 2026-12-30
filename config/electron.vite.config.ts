// Gộp toàn bộ thư viện vào out/ nên bản cài không cần kèm node_modules.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

export default defineConfig({
  main: { build: { externalizeDeps: false, rollupOptions: { external: ['pg-native'] } } },
  preload: { build: { externalizeDeps: false } },
  renderer: { plugins: [react()] }
})
