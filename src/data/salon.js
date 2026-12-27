// Salon contact details. The phone, email and street address are
// placeholders until the salon confirms the real ones (see brief section 6).

export const salon = {
  name: 'Glow Salon',
  city: 'Lagos, Nigeria',
  address: 'Street address coming soon · Lagos, Nigeria',
  phone: '+234 800 000 0000',
  phoneHref: 'tel:+2348000000000',
  whatsapp: '2348000000000', // digits only, used for wa.me links
  email: 'hello@glowsalon.ng',
}

export const openingHours = [
  { day: 'Monday', hours: '9:00 AM – 6:00 PM' },
  { day: 'Tuesday', hours: '9:00 AM – 6:00 PM' },
  { day: 'Wednesday', hours: '9:00 AM – 6:00 PM' },
  { day: 'Thursday', hours: '9:00 AM – 6:00 PM' },
  { day: 'Friday', hours: '9:00 AM – 6:00 PM' },
  { day: 'Saturday', hours: '9:00 AM – 7:00 PM' },
  { day: 'Sunday', hours: 'Closed' },
]

export const whatsappLink = (message = 'Hello Glow Salon! I would like to make an enquiry.') =>
  `https://wa.me/${salon.whatsapp}?text=${encodeURIComponent(message)}`
