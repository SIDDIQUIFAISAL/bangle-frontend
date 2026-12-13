import React from 'react'

// One quiet line of store information. No icons, no carousel of offers.
export const TopBar = () => {
  return (
    <div className="bg-ink text-paper/80 font-sans text-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-center sm:justify-between">
        <p className="truncate">
          Free delivery across India over ₹999
          <span className="hidden md:inline"> &nbsp;/&nbsp; Cash on delivery &nbsp;/&nbsp; 7-day returns</span>
        </p>
        <div className="hidden sm:flex items-center gap-6">
          <a href="#" className="hover:text-paper transition-colors">Track an order</a>
          <a href="/contact" className="hover:text-paper transition-colors">Help</a>
          <span className="text-paper/60">India · ₹ INR</span>
        </div>
      </div>
    </div>
  )
}

export default TopBar
