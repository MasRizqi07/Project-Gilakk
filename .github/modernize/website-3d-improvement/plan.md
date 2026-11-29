# Implementation Plan: 3D Website Improve and Upgrade

## Summary

This plan converts the existing Project Gilakk landing experience into a resilient, accessible, high-performance 3D product without changing its core visual identity.

## Technical Context

- Framework: Next.js 16 App Router, React 19, TypeScript strict mode
- Rendering: Three.js, React Three Fiber, Drei, postprocessing
- Motion: Lenis, GSAP, Framer Motion
- State: Zustand
- Styling: Tailwind CSS
- Verification: npm scripts, TypeScript, Next production build

## Constitution Check

- Evidence over assumption: implementation tasks anchor changes to actual files.
- Root-cause engineering: fixes lifecycle and rendering boundaries rather than only symptoms.
- Zero regression: preserve existing chapter, lore, artifact, and 3D behavior.
- Maintainability: extract reusable hooks/components and typed configuration.
- Production parity: include low-power, offline, unsupported-browser, and reduced-motion paths.

## Applied Guidelines

- React/Next: client boundaries remain explicit; dynamic WebGL loading stays SSR-safe.
- WebGL: degrade quality before removing the experience; use bounded DPR and adaptive complexity.
- Accessibility: semantic controls, keyboard support, dialog focus, and reduced motion are first-class.
- Testing: validate behavior at real breakpoints and browser runtime, not only compile success.

## Implementation Steps

### 1.1 [Cross-cutting] Establish Quality Baseline

Map REQ-014, REQ-016, REQ-017, REQ-018.

Create reproducible quality scripts for lint, type-check, tests, build, audit, and smoke validation. Add an environment capability module and a test baseline before behavior-changing work.

### 1.2 [Cross-cutting] Improve State and Data Contracts

Map REQ-001, REQ-003, REQ-004.

Split experience state responsibilities, add typed chapter and artifact domains, and add stable selectors/actions for loaded, audio, active chapter, modal, and scroll state.

### 1.3 [G1] Harden Preloader and Entry Experience

Map REQ-001, REQ-012.

Replace random timing with bounded asset/readiness progression, prevent preloader re-entry races, clean timers, and expose a no-JavaScript or WebGL fallback.

### 1.4 [G2] Hardening Audio Lifecycle

Map REQ-002, REQ-018.

Preserve explicit consent, recover suspended contexts, remove stale nodes, and expose deterministic enabled/error/unsupported states.

### 1.5 [G3] Responsive 3D Rendering and Fallback

Map REQ-007, REQ-008, REQ-009, REQ-010.

Detect WebGL, device memory, reduced motion, touch capability, and viewport. Select DPR, particle count, bloom quality, and animation behavior from a typed rendering profile.

### 1.6 [G3] Improve Canvas Resource Lifecycle

Map REQ-018.

Dispose textures, geometries, materials, effects, listeners, RAF frames, and frame-synchronous allocations where owned. Prevent 3D runtime work from continuing in a hidden or unsupported state.

### 1.7 [G4] Accessibility and Interaction

Map REQ-003, REQ-004, REQ-005, REQ-006, REQ-011.

Improve semantic controls, focus-visible states, keyboard activation, dialog focus trap/restoration, Escape close, mobile navigation, and reduced-motion behavior.

### 1.8 [G5] Responsive and Visual Polish

Map REQ-009, REQ-010, REQ-011.

Normalize breakpoint spacing, protect long text, improve card reflow, prevent overflow, strengthen contrast, and stabilize asset aspect ratios.

### 1.9 [G6] Metadata and Deployment Readiness

Map REQ-013.

Add canonical metadata, Open Graph/Twitter metadata, robots/sitemap, icons, and public asset sizing. Verify social preview and crawler output.

### 1.10 [G7] Automated Browser and Regression Verification

Map REQ-014, REQ-015.

Add browser tests for load, Enter, navigation, audio, dialog, mobile viewport, reduced-motion, and unsupported WebGL fallback.

## Project Structure

