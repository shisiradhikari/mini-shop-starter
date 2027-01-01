# Rent

## Goal

Let readers borrow a book from the shop and return it.

## Screens

Rent choice on book details, books to return in My orders, and admin rentals

## Data used

products, orders, order_items and rentals

## Rules

Rent for 14 days, starting when the reader picks up the book.
Rent is 20% of the buy price, rounded to the nearest NPR 5.
The deposit is the buy price minus the rent.
The late fee is NPR 10 per day, taken from the deposit and never more than the deposit.
Readers pick up and return at the shop.
Create the rental only after the payment is verified.
The admin marks a book as picked up or returned. Save the dates on the server.
Show late rentals in words, such as "Late by 3 days".
TODO - Decide how to give the deposit back. Test payments move no real money.
TODO - Decide what happens if a book is lost, damaged or never picked up.

## Acceptance checklist

- [ ] Rent, deposit and total are clear at 360px and on desktop.
- [ ] Karnali Blues shows NPR 140.00 rent and NPR 558.00 deposit.
- [ ] A book with renting turned off has no Rent choice.
- [ ] Marking a book as picked up sets a return date 14 days later.
- [ ] Palpasa Café returned 3 days late shows a NPR 30.00 fee and NPR 285.00 to give back.
- [ ] A customer cannot see or change another customer's rental.

## Prompt to give the AI

> Read AGENTS.md and plan the rentals table and its access rules first.
> Then add the Rent choice, the return date and the admin buttons in small steps.
