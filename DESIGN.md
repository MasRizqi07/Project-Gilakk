# DESIGN.md: DEVIL'S INCARNATE // LINXX_AVO

## Identity & Aesthetic Direction

- **Product**: Interactive 3D dark-editorial fan showcase inspired by *Reverend Insanity* (Gu Zhen Ren / Fang Yuan).
- **Visual Language**: *Dark Xianxia Archival Cinema* (Obsidian ink void paired with smoked manuscript parchment and vermilion Daoist seal accents).
- **Dial**: `ENERGY 3 / RHYTHM 3 / MOTION 3` (automatically degrades to `MOTION 1` when `prefers-reduced-motion: reduce` is active or when the user pauses motion).
- **Design Dials (1-10)**: Variance `8/10`, Motion `8/10`, Density `4/10`.
- **DFII Score**: Impact `5` + Fit `5` + Feasibility `4` + Performance `3` - Consistency Risk `3` = **14 / 15**.
- **Differentiation Anchor**: Volumetric 2.5D depth-mapped portrait framed by a GPU-instanced Daoist Gu astrolabe, live Web Audio frequency telemetry, and an interactive 3D Camera Dock (`Orbit`, `Depth`, `Motion Pause`).
- **Dark Mode Justification (R-21)**: Dark obsidian void (`#08080A`) is a deliberate cinematic requirement for HDR Three.js bloom, chiaroscuro character lighting, and smoked archival manuscript legibility.

## Reference Provenance (`antislop-pixel` Output B)

- **Source Reference**: `assets/Tampilan-Design_UIUX_Web.jpg` (direct visual inspection; `numpy` and `winrt` OCR bindings were unavailable on host Python 3.15).
- **Adopted Reference Motifs**: Full-bleed dark void canvas, centered monochrome portrait with crimson calligraphic depth backdrop, floating ember field, top editorial HUD bar, right-edge audio frequency visualizer, and lower-right 3D Camera toggle dock (`ORBIT` / `DEPTH`).
- **Approved Deviations**:
  - Removed the concept mockup's unverified "Awwwards / Site of the Day" wreath (R-36).
  - Replaced decorative background grid corners with unobstructed dark void and smoked parchment surfaces (R-07).
  - Raised muted text luminance (`#A8A29A` and `#C8C2B8`) and crimson label text (`#FF4747`) so every pairing clears WCAG AA `4.5:1` (verified via `antislop-human/contrast-check.py`).

## Measured Semantic Tokens (`:root`)

```css
:root {
  /* Core palette: 2 core tones (void + parchment) + 1 deliberate accent (vermilion seal) */
  --bg-void: #08080a;
  --surface-obsidian: #111116;
  --surface-elevated: #18181f;
  --text-primary: #eae6df;
  --text-secondary: #c8c2b8;
  --text-muted: #a8a29a;
  --accent-seal: #ff2a2a;
  --accent-seal-text: #ff4747;
  --border-subtle: rgba(234, 230, 223, 0.14);
  --border-seal: rgba(255, 71, 71, 0.42);
  --focus-ring: #ff4747;

  /* Radius scale (R-11) */
  --radius-sharp: 2px;
  --radius-control: 6px;
  --radius-panel: 12px;

  /* Spacing rhythm */
  --space-section-mobile: 4rem;
  --space-section-desktop: 6.5rem;
}
```

## Contrast Verification Table (WCAG 2.x)

| Pairing | Computed Ratio | Normal Text (4.5:1) | Large Text / UI (3.0:1) |
| :--- | :--- | :--- | :--- |
| `#EAE6DF` on `#08080A` | `16.09:1` | PASS | PASS |
| `#EAE6DF` on `#111116` | `15.13:1` | PASS | PASS |
| `#C8C2B8` on `#0A0A0C` | `11.18:1` | PASS | PASS |
| `#A8A29A` on `#0A0A0C` | `7.82:1` | PASS | PASS |
| `#FF4747` on `#08080A` | `5.95:1` | PASS | PASS |
| `#FF4747` on `#111116` | `5.60:1` | PASS | PASS |
| `#08080A` on `#FF2A2A` | `5.32:1` | PASS | PASS |

## Typography System

- **Display (`--font-display`)**: `Cormorant Garamond` (`600`, `700`, italic `600`). Chosen for sharp calligraphic contrast reflecting classical xianxia manuscripts.
- **Body (`--font-body`)**: `Plus Jakarta Sans` (`400`, `500`, `600`). Base size `16px` (`1rem`), line-height `1.6`, measure `60ch-68ch` for clear dark-mode reading.
- **Technical Mono (`--font-mono`)**: `IBM Plex Mono` (`400`, `500`, `600`) with `font-variant-numeric: tabular-nums`. Reserved strictly for real coordinates, engine telemetry, Gu ranks, and controls.

## Dose Caps & Craftsmanship Constraints

- **Glassmorphism (R-10)**: Maximum 2 elements (`HudNavbar` top bar and Artifact modal backdrop scrim). Chapter panels and cards use solid `--surface-obsidian` surfaces.
- **Glow (R-13)**: Maximum 2 focal accents (Primary CTA hover focus + 3D HDR Gu formation bloom).
- **Section Rhythm (R-05, R-14)**:
  - Chapter 01 (Stage): Unobstructed 3D portrait focal point + lower-left `<h1>` & action + lower-right interactive 3D Camera Dock.
  - Chapter 02 (Manuscript): Right-aligned editorial column with hairline-divided numbered chronicle index (no card grid).
  - Chapter 03 (Sovereign Archive): Path filter tabs + 1 full-width featured Apex Relic spotlight + 3 compact interactive dossier buttons + interactive 3D relic inspection modal.
  - Chapter 04 (Final Pact): Centered obsidian transmission form with inline validation and real mailto/copy workflow + semantic `<footer>`.
- **Responsive Reflow (R-03)**: Three distinct states (`320px-639px` phone with compact top header + labeled menu sheet + safe-area bottom chapter nav; `640px-1023px` tablet two-column reflow; `1024px+` full editorial widescreen). Every interactive control meets `>= 44x44px` tap target sizing.
