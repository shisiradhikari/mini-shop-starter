import type { Product } from '../types'
import { ProductCard } from './ProductCard'

export function BookGrid({ books }: { books: Product[] }) {
  return (
    <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-6">
      {books.map((book) => (
        <li key={book.id}><ProductCard product={book} /></li>
      ))}
    </ul>
  )
}
