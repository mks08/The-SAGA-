# Fonts

Latin subsets of the four faces the site uses, cut down to the characters in use: ASCII; § © · × Ç É ç é (and ½ in Manrope and DM Mono); en and em dash, curly quotes, ‹ ›,
bullet, ellipsis, €, ™, minus; and ↑ ↓ in Manrope. They are loaded from `src/styles.scss` and preloaded by `scripts/prerender.js`.
Arrows, primes, ≈ and the full-screen arrow are **not** in them (except ↑ ↓ in Manrope); they come from `sv-symbols.woff2`, see below.

| file | source (node_modules) | note |
| --- | --- | --- |
| `manrope-sub.woff2` | `@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2` | weight axis limited to 400-800, features kern liga calt ccmp locl mark mkmk ss01 cv11 tnum lnum pnum case |
| `instrument-serif-sub.woff2` | `@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2` | |
| `instrument-serif-italic-sub.woff2` | `@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2` | |
| `dm-mono-sub.woff2` | `@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2` | |
| `sv-symbols.woff2` | `@fontsource/noto-sans-math@5.3.0` → `files/noto-sans-math-latin-400-normal.woff2` | 1.2 KB, nine characters, see below. Licence: `sv-symbols.LICENSE.txt` (SIL OFL 1.1) |

To add a character to a brand face, re-run the subsetting with fontTools (`fontTools.varLib.instancer` for Manrope, then `fontTools.subset`) with the new code point added.

## SV Symbols (`sv-symbols.woff2`)

The four subsets do not contain these characters, and the pages use them in buttons, plan labels and notes:

| | code point | where |
| --- | --- | --- |
| ′ ″ | U+2032, U+2033 | feet and inches, `49′-5½″` |
| ← → | U+2190, U+2192 | links and buttons |
| ↑ ↓ | U+2191, U+2193 | the north arrow in the plan key (set in the mono face, which has neither) |
| ↗ | U+2197 | external links |
| ≈ | U+2248 | "about" |
| ⤢ | U+2922 | full-screen button on the plans |

A character that is in none of the page fonts is drawn by a system font that the browser has to *search for* while it lays out the page. On a phone-class CPU that search
added roughly 100 ms to the first layout, the largest single part of the page's blocking time in Lighthouse (mean mobile blocking time 97 ms before, 23 ms after, over 8 runs each).
So these characters have a font of their own:

* `src/styles.scss` declares it as `'SV Symbols'` with `unicode-range` limited to these code points, and embeds the file as a **data URI** (not a separate request), so it
  is ready before the first layout. Do not turn it into a file URL: a file would arrive after the first layout and the search would happen again.
* It is listed right after the brand face in every font stack: `--font-display`, `--font-sans` and `--font-mono` in `src/styles.scss`, and `fontFamily` in `tailwind.config.js`.
  (The Hindi page uses the system font for everything, on purpose, and does not need it.)
* Its vertical metrics are set to Manrope's, so a line that holds one of these glyphs is exactly as tall as a line without them.
* If a Content-Security-Policy header is ever added, it must allow `font-src 'self' data:`, or this font is blocked (there is none today; `src/.htaccess` sets no CSP).

To change the set, edit `CODEPOINTS` in the script and the `unicode-range` in `styles.scss`, rebuild the file (needs `pip install fonttools brotli`) and paste the new base64 over the old one:

```
npm pack @fontsource/noto-sans-math@5.3.0 && tar xzf fontsource-noto-sans-math-5.3.0.tgz
python3 scripts/fonts/build-symbols.py package/files/noto-sans-math-latin-400-normal.woff2
base64 -w0 src/fonts/sv-symbols.woff2
```

A character that is in none of the fonts here (a new symbol in the copy, say) still shows, drawn by the system font, but it brings the search back for that page.
