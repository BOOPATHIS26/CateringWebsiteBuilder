import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { prepareTheme, resolveTheme, themes } from './themes.js'
import { PreviewBar } from './PreviewBar.jsx'
import './preview.css'

const themeKey = 'catering-preview-theme'
const toolbarKey = 'catering-preview-toolbar'
const page = new URL(window.location.href)

function getPreference(name) {
  try {
    return window.sessionStorage.getItem(name)
  } catch {
    return null
  }
}

function savePreferences(theme, showToolbar) {
  try {
    window.sessionStorage.setItem(themeKey, theme)
    window.sessionStorage.setItem(toolbarKey, showToolbar ? '1' : '0')
  } catch {
    // The current URL still works when storage is disabled.
  }
}

const selected = resolveTheme(page.searchParams.get('theme') ?? getPreference(themeKey))
const showToolbar = (page.searchParams.get('preview') ?? getPreference(toolbarKey)) !== '0'
savePreferences(selected, showToolbar)

if (showToolbar) document.documentElement.dataset.previewBar = selected
prepareTheme(themes[selected])

function previewUrl(theme, toolbar) {
  const url = new URL(page)
  url.searchParams.set('theme', theme)
  url.searchParams.set('preview', toolbar ? '1' : '0')
  return url.href
}

const toolbar = showToolbar && (
  <PreviewBar
    selected={selected}
    switchTheme={(theme) => window.location.assign(previewUrl(theme, true))}
    cleanUrl={previewUrl(selected, false)}
  />
)

const root = createRoot(document.getElementById('root'))

themes[selected].load().then(({ default: Theme }) => {
  root.render(
    <StrictMode>
      {toolbar}
      <Theme />
    </StrictMode>,
  )
}).catch((error) => {
  console.error(error)
  root.render(
    <>
      {toolbar}
      <p role="alert">The preview could not load. Reload the page to try again.</p>
    </>,
  )
})
