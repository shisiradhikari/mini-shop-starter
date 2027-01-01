import { ArrowLeft, BookOpen } from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { PracticeNote } from '@/components/PracticeNote'
import { Button } from '@/components/ui/button'
import { RequireLogin } from '@/features/auth/components/RequireLogin'
import { useRole } from '@/features/auth/useRole'
import { cn } from '@/lib/utils'

const tabs = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/books', label: 'Books' },
  { to: '/admin/rentals', label: 'Rentals' },
  { to: '/admin/reviews', label: 'Reviews' },
]

function AdminOnly() {
  const role = useRole()
  if (role === 'loading') return <p role="status">Checking your account…</p>
  if (role !== 'admin') {
    return (
      <>
        <h1 className="text-3xl font-bold">Admin only</h1>
        <p className="mt-2 text-muted-foreground">
          {role === 'error'
            ? 'We could not check your account. Check your internet connection, then refresh the page.'
            : 'This part is for the shop owner.'}
        </p>
      </>
    )
  }
  return (
    <>
      <PracticeNote />
      <nav aria-label="Admin" className="mb-6">
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {tabs.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center justify-center rounded-md px-2 font-medium shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                    isActive ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted',
                  )
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <Outlet />
    </>
  )
}

export function AdminLayout() {
  return (
    <div className="min-h-dvh">
      <header className="relative z-20 bg-muted shadow-sm [@media(min-height:36rem)]:sticky [@media(min-height:36rem)]:top-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6 lg:px-8">
          <p className="flex items-center gap-2 font-serif text-xl font-bold">
            <BookOpen aria-hidden="true" className="size-6 text-primary" />
            Admin
          </p>
          <Button asChild variant="ghost" className="bg-card px-3">
            <Link to="/"><ArrowLeft aria-hidden="true" />Back to shop</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 lg:px-8">
        <RequireLogin title="Admin" text="Log in with the shop owner's account.">
          <AdminOnly />
        </RequireLogin>
      </main>
      <ScrollRestoration />
    </div>
  )
}
