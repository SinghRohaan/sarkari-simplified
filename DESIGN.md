# Sarkari Simplified: design direction

Every build day follows this file. Change it on purpose, not by drift.

## The idea

Government notices are dense, typed, stamped paper. People forward them on WhatsApp and ask "what does this actually mean?". The design is **cutting the red tape**: the original notice stays visible as the faded office copy, and the plain-language version sits beside it, crisp and human. Every fact in the plain version links back to the exact line it came from, like a carbon copy tracing the original.

**The one memorable thing:** a strip of red tape tied across the corner of the input "file". When a summary is ready, the tape is cut (one short, orchestrated animation) and the file opens. That is the only decorative motion on the site.

## Reference mockups

The build should match these: [landing](docs/mockup-landing.png), [result](docs/mockup-result.png), [Hindi on mobile](docs/mockup-hindi-mobile.png).

## Colour

| Name | Hex | Use |
|---|---|---|
| Office paper | `#EDEFEA` | page background (a cool grey-green, deliberately not cream) |
| Ink | `#1C1E2B` | text |
| Carbon | `#3340A8` | source quotes, links, focus rings; the "carbon copy" colour |
| Red tape | `#C62B2B` | the tape strip, deadlines and amounts only |
| Stamp green | `#1F6E4A` | "What you should do" checkmarks, success states |
| File manila | `#D8CDB0` | the input file cover and its tab, nothing else |

Rules: red only means "deadline / money / act on this". Carbon only means "this came from the original". Never use the Indian flag colours, the national emblem, Ashoka chakra or any government logo or seal: the site must never look official.

## Type

- **Anek Latin / Anek Devanagari** (Ek Type, Google Fonts), display. An Indian foundry's family with matching Latin and Devanagari, so headings look the same in English, Hindi and Marathi. Weights 600–800, slightly condensed width for headings.
- **Mukta** (Ek Type, Google Fonts), body and UI, Latin + Devanagari. 400 / 600.
- Devanagari needs more room: body line-height 1.7 for Hindi/Marathi (1.55 for English); never letter-space Devanagari.
- Scale: 14 / 16 / 19 / 24 / 34 / 56. Sentence case everywhere. No all-caps labels, no tracked-out eyebrows, no monospace data labels.

## Layout

Left-aligned throughout. Max text width ~68ch.

```
Landing
┌──────────────────────────────────────────────┐
│ sarkari simplified                 Samples ▾ │
│                                              │
│ Government notices, in words                 │
│ you'd actually use.                          │
│ Paste it, upload it, or snap a photo.        │
│                                              │
│ ╱red tape╲ ┌──────────────────────────────┐  │
│ ╲________╱ │ manila file: paste box        │  │
│            │                               │  │
│            └──────────────────────────────┘  │
│ [Simplify]  English | हिंदी | मराठी          │
│ Not an official government service. ...      │
└──────────────────────────────────────────────┘

Result (desktop: two columns; mobile: plain version first, original collapsed below)
┌───────────────────┬──────────────────────────┐
│ Original (faded)  │ What it says             │
│ cited lines get a │ Who it affects           │
│ carbon underline  │ Deadlines & amounts (red)│
│                   │   └ "source quote" carbon│
│                   │ What you should do (✓)   │
└───────────────────┴──────────────────────────┘
```

Hover/tap a deadline and its source line highlights in the original. That link between the two columns is the product.

## Principles

1. Plain words beat clever ones. Write like explaining to a parent on the phone.
2. Proof next to every claim. Nothing about dates, money or eligibility without its source quote.
3. Never look official. Helpful neighbour, not a department.
4. Fast on a cheap Android phone: system font fallback, no heavy libraries on first load (PDF/OCR libraries load only when someone uploads).
5. Quality floor: keyboard focus visible (carbon ring), contrast AA, reduced motion respected (the tape just disappears), works at 360px.
