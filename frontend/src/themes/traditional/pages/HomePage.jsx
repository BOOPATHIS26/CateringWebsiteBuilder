import { content, fill, imagePath } from '../../../businessConfig.js'
import CallToActionSection from '../components/CallToActionSection.jsx'
import DietarySection from '../components/DietarySection.jsx'
import DishesSection from '../components/DishesSection.jsx'
import HowItWorksSection from '../components/HowItWorksSection.jsx'
import PageLayout from '../components/PageLayout.jsx'
import QuoteSection from '../components/QuoteSection.jsx'
import ServicesSection from '../components/ServicesSection.jsx'
import StatsSection from '../components/StatsSection.jsx'

export default function HomePage() {
  return (
    <PageLayout isMenusPage={false}>
      <header className="hero" id="hero">
        <div className="hero__bg"><img src={imagePath(content.images.homeHero)} alt="" width="1815" height="866" fetchPriority="high" /></div>
        <div className="container hero__inner"><div className="row"><div className="col-lg-8 col-xl-7">
          <span className="hero__tag"><span className="dot" aria-hidden="true" />{content.hero.badge}</span>
          <h1 className="hero__title">{content.tagline[0]} <em>{content.tagline[1]}</em> {content.tagline[2]}</h1>
          <p className="hero__sub">{fill(content.hero.intro)}</p>
          <div className="hero__cta"><a className="btn btn-catering btn-lg" href="/quote">Request a quote</a><a className="btn btn-ghost btn-lg" href="/menus">Browse menus</a></div>
          <div className="hero__meta">{[[content.statistics.years, 'Years catering'], [content.statistics.reviewRating + '★', 'Across ' + content.statistics.reviewCount + ' reviews'], [content.hero.sourceValue, content.hero.sourceClaim]].map(([value, label]) => <div key={label}><span className="hero__meta-num">{value}</span><span className="hero__meta-label">{label}</span></div>)}</div>
        </div></div></div>
      </header>
      <main id="main">
        <ServicesSection />
        <DishesSection />
        <HowItWorksSection />
        <QuoteSection />
        <StatsSection />
        <DietarySection />
        <CallToActionSection
          {...content.homeCta}
          background={{ src: imagePath(content.images.homeCta), width: 2172, height: 724 }}
        />
      </main>
    </PageLayout>
  )
}
