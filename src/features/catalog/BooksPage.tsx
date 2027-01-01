import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { plain } from '@/lib/text'
import { BookGrid } from './components/BookGrid'
import { BookSearch } from './components/BookSearch'
import { ProductsGate } from './components/ProductsGate'
import { useProducts } from './ProductsContext'
import { categories, hasWay, type Product, type Way } from './types'

const ways: { value: Way | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'buy', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: 'online', label: 'Read online' },
]

const sorts: { value: string; label: string; compare: (a: Product, b: Product) => number }[] = [
  { value: 'newest', label: 'Newest first', compare: (a, b) => b.created_at.localeCompare(a.created_at) },
  { value: 'low', label: 'Buy price, low to high', compare: (a, b) => a.price_paisa - b.price_paisa },
  { value: 'high', label: 'Buy price, high to low', compare: (a, b) => b.price_paisa - a.price_paisa },
]

const countText = (count: number) => `${count} ${count === 1 ? 'book' : 'books'}`

/** Every book, with filters. The web address remembers them, so Back returns to the same list. */
export function BooksPage() {
  const [params, setParams] = useSearchParams()
  const { key } = useLocation()
  const navigationType = useNavigationType()
  const urlSearch = params.get('q') ?? ''
  const [search, setSearch] = useState(urlSearch)
  const way = ways.find(({ value }) => value === params.get('way'))?.value ?? 'all'
  const inStock = params.get('stock') === 'in'
  const sort = sorts.find(({ value }) => value === params.get('sort')) ?? sorts[0]

  const category = categories.find(({ value }) => value === params.get('category'))?.value ?? 'all'

  // The newest choices. Quick taps can arrive before the address has changed.
  const latest = useRef(params)
  // A choice replaces the address. A menu link or Back opens a new one, so copy its choices.
  useEffect(() => {
    if (navigationType === 'REPLACE') return
    latest.current = params
    setSearch(urlSearch)
  }, [key])

  /** An empty choice leaves the address, which means "show all". */
  function update(change: Partial<Record<'q' | 'category' | 'way' | 'stock' | 'sort', string>>) {
    const next = new URLSearchParams(latest.current)
    for (const [name, value] of Object.entries(change)) {
      if (value.trim()) next.set(name, value)
      else next.delete(name)
    }
    latest.current = next
    if (change.q !== undefined) setSearch(change.q)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const clear = () => update({ q: '', category: '', way: '', stock: '' })

  const { products } = useProducts()
  const query = plain(search)
  const isFiltering = query !== '' || way !== 'all' || category !== 'all' || inStock
  const matches = products
    .filter(
      (book) =>
        (way === 'all' || hasWay(book, way)) &&
        (category === 'all' || book.category === category) &&
        (!inStock || book.stock > 0) &&
        plain(`${book.name} ${book.name_ne} ${book.author}`).includes(query),
    )
    .sort(sort.compare)

  return (
    <>
      <title>Books | Mini Shop</title>
      <h1 className="text-3xl font-bold">Books</h1>
      <BookSearch value={search} onChange={(q) => update({ q })} />

      <div role="group" aria-label="Show books you can" className="mt-4 flex flex-wrap gap-2 lg:gap-3">
        {ways.map(({ value, label }) => (
          <Button
            key={value}
            className="min-w-11 rounded-full px-3.5 sm:px-5"
            variant={way === value ? 'default' : 'outline'}
            aria-pressed={way === value}
            onClick={() => update({ way: value === 'all' ? '' : value })}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:items-end lg:gap-6">
        <div>
          <label htmlFor="book-category" className="mb-2 block text-sm font-medium">Category</label>
          <Select
            id="book-category"
            value={category}
            onChange={(event) => update({ category: event.target.value === 'all' ? '' : event.target.value })}
          >
            <option value="all">All categories</option>
            {categories.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
        <div>
          <label htmlFor="book-sort" className="mb-2 block text-sm font-medium">Sort by</label>
          <Select
            id="book-sort"
            value={sort.value}
            onChange={(event) => update({ sort: event.target.value === 'newest' ? '' : event.target.value })}
          >
            {sorts.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 font-medium md:justify-start">
          In stock only
          <Switch checked={inStock} onChange={(event) => update({ stock: event.target.checked ? 'in' : '' })} />
        </label>
      </div>

      <ProductsGate>
        <div className="mt-6 flex min-h-11 items-center justify-between gap-4">
          <p role="status" className="text-muted-foreground">{countText(matches.length)}{isFiltering && ' found'}</p>
          {isFiltering && matches.length > 0 && (
            <Button variant="ghost" onClick={clear} className="-mr-4 text-primary">Clear filters</Button>
          )}
        </div>
        <h2 className="sr-only">{isFiltering ? 'Books found' : 'All books'}</h2>
        {matches.length > 0 ? (
          <BookGrid books={matches} />
        ) : (
          <div className="mt-2 rounded-lg bg-muted p-6">
            <h3 className="font-serif text-xl font-semibold">{isFiltering ? 'No books found' : 'No books yet'}</h3>
            <p className="mt-2 text-muted-foreground">
              {isFiltering
                ? 'Check the spelling, or clear the filters to see all our books.'
                : 'Please come back soon. New books are on the way.'}
            </p>
            {isFiltering && <Button className="mt-4" onClick={clear}>Clear filters</Button>}
          </div>
        )}
      </ProductsGate>
    </>
  )
}
