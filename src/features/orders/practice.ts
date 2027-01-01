import type { Order } from './orders'

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
const noAddress = { delivery_name: null, phone: null, district: null, address: null }
const sampleAddress = {
  delivery_name: 'Sample reader',
  phone: '9800000000',
  district: 'Kathmandu',
  address: 'Sample street 1',
}

/** Sample orders for the practice preview. */
export const practiceOrders = (): Order[] => [
  {
    id: '1a2b3c4d-sample',
    total_paisa: 111800,
    status: 'paid',
    created_at: daysAgo(0),
    ...sampleAddress,
    order_items: [
      { id: '1', product_name: 'Palpasa Café', unit_price_paisa: 39500, quantity: 1, kind: 'buy', deposit_paisa: 0 },
      { id: '2', product_name: 'Karnali Blues', unit_price_paisa: 14000, quantity: 1, kind: 'rent', deposit_paisa: 55800 },
      { id: '3', product_name: 'Muna Madan', unit_price_paisa: 2500, quantity: 1, kind: 'online', deposit_paisa: 0 },
    ],
  },
  {
    id: '2b3c4d5e-sample',
    total_paisa: 2500,
    status: 'pending',
    created_at: daysAgo(3),
    ...noAddress,
    order_items: [
      { id: '4', product_name: 'Muna Madan', unit_price_paisa: 2500, quantity: 1, kind: 'online', deposit_paisa: 0 },
    ],
  },
  {
    id: '3c4d5e6f-sample',
    total_paisa: 39500,
    status: 'failed',
    created_at: daysAgo(7),
    ...sampleAddress,
    order_items: [
      { id: '5', product_name: 'Palpasa Café', unit_price_paisa: 39500, quantity: 1, kind: 'buy', deposit_paisa: 0 },
    ],
  },
]
