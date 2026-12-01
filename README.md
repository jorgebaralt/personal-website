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

- `src/content.ts`: bio links, "Right now", projects and their stories, work history
- `src/routes/index.tsx`: home page (intro, projects, work, contact)
- `src/components/story-dialog.tsx`: the "Read the story" modal (opened with `/?story=<slug>`)
- `src/components/`: header, footer, shared layout, 404
- `src/styles.css`: design tokens (colors, fonts) and base styles
- `public/images/`: screenshots and portrait

To show the Résumé link, add `public/resume.pdf` and set `site.links.resume` to `"/resume.pdf"` in `src/content.ts`.

## Deploy

Hosted on Vercel as a static site. `vercel.json` runs `pnpm build` and serves `dist/client`
(clean URLs, long caching for hashed assets, `404.html` for unknown paths). Pushes to the
default branch deploy to production; every PR gets a preview URL.

`pulse.jorgebaralt.com` and `servify.jorgebaralt.com` are separate Vercel projects and are not part
of this repo.

## Adding to a project story

Stories live in `projects` in `src/content.ts`. Put screenshots in `public/images/` and add them to
`story.images` (`fit: "phone"` for tall phone shots, `"wide"` for desktop/web shots). Add text as
`story.sections`, each with `paragraphs` and/or a bold-lead `list`.
