import { createRoot } from 'react-dom/client'
import { prepareTheme, themes } from '../master/themes.js'

const root = createRoot(document.getElementById('root'))

async function showPreview() {
  const url = new URL(window.location.href)
  const key = url.searchParams.get('snapshot') || sessionStorage.getItem('builder-preview-snapshot')
  if (!key) throw new Error('Open a preview from the dashboard.')
  sessionStorage.setItem('builder-preview-snapshot', key)
  const response = await fetch('/api/preview/' + encodeURIComponent(key))
  const body = await response.json()
  if (!response.ok) throw new Error(body.detail || 'Could not load the preview.')
  if (!Object.hasOwn(themes, body.theme)) throw new Error('That theme is unavailable. Rebuild the dashboard.')
  window.__cateringPreviewConfig = body.config
  prepareTheme(themes[body.theme])
  const { default: Theme } = await themes[body.theme].load()
  root.render(<Theme />)
}
showPreview().catch((error) => root.render(<p role="alert">{error.message}</p>))
