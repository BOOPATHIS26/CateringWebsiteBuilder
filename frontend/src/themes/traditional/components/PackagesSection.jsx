import { contact, content, dailyDishes, imagePath, menu, formatPrice, phoneLabel, phoneLink } from '../../../businessConfig.js'
import Reveal from './Reveal.jsx'

export default function PackagesSection() {
  return (
    <section className="section fair-prices" id="menus" style={{ backgroundImage: 'url(' + JSON.stringify(imagePath(content.images.menuBackground)) + ')' }}>
      <div className="container">
        <div className="text-center mb-5 reveal in">
          <span className="eyebrow eyebrow--center">Daily menu</span>
          <h2 className="display-heading">{content.menu.priceHeading[0]} <em>{content.menu.priceHeading[1]}</em></h2>
          <p className="section-lead mx-auto text-center">{content.menu.priceIntro}</p>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-8">
            <Reveal className="menu-panel in">
              <ul className="menu-list">
                {dailyDishes.map(({ id, name, dailyPrice }) => (
                  <li className="menu-item" key={id}>
                    <span className="menu-item__main"><span className="menu-item__name">{name}</span></span>
                    <span className="menu-item__leader" aria-hidden="true" />
                    <span className="menu-item__price">{formatPrice(dailyPrice)}</span>
                  </li>
                ))}
              </ul>
              {menu.packages.length > 0 && <ul className="menu-list" aria-label="Packages">
                {menu.packages.map(({ name, price }) => (
                  <li className="menu-item" key={name}>
                    <span className="menu-item__name">{name}</span>
                    <span className="menu-item__leader" aria-hidden="true" />
                    <span className="menu-item__price">{formatPrice(price)}</span>
                  </li>
                ))}
              </ul>}
              <div className="menu-panel__head text-center mt-4">
                <p className="menu-panel__price-note">Order services</p>
                <p>{menu.mealOptions.join(', ')}</p>
                <p>Contact {contact.name} at <a href={phoneLink}>{phoneLabel}</a> for booking &amp; bulk orders.</p>
                <a className="btn btn-catering mt-3" href="/quote">Contact us to order</a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
