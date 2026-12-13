import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const toggleItem = (item, list, setList) =>
  setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item])

const FilterSection = ({ id, title, open, onToggle, count = 0, children, last = false }) => (
  <div className={last ? '' : 'border-b border-rule'}>
    <h3>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`filter-${id}`}
        className="group w-full min-h-12 flex items-center justify-between gap-2 text-ink cursor-pointer"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          {title}
          {count > 0 && (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-ink text-paper text-[11px] leading-5 text-center tabular-nums animate-in fade-in zoom-in">
              {count}
            </span>
          )}
        </span>
        <span className="w-7 h-7 rounded-full flex items-center justify-center text-ink/60 group-hover:bg-secondary group-hover:text-ink transition-colors">
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className={`transition-transform duration-300 ease-[var(--ease-out-soft)] ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>
    </h3>
    {/* Smooth height animation: grid rows go from 0fr to 1fr */}
    <div
      id={`filter-${id}`}
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[var(--ease-out-soft)] ${
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="overflow-hidden">
        <div className="pb-4">{children}</div>
      </div>
    </div>
  </div>
)

const CheckRow = ({ label, count, checked, onChange, type = 'checkbox', name }) => (
  <label className="flex items-center justify-between gap-2 min-h-9 cursor-pointer text-ink/75 hover:text-ink">
    <span className="flex items-center gap-2.5">
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 accent-[#171412] cursor-pointer"
      />
      <span className={`text-sm ${checked ? 'text-ink' : ''}`}>{label}</span>
    </span>
    {count != null && <span className="text-xs text-muted tabular-nums">{count}</span>}
  </label>
)

// Filter panel shared by every department page. Labels for the "size" and "occasion"
// groups come from the department's filterOptions (e.g. Toys uses "Age" and "Play Type").
const CatalogFilterSidebar = ({
  filterOptions,
  idPrefix = 'desktop',
  selectedCategories,
  setSelectedCategories,
  selectedSizes,
  setSelectedSizes,
  selectedColors,
  setSelectedColors,
  selectedPriceRange,
  setSelectedPriceRange,
  selectedOccasions,
  setSelectedOccasions,
  onClearAll,
}) => {
  const [open, setOpen] = useState({ category: true, size: false, color: false, price: true, occasion: false })
  const allOpen = Object.values(open).every(Boolean)
  const setAll = (value) => setOpen({ category: value, size: value, color: value, price: value, occasion: value })
  const toggle = (key) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }))
  const sid = (key) => `${idPrefix}-${key}`

  return (
    <aside className="w-full font-sans" aria-label="Product filters">
      <div className="flex items-center justify-between pb-3 border-b border-ink">
        <h2 className="text-sm uppercase tracking-[0.14em]">Filter</h2>
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setAll(!allOpen)}
            className="min-h-10 px-1 text-muted hover:text-ink transition-colors cursor-pointer"
          >
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-10 px-1 text-muted hover:text-ink underline underline-offset-2 transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      <FilterSection id={sid('category')} title="Category" open={open.category} count={selectedCategories.length} onToggle={() => toggle('category')}>
        {filterOptions.categories.map((cat) => (
          <CheckRow
            key={cat.label}
            label={cat.label}
            count={cat.count}
            checked={selectedCategories.includes(cat.label)}
            onChange={() => toggleItem(cat.label, selectedCategories, setSelectedCategories)}
          />
        ))}
      </FilterSection>

      <FilterSection id={sid('size')} title={filterOptions.sizeLabel || 'Size'} open={open.size} count={selectedSizes.length} onToggle={() => toggle('size')}>
        {filterOptions.sizes.map((size) => (
          <CheckRow
            key={size}
            label={size}
            checked={selectedSizes.includes(size)}
            onChange={() => toggleItem(size, selectedSizes, setSelectedSizes)}
          />
        ))}
      </FilterSection>

      <FilterSection id={sid('color')} title="Colour" open={open.color} count={selectedColors.length} onToggle={() => toggle('color')}>
        <div className="flex items-center gap-2 flex-wrap">
          {filterOptions.colors.map((color) => {
            const isSelected = selectedColors.includes(color.name)
            return (
              <button
                key={color.name}
                type="button"
                title={color.name}
                aria-label={color.name}
                aria-pressed={isSelected}
                onClick={() => toggleItem(color.name, selectedColors, setSelectedColors)}
                className="w-9 h-9 flex items-center justify-center cursor-pointer"
              >
                <span
                  className={`w-6 h-6 rounded-full border ${
                    isSelected ? 'border-ink outline outline-1 outline-offset-2 outline-ink' : 'border-ink/20 hover:border-ink/50'
                  }`}
                  style={{ background: color.hex }}
                />
              </button>
            )
          })}
        </div>
      </FilterSection>

      <FilterSection id={sid('price')} title="Price" open={open.price} count={selectedPriceRange ? 1 : 0} onToggle={() => toggle('price')}>
        {filterOptions.prices.map((p) => {
          const isSelected = selectedPriceRange?.label === p.label
          return (
            <CheckRow
              key={p.label}
              type="radio"
              name={sid('price-range')}
              label={p.label}
              checked={isSelected}
              onChange={() => setSelectedPriceRange(p)}
            />
          )
        })}
      </FilterSection>

      <FilterSection
        id={sid('occasion')}
        title={filterOptions.occasionLabel || 'Occasion'}
        open={open.occasion} count={selectedOccasions.length}
        onToggle={() => toggle('occasion')}
        last
      >
        {filterOptions.occasions.map((occ) => (
          <CheckRow
            key={occ}
            label={occ}
            checked={selectedOccasions.includes(occ)}
            onChange={() => toggleItem(occ, selectedOccasions, setSelectedOccasions)}
          />
        ))}
      </FilterSection>
    </aside>
  )
}

export default CatalogFilterSidebar
