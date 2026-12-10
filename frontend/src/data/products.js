const image = (id, width = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`

export const categories = [
  {
    slug: 'casual-frocks',
    name: 'Casual Frocks',
    description: 'Everyday wear, simple and comfortable.',
    image: image('1620760'),
    position: 'center 25%',
  },
  {
    slug: 'maxi-frocks',
    name: 'Maxi Frocks',
    description: 'Long, flowy and elegant dresses.',
    image: image('3662664'),
    position: 'center 38%',
  },
  {
    slug: 'summer-collection',
    name: 'Summer Collection',
    description: 'Lightweight, floral and breathable.',
    image: image('1620764'),
    position: 'center 25%',
  },
]

export const products = [
  {
    id: 'flora-dream',
    name: 'The Flora Dream Frock',
    price: 78,
    category: 'Birthday edit',
    image: image('1620757'),
    alt: 'A little girl wearing a tulle party dress',
    badge: 'Bestseller',
  },
  {
    id: 'peach-petal',
    name: 'Peach Petal Tulle Dress',
    price: 92,
    category: 'The occasion edit',
    image: image('1620759'),
    alt: 'A child in a playful party outfit with a tulle skirt',
    badge: 'Just arrived',
  },
  {
    id: 'rose-garden',
    name: 'Rose Garden Party Dress',
    price: 86,
    category: 'Birthday edit',
    image: image('1620762'),
    alt: 'A little girl in a tulle dress ready for a celebration',
    badge: 'Limited',
  },
  {
    id: 'little-heirloom',
    name: 'Little Heirloom Dress',
    price: 110,
    category: 'The keepsake edit',
    image: image('1620765'),
    alt: 'A timeless party dress with soft tulle detailing',
    badge: 'Hand-finished',
  },
]
