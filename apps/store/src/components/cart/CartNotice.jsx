import { Info, X } from 'lucide-react'
import { useCart } from '../../context/cart'

/** Tells the shopper what changed in their bag since they last looked (sold out, price or stock changes). */
const CartNotice = ({ className = '' }) => {
  const { notice, dismissNotice } = useCart()
  if (!notice) return null
  return (
    <div role="status" className={`flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 font-sans ${className}`}>
      <Info size={16} className="mt-px flex-shrink-0 text-amber-700" aria-hidden="true" />
      <p className="flex-1 leading-relaxed">{notice}</p>
      <button
        type="button"
        onClick={dismissNotice}
        className="-m-2 w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center hover:bg-amber-100 cursor-pointer"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  )
}

export default CartNotice
