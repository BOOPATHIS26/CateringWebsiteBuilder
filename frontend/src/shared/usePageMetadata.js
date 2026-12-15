import { useEffect } from 'react'
import { business, fill } from '../businessConfig.js'

export function usePageMetadata(isMenu) {
  const { homeTitle, homeDescription, menuTitle, menuDescription } = business.seo
  const title = fill(isMenu ? menuTitle : homeTitle)
  const description = fill(isMenu ? menuDescription : homeDescription)

  useEffect(() => {
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
