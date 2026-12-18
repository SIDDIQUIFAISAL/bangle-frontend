import { apiFetch } from './api'

/**
 * Places the order with the API. The API reads prices from the store's own
 * records, reserves the stock and works out the total, so nothing the browser
 * sends about money is trusted. Returns the receipt, with money in rupees.
 *
 * Online payment methods are added here when a payment gateway is connected.
 */
export async function placeOrder({ contact, address, paymentMethod, giftWrap, items }) {
  const receipt = await apiFetch('/orders', {
    method: 'POST',
    body: {
      contact,
      address,
      paymentMethod,
      giftWrap,
      items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
    },
  })
  return {
    orderNumber: receipt.number,
    placedAt: receipt.placedAt,
    paymentMethod: receipt.paymentMethod,
    email: receipt.email,
    address: { fullName: receipt.fullName, ...receipt.address },
    itemCount: receipt.items.reduce((sum, i) => sum + i.quantity, 0),
    total: receipt.totals.total / 100,
  }
}
