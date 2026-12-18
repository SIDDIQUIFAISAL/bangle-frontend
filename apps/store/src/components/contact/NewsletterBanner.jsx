import { ArrowRight, Check } from 'lucide-react'
import OriginButton from '../common/OriginButton'
import { useNewsletterSignup } from '../../hooks/useNewsletterSignup'
import HoneypotField from '../common/HoneypotField'

const NewsletterBanner = () => {
  const { email, setEmail, status, error, submit, honeypot } = useNewsletterSignup()

  return (
    <section className="relative bg-[#F5F2ED] py-12 sm:py-16 overflow-hidden border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Text Content */}
          <div className="lg:col-span-8 space-y-3">
            <span className="text-[11px] font-sans uppercase tracking-[0.25em] text-[#B58A5A] font-semibold block">
              STAY CONNECTED
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-tertiary font-light">
              Join Our Exclusive List
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 font-light max-w-lg">
              Be the first to know about new arrivals, special offers and more.
            </p>

            {/* Subscription Form */}
            <div className="pt-3 max-w-md">
              {status === 'sent' ? (
                <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-3 rounded-2xl flex items-center gap-2 text-xs font-sans">
                  <Check size={16} className="text-emerald-600" />
                  <span>You're subscribed! Look out for our next letter in your inbox.</span>
                </div>
              ) : (
                <form onSubmit={submit} className="relative flex flex-col sm:flex-row gap-2">
                  <HoneypotField {...honeypot} />
                  <input
                    type="email"
                    aria-label="Email address"
                    autoComplete="email"
                    required
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 min-w-0 h-12 px-5 text-sm font-sans bg-white rounded-full border border-stone-300 hover:border-stone-400 focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/10 transition-colors text-tertiary placeholder:text-stone-400"
                  />
                  <OriginButton type="submit" variant="solid" className="group flex-shrink-0" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Sending…' : 'Subscribe'}
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </OriginButton>
                </form>
              )}
              {status === 'error' && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
            </div>
          </div>

          {/* Right Decorative Jewelry Image */}
          <div className="lg:col-span-4 hidden lg:flex justify-end">
            <div className="w-48 h-32 rounded-2xl overflow-hidden shadow-sm border border-stone-200 bg-stone-200">
              <img
                src="https://images.unsplash.com/photo-1622398925373-3f91b1e275f5?auto=format&fit=crop&w=600&q=80"
                alt="Gold Jewelry Feature"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default NewsletterBanner
