import { menu } from '../../../businessConfig.js'
import { cloneElement, useRef } from 'react'
import { useQuoteForm } from '../../../shared/useQuoteForm.js'

export default function QuoteForm() {
  const honeypotRef = useRef(null)
  const { values, errors, status, sending, update, submit } = useQuoteForm()

  function handleSubmit(event) {
    event.preventDefault()
    submit(honeypotRef.current?.value || '', (field) => document.getElementById(field)?.focus())
  }

  const field = (name, label, content, wide = false) => (
    <div className={`${wide ? 'col-12' : 'col-sm-6'}${errors[name] ? ' field-invalid' : ''}`} data-field key={name}>
      <label className="form-label" htmlFor={name}>{label}</label>
      {cloneElement(content, {
        'aria-invalid': Boolean(errors[name]),
        'aria-describedby': errors[name] ? `${name}-error` : undefined,
      })}
      <span className="form-error" id={`${name}-error`}>{errors[name]}</span>
    </div>
  )

  return (
    <div className="quote-wrap" id="quote-form">
      <form noValidate onSubmit={handleSubmit}>
        <div className="quote-honeypot" aria-hidden="true">
          <label htmlFor="quote-website">Leave this field empty</label>
          <input ref={honeypotRef} id="quote-website" name="website" type="text" tabIndex="-1" autoComplete="off" />
        </div>
        <div className="row g-3">
          {field('event_type', 'Event type', (
            <select className="form-select" id="event_type" name="event_type" value={values.event_type} onChange={update} required>
              <option value="">Choose one…</option>
              {menu.eventTypes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          ))}
          {field('event_date', 'Event date', <input className="form-control" type="date" id="event_date" name="event_date" value={values.event_date} onChange={update} required />)}
          {field('guests', 'Guest count', <input className="form-control" type="number" id="guests" name="guests" min="1" max="10000" placeholder="e.g. 80" value={values.guests} onChange={update} required />)}
          {field('name', 'Your name', <input className="form-control" type="text" id="name" name="name" maxLength="120" placeholder="Full name" value={values.name} onChange={update} required />)}
          {field('email', 'Email address', <input className="form-control" type="email" id="email" name="email" maxLength="254" placeholder="you@email.com" value={values.email} onChange={update} required />, true)}
          <div className="col-12">
            <label className="form-label" htmlFor="notes">Anything else? <span className="optional-note">(optional)</span></label>
            <textarea className="form-control" id="notes" name="notes" rows="3" maxLength="2000" placeholder="Dietary requirements, venue, style…" value={values.notes} onChange={update} />
          </div>
        </div>
        <button className="btn btn-catering btn-lg btn-block-sm mt-4" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send my enquiry'}</button>
        {status.type === 'success' && <div className="form-success show" role="status">{status.message}</div>}
        {status.type === 'failure' && <div className="form-failure" role="alert">{status.message}</div>}
      </form>
    </div>
  )
}
