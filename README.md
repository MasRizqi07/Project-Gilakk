# project-gilakk

Interactive 3D web experience (`DEVIL'S INCARNATE // LINXX_AVO`) built with Next.js 16, React 19, Three.js, React Three Fiber, GSAP, Lenis, and Tailwind CSS.

## Tech Stack
- Next.js 16 (App Router + Turbopack)
- React 19 and strict TypeScript
- Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- Custom GLSL depth-parallax & rim-lighting shader, GPU-instanced Gu astrolabe, shader-based ember field, and interactive 3D relic sculptures
- Web Audio API ambient drone with live `AnalyserNode` spectrum telemetry
- GSAP, Lenis smooth scroll (with `prefers-reduced-motion` and motion pause support), Zustand, and Tailwind CSS

## Available Scripts
- `npm run dev`: Starts the Next.js development server on `http://localhost:3000`.
- `npm run build`: Compiles the optimized production build.
- `npm run start`: Runs the built production server.
- `npm run lint`: Runs Next.js and TypeScript ESLint rules with zero warnings allowed.
- `npm run type-check`: Runs strict TypeScript validation.
- `npm test`: Runs Vitest unit tests.
- `npm run test:e2e`: Runs desktop and mobile Playwright browser flows.
- `npm run check`: Runs lint, type-check, unit tests, and production build.
- `npm audit --omit=dev`: Checks production dependencies for known vulnerabilities.

## Getting Started
```bash
npm install
npm run dev
```

## Environment Variables
`NEXT_PUBLIC_SITE_URL` is optional. Set it to the public origin, for example `https://example.com`, to generate absolute canonical, Open Graph, and sitemap URLs.

## Design System
Visual direction, measured WCAG AA contrast pairings, typography, and motion constraints are documented in [DESIGN.md](./DESIGN.md).
