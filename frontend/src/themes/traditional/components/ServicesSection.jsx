import { content, imagePath } from '../../../businessConfig.js'
import Reveal from './Reveal.jsx'

export default function ServicesSection() {
  return (
    <section className="section section--paper" id="services">
      <div className="container">
        <div className="row align-items-end mb-5">
          <Reveal className="col-lg-8"><span className="eyebrow">{content.services.eyebrow}</span><h2 className="display-heading">{content.services.heading[0]} <em>{content.services.heading[1]}</em></h2></Reveal>
          <Reveal className="col-lg-4" delay="1"><p className="section-lead">{content.services.intro}</p></Reveal>
        </div>
        <div className="event-grid">
          {content.services.items.map(({ title, text, image }, index) => (
            <Reveal as="article" className={`event-card reveal--d${index % 3}`} key={title}>
              <div className="event-card__photo" aria-hidden="true">
                <img
                  src={imagePath(image)}
                  alt=""
                  width="1153"
                  height="616"
                  loading="lazy"
                />
              </div>
              <div className="event-card__body">
                <span className="event-card__num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="event-card__title">{title}</h3>
                <p className="event-card__text">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
