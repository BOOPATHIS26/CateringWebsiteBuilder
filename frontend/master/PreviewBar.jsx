import { themes } from './themes.js'

export function PreviewBar({ selected, switchTheme, cleanUrl }) {
  return (
    <aside className="theme-preview-bar" aria-label="Theme preview controls">
      <label htmlFor="preview-theme">Theme</label>
      <select id="preview-theme" value={selected} onChange={(event) => switchTheme(event.target.value)}>
        {Object.entries(themes).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
      </select>
      <a href={cleanUrl} target="_blank" rel="noopener" aria-label="Open preview without controls in a new tab">Open preview ↗</a>
    </aside>
  )
}
