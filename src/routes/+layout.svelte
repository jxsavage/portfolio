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
    class="sr-only z-30 rounded-sm bg-panel px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-4"
>
    Skip to content
</a>

<div class="page-gutter flex min-h-screen flex-col">
    <div class="safe-top mx-auto flex w-full max-w-page justify-end pt-4 pb-1">
        <!-- Shown by the theme script in app.html; without JavaScript the page stays dark and the button
             stays hidden, since it could do nothing. -->
        <button
            id="theme-toggle"
            type="button"
            hidden
            class="min-h-11 rounded-sm border border-rule bg-panel px-3 font-mono text-xs text-muted transition-colors hover:bg-raised hover:text-ink sm:min-h-8"
        >
            Light theme
        </button>
    </div>

    <nav aria-label="Sections" class="site-nav">
        <div class="tab-frame mx-auto w-full max-w-page">
            <ul id="tab-strip" class="tab-strip">
                {#each tabs as tab (tab.route)}
                    <li>
                        <a
                            href={resolve(tab.route === "/" ? "/" : `${tab.route}/`)}
                            aria-current={current?.route === tab.route ? "page" : undefined}
                            class="tab-link">{tab.label}</a
                        >
                    </li>
                {/each}
            </ul>
            <span class="tab-cue tab-cue-start" aria-hidden="true">‹</span>
            <span class="tab-cue tab-cue-end" aria-hidden="true">›</span>
        </div>
    </nav>

    <main id="main" class="mx-auto flex w-full max-w-page flex-1 flex-col gap-14 pt-10 pb-16">
        {@render children()}
    </main>

    <footer class="safe-bottom mx-auto w-full max-w-page border-t border-rule pt-4 pb-8 text-sm text-muted">
        <p>
            {#if site.author}<span>{site.author}.</span>{/if}
            Code is in private repositories.
        </p>
    </footer>
</div>
