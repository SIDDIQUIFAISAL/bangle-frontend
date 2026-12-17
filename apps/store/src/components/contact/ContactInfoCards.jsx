import { Link } from 'react-router-dom'
import { Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { contactTopicHref, store, storeMapsUrl } from '../../data/contactData'

const contactInfoData = [
  {
    id: 1,
    icon: Phone,
    title: 'Call Us',
    value: store.phone,
    href: `tel:${store.phone.replace(/\s/g, '')}`,
    subtext: 'Mon – Sat, 10:00 AM – 7:00 PM',
  },
  {
    id: 2,
    icon: Mail,
    title: 'Email Us',
    value: store.email,
    href: `mailto:${store.email}`,
    subtext: "We'll respond within 24 hours",
  },
  {
    id: 3,
    icon: MapPin,
    title: 'Our Store',
    value: store.addressLine1,
    href: storeMapsUrl,
    external: true,
    subtext: store.addressLine2,
  },
  {
    id: 4,
    icon: MessageSquare,
    title: 'Message Us',
    value: 'Send us a message',
    to: contactTopicHref('general'),
    subtext: 'We reply within one working day',
  },
]

const valueClass = 'text-xs font-sans font-medium text-stone-800 underline-offset-4 decoration-stone-400 hover:underline hover:text-tertiary'

const ContactInfoCards = () => {
  return (
    <section className="bg-primary border-b border-stone-200 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Unified Continuous Horizontal Bar Container with Vertical Dividers */}
        <div className="bg-[#F7F5F0] rounded-2xl border border-stone-200/80 shadow-2xs overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
            {contactInfoData.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.id}
                  className="p-6 sm:p-8 flex flex-col items-start text-left space-y-2.5 group"
                >
                  {/* Icon Circle */}
                  <div className="w-10 h-10 rounded-full bg-[#EFECE6] border border-[#B58A5A]/30 flex items-center justify-center text-[#B58A5A] group-hover:scale-105 transition-transform duration-300 mb-1">
                    <Icon size={18} strokeWidth={1.5} />
                  </div>

                  {/* Title */}
                  <h3 className="font-serif text-base font-normal text-tertiary">
                    {item.title}
                  </h3>

                  {/* Value */}
                  {item.to ? (
                    <Link to={item.to} className={valueClass}>{item.value}</Link>
                  ) : (
                    <a
                      href={item.href}
                      className={valueClass}
                      {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {item.value}
                    </a>
                  )}

                  {/* Subtext */}
                  <p className="text-[11px] font-sans text-stone-500 font-light">
                    {item.subtext}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </section>
  )
}

export default ContactInfoCards
