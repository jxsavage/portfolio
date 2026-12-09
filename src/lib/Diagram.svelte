<script lang="ts">
    import { asset } from "$app/paths";
    import { type DiagramName, diagrams } from "$lib/diagrams.ts";

    let { name, caption }: { name: DiagramName; caption?: string } = $props();

    const diagram = $derived(diagrams[name]);
</script>

<figure class="flex flex-col gap-2">
    <div class="overflow-x-auto rounded-md border border-rule bg-panel p-3">
        {#each ["light", "dark"] as const as variant (variant)}
            <img
                class={`theme-${variant} mx-auto h-auto w-full`}
                style:max-width={`${diagram.width}px`}
                style:min-width={`${Math.min(diagram.width, Math.round(diagram.width * 0.6))}px`}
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
