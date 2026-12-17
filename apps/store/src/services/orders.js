/**
 * Order placement. This is the one place to connect the order API and the
 * payment gateway (e.g. Razorpay, PayU, Cashfree).
 *
 * There is no backend yet: the order is checked and given a local order number
 * after a short delay, so the checkout can show its placing and confirmation
 * states. A real version should POST the order, and for online payment methods
 * open the gateway's checkout before resolving. Throw on failure; the checkout
 * page shows the error message.
 */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function placeOrder({ contact, address, paymentMethod, items, totals }) {
  if (!items?.length) throw new Error('Your bag is empty.')
  if (!contact?.email || !address?.pin || !paymentMethod) throw new Error('Please complete all required details.')
  await wait(700)
  return {
    orderNumber: `MO${Date.now().toString().slice(-8)}`,
    placedAt: new Date().toISOString(),
    total: totals.total,
  }
}
