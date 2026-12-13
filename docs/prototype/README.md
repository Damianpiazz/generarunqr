# GenerarUnQR MVP — Design Prototype

Visual design and developer handoff for the GenerarUnQR MVP: a free, no-signup QR
generator with a Spanish UI.

This is a **design artifact**, not an implementation. There is no component code,
no routing, and no data layer here — only the native design file, its reference
pages, and the export bundle.

## Contents

| Path | What it is |
| --- | --- |
| `generarunqr-mvp.fig` | Native, fully editable OpenPencil document. Source of truth. |
| `exports/*.svg` | Vector page exports, one per page. |
| `exports/*.png` | Raster page exports for quick review and slide decks. |
| `screens.fig` | Pre-existing file, untouched. Not part of this prototype. |

### Exports

| Page | SVG | PNG | PNG width |
| --- | --- | --- | --- |
| 01 Design System Reference | 125,951 B | 96,226 B | 1440 |
| 02 Component Library | 202,977 B | 90,982 B | 1440 |
| 03 Desktop 1440 | 76,129 B | 106,533 B | 1440 |
| 04 Mobile 390 | 55,735 B | 28,116 B | 780 (2×) |
| 05 Tablet 768 | 64,091 B | 76,994 B | 1152 (1.5×) |
| 06 Interaction States | 56,302 B | 213,131 B | 1440 |

SVG is the handoff format for inspecting exact geometry and copy. PNG exists for
review convenience only — do not implement from the raster.

## Page map

| # | Page | Frame size | Purpose |
| --- | --- | --- | --- |
| 01 | Design System Reference | 1440 × 5958 | The system as built: tokens, type, spacing, radius, borders, elevation, icons, breakpoints, variants in use, and the token reconciliation log. |
| 02 | Component Library | 1440 × 7456 | Every component, variant, and phase-level state at production size, with a spec note per row. |
| 03 | Desktop 1440 | 1440 × 3791 | Full landing + generator flow at the 1440 reference width. |
| 04 | Mobile 390 | 390 × 2983 | Same flow at 390, including the sticky download bar. |
| 05 | Tablet 768 | 768 × 2906 | Two-column collapse at the `md` breakpoint. |
| 06 | Interaction States | 1440 × 2180 | Every non-happy-path state, drawn as it must ship. |

### Page 01 — Design System Reference

1. Color tokens (light and dark) · 2. Typography · 3. Spacing · 4. Radius ·
5. Borders & elevation · 6. Iconography · 7. Breakpoints ·
8. Component variants in use · 9. Token reconciliation.

### Page 02 — Component Library

0. Navigation · 1. Buttons · 2. Badges · 3. Form controls · 4. Feedback & overlays ·
5. QR type selector & form · 6. QR preview states · 7. Customizer · 8. Download ·
9. Advertising slots.

### Page 03 — Desktop 1440

Header · Hero · Generator · How it works · Benefits · Ad band · FAQ · Footer.

### Page 04 — Mobile 390

Header · Hero · Generator band · Result band · How it works · FAQ · Footer ·
Sticky download bar.

### Page 05 — Tablet 768

Header · Hero · Generator · How it works · Benefits · Ad band · FAQ · Footer.

### Page 06 — Interaction States

1. QR type selection · 2. Form validation · 3. Logo upload ·
4. Customisation states · 5. Download states · 6. Keyboard & focus.

## Component inventory

Three native component sets exist on page 02, next to the spec rows that document
them. They carry the variant matrix and the interactive behaviour; the viewport
pages (03–06) use production-size composed frames named after the component
(`Button/default`, `QRTypeCard/WiFi/selected`, …) rather than instances of those
sets. See *Known limitations* for why, and for what to do about it.

| Component set | Variants | Notes |
| --- | --- | --- |
| `Button` | `default`, `outline`, `secondary`, `ghost`, `destructive`, `link` | Declared as a `button` behaviour layer, so it exposes interactive states. Mirrors `components/ui/button.tsx`. |
| `Badge` | `default`, `secondary`, `destructive`, `outline`, `ghost` | Non-interactive, 20 px tall. Mirrors `components/ui/badge.tsx`. |
| `QRTypeCard` | `default`, `selected` | The QR type tile. Selection is expressed as border + icon-tile change, never a background swap. |

Form controls, the preview surface, the customizer, download actions, toasts,
dialogs, tooltips, and the advertising slots are documented on page 02 as
composed specs, not as component sets. Extract them into real components only
when the implementation needs them — do not pre-build a variant zoo.

### Coverage highlights

- **Seven QR types** — Enlace, WiFi, WhatsApp, Teléfono, Texto, Email, vCard.
  Each has a default and selected tile, its own form, and its own validation copy.
- **Customization** — foreground/background color, presets, three module patterns
  (square, rounded, dots), corner styles, logo upload (idle, drag-over, error,
  too-large, success), size and margin.
- **Preview** — empty, generated, custom colors, with logo, pattern variants,
  loading, and error.
- **Download** — PNG, SVG, PDF; disabled, loading, and success states.
- **Advertising** — every slot is labelled `Espacio publicitario` or `Publicidad`
  and is visually distinct from actionable UI. No placeholder imitates a button.

## Responsive rules

The prototype uses Tailwind's unmodified breakpoints. Reference widths are
1440, 1280, 768, and 390.

| Width | Layout |
| --- | --- |
| 1440 / 1280 | Single desktop composition, 1312 px content column, 64 px gutters. The generator is a two-column split: type + form on the left, sticky preview on the right. |
| 768 (`md`) | Content column narrows to the viewport minus 48 px. Two-column areas collapse to stacked bands; the preview stays above the fold. |
| 390 (`base`) | Full-bleed bands with 16 px gutters, 44 px minimum touch targets, and a sticky download bar pinned to the bottom. |

