# Shop style

Crimson and cream, like a printed book. Book covers are the brightest thing on the page.
These colours pass the contrast rules below. Check both themes after each change.

## Colour tokens

A token gives a colour a job.
Define these CSS variables once in src/index.css.
Use :root for light mode and .dark for dark mode.

| Job | shadcn variable | Light | Dark | Tailwind class |
| --- | --- | --- | --- | --- |
| Page | --background | #FDF9F1 | #1C1917 | bg-background |
| Surface | --card | #FFFFFF | #292524 | bg-card |
| Text | --foreground | #1C1917 | #FAF6EE | text-foreground |
| Primary | --primary | #9F1239 | #FDA4AF | bg-primary |
| Button label | --primary-foreground | #FFFFFF | #4C0519 | text-primary-foreground |
| Muted fill | --muted | #F1EBE0 | #44403C | bg-muted |
| Muted text | --muted-foreground | #57534E | #D6D3D1 | text-muted-foreground |
| Border | --border | #78716C | #A8A29E | border-border |
| Soft border | --outline | #E0BEC1 | #78716C | border-outline |
| Success text | --success | #166534 | #86EFAC | text-success |
| Success label | --success-soft | #A6F4B5 | #14532D | bg-success-soft |
| Error text | --destructive | #991B1B | #FCA5A5 | text-destructive |
| Error label | --destructive-soft | #FFDAD6 | #7F1D1D | bg-destructive-soft |

Match --card-foreground to --foreground and --ring to --primary.
Keep shadcn's Tailwind mappings and add any missing roles.
For Tailwind 4, map each variable in `@theme inline` like this.

```css
@theme inline {
  --color-success: var(--success);
  --color-card: var(--card);
}
```

## Type and layout

- Headings use --font-serif (Noto Serif, Noto Serif Devanagari, Georgia, serif).
- Body uses --font-sans (Noto Sans, Noto Sans Devanagari, system-ui, sans-serif).
- The fonts come from the @fontsource-variable packages, so they look the same on every device. Ask before adding more.
- Start body text at 16px. Page titles are 28px (36px on desktop Home) and section titles 20px (24px on desktop Home).
- Use 4px for tiny gaps and multiples of 8px for larger spaces.
- Use gap-1, gap-2, gap-4, gap-6 and gap-8 for 4, 8, 16, 24 and 32px.
- Set --radius to 12px for rounded-lg cards and use rounded-md controls.
- Use bg-muted for the top bar and bg-card for its buttons. On tablets and desktop, Cart is bg-primary and the open page is underlined.
- Keep the top bar in view while scrolling, except on very short screens.
- Use border-outline on buttons and choice cards. Keep the darker border-input on inputs so they are easy to see.
- Use shadow-sm on cards and shadow-lg on floating panels.

## Do

- Design at 360-412px first with one column and bottom navigation.
- At 768px (tablet), move navigation to the top and try two columns.
- At 1024px (desktop), try three columns.
- Keep tap targets at least 44 by 44px.
- Write prices as NPR 395.00.
- Use one --primary colour in graphs, start axes at 0 and offer a table.
- Label inputs, describe product images and show a visible keyboard focus ring.
- Check contrast in both themes (4.5 to 1 for body text, 3 to 1 for large text).

## Don't

- Don't use raw colour codes or palette classes in components.
- Don't rely on colour alone to explain stock or errors. Error red is close to crimson, so add an icon and words.
- Don't show made-up reviews, ratings or sales as real.
- Don't hide actions behind hover or force sideways scrolling.
