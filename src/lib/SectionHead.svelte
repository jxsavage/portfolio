<script lang="ts">
    import type { Section } from "$lib/sections.ts";

    let { section }: { section: Section } = $props();
</script>

<header class="flex flex-col gap-3">
    <span class="eyebrow">{section.eyebrow}</span>
    <h1 class="text-title font-bold tracking-tight">{section.heading}</h1>
    <p class="max-w-prose text-lg text-muted">{section.lead}</p>
</header>
