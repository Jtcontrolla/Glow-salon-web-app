// Sample services from the project brief (section 5).
// Kept as plain data so it can later be loaded from Supabase instead.

export const categories = ['Hair Styling', 'Hair Treatment', 'Makeup', 'Nail Care']

export const services = [
  {
    id: 'simple-braids',
    category: 'Hair Styling',
    name: 'Simple Braids',
    description: 'Neat, classic braids that are light on the scalp and easy to maintain.',
    price: 8000,
    duration: '2 hours',
    image: '/images/braids-closeup.jpg',
  },
  {
    id: 'knotless-braids',
    category: 'Hair Styling',
    name: 'Knotless Braids',
    description: 'Seamless, tension-free braids with a natural look that lasts for weeks.',
    price: 15000,
    duration: '4 hours',
    image: '/images/braids-woman.jpg',
    popular: true,
  },
  {
    id: 'wig-installation',
    category: 'Hair Styling',
    name: 'Wig Installation',
    description: 'Secure, flawless wig install with a natural hairline and custom styling.',
    price: 10000,
    duration: '1 hour',
    image: '/images/afro.jpg',
  },
  {
    id: 'wash-styling',
    category: 'Hair Styling',
    name: 'Hair Wash & Styling',
    description: 'A refreshing wash, condition and blow-dry finished in the style you love.',
    price: 5000,
    duration: '1 hour',
    image: '/images/treatment.jpg',
  },
  {
    id: 'deep-conditioning',
    category: 'Hair Treatment',
    name: 'Deep Conditioning',
    description: 'Intense moisture treatment that restores softness, shine and strength.',
    price: 7000,
    duration: '1 hour',
    image: '/images/stylist-bw.jpg',
  },
  {
    id: 'hair-relaxing',
    category: 'Hair Treatment',
    name: 'Hair Relaxing',
    description: 'Gentle relaxer application with scalp protection for smooth, manageable hair.',
    price: 8000,
    duration: '1.5 hours',
    image: '/images/portrait.jpg',
  },
  {
    id: 'everyday-makeup',
    category: 'Makeup',
    name: 'Everyday Makeup',
    description: 'A soft, polished look for work, brunch, photoshoots or a night out.',
    price: 12000,
    duration: '1 hour',
    image: '/images/makeup-portrait.jpg',
  },
  {
    id: 'bridal-makeup',
    category: 'Makeup',
    name: 'Bridal Makeup',
    description: 'Long-wear, camera-ready glam for your big day, tailored to your skin tone.',
    price: 50000,
    duration: '2 hours',
    image: '/images/makeup-brushes.jpg',
    popular: true,
  },
  {
    id: 'manicure',
    category: 'Nail Care',
    name: 'Manicure',
    description: 'Shaping, cuticle care and polish for clean, beautifully groomed hands.',
    price: 5000,
    duration: '45 minutes',
    image: '/images/nail-salon.jpg',
  },
  {
    id: 'pedicure',
    category: 'Nail Care',
    name: 'Pedicure',
    description: 'A relaxing foot soak, scrub and polish to leave your feet soft and fresh.',
    price: 7000,
    duration: '1 hour',
    image: '/images/nail-salon.jpg',
  },
  {
    id: 'gel-nails',
    category: 'Nail Care',
    name: 'Gel Nail Application',
    description: 'Glossy, chip-resistant gel nails in your choice of colour or design.',
    price: 10000,
    duration: '1.5 hours',
    image: '/images/nails.jpg',
    popular: true,
  },
]

export const formatNaira = (amount) => `₦${amount.toLocaleString('en-NG')}`

export const getServiceById = (id) => services.find((s) => s.id === id)
