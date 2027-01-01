import { BookOpen, ShoppingBag, Store } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { RENT_DAYS } from '@/lib/money'
import { BookGrid } from './components/BookGrid'
import { BookSearch } from './components/BookSearch'
import { FeaturedBook } from './components/FeaturedBook'
import { ProductsGate } from './components/ProductsGate'
import { useProducts } from './ProductsContext'

const steps = [
  { Icon: ShoppingBag, title: 'Buy', text: 'Keep the book. We send it to your address.' },
  {
    Icon: Store,
    title: 'Rent',
    text: `Pick it up at our shop and return it within ${RENT_DAYS} days. You get your deposit back.`,
  },
  { Icon: BookOpen, title: 'Read online', text: 'Pay once, then read on your phone or computer.' },
]

function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="mt-8 lg:mt-12">
      <h2 id="how-it-works" className="text-xl font-semibold lg:text-2xl">How it works</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3 lg:mt-6 lg:gap-6">
        {steps.map(({ Icon, title, text }) => (
          <li key={title}>
            <Card className="flex h-full gap-4 p-4 md:flex-col lg:p-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted">
                <Icon aria-hidden="true" className="size-6 text-primary" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-muted-foreground">{text}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function HomePage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const { products } = useProducts()
  const [latest] = [...products].sort((a, b) => b.created_at.localeCompare(a.created_at))
  // The latest book has its own card, so do not list it again.
  const trending = products.filter((book) => book.trending && book.id !== latest?.id)

  function openResults() {
    const q = search.trim()
    navigate(q ? `/books?${new URLSearchParams({ q })}` : '/books')
  }

  return (
    <>
      <title>Mini Shop | Nepali books</title>
      <h1 className="text-3xl font-bold text-balance lg:text-4xl">Nepali books to buy, rent or read online</h1>
      <BookSearch value={search} onChange={setSearch} onSearch={openResults} />

      <ProductsGate>
        {latest ? (
          <div className="mt-8"><FeaturedBook product={latest} /></div>
        ) : (
          <p className="mt-8 rounded-lg bg-muted p-6">No books yet. Please come back soon.</p>
        )}
        {trending.length > 0 && (
          <section aria-labelledby="trending" className="mt-8 lg:mt-12">
            <h2 id="trending" className="text-xl font-semibold lg:text-2xl">Trending books</h2>
            <BookGrid books={trending} />
          </section>
        )}
        {latest && (
          <Button asChild variant="outline" className="mt-6 max-sm:w-full"><Link to="/books">See all books</Link></Button>
        )}
        <HowItWorks />
      </ProductsGate>
    </>
  )
}
