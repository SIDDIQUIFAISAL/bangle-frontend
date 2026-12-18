// Options for the checkout form.

/**
 * Ways to pay that the store accepts today. Online methods (UPI, cards, net
 * banking) are added once a payment gateway is connected; the API only
 * accepts what is listed here.
 */
export const paymentMethods = [
  { id: 'COD', label: 'Cash on delivery', description: 'Pay in cash or by UPI when your order arrives' },
]

export const deliveryOption = {
  label: 'Standard delivery',
  description: 'Delivered in 3–7 working days',
  price: 0,
}

export const indianStates = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
]
