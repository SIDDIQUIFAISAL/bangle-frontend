import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import OriginButton from '../common/OriginButton'
import { paymentMethods } from '../../data/checkoutData'
import { formatPrice } from '../../utils/format'

/** Thank-you screen shown after an order is placed. `order` is the receipt from placeOrder. */
const OrderConfirmation = ({ order }) => {
  const payment = paymentMethods.find((m) => m.id === order.paymentMethod)?.label

  return (
    <div className="max-w-2xl mx-auto text-center font-sans animate-in fade-in">
      <CheckCircle2 size={48} strokeWidth={1.25} className="mx-auto text-emerald-600" aria-hidden="true" />
      <p className="mt-6 text-[11px] uppercase tracking-[0.25em] text-[#B58A5A] font-semibold">Order placed</p>
      <h1 className="mt-3 font-serif text-3xl sm:text-5xl text-tertiary font-light leading-tight">
        Thank you, {order.address.fullName.split(' ')[0]}.
      </h1>
      <p className="mt-4 text-sm text-stone-600">
        Your order <span className="font-semibold text-ink">{order.orderNumber}</span> is confirmed. Keep this number
        handy if you contact us about it; we'll reach you at <span className="text-ink">{order.email}</span> with any updates.
      </p>

      <dl className="mt-10 text-left bg-[#F7F5F0] rounded-2xl border border-stone-200/80 divide-y divide-stone-200 text-sm">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:justify-between gap-1">
          <dt className="text-stone-500">Delivering to</dt>
          <dd className="sm:text-right text-ink">
            {order.address.fullName}
            <br />
            {order.address.line1}
            {order.address.line2 && `, ${order.address.line2}`}
            <br />
            {order.address.city}, {order.address.state} {order.address.pin}
          </dd>
        </div>
        <div className="p-5 sm:p-6 flex justify-between gap-4">
          <dt className="text-stone-500">Payment</dt>
          <dd className="text-ink">{payment}</dd>
        </div>
        <div className="p-5 sm:p-6 flex justify-between gap-4">
          <dt className="text-stone-500">
            Total ({order.itemCount} {order.itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-semibold text-ink tabular-nums">{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <OriginButton as={Link} to="/" variant="solid">Continue shopping</OriginButton>
        <OriginButton as={Link} to="/contact?topic=order" variant="outline">Questions about your order?</OriginButton>
      </div>
    </div>
  )
}

export default OrderConfirmation
