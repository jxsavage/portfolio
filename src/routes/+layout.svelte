<script lang="ts">
    import "../app.css";
    import { page } from "$app/state";
    import { resolve } from "$app/paths";
    import { site } from "$lib/site.ts";
    import { tabs } from "$lib/sections.ts";

    let { children } = $props();

    const current = $derived(tabs.find((t) => t.route === page.route.id));
    const title = $derived(
        current === undefined || current.route === "/" ? site.title : `${current.heading} · ${site.title}`,
    );
</script>

<svelte:head>
    <title>{title}</title>
    {#if site.author}
        <meta name="author" content={site.author} />
    {/if}
</svelte:head>

<a
    href="#main"
    class="sr-only rounded-sm bg-panel px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-4"
>
    Skip to content
</a>

<div class="flex min-h-screen flex-col px-4">
    <header class="mx-auto w-full max-w-page pt-6">
        <div class="flex justify-end pb-2">
            <!-- Shown by the theme script in app.html; without JavaScript the page stays dark and the button
                 stays hidden, since it could do nothing. -->
            <button
                id="theme-toggle"
                type="button"
                hidden
                class="rounded-sm border border-rule bg-panel px-2.5 py-1 font-mono text-xs text-muted transition-colors hover:text-ink"
            >
                Light theme
            </button>
        </div>
        <nav aria-label="Sections" class="border-b border-rule">
            <ul class="-mb-px flex flex-wrap gap-x-5 gap-y-1">
                {#each tabs as tab (tab.route)}
                    <li>
                        <a
                            href={resolve(tab.route === "/" ? "/" : `${tab.route}/`)}
                            aria-current={current?.route === tab.route ? "page" : undefined}
                            class="inline-block border-b-2 border-transparent py-2 text-sm font-medium text-muted no-underline transition-colors hover:text-ink aria-[current=page]:border-accent aria-[current=page]:text-ink"
                        >
                            {tab.label}
                        </a>
                    </li>
                {/each}
            </ul>
        </nav>
    </header>

    <main id="main" class="mx-auto flex w-full max-w-page flex-1 flex-col gap-14 pt-10 pb-16">
        {@render children()}
    </main>

    <footer class="mx-auto w-full max-w-page border-t border-rule pt-4 pb-8 text-sm text-muted">
        <p>
            {#if site.author}<span>{site.author}.</span>{/if}
            Built Sept to Dec 2026. Code is in private repositories. A walkthrough is available on request.
        </p>
    </footer>
</div>
