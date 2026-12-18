# DGIT logo pack

The glitch twist, blue slip. The top half of the loop slips one block sideways: twisted, then caught.

## Colours

| Name | Hex | Use |
|---|---|---|
| Navy | `#0E1530` | dark backgrounds, app icon |
| Ink | `#0F172A` | letters on light backgrounds |
| Cream | `#F4F3EF` | letters on dark backgrounds |
| Slip blue, on dark | `#9DB2FF` | the slipped half on navy or black |
| Slip blue, on light | `#2F5BFF` | the slipped half on white or cream |

Tokens: `css/dgit-brand.css`.

## Which file

- `svg/dgit-logo-dark.svg` / `-light.svg`: main logo for dark or light backgrounds. `-black` and `-white` are one-colour.
- `svg/dgit-logo-stacked-*.svg`: mark above the name, for splash screens and square spaces.
- `svg/dgit-mark-*.svg`: the loop alone. `svg/dgit-wordmark-*.svg`: the letters alone.
- `svg/current-color/`: the same shapes coloured by CSS. Letters and lower loop use `color`; the slip uses `--dgit-slip`. Only works when the SVG is inline or loaded as a CSS mask, not in an `<img>`.
- `png/`: the same logos at 1x and 2x, transparent background.
- `react/DgitLogo.tsx`: drop-in component.

## Head tags

Copy everything in `favicon/` to your public folder (`/public` in Vite or Next), then:

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#0E1530">
<meta property="og:image" content="https://YOUR-DOMAIN/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```

`favicon.svg` switches to light colours when the browser is in dark mode. Put `social/og-image.png` in the public folder too, and replace `YOUR-DOMAIN`.

## React

```tsx
import { DgitLogo } from "./DgitLogo";
import "./dgit-brand.css";

<DgitLogo height={40} />                      // horizontal, follows `color` and --dgit-slip
<DgitLogo variant="mark" height={28} />
<DgitLogo variant="stacked" height={160} />
<DgitLogo color="#F4F3EF" slipColor="#9DB2FF" /> // fixed colours
```

## Plain HTML

```html
<a href="/" class="brand" aria-label="DGIT home">
  <img src="/dgit-logo-light.svg" alt="DGIT" height="40">
</a>
```

### Using it as the big hero wordmark

The hero on the site draws DGIT with a PNG `mask-image`. Swap in the SVG for sharp edges at any size:

```css
.home-wordmark::after {
  -webkit-mask: url("/dgit-wordmark-black.svg") center / 100% 100% no-repeat;
          mask: url("/dgit-wordmark-black.svg") center / 100% 100% no-repeat;
}
```

## Rules

- Keep clear space around the logo at least the height of one loop block × 2.
- Smallest sizes: horizontal logo 24 px tall, mark 16 px tall.
- Don't add gradients, glow, outlines or rotation; don't straighten the slip.
- On photos, place it on a solid navy or cream panel.
- Keep `shape-rendering="crispEdges"` (already set) so the pixels stay sharp.
