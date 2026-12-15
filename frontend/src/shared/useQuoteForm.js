import { useState } from 'react'
import { submitQuote } from './api.js'

const emptyQuote = { event_type: '', event_date: '', guests: '', name: '', email: '', notes: '' }

export function useQuoteForm() {
  const [values, setValues] = useState(emptyQuote)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ type: '', message: '' })
  const [sending, setSending] = useState(false)
  function update(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setStatus({ type: '', message: '' })
  }

  async function submit(website, onInvalid) {
    const nextErrors = {}
    if (!values.event_type) nextErrors.event_type = 'Please select an event type.'
    if (!values.event_date) nextErrors.event_date = 'Please choose your event date.'
    if (!Number.isInteger(Number(values.guests)) || Number(values.guests) < 1 || Number(values.guests) > 10000) nextErrors.guests = 'Enter a guest count from 1 to 10,000.'
    if (!values.name.trim()) nextErrors.name = 'Please tell us your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      onInvalid(Object.keys(nextErrors)[0])
      return
    }

    setSending(true)
    setStatus({ type: '', message: '' })
    try {
      await submitQuote({
        ...values,
        website,
        guests: Number(values.guests),
        name: values.name.trim(),
        email: values.email.trim(),
        notes: values.notes.trim(),
      })
      setStatus({ type: 'success', message: 'Thanks — your enquiry has been received. Our team will be in touch.' })
      setValues(emptyQuote)
    } catch (error) {
      setStatus({
        type: 'failure',
        message: error.message,
      })
    } finally {
      setSending(false)
    }
  }

  return { values, errors, status, sending, update, submit }
}
