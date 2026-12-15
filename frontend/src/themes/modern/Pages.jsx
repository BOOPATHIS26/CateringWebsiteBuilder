import { useState } from 'react'
import { business, content, dailyDishes, featuredDishes, fill, formatPrice, imagePath, menu } from '../../businessConfig.js'
import hero from './assets/feast.webp'

const filters = [
  ['all', 'All dishes'], ['v', 'Vegetarian'], ['nv', 'Non-vegetarian'],
]

function Dishes() {
  const [diet, setDiet] = useState('all')
  const items = featuredDishes.filter(({ tags }) => diet === 'all' || tags.includes(diet))

  return (
    <section className="m-shell m-section" id="dishes">
      <div className="m-section-head">
        <div><h2>{content.dishes.heading.join(' ')}</h2><p>{content.dishes.intro}</p></div>
        <div className="m-filters" role="group" aria-label="Filter dishes">
          {filters.map(([key, label]) => <button key={key} type="button" aria-pressed={diet === key} onClick={() => setDiet(key)}>{label}</button>)}
        </div>
      </div>
      <div className="m-dish-grid">
        {items.map(({ id, name, description, image, tags }) => (
          <article key={id}>
            {image && <img src={image} alt="" loading="lazy" />}
            <h3>{name}</h3><p>{description}</p>
            {tags.map((tag) => <span className="m-tag" key={tag}>{filters.find(([key]) => key === tag)?.[1]}</span>)}
          </article>
        ))}
      </div>
      {items.length === 0 && <p role="status">No dishes match this filter.</p>}
    </section>
  )
}

export function HomePage() {
  const { events, guests, years, reviewRating, reviewCount } = content.statistics
  return (
    <>
      <section id="hero" className="m-shell m-hero">
        <div className="m-hero-copy">
          <h1>{content.tagline[0]} <em>{content.tagline[1]}</em> {content.tagline[2]}</h1>
          <p>{fill(content.hero.intro)}</p>
          <div className="m-actions"><a className="m-button" href="/menus">Explore menus <span aria-hidden="true">↗</span></a><a className="m-text-link" href="/quote">Request a quote</a></div>
        </div>
        <figure><img src={content.images.homeHero || hero} alt="" fetchPriority="high" width="900" height="800" /></figure>
      </section>
      <section className="m-stats" id="stats" aria-label="Business statistics">
        <dl className="m-shell">
          {[[events + '+', 'Events catered'], [guests + '+', 'Guests served'], [years, 'Years of experience'], [reviewRating + ' / 5', 'Average rating · ' + reviewCount + ' reviews'], [content.hero.sourceValue, content.hero.sourceClaim]].map(([value, label]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </section>
      <section className="m-shell m-section" id="services">
        <div className="m-section-head"><div><p className="m-kicker">{content.services.eyebrow}</p><h2>{content.services.heading.join(' ')}</h2></div><p>{content.services.intro}</p></div>
        <div className="m-service-grid">
          {content.services.items.map(({ title, text, image }) => (
            <article key={title}>{image && <img src={image} alt="" loading="lazy" />}<h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>
      <Dishes />
      <section className="m-band" id="how">
        <div className="m-shell m-section"><h2>How it works</h2><ol className="m-steps">
          {content.booking.steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ol></div>
      </section>
      <section className="m-shell m-section" id="dietary">
        <div className="m-section-head"><h2>{content.dietary.heading.join(' ')}</h2><p>{content.dietary.intro}</p></div>
        <div className="m-service-grid">{content.dietary.items.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <CallToAction data={content.homeCta} image={content.images.homeCta || content.images.defaultCta} />
    </>
  )
}

function CallToAction({ data, image }) {
  return (
    <section className="m-shell m-call" id="cta">
      {image && <img src={imagePath(image)} alt="" loading="lazy" />}
      <div><h2>{data.heading} {data.emphasis}</h2><p>{data.text}</p></div>
      <a className="m-button" href="/quote">Get a quote</a>
    </section>
  )
}

export function MenuPage() {
  return (
    <>
      <section id="full-menus" className="m-shell m-menu-intro">
        <div><a className="m-text-link" href="/">← Home</a><h1>{content.menu.heading.join(' ')}</h1><p>{fill(business.seo.menuDescription)}</p></div>
        <img src={content.images.menuHero || hero} alt="" width="690" height="300" />
      </section>
      <section className="m-shell m-section" id="menus">
        <div className="m-section-head"><div><h2>{content.menu.priceHeading.join(' ')}</h2><p>{content.menu.priceIntro}</p></div></div>
        <div className="m-menu-grid" style={content.images.menuBackground ? { backgroundImage: 'url(' + JSON.stringify(content.images.menuBackground) + ')' } : undefined}>
          {dailyDishes.map(({ id, name, description, dailyPrice }) => (
            <article key={id}><div><h3>{name}</h3>{description && <p>{description}</p>}</div><strong>{formatPrice(dailyPrice)}</strong></article>
          ))}
        </div>
        {menu.packages.length > 0 && <div className="m-packages"><h2>Packages</h2><ul>
          {menu.packages.map(({ name, price }) => <li key={name}>{name} <strong>{formatPrice(price)}</strong></li>)}
        </ul></div>}
        {menu.mealOptions.length > 0 && <p className="m-meals">{menu.mealOptions.join(' · ')}</p>}
      </section>
      <CallToAction data={content.menuCta} image={content.images.menuCta || content.images.defaultCta} />
    </>
  )
}
