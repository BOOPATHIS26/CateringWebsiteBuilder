import { fileURLToPath } from 'node:url'
import { defineConfig, mergeConfig } from 'vite'
import sharedConfig from './vite.config.js'

const frontend = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig(mergeConfig(sharedConfig, {
  root: fileURLToPath(new URL('./modern/', import.meta.url)),
  envDir: frontend,
  publicDir: fileURLToPath(new URL('./public/', import.meta.url)),
  server: { fs: { allow: [frontend] } },
  build: {
    outDir: fileURLToPath(new URL('./dist-modern/', import.meta.url)),
    emptyOutDir: true,
  },
}))
