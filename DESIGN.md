---
version: alpha
name: Aremu Consulting
description: Engineered editorial design for a solo UK consultancy, extracted from the production CSS and token source on 2026-12-09.
colors:
  primary: "#1D6A4F"
  paper: "#F5F6F6"
  sheet: "#FFFFFF"
  ink: "#16181A"
  ink-soft: "#3F4448"
  muted: "#5C6266"
  rule: "#D9DDDC"
  grid: "#E7EAE9"
  accent: "#1D6A4F"
  accent-strong: "#14532D"
  accent-soft: "#E6F0EA"
  danger: "#9B3226"
typography:
  headline-display:
    fontFamily: Syne
    fontSize: 4rem
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: -0.025em
  headline-page:
    fontFamily: Atkinson Hyperlegible
    fontSize: 3.3rem
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: -0.02em
  headline-section:
    fontFamily: Atkinson Hyperlegible
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: -0.01em
  body:
    fontFamily: Atkinson Hyperlegible
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  body-mobile:
    fontFamily: Atkinson Hyperlegible
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  label:
    fontFamily: Martian Mono
    fontSize: 0.8rem
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0.04em
spacing:
  hairline: 1px
  micro: 4px
  compact: 8px
  control: 12px
  component: 18px
  gutter: 24px
  section-compact: 40px
  section: 52px
  page-end: 72px
rounded:
  none: 0px
  control: 2px
  scrollbar: 6px
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: 12px 20px
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
    textColor: "{colors.paper}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: 12px 20px
    height: 48px
  content-sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: 24px
---

## Overview

Aremu Consulting uses an engineered editorial system: cool paper, white working sheets, dense ink, hairline rules, and one restrained green accent. The visual voice should feel like a precise operating document produced by a hands-on builder, not a glossy agency template. The production sources of truth are `parts/tokens.json` and `parts/styles.css`; the tokens above mirror them rather than introducing a parallel taste system.

## Colors

The palette is intentionally narrow. `{colors.paper}` is the page canvas and `{colors.sheet}` lifts working surfaces without shadows. `{colors.ink}` carries primary copy; `{colors.ink-soft}` carries supporting prose; `{colors.muted}` is reserved for metadata and labels. `{colors.rule}` and `{colors.grid}` create the document structure. Use `{colors.accent}` for actions, focus, active states, and small diagram signals; use `{colors.accent-strong}` for accent hover states. `{colors.danger}` is semantic and must not become decoration.

All current body-text pairings meet WCAG AA in the production palette. Preserve the high-contrast combinations: ink on paper/sheet, paper on accent or accent-strong, and muted only at the sizes and weights already used by the site.

## Typography

Syne Bold is a scarce display face, used for the home-page statement rather than every heading. Atkinson Hyperlegible carries body copy and most headings because clarity is part of the brand promise. Martian Mono labels stages, metadata, prices, navigation, and operational details. Keep prose at a maximum measure of `68ch`; the site should read like a concise brief, not a full-width brochure.

The type scale is fluid at the large end: display, page, and section heading tokens record the desktop cap from the production `clamp()` declarations. Mobile naturally scales down through those declarations, while body copy moves from 17px to 16px at the existing breakpoint.

## Layout

The core rhythm is semantic rather than mathematically uniform. Use 4–12px for micro relationships and controls, 18–24px for component structure and gutters, and 40–72px for section and page separation. The main content cap is 1200px. Desktop sections pair a narrow mono label rail with the content body; mobile collapses to one column. Prefer grid and flex layouts, retain the 24px desktop gutter, and allow dense diagrams or tables to scroll horizontally instead of compressing their content.

## Elevation & Depth

Depth comes from surface contrast, borders, grids, and overlap—not drop shadows. White sheets sit on cool paper with a 1px rule. Keep the interface visually flat and architectural; shadows would soften the system into a generic SaaS aesthetic.

## Shapes

The default radius is zero. Controls receive only 2px of rounding so focus outlines, buttons, fields, and compact badges remain crisp without looking hostile. The 6px scrollbar radius is a browser-control exception, not a component precedent. Do not introduce pills or rounded cards unless their function requires a recognizably circular control.

## Motion & Micro-interaction

Motion is functional and restrained. Preserve reduced-motion handling already present in the site. Interactive changes should be quick, property-specific, and limited to opacity, transform, color, or border color; avoid `transition: all`. Long-running diagram motion must not compete with reading and must stop or become static for `prefers-reduced-motion`. The cross-project house standard lives in the quality-gates `MOTION.md` rather than adding a second motion vocabulary here.

## Voice & Content Strategy

Write in direct British English. Lead with the operational outcome, state constraints and trade-offs plainly, and use concrete labels such as “Start here” or “See how it works.” Avoid agency superlatives, vague transformation language, and decorative jargon. The design and copy should both make scope, ownership, price shape, and handover feel legible.

## Components

Primary buttons use accent green with paper text and deepen on hover. Secondary buttons use the paper canvas with an ink border and invert on hover; production CSS may express that same canvas as `transparent` when the parent is paper. Content sheets are white, square, rule-bordered surfaces, often with a subtle grid. Navigation and metadata use mono type; body and form controls use Atkinson Hyperlegible. Maintain the existing 44–48px minimum interactive heights.

## Do's and Don'ts

- Do use one green accent, hairline rules, compact mono labels, and generous section separation.
- Do keep the site readable, keyboard-visible, and honest about trade-offs.
- Do derive new values from the existing tokens and spacing rhythm.
- Don't add a second taste system, gradient-led decoration, glass effects, or soft shadow cards.
- Don't turn every heading into Syne or every label into the accent colour.
- Don't round containers beyond the documented exceptions or animate content merely because it can move.