No layout exists below 390 — that is the declared floor.

## Token architecture

The document carries **35 color variables** in a collection named `tokens`, with
`light` and `dark` modes, imported from
`docs/design-system/tokens/generarunqr/light.json` and `dark.json`. Every opaque
color in the file is bound to one of those variables.

Three deliberate exceptions, each inspectable in the file:

1. **The dark-mode reference section on page 01** paints the dark token values as
   literals (`#0A0A0A`, `#FAFAFA`, `#A1A1A1`, `#FF6467`, …). Binding them would
   resolve to the light value and defeat the purpose of the section.
2. **Ten tinted error surfaces** (error banner, upload-error tile, destructive
   badge, contrast warning) are `--destructive` composited over the surface at
   6–10% alpha, e.g. `#FEF2F2`, `#FEE2E2`. Variables store opaque colors only, so
   an alpha derivation cannot be bound. Treat these as `bg-destructive/10`, not as
   new colors.
3. **Pure black** appears nowhere except as shadow color inside elevation recipes.

Note that `lint --rules no-hardcoded-colors` is **not** a binding gate in this
build — it reports zero findings even for `#ff00ff` on a probe layer. Binding was
verified by walking every node and reading its `boundVariables` directly.

Typography follows the documented scale with explicit values — family, size,
line height, weight, and tracking set per layer (`text-display-xl` through
`text-code`). Inter throughout, mono reserved for machine-readable values such as
`#171717` and QR payload strings. This build does not create shared text styles,
so a layer's type spec lives in its properties, not in a style reference.

**One hue only.** The palette has exactly one chromatic hue, `destructive`, and
that rule is enforced in the states: success is a check icon plus the label in
`foreground`, never a green. An earlier draft used a green success color; it was
removed because it contradicted the documented system.

## Token reconciliation

`docs/design-system` and `generarunqr-web/app/globals.css` disagree. The prototype
follows the documented system. These are the deltas a developer must resolve —
they are also stated on page 01, Section 9.

| Token | `globals.css` today | Documented | Resolution |
| --- | --- | --- | --- |
| `--radius-lg` | 10 px (computed from `--radius: 0.625rem`) | 8 px (pinned) | Prototype uses 8 px. Pin the scale to 4 / 6 / 8 / 12 / 16. |
| `--font-sans` | unresolved — maps to itself; `layout.tsx` defines `--font-geist-sans` | Inter Variable | Prototype uses Inter. Point `--font-sans` at the Inter variable. |
| `text-display-*` … `text-code` | absent | 17 tokens | Prototype uses the documented scale. Generate the `@theme` utilities. |
| `shadow-elevation-1..3`, `--ease-*` | absent | documented | Prototype uses the documented recipes. |
| `--muted-foreground` (light) | `#737373` | `#707070` | Contrast fix for AA on muted text. Prototype uses `#707070`. |

## Known limitations of this build

Honest list — nothing here is a design decision, only tooling fallout:

1. **Dashed borders render solid.** `strokeStyle="dashed"` is rejected and
   silently ignored, so the logo dropzone and the advertising-slot borders draw
   as solid hairlines. Intent: the dropzone should be dashed (2/2), the ad slots
   solid. Do not copy the solid dropzone border as a design choice.
2. **`alignSelf` is unsupported**, so a few single-item alignments are achieved
   with spacer frames instead of a layout property. Geometry is correct.
3. **`$token` references do not bind.** Binding is done through the real variable
   collection plus `lint_fix`, not through authoring-time references. The
   resulting bindings are native and inspectable.
4. **`textCase` enum quirk when re-authoring**: the tool accepts `uppercase` but
   persists an invalid enum value that corrupts the file on save. Use the
   `upper` enum value when scripting this document.
5. **`analyze_overlaps` produces bogus magnitudes** for shadow bounds and lucide
   icon sub-paths (`extends 37108px outside parent`). Those are false positives.
   Every real container overflow was found with a direct geometry sweep and fixed
   — see the validation log below.
6. **PDF page export is not included.** The document exports SVG and PNG; PDF was
   not part of the delivered bundle.
7. **The viewport pages do not instance the component sets.** The sets on page 02
   are drawn at spec size (32 px tall buttons) to hold the variant matrix; the
   screens need 44–48 px production buttons with real copy, so they are composed
   frames instead. Consequence: restyling `Button` will not ripple into pages
   03–06. At implementation time the component is the single source of truth —
   `components/ui/button.tsx` already exists, so treat the screens as reference
   layout and build from the code component, not from a copy of these frames.

## Validation log

Run on the final document, after all repairs:

- Color binding verified by direct node inspection on all six pages: 104 layers
  that had drifted to the dark-mode muted value were repainted to
  `--muted-foreground`, and the success green was removed.
- Container-overflow sweep (child `bottom` vs. parent `height`, 1 px tolerance) —
  1,298 containers scanned across the six pages, 0 overflows.
- QR artworks re-rendered with exact module tiling; all six verified so no module
  spills outside its box.
- `lint` — 0 findings on all six pages. See the caveat above: this is a weak
  signal, not proof of color discipline.
- `save_file` — writes cleanly to `generarunqr-mvp.fig`.

## Out of scope

No source architecture, no implementation scaffold, no interaction codec, no
copy deck beyond the Spanish UI strings drawn in the file. Those belong to the
implementation task, not this handoff.
