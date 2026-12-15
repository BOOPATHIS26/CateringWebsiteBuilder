import { business, content, fill, imagePath } from '../../../businessConfig.js'
import CallToActionSection from '../components/CallToActionSection.jsx'
import PackagesSection from '../components/PackagesSection.jsx'
import PageLayout from '../components/PageLayout.jsx'
import QuoteSection from '../components/QuoteSection.jsx'

export default function MenusPage() {
  return (
    <PageLayout isMenusPage>
      <header className="page-head">
        <div className="page-head__bg"><img src={imagePath(content.images.menuHero)} alt="" width="2158" height="729" fetchPriority="high" /></div>
        <div className="container page-head__inner" id="full-menus"><p className="crumb"><a href="/">Home</a> / Menu</p><h1 className="page-head__title">{content.menu.heading[0]} <em>{content.menu.heading[1]}</em></h1><p className="section-lead">{fill(business.seo.menuDescription)}</p></div>
      </header>
      <main id="main">
        <PackagesSection />
        <QuoteSection />
        <CallToActionSection
          {...content.menuCta}
          background={{ src: imagePath(content.images.menuCta), width: 2160, height: 720 }}
        />
      </main>
    </PageLayout>
  )
}
