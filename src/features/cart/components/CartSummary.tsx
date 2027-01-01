import { PriceTag } from '@/features/catalog/components/PriceTag'
import { getTotals, type CartLine } from '../cart'

export function CartSummary({ items, }: { items: CartLine[] }) {
  const { books, deposit, total } = getTotals(items)
  return (
    <div>
      <dl className="space-y-1">
        <div className="flex justify-between gap-4">
          <dt>Books and rental</dt>
          <dd><PriceTag paisa={books} /></dd>
        </div>
        {deposit > 0 && (
          <div className="flex justify-between gap-4">
            <dt>Returnable deposit</dt>
            <dd><PriceTag paisa={deposit} /></dd>
          </div>
        )}
        <div className="flex justify-between gap-4 pt-1 text-lg font-semibold">
          <dt>Estimated total</dt>
          <dd><PriceTag paisa={total} /></dd>
        </div>
      </dl>
      <p className="mt-2 text-sm text-muted-foreground">Final price and stock are checked at checkout.</p>
    </div>
  )
}
