import { business, dailyDishes, formatPrice, phoneLink, phoneLabel } from '../src/businessConfig.js'

export function submitQuote() {
  return Promise.resolve()
}

export function requestChatReply({ message }) {
  const asksMenu = /menu|price|dish/i.test(message)
  const reply = asksMenu
    ? dailyDishes.map((dish) => dish.name + ' · ' + formatPrice(dish.dailyPrice)).join('\n')
    : business.name + ' can be reached at ' + phoneLabel + '.'
  return Promise.resolve({
    reply: 'Preview only. ' + reply,
    actions: asksMenu ? [{ label: 'View menu', href: '/menus' }] : [{ label: 'Call', href: phoneLink }],
  })
}
