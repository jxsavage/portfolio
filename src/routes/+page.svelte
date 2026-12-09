<script lang="ts">
    import { resolve } from "$app/paths";
    import { overview, sections } from "$lib/sections.ts";
    import Diagram from "$lib/Diagram.svelte";

    const chips = [
        "Rust",
        "C# / .NET",
        "TypeScript · Deno · Svelte",
        "PostgreSQL",
        "Bevy",
        "Docker · Dev Containers",
        "Kotlin · Android",
        "Embedded Rust · ESP32",
        "KiCad",
        "Python",
        "Claude Code",
    ];
</script>

<header class="flex flex-col gap-4">
    <span class="eyebrow">Engineering portfolio · Building with AI agents</span>
    <h1 class="text-hero font-bold tracking-tight">{overview.heading}</h1>
    <p class="max-w-prose text-lg text-muted">
        These systems are where years of building with AI have led: from code completion in Copilot, to the
        integrations I build at work, to the agent system that now builds with me. Each one is
        built by a team of AI coding agents working in parallel, and each is aimed at a specific problem: a multiplayer co-op voxel survival, farming and automation game, in
        procedurally generated worlds you can dig through, a data lake that had to stop silent errors in ten years of market data, a tablet app that
        reads a car's diagnostics live and keeps every drive's history, a web crawler that does not need a new rule for every site, and an experimental platform on Microsoft Power Platform that tested how far it can be built on and automated.
    </p>
    <p class="max-w-prose text-muted">
        Underneath them is the system the agents work in: lanes in parallel across two machines, a merge door that
        checks every change, and a broker so no agent holds a secret. Each page starts with a short summary for anyone,
        then the technical detail for engineers.
    </p>
    <ul class="mt-1 flex flex-wrap gap-2" aria-label="Languages and tools">
        {#each chips as chip (chip)}
            <li class="rounded-sm border border-rule bg-panel px-2.5 py-0.5 font-mono text-xs text-muted">{chip}</li>
        {/each}
    </ul>
</header>

<Diagram
    name="overview"
    caption="I set direction and make the calls; a coordinating agent turns them into lanes, and nothing reaches a system except through the merge door."
/>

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
