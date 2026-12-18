import { apiFetch, ApiError } from './api'

/**
 * Contact and newsletter forms, sent to the API. On failure these throw an
 * ApiError with a message ready to show under the form.
 *
 * `website` is the hidden HoneypotField; bots tend to fill it in, and the API
 * quietly ignores anything that arrives with it set.
 */
const send = async (path, body) => {
  try {
    await apiFetch(path, { method: 'POST', body })
  } catch (err) {
    // A validation refusal names each wrong field; show those messages rather than a general one
    const details = err instanceof ApiError ? Object.values(err.fields) : []
    if (details.length) throw new ApiError(err.status, err.code, details.join(' '), err.fields)
    throw err
  }
}

export const submitContactMessage = ({ fullName, email, phone = '', subject, message, website = '' }) =>
  send('/forms/contact', { fullName, email, phone, subject, message, website })

export const subscribeToNewsletter = (email, website = '') => send('/forms/newsletter', { email, website })
