# Reviews

## Goal

Let readers rate a book and help others choose.

## Screens

Reviews on book details, review form and admin reviews

## Data used

reviews, review_reports, orders and order_items

## Rules

Give 1 to 5 stars, with the rating also written in words.
Only readers who bought, rented or paid to read the book can review it, once per book.
Show a display name, never an email.
Readers can report a review. The admin can hide it.
With no reviews, say "No reviews yet". Never add fake reviews.
A review can have up to 1,000 characters.

## Acceptance checklist

- [ ] Stars and the form work by touch and keyboard at 360px and on desktop.
- [ ] A reader without a paid order cannot post a review.
- [ ] A second review of the same book is blocked or edits the first.
- [ ] A hidden review leaves the list and the average.
- [ ] Review text shows as plain text, not code.

## Prompt to give the AI

> Read AGENTS.md and plan who can write and hide reviews.
> Then add the list, form, report button and admin page in small steps.
