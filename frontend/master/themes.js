const manifests = import.meta.glob('../src/themes/*/theme.json', { eager: true, import: 'default' })
const entries = import.meta.glob('../src/themes/*/index.jsx')

export const themes = Object.fromEntries(Object.values(manifests).map((manifest) => [
  manifest.id,
  { ...manifest, load: entries['../src/themes/' + manifest.id + '/' + manifest.entry] },
]))

export const defaultTheme = Object.hasOwn(themes, 'traditional') ? 'traditional' : Object.keys(themes)[0]

export function resolveTheme(value) {
  return Object.hasOwn(themes, value) ? value : defaultTheme
}

export function prepareTheme(theme) {
  if (!theme.fontStylesheet) return
  document.documentElement.classList.add('js')
  const fonts = document.createElement('link')
  fonts.rel = 'stylesheet'
  fonts.href = theme.fontStylesheet
  document.head.append(fonts)
}
