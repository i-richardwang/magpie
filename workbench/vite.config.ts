import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The workbench: one page, index.html, drawn by the style its address names (src/app.tsx). It
// reads the registry's sources as they are, one folder up.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), tailwindcss()],
  server: { fs: { allow: ['..'] } },
})
