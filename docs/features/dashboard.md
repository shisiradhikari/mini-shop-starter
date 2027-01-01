# Dashboard

## Goal

Show the admin how people use the shop and what sells.

## Screens

Admin dashboard with Today, This month and This year

## Data used

shop_events, orders and order_items

## Rules

Show people using the shop now, visitors, cart adds, paid orders and sales.
"Now" means active in the last 5 minutes.
Count each random session once per period, without names.
Count only paid orders as sales. Show rental deposits separately.
Use Nepal time (Asia/Kathmandu) for days, months and years.
Follow the graph rules in [Style](../STYLE.md).
TODO - Decide how long to keep shop_events.

## Acceptance checklist

- [ ] Graphs fit at 360px and on desktop without sideways scrolling.
- [ ] Changing the period updates every number and graph.
- [ ] Sales match the paid orders for that period.
- [ ] Pending and failed orders are not counted.
- [ ] A customer cannot open the page or read its data.
- [ ] No data shows a helpful message.

## Prompt to give the AI

> Read AGENTS.md and plan the events and admin-only totals first.
> Then add the number cards and one graph at a time.
