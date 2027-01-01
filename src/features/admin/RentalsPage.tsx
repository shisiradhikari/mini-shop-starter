import { BookOpen, CircleCheck, Clock, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { LoadStatus } from '@/components/LoadStatus'
import { Badge, type BadgeVariant } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { loadRentals, moveRental, rentalState, type Rental } from '@/features/rent/rent'
import { useLoad } from '@/lib/useLoad'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'waiting', label: 'Waiting for pickup' },
  { value: 'rented', label: 'Rented' },
  { value: 'late', label: 'Late' },
  { value: 'returned', label: 'Returned' },
]

const looks: Record<string, { Icon: typeof Clock; variant: BadgeVariant }> = {
  waiting: { Icon: Clock, variant: 'default' },
  rented: { Icon: BookOpen, variant: 'success' },
  late: { Icon: TriangleAlert, variant: 'destructive' },
  returned: { Icon: CircleCheck, variant: 'success' },
}

export function RentalsPage() {
  const { state, retry } = useLoad(loadRentals)
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState('')
  // Pickup and return cannot be undone, so each needs a second tap.
  const [confirming, setConfirming] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const rentals = state.status === 'ready' ? state.data : []
  const shown = rentals.filter((rental) => filter === 'all' || rentalState(rental).status === filter)

  async function move(rental: Rental) {
    if (isBusy) return
    if (confirming !== rental.id) return setConfirming(rental.id)
    setConfirming(null)
    setIsBusy(true)
    try {
      await moveRental(rental)
      setMessage(`${rental.book_name} is marked as ${rental.picked_up_at ? 'returned' : 'picked up'}.`)
      retry()
    } catch (error) {
      console.error('Could not change the rental.', error)
      setMessage(`${rental.book_name} was not changed. Please try again.`)
    }
    setIsBusy(false)
  }

  return (
    <>
      <title>Rentals | Admin</title>
      <h1 className="text-3xl font-bold">Rentals</h1>
      <div role="group" aria-label="Show rentals" className="mt-4 flex flex-wrap gap-2">
        {filters.map(({ value, label }) => (
          <Button
            key={value}
            variant={filter === value ? 'default' : 'outline'}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className="min-w-11 rounded-full px-3.5"
          >
            {label}
          </Button>
        ))}
      </div>
      <p role="status" className="mt-2 min-h-6 font-medium">{message}</p>
      {state.status !== 'ready' && <LoadStatus status={state.status} what="your rentals" onRetry={retry} />}
      {state.status === 'ready' && shown.length === 0 && (
        <p className="mt-2 rounded-lg bg-muted p-6">No rentals here.</p>
      )}
      <ul className="mt-2 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((rental) => {
          const { status, text, due, fee, giveBack } = rentalState(rental)
          const { Icon, variant } = looks[status]
          return (
            <li key={rental.id}>
              <Card className="flex h-full flex-col p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-sans text-lg font-semibold">{rental.book_name}</h2>
                  <Badge variant={variant}>
                    <Icon aria-hidden="true" className="size-4" />
                    {text}
                  </Badge>
                </div>
                <p className="text-muted-foreground">{rental.profiles?.display_name ?? 'Reader'}</p>
                <div className="mt-3 flex-1">
                  {due && <p>{due}</p>}
                  {fee > 0 && <p className="text-destructive">Late fee <PriceTag paisa={fee} /></p>}
                  <p className="text-muted-foreground">
                    {fee > 0 ? 'Deposit to give back' : 'Deposit'} <PriceTag paisa={giveBack} />
                  </p>
                </div>
                {status !== 'returned' && (
                  <Button
                    variant={status === 'rented' && confirming !== rental.id ? 'outline' : 'default'}
                    aria-label={`${confirming === rental.id ? 'Tap again to mark' : 'Mark'} ${rental.book_name} as ${status === 'waiting' ? 'picked up' : 'returned'}`}
                    aria-disabled={isBusy}
                    onClick={() => move(rental)}
                    onBlur={() => setConfirming(null)}
                    className="mt-4 aria-disabled:opacity-50"
                  >
                    {confirming === rental.id
                      ? 'Tap again to confirm'
                      : status === 'waiting' ? 'Mark as picked up' : 'Mark as returned'}
                  </Button>
                )}
              </Card>
            </li>
          )
        })}
      </ul>
    </>
  )
}
