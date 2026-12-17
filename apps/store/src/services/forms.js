/**
 * Form submissions in one place, so wiring up a backend means changing only this file.
 *
 * There is no API yet: each function checks its input and resolves after a short
 * delay, so the forms can show their sending and success states. Replace the body
 * with a real request (e.g. `fetch('/api/contact', { method: 'POST', ... })`) and
 * throw on failure; the forms already show an error message when a call rejects.
 */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function submitContactMessage({ fullName, email, subject, message }) {
  if (!fullName || !email || !subject || !message) throw new Error('Please fill in all required fields.')
  await wait(500)
  return { ok: true }
}

export async function subscribeToNewsletter(email) {
  if (!email) throw new Error('Please enter your email address.')
  await wait(400)
  return { ok: true }
}
