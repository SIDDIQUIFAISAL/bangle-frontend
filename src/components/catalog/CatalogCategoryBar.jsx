import React from 'react'

// Round category shortcuts under the page header. Clicking the active one again shows everything.
const CatalogCategoryBar = ({ categories, activeCategory, onSelectCategory }) => {
  return (
    <section className="bg-paper border-b border-rule py-6 sm:py-8" aria-label="Categories">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Centred when everything fits; scrolls sideways (starting at the first item) when it doesn't */}
        <div className="overflow-x-auto no-scrollbar">
          <div className="flex items-start gap-4 sm:gap-7 w-max mx-auto">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.name
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectCategory(isActive ? null : cat.name)}
                  className="flex flex-col items-center group flex-shrink-0 w-20 sm:w-24 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  <span
                    className={`block w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[3px] border transition-colors ${
                      isActive ? 'border-ink' : 'border-transparent group-hover:border-rule'
                    }`}
                  >
                    <span className="block w-full h-full rounded-full overflow-hidden bg-secondary">
                      <img src={cat.image} alt="" className="w-full h-full object-cover" />
                    </span>
                  </span>
                  <span
                    className={`mt-2.5 font-sans text-xs text-center leading-snug ${
                      isActive ? 'text-ink underline underline-offset-4' : 'text-ink/70 group-hover:text-ink'
                    }`}
                  >
                    {cat.name}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CatalogCategoryBar
