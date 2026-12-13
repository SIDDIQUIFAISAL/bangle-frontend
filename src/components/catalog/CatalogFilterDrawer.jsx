import React, { useEffect } from 'react'
import OriginButton from '../common/OriginButton'
import { X } from 'lucide-react'
import CatalogFilterSidebar from './CatalogFilterSidebar'

// Slide-in filter panel for phones and tablets.
const CatalogFilterDrawer = ({ isOpen, onClose, totalResultsCount, ...filterProps }) => {
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-start lg:hidden" role="dialog" aria-modal="true" aria-label="Filter products">
      <div className="fixed inset-0 bg-ink/40 animate-in fade-in" onClick={onClose} />

      <div className="relative w-full max-w-xs sm:max-w-sm bg-paper h-full flex flex-col z-10 animate-in slide-in-from-left duration-300">
        <div className="flex items-center justify-between px-6 py-3 border-b border-rule">
          <h2 className="font-serif text-2xl">Filter</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="w-11 h-11 -mr-3 flex items-center justify-center text-ink cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <CatalogFilterSidebar idPrefix="mobile" {...filterProps} />
        </div>

        <div className="p-4 border-t border-rule bg-paper flex gap-3">
          <OriginButton variant="outline" onClick={filterProps.onClearAll} className="flex-1">
            Reset
          </OriginButton>
          <OriginButton variant="solid" onClick={onClose} className="flex-1">
            Show {totalResultsCount} {totalResultsCount === 1 ? 'item' : 'items'}
          </OriginButton>
        </div>
      </div>
    </div>
  )
}

export default CatalogFilterDrawer
