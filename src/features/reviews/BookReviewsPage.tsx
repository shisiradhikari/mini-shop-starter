import { ArrowLeft, Star } from 'lucide-react'
import { useCallback, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { Field, FieldError, focusFirstError } from '@/components/Field'
import { LoadStatus } from '@/components/LoadStatus'
import { PracticeNote } from '@/components/PracticeNote'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { BookCover } from '@/features/catalog/components/BookCover'
import { ProductsGate } from '@/features/catalog/components/ProductsGate'
import { useProducts } from '@/features/catalog/ProductsContext'
import { isPractice } from '@/lib/practice'
import { useLoad } from '@/lib/useLoad'
import { cn } from '@/lib/utils'
import { Stars } from './components/Stars'
import { kindText, loadReviews, MAX_REVIEW, postReview, PRACTICE_USER, reportReview, type Review } from './reviews'

function ReviewForm({ onPost }: { onPost: (stars: number, text: string) => Promise<void> }) {
  const [stars, setStars] = useState(0)
  const [errors, setErrors] = useState<{ stars?: string; text?: string }>({})

  const [isBusy, setIsBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isBusy) return
    const form = event.currentTarget
    const text = String(new FormData(form).get('text') ?? '').trim()
    const found = {
      stars: stars === 0 ? 'Choose 1 to 5 stars.' : undefined,
      text: text === '' ? 'Write a few words about the book.' : undefined,
    }
    setErrors(found)
    if (found.stars || found.text) return focusFirstError(form)
    setIsBusy(true)
    await onPost(stars, text)
    setIsBusy(false)
  }

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-xl font-semibold">Write a review</h2>
      <form onSubmit={submit} noValidate className="mt-4 grid gap-4">
        <fieldset>
          <legend className="font-medium">Your rating</legend>
          <div className="mt-1 -ml-2 flex">
            {[1, 2, 3, 4, 5].map((value) => (
              <label
                key={value}
                className="flex size-12 cursor-pointer items-center justify-center rounded-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              >
                <input
                  type="radio"
                  name="stars"
                  value={value}
                  checked={stars === value}
                  aria-invalid={errors.stars ? true : undefined}
                  onChange={() => setStars(value)}
                  className="sr-only"
                />
                <Star
                  aria-hidden="true"
                  className={cn('size-7', value <= stars ? 'fill-current text-primary' : 'text-muted-foreground')}
                />
                <span className="sr-only">{value} {value === 1 ? 'star' : 'stars'}</span>
              </label>
            ))}
          </div>
          <p className="text-muted-foreground">{stars ? `${stars} out of 5` : 'Tap a star'}</p>
          {errors.stars && <FieldError>{errors.stars}</FieldError>}
        </fieldset>
        <Field
          multiline
          label="Your review"
          name="text"
          maxLength={MAX_REVIEW}
          hint="You can review a book after you buy, rent or read it."
          error={errors.text}
        />
        <Button type="submit" aria-disabled={isBusy} className="aria-disabled:opacity-50">Post review</Button>
      </form>
    </Card>
  )
}

function Reviews({ productId }: { productId: string }) {
  const { status, user } = useAuth()
  const load = useCallback(() => loadReviews(productId), [productId])
  const { state, retry } = useLoad(load)
  const [reported, setReported] = useState<string[]>([])
  const [message, setMessage] = useState('')
  if (state.status !== 'ready') return <LoadStatus status={state.status} what="the reviews" onRetry={retry} />

  const reviews = state.data
  const myId = isPractice ? PRACTICE_USER : user?.id
  const isLoggedIn = isPractice || status === 'customer'
  const hasPosted = reviews.some((review) => review.user_id === myId)
  const average = reviews.reduce((sum, { stars }) => sum + stars, 0) / reviews.length

  async function report(review: Review) {
    if (reported.includes(review.id)) return
    try {
      await reportReview(review.id)
      setReported((now) => [...now, review.id])
    } catch {
      setMessage('The report was not sent. Please try again.')
    }
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
      <div className="grid gap-4">
        {reviews.length > 0 && (
          <Card className="p-4 sm:p-6">
            {isPractice && <Badge className="mb-3">Sample reviews</Badge>}
            <Stars value={average} className="size-6" />
            <p className="mt-2 text-lg">
              {Number(average.toFixed(1))} out of 5, from {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </p>
          </Card>
        )}
        {isLoggedIn && !hasPosted && (
          <ReviewForm
            onPost={async (stars, text) => {
              const problem = await postReview(productId, stars, text)
              setMessage(problem ?? 'Thank you. Your review is in the list.')
              if (!problem) retry()
            }}
          />
        )}
        {!isLoggedIn && (
          <Card className="p-4 sm:p-6">
            <p>Log in to review a book you bought, rented or read.</p>
            <Button asChild className="mt-4">
              <Link to={`/account?next=${encodeURIComponent(`/books/${productId}/reviews`)}`}>Log in</Link>
            </Button>
          </Card>
        )}
        <p role="status" className="font-medium empty:hidden">{message}</p>
      </div>
      <section>
        <h2 className="text-xl font-semibold">{isPractice ? 'Sample reviews' : 'What readers say'}</h2>
        {reviews.length === 0 && <p className="mt-4 rounded-lg bg-muted p-6">No reviews yet.</p>}
        <ul className="mt-4 grid gap-4">
          {reviews.map((review) => (
            <li key={review.id}>
              <Card className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div>
                    <h3 className="font-semibold wrap-anywhere">{review.reader_name}</h3>
                    <p className="text-sm text-muted-foreground">{kindText[review.kind]}</p>
                  </div>
                  <p className="flex items-center gap-2 text-sm">
                    <Stars value={review.stars} className="size-4" />{review.stars} out of 5
                  </p>
                </div>
                <p className="mt-3 wrap-anywhere whitespace-pre-line">{review.body}</p>
                {isLoggedIn && review.user_id !== myId && (
                  <div className="mt-3 text-right">
                    <Button
                      variant="outline"
                      aria-label={`Report the review by ${review.reader_name}`}
                      aria-disabled={reported.includes(review.id)}
                      onClick={() => report(review)}
                      className="aria-disabled:opacity-60"
                    >
                      {reported.includes(review.id) ? 'Reported' : 'Report'}
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export function BookReviewsPage() {
  const { id } = useParams()
  const { products } = useProducts()
  const book = products.find((product) => product.id === id)
  return (
    <>
      <title>Reviews | Mini Shop</title>
      <PracticeNote />
      <Button asChild variant="ghost" className="-ml-4">
        <Link to={`/books/${id}`}><ArrowLeft aria-hidden="true" />Back to book</Link>
      </Button>
      <h1 className="mt-2 text-3xl font-bold">Reviews</h1>
      <ProductsGate>
        {book ? (
          <>
            <Card className="my-4 flex items-center gap-4 p-4">
              <BookCover product={book} decorative className="w-16 shrink-0" />
              <div>
                <p className="font-serif text-xl font-semibold">{book.name}</p>
                <p className="text-muted-foreground">{book.author}</p>
              </div>
            </Card>
            <Reviews key={book.id} productId={book.id} />
          </>
        ) : (
          <p className="mt-4">We could not find that book.</p>
        )}
      </ProductsGate>
    </>
  )
}
