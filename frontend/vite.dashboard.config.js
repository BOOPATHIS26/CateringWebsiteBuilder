import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const local = (name) => fileURLToPath(new URL(name, import.meta.url))

export default defineConfig({
  root: local('./dashboard/'),
  publicDir: false,
  plugins: [
    react(),
    {
      name: 'dashboard-preview-adapters',
      resolveId(id, importer) {
        if (id === 'virtual:catering-config') return '\0dashboard-preview-config'
        if (id === './api.js' && importer?.replaceAll('\\', '/').includes('/src/shared/')) {
          return local('./dashboard/previewApi.js')
        }
      },
      load(id) {
        if (id === '\0dashboard-preview-config') return 'export default window.__cateringPreviewConfig'
      },
    },
  ],
  build: {
    outDir: local('./dist-dashboard/'),
    emptyOutDir: true,
    rolldownOptions: { input: [local('./dashboard/index.html'), local('./dashboard/preview.html')] },
  },
})