```text
src/
  app/
  components/
    canvas/
    ui/
  hooks/
  store/
  shaders/
  config/
  lib/
  tests/
```

Tests and reusable capability/config modules may be added in dedicated folders as implementation evidence.

## Task Breakdown

### Phase 1: Baseline and Setup

- [x] T001 [Cross-cutting] [Plan:1.1] Add lint/test/browser scripts to package.json.
- [x] T002 [Cross-cutting] [Plan:1.1] Add a frozen baseline note for current build, routes, preloader, navigation, audio, and artifact behavior.
- [x] T003 [P] [G1] [Plan:1.3] Audit and document src/components/ui/Preloader.tsx state transitions.
- [x] T004 [P] [G4] [Plan:1.7] Audit src/components/ui/ScrollSections.tsx keyboard and dialog behavior.
- [x] T005 [P] [G2] [Plan:1.4] Audit src/hooks/useAudioAmbience.ts for context and node ownership.

### Phase 2: Foundational Contracts

- [x] T006 [G1] [Plan:1.2] Extract CHAPTERS and Chapter type into src/config/chapters.ts.
- [x] T007 [G1] [Plan:1.2] Extract Artifact and selected-artifact state contracts into src/config/artifacts.ts.
- [x] T008 [G3] [Plan:1.5] Create src/config/rendering-profile.ts with typed capability inputs and profile tiers.
- [x] T009 [G4] [Plan:1.7] Create src/lib/browserCapabilities.ts for WebGL, reduced-motion, coarse-pointer, and memory detection.
- [x] T010 [G2] [Plan:1.4] Replace any remaining implicit audio state with explicit hook state.
- [x] T011 [G3] [Plan:1.6] Centralize canvas capability and resource teardown in src/components/canvas/SceneCanvas.tsx.

### Phase 3: Preloader and Entry

- [x] T012 [G1] [US1] [Plan:1.3] Refactor src/components/ui/Preloader.tsx to use bounded readiness and deterministic cleanup.
- [x] T013 [G1] [US1] [Plan:1.3] Add Enter, loading, ready, exiting, and fallback presentation states.
- [x] T014 [G1] [US1] [Plan:1.3] Prevent double entry and stale timeout callbacks.
- [x] T015 [G1] [US1] [Plan:1.3] Add preloader progress semantics for assistive technology.

### Phase 4: Audio and Navigation

- [x] T016 [G2] [US1] [Plan:1.4] Harden src/hooks/useAudioAmbience.ts unsupported, suspended, and closed context branches.
- [x] T017 [G2] [US1] [Plan:1.4] Make hover ticks node-owned and disposable after playback.
- [x] T018 [G4] [US1] [Plan:1.7] Improve src/components/ui/HudNavbar.tsx labels, pressed state, focus style, and mobile navigation.
- [x] T019 [G4] [US1] [Plan:1.7] Make chapter navigation accessible and prevent invalid scroll targets.
- [x] T020 [G4] [US2] [Plan:1.7] Add keyboard activation to src/components/ui/ScrollSections.tsx card controls.

### Phase 5: 3D Rendering Resilience

- [x] T021 [G3] [US3] [Plan:1.5] Implement capability-based DPR and scene profile selection in src/components/canvas/SceneCanvas.tsx.
- [x] T022 [G3] [US3] [Plan:1.5] Scale src/components/canvas/CrimsonParticles.tsx count and update cost from rendering profile.
- [x] T023 [G3] [US3] [Plan:1.5] Add adaptive post-processing quality in src/components/canvas/PostEffects.tsx.
- [x] T024 [G3] [US3] [Plan:1.5] Add WebGL fallback UI and preserve HTML navigation.
- [x] T025 [G3] [US3] [Plan:1.6] Add Three.js, texture, geometry, material, effect, and listener cleanup.
- [x] T026 [G3] [US3] [Plan:1.5] Validate performance without WebGL at narrow and wide breakpoints.

### Phase 6: Accessibility and Responsive UX

