# My books

## Goal

Keep a reader's paid online books and saved books in one place.

## Screens

My books (My library, Saved and Other readers) and the online reader

## Data used

orders, order_items, book_pages, playlists and playlist_items

## Rules

My library shows online books from paid orders.
It remembers the last page on this device, and Continue reading opens it. Log out clears it.
Saved is the reader's playlist and starts private.
A guest list stays in the browser. At login it moves to the account.
Other readers shows shared playlists with a display name only.
Share sends a link to the book's page, not the book text.
Check on every page request that the reader has paid.
Add book text only with permission. A web page cannot fully stop copying.
Let readers change text size and choose light, cream or dark.
Each empty tab says what will show there and where to go next.

## Acceptance checklist

- [ ] All tabs and reader controls work at 360px and on desktop.
- [ ] A paid online book opens after login.
- [ ] A reader who has not paid cannot load any page, even by URL.
- [ ] Turning sharing off hides the playlist from others.
- [ ] Shared playlists never show orders, email, phone or address.

## Prompt to give the AI

> Read AGENTS.md and plan access to paid pages first.
> Then build My library, Saved, Other readers and the reader one at a time.
