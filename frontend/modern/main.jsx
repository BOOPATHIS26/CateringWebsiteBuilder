import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Modern from '../src/themes/modern/index.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode><Modern /></StrictMode>,
)
