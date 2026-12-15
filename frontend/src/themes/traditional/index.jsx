import './styles/bootstrap.min.css'
import './styles/style.css'
import './styles/site.css'
import { useEffect } from 'react'
import { isMenuPath, normalizePath } from '../../shared/routes.js'
import HomePage from './pages/HomePage.jsx'
import MenusPage from './pages/MenusPage.jsx'

const sectionRoutes = {
  '/main': 'main',
  '/hero': 'hero',
  '/services': 'services',
  '/dishes': 'dishes',
  '/how-it-works': 'how',
  '/quote': 'quote',
  '/stats': 'stats',
  '/dietary': 'dietary',
  '/call-to-action': 'cta',
  '/packages': 'menus',
  '/menu-styles': 'menus',
  '/sample-menus': 'menus',
}

export default function Traditional() {
  const path = normalizePath(window.location.pathname)
  const isMenusPage = isMenuPath(path)
  const sectionId = sectionRoutes[path]

  useEffect(() => {
    if (sectionId) document.getElementById(sectionId)?.scrollIntoView()
  }, [sectionId])

  return isMenusPage ? <MenusPage /> : <HomePage />
}
