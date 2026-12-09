# Portfolio site

A static portfolio site: SvelteKit with the static adapter, Tailwind 4, run with Deno. Every page is
prerendered to plain HTML and ships no JavaScript.

## Run

Needs Deno 2.9.4.

```bash
deno task dev      # dev server at http://localhost:5173
deno task check    # svelte-kit sync, deno check and svelte-check
deno task test     # builds the site, then checks every page in build/
deno task build    # writes the site to build/
```

`BASE_PATH` sets the path the site is served under. Leave it unset for a custom domain or local use;
set it to `/<repo-name>` for a GitHub Pages project site:

```bash
BASE_PATH=/portfolio deno task build
```

## Pages

Each tab is a route under `src/routes/`. The tab list, headings and lead paragraphs live in
`src/lib/sections.ts`; a new page needs an entry there, or the test fails. The author name is in
`src/lib/site.ts` and shows only when it is set.

## Add screenshots

1. Save each screenshot as WebP, under 500 KB, in a folder under `static/images/`.
2. Add an entry for it, with its path under `static/images/`, to a list in `src/lib/screenshots.ts`.

## Diagrams

Every page shows at least one diagram, and the test fails otherwise. `diagrams/specs.ts` declares each
diagram's boxes and links; `deno task diagrams` lays them out with ELK (layered, orthogonal routing), writes
the draw.io sources to `diagrams/src/` in a light and a dark palette, and, with `DRAWIO` set to the draw.io
desktop binary, exports both to `static/diagrams/` and rewrites `src/lib/diagrams.ts` with their sizes and
alt text. The exporter is an Electron app, so it runs under `xvfb-run`:

```bash
DRAWIO=/path/to/drawio deno task diagrams
```

Edit the spec and regenerate rather than editing a `.drawio` file, which the next run overwrites.

## Theme

The site is dark by default and ignores the system setting. A toggle in the header switches it, and the
choice is kept in `localStorage`. The one script on each page, in `src/app.html`, applies the saved theme and
wires the toggle; without JavaScript the page stays dark and the toggle stays hidden. Each diagram ships in
both palettes and CSS shows the one matching the theme.

## Deploy

```bash
deno task deploy
```

Runs check, test and build with `BASE_PATH=/portfolio`, then force-pushes `build/` as the only commit
of the `gh-pages` branch, which GitHub Pages serves (Settings, Pages, deploy from branch `gh-pages`).
`DEPLOY_REMOTE` and `BASE_PATH` override the target. The source lives on `main`.
