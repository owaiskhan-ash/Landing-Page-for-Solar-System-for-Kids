# SOL — brand assets

Regenerated from the original font-only `S O L` logo, set in the app's own
display font (Josefin Sans Light / weight 300) so the logo always matches
the product typography. The `O` is a drawn ring on the same baseline and
cap-line as the `S` and `L`, with the original's signature star-dot inside
it (upper-left), recoloured to brand amber.

## Colours

| Token | Hex | Use |
| --- | --- | --- |
| Ink | `#04060b` | Backgrounds (was pure black in the source screenshot) |
| Paper | `#f3eee4` | Wordmark / mark letters on dark |
| Amber | `#ffb15c` | Star-dot in the O, planet dot on the mark |

## Files

| File | What |
| --- | --- |
| `sol-wordmark.svg` | Primary wordmark, cream on transparent |
| `sol-wordmark-on-dark.svg` | Wordmark on ink (use this on light backgrounds) |
| `sol-logo.svg` / `sol-logo-on-dark.svg` | Full lockup: wordmark + tagline (the main logo — nav, splash, favicon, social) |
| `sol-mark.svg` | Compact mark — ring-O + tilted orbit + amber planet (transparent) |

In the app, prefer the live component over the files:
`src/components/Logo.tsx` (`SolWordmark` / `SolMark`) — always crisp, uses
`currentColor`, and needs no image request.

Wired into the site from `public/`:

- `favicon.svg` / `favicon.ico` (16·32·48) / `apple-touch-icon.png` (180)
- `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` + `site.webmanifest`
- `og-image.png` (1200×630) — Open Graph / Twitter social card
- Splash screen: the in-app `Loader` (`src/components/Chrome.tsx`) plus an
  identical pre-React splash in `index.html` so first paint is never blank.

## Regenerating

```sh
npm ci
python3 scripts/generate-brand-assets.py
```

This rewrites every file above from the single geometry definition in the
script (Josefin Sans weight 200, thin + wide-spaced: wordmark viewBox
`0 0 293 82`, cap-height 73, baseline 76, gaps 52, ring-O r 36.5 @
(144.5, 39.5), stroke 3.0, star-dot r 2.2 @ (133.5, 25.5); lockup adds the
tagline stretched to the wordmark width, viewBox `0 0 293 112`). Tiny raster
favicons (.ico) use a heavier optical weight so the hairlines survive at
16px — the SVG favicon, app icons and social card all carry the true
weight-200 lockup.
Fonts are converted on the fly from the `@fontsource` woff2 files.

Note: the wordmark SVGs reference the Josefin Sans font by name. If you open
them somewhere Josefin Sans isn't installed they'll fall back to a default
sans — install Josefin Sans Light, or use `sol-wordmark-on-dark.svg` /
the PNG icons which are fully self-contained.
