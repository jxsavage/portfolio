<script lang="ts">
    import { asset } from "$app/paths";
    import type { Screenshot } from "$lib/screenshots.ts";

    let { shots }: { shots: readonly Screenshot[] } = $props();
</script>

{#if shots.length > 0}
    <figure class="flex flex-col gap-4">
        {#each shots as shot (shot.file)}
            <div class="flex flex-col gap-2">
                <img
                    class="h-auto w-full rounded-md border border-rule bg-panel"
                    src={asset(`/images/rustvale/${shot.file}`)}
                    alt={shot.alt}
                    width={shot.width}
                    height={shot.height}
                    loading="lazy"
                    decoding="async"
                />
                <p class="text-sm text-muted">{shot.caption}</p>
            </div>
        {/each}
    </figure>
{/if}
