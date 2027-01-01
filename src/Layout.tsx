import { BookOpen, House, LibraryBig, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { CartSheet } from '@/features/cart/CartSheet'
import { countVisits } from '@/lib/events'
import { cn } from '@/lib/utils'

const links = [
  { to: '/', label: 'Home', Icon: House, pages: [] },
  { to: '/books', label: 'Books', Icon: LibraryBig, pages: [] },
  // My books and My orders open from Account, so Account stays marked on them.
  { to: '/account', label: 'Account', Icon: UserRound, pages: ['/my-books', '/orders'] },
]

const isInside = (pathname: string, page: string) =>
  pathname === page || (page !== '/' && pathname.startsWith(`${page}/`))

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function Layout() {
  const { pathname } = useLocation()
  useEffect(countVisits, [])
  return (
    <div className="flex min-h-dvh flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a
        href="#main"
        className="sr-only z-30 rounded-md bg-primary text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-3"
      >
        Skip to content
      </a>

      <header className="relative z-20 bg-muted shadow-sm [@media(min-height:36rem)]:sticky [@media(min-height:36rem)]:top-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6 lg:px-8">
          <Link
            to="/"
            className={cn('flex min-h-11 items-center gap-2 rounded-md font-serif text-xl font-bold md:text-primary', focusRing)}
          >
            <BookOpen aria-hidden="true" className="size-6 text-primary" />
            Mini Shop
          </Link>
          {/* One menu: at the bottom on phones, in the header on tablets and desktop. */}
          <nav
            aria-label="Main"
            className="fixed inset-x-0 bottom-0 border-t border-muted bg-card pb-[env(safe-area-inset-bottom)] shadow-lg md:static md:mr-auto md:ml-6 lg:ml-10 md:border-0 md:bg-transparent md:pb-0 md:shadow-none"
          >
            <ul className="mx-auto flex h-16 max-w-xl items-center md:gap-2">
              {links.map(({ to, label, Icon, pages }) => {
                const isActive = [to, ...pages].some((page) => isInside(pathname, page))
                return (
                  <li key={to} className="flex-1 px-1 md:flex-none md:px-0">
                    <Link
                      to={to}
                      aria-current={pathname === to ? 'page' : isActive ? 'true' : undefined}
                      className={cn(
                        'flex min-h-12 flex-col items-center justify-center rounded-md text-xs font-medium whitespace-nowrap md:min-h-11 md:border-b-2 md:border-transparent md:px-3 md:text-base md:font-semibold',
                        focusRing,
                        isActive
                          ? 'bg-primary text-primary-foreground md:rounded-b-none md:border-primary md:bg-transparent md:text-primary'
                          : 'text-muted-foreground hover:bg-muted md:hover:bg-card',
                      )}
                    >
                      <Icon aria-hidden="true" className="size-5 md:hidden" />
                      {label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <CartSheet />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none md:px-6 lg:px-8 lg:py-10">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
