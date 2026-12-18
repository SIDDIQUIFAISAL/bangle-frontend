import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { contactTopics } from '../../data/contactData'
import { submitContactMessage } from '../../services/forms'
import OriginButton from '../common/OriginButton'
import HoneypotField from '../common/HoneypotField'
import { smoothScrollTo } from '../motion/smoothScroll'

const EMPTY = { fullName: '', email: '', phone: '', subject: '', message: '' }
const fieldClass =
  'w-full px-4 py-2.5 bg-white border border-stone-200 rounded-xl hover:border-stone-300 focus:outline-none focus:border-ink focus:ring-2 focus:ring-ink/10 transition-colors text-tertiary'

const topicLabel = (slug) => contactTopics.find((t) => t.slug === slug)?.label ?? ''

const ContactFormSection = () => {
  const [searchParams] = useSearchParams()
  const topic = searchParams.get('topic')
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: topicLabel(topic),
    message: '',
  })
  const [website, setWebsite] = useState('') // hidden bot trap
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')
  const update = (field) => (e) => setFormData((f) => ({ ...f, [field]: e.target.value }))

  // A link like /contact?topic=returns picks the subject (also when already on this page)
  const [lastTopic, setLastTopic] = useState(topic)
  if (topic !== lastTopic) {
    setLastTopic(topic)
    if (topicLabel(topic)) setFormData((f) => ({ ...f, subject: topicLabel(topic) }))
  }

  // ...and brings the form into view
  useEffect(() => {
    if (!topicLabel(topic)) return undefined
    const t = setTimeout(() => smoothScrollTo('contact-form'), 80)
    return () => clearTimeout(t)
  }, [topic])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      await submitContactMessage({ ...formData, website })
      setStatus('sent')
      setFormData(EMPTY)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  return (
    <section id="contact-form" className="bg-primary py-12 sm:py-16 border-b border-stone-200 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Left Column: Contact Form */}
          <div className="lg:col-span-6 bg-[#F7F5F0] p-6 sm:p-10 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-sans uppercase tracking-[0.25em] text-[#B58A5A] font-semibold block mb-2">
                SEND US A MESSAGE
              </span>

              <h2 className="font-serif text-2xl sm:text-3xl text-tertiary font-light mb-2">
                We're Here to Help
              </h2>

              <p className="text-xs sm:text-sm text-stone-600 font-light mb-6 leading-relaxed">
                Fill out the form below and we'll get back to you as soon as possible.
              </p>

              {status === 'sent' ? (
                <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center gap-3 text-xs font-sans my-4 animate-in fade-in">
                  <span className="flex items-center gap-3 flex-1">
                    <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
                    <span>Thank you! Your message has been sent. We will get back to you shortly.</span>
                  </span>
                  <button type="button" onClick={() => setStatus('idle')} className="self-start sm:self-auto underline underline-offset-2 cursor-pointer">
                    Send another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="relative space-y-4 font-sans text-xs">
                  <HoneypotField value={website} onChange={setWebsite} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                      <label htmlFor="contact-fullName" className="block text-stone-700 font-medium mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Your name"
                        id="contact-fullName"
                        value={formData.fullName}
                        onChange={update('fullName')}
                        className={fieldClass}
                      />
                    </div>

                    {/* Email Address */}
                    <div>
                      <label htmlFor="contact-email" className="block text-stone-700 font-medium mb-1.5">Email Address *</label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        id="contact-email"
                        value={formData.email}
                        onChange={update('email')}
                        className={fieldClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Phone Number */}
                    <div>
                      <label htmlFor="contact-phone" className="block text-stone-700 font-medium mb-1.5">Phone Number</label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        id="contact-phone"
                        value={formData.phone}
                        onChange={update('phone')}
                        className={fieldClass}
                      />
                    </div>

                    {/* Select Subject */}
                    <div>
                      <label htmlFor="contact-subject" className="block text-stone-700 font-medium mb-1.5">Select Subject *</label>
                      <select
                        required
                        id="contact-subject"
                        value={formData.subject}
                        onChange={update('subject')}
                        className={`${fieldClass} cursor-pointer`}
                      >
                        <option value="">Choose an option</option>
                        {contactTopics.map((t) => (
                          <option key={t.slug} value={t.label}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Your Message */}
                  <div>
                    <label htmlFor="contact-message" className="block text-stone-700 font-medium mb-1.5">Your Message *</label>
                    <textarea
                      required
                      minLength={10}
                      maxLength={3000}
                      rows={4}
                      placeholder="How can we help you?"
                      id="contact-message"
                      value={formData.message}
                      onChange={update('message')}
                      className={`${fieldClass} resize-none`}
                    />
                  </div>

                  {/* Submit Button */}
                  {status === 'error' && (
                    <p role="alert" className="text-xs text-red-700">{error}</p>
                  )}
                  <div className="pt-2">
                    <OriginButton type="submit" variant="solid" disabled={status === 'sending'} className="w-full sm:w-auto group">
                      {status === 'sending' ? 'Sending…' : 'Send message'}
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </OriginButton>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Brand Promise Box */}
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-stone-200/80 shadow-2xs min-h-[400px] flex flex-col justify-end p-8 sm:p-12 text-center bg-stone-900">
            {/* Background Image */}
            <img
              src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80"
              alt="Brand Promise Fabric"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-65"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

            {/* Promise Box Overlay Content */}
            <div className="relative z-10 space-y-4 max-w-md mx-auto text-white">
              <span className="text-[11px] font-sans uppercase tracking-[0.25em] text-[#B58A5A] font-semibold block">
                OUR PROMISE
              </span>

              <h2 className="font-serif text-2xl sm:text-3xl font-light">
                Your Happiness Matters to Us
              </h2>

              <p className="text-xs sm:text-sm text-stone-200 font-light leading-relaxed">
                At Maison Ora, we're more than just a fashion brand — we're a community. Your trust and support inspire us to bring you timeless designs, exceptional quality, and a seamless shopping experience.
              </p>

              <div className="pt-4 border-t border-white/20">
                <span className="font-serif italic text-lg sm:text-xl text-[#B58A5A] tracking-wide block">
                  Let's stay connected ♡
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default ContactFormSection
