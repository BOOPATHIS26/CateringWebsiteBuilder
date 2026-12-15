const menuPaths = new Set(['/menus', '/packages', '/menu-styles', '/sample-menus'])

export function normalizePath(pathname) {
  return pathname.replace(/\/+$/, '') || '/'
}

export function isMenuPath(path) {
  return menuPaths.has(path)
}
