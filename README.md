# jorgebaralt.com

Personal site. TanStack Start (React 19, TanStack Router file routes, Vite 8), TypeScript, Tailwind CSS v4, Biome.

Every route is prerendered to static HTML at build time, so the output in `dist/client` can go on any static host.

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm check      # biome lint + format check, tsc
pnpm build      # prerenders to dist/client
pnpm format     # biome format --write
```

## Where things live

- `src/content.ts`: bio links, "Right now" list and work history
- `src/routes/index.tsx`: home page (intro, projects, work, contact)
- `src/routes/projects/supaquote.tsx`: Supaquote case study
- `src/components/`: header, footer, shared layout, 404
- `src/styles.css`: design tokens (colors, fonts) and base styles
- `public/images/`: screenshots and portrait

To show the Résumé link, add `public/resume.pdf` and set `site.links.resume` to `"/resume.pdf"` in `src/content.ts`.

## Deploy

`firebase.json` serves `dist/client` (clean URLs, `404.html` for unknown paths):

```sh
pnpm build && firebase deploy --only hosting
```

`pulse.jorgebaralt.com` is a separate Vercel project and is not part of this repo.
