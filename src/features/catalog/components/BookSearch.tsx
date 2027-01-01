import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

type Props = {
  value: string
  onChange: (next: string) => void
  /** Runs when someone presses Enter or the phone keyboard's search key. */
  onSearch?: () => void
}

/** The search box on Home and Books. */
export function BookSearch({ value, onChange, onSearch }: Props) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSearch?.()
      }}
      className="mt-6"
    >
      <label htmlFor="book-search" className="text-sm font-medium">Search books or authors</label>
      <div className="relative mt-2">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="book-search"
          type="search"
          enterKeyHint="search"
          placeholder="e.g. Muna Madan"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="pl-12"
        />
      </div>
    </form>
  )
}
