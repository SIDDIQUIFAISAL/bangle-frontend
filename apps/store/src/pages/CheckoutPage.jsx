import { useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../components/layout/TopBar'
import NavBar from '../components/layout/NavBar'
import Footer from '../components/layout/Footer'
import OriginButton from '../components/common/OriginButton'
import CheckoutForm from '../components/checkout/CheckoutForm'
import CheckoutSummary from '../components/checkout/CheckoutSummary'
import OrderConfirmation from '../components/checkout/OrderConfirmation'
import { useCart } from '../context/cart'
import { emptyCheckout, normalizePhone, validateCheckout } from '../utils/checkout'
import { placeOrder } from '../services/orders'
import { smoothScrollTo } from '../components/motion/smoothScroll'
import CartNotice from '../components/cart/CartNotice'
import { useBagRefresh } from '../hooks/useBagRefresh'
import { usePageTitle } from '../hooks/usePageTitle'

const FORM_ID = 'checkout-form'

/** The API names fields like "contact.email" or "address.pin"; the form uses the last part. */
const formFieldErrors = (fields) =>
  Object.fromEntries(
    Object.entries(fields)
      .filter(([key]) => /^(contact|address)\.|^paymentMethod$/.test(key))
      .map(([key, message]) => [key.split('.').pop(), message])
  )

const CheckoutPage = () => {
  usePageTitle('Checkout')
  const { items, totals, giftWrap, clearCart, refreshCart } = useCart()
  useBagRefresh()
  const [values, setValues] = useState(emptyCheckout)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false) // after the first try, re-check fields as they change
  const [placing, setPlacing] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [order, setOrder] = useState(null)

  const handleChange = (name, value) => {
    const next = { ...values, [name]: value }
    setValues(next)
    if (submitted) setErrors(validateCheckout(next))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    setSubmitError('')
    const found = validateCheckout(values)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      const el = document.getElementById(`checkout-${firstInvalid}`)
      smoothScrollTo(el?.closest('section') || el)
      el?.focus({ preventScroll: true })
      return
    }

    setPlacing(true)
    try {
      const contact = { email: values.email.trim(), phone: normalizePhone(values.phone) }
      const address = {
        fullName: values.fullName.trim(),
        line1: values.line1.trim(),
        line2: values.line2.trim(),
        city: values.city.trim(),
        state: values.state,
        pin: values.pin.trim(),
      }
      const receipt = await placeOrder({ contact, address, paymentMethod: values.paymentMethod, giftWrap, items })
      setOrder(receipt)
      clearCart()
      window.scrollTo({ top: 0 })
    } catch (err) {
      setSubmitError(err.message || 'We could not place your order. Please try again.')
      const fieldErrors = formFieldErrors(err.fields ?? {})
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
      // Stock or availability changed: bring the bag up to date so the shopper sees what's left
      if (err.status === 409) refreshCart().catch(() => {})
    } finally {
      setPlacing(false)
    }
  }

  let content
  if (order) {
    content = <OrderConfirmation order={order} />
  } else if (items.length === 0) {
    content = (
      <div className="max-w-xl mx-auto text-center">
        <h1 className="font-serif text-3xl sm:text-4xl text-tertiary font-light">Your bag is empty</h1>
        <p className="mt-3 text-sm text-stone-600">Add something you love, then come back to check out.</p>
        <OriginButton as={Link} to="/collections" variant="solid" className="mt-8">
          Browse collections
        </OriginButton>
      </div>
    )
  } else {
    content = (
      <>
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] text-stone-500 font-sans">
          <Link to="/" className="hover:text-tertiary">Home</Link>
          <span aria-hidden="true">›</span>
          <Link to="/cart" className="hover:text-tertiary">Bag</Link>
          <span aria-hidden="true">›</span>
          <span className="text-tertiary font-medium">Checkout</span>
        </nav>
        <h1 className="mt-3 mb-8 font-serif text-3xl sm:text-4xl text-tertiary font-light">Checkout</h1>
        <CartNotice className="mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-7 xl:col-span-8">
            <CheckoutForm id={FORM_ID} values={values} errors={errors} onChange={handleChange} onSubmit={handleSubmit} />
          </div>
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
            <CheckoutSummary items={items} totals={totals} formId={FORM_ID} placing={placing} error={submitError} />
          </div>
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-primary font-sans antialiased text-tertiary">
      <TopBar />
      <NavBar />
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">{content}</main>
      <Footer />
    </div>
  )
}

export default CheckoutPage
