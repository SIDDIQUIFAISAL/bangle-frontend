import { useState } from 'react'
import { subscribeToNewsletter } from '../services/forms'

/** Shared state for the newsletter forms: email, status ('idle' | 'sending' | 'sent' | 'error') and error text. */
export const useNewsletterSignup = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      await subscribeToNewsletter(email)
      setStatus('sent')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  return { email, setEmail, status, error, submit }
}
