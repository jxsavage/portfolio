<script lang="ts">
    import { resolve } from "$app/paths";
    import { overview, sections } from "$lib/sections.ts";

    const chips = [
        "Rust",
        "C# / .NET",
        "TypeScript · Deno · Svelte",
        "PostgreSQL",
        "Bevy",
        "Docker · Dev Containers",
        "Python",
        "Claude Code",
    ];
</script>

<header class="flex flex-col gap-4">
    <span class="eyebrow">Engineering portfolio · Sept to Dec 2026</span>
    <h1 class="text-hero font-bold tracking-tight">{overview.heading}</h1>
    <p class="max-w-prose text-lg text-muted">
        Since September I have built three production-grade systems with a team of AI coding agents working in
        parallel. Many agents, run with tests, reviews and hard limits, build faster than one agent and stay correct.
        This page covers how I run them, what they built, and the numbers.
    </p>
    <ul class="mt-1 flex flex-wrap gap-2" aria-label="Languages and tools">
        {#each chips as chip (chip)}
            <li class="rounded-sm border border-rule bg-panel px-2.5 py-0.5 font-mono text-xs text-muted">{chip}</li>
        {/each}
    </ul>
</header>

<section aria-label="Sections" class="grid gap-4 sm:grid-cols-2">
    {#each sections as section (section.route)}
        <a
            href={resolve(`${section.route}/`)}
            class="flex flex-col gap-2 rounded-md border border-rule bg-panel p-5 text-ink no-underline transition-colors hover:border-accent"
        >
            <span class="eyebrow">{section.eyebrow}</span>
            <h2 class="text-xl font-bold">{section.heading}</h2>
            <p class="text-muted">{section.summary}</p>
        </a>
    {/each}
</section>
