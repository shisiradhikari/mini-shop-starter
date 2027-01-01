import type { Product } from './types'

// Shown only while developing, until .env.local has the Supabase details.
// Stock numbers are samples.
export const practiceProducts: Product[] = [
  {
    id: 'palpasa-cafe',
    name: 'Palpasa Café',
    name_ne: 'पल्पसा क्याफे',
    author: 'Narayan Wagle',
    category: 'novel',
    description: 'A novel about an artist and the years of conflict in Nepal.',
    price_paisa: 39500,
    stock: 8,
    image_path: '/covers/palpasa-cafe.svg',
    active: true,
    can_rent: true,
    can_read_online: false,
    trending: true,
    created_at: '2026-12-29',
  },
  {
    id: 'karnali-blues',
    name: 'Karnali Blues',
    name_ne: 'कर्णाली ब्लुज',
    author: 'Buddhisagar',
    category: 'novel',
    description: 'A novel about a son, his father and life in western Nepal.',
    price_paisa: 69800,
    stock: 2,
    image_path: '/covers/karnali-blues.svg',
    active: true,
    can_rent: true,
    can_read_online: false,
    trending: false,
    created_at: '2026-12-31',
  },
  {
    id: 'muna-madan',
    name: 'Muna Madan',
    name_ne: 'मुनामदन',
    author: 'Laxmi Prasad Devkota',
    category: 'poetry',
    description:
      'A much-loved poem about Madan, who leaves for Lhasa, and his wife Muna.',
    price_paisa: 7500,
    stock: 15,
    image_path: '/covers/muna-madan.svg',
    active: true,
    can_rent: true,
    // Practice only. Check permission before selling online reading.
    can_read_online: true,
    trending: true,
    created_at: '2026-12-30',
  },
]
