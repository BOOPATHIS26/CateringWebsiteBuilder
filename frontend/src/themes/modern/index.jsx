import { useEffect } from 'react'
import { isMenuPath, normalizePath } from '../../shared/routes.js'
import { usePageMetadata } from '../../shared/usePageMetadata.js'
import { business, contact, content, fill, phoneLabel, phoneLink } from '../../businessConfig.js'
import { HomePage, MenuPage } from './Pages.jsx'
import { QuoteSection } from './QuoteSection.jsx'
import { Chat } from './Chat.jsx'
import './modern.css'

const sections = {
  '/main': 'main', '/hero': 'hero', '/services': 'services', '/dishes': 'dishes',
  '/how-it-works': 'how', '/quote': 'quote', '/stats': 'stats', '/dietary': 'dietary',
  '/call-to-action': 'cta', '/packages': 'menus', '/menu-styles': 'menus', '/sample-menus': 'menus',
}

function Header({ isMenu }) {
  return (
    <header className="m-header">
      <div className="m-shell m-header-inner">
        <a className="m-brand" href="/">
          {business.logo && <img src={business.logo} width="36" height="36" alt="" />}
          {business.name}<span aria-hidden="true">.</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="/services">Services</a>
          <a href="/menus" aria-current={isMenu ? 'page' : undefined}>Menus</a>
          <a href="/quote" className="m-button m-button-small">Get a quote</a>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="m-footer">
      <div className="m-shell m-footer-grid">
        <div><a className="m-brand" href="/">{business.name}<span aria-hidden="true">.</span></a><p>{fill(content.about)}</p></div>
        <div><h2>Explore</h2><a href="/services">Services</a><a href="/menus">Menus</a><a href="/quote">Get a quote</a></div>
        <div>
          <h2>Get in touch</h2><span>{contact.name}</span><span>{contact.address}</span><a href={phoneLink}>{phoneLabel}</a>
          {contact.email && <a href={'mailto:' + contact.email}>{contact.email}</a>}
          {contact.whatsapp && <a href={'https://wa.me/' + contact.whatsapp.slice(1)}>WhatsApp</a>}
          {contact.socialLinks.map(({ label, url }) => <a href={url} key={url}>{label}</a>)}
        </div>
      </div>
    </footer>
  )
}

export default function Modern() {
  const path = normalizePath(window.location.pathname)
  const isMenu = isMenuPath(path)
  usePageMetadata(isMenu)

  useEffect(() => {
    const section = sections[path]
    if (section) document.getElementById(section)?.scrollIntoView()
  }, [path])

  return (
    <div className="modern">
      <a className="m-skip" href="#main">Skip to content</a>
      <Header isMenu={isMenu} />
      <main id="main">
        {isMenu ? <MenuPage /> : <HomePage />}
        <QuoteSection />
      </main>
      <Footer />
      <Chat />
    </div>
  )
}
