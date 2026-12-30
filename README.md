# Portfolio - Joao Gabriel Furlan

Personal engineering portfolio landing page: the Pop-Up System, DeCripto, Pulso,
the Hubib back-office, payment integrity, Laboratório Furlan data and BI, the FIAP
projects and public showcase, and open-source work (merged and still open), on a
Rosé Pine palette.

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
pnpm test:e2e       # build, serve on localhost and drive the page in Chromium as a visitor
```

The end-to-end tests live in `e2e/` and use Playwright. Install its browser once with
`pnpm exec playwright install chromium`. They run one worker at a time against the
production build, never against a remote site.

`pnpm build` also prerenders the page into `dist/index.html`, so the headline and
portrait paint before any JavaScript runs; the client then hydrates it.

## Content rules

`scripts/content-rules.mjs` lists the characters and names that must never ship.
`pnpm check:content` scans the repository with it, and the tests apply the same
rules to the rendered page, attributes included.

## Data and screenshots

- Every claim comes from merged pull requests, repository READMEs or the profile
  facts. Only public open-source work is cited by repository and pull request. A pull
  request that is still open is badged Open, and a private repository (TerraPulse) is
  described without a link.
- Screenshots in `public/images/work` show synthetic, mock or local test data, with
  anything sensitive cropped or blurred. The example message in the pop-up editor
  was replaced with neutral copy.
- Each screenshot has a `-m.webp` focal crop at twice a phone's display width,
  served below 640px, and pt-BR screens carry a short English glossary.
- The Laboratório Furlan section is 100% synthetic: a generated dataset run through
  the lab's real pipeline. No patient, payer or revenue data appears anywhere. The
  report image uses Rosé Pine Dawn with the page's fonts, and every BRL figure on
  the page follows pt-BR conventions (`R$ 91.991`, `12.722`).

## Resume

`public/Joao_Gabriel_Furlan_Resume.pdf` is the current resume. The hero and the
contact section link to it under the site's base path and open it in a new tab. To
update it, replace that file and keep its name.

## Hosting

The site is served by GitHub Pages at `https://jgfurlan.github.io/portfolio/`. The
workflow in `.github/workflows/deploy.yml` runs `pnpm verify` with the base path
that `configure-pages` reports and publishes `dist` on every push to `main`. The
repository's Pages source must be set to GitHub Actions.

Only pushes to `main` deploy the site. The `github-pages` environment allows only
`main` as a deployment branch.

## Site URL and sharing

The canonical URL, the Open Graph and Twitter tags in `index.html`,
`public/robots.txt` and `public/sitemap.xml` all use
`https://jgfurlan.github.io/portfolio/`, and a test keeps them in step. When a
custom domain is chosen, change it in those three files. `public/og-image.png` is
the 1200x630 link preview.

The build reads `BASE_PATH` (default `/`) as the path the site is served from, with
or without its trailing slash. A GitHub Pages project site needs
`BASE_PATH=/portfolio pnpm build`; there,
crawlers read `robots.txt` only from the host root, so the copy under
`/portfolio/` has no effect. For a custom domain, change the three files above and
the base path.

## Motion and performance

- The WebGL layer caps the pixel ratio, pauses offscreen and in hidden tabs, and
  never starts for reduced motion, Save-Data, low-memory or low-core devices or
  browsers without WebGL. A static gradient is always painted underneath.
- With `prefers-reduced-motion: reduce`, entrance animations, tilt and the hover
  preview are off and every section renders in its final state.
