# Reuse components

Start with shadcn/ui in `src/components/ui/`.
Add only what the current step needs.

| Control | Use |
| --- | --- |
| Button | Add to cart, sign in or pay |
| Card | Group a product photo, name and price |
| Input | Enter an email, product name or quantity with a label |
| Select | Choose a category or how to sort the books |
| Dialog | Confirm a change such as hiding an item |
| Sheet | Open the cart from the side |
| Badge | Show stock or status in words. Variants: default, success, destructive |
| Toast | Briefly confirm an addition to the cart using Sonner |

Keep important errors on screen even after a toast closes.

## One layout for all screens

Start at 360-412px with stacked cards and bottom navigation.
Leave room below the last card so the bar never covers it.
At 768px for tablets, add columns and move the same links to the top. Add more columns at 1024px for desktop.
Give every tap target at least 44px by 44px, including quantity and close buttons.

## Your components

Props are values or actions a parent passes to a component.
Each path below starts at `src/features/`.
Use the component name as the .tsx filename.

| Component | Folder | Props |
| --- | --- | --- |
| ProductCard | catalog/components/ | product: Product, actions?: ReactNode |
| WayPrices | catalog/components/ | product: Product |
| FeaturedBook | catalog/components/ | product: Product |
| BookSearch | catalog/components/ | value: string, onChange: (next: string) => void, onSearch?: () => void |
| BookGrid | catalog/components/ | books: Product[] |
| PriceTag | catalog/components/ | paisa: number |
| QuantityStepper | cart/components/ | value: number, max: number, onChange: (next: number) => void |
| CartSummary | cart/components/ | items: CartLine[] |
| OrderStatusBadge | orders/components/ | status: 'pending' or 'paid' or 'failed' |

Product uses the product fields in [Architecture](ARCHITECTURE.md).
CartLine pairs a product with a quantity.
An action marked ? is optional.
Hide its button until that step is ready.
Reuse PriceTag anywhere you show money.
For example, 45000 paisa displays as NPR 450.00.

TODO - Sketch one ProductCard and label each part before coding.
