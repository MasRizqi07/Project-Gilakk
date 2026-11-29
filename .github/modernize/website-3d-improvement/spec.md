# 3D Website Improvement Specification

## Scope Baseline

Improve the existing Project Gilakk Next.js 3D experience across runtime resilience, performance, accessibility, responsive UX, visual quality, maintainability, SEO, testing, and release automation.

## Assumptions

- The project remains a public, content-first cinematic fan experience.
- No authentication, database, or backend service is required.
- External social links may remain placeholders only if they are real, accessible links in the final implementation.
- The user prefers progressive enhancement: reduced-motion, low-power, and unsupported-WebGL users must receive usable fallbacks.

## User Scenarios

### US1 - P1: Enter and explore the experience

**Given** a visitor opens the website, **when** assets finish loading, **then** they can enter, mute or enable ambience, navigate chapters, and inspect the artifact archive.

### US2 - P1: Use the experience with assistive technology or keyboard

**Given** a keyboard or screen-reader user, **when** they navigate the page, **then** controls expose clear names and states, dialogs can be closed, focus is managed, and motion respects system preferences.

### US3 - P1: Use the website on constrained devices

**Given** a mobile, tablet, low-memory, or low-bandwidth device, **when** WebGL initializes, **then** the page adapts rendering quality and remains navigable without layout overflow or freezing.

### US4 - P2: Share, discover, and load the page

**Given** a visitor, search engine, or social network, **when** the page URL is shared or indexed, **then** metadata and preview presentation accurately describe the experience and load-time remains bounded.

### US5 - P2: Maintain and verify the experience

**Given** a maintainer, **when** code or dependencies change, **then** local verification catches type, build, and critical interaction regressions.

## Functional Requirements

- **REQ-001:** The page shall complete preloading before interaction and provide deterministic Enter, loading, and fallback states.
- **REQ-002:** Ambient audio shall initialize only after explicit user consent, restore safely when re-enabled, and fully release Web Audio resources on unmount.
- **REQ-003:** Users shall navigate to each chapter from desktop and mobile controls.
- **REQ-004:** Artifact cards shall support pointer and keyboard activation and open a dialog with accessible title, focus handling, Escape close, and close-button behavior.
- **REQ-005:** The custom cursor shall not appear on coarse-pointer devices and shall not duplicate listeners or animation frames.
- **REQ-006:** Smooth scrolling shall respect reduced-motion preferences and fall back to native scrolling.
- **REQ-007:** WebGL rendering shall adapt pixel ratio and scene complexity for screen size and device capability.
- **REQ-008:** Unsupported or failed WebGL initialization shall show a readable visual fallback with core navigation still available.
- **REQ-009:** The character and manuscript assets shall have explicit dimensions or object constraints to prevent layout shift.
- **REQ-010:** The experience shall maintain no horizontal overflow from 320px through 1440px and wider viewports.
- **REQ-011:** Interactive controls shall expose visible focus states, semantic labels, sufficient contrast, and non-color-only status.
- **REQ-012:** Social and contact controls shall be real, named destinations or clearly represented as disabled until valid destinations are configured.
- **REQ-013:** The document shall provide localized metadata, canonical URL support, Open Graph/Twitter preview metadata, favicon/app icons, and semantic headings.
- **REQ-014:** The project shall have repeatable type-check, lint, test, build, audit, and smoke commands.
- **REQ-015:** Critical user flows shall be covered by browser tests: load, enter, chapter navigation, audio toggle, artifact dialog, and responsive overflow.
- **REQ-016:** Production dependencies shall have no known npm vulnerabilities.
- **REQ-017:** No source file shall contain dirty suppression hacks, empty catches, or accidental debugging output.
- **REQ-018:** Runtime event listeners, animation frames, timers, Web Audio nodes, Lenis, GSAP, and Three.js resources shall be cleaned up.

## Success Criteria

- **SC-001:** Production build and type-check pass with zero errors and zero warnings.
- **SC-002:** Homepage responds with HTTP 200 and the Enter action is reachable in Chromium at 320px and 1440px.
- **SC-003:** Core interaction smoke suite passes for chapter navigation, audio state, and artifact dialog.
- **SC-004:** Lighthouse or equivalent browser validation reports no critical accessibility violations and no horizontal overflow at tested breakpoints.
- **SC-005:** The initial page remains usable without WebGL and without JavaScript-dependent canvas code blocking HTML navigation.
- **SC-006:** Reduced-motion mode disables smooth scroll, cursor animation, and nonessential particle motion.
- **SC-007:** npm audit reports zero production vulnerabilities.
- **SC-008:** Public metadata and icons validate correctly in HTML and social preview tooling.

## Key Entities

- Experience state: mouse, scroll, loaded state, audio state, active chapter.
- Chapter: identifier, label, threshold, section element.
- Artifact: rank, name, Chinese name, description, lore, status.
- Rendering profile: device tier, DPR range, particle count, post-processing level.

## Requirements Quality Checklist

- [x] All requirements use REQ-XXX format.
- [x] IDs are unique and sequential.
- [x] Every requirement is independently verifiable.
- [x] User scenarios use prioritized Given-When-Then flows.
- [x] Success criteria are measurable.
