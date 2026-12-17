// Options for the checkout form.

export const paymentMethods = [
  { id: 'upi', label: 'UPI', description: 'Google Pay, PhonePe, Paytm or any UPI app' },
  { id: 'card', label: 'Credit or debit card', description: 'Visa, Mastercard and RuPay' },
  { id: 'netbanking', label: 'Net banking', description: 'All major Indian banks' },
  { id: 'cod', label: 'Cash on delivery', description: 'Pay in cash or UPI when your order arrives' },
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
