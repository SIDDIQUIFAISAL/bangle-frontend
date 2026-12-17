
import { Link } from 'react-router-dom'
import { contactTopicHref } from '../../data/contactData'

// One quiet line of store information. No icons, no carousel of offers.
const TopBar = () => {
  return (
    <div className="bg-ink text-paper/80 font-sans text-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-center sm:justify-between">
        <p className="truncate">
          Free delivery across India over ₹999
          <span className="hidden md:inline"> &nbsp;/&nbsp; Cash on delivery &nbsp;/&nbsp; 7-day returns</span>
        </p>
        <div className="hidden sm:flex items-center gap-6">
          <Link to={contactTopicHref('order')} className="hover:text-paper transition-colors">Order help</Link>
          <Link to="/contact" className="hover:text-paper transition-colors">Help</Link>
          <span className="text-paper/60">India · ₹ INR</span>
        </div>
      </div>
    </div>
  )
}

export default TopBar
