import { useState } from 'react'
import { LoadStatus } from '@/components/LoadStatus'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Stars } from '@/features/reviews/components/Stars'
import { loadAllReviews, setReviewHidden, type AdminReview } from '@/features/reviews/reviews'
import { useLoad } from '@/lib/useLoad'

function ReviewCard({ review }: { review: AdminReview }) {
  const [isHidden, setIsHidden] = useState(review.hidden)
  const [problem, setProblem] = useState('')
  const reports = review.review_reports[0]?.count ?? 0

  async function toggle() {
    setProblem('')
    setIsHidden(!isHidden)
    try {
      await setReviewHidden(review.id, !isHidden)
    } catch {
      setIsHidden(isHidden)
      setProblem('The review was not changed. Please try again.')
    }
  }

  return (
    <Card className="flex h-full flex-col p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-sans text-lg font-semibold">{review.products?.name}</h2>
          <p className="text-muted-foreground">{review.reader_name}</p>
        </div>
        <Badge variant={isHidden ? 'destructive' : 'success'}>{isHidden ? 'Hidden' : 'Shown'}</Badge>
      </div>
      <p className="mt-2 flex items-center gap-2 text-sm">
        <Stars value={review.stars} className="size-4" />{review.stars} out of 5
      </p>
      <p className="mt-2 flex-1 wrap-anywhere whitespace-pre-line">{review.body}</p>
      {reports > 0 && (
        <p className="mt-2 text-sm font-medium text-destructive">
          Reported by {reports} {reports === 1 ? 'reader' : 'readers'}
        </p>
      )}
      <Button
        variant="outline"
        aria-label={`${isHidden ? 'Show' : 'Hide'} the review by ${review.reader_name}`}
        onClick={toggle}
        className="mt-4"
      >
        {isHidden ? 'Show review' : 'Hide review'}
      </Button>
      <p role="alert" className="mt-2 text-destructive empty:hidden">{problem}</p>
    </Card>
  )
}

export function ReviewsPage() {
  const { state, retry } = useLoad(loadAllReviews)
  return (
    <>
      <title>Reviews | Admin</title>
      <h1 className="text-3xl font-bold">Reviews</h1>
      {state.status !== 'ready' ? (
        <LoadStatus status={state.status} what="the reviews" onRetry={retry} />
      ) : state.data.length === 0 ? (
        <p className="mt-6 rounded-lg bg-muted p-6">No reviews yet.</p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {state.data.map((review) => <li key={review.id}><ReviewCard review={review} /></li>)}
        </ul>
      )}
    </>
  )
}
