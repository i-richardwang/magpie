import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The workbench is a page to each style, since two styles' sheets cannot share a document:
// each claims the root's tokens. It reads the registry's sources as they are, one folder up.
const STYLES = ['laper', 'wren']

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), tailwindcss()],
  server: { fs: { allow: ['..'] } },
  build: {
    rollupOptions: {
      input: ['index', ...STYLES].map((page) => `${import.meta.dirname}/${page}.html`),
    },
  },
})
