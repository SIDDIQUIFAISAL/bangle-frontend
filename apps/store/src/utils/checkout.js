// Checkout form fields and validation, kept free of React so the rules are easy to reuse on the server.

export const emptyCheckout = {
  email: '',
  phone: '',
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pin: '',
  paymentMethod: 'upi',
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const digits = (value) => value.replace(/\D/g, '')

/** Indian mobile number: 10 digits starting 6–9, with an optional +91 or 0 in front. */
export const normalizePhone = (value) => {
  const d = digits(value)
  if (d.length === 12 && d.startsWith('91')) return d.slice(2)
  if (d.length === 11 && d.startsWith('0')) return d.slice(1)
  return d
}

/** Returns { field: message } for every invalid field; empty when the form is valid. */
export const validateCheckout = (values) => {
  const errors = {}
  if (!EMAIL.test(values.email.trim())) errors.email = 'Enter a valid email address.'
  if (!/^[6-9]\d{9}$/.test(normalizePhone(values.phone))) errors.phone = 'Enter a 10-digit mobile number.'
  if (values.fullName.trim().length < 2) errors.fullName = 'Enter the full name for delivery.'
  if (values.line1.trim().length < 5) errors.line1 = 'Enter the house number and street.'
  if (values.city.trim().length < 2) errors.city = 'Enter your city.'
  if (!values.state) errors.state = 'Choose your state.'
  if (!/^[1-9]\d{5}$/.test(values.pin.trim())) errors.pin = 'Enter a 6-digit PIN code.'
  if (!values.paymentMethod) errors.paymentMethod = 'Choose a payment method.'
  return errors
}
