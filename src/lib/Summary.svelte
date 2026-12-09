<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<section aria-labelledby="summary" class="flex flex-col gap-4 rounded-md border border-rule bg-panel p-5">
    <span class="eyebrow">Executive summary</span>
    <h2 id="summary" class="text-2xl font-bold">In short</h2>
    <div class="summary flex max-w-prose flex-col gap-3 text-base">{@render children()}</div>
</section>
