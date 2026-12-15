import config from 'virtual:catering-config'

export const { businessConfig: business, menuConfig: menu, contentConfig: content } = config
const fontStacks = {
  system: 'system-ui, sans-serif',
  georgia: 'Georgia, serif',
  arial: 'Arial, sans-serif',
  trebuchet: '"Trebuchet MS", sans-serif',
}

for (const [key, value] of Object.entries(business.appearance ?? {})) {
  const cssValue = key.endsWith('Font') ? fontStacks[value] : value
  if (cssValue) document.documentElement.style.setProperty('--site-' + key, cssValue)
}

export const contact = business.contact
export const phoneLabel = contact.phone.replace(/^(\+1)(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3-$4')
export const phoneLink = 'tel:' + contact.phone
export const imagePath = (path) => path || content.images.placeholder
export const fill = (text) => text.replace(/\{(businessName|address|contactName|mealOptions)\}/g, (_, key) => ({
  businessName: business.name,
  address: contact.address,
  contactName: contact.name,
  mealOptions: menu.mealOptions.join(', '),
})[key])
const amount = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
export const formatPrice = (price) => menu.currencyPrefix + amount.format(price)
const dishes = new Map(menu.dishes.map((dish) => [dish.id, dish]))
export const featuredDishes = menu.featuredDishes.map((id) => dishes.get(id))
export const dailyDishes = menu.dailyMenu.map((id) => dishes.get(id))
