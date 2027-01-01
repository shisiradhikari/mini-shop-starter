import { useCallback, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { LoadStatus } from '@/components/LoadStatus'
import { PracticeNote } from '@/components/PracticeNote'
import { BackToAccount } from '@/features/auth/components/BackToAccount'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useAuth } from '@/features/auth/AuthContext'
import { BookCover } from '@/features/catalog/components/BookCover'
import { ProductCard } from '@/features/catalog/components/ProductCard'
import { ProductsGate } from '@/features/catalog/components/ProductsGate'
import { useProducts } from '@/features/catalog/ProductsContext'
import type { Product } from '@/features/catalog/types'
import { isPractice } from '@/lib/practice'
import { useLoad } from '@/lib/useLoad'
import { cn } from '@/lib/utils'
import { ShareButton } from './components/ShareButton'
import { loadPaidBooks, loadSharedLists } from './library'
import { usePlaylist } from './PlaylistContext'
import { readPlace } from './readingPlace'

const tabs = [
  { value: 'library', label: 'My library' },
  { value: 'saved', label: 'Saved' },
  { value: 'others', label: 'Other readers' },
]

function SavedBooks() {
  const { user } = useAuth()
  const userId = user?.id
  const { savedIds, toggle, isShared, share, problem } = usePlaylist()
  const { products } = useProducts()
  const [message, setMessage] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const books = savedIds.flatMap((id) => products.find((product) => product.id === id) ?? [])

  function remove(book: Product) {
    toggle(book.id)
    setMessage(`${book.name} was removed.`)
    // The button is about to go, so give keyboard users a clear place to continue.
    headingRef.current?.focus()
  }

  return (
    <section aria-labelledby="playlist-heading" className="mt-6">
      <h2
        id="playlist-heading"
        ref={headingRef}
        tabIndex={-1}
        className="text-xl font-semibold outline-none"
      >
        My playlist
      </h2>
      {userId || isPractice ? (
        <Card className="mt-4 max-w-xl p-4">
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
            <span className="font-medium">Let other readers see this list</span>
            <Switch checked={isShared} onChange={(event) => share(event.target.checked)} />
          </label>
          <p className="mt-2 text-sm text-muted-foreground">
            {isShared
              ? 'Other readers can see this list and your display name.'
              : 'Only you can see this list now.'}{' '}
            Your orders and payments are never shown.
          </p>
        </Card>
      ) : (
        <p className="mt-1 text-muted-foreground">
          Only this device can see this list. Log in to keep it in your account and share it.
        </p>
      )}
      <p role="alert" className="mt-2 text-destructive empty:hidden">{problem}</p>
      <p role="status" className="mt-2 min-h-6 font-medium wrap-anywhere">{message}</p>

      <ProductsGate>
        {books.length === 0 ? (
          <div className="mt-2 rounded-lg bg-muted p-6">
            <p>No saved books yet. Tap the bookmark on a book to save it here.</p>
            <Button asChild className="mt-4"><Link to="/books">See all books</Link></Button>
          </div>
        ) : (
          <ul className="mt-2 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <li key={book.id}>
                <ProductCard
                  product={book}
                  actions={
                    <>
                      <Button asChild className="flex-1 px-2">
                        <Link to={`/books/${book.id}`} aria-label={`View book, ${book.name}`}>
                          View book
                        </Link>
                      </Button>
                      <ShareButton product={book} onMessage={setMessage} />
                      <Button
                        variant="outline"
                        aria-label={`Remove ${book.name}`}
                        onClick={() => remove(book)}
                        className="px-3"
                      >
                        Remove
                      </Button>
                    </>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </ProductsGate>
    </section>
  )
}

function LibraryBook({ productId, name }: { productId: string; name: string }) {
  const { products } = useProducts()
  const place = readPlace(productId)
  // The shop may no longer sell the book, but the reader has paid and can still read it.
  const book = products.find((product) => product.id === productId)
  return (
    <Card className="flex h-full flex-col gap-4 p-4">
      <div className="flex flex-1 gap-4">
        {book && <BookCover product={book} decorative className="w-24 shrink-0 self-start" />}
        <div className="min-w-0">
          <h3 className="font-serif text-xl font-semibold">{name}</h3>
          {book && <p className="text-muted-foreground">{book.author}</p>}
          <p className="mt-2 text-sm font-medium text-muted-foreground">
            {place ? `Page ${place.page} of ${place.count}` : 'Not started yet'}
          </p>
        </div>
      </div>
      <Button asChild>
        <Link
          to={`/read/${productId}${place ? `?page=${place.page}` : ''}`}
          aria-label={`${place ? 'Continue reading' : 'Start reading'} ${name}`}
        >
          {place ? 'Continue reading' : 'Start reading'}
        </Link>
      </Button>
    </Card>
  )
}

function LibraryBooks() {
  const { user } = useAuth()
  const userId = user?.id
  const load = useCallback(() => loadPaidBooks(userId), [userId])
  const { state, retry } = useLoad(load)
  if (state.status !== 'ready') return <LoadStatus status={state.status} what="your library" onRetry={retry} />
  const hasBooks = state.data.length > 0
  return (
    <>
      {hasBooks && (
        <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {state.data.map(({ product_id, product_name }) => (
            <li key={product_id}><LibraryBook productId={product_id} name={product_name} /></li>
          ))}
        </ul>
      )}
      <div className="mt-4 rounded-lg bg-muted p-4 sm:p-6">
        <p>
          {hasBooks
            ? 'Want more to read online? See books with the Read online label.'
            : 'Your library is empty. Books you pay to read online will show here.'}
        </p>
        <Button asChild variant={hasBooks ? 'outline' : 'default'} className="mt-4 max-sm:w-full">
          <Link to="/books?way=online">Browse online books</Link>
        </Button>
      </div>
    </>
  )
}

function OtherReaders() {
  const { user } = useAuth()
  const { products } = useProducts()
  const userId = user?.id
  const load = useCallback(() => loadSharedLists(userId), [userId])
  const { state, retry } = useLoad(load)
  const [open, setOpen] = useState<string | null>(null)
  if (state.status !== 'ready') return <LoadStatus status={state.status} what="shared lists" onRetry={retry} />

  const lists = state.data
    .map(({ user_id, reader_name, playlist_items }) => ({
      id: user_id,
      reader: reader_name,
      books: products.filter(({ id }) => playlist_items.some((item) => item.product_id === id)),
    }))
    .filter(({ books }) => books.length > 0)
  if (lists.length === 0) {
    return <p className="mt-4 rounded-lg bg-muted p-6">No shared lists yet. You can be the first to share yours.</p>
  }
  return (
    <ul className="mt-4 grid gap-4 md:grid-cols-2">
      {lists.map(({ id, reader, books }) => {
        const isOpen = open === id
        return (
          <li key={id}>
            <Card className="p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-semibold wrap-anywhere">
                    {reader}, {books.length} {books.length === 1 ? 'book' : 'books'}
                  </h3>
                  <div className="mt-2 flex gap-2">
                    {books.slice(0, 3).map((book) => (
                      <BookCover key={book.id} product={book} decorative className="w-10" />
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  aria-label={`${isOpen ? 'Close' : 'View'} the list by ${reader}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : id)}
                  className="bg-muted"
                >
                  {isOpen ? 'Close list' : 'View list'}
                </Button>
              </div>
              {isOpen && (
                <ul className="mt-4 divide-y divide-muted border-t border-muted">
                  {books.map((book) => (
                    <li key={book.id}>
                      <Link
                        to={`/books/${book.id}`}
                        className="flex min-h-11 items-center rounded-md underline outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {book.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </li>
        )
      })}
    </ul>
  )
}

export function MyBooksPage() {
  const { status } = useAuth()
  const [params] = useSearchParams()
  const tab = tabs.find(({ value }) => value === params.get('tab'))?.value ?? 'saved'
  return (
    <>
      <title>My books | Mini Shop</title>
      <BackToAccount />
      <h1 className="text-3xl font-bold">My books</h1>

      <nav aria-label="My books" className="mt-6 max-w-xl rounded-lg bg-muted p-1">
        <ul className="flex">
          {tabs.map(({ value, label }) => (
            <li key={value} className="flex-auto">
              <Link
                to={`?tab=${value}`}
                replace
                preventScrollReset
                aria-current={tab === value ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center justify-center rounded-md px-3 font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  tab === value ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground',
                )}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {tab === 'saved' && <SavedBooks />}
      {tab !== 'saved' && <div className="mt-6 -mb-2"><PracticeNote /></div>}
      {tab === 'library' && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">My library</h2>
          <p className="mt-1 text-muted-foreground">Online books you have paid for.</p>
          {isPractice || status === 'customer' ? (
            <ProductsGate><LibraryBooks /></ProductsGate>
          ) : (
            <div className="mt-4 rounded-lg bg-muted p-6">
              <p>Log in to see the books you paid to read online.</p>
              <Button asChild className="mt-4"><Link to="/account?next=%2Fmy-books%3Ftab%3Dlibrary">Log in</Link></Button>
            </div>
          )}
        </section>
      )}
      {tab === 'others' && (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">From other readers</h2>
          <ProductsGate><OtherReaders /></ProductsGate>
        </section>
      )}
    </>
  )
}
