import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AddToCart } from '@/features/cart/components/AddToCart'
import { StockText } from './components/StockText'
import { BookCover } from './components/BookCover'
import { ProductsGate } from './components/ProductsGate'
import { useProducts } from './ProductsContext'
import { categoryLabel } from './types'

export function BookPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { status, products } = useProducts()
  const book = products.find((product) => product.id === id)

  if (status !== 'ready') return <ProductsGate>{null}</ProductsGate>

  if (!book) {
    return (
      <>
        <title>Book not found | Mini Shop</title>
        <h1 className="text-2xl font-bold">We could not find that book</h1>
        <p className="mt-2 text-muted-foreground">It may have been removed from the shop.</p>
        <Button asChild className="mt-6"><Link to="/books">See all books</Link></Button>
      </>
    )
  }

  // "default" means this is the first page opened, so there is no list to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/books') : navigate(-1))

  return (
    <>
      <title>{`${book.name} | Mini Shop`}</title>
      <Button variant="ghost" onClick={goBack} className="-ml-4">
        <ArrowLeft aria-hidden="true" />
        Back to books
      </Button>

      <article className="mt-4 grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <BookCover
          product={book}
          className="mx-auto w-48 self-start rounded-lg shadow-sm md:w-full md:max-w-xs"
        />
        <div>
          <div className="text-center md:text-left">
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              <Badge variant={book.stock > 3 ? 'success' : 'destructive'}><StockText stock={book.stock} /></Badge>
              <Badge>{categoryLabel(book.category)}</Badge>
            </div>
            <h1 className="mt-2 text-3xl leading-tight font-bold">{book.name}</h1>
            <p lang="ne" className="mt-1 font-serif text-xl">{book.name_ne}</p>
            <p className="mt-1 text-lg font-semibold text-muted-foreground">{book.author}</p>
          </div>
          <p className="mt-4 max-w-prose">{book.description}</p>

          <Button asChild variant="ghost" className="mt-2 -ml-4 text-primary">
            <Link to={`/books/${book.id}/reviews`}>See reviews</Link>
          </Button>

          {/* The key resets the choice when another book opens. */}
          <AddToCart key={book.id} product={book} />
        </div>
      </article>
    </>
  )
}
