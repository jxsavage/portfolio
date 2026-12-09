<script lang="ts">
    import { asset } from "$app/paths";
    import { type DiagramName, diagrams } from "$lib/diagrams.ts";

    let { name, caption }: { name: DiagramName; caption?: string } = $props();

    const diagram = $derived(diagrams[name]);
</script>

<figure class="flex flex-col gap-2">
    <div class="rounded-md border border-rule bg-panel p-3">
        {#each ["light", "dark"] as const as variant (variant)}
            <img
                class={`theme-${variant} mx-auto h-auto w-full max-w-full`}
                style:max-width={`min(100%, ${diagram.width}px)`}
                src={asset(`/diagrams/${name}-${variant}.png`)}
                alt={diagram.alt}
                width={diagram.width}
                height={diagram.height}
                loading="lazy"
                decoding="async"
            />
        {/each}
    </div>
    {#if caption}
        <figcaption class="text-sm text-muted">{caption}</figcaption>
    {/if}
</figure>
