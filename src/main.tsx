import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { MessagePage } from './MessagePage'
import { AccountPage } from './features/auth/AccountPage'
import { AuthProvider } from './features/auth/AuthContext'
import { CartProvider } from './features/cart/CartContext'
import { BookPage } from './features/catalog/BookPage'
import { BooksPage } from './features/catalog/BooksPage'
import { ProductsProvider } from './features/catalog/ProductsContext'
import { HomePage } from './features/catalog/HomePage'
import { MyBooksPage } from './features/library/MyBooksPage'
import { PlaylistProvider } from './features/library/PlaylistContext'
import { Layout } from './Layout'
import { ErrorPage, LoadingPage } from './PageStates'
import './index.css'

// Follow the phone or computer's light or dark setting.
const darkSetting = window.matchMedia('(prefers-color-scheme: dark)')
const applyTheme = () => document.documentElement.classList.toggle('dark', darkSetting.matches)
applyTheme()
darkSetting.addEventListener('change', applyTheme)

// Pages with "lazy" download only when someone opens them, so Home stays fast.
const pageStates = { HydrateFallback: LoadingPage, errorElement: <ErrorPage /> }

const router = createBrowserRouter([
  {
    ...pageStates,
    path: '/admin',
    lazy: async () => ({ Component: (await import('./features/admin/AdminLayout')).AdminLayout }),
    children: [
      { index: true, lazy: async () => ({ Component: (await import('./features/admin/DashboardPage')).DashboardPage }) },
      { path: 'orders', lazy: async () => ({ Component: (await import('./features/admin/OrdersPage')).OrdersPage }) },
      { path: 'books', lazy: async () => ({ Component: (await import('./features/admin/BooksPage')).BooksPage }) },
      { path: 'books/new', lazy: async () => ({ Component: (await import('./features/admin/BookFormPage')).BookFormPage }) },
      { path: 'books/:id', lazy: async () => ({ Component: (await import('./features/admin/BookFormPage')).BookFormPage }) },
      { path: 'books/:id/text', lazy: async () => ({ Component: (await import('./features/admin/BookTextPage')).BookTextPage }) },
      { path: 'rentals', lazy: async () => ({ Component: (await import('./features/admin/RentalsPage')).RentalsPage }) },
      { path: 'reviews', lazy: async () => ({ Component: (await import('./features/admin/ReviewsPage')).ReviewsPage }) },
    ],
  },
  {
    ...pageStates,
    path: '/read/:id',
    lazy: async () => ({ Component: (await import('./features/library/ReaderPage')).ReaderPage }),
  },
  {
    ...pageStates,
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/books', element: <BooksPage /> },
      { path: '/books/:id', element: <BookPage /> },
      { path: '/books/:id/reviews', lazy: async () => ({ Component: (await import('./features/reviews/BookReviewsPage')).BookReviewsPage }) },
      { path: '/my-books', element: <MyBooksPage /> },
      { path: '/orders', lazy: async () => ({ Component: (await import('./features/orders/OrdersPage')).OrdersPage }) },
      { path: '/orders/:id', lazy: async () => ({ Component: (await import('./features/orders/OrderPage')).OrderPage }) },
      { path: '/checkout', lazy: async () => ({ Component: (await import('./features/checkout/CheckoutPage')).CheckoutPage }) },
      { path: '/account', element: <AccountPage /> },
      {
        path: '*',
        element: <MessagePage title="Page not found" text="Check the address, or go back to our books." />,
      },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ProductsProvider>
        <CartProvider>
          <PlaylistProvider>
            <RouterProvider router={router} />
          </PlaylistProvider>
        </CartProvider>
      </ProductsProvider>
    </AuthProvider>
  </StrictMode>,
)
