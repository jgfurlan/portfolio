# Portfolio - Joao Gabriel Furlan

Personal engineering portfolio landing page: the Pop-Up System, DeCripto, Pulso,
the Hubib back-office, payment integrity, Laboratório Furlan data and BI, and
merged open-source work, on a Rosé Pine palette.

## Stack

- React 19, TypeScript (strict), Vite 8 and Tailwind CSS 4
- Motion (LazyMotion with `domAnimation`) for reveals, tabs and the lightbox
- three.js with a custom GLSL shader for the hero silk, loaded only when idle
- Fraunces, Geist and Geist Mono, self-hosted through Fontsource
- Vitest, Testing Library and jsdom; ESLint with typescript-eslint

## Scripts

```sh
pnpm install
pnpm dev            # development server
pnpm verify         # typecheck, lint, tests, content check and production build
pnpm preview        # serve dist on http://127.0.0.1:4173
```

`pnpm build` also prerenders the page into `dist/index.html`, so the headline and
portrait paint before any JavaScript runs; the client then hydrates it.

## Content rules

`scripts/content-rules.mjs` lists the characters and names that must never ship.
`pnpm check:content` scans the repository with it, and the tests apply the same
rules to the rendered page, attributes included.

## Data and screenshots

- Every claim comes from merged pull requests, repository READMEs or the profile
  facts. Only public open-source work is cited by repository and pull request.
- Screenshots in `public/images/work` show synthetic, mock or local test data, with
  anything sensitive cropped or blurred.
- The Laboratório Furlan section is 100% synthetic: a generated dataset run through
  the lab's real pipeline. No patient, payer or revenue data appears anywhere.

## Motion and performance

- The WebGL layer caps the pixel ratio, pauses offscreen and in hidden tabs, and
  never starts for reduced motion, Save-Data, low-memory or low-core devices or
  browsers without WebGL. A static gradient is always painted underneath.
- With `prefers-reduced-motion: reduce`, entrance animations, tilt and the hover
  preview are off and every section renders in its final state.
