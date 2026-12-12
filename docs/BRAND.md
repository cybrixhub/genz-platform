# Ask GenZ brand

**Name:** Ask GenZ. It is written in lowercase in the wordmark (`ask` + `genz`).
**Tagline:** Ask Freely. Think Deeply. Learn Better.
**Hero line:** Your Questions Deserve Better Answers.

The name, tagline and social links live in one file, `src/config/site.ts`. The wordmark, page titles, metadata and footer all read from it.

## Logo

- **Mark.** A chunky amber speech bubble with a heavy ink outline, a bold question mark and a hard offset shadow. It is drawn as inline SVG in `src/components/brand/logo.tsx`, so it needs no image request, and the favicon (`src/app/icon.svg`) uses the same shape.
- **Wordmark.** Lowercase Unbounded ExtraBold with tight tracking: "ask" in violet (amber on dark backgrounds) and "genz" in ink.
- **Motion.** The mark tilts slightly on hover.

## Look: "chunky"

| Element | Rule |
| --- | --- |
| Outlines | 2–3px solid ink (`#111827`) on cards, buttons and chips |
| Shadows | Hard offset ink shadows with no blur (`chunky`, `chunky-sm` and `chunky-lg` utilities) |
| Press | Buttons lift on hover and press flat on click (`press` utility) |
| Colour | Solid blocks of violet, cyan, amber and bubblegum. No neon and no decorative gradients |
| Type | Unbounded for display text, Instrument Sans for body text |
| Personality | Slightly tilted stickers, used sparingly (at most one or two per section) |
| Background | A faint grid paper on the hero and page headers |

## Palette

| Token | Hex | Use |
| --- | --- | --- |
| ink | #111827 | Text, outlines, shadows, dark sections |
| violet | #6558F5 | Primary actions, faith category |
| cyan | #35B6C9 | Psychology and Pakistan categories |
| amber | #FFB86B | Logo, highlights, live sessions |
| bubblegum | #FF9EC7 | Culture and relationships categories |
| cloud | #F5F6FA | Page background |

Tints (lilac, sky, butter, blush) are used for large surfaces. All tokens live in the `@theme` block of `src/app/globals.css`.
