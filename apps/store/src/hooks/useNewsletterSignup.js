import { useState } from 'react'
import { subscribeToNewsletter } from '../services/forms'

/**
 * Shared state for the newsletter forms: email, status ('idle' | 'sending' | 'sent' | 'error'),
 * error text, and `honeypot` props for the hidden HoneypotField.
 */
export const useNewsletterSignup = () => {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      await subscribeToNewsletter(email, website)
      setStatus('sent')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  return { email, setEmail, status, error, submit, honeypot: { value: website, onChange: setWebsite } }
}
