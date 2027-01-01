# Catalogue

## Goal

Help buyers find an item and see its price.

## Screens

Home, Books (all books with filters) and product details

## Data used

Start with your own local list, then use the products table in step 4.

## Rules

Use the three books in [Context](../CONTEXT.md) with these descriptions.

- Palpasa Café - A novel about an artist and the years of conflict in Nepal.
- Karnali Blues - A novel about a son, his father and life in western Nepal.
- Muna Madan - A much-loved poem about Madan, who leaves for Lhasa, and his wife Muna.

Home shows the search, the latest book and trending books. Searching there opens the Books page.
Books shows every book, with search by title or author, category, ways to read, in stock only and sorting.
Keep the filters in the web address, so Back returns to the same list.
Mark trending books with a label. On Home, do not list the latest book again under Trending.
Show the ways to get each book in words, each with its price. Leave the buttons for [Rent](rent.md) and online reading until those steps.
Use ProductCard and PriceTag.
Show stock in words and hide inactive items.
Keep the same layout when switching to Supabase.

## Acceptance checklist

- [ ] The grid and product details fit without sideways scrolling at 360px and on desktop.
- [ ] Each card shows the name, photo and NPR price.
- [ ] Opening a card shows the matching description.
- [ ] An empty list shows a helpful message.
- [ ] At step 4, a change in Supabase appears after refresh.
- [ ] A failed request offers a retry.

## Prompt to give the AI

> Read AGENTS.md and plan step 1 using my products and the setup guide.
> Show a catalogue and details without a cart yet.

At step 4, use this separate prompt.

> Read AGENTS.md and plan the four tables and access rules in ARCHITECTURE.md.
> Connect only the catalogue and test public reads and blocked writes.
