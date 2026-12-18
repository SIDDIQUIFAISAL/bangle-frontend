import OriginButton from '../common/OriginButton'
import { useNewsletterSignup } from '../../hooks/useNewsletterSignup'
import HoneypotField from '../common/HoneypotField'

// Newsletter sign-up as a plain ruled form.
const StyleClubSection = () => {
  const { email, setEmail, status, error, submit, honeypot } = useNewsletterSignup()

  return (
    <section className="bg-secondary py-16 sm:py-24" aria-labelledby="newsletter-heading">
      <div data-reveal-stagger className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        <div className="lg:col-span-6">
          <h2 id="newsletter-heading" className="font-serif text-4xl sm:text-5xl leading-none">
            Get 10% off your first order
          </h2>
          <p className="mt-5 font-sans text-base leading-relaxed text-ink/75 max-w-md">
            Join our list for new arrivals and members-only sales. One email a month, never spam, and you can leave anytime.
          </p>
        </div>

        <div className="lg:col-span-6">
          {status === 'sent' ? (
            <p className="font-sans text-base rounded-full border border-ink/25 bg-paper px-5 py-3.5" role="status">
              Thank you. Your 10% code is on its way to {email}.
            </p>
          ) : (
            <form onSubmit={submit} className="relative font-sans">
                  <HoneypotField {...honeypot} />
              <label htmlFor="newsletter-email" className="text-sm text-muted">
                Email address
              </label>
              <div className="mt-2 flex items-stretch gap-1 p-1.5 rounded-full border border-ink/25 bg-paper focus-within:border-ink">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 min-w-0 bg-transparent pl-4 py-2.5 text-base outline-none"
                />
                <OriginButton type="submit" variant="solid" size="sm" className="h-auto" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : 'Subscribe →'}
                </OriginButton>
              </div>
              {status === 'error' && (
                <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>
              )}
              <p className="mt-3 text-xs text-muted">
                You can unsubscribe at any time.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default StyleClubSection
