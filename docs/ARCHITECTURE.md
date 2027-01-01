# How the shop fits together

A Nepali bookshop where readers buy, rent or read online.
See [Context](CONTEXT.md) for the pages and prices.

## Planned folders

```text
src/
  features/
    catalog/     Product list and details
    cart/        Cart state and side panel
    auth/        Sign-up and login
    admin/       Products and images
    checkout/    Review and payment return
    orders/      Customer receipts
    rent/        Rental choice, due dates and returns
    library/     My books, playlists and online reader
    reviews/     Stars and written reviews
  components/ui/ Shared shadcn controls
  lib/           Supabase client and money helpers
api/
  payment.ts     One Vercel function for starting and verifying payment
```

Keep each feature's screens, components and data helpers together.

## One React app for web and mobile

- Step 9 uses `vite-plugin-pwa` in `vite.config.ts` and icons in `public/icons/`.
  The plugin generates `dist/manifest.webmanifest` and the service worker `dist/sw.js`.
- Optional step 10 adds `capacitor.config.ts` and native project folders `android/` and `ios/`.
  Capacitor copies the React build from `dist/`.
  Keep the API on Vercel and call its HTTPS address from the native app.

## Supabase tables

Use UUIDs for IDs and timestamps for created_at.
Store money as whole paisa (100 paisa = NPR 1).

| Table | Columns |
| --- | --- |
| products | id, name, name_ne (Nepali title), author, category, description, price_paisa, stock, image_path, active, can_rent, can_read_online, trending, created_at |
| profiles | id (Auth user ID), role (customer or admin), display_name |
| orders | id, user_id, total_paisa, status, pidx (unique), transaction_id (unique), created_at, delivery_name, phone, district, address |
| order_items | id, order_id, product_id, product_name, unit_price_paisa, quantity, kind (buy, rent or online), deposit_paisa |

These come after the four main tables.

| Table | Columns |
| --- | --- |
| rentals | id, order_item_id (unique), user_id, product_id, book_name, deposit_paisa, picked_up_at, returned_at, late_fee_paisa, created_at |
| book_pages | product_id, page_number, body |
| playlists | user_id, reader_name, is_shared |
| playlist_items | user_id, product_id, created_at |
| reviews | id, product_id, user_id, reader_name, kind, stars (1 to 5), body, hidden, created_at |
| review_reports | review_id, user_id, created_at |
| shop_events | id, session_id (random), kind (visit or cart), product_id, created_at |

The SQL is in supabase/schemas/. Run main_tables.sql, seed.sql, storage.sql, then features.sql.
Marking an order paid creates its rentals. The database sets rental dates and late fees.
dashboard_stats(period) gives the admin the totals for the dashboard.

Work out rent, deposit and online prices on the server from price_paisa.
Latest uses created_at. The admin picks Trending until there are real orders.
For now, rental copies share stock with books for sale.
TODO - Confirm this, or keep separate rental copies.

Link orders.user_id to profiles.id.
Link order_items to orders and products by their IDs.
Save the name and price at purchase so receipts stay accurate.
Require positive prices and quantities, and nonnegative stock.
Leave payment IDs empty until Khalti supplies them.

Enable Row Level Security (RLS) on every table.
These rules decide which rows a user can read or change.

- Everyone can read active products.
- Only admins can edit products and upload to the product-images bucket.
- Allow public reads of shop photos only.
- Create customer profiles automatically on signup with a database trigger.
- Users can read their own profile but cannot change roles.
- Only the project owner assigns admins in Supabase.
- Customers can read only their orders and those orders' items.
- Only trusted server code can write orders and items.
- Customers can read only their rentals. Only admins can update them.
- Only a reader with a paid online order for that book can read its book_pages.
- Playlists are private by default. Others can read one only when is_shared is true.
- Only readers with a paid order for a book can review it, once per book.
- Everyone can read reviews that are not hidden. Only admins can hide them.
- Show other people's display_name only. Never show their orders, phone or address.
- Only admins can read shop_events and sales totals. Store no names in shop_events.

## Browser and server

React displays data, keeps the cart and uses Supabase Auth.
Supabase stores rows and images and enforces access rules.
The Vercel function checks the user, prices, stock and Khalti result.
See [Checkout](features/checkout.md) for the payment sequence.

## Run later

1. Ask the coding tool to set up a React + TypeScript Vite app in a separate empty folder.
2. Bring the app files into your copy without replacing guides, .gitignore or src/features/.
3. Approve needed packages first, then run `npm install` in the shop folder.
4. Configure Tailwind CSS and shadcn/ui using [Style](STYLE.md).
5. Run `npm run dev` and open the local address printed in the terminal.
6. At milestone 4, copy .env.example to .env.local and add the public Supabase values.
7. Restart after changing variables.
8. At milestone 7, use `vercel dev` with the Vercel CLI to run both the app and API.
9. Follow [Deployment](DEPLOY.md) for a public test URL and your domain.
