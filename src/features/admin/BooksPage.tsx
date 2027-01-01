import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { LoadStatus } from '@/components/LoadStatus'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { BookCover } from '@/features/catalog/components/BookCover'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { useProducts } from '@/features/catalog/ProductsContext'
import type { Product } from '@/features/catalog/types'
import { plain } from '@/lib/text'
import { useLoad } from '@/lib/useLoad'
import { cn } from '@/lib/utils'
import { loadBooks, saveBook } from './books'

function BookRow({ book, onMessage }: { book: Product; onMessage: (message: string) => void }) {
  const { reload } = useProducts()
  const [isShown, setIsShown] = useState(book.active)
  const [isBusy, setIsBusy] = useState(false)

  async function toggle() {
    if (isBusy) return
    setIsBusy(true)
    try {
      await saveBook({ active: !isShown }, book.id)
      setIsShown(!isShown)
      onMessage(isShown ? `${book.name} is hidden from the shop.` : `${book.name} is in the shop again.`)
      reload()
    } catch {
      onMessage(`${book.name} was not changed. Please try again.`)
    }
    setIsBusy(false)
  }

  return (
    <Card className="flex h-full flex-col p-4">
      <div className="flex flex-1 gap-4">
        <BookCover product={book} decorative className="w-20 shrink-0 self-start" />
        <div className="min-w-0">
          <h2 className="text-lg leading-snug font-semibold">{book.name}</h2>
          <p className="text-muted-foreground">{book.author}</p>
          <p className="mt-1"><PriceTag paisa={book.price_paisa} /></p>
          <p className="mt-1 text-sm text-muted-foreground">{book.stock} in stock</p>
          <p className={cn('text-sm font-medium', isShown ? 'text-success' : 'text-destructive')}>
            {isShown ? 'Shown in shop' : 'Hidden from shop'}
          </p>
          {book.can_read_online && <p className="text-sm text-muted-foreground">Can be read online</p>}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button asChild variant="outline" className="px-2">
          <Link to={`/admin/books/${book.id}`} aria-label={`Edit ${book.name}`}>Edit</Link>
        </Button>
        <Button
          variant="ghost"
          aria-label={`${isShown ? 'Hide' : 'Show'} ${book.name} ${isShown ? 'from' : 'in'} shop`}
          aria-disabled={isBusy}
          onClick={toggle}
          className="bg-muted px-2 aria-disabled:opacity-50"
        >
          {isShown ? 'Hide from shop' : 'Show in shop'}
        </Button>
      </div>
    </Card>
  )
}

export function BooksPage() {
  const { state, retry } = useLoad(loadBooks)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const query = plain(search)
  const books =
    state.status === 'ready'
      ? state.data.filter((book) => plain(`${book.name} ${book.name_ne} ${book.author}`).includes(query))
      : []

  return (
    <>
      <title>Books | Admin</title>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Books</h1>
        <Button asChild>
          <Link to="/admin/books/new"><Plus aria-hidden="true" />Add a book</Link>
        </Button>
      </div>
      <div className="mt-6 max-w-xl">
        <label htmlFor="admin-search" className="text-sm font-medium">Search books</label>
        <div className="relative mt-2">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="admin-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-12"
          />
        </div>
      </div>
      <p role="status" className="mt-2 min-h-6 font-medium">{message}</p>
      {state.status === 'ready' ? (
        books.length > 0 ? (
          <ul className="mt-2 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => <li key={book.id}><BookRow book={book} onMessage={setMessage} /></li>)}
          </ul>
        ) : (
          <p className="mt-2 rounded-lg bg-muted p-6">
            {query ? 'No books found. Check the spelling.' : 'No books yet. Add your first book.'}
          </p>
        )
      ) : (
        <LoadStatus status={state.status} what="your books" onRetry={retry} />
      )}
    </>
  )
}
