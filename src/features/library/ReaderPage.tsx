import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { LoadStatus } from '@/components/LoadStatus'
import { Button } from '@/components/ui/button'
import { RequireLogin } from '@/features/auth/components/RequireLogin'
import { useProducts } from '@/features/catalog/ProductsContext'
import { readSaved, writeSaved } from '@/lib/storage'
import { useLoad } from '@/lib/useLoad'
import { cn } from '@/lib/utils'
import { loadPage } from './library'
import { savePlace } from './readingPlace'

const sizes = [16, 18, 20, 24, 28]
const themes = [
  { value: 'light', label: 'Light', className: 'light bg-card' },
  { value: 'cream', label: 'Cream', className: 'light bg-background' },
  { value: 'dark', label: 'Dark', className: 'dark bg-background' },
] as const

type Look = { size: number; theme: (typeof themes)[number]['value'] }
const lookKey = 'mini-shop-reader'

/** The reader's last text size and theme. The first time, dark phones start dark. */
function readLook(): Look {
  const saved = readSaved(lookKey) as Partial<Look> | null
  const isDark = document.documentElement.classList.contains('dark')
  return {
    size: sizes[saved?.size ?? -1] ? saved!.size! : 1,
    theme: themes.find(({ value }) => value === saved?.theme)?.value ?? (isDark ? 'dark' : 'cream'),
  }
}

function PageText({ productId, page, size, onCount }: {
  productId: string
  page: number
  size: number
  onCount: (count: number) => void
}) {
  const load = useCallback(() => loadPage(productId, page), [productId, page])
  const { state, retry } = useLoad(load)
  const count = state.status === 'ready' ? (state.data?.count ?? 0) : null
  useEffect(() => {
    if (count === null) return
    onCount(count)
    // My library uses this to continue from the same page.
    if (count > 0) savePlace(productId, { page, count })
  }, [count, onCount, page, productId])

  if (state.status !== 'ready') return <LoadStatus status={state.status} what="this page" onRetry={retry} />
  if (!state.data) {
    return (
      <div className="rounded-lg bg-muted p-6">
        <p>We could not open this page. You can read a book here after you pay to read it online.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild><Link to={`/books/${productId}`}>See the book</Link></Button>
          {page > 1 && <Button asChild variant="outline"><Link to={`/read/${productId}`} replace>Go to page 1</Link></Button>}
        </div>
      </div>
    )
  }
  return (
    <div lang="ne" className="leading-loose wrap-anywhere whitespace-pre-line" style={{ fontSize: size }}>
      {state.data.body}
    </div>
  )
}

export function ReaderPage() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const { products } = useProducts()
  const title = products.find((product) => product.id === id)?.name ?? 'Book'
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1)
  const [count, setCount] = useState(0)
  const [{ size, theme }, setLook] = useState(readLook)
  const change = (part: Partial<Look>) => {
    const next = { size, theme, ...part }
    setLook(next)
    writeSaved(lookKey, next)
  }
  const [isOpen, setIsOpen] = useState(false)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  // The web address keeps the page number, so a refresh opens the same page.
  const turn = (next: number) => {
    if (next >= 1 && next <= count) setParams({ page: String(next) }, { replace: true })
  }
  const look = themes.find(({ value }) => value === theme)!

  return (
    <div className={cn('flex min-h-dvh flex-col text-foreground', look.className)}>
      <title>{`${title} | Reader`}</title>
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-2 bg-muted px-2 shadow-sm">
        <Button asChild variant="ghost" className="px-2">
          <Link to="/my-books?tab=library"><ArrowLeft aria-hidden="true" />My library</Link>
        </Button>
        <p className="truncate font-serif text-lg font-semibold">{title}</p>
        <Button
          variant="ghost"
          aria-label="Text size and theme"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="bg-card text-primary"
        >
          Aa
        </Button>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <RequireLogin title="Read online" text="Log in to read the books you paid for.">
          <h1 className="sr-only">{title}</h1>
          <PageText key={`${id}-${page}`} productId={id} page={page} size={sizes[size]} onCount={setCount} />
        </RequireLogin>
      </main>

      <div className="sticky bottom-0 bg-card text-card-foreground shadow-lg">
        {isOpen && (
          <div className="mx-auto grid max-w-2xl gap-4 border-b border-muted p-4">
            <div role="group" aria-labelledby="size-label">
              <p id="size-label" className="font-medium">Text size</p>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <Button
                  variant="ghost"
                  aria-disabled={size === 0}
                  onClick={() => change({ size: Math.max(0, size - 1) })}
                  className="bg-muted aria-disabled:opacity-50"
                >
                  A- Smaller
                </Button>
                <Button
                  variant="ghost"
                  aria-disabled={size === sizes.length - 1}
                  onClick={() => change({ size: Math.min(sizes.length - 1, size + 1) })}
                  className="bg-muted aria-disabled:opacity-50"
                >
                  A+ Larger
                </Button>
              </div>
            </div>
            <div role="group" aria-labelledby="theme-label">
              <p id="theme-label" className="font-medium">Theme</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {themes.map(({ value, label }) => (
                  <Button
                    key={value}
                    variant={theme === value ? 'default' : 'ghost'}
                    aria-pressed={theme === value}
                    onClick={() => change({ theme: value })}
                    className={cn('px-2', theme !== value && 'bg-muted')}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
        {count > 0 && (
          <nav
            aria-label="Pages"
            className="mx-auto flex max-w-2xl items-center justify-between gap-1 p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
          >
            <Button
              variant="ghost"
              aria-label="Previous page"
              aria-disabled={page === 1}
              onClick={() => turn(page - 1)}
              className="px-2 aria-disabled:opacity-50"
            >
              <ChevronLeft aria-hidden="true" />Previous
            </Button>
            <p role="status" className="text-sm text-muted-foreground">Page {page} of {count}</p>
            <Button
              variant="ghost"
              aria-label="Next page"
              aria-disabled={page >= count}
              onClick={() => turn(page + 1)}
              className="px-2 aria-disabled:opacity-50"
            >
              Next<ChevronRight aria-hidden="true" />
            </Button>
          </nav>
        )}
      </div>
    </div>
  )
}
