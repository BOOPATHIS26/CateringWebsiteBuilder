export function valueAt(config, path) {
  return path.reduce((value, key) => value?.[key], config)
}

export function changed(config, path, value) {
  const next = structuredClone(config)
  valueAt(next, path.slice(0, -1))[path.at(-1)] = value
  return next
}

export function assetSlots(config) {
  return [
    { label: 'Business logo', path: ['businessConfig', 'logo'] },
    ...Object.entries({
      homeHero: 'Homepage banner', menuHero: 'Menu page banner', homeCta: 'Homepage call to action',
      menuCta: 'Menu call to action', menuBackground: 'Menu background', defaultCta: 'Default call to action',
    }).map(([key, label]) => ({ label, path: ['contentConfig', 'images', key] })),
    ...config.menuConfig.dishes.map((dish, index) => ({ label: 'Dish · ' + dish.name, path: ['menuConfig', 'dishes', index, 'image'] })),
    ...config.contentConfig.services.items.map((item, index) => ({ label: 'Service · ' + item.title, path: ['contentConfig', 'services', 'items', index, 'image'] })),
  ]
}
