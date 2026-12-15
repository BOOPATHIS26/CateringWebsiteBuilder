import { cloneElement, useRef } from 'react'
import { contact, content, menu, phoneLabel, phoneLink } from '../../businessConfig.js'
import { useQuoteForm } from '../../shared/useQuoteForm.js'

export function QuoteSection() {
  const honeypot = useRef(null)
  const form = useRef(null)
  const { values, errors, status, sending, update, submit } = useQuoteForm()

  function field(name, label, input, wide = false) {
    return (
      <div className={wide ? 'm-field m-field-wide' : 'm-field'}>
        <label htmlFor={'m-' + name}>{label}</label>
        {cloneElement(input, {
          id: 'm-' + name, name, value: values[name], onChange: update,
          'aria-invalid': Boolean(errors[name]),
          'aria-describedby': errors[name] ? 'm-error-' + name : undefined,
        })}
        {errors[name] && <span className="m-error" id={'m-error-' + name}>{errors[name]}</span>}
      </div>
    )
  }

  return (
    <section className="m-band m-quote" id="quote">
      <div className="m-shell m-section m-quote-grid">
        <div>
          <h2>Tell us about your event</h2><p>{content.booking.intro}</p>
          <ul><li>{content.booking.reply}</li><li>{content.booking.pricing}</li>
            <li>Confirmed bookings over {content.booking.complimentaryTastingOverGuests} guests include a private menu tasting.</li>
          </ul>
          <p>{contact.name} · <a className="m-text-link" href={phoneLink}>{phoneLabel}</a></p>
        </div>
        <form id="quote-form" ref={form} noValidate onSubmit={(event) => {
          event.preventDefault()
          submit(honeypot.current?.value || '', (name) => form.current?.elements.namedItem(name)?.focus())
        }}>
          <input name="website" type="text" ref={honeypot} hidden tabIndex={-1} autoComplete="off" />
          <div className="m-form-grid">
            {field('event_type', 'Event type', <select required><option value="">Choose one</option>{menu.eventTypes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select>)}
            {field('event_date', 'Event date', <input type="date" required />)}
            {field('guests', 'Guest count', <input type="number" min="1" max="10000" required />)}
            {field('name', 'Your name', <input autoComplete="name" maxLength={120} required />)}
            {field('email', 'Email address', <input type="email" autoComplete="email" maxLength={254} required />, true)}
            {field('notes', 'Anything else? (optional)', <textarea rows={3} maxLength={2000} />, true)}
          </div>
          <button className="m-button" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send enquiry'}</button>
          {status.type && <p className={status.type === 'failure' ? 'm-error' : ''} role={status.type === 'failure' ? 'alert' : 'status'}>{status.message}</p>}
        </form>
      </div>
    </section>
  )
}
