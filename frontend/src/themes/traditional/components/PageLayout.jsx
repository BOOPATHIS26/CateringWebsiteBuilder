import { usePageMetadata } from '../../../shared/usePageMetadata.js'
import ChatWidget from './ChatWidget.jsx'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'

export default function PageLayout({ isMenusPage, children }) {
  usePageMetadata(isMenusPage)

  return (
    <>
      <a className="skip-link" href="/main">Skip to content</a>
      <Navbar isMenusPage={isMenusPage} />
      {children}
      <Footer />
      <ChatWidget />
    </>
  )
}
