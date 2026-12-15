import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import Ajv from 'ajv'
import { defineConfig } from 'vite'

const configDir = resolve(process.env.CATERING_CONFIG_DIR || fileURLToPath(new URL('../config/', import.meta.url)))
const names = ['businessConfig', 'menuConfig', 'contentConfig']
const moduleId = 'virtual:catering-config'

function readJson(name) {
  const file = resolve(configDir, name + '.json')
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error('Cannot read catering configuration ' + file + ': ' + error.message)
  }
}

function loadPublicConfig() {
  const files = Object.fromEntries(names.map((name) => [name, readJson(name)]))
  const ajv = new Ajv({ allErrors: true })
  const validate = ajv.compile(readJson('publicConfig.schema'))
  if (!validate(files)) {
    throw new Error('Invalid catering configuration: ' + ajv.errorsText(validate.errors, { separator: '\n' }))
  }
  const menu = files.menuConfig
  const byId = new Map(menu.dishes.map((dish) => [dish.id, dish]))
  if (byId.size !== menu.dishes.length || new Set(menu.eventTypes.map(({ id }) => id)).size !== menu.eventTypes.length) {
    throw new Error('Invalid menuConfig.json: dish IDs and event IDs must be unique.')
  }
  for (const id of menu.featuredDishes) {
    if (!byId.has(id)) throw new Error('Invalid menuConfig.json: unknown featured dish ' + id)
  }
  for (const id of menu.dailyMenu) {
    if (byId.get(id)?.dailyPrice == null) throw new Error('Invalid menuConfig.json: daily item requires a dish and price: ' + id)
  }
  return files
}

function publicConfigPlugin() {
  return {
    name: 'catering-public-config',
    buildStart() {
      for (const name of [...names, 'publicConfig.schema']) this.addWatchFile(resolve(configDir, name + '.json'))
      loadPublicConfig()
    },
    resolveId(id) {
      if (id === moduleId) return '\0' + id
    },
    load(id) {
      if (id === '\0' + moduleId) return 'export default ' + JSON.stringify(loadPublicConfig())
    },
    configureServer(server) {
      server.watcher.add([...names, 'publicConfig.schema'].map((name) => resolve(configDir, name + '.json')))
      server.watcher.on('change', (file) => {
        if (![...names, 'publicConfig.schema'].some((name) => resolve(file) === resolve(configDir, name + '.json'))) return
        const module = server.moduleGraph.getModuleById('\0' + moduleId)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      })
    },
    transformIndexHtml(html) {
      const { businessConfig: business, menuConfig: menu } = loadPublicConfig()
      const escape = (value) => value.replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
      })[char])
      return html
        .replace('CATERING_PAGE_TITLE', () => escape(business.seo.homeTitle.replaceAll('{businessName}', () => business.name)))
        .replace('CATERING_PAGE_DESCRIPTION', () => escape(business.seo.homeDescription.replace(/\{(businessName|address|contactName|mealOptions)\}/g, (_, key) => ({
          businessName: business.name,
          address: business.contact.address,
          contactName: business.contact.name,
          mealOptions: menu.mealOptions.join(', '),
        })[key])))
    },
  }
}

export default defineConfig({
  plugins: [react(), publicConfigPlugin()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/health': 'http://127.0.0.1:8000',
    },
  },
})
