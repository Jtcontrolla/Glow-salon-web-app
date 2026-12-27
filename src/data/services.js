// Services now come from the Supabase `services` table (see src/lib/useServices.js).
// This file only keeps the display helpers the website needs on top of that data.

// Order the categories appear in on the site.
export const categories = ['Hair Styling', 'Hair Treatment', 'Makeup', 'Nail Care']

// Services shown in the Home page "Popular services" preview (by slug).
export const popularSlugs = ['knotless-braids', 'bridal-makeup', 'gel-nails']

// Photos are part of the website, not the database: matched by slug, then by category.
const imagesBySlug = {
  'simple-braids': '/images/braids-closeup.jpg',
  'knotless-braids': '/images/braids-woman.jpg',
  'wig-installation': '/images/afro.jpg',
  'wash-styling': '/images/treatment.jpg',
  'deep-conditioning': '/images/stylist-bw.jpg',
  'hair-relaxing': '/images/portrait.jpg',
  'everyday-makeup': '/images/makeup-portrait.jpg',
  'bridal-makeup': '/images/makeup-brushes.jpg',
  manicure: '/images/nail-salon.jpg',
  pedicure: '/images/nail-salon.jpg',
  'gel-nails': '/images/nails.jpg',
}
const imagesByCategory = {
  'Hair Styling': '/images/braids-woman.jpg',
  'Hair Treatment': '/images/treatment.jpg',
  Makeup: '/images/makeup-portrait.jpg',
  'Nail Care': '/images/nails.jpg',
}

export const formatNaira = (amount) => `₦${Number(amount).toLocaleString('en-NG')}`

// 45 → "45 minutes", 60 → "1 hour", 90 → "1.5 hours", 240 → "4 hours"
export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} minutes`
  const hours = minutes / 60
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} ${hours === 1 ? 'hour' : 'hours'}`
}

// Turn a database row into the shape the components use.
export function toService(row) {
  return {
    id: row.slug,            // used in URLs, e.g. /book-appointment?service=knotless-braids
    dbId: row.id,            // the services.id saved on a booking
    category: row.category,
    name: row.name,
    description: row.description ?? '',
    price: row.price_naira,
    durationMinutes: row.duration_minutes,
    duration: formatDuration(row.duration_minutes),
    image: imagesBySlug[row.slug] || imagesByCategory[row.category] || '/images/interior.jpg',
  }
}
