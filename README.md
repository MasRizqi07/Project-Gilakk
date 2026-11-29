# project-gilakk

Interactive 3D web experience built with Next.js 15, React 19, Three.js, React Three Fiber, GSAP, and Tailwind CSS.

## Tech Stack
- Next.js 15 (App Router)
- React 19
- Three.js / @react-three/fiber / @react-three/drei
- GSAP / Framer Motion / Lenis Smooth Scroll
- Tailwind CSS / Lucide Icons

## Available Scripts
- `npm run dev`: Starts the Next.js development server on `http://localhost:3000`.
- `npm run build`: Compiles the optimized production build.
- `npm run start`: Runs the built production server.
- `npm run lint`: Runs Next.js and TypeScript ESLint rules.
- `npm run type-check`: Runs strict TypeScript validation.
- `npm test`: Runs Vitest unit tests.
- `npm run test:e2e`: Runs desktop and mobile Playwright browser flows.
- `npm run check`: Runs lint, type-check, unit tests, and production build.
- `npm audit`: Checks npm dependencies for known vulnerabilities.

## Getting Started
```bash
npm install
npm run dev
```

## Environment Variables
`NEXT_PUBLIC_SITE_URL` is optional. Set it to the public origin, for example `https://example.com`, to generate absolute canonical, Open Graph, and sitemap URLs.

## Quality Verification
```bash
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm audit
npm run start
```
