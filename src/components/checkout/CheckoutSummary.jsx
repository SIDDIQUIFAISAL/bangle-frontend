import { Link } from 'react-router-dom'
import { ArrowRight, Lock } from 'lucide-react'
import OriginButton from '../common/OriginButton'
import { formatPrice } from '../../utils/format'

/** Items and totals beside the checkout form. The button submits the form with id `formId`. */
const CheckoutSummary = ({ items, totals, formId, placing, error }) => {
  const { itemCount, subtotal, discount, giftWrapFee, tax, total } = totals

  return (
    <aside className="bg-[#F7F5F0] p-5 sm:p-7 rounded-2xl border border-stone-200/80 shadow-2xs font-sans" aria-label="Order summary">
      <div className="flex items-baseline justify-between pb-3 border-b border-stone-200">
        <h2 className="font-serif text-2xl text-tertiary font-normal">Your order</h2>
        <Link to="/cart" className="text-xs text-stone-500 underline underline-offset-2 hover:text-tertiary">
          Edit bag
        </Link>
      </div>

      <ul className="py-4 space-y-4 border-b border-stone-200 max-h-[340px] overflow-y-auto no-scrollbar">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <span className="relative flex-shrink-0">
              <img src={item.image} alt="" className="w-14 h-[72px] rounded-xl object-cover bg-stone-200" />
              <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-ink text-paper text-[11px] leading-5 text-center tabular-nums">
                {item.quantity}
              </span>
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm text-ink truncate">{item.name}</span>
              <span className="block text-[11px] text-stone-500">
                {item.size} · {item.color}
              </span>
            </span>
            <span className="text-sm text-ink tabular-nums">{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <dl className="py-4 space-y-2.5 text-xs border-b border-stone-200">
        <div className="flex justify-between text-stone-600">
          <dt>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</dt>
          <dd className="text-stone-800 tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-stone-600">
            <dt>Discount</dt>
            <dd className="text-[#B65D46] tabular-nums">- {formatPrice(discount)}</dd>
          </div>
        )}
        {giftWrapFee > 0 && (
          <div className="flex justify-between text-stone-600">
            <dt>Gift wrap</dt>
            <dd className="text-stone-800 tabular-nums">{formatPrice(giftWrapFee)}</dd>
          </div>
        )}
        <div className="flex justify-between text-stone-600">
          <dt>Delivery</dt>
          <dd className="font-semibold text-emerald-700 uppercase tracking-wider text-[11px]">Free</dd>
        </div>
        <div className="flex justify-between text-stone-500 text-[11px]">
          <dt>Includes GST</dt>
          <dd className="tabular-nums">{formatPrice(tax)}</dd>
        </div>
      </dl>

      <div className="pt-4 flex items-center justify-between">
        <span className="font-serif text-lg text-tertiary">Total</span>
        <span className="text-xl font-bold text-tertiary tabular-nums">{formatPrice(total)}</span>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
          {error}
        </p>
      )}

      <OriginButton type="submit" form={formId} variant="solid" disabled={placing} className="mt-5 w-full group">
        {placing ? 'Placing order…' : `Place order · ${formatPrice(total)}`}
        {!placing && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
      </OriginButton>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
        <Lock size={12} aria-hidden="true" /> Secure checkout · 7-day returns
      </p>
    </aside>
  )
}

export default CheckoutSummary