- [x] T027 [G4] [US2] [Plan:1.7] Add modal focus trap, initial focus, focus restoration, and Escape handling.
- [x] T028 [G4] [US2] [Plan:1.7] Improve src/components/ui/CustomCursor.tsx listener and RAF cleanup.
- [x] T029 [G4] [US2] [Plan:1.7] Apply reduced-motion behavior in src/hooks/useSmoothScroll.ts and animated components.
- [x] T030 [G5] [US3] [Plan:1.8] Audit 320px, 375px, 768px, 1024px, 1280px, 1440px, and 1920px layouts.
- [x] T031 [G5] [US3] [Plan:1.8] Remove overflow and protect text/card/header layouts at all breakpoints.
- [x] T032 [G5] [US2] [Plan:1.8] Add visible focus and sufficient contrast treatment in src/app/globals.css and components.

### Phase 7: SEO and Metadata

- [x] T033 [G6] [US4] [Plan:1.9] Improve src/app/layout.tsx metadata, canonical URL, Open Graph, and Twitter metadata.
- [x] T034 [G6] [US4] [Plan:1.9] Add public icon, favicon, and manifest assets.
- [x] T035 [G6] [US4] [Plan:1.9] Add sitemap and robots routes where deployment configuration supports it.
- [x] T036 [G5] [US4] [Plan:1.8] Add explicit asset dimensions or CSS aspect-ratio constraints for public media.

### Phase 8: Tests and Release Gate

- [x] T037 [G7] [US5] [Plan:1.10] Add browser-test setup and a server smoke script.
- [x] T038 [G7] [US5] [Plan:1.10] Test preloader Enter, chapter navigation, audio toggle, and artifact dialog.
- [x] T039 [G7] [US5] [Plan:1.10] Test responsive overflow and reduced-motion behavior.
- [x] T040 [G7] [US5] [Plan:1.10] Test WebGL fallback and unsupported capability behavior.
- [x] T041 [Cross-cutting] [US5] [Plan:1.1] Run type-check, lint, test, build, audit, and smoke gates.
- [x] T042 [Cross-cutting] [US5] [Plan:1.1] Update README.md with setup, quality, test, and deployment commands.

## Requirement Mapping

| REQ ID | Description | Plan Items | Implementation Evidence |
|--------|-------------|------------|------------------------|
| REQ-001 | Deterministic preloader states | P1.2, P1.3 | Preloader refactor and timeout tests |
| REQ-002 | Safe explicit-consent audio | P1.4 | useAudioAmbience.ts context lifecycle |
| REQ-003 | Chapter navigation | P1.2, P1.7 | Chapter config and HudNavbar |
| REQ-004 | Accessible artifact dialog | P1.2, P1.7 | ScrollSections modal and browser tests |
| REQ-005 | Coarse-pointer cursor fallback | P1.7 | CustomCursor capability and cleanup |
| REQ-006 | Reduced-motion scroll fallback | P1.7 | useSmoothScroll capability branch |
| REQ-007 | Adaptive 3D rendering | P1.5 | Rendering profile and SceneCanvas |
| REQ-008 | WebGL fallback | P1.5 | SceneCanvas fallback UI |
| REQ-009 | Stable visual assets | P1.5, P1.8 | Asset metadata and responsive styles |
| REQ-010 | No horizontal overflow | P1.5, P1.8 | Breakpoint CSS and browser tests |
| REQ-011 | Accessible controls | P1.7, P1.8 | Labels, focus states, contrast |
| REQ-012 | Valid contact/social destinations | P1.3 | Preloader and final CTA audit |
| REQ-013 | Complete metadata | P1.9 | layout.tsx and public assets |
| REQ-014 | Reproducible quality scripts | P1.1, P1.10 | package.json and verification commands |
| REQ-015 | Critical browser tests | P1.10 | Browser test suite |
| REQ-016 | Vulnerability-free dependencies | P1.1 | npm audit gate |
| REQ-017 | No suppression/debug hacks | P1.1 | Source scan and lint gate |
| REQ-018 | Complete resource cleanup | P1.4, P1.6 | Audio, scroll, canvas, and listeners |
