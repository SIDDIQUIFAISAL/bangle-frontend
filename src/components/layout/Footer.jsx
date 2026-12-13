import React from 'react'
import { Link } from 'react-router-dom'
import { footerLinks } from '../../data/landingData'

// Internal links use the router; anything else stays a plain anchor.
const FooterLink = ({ href, children }) =>
  href && href.startsWith('/') ? (
    <Link to={href} className="hover:text-paper transition-colors">{children}</Link>
  ) : (
    <a href={href || '#'} className="hover:text-paper transition-colors">{children}</a>
  )

const columns = [
  { title: 'Shop', links: footerLinks.shop },
  { title: 'Collections', links: footerLinks.collections },
  { title: 'Help', links: footerLinks.support },
  { title: 'The house', links: footerLinks.about },
]

const Footer = () => {
  return (
    <footer className="bg-ink text-paper/70 font-sans text-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-x-8 gap-y-10">
          <div className="col-span-2 md:col-span-4 lg:col-span-4">
            <p className="font-serif font-semibold text-paper text-2xl tracking-[0.22em]">MAISON ORA</p>
            <p className="mt-4 max-w-xs leading-relaxed">
              Clothing for women and men, fine jewelry, and toys for children. Designed in India.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <h3 className="text-paper text-xs uppercase tracking-[0.18em] mb-4">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.name}>
                    <FooterLink href={link.href}>{link.name}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-6 border-t border-paper/15 flex flex-col md:flex-row gap-4 md:items-center justify-between text-xs text-paper/50">
          <p>© 2026 Maison Ora</p>
          <p>We accept UPI, cards, net banking and cash on delivery</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-paper">Instagram</a>
            <a href="#" className="hover:text-paper">Pinterest</a>
            <a href="#" className="hover:text-paper">Privacy</a>
            <a href="#" className="hover:text-paper">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
