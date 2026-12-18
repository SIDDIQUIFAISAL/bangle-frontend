import { Link } from 'react-router-dom'
import { footerLinks } from '../../data/landingData'

// Internal links use the router; external ones open in a new tab.
const FooterLink = ({ href, children }) =>
  href.startsWith('/') ? (
    <Link to={href} className="hover:text-paper transition-colors">{children}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-paper transition-colors">{children}</a>
  )

// Only links that lead somewhere are shown (see footerLinks in landingData).
const live = (links) => links.filter((link) => link.href)

const columns = [
  { title: 'Shop', links: live(footerLinks.shop) },
  { title: 'Collections', links: live(footerLinks.collections) },
  { title: 'Help', links: live(footerLinks.support) },
  { title: 'The house', links: live(footerLinks.about) },
].filter((col) => col.links.length > 0)

const legalLinks = live(footerLinks.legal)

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
          <p>Pay by cash or UPI on delivery. Online payment is coming soon.</p>
          {legalLinks.length > 0 && (
            <div className="flex gap-6">
              {legalLinks.map((link) => (
                <FooterLink key={link.name} href={link.href}>{link.name}</FooterLink>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}

export default Footer
