import { Truck } from 'lucide-react'
import Checkbox from '../common/Checkbox'
import { deliveryOption, indianStates, paymentMethods } from '../../data/checkoutData'

const fieldClass = (invalid) =>
  `w-full h-12 px-4 bg-white border rounded-xl text-sm text-ink placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-2 ${
    invalid
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-stone-200 hover:border-stone-300 focus:border-ink focus:ring-ink/10'
  }`

/** Label, control and error message, linked up for screen readers. */
const Field = ({ id, label, optional, error, className = '', children }) => (
  <div className={className}>
    <label htmlFor={id} className="block text-xs font-medium text-stone-700 mb-1.5">
      {label}
      {optional && <span className="font-normal text-stone-400"> (optional)</span>}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="mt-1.5 text-xs text-red-700">
        {error}
      </p>
    )}
  </div>
)

const Section = ({ step, title, children }) => (
  <section className="bg-[#F7F5F0] rounded-2xl border border-stone-200/80 shadow-2xs p-5 sm:p-7" aria-labelledby={`checkout-step-${step}`}>
    <h2 id={`checkout-step-${step}`} className="flex items-center gap-3 font-serif text-xl sm:text-2xl text-tertiary font-normal mb-5">
      <span className="w-7 h-7 rounded-full bg-ink text-paper font-sans text-xs flex items-center justify-center" aria-hidden="true">
        {step}
      </span>
      {title}
    </h2>
    {children}
  </section>
)

/**
 * Contact, address, delivery and payment fields. State lives in CheckoutPage;
 * `onSubmit` runs on the form's submit (the Place order button sits in the summary).
 */
const CheckoutForm = ({ id, values, errors, onChange, onSubmit }) => {
  // Props for an input or select bound to one field
  const bind = (name) => ({
    id: `checkout-${name}`,
    name,
    value: values[name],
    onChange: (e) => onChange(name, e.target.value),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `checkout-${name}-error` : undefined,
    className: fieldClass(errors[name]),
  })

  return (
    <form id={id} onSubmit={onSubmit} noValidate className="space-y-5 font-sans">
      <Section step={1} title="Contact">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field id="checkout-email" label="Email" error={errors.email}>
            <input type="email" autoComplete="email" placeholder="you@example.com" {...bind('email')} />
          </Field>
          <Field id="checkout-phone" label="Mobile number" error={errors.phone}>
            <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" {...bind('phone')} />
          </Field>
        </div>
        <p className="mt-3 text-xs text-stone-500">We send order and delivery updates here.</p>
      </Section>

      <Section step={2} title="Delivery address">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field id="checkout-fullName" label="Full name" error={errors.fullName} className="sm:col-span-2">
            <input type="text" autoComplete="name" {...bind('fullName')} />
          </Field>
          <Field id="checkout-line1" label="House number and street" error={errors.line1} className="sm:col-span-2">
            <input type="text" autoComplete="address-line1" {...bind('line1')} />
          </Field>
          <Field id="checkout-line2" label="Area, landmark" optional className="sm:col-span-2">
            <input type="text" autoComplete="address-line2" {...bind('line2')} />
          </Field>
          <Field id="checkout-city" label="City" error={errors.city}>
            <input type="text" autoComplete="address-level2" {...bind('city')} />
          </Field>
          <Field id="checkout-pin" label="PIN code" error={errors.pin}>
            <input type="text" inputMode="numeric" autoComplete="postal-code" maxLength={6} {...bind('pin')} />
          </Field>
          <Field id="checkout-state" label="State" error={errors.state} className="sm:col-span-2">
            <select autoComplete="address-level1" {...bind('state')} className={`${fieldClass(errors.state)} cursor-pointer`}>
              <option value="">Choose a state</option>
              {indianStates.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section step={3} title="Delivery">
        <div className="flex items-center gap-4 rounded-xl border border-ink bg-white p-4">
          <span className="w-10 h-10 rounded-full bg-[#EFECE6] flex items-center justify-center text-[#B58A5A] flex-shrink-0">
            <Truck size={18} strokeWidth={1.5} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-medium text-ink">{deliveryOption.label}</span>
            <span className="block text-xs text-stone-500">{deliveryOption.description}</span>
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Free</span>
        </div>
      </Section>

      <Section step={4} title="Payment">
        <fieldset aria-describedby={errors.paymentMethod ? 'checkout-paymentMethod-error' : undefined}>
          <legend className="sr-only">Payment method</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paymentMethods.map((m) => {
              const selected = values.paymentMethod === m.id
              return (
                <label
                  key={m.id}
                  className={`flex items-start gap-3 rounded-xl border bg-white p-4 cursor-pointer transition-colors ${
                    selected ? 'border-ink shadow-[0_0_0_1px_var(--color-ink)]' : 'border-stone-200 hover:border-stone-400'
                  }`}
                >
                  <Checkbox
                    type="radio"
                    name="paymentMethod"
                    value={m.id}
                    checked={selected}
                    onChange={() => onChange('paymentMethod', m.id)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{m.label}</span>
                    <span className="block text-xs text-stone-500 mt-0.5">{m.description}</span>
                  </span>
                </label>
              )
            })}
          </div>
          {errors.paymentMethod && (
            <p id="checkout-paymentMethod-error" className="mt-2 text-xs text-red-700">{errors.paymentMethod}</p>
          )}
        </fieldset>
        <p className="mt-4 text-xs text-stone-500">
          Online payments are handled by our payment partner. We never see or store your card details.
        </p>
      </Section>
    </form>
  )
}

export default CheckoutForm
