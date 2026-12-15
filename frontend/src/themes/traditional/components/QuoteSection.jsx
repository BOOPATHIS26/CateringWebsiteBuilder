import { contact, content, phoneLabel, phoneLink } from '../../../businessConfig.js'
import Reveal from './Reveal.jsx'
import QuoteForm from './QuoteForm.jsx'

export default function QuoteSection() {
  return (
    <section className="section section--dark" id="quote">
      <div className="container">
        <div className="row g-4 gy-lg-5 align-items-center">
          <Reveal className="col-lg-6">
            <span className="eyebrow">Request a quote</span>
            <h2 className="display-heading">Tell us about <em>your event</em></h2>
            <p className="section-lead">{content.booking.intro}</p>
            <div className="quote-aside mt-4">
              {[
                ['Fast, human replies', content.booking.reply],
                ['Transparent pricing', content.booking.pricing],
                ['Complimentary tasting', 'Confirmed bookings over ' + content.booking.complimentaryTastingOverGuests + ' guests include a private menu tasting.'],
                ['Direct owner contact', <>{contact.name} · <a href={phoneLink}>{phoneLabel}</a></>],
              ].map(([title, text], index) => (
                <div className="quote-aside__item" key={title}>
                  <span className="quote-aside__k">0{index + 1}</span>
                  <div><p className="quote-aside__t">{title}</p><p className="quote-aside__d">{text}</p></div>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal className="col-lg-6" delay="1"><QuoteForm /></Reveal>
        </div>
      </div>
    </section>
  )
}
