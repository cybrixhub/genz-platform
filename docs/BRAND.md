# Ask GenZ brand

**Name:** Ask GenZ.
**Tagline:** Ask Freely. Think Deeply. Learn Better.
**Hero line:** Your questions deserve better answers.

The name, tagline and social links live in one file, `src/config/site.ts`.

## The idea

A bold voice on a clean page. Headlines, buttons and the logo are loud; the content around them stays quiet and easy to read. Asking here should feel as easy as texting. Conversation is the visual language: chat bubbles, list rows, ticks and timestamps. The patterns are familiar from messaging apps; the palette, logo and layout are our own. Do not copy another app's logo, wallpaper or branding.

## Rules

| Element | Rule |
| --- | --- |
| Surfaces | Content panels: white, one thin line (`card`), no shadow |
| Bold recipe | Ink outline + hard offset shadow (`pop`, `pop-lg`, `press`): buttons, topic tiles, the hero and the logo |
| Bold places | The hero (grid paper, headline with a tilted violet block, one amber sticker), the dark "How it works" band, the topic tiles in their own colours, and the violet closing band. Question, chat and mentor lists stay quiet |
| Bubbles | `bubble-in` (white, left) and `bubble-out` (lilac, right). Staff-only notes are pale yellow |
| Lists | Questions, discussions, sessions and chats are rows in one panel, not separate cards |
| Ticks | One tick: with our team. Two: a mentor has it. Two blue: answer published. The label is always written beside them |
| Type | Unbounded ExtraBold for page and section titles (`h1`, `h2`), Onest for everything else. Sentence case |
| Colour | Violet is for actions and the current page. Amber is for the logo and highlights. Topic tints belong to avatars and icons |
| Motion | The hero chat arrives message by message on large screens. Nothing else moves by itself |
| Copy | Short, plain and honest. No slang for its own sake |
| Phones | Bottom tabs (Home, Questions, Ask, Topics, Mentors). An open chat fills the screen |

## Logo

An amber speech bubble with an ink outline, hard shadow and a question mark, beside the lowercase wordmark "askgenz" ("ask" in violet). In `src/components/brand/logo.tsx`, and the same mark in `src/app/icon.svg` and `favicon.ico`.

## Palette

| Token | Hex | Use |
| --- | --- | --- |
| ink | #111827 | Text, outlines, hard shadows, the dark band |
| brand | #6558F5 | Actions, links, wordmark |
| brand-soft | #E6E3FF | Outgoing bubbles, current page |
| amber | #FFB86B | Logo, sticker, step numbers |
| wall | #EBE9FA | Chat background |
| cloud | #F5F6FA | Page background |
| tick | #1666B8 | Answered |
| note | #FFF4D1 | Staff notes, preview notice |
| live | #B53620 | Live, urgent, overdue |

Topic tints (indigo, teal, ochre, rose) are pairs of a pale fill and a deep text colour. Data stores a tone key and `src/lib/tones.ts` decides how it looks. All tokens live in the `@theme` block of `src/app/globals.css`.
