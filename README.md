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

1. Save each screenshot as WebP, under 500 KB, in `static/images/rustvale/`.
2. Add an entry for it to `rustvaleScreenshots` in `src/lib/screenshots.ts`.

## Deploy

```bash
deno task deploy
```

Runs check, test and build with `BASE_PATH=/portfolio`, then force-pushes `build/` as the only commit
of the `gh-pages` branch, which GitHub Pages serves (Settings, Pages, deploy from branch `gh-pages`).
`DEPLOY_REMOTE` and `BASE_PATH` override the target. The source lives on `main`.
